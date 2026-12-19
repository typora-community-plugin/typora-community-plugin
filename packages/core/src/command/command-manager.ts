import { useEventBus } from "src/common/eventbus"
import { useService } from "src/common/service"
import { type HotkeyScope, readableHotkey } from "src/hotkey-manager"
import type { WorkspaceLeaf } from "src/ui/layout/workspace-leaf"
import { debounced } from "src/utils"
import type { DisposeFunc } from "src/utils/types"


export type Command = {
  id: string
  title: string
  scope: HotkeyScope
  hotkey?: string | null
  /**
   * @default true
   */
  showInCommandPanel?: boolean
  /**
   * MUST support not passing any parameters.
   */
  callback: (...args: any[]) => void
}

type InternalCommands = {
  'command:open'(): void
  'config:global'(): void
  'config:vault'(): void
  'core.workspace:reset'(): void
  'core.workspace:split-right'(path?: string): void
  'core.workspace:split-down'(path?: string): void
  'core.workspace.right-split:ensure-leaf'(path: string): void
  'core.workspace.right-split:toggle'(): void
  'core.workspace.floating-split:open-leaf'(arg0: string | WorkspaceLeaf): void
  'settings:open'(): void
}

type COMMAND_NAMES = keyof InternalCommands


export class CommandManager {

  protected defaultCommandMap: Record<string, Command> = {}

  commandMap: Record<string, Command & { showInCommandPanel: boolean }> = {}

  private recentCommands: string[] = []

  protected disposableMap: Record<string, DisposeFunc[]> = {}

  private _isLoadingConfig = false
  private _lastSavedText = ''

  private static readonly RECENT_COMMANDS_STORAGE_KEY = 'typora-plugin-core@v2.recent-commands'

  constructor(
    app = useEventBus('app'),
    private logger = useService('logger', ['CommandManager']),
    private config = useService('config-repository'),
    private hotkeyManager = useService('hotkey-manager'),
  ) {
    this.recentCommands = this.loadRecentCommands()

    // after plugin loaded (command registered), load command hotkeys
    app.on('load', () => this.loadConfig())
  }

  register(command: Command) {
    if (command.id in this.defaultCommandMap) {
      this.logger.error(`command ${command.id} already registered`)
    }

    if (command.showInCommandPanel == null) {
      command.showInCommandPanel = true
    }

    this.defaultCommandMap[command.id] = command
    this.commandMap[command.id] = Object.create(command)
    this.disposableMap[command.id] = []

    if (command.hotkey) {
      command.hotkey = readableHotkey(command.hotkey)
      this.bindHotkey(command)
    }

    return () => this.unregister(command)
  }

  unregister(command: Command) {
    const registered = this.commandMap[command.id]
    if (!registered) return

    this.unbindHotkey(registered)
    delete this.commandMap[command.id]
    delete this.defaultCommandMap[command.id]
    delete this.disposableMap[command.id]
  }

  protected bindHotkey(command: Command) {
    if (!command.hotkey) {
      this.unbindHotkey(command)
      return
    }

    const disposes = this.disposableMap[command.id] = [] as DisposeFunc[]

    disposes.push(
      command.scope === 'global'
        ? this.hotkeyManager.addHotkey(command.hotkey, command.callback)
        : this.hotkeyManager.addEditorHotkey(command.hotkey, command.callback))
  }

  protected unbindHotkey(command: Command) {
    this.disposableMap[command.id]?.forEach(fn => fn())
    this.disposableMap[command.id] = []
  }

  run<K extends COMMAND_NAMES>(commandId: K, args: Parameters<InternalCommands[K]>): void
  run(commandId: string, args?: any[]): void
  run(commandId: string, args: any[] = []) {
    try {
      this.commandMap[commandId]?.callback(...args)
    }
    catch (error) {
      this.logger.error(`run:${commandId}`, error)
    }
  }

  addToRecent(commandId: string) {
    const idx = this.recentCommands.indexOf(commandId)
    if (idx > -1) {
      this.recentCommands.splice(idx, 1)
    }
    this.recentCommands.unshift(commandId)
    if (this.recentCommands.length > 5) {
      this.recentCommands.pop()
    }
    this.saveRecentCommands()
  }

  getRecentCommandIds(): string[] {
    return this.recentCommands
  }

  private loadRecentCommands(): string[] {
    try {
      const value = localStorage.getItem(CommandManager.RECENT_COMMANDS_STORAGE_KEY)
      const ids = value ? JSON.parse(value) : []
      return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : []
    }
    catch (error) {
      this.logger.error('loadRecentCommands', error)
      return []
    }
  }

  private saveRecentCommands() {
    try {
      localStorage.setItem(
        CommandManager.RECENT_COMMANDS_STORAGE_KEY,
        JSON.stringify(this.recentCommands))
    }
    catch (error) {
      this.logger.error('saveRecentCommands', error)
    }
  }

  setCommandHotkey(commandId: string, hotkey: string | null) {
    const cmd = this.commandMap[commandId]

    // biome-ignore lint/suspicious/noDoubleEquals: default hotkey may be undefined, loose compare with null intended
    if (this.defaultCommandMap[commandId].hotkey == hotkey) {
      delete cmd.hotkey
    }
    else {
      cmd.hotkey = hotkey
    }

    this.bindHotkey(cmd)
    this.saveConfig()
  }

  resetCommandHotkey(commandId: string) {
    this.unbindHotkey(this.commandMap[commandId])
    this.setCommandHotkey(commandId, this.defaultCommandMap[commandId].hotkey!)
  }

  private loadConfig() {
    const map = (this.config.readConfigJson('hotkeys') ?? {}) as Record<string, Command>

    this._isLoadingConfig = true
    try {
      Object.keys(this.commandMap)
        .forEach(id => this.resetCommandHotkey(id))

      Object.keys(map)
        .forEach(id => this.setCommandHotkey(id, map[id].hotkey!))
    }
    finally {
      this._isLoadingConfig = false
      // Restoring hotkeys must not rewrite the same file on every start.
      this._lastSavedText = JSON.stringify(this.getConfig(), null, 2)
    }
  }

  private getConfig() {
    return Object.keys(this.commandMap)
      .filter(id => Object.keys(this.commandMap[id]).length)
      .reduce((o, k) => (o[k] = this.commandMap[k], o), {} as Record<string, Command>)
  }

  @debounced(1e3)
  private saveConfig() {
    if (this._isLoadingConfig) return

    const config = this.getConfig()
    const text = JSON.stringify(config, null, 2)
    if (text === this._lastSavedText) return

    const result = this.config.writeConfigJson('hotkeys', config)
    if (result && typeof result.then === 'function') {
      result.then((saved: boolean) => {
        if (saved !== false) this._lastSavedText = text
      }, () => { })
    }
    else {
      this._lastSavedText = text
    }
  }
}
