import decorate from "@plylrnsdy/decorate.js"
import { useService } from "src/common/service"
import { assert, uniqueId } from "src/utils"
import type { ViewState } from "../view-manager"
import { EmptyView } from "../views/empty-view"
import { MarkdownView } from "../views/markdown-view"
import type { Workspace } from "../workspace"
import { closable } from "./floating/closable"
import { draggable } from "./floating/draggable"
import { resizable } from "./floating/resizable"
import { defaultTheme, windowTheme } from "./floating/theme"
import type { SidedockTabs } from "./sidedock/tabs"
import type { Direction, WorkspaceSplit } from "./split"
import type { WorkspaceTabs } from "./tabs"
import { WorkspaceLeaf } from "./workspace-leaf"


// ---------- workspace.rootSplit ----------

export function createUntitledTabs() {
  const tabs = useService('workspace-tabs')
  tabs.appendChild(createEditorLeaf(''))
  tabs.once('tab:toggle', () => tabs.removeTab(''))
  return tabs
}

export function createTabs(path?: string) {
  const workspace = useService('workspace')
  const tabs = useService('workspace-tabs')
  const newLeaf = path
    ? path.startsWith('typ://')
      ? createCustomLeaf(path)
      : createLeafByPath(path)
    : createEmptyLeaf()
  tabs.appendChild(newLeaf)
  workspace.activeLeaf = newLeaf
  return tabs
}

export function openFileInActiveTabs(file: string) {
  const workspace = useService('workspace')
  const activeTabs = workspace.activeLeaf?.closest('tabs') as WorkspaceTabs | undefined
    ?? workspace.rootSplit.findNode(node => node.type === 'tabs') as WorkspaceTabs | null
  if (!activeTabs) return
  if (activeTabs.findLeaf(leaf => leaf.state.path === file)) {
    workspace.activeLeaf = activeTabs.toggleTab(file)
    return
  }
  activeTabs.appendChild(createLeafByPath(file))
  workspace.activeLeaf = activeTabs.activeLeaf
}

function createLeafByPath(filePath: string) {
  const viewManager = useService('view-manager')
  return createLeaf({
    type: viewManager.getTypeByPath(filePath),
    state: {
      path: filePath,
    }
  })
}

export function createLeaf(state?: ViewState) {
  const leaf = new WorkspaceLeaf()
  if (state) leaf.setState(state)
  return leaf
}

export function createEditorLeaf(filePath: string) {
  return createLeaf({
    type: MarkdownView.type,
    state: {
      path: filePath,
    }
  })
}

const RE_TYPE = /^typ:\/\/([^/]+)/

function createCustomLeaf(path: string) {
  const type = (path.match(RE_TYPE) ?? [])[1]
  assert(type, `View "${type}" has not registered.`)
  return createLeaf({
    type,
    state: {
      path,
    }
  })
}

export function createEmptyLeaf() {
  return createLeaf({
    type: EmptyView.type,
    state: {
      path: uniqueId(`typ://${EmptyView.type}/`) + '/New tab',
    }
  })
}

export function splitRight(path?: string) {
  split('vertical', path)
}

export function splitDown(path?: string) {
  split('horizontal', path)
}

/**
 * Split the parent {@link WorkspaceTabs} of the {@link Workspace.activeLeaf}
 */
function split(direction: Direction, path?: string) {
  const workspace = useService('workspace')
  const previousTabs = workspace.activeLeaf?.closest('tabs')
  const parentSplit = previousTabs?.closest('split') as WorkspaceSplit
  if (parentSplit.direction === direction)
    parentSplit.appendChild(createTabs(path))
  else {
    const newSplit = useService('workspace-split', [direction])
    parentSplit.replaceChild(previousTabs, newSplit)
    newSplit.appendChild(previousTabs)
    newSplit.appendChild(createTabs(path))
  }
}

// ---------- workspace.rightSplit ----------

export function ensureRightSidedockLeaf(uri: string) {
  const workspace = useService('workspace')
  const type = (uri.match(RE_TYPE) ?? [])[1]
  const existing = workspace.rightSplit.findLeaf(leaf => leaf.type === type)
  if (existing) {
    const tabs = existing.parent as SidedockTabs | null
    if (tabs && !tabs.isTabEnabled(existing.state.path)) {
      tabs.setTabEnabled(existing.state.path, true)
      tabs.toggleTab(existing.state.path)
    }
    return
  }

  const tabs = workspace.rightSplit.findNode(leaf => leaf.type === 'tabs') as SidedockTabs ?? useService('sidedock-tabs')
  const leaf = createCustomLeaf(uri)

  tabs.appendChild(leaf)
  if (tabs.parent !== workspace.rightSplit) workspace.rightSplit.appendChild(tabs)
}

// ---------- workspace.floatingSplit ----------

export function openFloatingLeaf(arg0: string | WorkspaceLeaf) {
  const workspace = useService('workspace')
  const tabs = useService('workspace-tabs')
  const leaf = typeof arg0 === 'string' ? createCustomLeaf(arg0) : arg0
  const { view, state } = leaf
  const { containerEl } = view
  let titlebar: HTMLElement | null

  // A floating box is `position: fixed`, so a view's own percentage size
  // (e.g. `width: 100%`) resolves against the viewport instead of the window.
  // Pin the window size inline (inline styles beat view styles) so the
  // floating window keeps its intended size and its content fills it.
  // `width` / `height` in leaf state accept a number (px) or any CSS length,
  // e.g. `{ width: 480 }` for a fixed-width window.
  containerEl.style.width ||= toSize(state.width) ?? '480px'
  containerEl.style.height ||= toSize(state.height) ?? 'auto'

  containerEl.classList.add('typ-workspace-floating')
  decorate.afterCall(view, 'onload', () => {
    state.theme === 'default' && defaultTheme(containerEl)
    state.theme === 'window' && (
      windowTheme(containerEl, state.path.split('/').pop()),
      titlebar = containerEl.querySelector('.typ-titlebar'))

    state.resizable && view.register(resizable(containerEl))
    state.draggable && view.register(draggable(containerEl, titlebar))
    state.onClose && view.register(closable(titlebar ?? containerEl, state.onClose))
  })

  tabs.appendChild(leaf)
  workspace.floatingSplit.appendChild(tabs)
}

function toSize(value: unknown) {
  if (typeof value === 'number') return `${value}px`
  return typeof value === 'string' && value.trim() ? value : undefined
}
