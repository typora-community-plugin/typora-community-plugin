import './plugin-manager-setting-tab.scss'
import { useService } from 'src/common/service'
import type { PluginManifest } from "src/plugin/plugin-manifest"
import { Notice } from 'src/ui/components/notice'
import { debounce, format, html } from "src/utils"
import * as versions from "src/utils/versions"
import { SettingTab } from "../setting-tab"


type PluginAction = 'update' | 'uninstall'

const ACTION_ICONS: Record<PluginAction, string> = {
  update: 'fa-repeat',
  uninstall: 'fa-trash-o',
}


export class PluginManagerSettingTab extends SettingTab {

  /**
   * Plugins with an Update or Uninstall in flight, and which one. The state
   * lives on the tab rather than on a row, because the list is redrawn while
   * an operation runs (search, tab switch, config switch, marketplace load).
   */
  private busyPlugins = new Map<string, PluginAction>()

  /** The search box, kept so a redraw can re-apply the current filter. */
  private searchInput?: HTMLInputElement

  /** Current row per plugin id, rebuilt by `renderPluginList()`. */
  private pluginRowsById = new Map<string, HTMLElement>()

  /**
   * Announces operation progress to assistive technology. `aria-busy` on a row
   * is silent, and a spinner only changes an icon, so neither tells a screen
   * reader that something happened or finished.
   */
  private statusEl?: HTMLElement

  get name() {
    return this.i18n.t.settingTabs.plugins.name
  }

  constructor(
    config = useService('config-repository'),
    private i18n = useService('i18n'),
    private plugins = useService('plugin-manager'),
    private settingsModal = useService('settings-modal'),
  ) {
    super()

    setTimeout(() => this.render(), 1e3)
    config.on('switch', () => {
      this.containerEl.innerHTML = ''
      this.render()
    })

    this.plugins.marketplace.on('stats:loaded', () => {
      this.refreshTabPill()
    })
  }

  onshow() {
    this.containerEl.innerHTML = ''
    this.render()
  }

  render() {
    const t = this.i18n.t.settingTabs.plugins

    // The live region outlives the rows, so a redraw keeps announcing.
    this.statusEl = html`<div class="typ-plugin-status" role="status" aria-live="polite"></div>` as HTMLElement
    this.containerEl.append(this.statusEl)

    this.addSetting(setting => {
      setting.addName(t.searchPlugin)
      setting.addText(input => {
        this.searchInput = input
        input.oninput = debounce(() => {
          this.renderPluginList(input.value)
        }, 500)
      })
    })

    this.addSetting(setting => {
      setting.addTitle(format(t.titleInstalled, [Object.keys(this.plugins.manifests).length]))
    })

    this.renderPluginList()
  }

  /** Speaks a status change to assistive technology. */
  private announce(message: string) {
    if (!this.statusEl) return
    // Repeating the same text is not a DOM change, so a live region would stay
    // silent; clearing it first makes every announcement observable.
    if (this.statusEl.textContent === message) this.statusEl.textContent = ''
    this.statusEl.textContent = message
  }

  private _loadPromise: Promise<void> | undefined
  private _renderVersion = 0

  /**
   * Redraws the plugin rows. Without an explicit query, the current search text
   * is reused, so a redraw after a failed Update or Uninstall keeps the filter
   * the user typed instead of silently showing every plugin again.
   */
  private renderPluginList(query: string = this.searchInput?.value ?? '') {
    const version = ++this._renderVersion
    query = query.toLowerCase()

    this.renderPluginItems(query)
    this.refreshTabPill()

    if (!this._loadPromise) {
      this._loadPromise = this.plugins.marketplace.loadCommunityPlugins()
        .catch(() => { })
        .finally(() => {
          this._loadPromise = undefined
        })
    }

    this._loadPromise.then(() => {
      if (version !== this._renderVersion) return

      this.renderPluginItems(query)
      this.refreshTabPill()
    })
  }

