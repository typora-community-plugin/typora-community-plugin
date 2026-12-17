import './settings-modal.scss'
import { Component } from 'src/common/component'
import { PublicStickyEvents } from 'src/common/events'
import { useService } from 'src/common/service'
import { Modal } from "src/ui/components/modal"
import { html } from 'src/utils'
import type { SettingTab } from './setting-tab'
import { AboutTab } from './tabs/about-tab'
import { AppearanceSettingTab } from "./tabs/appearance-setting-tab"
import { FileLinkSettingTab } from './tabs/file-link-setting-tab'
import { HotkeySettingTab } from "./tabs/hotkey-setting-tab"
import { InternalPluginsManagerSettingTab } from './tabs/internal-plugin-manager-setting-tab'
import { PluginManagerSettingTab } from "./tabs/plugin-manager-setting-tab"
import { PluginMarketplaceSettingTab } from './tabs/plugin-marketplace-setting-tab'


/** Makes each group title id unique, even with several modals in one document. */
let navGroupCount = 0


export type SettingsModalEvents = {
  'open'(): void

  /**
   * Emitted once the modal has loaded and its setting groups exist.
   * Sticky: subscribers registered after loading are invoked immediately.
   */
  'load'(): void
}

/**
 * @private
 * @example
 *
 * ```js
 * // Get instance
 * const modal = app.workspace.getViewByType(SettingsModal)
 * ```
 */
export class SettingsModal extends Component {

  private modal!: Modal

  private sidebar!: HTMLElement
  private filterInput!: HTMLInputElement
  private allGroups: HTMLElement[] = []
  private main!: HTMLElement

  activeTab!: SettingTab
  private tabs: SettingTab[] = []
  /**
   * Each tab's own nav item. Lookups go through this map, not the tab's name,
   * because two plugins may share a name and a name may hold any character.
   */
  private navItems = new Map<SettingTab, HTMLElement>()

  private _events = new PublicStickyEvents<SettingsModalEvents>('settings-modal')

  constructor(
    private config = useService('config-repository'),
    private i18n = useService('i18n'),
    private commands = useService('command-manager'),
  ) {
    super()

    this._events.setSticky('load')

    config.on('switch', () => {
      const t = i18n.t.settingModal
      this.modal.setHeader(
        this.config.isUsingGlobalConfig
          ? t.titleGlobal
          : t.titleVault)
      this.openTab(this.tabs[0])
    })
  }

  onload() {
    const t = this.i18n.t.settingModal

    this.register(
      this.commands.register({
        id: 'settings:open',
        title: t.commandOpen,
        scope: 'global',
        hotkey: 'Ctrl+.',
        callback: () => {
          this._events.emit('open')
          this.modal.open()
        },
      }))

    this.modal = new Modal({
      className: 'typ-settings-modal'
    })
      .then(el => {
        // fix: clicking on the link in setting modal (out of editor) will close Typora unexpectly
        el.addEventListener('click', event => {
          const anchorEl = (event.target as HTMLElement).closest('a')
          if (anchorEl?.getAttribute('href')) {
            event.preventDefault()
            event.stopPropagation()
            useService('app').openLink(anchorEl.getAttribute('href')!)
          }
        })
      })
      .setHeader(this.config.isUsingGlobalConfig
        ? t.titleGlobal
        : t.titleVault
      )
      .setBody(body => {
        body.append(
          this.sidebar = html`<div class="typ-sidebar" role="navigation"></div>`,
          this.main = html`<div class="typ-main"></div>`,
        )

        this.sidebar.setAttribute('aria-label', t.navLabel)
        this.sidebar.addEventListener('click', this.onItemClick)
        this.sidebar.addEventListener('keydown', this.onNavKeydown)

        this.filterInput = html`<input class="typ-nav__filter" type="text" placeholder="${t.filterPlaceholder}">` as HTMLInputElement
        // A placeholder is not an accessible name, and it disappears once the user types.
        this.filterInput.setAttribute('aria-label', t.filterPlaceholder)
        this.filterInput.addEventListener('input', this.onFilterInput)
        this.sidebar.append(this.filterInput)
      })

    super.onload()

    this.addGroup(t.groupCore)
    this.addGroupedTab(0, new FileLinkSettingTab())
    this.addGroupedTab(0, new AppearanceSettingTab())
    this.addGroupedTab(0, new HotkeySettingTab())
    this.addGroupedTab(0, new InternalPluginsManagerSettingTab())
    this.addGroupedTab(0, new PluginMarketplaceSettingTab())
    this.addGroupedTab(0, new PluginManagerSettingTab())
    this.addGroupedTab(0, new AboutTab())

    this.addGroup(t.groupInternalPlugins)

    this.addGroup(t.groupPlugins)

    this._events.emit('load')
  }

  private onItemClick = (event: MouseEvent) => {
    const item = (event.target as HTMLElement).closest('.typ-nav__item') as HTMLElement | null
    if (!item) return

    const tab = this.tabs.find(tab => this.navItems.get(tab) === item)
    if (tab) this.openTab(tab)
  }

  /**
   * Keyboard support for the nav items: Enter or Space opens a page, and the
   * arrow keys, Home and End move focus between the items the filter shows.
   * ArrowDown in the filter box moves to the first visible item.
   */
  private onNavKeydown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    const visible = this.visibleNavItems()

    if (target === this.filterInput) {
      if (event.key !== 'ArrowDown' || !visible.length) return
      event.preventDefault()
      visible[0].focus()
      return
    }

    const item = target.closest('.typ-nav__item') as HTMLElement | null
    if (!item) return

