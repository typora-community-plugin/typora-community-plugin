import 'src/setup-test-env'
import type { Command } from 'src/command/command-manager'
import { HotkeySettingTab } from 'src/ui/settings/tabs/hotkey-setting-tab'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'


const t = {
  name: 'Hotkey',
  searchHotkey: 'Search commands',
  coreCommands: 'Core commands',
  pluginCommands: 'Plugin commands',
  addHotkey: 'Add hotkey',
  removeHotkey: 'Remove hotkey {text}',
  waitHotkey: 'Press hotkey...',
}

function command(id: string, title: string, extra: Partial<Command> = {}): Command {
  return { id, title, scope: 'global', showInCommandPanel: true, callback: () => { }, ...extra }
}

let commandMap: Record<string, Command>
let manifests: Record<string, unknown>

beforeEach(() => {
  vi.useFakeTimers()
  commandMap = {}
  manifests = { 'acme-outline': {}, 'acme': {} }
  for (const cmd of [
    command('settings:open', 'Open Plugin Settings Modal', { hotkey: 'Ctrl+.' }),
    command('acme-outline:toggle', 'Acme Outline: Toggle outline'),
    command('internal.metadata:rebuild', 'Metadata: Rebuild index'),
    command('acme:run', 'Acme: Run'),
    command('workspace:hidden', 'Hidden command', { showInCommandPanel: false }),
  ]) commandMap[cmd.id] = cmd
})

afterEach(() => vi.useRealTimers())

function createTab() {
  const tab = new HotkeySettingTab(
    { on: vi.fn() } as any,
    { once: (_event: string, listener: () => void) => listener() } as any,
    { t: { settingTabs: { hotkey: t } } } as any,
    { commandMap, setCommandHotkey: vi.fn() } as any,
    { manifests } as any,
  )
  document.body.append(tab.containerEl)
  return tab
}

/** Group titles and the command names under each, in display order. */
function layout(tab: HotkeySettingTab) {
  const groups: Array<[string, string[]]> = []
  for (const row of tab.containerEl.querySelectorAll<HTMLElement>('.typ-hotkey-group, .typ-hotkey-item')) {
    if (row.classList.contains('typ-hotkey-group')) groups.push([row.textContent!.trim(), []])
    else groups[groups.length - 1][1].push(row.querySelector('.typ-setting-name')!.textContent!.trim())
  }
  return groups
}

function search(tab: HotkeySettingTab, query: string) {
  const input = tab.containerEl.querySelector('input')!
  input.value = query
  input.dispatchEvent(new Event('input'))
  vi.advanceTimersByTime(300)
}


describe('HotkeySettingTab command groups', () => {

  it('lists core commands first, then plugin commands by installed plugin id prefix', () => {
    const tab = createTab()

    expect(layout(tab)).toEqual([
      ['Core commands', ['Open Plugin Settings Modal', 'Metadata: Rebuild index']],
      ['Plugin commands', ['Acme Outline: Toggle outline', 'Acme: Run']],
    ])
  })

  it('matches the whole plugin id, not a shared prefix', () => {
    delete manifests.acme
    const tab = createTab()

    expect(layout(tab)).toEqual([
      ['Core commands', ['Open Plugin Settings Modal', 'Metadata: Rebuild index', 'Acme: Run']],
      ['Plugin commands', ['Acme Outline: Toggle outline']],
    ])
  })

  it('still hides commands that are not shown in the command panel', () => {
    const tab = createTab()

    expect(layout(tab).flatMap(([, names]) => names)).not.toContain('Hidden command')
  })

  it('hides a group that the search leaves empty', () => {
    const tab = createTab()

    search(tab, 'outline')

    expect(layout(tab)).toEqual([
      ['Plugin commands', ['Acme Outline: Toggle outline']],
    ])

    search(tab, 'zzz')

    expect(layout(tab)).toEqual([])
  })

  it('shows commands registered since the last visit when the tab is shown again', () => {
    const tab = createTab()
    search(tab, 'acme')

    commandMap['acme:stop'] = command('acme:stop', 'Acme: Stop')
    tab.show()

    expect(layout(tab)).toEqual([
      ['Plugin commands', ['Acme Outline: Toggle outline', 'Acme: Run', 'Acme: Stop']],
    ])
  })

  it('keeps the search box first when the page is shown before the app has loaded', () => {
    let onLoad = () => { }
    const tab = new HotkeySettingTab(
      { on: vi.fn() } as any,
      { once: (_event: string, listener: () => void) => { onLoad = listener } } as any,
      { t: { settingTabs: { hotkey: t } } } as any,
      { commandMap, setCommandHotkey: vi.fn() } as any,
      { manifests } as any,
    )

    tab.show()
    expect(tab.containerEl.childElementCount).toBe(0)

    onLoad()
    expect(tab.containerEl.firstElementChild!.querySelector('input')).not.toBeNull()
    expect(layout(tab)).toHaveLength(2)
  })

  it('names the add-hotkey button, which shows only an icon', () => {
    const tab = createTab()

    const buttons = tab.containerEl.querySelectorAll<HTMLButtonElement>('.typ-hotkey-item button.typ-button')
    expect(buttons.length).toBeGreaterThan(0)
    for (const button of buttons) {
      expect(button.getAttribute('aria-label')).toBe('Add hotkey')
      expect(button.title).toBe('Add hotkey')
    }
  })
})

