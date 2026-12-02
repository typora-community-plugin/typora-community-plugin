import './plugin-manager-setting-tab.scss'
import { useService } from 'src/common/service'
import type { PluginManifest } from "src/plugin/plugin-manifest"
import { debounce, format } from "src/utils"
import * as versions from "src/utils/versions"
import { SettingTab } from "../setting-tab"


export class PluginManagerSettingTab extends SettingTab {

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

    this.addSetting(setting => {
      setting.addName(t.searchPlugin)
      setting.addText(input => {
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

  private _loadPromise: Promise<void> | undefined
  private _renderVersion = 0

  private renderPluginList(query: string = '') {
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
    this.containerEl.querySelectorAll('.typ-plugin-item')
      .forEach(el => el.remove())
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

      setting.addCheckbox(checkbox => {
        checkbox.checked = plugins.enabledPlugins[manifest.id]
        checkbox.onclick = () => {
          checkbox.checked
            ? plugins.enablePlugin(manifest.id)
            : plugins.disablePlugin(manifest.id)
        }
      })

      // Update and Uninstall share one busy state per plugin: a second click
      // while either runs would uninstall or download the plugin twice.
      const actionButtons: HTMLButtonElement[] = []
      let busy = false
      const runExclusive = (task: () => Promise<unknown>) => {
        if (busy) return
        busy = true
        actionButtons.forEach(b => b.disabled = true)
        task()
          .catch(() => { })
          .finally(() => {
            busy = false
            actionButtons.forEach(b => b.disabled = false)
          })
      }

      setting.addButton(button => {
        if (!isInMarketplace || !info.newestVersion) {
          button.style.display = 'none'
        }

        actionButtons.push(button)
        button.classList.add('primary')
        button.title = t.update
        button.innerHTML = '<span class="fa fa-repeat"></span>'
        button.onclick = () => runExclusive(() =>
          plugins.updatePlugin(manifest.id)
            .then(() => {
              const info = marketplace.getPlugin(manifest.id)!
              info.newestVersion = undefined
              this.renderPluginList()
            })
        )
      })

      setting.addButton(button => {
        actionButtons.push(button)
        button.classList.add('danger')
        button.title = t.uninstall
        button.innerHTML = '<span class="fa fa-trash-o"></span>'
        button.onclick = () => runExclusive(() =>
          plugins.uninstallPlugin(manifest.id)
            .then(() => {
              setting.containerEl.remove()
              this.refreshTabPill()
            })
        )
      })
    })
  }
}
