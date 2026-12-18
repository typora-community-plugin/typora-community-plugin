import type { App } from "src/app"
import type { Command } from "src/command/command-manager"
import { Component } from "src/common/component"
import { useService } from "src/common/service"
import path from 'src/path'
import type { MarkdownEditor } from "src/ui/editor/markdown-editor"
import type { TPostProcessor } from 'src/ui/editor/postprocessor/postprocessor-manager'
import type { TPreProcessor } from 'src/ui/editor/preprocessor/preprocessor'
import type { EditorSuggest } from "src/ui/editor/suggestion/suggest"
import type { SettingTab } from "src/ui/settings/setting-tab"
import { SettingsModal } from "src/ui/settings/settings-modal"
import { assert } from 'src/utils'
import type { PluginManifest } from "./plugin-manifest"
import type { PluginSettings } from './plugin-settings'


interface StatusBarItemOptions {
  position: 'left' | 'right',
  hint?: string,

  /**
   * - `"item"`: Always visible.
   * - `"button"`: Hidden by default; appears when hovering over the status bar.
   *
   * @default "button"
   */
  type?: 'item' | 'button'
}

export abstract class Plugin<T extends Record<string, any> = Record<string, any>>
  extends Component {

  private _settings: PluginSettings<T> | undefined

  get settings() {
    assert(this._settings, '[Plugin] Use `registerSettings()` register `PluginSettings` instance before using `settings`.')
    return this._settings
  }

  constructor(
    protected app: App,
    public manifest: PluginManifest,
    private config = useService('config-repository'),
  ) {
    super()
  }

  get dataPath() {
    return path.join(this.config.dataDir, `${this.manifest.id}.json`)
  }

  registerSettings(settings: PluginSettings<any>) {
    this._settings = settings
    this._settings.load()
  }

  registerSettingTab(tab: SettingTab) {
    const settingsModal = this.app.workspace.getViewByType(SettingsModal)!
    settingsModal.once('load', () => this.register(settingsModal.addGroupedTab(2, tab)))
  }

  /**
   * ActualCommand.id = `${this.manifest.id}:${command.id}`
   */
  registerCommand(command: Command) {
    command.id = this.manifest.id + ':' + command.id
    command.title = this.manifest.name + ': ' + command.title
    this.register(
      this.app.commands.register(command))
  }

  registerMarkdownEvent(...args: Parameters<MarkdownEditor['on']>) {
    this.register(
      useService('markdown-editor').on(...args))
  }

  registerMarkdownPreProcessor(processor: TPreProcessor) {
    this.register(
      useService('markdown-editor').preProcessor.register(processor))
  }

  registerMarkdownPostProcessor(processor: TPostProcessor) {
    this.register(
      useService('markdown-editor').postProcessor.register(processor))
  }

  /**
   * @deprecated Typo of `registerMarkdownSuggest()`. Kept for backward compatibility.
   */
  registerMarkdownSugguest(suggest: EditorSuggest<any>) {
    return this.registerMarkdownSuggest(suggest)
  }

  registerMarkdownSuggest(suggest: EditorSuggest<any>) {
    this.register(
      useService('markdown-editor').suggestion.register(
        suggest
      ))
  }

  registerScript(relativePath: string) {
    this.register(this.importScript(relativePath))
  }

  importScript(relativePath: string) {
    const script = document.createElement('script')
    script.dataset.by = this.manifest.id
    script.src = 'file://' + path.join(this.manifest.dir!, relativePath)
    document.head.appendChild(script)
    return () => script.remove()
  }

  registerCss(relativePath: string) {
    this.register(this.importCss(relativePath))
  }

  importCss(relativePath: string) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.dataset.by = this.manifest.id
    link.href = 'file://' + path.join(this.manifest.dir!, relativePath)
    document.head.appendChild(link)
    return () => link.remove()
  }

  addStatusBarItem(options?: StatusBarItemOptions) {
    options ??= { position: 'left' }
    const { hint = '', type = 'button' } = options

    const btnCls = type === 'button' ? 'footer-btn' : ''
    const el = $(`<div class="footer-item footer-item-${options.position} ${btnCls}" ty-hint="${hint}" aria-label="${hint}">`)
      .appendTo($('footer.ty-footer'))
      .get(0)

    this.register(() => el.remove())
    return el
  }
}
