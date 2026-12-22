import 'src/setup-test-env'
import { Menu } from 'src/ui/components/menu'
import { SidedockTabs } from 'src/ui/layout/sidedock/tabs'
import { onSidedockTabsContextMenu } from 'src/ui/layout/tabs/contextmenu'
import { afterEach, describe, expect, it, vi } from 'vitest'


function createLeaf(path: string) {
  const containerEl = document.createElement('div')
  containerEl.className = 'typ-workspace-leaf'
  const view = {
    open: vi.fn(),
    close: vi.fn(),
  }
  const leaf = {
    type: 'leaf',
    state: { path },
    containerEl,
    view,
  } as any
  return leaf
}

function createTabs(paths: string[]) {
  const tabEls = new Map<string, HTMLElement>()
  const tabContentEl = document.createElement('div')
  const leaves = paths.map(path => {
    const leaf = createLeaf(path)
    tabContentEl.append(leaf.containerEl)

    const tabEl = document.createElement('div')
    tabEl.className = 'typ-tab'
    tabEl.dataset.id = path
    tabEl.setAttribute('title', `Tab ${path}`)
    tabEls.set(path, tabEl)
    return leaf
  })

  const tabHeader = {
    getTabById: (id: string) => tabEls.get(id),
    activeTab: (tabEl?: HTMLElement | null) => {
      tabEls.forEach(el => el.classList.remove('active'))
      tabEl?.classList.add('active')
    },
  }

  const tabs = Object.assign(Object.create(SidedockTabs.prototype), {
    type: 'tabs',
    children: leaves,
    tabContentEl,
    tabHeader,
    containerEl: document.createElement('div'),
    _listeners: {},
    disabledTabPaths: new Set<string>(),
  }) as any

  tabs._activeLeaf = leaves[0]
  tabHeader.activeTab(tabEls.get(paths[0]))
  leaves[0].containerEl.classList.add('mod-active')

  return { tabs: tabs as SidedockTabs, leaves, tabEls }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('SidedockTabs tab enabled state', () => {

  it('disables an active tab, closes its view and activates the next enabled tab', () => {
    const { tabs, leaves, tabEls } = createTabs(['a', 'b'])

    tabs.setTabEnabled('a', false)

    expect(tabs.isTabEnabled('a')).toBe(false)
    expect(tabs.isTabEnabled('b')).toBe(true)
    expect(tabEls.get('a')!.classList.contains('is-disabled')).toBe(true)
    expect(leaves[0].containerEl.classList.contains('is-disabled')).toBe(true)
    expect(tabEls.get('a')!.classList.contains('active')).toBe(false)
    expect(leaves[0].containerEl.classList.contains('mod-active')).toBe(false)
    expect(leaves[0].view.close).toHaveBeenCalledTimes(1)
    expect(leaves[1].view.open).toHaveBeenCalledTimes(1)
    expect(tabEls.get('b')!.classList.contains('active')).toBe(true)
    expect(leaves[1].containerEl.classList.contains('mod-active')).toBe(true)
    expect(tabs.activeLeaf).toBe(leaves[1])
  })

  it('disables an inactive tab without changing the active tab', () => {
    const { tabs, leaves } = createTabs(['a', 'b'])

    tabs.setTabEnabled('b', false)

    expect(tabs.isTabEnabled('b')).toBe(false)
    expect(leaves[0].view.close).not.toHaveBeenCalled()
    expect(leaves[1].view.open).not.toHaveBeenCalled()
    expect(tabs.activeLeaf).toBe(leaves[0])
  })

  it('does not disable the last enabled tab', () => {
    const { tabs, leaves } = createTabs(['a'])
    const first = createTabs(['a', 'b'])

    tabs.setTabEnabled('a', false)
    expect(tabs.isTabEnabled('a')).toBe(true)
    expect(leaves[0].view.close).not.toHaveBeenCalled()
    expect(tabs.activeLeaf).toBe(leaves[0])

    first.tabs.setTabEnabled('b', false)
    first.tabs.setTabEnabled('a', false)
    expect(first.tabs.isTabEnabled('a')).toBe(true)
    expect(first.tabs.isTabEnabled('b')).toBe(false)
    expect(first.leaves[0].view.close).not.toHaveBeenCalled()
    expect(first.tabs.activeLeaf).toBe(first.leaves[0])
  })

  it('keeps the active tab when re-enabling an inactive tab', () => {
    const { tabs, leaves, tabEls } = createTabs(['a', 'b'])

    tabs.setTabEnabled('b', false)
    tabs.setTabEnabled('b', true)

    expect(tabEls.get('b')!.classList.contains('is-disabled')).toBe(false)
    expect(leaves[1].containerEl.classList.contains('is-disabled')).toBe(false)
    expect(leaves[1].view.open).not.toHaveBeenCalled()
    expect(tabs.activeLeaf).toBe(leaves[0])
  })
})

describe('MenuItem checked state', () => {

  it('uses Typora state-on check mark for checked items and nothing for unchecked items', () => {
    const menu = new Menu()
    menu.addItem(item => item.setKey('item').setTitle('Tab').setChecked(true))

    const anchor = menu.containerEl.querySelector('.typ-menuitem > a')!
    expect(anchor.getAttribute('role')).toBe('menuitemcheckbox')
    expect(anchor.getAttribute('aria-checked')).toBe('true')
    expect(anchor.classList.contains('state-on')).toBe(true)
    expect(anchor.textContent).toBe('Tab')

    const menu2 = new Menu()
    menu2.addItem(item => item.setKey('item').setTitle('Tab').setChecked(false))
    const anchor2 = menu2.containerEl.querySelector('.typ-menuitem > a')!
    expect(anchor2.getAttribute('aria-checked')).toBe('false')
    expect(anchor2.classList.contains('state-on')).toBe(false)
  })
})

describe('onSidedockTabsContextMenu', () => {

  it('shows a checked menu item for each tab and toggles its enabled state', async () => {
    const { tabs, tabEls } = createTabs(['a', 'b'])
    const wrapper = document.createElement('div')
    wrapper.className = 'typ-tabs-wrapper'
    const target = document.createElement('div')
    target.className = 'typ-tab'
    wrapper.append(target)
    document.body.append(wrapper)

    const updateEmptyState = vi.fn()
    const sidedock = {
      type: 'sidedock',
      findNode: (iteratee: (node: any) => boolean) => iteratee(tabs) ? tabs : null,
      updateEmptyState,
    }
    tabs.parent = sidedock as any
    const handler = onSidedockTabsContextMenu(sidedock as any)

    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 20 })
    target.addEventListener('contextmenu', handler as EventListener)
    target.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    await new Promise(resolve => setTimeout(resolve, 0))

    const menu = document.querySelector('.typ-menu')!
    const items = [...menu.querySelectorAll<HTMLElement>('.typ-menuitem')]
    expect(items.map(item => item.textContent)).toEqual(['Tab a', 'Tab b'])
    expect(items[0].querySelector('a')!.getAttribute('aria-checked')).toBe('true')
    expect(items[1].querySelector('a')!.getAttribute('aria-checked')).toBe('true')

    items[1].querySelector<HTMLElement>('a')!.click()

    expect(tabs.isTabEnabled('b')).toBe(false)
    expect(tabEls.get('b')!.classList.contains('is-disabled')).toBe(true)
    expect(updateEmptyState).toHaveBeenCalledTimes(1)
  })

  it('ignores context menus outside the tab bar', async () => {
    const { tabs } = createTabs(['a'])
    const target = document.createElement('div')
    document.body.append(target)
    const sidedock = {
      findNode: () => tabs,
      updateEmptyState: vi.fn(),
    }
    const handler = onSidedockTabsContextMenu(sidedock as any)
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    target.addEventListener('contextmenu', handler as EventListener)
    target.dispatchEvent(event)
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(event.defaultPrevented).toBe(false)
    expect(document.querySelector('.typ-menu.typ-open')).toBeNull()
  })
})
