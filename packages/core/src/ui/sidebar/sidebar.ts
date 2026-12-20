import './sidebar.scss'
import { Component } from 'src/common/component'
import { useService } from "src/common/service"
import { View } from "src/ui/common/view"
import type { DisposeFunc } from "src/utils/types"
import { editor } from "typora"
import { ViewLegacy } from '../common/view-legacy'
import type { SidebarPanel } from './sidebar-panel'


/**
 * @example
 *
 * ```js
 * // Get instance
 * const sidebar = app.workspace.sidebar
 * ```
 */
export class Sidebar extends Component {

  container = new SidebarContainer()

  private activePanel!: SidebarPanel
  private internalPanels: SidebarPanel[] = []
  private panels: SidebarPanel[] = []

  constructor(
    internalPanels: () => SidebarPanel[],
    private ribbon = useService('ribbon'),
  ) {
    super()

    setTimeout(() => {
      this.internalPanels = internalPanels()
      this.internalPanels.forEach(view => this.addPanel(view))
    }, 1)
  }

  addPanel(panel: SidebarPanel): DisposeFunc {
    // fix: compatible with `workspace.getViewByType()` for the old plugins: tag
    super.addChild(panel)

    // @deprecated
    if (panel instanceof ViewLegacy) {
      panel.load()
      this.container.addPanel(panel)
    }

    if (panel.ribbonButton) {
      this.ribbon.addButton(panel.ribbonButton)
    }

    this.panels.push(panel)
    return () => this.removePanel(panel)
  }

  /**
   * Use `addPanel` instead.
   * @deprecated compatible with old api (<=2.2.22)
   */
  addChild(panel: any): DisposeFunc {
    return this.addPanel(panel)
  }

  removePanel(panel: SidebarPanel): void {
    if (panel.ribbonButton) {
      this.ribbon.removeButton(panel.ribbonButton)
    }

    this.panels = this.panels.filter((v) => v !== panel)

    // @deprecated
    if (panel instanceof ViewLegacy) {
      panel.unload()
      this.container.removePanel(panel)
    }
  }

  /**
   * Use `removePanel` instead.
   * @deprecated compatible with old api (<=2.2.22)
   */
  removeChild(panel: any): void {
    this.removePanel(panel)
  }

  get isShown() {
    return editor.library.isSidebarShown()
  }

  switch<T extends SidebarPanel>(viewClass: new (...args: any[]) => T) {
    if (this.activePanel instanceof viewClass) {
      this.toggle()
      return
    }

    Object.values(this.internalPanels).forEach(v => v.hide())
    this.hide()

    this.activePanel = this.panels.find(c => c instanceof viewClass)!
    this.show()
  }

  toggle() {
    this.isShown ? this.hide() : this.show()
  }

  show() {
    editor.library.showSidebar()
    this.activePanel?.show()
  }

  hide() {
    editor.library.hideSidebar()
    this.activePanel?.hide()
  }
}

class SidebarContainer extends View {

  wrapperEl: HTMLElement

  constructor() {
    super()

    this.containerEl = document.getElementById('sidebar-content')!
    this.wrapperEl = this.containerEl.parentElement!
  }

  addPanel(panel: SidebarPanel) {
    panel.containerEl.classList.add('typ-sidebar-panel')
    this.containerEl.append(panel.containerEl)
    if (!(panel instanceof ViewLegacy)) {
      this.wrapperEl.classList.add('typ-sidebar--plugin-panel')
    }
  }

  removePanel(panel: SidebarPanel) {
    panel.containerEl.remove()
    panel.containerEl.classList.remove('typ-sidebar-panel')
    if (!(panel instanceof ViewLegacy)) {
      this.wrapperEl.classList.remove('typ-sidebar--plugin-panel')
    }
  }
}

