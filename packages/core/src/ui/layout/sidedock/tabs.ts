import { WorkspaceTabs } from '../tabs'
import type { WorkspaceLeaf } from '../workspace-leaf'
import type { WorkspaceSidedock } from '.'


/**
 * Right-side dock tab group.
 *
 * Extends {@link WorkspaceTabs} with per-tab enabled state:
 * disabled tabs are hidden and cannot be activated, while at least one tab
 * stays enabled.
 */
export class SidedockTabs extends WorkspaceTabs {

  private disabledTabPaths = new Set<string>()

  /** @override */
  get activeLeaf(): WorkspaceLeaf {
    return (this._activeLeaf && this.children.includes(this._activeLeaf)
      && this.isTabEnabled(this._activeLeaf.state.path)
      ? this._activeLeaf
      : this.children.find(c => this.isTabEnabled((c as WorkspaceLeaf).state.path))
        ?? this.children[0]) as WorkspaceLeaf
  }

  /** @override */
  insertChild(index: number, child: WorkspaceLeaf) {
    super.insertChild(index, child)
    this._updateSidedockEmptyState()
  }

  /** @override */
  toggleTab(path: string, tabEl?: HTMLElement): WorkspaceLeaf {
    if (!this.isTabEnabled(path)) return this.activeLeaf
    return super.toggleTab(path, tabEl)
  }

  isTabEnabled(path: string): boolean {
    return !this.disabledTabPaths.has(path)
  }

  setTabEnabled(path: string, isEnabled: boolean): void {
    const leaf = (this.children as WorkspaceLeaf[]).find(c => c.state.path === path)
    if (!leaf || isEnabled === this.isTabEnabled(path)) return

    // Keep at least one tab enabled.
    if (!isEnabled && !(this.children as WorkspaceLeaf[])
      .some(c => c !== leaf && this.isTabEnabled(c.state.path))) return

    const tabEl = this.tabHeader.getTabById(path)

    if (isEnabled) {
      this.disabledTabPaths.delete(path)
      tabEl?.classList.remove('is-disabled')
      leaf.containerEl.classList.remove('is-disabled')

      if (!this._activeLeaf || !this.children.includes(this._activeLeaf)
        || !this.isTabEnabled(this._activeLeaf.state.path)) {
        this.toggleTab(path)
      }
    }
    else {
      this.disabledTabPaths.add(path)
      tabEl?.classList.add('is-disabled')
      leaf.containerEl.classList.add('is-disabled')

      if (this._activeLeaf === leaf) {
        leaf.view.close()
        leaf.containerEl.classList.remove('mod-active')
        tabEl?.classList.remove('active')
        this._activeLeaf = undefined

        const nextLeaf = (this.children as WorkspaceLeaf[])
          .find(c => c !== leaf && this.isTabEnabled(c.state.path))
        if (nextLeaf) this.toggleTab(nextLeaf.state.path)
      }
    }

    this._updateSidedockEmptyState()
  }

  /** @override */
  renameTab(oldPath: string, newPath: string): void {
    const wasDisabled = this.disabledTabPaths.delete(oldPath)
    if (wasDisabled) this.disabledTabPaths.add(newPath)

    super.renameTab(oldPath, newPath)

    if (wasDisabled) {
      this.tabHeader.getTabById(newPath)?.classList.add('is-disabled')
      const leaf = (this.children as WorkspaceLeaf[]).find(c => c.state.path === newPath)
      leaf?.containerEl.classList.add('is-disabled')
    }
  }

  /** @override */
  removeTab(path: string, tabEl?: HTMLElement): void {
    this.disabledTabPaths.delete(path)
    super.removeTab(path, tabEl)
    this._updateSidedockEmptyState()
  }

  private _updateSidedockEmptyState() {
    if (this.parent?.type === 'sidedock')
      (this.parent as WorkspaceSidedock).updateEmptyState()
  }
}
