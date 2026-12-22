import 'src/setup-test-env'
import { registerService } from 'src/common/service'
import { FileExplorerMoreButton } from 'src/ui/sidebar/file-explorer'
import { beforeEach, describe, expect, it, vi } from 'vitest'


const i18n = {
  t: {
    sidebar: {
      fileExplorer: {
        more: 'More',
        emptyMenu: '(Empty)',
      },
    },
  },
}

let settings: { enabled: boolean, get: ReturnType<typeof vi.fn>, onChange: ReturnType<typeof vi.fn> }
let workspace: { emit: ReturnType<typeof vi.fn> }
let container: HTMLElement
let onChange: ((key: string, value: boolean) => void) | undefined

beforeEach(() => {
  document.body.innerHTML = `
    <div id="file-library">
      <div class="file-library-node file-library-file-node" data-path="/vault/note.md" data-is-directory="false">
        <div class="file-node-content"><a class="file-node-title">note.md</a></div>
      </div>
      <div class="file-library-node" data-path="/vault/folder" data-is-directory="true">
        <div class="file-node-content"><a class="file-node-title">folder</a></div>
      </div>
    </div>
  `
  container = document.getElementById('file-library')!
  settings = {
    enabled: true,
    get: vi.fn(() => settings.enabled),
    onChange: vi.fn((_key, callback) => {
      onChange = callback
      return () => { }
    }),
  }
  workspace = { emit: vi.fn() }

  registerService('settings', () => settings as any)
  registerService('workspace', () => workspace as any)
})

