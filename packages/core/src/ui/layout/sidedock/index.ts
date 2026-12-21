import './index.scss'
import { Component } from 'src/common/component'
import type { PublicEvents } from 'src/common/events'
import { useService } from 'src/common/service'
import { KEY_OF_ENABLED_PLUGINS } from 'src/plugin-internal/internal-plugin-manager'
import { PLUGIN_WORKSPACE_ID } from 'src/plugin-internal/plugins/plugin-workspace'
import { useSettingEffect } from 'src/settings/use-setting-effect'
import type { Workspace } from 'src/ui/workspace'
import { beginDrag } from 'src/utils/pointer/drag'
import type { WorkspaceSplit } from '../split'
import { onSidedockTabsContextMenu } from '../tabs/contextmenu'
import type { WorkspaceLeaf } from '../workspace-leaf'
import type { WorkspaceNode } from '../workspace-node'
import { WorkspaceParent } from '../workspace-parent'
import type { WorkspaceRootEvents } from '../workspace-root'
import { ensureRightSidedockLeaf } from '../workspace-utils'
import type { SidedockTabs } from './tabs'


/**
 * Side dock panel (left or right).
 * Similar to Obsidian's `WorkspaceSidedock`.
 *
 * Supports:
 * - Collapse / expand
 * - Drag-to-resize
 * - Empty state when no children
 *
 * @since v2.10.1
 */
export class WorkspaceSidedock extends WorkspaceParent {

  type = 'sidedock'

  private static readonly MIN_SIZE = 280

  size: number = WorkspaceSidedock.MIN_SIZE    // default width in px
  collapsed: boolean = false  // collapse state
  side: 'right'               // which side this dock is on

  private contentEl!: HTMLElement   // .sidedock-content
  private emptyStateEl!: HTMLElement // empty state hint

  private registry = new Component()

  constructor(
    side: 'right',
    private workspace: Workspace,
    commands = useService('command-manager'),
    private settings = useService('settings'),
    i18n = useService('i18n'),
  ) {
    super()

    this.side = side
    this.size = Math.max(WorkspaceSidedock.MIN_SIZE, this.settings.get('rightSplitWidth'))

    const sideClass = `mod-${side}-split`
    $(this.containerEl).addClass(`typ-workspace-sidedock ${sideClass}`)

    // The resize handle is already created by WorkspaceNode constructor.
    // For sidedock, we override its behavior: drag it to resize the dock itself.
    this.resizeHandleEl.classList.add('sidedock-resize-handle')
    // Remove the default split-child-resize handler; sidedock handles its own resize.
    $(this.resizeHandleEl)
      .off('mousedown')
      .on('mousedown', (e: any) => {
        e.stopImmediatePropagation()
        this._onResizeStart(e.originalEvent as MouseEvent)
      })

    // Create content area — children are inserted here, not directly on the dock
    this.contentEl = $('<div class="sidedock-content">')[0]!
    this.containerEl.appendChild(this.contentEl)

    // Create empty state hint (shown when no children)
    this.emptyStateEl = $(`<div class="workspace-sidedock-empty-state">
      <p class="u-muted">${i18n.t.workspace.rightSplit.empty}</p>
    </div>`)[0]!
    this.containerEl.appendChild(this.emptyStateEl)

    this.collapse()

    this.registry.onload = () => {
      this.registry.register(
        commands.register({
          id: 'core.workspace.right-split:ensure-leaf',
          title: 'Ensure leaf',
          scope: 'global',
          showInCommandPanel: false,
          callback: ensureRightSidedockLeaf,
        }))

      this.registry.register(
        commands.register({
          id: 'core.workspace.right-split:toggle',
          title: i18n.t.workspace.commandToggleRightSplit,
          scope: 'global',
          callback: () => this.toggle(),
        }))

      this.registry.registerDomEvent(
        this.containerEl,
        'contextmenu',
        onSidedockTabsContextMenu(this),
      )
    }

    useSettingEffect([KEY_OF_ENABLED_PLUGINS, PLUGIN_WORKSPACE_ID], (isEnabled) => {
      setTimeout(() => isEnabled ? this.registry.load() : this.registry.unload())
    })
  }

  /** Collapse the side dock */
  collapse() {
    if (this.collapsed) return
    this.collapsed = true
    $(this.containerEl).addClass('is-sidedock-collapsed')
    this.setSize(0)
    this._onResizedEnd()
  }

  /** Expand the side dock to its configured size */
  expand() {
    if (!this.collapsed) return
    this.collapsed = false
    $(this.containerEl).removeClass('is-sidedock-collapsed')
    this.setSize(this.size)
    this._onResizedEnd()
  }

  /** Toggle collapse/expand state */
  toggle() {
    this.collapsed ? this.expand() : this.collapse()
  }

  /** Set the dock width to `n` px (minimum 180) */
  setSize(n: number) {
    if (n > 0) {
      this.size = Math.max(WorkspaceSidedock.MIN_SIZE, n)
      this.settings.set('rightSplitWidth', this.size)
    }
    // When collapsed (n === 0), this.size retains the last expanded width so expand() restores it.
    document.body.style.setProperty('--typ-sidedock-width', (n > 0 ? this.size : 0) + 'px')
  }

  /** Override: insert child DOM into the content area */
  protected _insertChildEl(index: number, child: WorkspaceNode): void {
    // Insert before empty state element
    if (this.emptyStateEl.parentNode === this.contentEl) {
      this.contentEl.insertBefore(child.containerEl, this.emptyStateEl)
    } else {
      this.contentEl.appendChild(child.containerEl)
    }

    this.updateEmptyState()
  }

  protected _removeChild(child: WorkspaceNode): void {
    const index = this.children.findIndex(c => c === child)
    this.children.splice(index, 1)
    child.setParent(null)
    child.containerEl.remove()

    this.updateEmptyState()

    // Auto-collapse when last child is removed
    if (this.children.length === 0 && !this.collapsed) {
      this.collapse()
    }
  }

  /**
   * Show the empty state when there are no children or all tabs are disabled.
   */
  updateEmptyState(): void {
    const hasEnabledChild = this.children.some(child => {
      if (child.type !== 'tabs') return true
      const tabs = child as SidedockTabs
      return tabs.children.some(node =>
        node.type !== 'leaf' || tabs.isTabEnabled((node as WorkspaceLeaf).state.path))
    })
    this.emptyStateEl.style.display = hasEnabledChild ? 'none' : ''
  }

  /** Mouse drag to resize the dock */
  private _onResizeStart(e: MouseEvent) {
    const startPos = e.clientX
    const startSize = this.size

    beginDrag(e, {
      onMove: (e2) => {
        const delta = startPos - e2.clientX  // drag left = wider
        const newSize = startSize + delta

        // Auto-collapse when too narrow (< 50px); `false` ends the drag session
        if (newSize < 50) {
          this.collapse()
          return false
        }

        this.setSize(Math.max(WorkspaceSidedock.MIN_SIZE, newSize))
      },
      onEnd: (_e, _info, canceled) => {
        // `collapse()` in onMove already emitted `split:resized`
        if (!canceled) this._onResizedEnd()
      },
    })
  }

  private _onResizedEnd() {
    const root = this.workspace.rootSplit as unknown as PublicEvents<WorkspaceRootEvents>
    root.emit('split:resized', root as unknown as WorkspaceSplit)
  }
}
