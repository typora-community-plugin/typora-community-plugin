import './index.scss'
import { useSettingEffect } from 'src/settings/use-setting-effect'
import { EmptyView } from 'src/ui/views/empty-view'
import { noop } from 'src/utils'
import { useActiveLeaf } from '../use-active-leaf'
import type { WorkspaceLeaf } from '../workspace-leaf'
import type { WorkspaceNode } from '../workspace-node'
import { WorkspaceParent } from "../workspace-parent"
import { createEmptyLeaf } from '../workspace-utils'
import { FileTab, FileTabContainer, UntitledTab } from './file-tabs'


function enabledFileTabsProps(tabs: WorkspaceTabs) {
  return {
    className: 'typ-workspace-tab-header',
    onToggle: (tabId: string, tabEl: HTMLElement) => {
      const leaf = tabs.toggleTab(tabId, tabEl)
      const [, setActiveLeaf] = useActiveLeaf()
      setActiveLeaf(leaf)
    },
    onClose: (tabId: string, tabEl: HTMLElement) => tabs.removeTab(tabId, tabEl),
  }
}

function disabledFileTabsProps(tabs: WorkspaceTabs) {
  return {
    className: 'typ-workspace-tab-header',
    onToggle: noop,
    onClose: noop,
  }
}

export class WorkspaceTabs extends WorkspaceParent {

  type = 'tabs'

  tabHeader = new FileTabContainer(enabledFileTabsProps(this))

  tabContentEl: HTMLElement

  constructor() {
    super()

    $(this.containerEl)
      .addClass('typ-workspace-tabs')
      .append(this.tabHeader.containerEl)
      .append(this.tabContentEl = $('<div class="typ-workspace-tab-content">')[0])

    useSettingEffect('useWorkspaceTabs', (isEnabled) => {
      setTimeout(() => {
        if (!this.containerEl.closest('.typ-workspace-root')) return

        // @ts-expect-error
        this.tabHeader.props =
          isEnabled ? enabledFileTabsProps(this) : disabledFileTabsProps(this)

        $(this.tabHeader.containerEl)
          .css({ display: isEnabled ? 'block' : 'none' })
      })
    })
  }

  insertChild(index: number, child: WorkspaceLeaf) {
    this.tabHeader.insertTab(index, child.state.path ? new FileTab(child.state.path) : new UntitledTab())
    super.insertChild(index, child)
    this.toggleTab(child.state.path)

    if (
      this.children.length === 2 &&
      (this.children[0] as WorkspaceLeaf).state.path.startsWith(`typ://${EmptyView.type}`)
    ) {
      this.removeChild(this.children[0])
    }
  }

  _insertChildEl(index: number, child: WorkspaceLeaf) {
    this.tabContentEl.querySelector('.mod-active')?.classList.remove('mod-active')
    child.containerEl.classList.add('mod-active')
    this.tabContentEl.insertBefore(child.containerEl, this.tabContentEl.children[index])
  }

  removeChild(child: WorkspaceNode): void {
    this.removeTab((child as WorkspaceLeaf).state.path)
  }

  // --------- Tab Operators ---------

  protected _activeLeaf: WorkspaceLeaf | undefined

  get activeLeaf(): WorkspaceLeaf {
    return (this._activeLeaf && this.children.includes(this._activeLeaf)
      ? this._activeLeaf
      : this.children[0]) as WorkspaceLeaf
  }

  toggleTab(path: string, tabEl?: HTMLElement): WorkspaceLeaf {
    const leaf = (this.children as WorkspaceLeaf[]).find(c => c.state.path === path)
    if (!leaf) return this.activeLeaf

    const prevLeaf = this.activeLeaf
    if (prevLeaf && prevLeaf !== leaf) prevLeaf.view.close()
    this.tabContentEl.querySelector('.mod-active')?.classList.remove('mod-active')

    tabEl ??= this.tabHeader.getTabById(path)
    this.tabHeader.activeTab(tabEl)

    leaf.containerEl.classList.add('mod-active')
    leaf.view.open()

    this._activeLeaf = leaf

    this.emit('tab:toggle', leaf)
    return leaf
  }

  renameTab(oldPath: string, newPath: string): void {
    const tabEl = this.tabHeader.getTabById(oldPath)
    const newTab = new FileTab(newPath)
    this.tabHeader.renameTab(tabEl, newTab)

    const leaf = (this.children as WorkspaceLeaf[]).find(c => c.state.path === oldPath)!
    leaf.state.path = newPath
    leaf.view.setIcon(leaf.view.icon)
  }

  removeTab(path: string, tabEl?: HTMLElement): void {
    tabEl ??= this.tabHeader.getTabById(path)
    const leaf = (this.children as WorkspaceLeaf[]).find(c => c.state.path === path)
    if (!tabEl || !leaf) return
    this.tabHeader.closeTab(tabEl)
    leaf.view.close()
    super.removeChild(leaf)

    if (!this.children.length) {
      if (this.getRoot() !== this.parent || this.parent.children.length > 1) {
        this.parent!.removeChild(this)
      }
      else {
        this.appendChild(createEmptyLeaf())
      }
    }
  }

  removeOthers(path: string): WorkspaceLeaf {
    const leaf = this.toggleTab(path)
    this.tabHeader.closeOtherTabs(this.tabHeader.getTabById(path))
    return leaf
  }

  removeRight(path: string): WorkspaceLeaf {
    const leaf = this.toggleTab(path)
    this.tabHeader.closeRightTabs(this.tabHeader.getTabById(path))
    return leaf
  }
}
