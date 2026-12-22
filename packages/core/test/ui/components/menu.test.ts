import 'src/setup-test-env'
import { Menu } from 'src/ui/components/menu'
import { afterEach, describe, expect, it } from 'vitest'


const tick = () => new Promise(resolve => setTimeout(resolve, 0))

afterEach(() => {
  document.body.innerHTML = ''
})

describe('Menu', () => {

  it('stays open when Typora hides its native .context-menu elements', async () => {
    const menu = new Menu()
    menu.addItem(item => item.setKey('close').setTitle('Close').onClick(() => {}))
    menu.showAtPosition({ x: 10, y: 20 })
    await tick()

    expect(menu.containerEl.classList.contains('typ-open')).toBe(true)

    const native = document.createElement('ul')
    native.className = 'context-menu show'
    document.body.append(native)

    // Typora's native contextMenu.hide() clears `.show` from every `.context-menu`.
    document.querySelectorAll('.context-menu').forEach(el => el.classList.remove('show'))

    expect(native.classList.contains('show')).toBe(false)
    expect(menu.containerEl.classList.contains('typ-open')).toBe(true)
  })

  it('closes on Escape and on a click outside the menu', async () => {
    const menu = new Menu()
    menu.addItem(item => item.setKey('close').setTitle('Close').onClick(() => {}))
    menu.showAtPosition({ x: 10, y: 20 })
    await tick()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(menu.containerEl.classList.contains('typ-open')).toBe(false)

    menu.showAtPosition({ x: 10, y: 20 })
    await tick()

    document.body.click()
    expect(menu.containerEl.classList.contains('typ-open')).toBe(false)
  })
})
