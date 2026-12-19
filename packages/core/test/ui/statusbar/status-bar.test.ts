import 'src/setup-test-env'
import { StatusBar } from 'src/ui/statusbar/status-bar'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'


type ChangeListener = (key: string, value: boolean) => void

let enabled: boolean
let changeListener: ChangeListener | undefined
let settings: {
  get: ReturnType<typeof vi.fn>
  onChange: ReturnType<typeof vi.fn>
}

const flush = () => new Promise(resolve => setTimeout(resolve, 0))

beforeEach(() => {
  enabled = true
  changeListener = undefined
  document.body.className = ''
  document.body.innerHTML = ''
  settings = {
    get: vi.fn(() => enabled),
    onChange: vi.fn((_key: string, listener: ChangeListener) => {
      changeListener = listener
      return () => { }
    }),
  }
})

afterEach(() => {
  document.body.className = ''
  document.body.innerHTML = ''
})

function createFeature(platform: 'darwin' | 'win32' | 'linux' = 'darwin') {
  return new StatusBar(settings as any, platform)
}

function setEnabled(value: boolean) {
  enabled = value
  changeListener?.('showStatusBar', value)
}

describe('StatusBar (macOS fallback)', () => {

  it('creates a compatible footer shell on macOS and stays hidden while empty', async () => {
    const feature = createFeature()
    feature.load()

    const footer = document.querySelector<HTMLElement>('body > footer.ty-footer.typ-statusbar')
    expect(footer).toBe(feature.footerEl)
    expect(footer).not.toBeNull()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(false)

    feature.unload()
  })

  it('shows when an API item is appended and hides when it is removed, keeping the shell', async () => {
    const feature = createFeature()
    feature.load()
    const footer = feature.footerEl!

    const item = document.createElement('div')
    item.className = 'footer-item footer-item-right footer-btn'
    footer.appendChild(item)
    await flush()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(true)

    item.remove()
    await flush()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(false)
    expect(document.querySelector('body > footer.ty-footer.typ-statusbar')).toBe(footer)

    feature.unload()
  })

  it('keeps registered items while disabled and restores them when re-enabled', async () => {
    const feature = createFeature()
    feature.load()
    const item = document.createElement('div')
    item.className = 'footer-item footer-item-left'
    feature.footerEl!.appendChild(item)
    await flush()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(true)

    setEnabled(false)
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(false)
    expect(item.parentElement).toBe(feature.footerEl)

    setEnabled(true)
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(true)
    expect(item.parentElement).toBe(feature.footerEl)

    feature.unload()
  })

  it('starts hidden when the setting is initially disabled', async () => {
    enabled = false
    const feature = createFeature()
    feature.load()
    feature.footerEl!.appendChild(document.createElement('div'))
    await flush()

    expect(feature.footerEl).not.toBeNull()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(false)

    setEnabled(true)
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(true)

    feature.unload()
  })

  it('does nothing on non-macOS platforms', () => {
    const feature = createFeature('win32')
    feature.load()

    expect(feature.footerEl).toBeNull()
    expect(document.querySelector('footer.ty-footer.typ-statusbar')).toBeNull()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(false)

    feature.unload()
  })

  it('removes the shell and shown class on unload', async () => {
    const feature = createFeature()
    feature.load()
    feature.footerEl!.appendChild(document.createElement('div'))
    await flush()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(true)

    feature.unload()

    expect(document.querySelector('footer.ty-footer.typ-statusbar')).toBeNull()
    expect(document.body.classList.contains('typ-statusbar--shown')).toBe(false)
  })
})
