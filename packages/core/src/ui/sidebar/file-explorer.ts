import './file-explorer.scss'
import decorate from "@plylrnsdy/decorate.js"
import { Component } from 'src/common/component'
import { useService } from "src/common/service"
import path from 'src/path'
import { useSettingEffectedFeature } from 'src/settings/use-setting-effect'
import { openFileInActiveTabs } from 'src/ui/layout/workspace-utils'
import { BUILT_IN } from "src/ui/ribbon/workspace-ribbon"
import { MarkdownView } from 'src/ui/views/markdown-view'
import type { Workspace } from 'src/ui/workspace'
import { html } from "src/utils"
import { editor, File } from "typora"
import { InternalContextMenu, StandaloneContextMenu } from '../components/menu'
import { InternalSidebarPanel } from './sidebar-panel'


export type FileMenuKind = 'file' | 'folder'

export type FileExplorerEvents = {
  'contextmenu'(params: { menu: InternalContextMenu, path: string, kind: FileMenuKind }): void
}

function fileMenuKindOf(node: HTMLElement | null): FileMenuKind {
  if (!node) return 'folder'
  const isDirectory = node.getAttribute('data-is-directory')
  if (isDirectory !== null) return isDirectory === 'true' ? 'folder' : 'file'
  return node.classList.contains('file-library-file-node') ? 'file' : 'folder'
}


export class FileExplorer extends InternalSidebarPanel {

  static get id() {
    return 'core.file-explorer' as const
  }

  private _contextmenu = new InternalContextMenu('#file-menu')
  // biome-ignore lint/correctness/noUnusedPrivateClassMembers: the constructor of this component registers its behavior; the field is never read on purpose
  private _showNotSupportedFile = new ShowNotSupportedFile()
  // biome-ignore lint/correctness/noUnusedPrivateClassMembers: the constructor of this component registers its behavior; the field is never read on purpose
  private _moreButton: FileExplorerMoreButton

  constructor(
    private i18n = useService('i18n'),
    private vault = useService('vault'),
  ) {
    super()

    this.containerEl = document.getElementById('file-library') as HTMLElement
    this._moreButton = new FileExplorerMoreButton(this.containerEl, this.vault, this.i18n)

    this.addRibbonButton({
      [BUILT_IN]: true,
      id: FileExplorer.id,
      title: i18n.t.ribbon.files,
      icon: html`<i class="fa fa-folder-o"></i>`,
    })

    setTimeout(() => this.ribbon.activeButton(FileExplorer.id))
  }

  onshow() {
    editor.library.fileSearch.hide()
    editor.library.switch("", true)
  }

  onhide() {
    $('#typora-sidebar').removeClass('active-tab-files')
  }

  _onContextMenu(callback: FileExplorerEvents['contextmenu']) {
    $(this.containerEl).on('mousedown', event => {
      if (event.button === 2) {
        const node = event.target.closest('.file-library-node') as HTMLElement | null
        const path = node?.getAttribute('data-path')
          ?? this.vault.path

        this._contextmenu.removeExtendedMenuItem()
        callback({ menu: this._contextmenu, path, kind: fileMenuKindOf(node) })
      }
    })
  }
}

export class FileExplorerMoreButton extends Component {

  private _button: HTMLButtonElement | null = null
  private _menu: StandaloneContextMenu | null = null
  private _node: HTMLElement | null = null
  private _scrollFrame = 0
  private workspace = useService('workspace') as Workspace

  constructor(
    private containerEl: HTMLElement,
    private vault = useService('vault'),
    private i18n = useService('i18n'),
  ) {
    super()
    useSettingEffectedFeature('showFileExplorerMoreButton', this)
  }

  onload() {
    const label = this.i18n.t.sidebar.fileExplorer.more
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'typ-file-explorer-more'
    button.title = label
    button.setAttribute('aria-label', label)

    const icon = document.createElement('i')
    icon.className = 'fa fa-ellipsis-h'
    icon.setAttribute('aria-hidden', 'true')
    button.append(icon)

    button.addEventListener('click', this.onButtonClick)
    button.addEventListener('mousedown', this.onButtonMouseDown)
    button.addEventListener('mouseleave', this.onButtonMouseLeave)
    this._button = button

    this.registerDomEvent(this.containerEl, 'mouseover', this.onMouseOver)
    this.registerDomEvent(this.containerEl, 'mouseleave', this.onMouseLeave)
    this.registerDomEvent(this.containerEl, 'scroll', this.onContainerScroll, { capture: true, passive: true })
  }