    let next: HTMLElement | undefined
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault()
        item.click()
        return
      case 'ArrowDown':
        next = visible[visible.indexOf(item) + 1]
        break
      case 'ArrowUp':
        next = visible[visible.indexOf(item) - 1]
        break
      case 'Home':
        next = visible[0]
        break
      case 'End':
        next = visible[visible.length - 1]
        break
      default:
        return
    }

    event.preventDefault()
    next?.focus()
  }

  /** Nav items in display order, without those the filter has hidden. */
  private visibleNavItems() {
    return Array.from(this.sidebar.querySelectorAll<HTMLElement>('.typ-nav__item'))
      .filter(item => item.style.display !== 'none'
        && (item.closest('.typ-nav__group') as HTMLElement | null)?.style.display !== 'none')
  }

  private onFilterInput = () => {
    this.applyFilter()
  }

  private applyFilter() {
    const keyword = this.filterInput.value.trim().toLowerCase()

    for (const group of this.allGroups) {
      const items = Array.from(group.querySelectorAll<HTMLElement>('.typ-nav__item'))
      let visible = 0

      for (const item of items) {
        const name = item.querySelector('.typ-nav__item-name')?.textContent?.toLowerCase() ?? ''
        const matched = keyword === '' || name.includes(keyword)
        item.style.display = matched ? '' : 'none'
        if (matched) visible++
      }

      group.style.display = keyword === '' || visible > 0 ? '' : 'none'
    }
  }

  private addGroup(text: string) {
    const titleId = `typ-nav__group-title-${++navGroupCount}`
    const group = html`<section class="typ-nav__group" role="group" aria-labelledby="${titleId}"></section>`
    this.sidebar.append(group)
    group.append(html`<div class="typ-nav__group-title" id="${titleId}">${text}</div>`)
    this.allGroups.push(group)
    return group
  }

  addGroupedTab(groupIndex: number, tab: SettingTab) {
    const group = this.allGroups[groupIndex]
    if (!group) throw new Error(`SettingsModal: group at index ${groupIndex} not found`)

    this.tabs.push(tab)

    // @deprecated
    tab.load()

    if (this.tabs.length === 1) {
      this.activeTab = this.tabs[0] as SettingTab
      setTimeout(() => this.openTab(this.activeTab))
    }

    const item = this.createNavItem(tab)
    this.navItems.set(tab, item)
    group.append(item)

    if (groupIndex > 0) {
      this.sortGroup(group)
    }

    if (this.filterInput?.value) {
      this.applyFilter()
    }

    return () => this.removeTab(tab)
  }

  private createNavItem(tab: SettingTab) {
    // Names and pills go in as text, never as markup, so any character shows
    // as itself. `data-name` stays as a hook for styles and plugins.
    const item = html`<div class="typ-nav__item" role="button" tabindex="0"></div>`
    item.dataset.name = tab.name

    const name = html`<span class="typ-nav__item-name"></span>`
    name.textContent = tab.name
    item.append(name)

    if (tab.pill !== undefined && tab.pill !== '') {
      item.append(this.createBadge(tab.pill))
    }

    return item
  }

  private createBadge(pill: string | number) {
    const badge = html`<span class="typ-nav__badge"></span>`
    badge.textContent = String(pill)
    return badge
  }

  /**
   * Set (or remove with `undefined`/`''`) the pill/badge of a tab's nav item.
   */
  setTabPill(tab: SettingTab, pill?: string | number) {
    const item = this.navItems.get(tab)
    if (!item) return

    const badge = item.querySelector('.typ-nav__badge')
    if (pill === undefined || pill === '') {
      badge?.remove()
      return
    }

    if (badge) {
      badge.textContent = String(pill)
    } else {
      item.append(this.createBadge(pill))
    }
  }

  private sortGroup(group: HTMLElement) {
    const items = Array.from(group.querySelectorAll('.typ-nav__item')) as HTMLElement[]
    items.sort((a, b) => {
      const nameA = a.querySelector('.typ-nav__item-name')?.textContent ?? ''
      const nameB = b.querySelector('.typ-nav__item-name')?.textContent ?? ''
      return nameA.localeCompare(nameB)
    })
    for (const item of items) {
      group.appendChild(item)
    }
  }

  removeTab(tab: SettingTab) {
    const item = this.navItems.get(tab)
    if (!item) return

    item.remove()
    this.navItems.delete(tab)
    this.tabs = this.tabs.filter(t => t !== tab)

    const wasActive = this.activeTab === tab
    if (wasActive) {
      tab.containerEl.remove()
      tab.hide()
    }

    // Pair with the deprecated `tab.load()` in `addGroupedTab`.
    tab.unload()

    if (wasActive) {
      const next = this.tabs[0]
      if (next) {
        this.activeTab = next
        const nextItem = this.navItems.get(next)
        nextItem?.classList.add('active')
        nextItem?.setAttribute('aria-current', 'page')
        this.main.append(next.containerEl)
        next.show()
      }
    }

    if (this.filterInput?.value) {
      this.applyFilter()
    }
  }

  openTab(tab: SettingTab) {
    // A tab that was never added, or has been removed, has no page to show.
    const item = this.navItems.get(tab)
    if (!item) return

    const previous = this.sidebar.querySelector('.active')
    previous?.classList.remove('active')
    previous?.removeAttribute('aria-current')

    item.classList.add('active')
    item.setAttribute('aria-current', 'page')

    this.activeTab?.containerEl?.remove()
    this.activeTab?.hide()

    this.activeTab = tab

    this.main.append(tab.containerEl)
    this.activeTab.show()
  }

  on(...args: Parameters<PublicStickyEvents<SettingsModalEvents>['on']>) {
    return this._events.on(...args)
  }

  once(...args: Parameters<PublicStickyEvents<SettingsModalEvents>['once']>) {
    return this._events.once(...args)
  }
}