  private renderPluginItems(query: string) {
    this.cleanPluginList()

    Object.values(this.plugins.manifests)
      .filter(p => !query || (p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)))
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach(p => this.renderPlugin(p))
  }

  private refreshTabPill() {
    const { manifests, marketplace } = this.plugins
    const count = Object.keys(manifests)
      .filter(id => {
        const newestVersion = marketplace.getPlugin(id)?.newestVersion
        return !!newestVersion && versions.compare(manifests[id].version, newestVersion) < 0
      })
      .length

    this.pill = count || undefined
    this.settingsModal.setTabPill(this, this.pill)
  }

  private cleanPluginList() {
    this.pluginRowsById.clear()
    this.containerEl.querySelectorAll('.typ-plugin-item')
      .forEach(el => el.remove())
  }

  /**
   * Runs one Update or Uninstall at a time per plugin. Further clicks on the
   * same plugin are ignored until it settles, even if the list is redrawn.
   */
  private runExclusive(id: string, action: PluginAction, task: () => Promise<unknown>) {
    if (this.busyPlugins.has(id)) return

    const t = this.i18n.t.settingTabs.plugins
    const name = this.plugins.manifests[id]?.name || id

    this.busyPlugins.set(id, action)
    this.showBusy(id)
    this.announce(action === 'update' ? format(t.statusUpdating, [name]) : format(t.statusUninstalling, [name]))

    // Start the task now, but turn a throw before it returns a promise into a
    // rejection, so the busy state is always released.
    let running: Promise<unknown>
    try {
      running = Promise.resolve(task())
    } catch (error) {
      // PluginManager reports its own failed installs and removals. A throw
      // before any promise exists has no report yet, so show it here.
      Notice.error(error instanceof Error ? error.message : String(error))
      running = Promise.reject(error)
    }

    running
      .catch(() => {
        // The operation did not finish: tell assistive technology so the status
        // does not stay on the in-progress text, and so a retry is announced.
        this.announce(format(
          action === 'update' ? t.statusUpdateFailed : t.statusUninstallFailed,
          [name],
        ))
        // No report here: PluginManager and the marketplace already log and show
        // every failure of an Update or Uninstall, so logging again would record
        // the same error twice. Redraw only to drop rows whose plugin is gone —
        // `manifests` is the source of truth, and a row drawn from it can go
        // stale after any change that happens while the list was not redrawn.
        this.renderPluginList()
      })
      .finally(() => {
        this.busyPlugins.delete(id)
        this.showBusy(id)
      })
  }

  /** The rows currently drawn for a plugin. */
  private pluginRows(id: string) {
    const row = this.pluginRowsById.get(id)
    return row?.isConnected ? [row] : []
  }

  /** Shows a plugin's busy state on its row, as the row is currently drawn. */
  private showBusy(id: string) {
    this.pluginRows(id).forEach(row => this.applyBusy(row, id))
  }

  private applyBusy(row: HTMLElement, id: string) {
    const action = this.busyPlugins.get(id)

    if (action) row.setAttribute('aria-busy', 'true')
    else row.removeAttribute('aria-busy')

    row.querySelectorAll<HTMLInputElement | HTMLButtonElement>('[data-busy-control]')
      .forEach(control => control.disabled = !!action)

    row.querySelectorAll<HTMLButtonElement>('button[data-action]')
      .forEach(button => {
        const own = button.dataset.action as PluginAction
        const icon = own === action ? 'fa-spinner fa-spin' : ACTION_ICONS[own]
        button.innerHTML = `<span class="fa ${icon}"></span>`
      })
  }

  private renderPlugin(manifest: PluginManifest) {
    const { plugins } = this
    const { marketplace } = plugins
    const t = this.i18n.t.settingTabs.plugins

    this.addSetting(setting => {
      const info = marketplace.getPlugin(manifest.id)
      const isInMarketplace = !!info

      setting.containerEl.classList.add('typ-plugin-item')
      setting.containerEl.dataset.id = manifest.id
      this.pluginRowsById.set(manifest.id, setting.containerEl)

      setting.addName(manifest.name || manifest.id)

      if (!isInMarketplace) {
        setting.addBadge('<span class="fa fa-hdd-o" title="Local Plugin"></span>')
      }

      setting.addDescription(el => {
        $(el).append(
          `<span class="typ-plugin-meta"><span class="fa fa-folder"></span> ${manifest.position}</span>`,

          `<span class="typ-plugin-meta"><span class="fa fa-cube"></span> v${manifest.version}</span>`,

          `<span class="typ-plugin-meta"><span class="fa fa-user"></span> ${manifest.author}</span>`,

          manifest.repo &&
          $(`<span class="typ-plugin-meta"><span class="fa fa-github"></span> <a href="https://github.com/${manifest.repo}">Repository</a></span>`),
        )
      })

      setting.addDescription(info?.description || manifest.description)

      // While an Update or Uninstall runs, the manifest is gone from
      // `plugins.manifests`, so enabling the plugin would fail: the checkbox
      // shares the busy state with both buttons.
      setting.addCheckbox(checkbox => {
        checkbox.dataset.busyControl = ''
        checkbox.checked = plugins.enabledPlugins[manifest.id]
        checkbox.onclick = () => {
          checkbox.checked
            ? plugins.enablePlugin(manifest.id)
            : plugins.disablePlugin(manifest.id)
        }
      })

      if (manifest.dir) {
        setting.addButton(button => {
          // An Update or Uninstall replaces or removes this folder.
          button.dataset.busyControl = ''
          button.title = t.openFolder
          button.innerHTML = '<span class="fa fa-folder-open-o"></span>'
          button.onclick = () => plugins.openPluginFolder(manifest.id)
        })
      }

      setting.addButton(button => {
        if (!isInMarketplace || !info.newestVersion) {
          button.style.display = 'none'
        }

        button.dataset.busyControl = ''
        button.dataset.action = 'update'
        button.classList.add('primary')
        button.title = t.update
        button.onclick = () => this.runExclusive(manifest.id, 'update', () =>
          plugins.updatePlugin(manifest.id)
            .then(() => {
              const info = marketplace.getPlugin(manifest.id)!
              info.newestVersion = undefined
              this.renderPluginList()
              this.announce(format(t.statusUpdated, [manifest.name || manifest.id]))
            })
        )
      })

      setting.addButton(button => {
        button.dataset.busyControl = ''
        button.dataset.action = 'uninstall'
        button.classList.add('danger')
        button.title = t.uninstall
        button.onclick = () => this.runExclusive(manifest.id, 'uninstall', () =>
          plugins.uninstallPlugin(manifest.id)
            .then(() => {
              // The row may have been redrawn since the click; remove the current one.
              this.pluginRows(manifest.id).forEach(row => row.remove())
              this.refreshTabPill()
              this.announce(format(t.statusUninstalled, [manifest.name || manifest.id]))
            })
        )
      })

      // Draw the icons and any busy state carried over from an earlier render.
      this.applyBusy(setting.containerEl, manifest.id)
    })
  }
}