  onunload() {
    if (this._scrollFrame) {
      cancelAnimationFrame(this._scrollFrame)
      this._scrollFrame = 0
    }
    this._menu?.close()
    this._menu?.containerEl.remove()
    this._menu = null
    this.hideButton()
    this._button = null
  }

  private onMouseOver = (event: MouseEvent) => {
    const target = event.target as Element | null
    if (target === this._button || (target && this._button?.contains(target))) return

    const node = target?.closest?.('.file-library-node') as HTMLElement | null
    if (!node || !this.containerEl.contains(node)) {
      this.hideButton()
      return
    }
    this.showButtonFor(node)
  }

  private onMouseLeave = (event: MouseEvent) => {
    if (this.isButtonRelated(event.relatedTarget as Node | null)) return
    this.hideButton()
  }

  private onContainerScroll = () => {
    if (!this._node || this._scrollFrame) return
    this._scrollFrame = requestAnimationFrame(() => {
      this._scrollFrame = 0
      const node = this._node
      if (!node) return
      if (!node.isConnected) {
        this.hideButton()
        return
      }
      this.positionButton(node)
    })
  }

  private isButtonRelated(target: Node | null) {
    return !!target && !!this._button && (target === this._button || this._button.contains(target))
  }

  private showButtonFor(node: HTMLElement) {
    if (this._node === node && this._button?.isConnected) return
    if (!this._button) return
    this._node = node
    if (this._button.parentElement !== document.body) {
      document.body.append(this._button)
    }
    this.positionButton(node)
  }

  private positionButton(node: HTMLElement) {
    const button = this._button
    if (!button) return

    const containerRect = this.containerEl.getBoundingClientRect()
    const itemRect = this.getItemContent(node).getBoundingClientRect()
    const width = button.offsetWidth || 24
    const gap = 4
    const right = Math.min(itemRect.right, containerRect.right)
    button.style.left = `${Math.max(containerRect.left + gap, right - width - gap)}px`
    button.style.top = `${itemRect.top + itemRect.height / 2}px`
  }

  private hideButton() {
    if (!this._node) return
    this._button?.remove()
    this._node = null
  }

  private getItemContent(node: HTMLElement) {
    const content = node.querySelector<HTMLElement>('.file-node-content')
    return content && content.closest('.file-library-node') === node ? content : node
  }

  private onButtonMouseDown = (event: MouseEvent) => {
    // Keep the click from selecting or opening the tree item behind the button.
    event.stopPropagation()
  }

  private onButtonMouseLeave = (event: MouseEvent) => {
    const related = event.relatedTarget as Node | null
    if (related && this.containerEl.contains(related)) return
    this.hideButton()
  }

  private onButtonClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    const node = this._node
    const button = this._button
    if (!node || !button) return

    const path = node.getAttribute('data-path') ?? this.vault.path
    const kind = fileMenuKindOf(node)
    let menu = this._menu
    if (!menu) {
      menu = new StandaloneContextMenu()
      this._menu = menu
    }
    menu.empty()
    this.workspace.emit('file-menu', { menu: menu as unknown as InternalContextMenu, path, kind })
    if (menu.containerEl.children.length === 0) {
      const label = this.i18n.t.sidebar.fileExplorer.emptyMenu
      menu.addItem(item => item.setTitle(label))
    }

    const rect = button.getBoundingClientRect()
    menu.showAtPosition({ x: rect.left, y: rect.bottom })
  }
}


class ShowNotSupportedFile extends Component {

  constructor() {
    super()

    useSettingEffectedFeature('showNotSupportedFile', this)
  }

  onload() {
    const viewManager = useService('view-manager')

    File.SupportedFiles.indexOf = () => 1
    $(document)
      .on('drop', () => {
        delete File.SupportedFiles.indexOf
      })
      .on('mouseup', () => {
        File.SupportedFiles.indexOf = () => 1
      })

    this.register(
      decorate(editor.library, 'openFile', fn => (file, callback) => {
        // Registered custom views open in the workspace instead of Typora's native
        // editor or the default app. `getTypeByPath` also matches compound
        // extensions such as `*.kanban.md`, whose last extension (`md`) would
        // otherwise be treated as a Typora-supported file by the check below.
        const viewType = viewManager.getTypeByPath(file)
        if (viewType && viewType !== MarkdownView.type) {
          openFileInActiveTabs(file)
          return
        }

        const ext = path.extname(file).slice(1)
        if (ext && !File.SupportedFiles.includes(ext)) {
          useService('app').openFileWithDefaultApp(file)
          return
        }
        fn(file, callback)
      }))
  }

  onunload() {
    delete File.SupportedFiles.indexOf
  }
}
