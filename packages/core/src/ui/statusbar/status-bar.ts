import './status-bar.scss'
import { Component } from 'src/common/component'
import { platform } from 'src/common/constants'
import { useService } from 'src/common/service'

/**
 * macOS compatibility status bar.
 *
 * Typora for Windows/Linux renders its own `<footer class="ty-footer">`, while
 * macOS has no footer at all. This feature supplies a compatible DOM shell on
 * macOS so `Plugin.addStatusBarItem()` and plugins using the public footer
 * selectors keep working.
 *
 * The shell is always kept in the DOM on macOS (even while disabled or empty)
 * so plugins can still register/unregister items. It is only displayed when
 * the feature is enabled and at least one item is registered; otherwise
 * `--typ-footer-height` is 0 so the layout reclaims the space.
 */
export class StatusBar extends Component {

  footerEl: HTMLElement | null = null

  private _enabled = true
  private _observer: MutationObserver | null = null

  constructor(
    private settings = useService('settings'),
    private _platform = platform(),
    private commands = useService('command-manager'),
    private i18n = useService('i18n'),
  ) {
    super()
  }

  onload() {
    if (this._platform !== 'darwin') return

    const footer = document.createElement('footer')
    footer.className = 'ty-footer typ-statusbar'
    document.body.appendChild(footer)
    this.footerEl = footer

    this.register(
      this.commands.register({
        id: 'core.statusbar:toggle',
        title: this.i18n.t.statusBar.commandToggle,
        scope: 'global',
        callback: () => this.toggle(),
      }))

    this._enabled = this.settings.get('showStatusBar') !== false
    this.register(
      this.settings.onChange('showStatusBar', (_, isEnabled) => {
        this._enabled = isEnabled !== false
        this._sync()
      }))

    // Use a MutationObserver instead of hooking only into addStatusBarItem so
    // items removed directly (e.g. progress items on finish) also update state.
    this._observer = new MutationObserver(() => this._sync())
    this._observer.observe(footer, { childList: true })
    this.register(() => {
      this._observer?.disconnect()
      this._observer = null
    })

    this._sync()
  }

  onunload() {
    this.footerEl?.remove()
    this.footerEl = null
    document.body.classList.remove('typ-statusbar--shown')
  }

  toggle() {
    this.settings.set('showStatusBar', !this._enabled)
  }

  private _sync() {
    if (!this.footerEl) return
    const isShown = this._enabled && this.footerEl.childElementCount > 0
    document.body.classList.toggle('typ-statusbar--shown', isShown)
  }
}
