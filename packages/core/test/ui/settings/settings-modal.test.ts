import 'src/setup-test-env'
import { SettingTab } from 'src/ui/settings/setting-tab'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'


function stubTab(name: string) {
  return class extends SettingTab {
    get name() { return name }
  }
}

function lifecycleTab(name: string, events: string[]) {
  return class extends SettingTab {
    get name() { return name }
    onload() { events.push('load') }
    onunload() { events.push('unload') }
    onshow() { events.push('show') }
    onhide() { events.push('hide') }
  }
}

vi.mock('src/ui/settings/tabs/file-link-setting-tab', () => ({ FileLinkSettingTab: stubTab('File & Link') }))
vi.mock('src/ui/settings/tabs/appearance-setting-tab', () => ({ AppearanceSettingTab: stubTab('Appearance') }))
vi.mock('src/ui/settings/tabs/hotkey-setting-tab', () => ({ HotkeySettingTab: stubTab('Hotkey') }))
vi.mock('src/ui/settings/tabs/internal-plugin-manager-setting-tab', () => ({ InternalPluginsManagerSettingTab: stubTab('Core Plugins') }))
vi.mock('src/ui/settings/tabs/plugin-marketplace-setting-tab', () => ({ PluginMarketplaceSettingTab: stubTab('Plugin Marketplace') }))
vi.mock('src/ui/settings/tabs/plugin-manager-setting-tab', () => ({ PluginManagerSettingTab: stubTab('Installed Plugins') }))
vi.mock('src/ui/settings/tabs/about-tab', () => ({ AboutTab: stubTab('About') }))

const { SettingsModal } = await import('src/ui/settings/settings-modal')


const i18n = {
  t: {
    settingModal: {
      commandOpen: 'Open Plugin Settings Modal',
      filterPlaceholder: 'Filter settings...',
      titleGlobal: 'Global Settings',
      titleVault: 'Vault Settings',
      groupCore: 'Core',
      groupInternalPlugins: 'Core Plugins',
      groupPlugins: 'Community Plugins',
      navLabel: 'Settings pages',
    },
  },
}

let modal: InstanceType<typeof SettingsModal>
let sidebar: HTMLElement

beforeAll(() => {
  modal = new SettingsModal(
    { isUsingGlobalConfig: true, on: vi.fn() } as any,
    i18n as any,
    { register: vi.fn(() => vi.fn()) } as any,
  )
  modal.load()
  sidebar = document.querySelector('.typ-settings-modal .typ-sidebar') as HTMLElement
  // The modal starts hidden, and hidden elements cannot take focus.
  ;(sidebar.closest('.typ-modal__wrapper') as HTMLElement).style.display = ''
})

beforeEach(() => {
  const filter = sidebar.querySelector('.typ-nav__filter') as HTMLInputElement
  filter.value = ''
  filter.dispatchEvent(new Event('input'))
})

function items() {
  return Array.from(sidebar.querySelectorAll<HTMLElement>('.typ-nav__item'))
}

function item(name: string) {
  return items().find(el => el.dataset.name === name)!
}

function press(el: HTMLElement, key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  el.dispatchEvent(event)
  return event
}


