import type { Plugin } from 'src/plugin/plugin'


/**
 * Register status bar items through the public plugin API for manual/e2e tests:
 * - a permanent left `item`,
 * - a right `button` hidden until the status bar is hovered,
 * - a click handler that marks the document body.
 */
export function setupTestStatusBar(plugin: Pick<Plugin<any>, 'addStatusBarItem'>) {
  const left = plugin.addStatusBarItem({
    position: 'left',
    type: 'item',
    hint: 'Test status bar left',
  })
  left.classList.add('footer-item-test-left')
  left.innerHTML = '<i class="fa fa-bug"></i>'

  const right = plugin.addStatusBarItem({
    position: 'right',
    type: 'button',
    hint: 'Test status bar button',
  })
  right.classList.add('footer-btn-test-statusbar')
  right.innerHTML = '<i class="fa fa-bell"></i>'
  right.addEventListener('click', () => {
    document.body.classList.toggle('typ-test-statusbar-clicked')
  })

  return () => {
    left.remove()
    right.remove()
    document.body.classList.remove('typ-test-statusbar-clicked')
  }
}