describe('HotkeySettingTab hotkey removal', () => {

  function hotkeyRow(tab: HotkeySettingTab, title: string) {
    return [...tab.containerEl.querySelectorAll<HTMLElement>('.typ-hotkey-item')]
      .find(row => row.querySelector('.typ-setting-name')!.textContent!.trim() === title)!
  }

  it('names the remove button after the hotkey it removes', () => {
    const tab = createTab()

    const remove = hotkeyRow(tab, 'Open Plugin Settings Modal')
      .querySelector<HTMLButtonElement>('.typ-tag.removable button.typ-close')!
    expect(remove.getAttribute('aria-label')).toBe('Remove hotkey Ctrl + .')
    expect(remove.title).toBe('Remove hotkey Ctrl + .')
  })

  it('moves focus to the add-hotkey button after a removal', () => {
    const tab = createTab()
    const row = hotkeyRow(tab, 'Open Plugin Settings Modal')
    const remove = row.querySelector<HTMLButtonElement>('button.typ-close')!

    remove.focus()
    remove.click()

    const add = row.querySelector<HTMLButtonElement>('button.typ-button')!
    expect(row.querySelector('.typ-tag')).toBeNull()
    expect(add.getAttribute('aria-label')).toBe('Add hotkey')
    expect(document.activeElement).toBe(add)
  })
})

describe('HotkeySettingTab hotkey recording', () => {

  /** Press the add button of an unbound command and return the wait button. */
  function startRecording(tab: HotkeySettingTab) {
    const row = [...tab.containerEl.querySelectorAll<HTMLElement>('.typ-hotkey-item')]
      .find(row => row.querySelector('.typ-setting-name')!.textContent!.trim() === 'Acme: Run')!
    row.querySelector<HTMLButtonElement>('button.typ-button')!.click()
    return row.querySelector<HTMLButtonElement>('button.primary')!
  }

  function key(el: HTMLElement, type: 'keydown' | 'keyup', init: KeyboardEventInit) {
    el.dispatchEvent(new KeyboardEvent(type, { bubbles: true, cancelable: true, ...init }))
  }

  it('ignores the release of the Enter key that pressed the add button', () => {
    const tab = createTab()
    const wait = startRecording(tab)

    key(wait, 'keydown', { key: 'Enter', repeat: true })
    key(wait, 'keyup', { key: 'Enter' })

    expect((tab as any).commands.setCommandHotkey).not.toHaveBeenCalled()
    expect(wait.isConnected).toBe(true)
  })

  it('records Enter when it is pressed and released on the wait button', () => {
    const tab = createTab()
    const wait = startRecording(tab)

    key(wait, 'keydown', { key: 'Enter' })
    key(wait, 'keyup', { key: 'Enter' })

    expect((tab as any).commands.setCommandHotkey).toHaveBeenCalledWith('acme:run', 'Enter')
  })

  it('still records a combination whose keydown an IME consumed', () => {
    const tab = createTab()
    const wait = startRecording(tab)

    key(wait, 'keyup', { key: '.', ctrlKey: true })

    expect((tab as any).commands.setCommandHotkey).toHaveBeenCalledWith('acme:run', 'Ctrl+.')
  })

  const closeSelector = '.typ-tag.removable button.typ-close'

  it('moves focus to the new tag\'s remove button after a fresh Enter is recorded', () => {
    const tab = createTab()
    const wait = startRecording(tab)
    const row = wait.closest('.typ-hotkey-item')!

    key(wait, 'keydown', { key: 'Enter' })
    key(wait, 'keyup', { key: 'Enter' })

    const close = row.querySelector<HTMLButtonElement>(closeSelector)!
    expect(close.isConnected).toBe(true)
    expect(close.getAttribute('aria-label')).toBe('Remove hotkey Enter')
    expect(document.activeElement).toBe(close)
  })

  it('moves focus to the new tag\'s remove button after a keyup recording', () => {
    const tab = createTab()
    const wait = startRecording(tab)
    const row = wait.closest('.typ-hotkey-item')!

    key(wait, 'keyup', { key: '.', ctrlKey: true })

    const close = row.querySelector<HTMLButtonElement>(closeSelector)!
    expect(close.isConnected).toBe(true)
    expect(document.activeElement).toBe(close)
    expect(close.getAttribute('aria-label')).toBe('Remove hotkey Ctrl + .')
  })

  it('moves focus to the new tag\'s remove button after a meta keydown recording', () => {
    const tab = createTab()
    const wait = startRecording(tab)
    const row = wait.closest('.typ-hotkey-item')!

    key(wait, 'keydown', { key: 'k', metaKey: true })

    expect((tab as any).commands.setCommandHotkey).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(row.querySelector(closeSelector))
  })

  it('moves focus only after the hotkey is saved', () => {
    const tab = createTab()
    let focusedDuringSave: Element | null = null
    ;(tab as any).commands.setCommandHotkey.mockImplementation(() => {
      focusedDuringSave = document.activeElement
    })
    const wait = startRecording(tab)
    const row = wait.closest('.typ-hotkey-item')!

    key(wait, 'keyup', { key: '.', ctrlKey: true })

    const close = row.querySelector<HTMLButtonElement>(closeSelector)!
    expect((tab as any).commands.setCommandHotkey).toHaveBeenCalledTimes(1)
    expect(focusedDuringSave).not.toBe(close)
    expect(document.activeElement).toBe(close)
  })
})