describe('SettingsModal navigation accessibility', () => {

  it('names the sidebar as navigation and labels each group by its title', () => {
    expect(sidebar.getAttribute('role')).toBe('navigation')
    expect(sidebar.getAttribute('aria-label')).toBe('Settings pages')

    const groups = Array.from(sidebar.querySelectorAll<HTMLElement>('.typ-nav__group'))
    expect(groups.map(group => group.getAttribute('role'))).toEqual(['group', 'group', 'group'])
    const title = groups[0].querySelector('.typ-nav__group-title')!
    expect(title.id).not.toBe('')
    expect(groups[0].getAttribute('aria-labelledby')).toBe(title.id)
  })

  it('gives the filter box an accessible name, not only a placeholder', () => {
    const filter = sidebar.querySelector('.typ-nav__filter')!
    expect(filter.getAttribute('aria-label')).toBe('Filter settings...')
  })

  it('makes every item a focusable button and keeps the existing class and data-name hooks', () => {
    for (const el of items()) {
      expect(el.classList.contains('typ-nav__item')).toBe(true)
      expect(el.dataset.name).toBeTruthy()
      expect(el.getAttribute('role')).toBe('button')
      expect(el.tabIndex).toBe(0)
    }
  })

  it('marks only the open page with aria-current', () => {
    item('Hotkey').click()

    expect(item('Hotkey').getAttribute('aria-current')).toBe('page')
    expect(item('Hotkey').classList.contains('active')).toBe(true)
    expect(items().filter(el => el.hasAttribute('aria-current'))).toHaveLength(1)

    item('About').click()

    expect(item('Hotkey').hasAttribute('aria-current')).toBe(false)
    expect(item('About').getAttribute('aria-current')).toBe('page')
  })

  it('opens a page with Enter or Space', () => {
    expect(press(item('Appearance'), 'Enter').defaultPrevented).toBe(true)
    expect(modal.activeTab.name).toBe('Appearance')

    expect(press(item('Plugin Marketplace'), ' ').defaultPrevented).toBe(true)
    expect(modal.activeTab.name).toBe('Plugin Marketplace')
  })

  it('moves focus with the arrow keys, Home and End', () => {
    const all = items()
    all[0].focus()

    press(all[0], 'ArrowDown')
    expect(document.activeElement).toBe(all[1])

    press(all[1], 'ArrowUp')
    expect(document.activeElement).toBe(all[0])

    press(all[0], 'End')
    expect(document.activeElement).toBe(all[all.length - 1])

    press(all[all.length - 1], 'Home')
    expect(document.activeElement).toBe(all[0])
  })

  it('skips items the sidebar filter has hidden', () => {
    const filter = sidebar.querySelector('.typ-nav__filter') as HTMLInputElement
    filter.value = 'plugin'
    filter.dispatchEvent(new Event('input'))

    const visible = items().filter(el => el.style.display !== 'none')
    expect(visible.map(el => el.dataset.name)).toEqual(['Core Plugins', 'Plugin Marketplace', 'Installed Plugins'])

    visible[0].focus()
    press(visible[0], 'ArrowDown')
    expect(document.activeElement).toBe(visible[1])

    press(visible[1], 'End')
    expect(document.activeElement).toBe(visible[visible.length - 1])
  })

  it('moves from the filter box to the first visible item with ArrowDown', () => {
    const filter = sidebar.querySelector('.typ-nav__filter') as HTMLInputElement
    filter.value = 'about'
    filter.dispatchEvent(new Event('input'))
    filter.focus()

    expect(press(filter, 'ArrowDown').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(item('About'))
  })

  it('gives items added later the same semantics', () => {
    const PluginTab = stubTab('Zeta Plugin')
    modal.addGroupedTab(2, new PluginTab())

    const added = item('Zeta Plugin')
    expect(added.getAttribute('role')).toBe('button')
    expect(added.tabIndex).toBe(0)
  })
})

describe('SettingsModal tab identity', () => {

  /** Add a plugin tab and return it, its own nav item, and its disposer. */
  function addPluginTab(name: string) {
    const before = new Set(items())
    const tab = new (stubTab(name))()
    const dispose = modal.addGroupedTab(2, tab)
    const entry = items().find(el => !before.has(el))!
    return { tab, entry, dispose }
  }

  function twins() {
    const first = addPluginTab('Twin')
    const second = addPluginTab('Twin')
    return { first, second, dispose: () => { first.dispose(); second.dispose() } }
  }

  it('opens the tab whose item was clicked when two tabs share a name', () => {
    const { first, second, dispose } = twins()

    second.entry.click()
    expect(modal.activeTab).toBe(second.tab)
    expect(second.entry.classList.contains('active')).toBe(true)
    expect(first.entry.classList.contains('active')).toBe(false)

    first.entry.click()
    expect(modal.activeTab).toBe(first.tab)
    dispose()
  })

  it('marks the item of the opened tab, not the first with its name', () => {
    const { first, second, dispose } = twins()

    modal.openTab(second.tab)

    expect(second.entry.getAttribute('aria-current')).toBe('page')
    expect(first.entry.hasAttribute('aria-current')).toBe(false)
    dispose()
  })

  it('sets the pill on the given tab only', () => {
    const { first, second, dispose } = twins()

    modal.setTabPill(second.tab, 3)

    expect(second.entry.querySelector('.typ-nav__badge')?.textContent).toBe('3')
    expect(first.entry.querySelector('.typ-nav__badge')).toBeNull()
    dispose()
  })

  it('removes the item of the removed tab and keeps its namesake', () => {
    const { first, second } = twins()

    second.dispose()

    expect(second.entry.isConnected).toBe(false)
    expect(first.entry.isConnected).toBe(true)
    first.dispose()
    expect(first.entry.isConnected).toBe(false)
  })

  it('handles a name with quotes', () => {
    const name = 'Say "hi"'
    const { tab, entry, dispose } = addPluginTab(name)

    expect(entry.dataset.name).toBe(name)
    expect(entry.querySelector('.typ-nav__item-name')!.textContent).toBe(name)

    entry.click()
    expect(modal.activeTab).toBe(tab)
    modal.setTabPill(tab, 'new')
    expect(entry.querySelector('.typ-nav__badge')?.textContent).toBe('new')

    dispose()
    expect(entry.isConnected).toBe(false)
  })

  it('shows a name with angle brackets as text, not markup', () => {
    const name = 'A <b>bold</b> plugin'
    const { entry, dispose } = addPluginTab(name)

    expect(entry.querySelector('.typ-nav__item-name')!.textContent).toBe(name)
    expect(entry.querySelector('b')).toBeNull()
    dispose()
  })

  it('shows a pill as text, not markup', () => {
    const { tab, entry, dispose } = addPluginTab('Pill Plugin')

    modal.setTabPill(tab, '<i>2</i>')

    expect(entry.querySelector('.typ-nav__badge')!.textContent).toBe('<i>2</i>')
    expect(entry.querySelector('i')).toBeNull()
    dispose()
  })

  it('leaves the open page alone when asked to open a tab it does not list', () => {
    const { tab, dispose } = addPluginTab('Gone')
    dispose()
    item('About').click()

    expect(() => modal.openTab(tab)).not.toThrow()
    expect(modal.activeTab.name).toBe('About')
    expect(item('About').getAttribute('aria-current')).toBe('page')
  })
})

describe('SettingsModal tab lifecycle', () => {

  it('unloads a removed tab, pairing the deprecated load()', () => {
    const events: string[] = []
    const tab = new (lifecycleTab('Lifecycle', events))()

    const dispose = modal.addGroupedTab(2, tab)
    expect(events).toEqual(['load'])

    dispose()
    expect(events).toEqual(['load', 'unload'])
  })

  it('unloads a tab only once when removed more than once', () => {
    const events: string[] = []
    const tab = new (lifecycleTab('Once', events))()
    const dispose = modal.addGroupedTab(2, tab)

    dispose()
    dispose()
    modal.removeTab(tab)

    expect(events).toEqual(['load', 'unload'])
  })

  it('does not unload a tab that was never added', () => {
    const events: string[] = []
    const tab = new (lifecycleTab('Never', events))()

    modal.removeTab(tab)

    expect(events).toEqual([])
  })

  it('does not unload twice when the plugin already unloaded its tab', () => {
    const events: string[] = []
    const tab = new (lifecycleTab('Manual', events))()
    const dispose = modal.addGroupedTab(2, tab)

    tab.unload()
    dispose()

    expect(events).toEqual(['load', 'unload'])
  })

  it('hides, removes and unloads the open page and opens another tab', () => {
    const events: string[] = []
    const tab = new (lifecycleTab('Open gone', events))()
    const dispose = modal.addGroupedTab(2, tab)
    modal.openTab(tab)
    events.length = 0

    dispose()

    expect(events).toEqual(['hide', 'unload'])
    expect(tab.containerEl.isConnected).toBe(false)
    expect(modal.activeTab).not.toBe(tab)
    expect(modal.activeTab.name).toBe('File & Link')
    expect(modal.activeTab.containerEl.isConnected).toBe(true)
    const active = items().find(el => el.dataset.name === modal.activeTab.name)!
    expect(active.classList.contains('active')).toBe(true)
    expect(active.getAttribute('aria-current')).toBe('page')
  })
})