function rect(left: number, top: number, width: number, height: number) {
  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

function createFeature() {
  return new FileExplorerMoreButton(container, { path: '/vault' } as any, i18n as any)
}

function hover(el: Element) {
  el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
}

describe('FileExplorerMoreButton', () => {

  it('shows a three-dot more button inside the visible file explorer width and hides it on leave', () => {
    const feature = createFeature()
    container.getBoundingClientRect = () => rect(0, 0, 200, 400)
    const firstContent = container.querySelector<HTMLElement>('.file-library-node .file-node-content')!
    const firstTitle = firstContent.querySelector('.file-node-title')!
    const secondNode = container.querySelectorAll<HTMLElement>('.file-library-node')[1]!
    const secondContent = secondNode.querySelector<HTMLElement>('.file-node-content')!
    secondContent.getBoundingClientRect = () => rect(-300, 50, 500, 20)
    firstContent.getBoundingClientRect = () => rect(0, 10, 500, 20)

    hover(firstTitle)

    const button = document.querySelector<HTMLButtonElement>('body > .typ-file-explorer-more')!
    expect(button).not.toBeNull()
    expect(button.title).toBe('More')
    expect(button.getAttribute('aria-label')).toBe('More')
    expect(button.querySelector('.fa-ellipsis-h')).not.toBeNull()
    // The item is wider than the sidebar, but the button is clamped into view.
    expect(button.style.left).toBe('172px')
    expect(button.style.top).toBe('20px')

    hover(secondNode.querySelector('.file-node-title')!)
    expect(document.querySelectorAll('.typ-file-explorer-more')).toHaveLength(1)
    expect(button.style.left).toBe('172px')
    expect(button.style.top).toBe('60px')

    container.dispatchEvent(new MouseEvent('mouseleave'))
    expect(document.querySelector('.typ-file-explorer-more')).toBeNull()
    feature.unload()
  })

  it('shows an empty standalone menu filled only by file-menu, then clears re-added items', async () => {
    const feature = createFeature()
    const node = container.querySelector<HTMLElement>('.file-library-node')!
    const nodeClick = vi.fn()
    node.addEventListener('click', nodeClick)

    workspace.emit.mockImplementation((event: string, params: { menu: any }) => {
      if (event !== 'file-menu') return
      expect(params.menu.containerEl.children).toHaveLength(0)
      params.menu.insertItemAfter('[data-action="open"]', (item: any) =>
        item.setTitle('From file').setKey('file').onClick(() => { }))
      params.menu.insertItemAfter('[data-key="file"]', (item: any) =>
        item.setTitle('After file').setKey('after-file').onClick(() => { }))
      params.menu.addItem((item: any) => item.setTitle('Last').setKey('last').onClick(() => { }))
    })

    hover(node.querySelector('.file-node-title')!)
    const button = document.querySelector<HTMLButtonElement>('.typ-file-explorer-more')!
    button.getBoundingClientRect = () => rect(100, 20, 24, 20)
    button.click()

    expect(nodeClick).not.toHaveBeenCalled()
    expect(workspace.emit).toHaveBeenCalledTimes(1)
    expect(workspace.emit).toHaveBeenCalledWith('file-menu', {
      menu: expect.anything(),
      path: '/vault/note.md',
      kind: 'file',
    })

    await new Promise(resolve => setTimeout(resolve, 10))
    const menu = document.querySelector<HTMLElement>('body > .typ-menu')!
    expect(menu.classList.contains('typ-open')).toBe(true)
    expect(menu.style.left).toBe('100px')
    expect(menu.style.top).toBe('40px')
    expect([...menu.querySelectorAll('.typ-menuitem a')].map(el => el.textContent))
      .toEqual(['From file', 'After file', 'Last'])

    button.click()
    expect(workspace.emit).toHaveBeenCalledTimes(2)
    expect(workspace.emit).not.toHaveBeenCalledWith('editor-menu', expect.anything())
    expect([...menu.querySelectorAll('.typ-menuitem a')].map(el => el.textContent))
      .toEqual(['From file', 'After file', 'Last'])

    feature.unload()
  })

  it('shows an empty placeholder item when file-menu adds no items and marks folders as folder', async () => {
    const feature = createFeature()
    const node = container.querySelectorAll<HTMLElement>('.file-library-node')[1]!

    hover(node.querySelector('.file-node-title')!)
    const button = document.querySelector<HTMLButtonElement>('.typ-file-explorer-more')!
    button.click()

    expect(workspace.emit).toHaveBeenCalledWith('file-menu', {
      menu: expect.anything(),
      path: '/vault/folder',
      kind: 'folder',
    })
    await new Promise(resolve => setTimeout(resolve, 10))
    const menu = document.querySelector<HTMLElement>('body > .typ-menu')!
    expect(menu.classList.contains('typ-open')).toBe(true)
    expect([...menu.querySelectorAll('.typ-menuitem a')].map(el => el.textContent))
      .toEqual(['(Empty)'])

    button.click()
    expect([...menu.querySelectorAll('.typ-menuitem a')].map(el => el.textContent))
      .toEqual(['(Empty)'])

    feature.unload()
  })

  it('is disabled when the setting is off and can be toggled at runtime', () => {
    const feature = createFeature()
    settings.enabled = false
    feature.unload()

    const toggled = new FileExplorerMoreButton(container, { path: '/vault' } as any, i18n as any)
    const title = container.querySelector('.file-node-title')!

    hover(title)
    expect(document.querySelector('.typ-file-explorer-more')).toBeNull()
    expect(document.querySelector('.typ-menu')).toBeNull()

    onChange?.('showFileExplorerMoreButton', true)
    hover(title)
    const button = document.querySelector<HTMLButtonElement>('.typ-file-explorer-more')!
    expect(button).not.toBeNull()
    // The menu is created only when the button is first clicked.
    expect(document.querySelector('.typ-menu')).toBeNull()
    button.click()
    expect(document.querySelector('.typ-menu')).not.toBeNull()

    onChange?.('showFileExplorerMoreButton', false)
    expect(document.querySelector('.typ-file-explorer-more')).toBeNull()
    expect(document.querySelector('.typ-menu')).toBeNull()
    toggled.unload()
  })
})
