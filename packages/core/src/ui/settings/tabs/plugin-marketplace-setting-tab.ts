import { platform } from "src/common/constants"
import { knownPlatforms, type Platform, platformName } from "src/common/platform"
import { useService } from "src/common/service"
import { Downloader } from "src/net/net"
import path from 'src/path'
import type { PluginMarketInfo, PluginReadme, PluginStat } from "src/plugin/plugin-marketplace"
import { Notice } from "src/ui/components/notice"
import { ExpandableSection } from "src/ui/settings/expandable-section"
import { debounce, format } from "src/utils"
import { File } from "typora"
import { SettingTab } from "../setting-tab"


const platformIcons: Record<Platform, string> = {
  darwin: 'apple',
  linux: 'linux',
  win32: 'windows',
}

const nameCollator = new Intl.Collator()

/** Only rendered for known platforms, so every value is a constant here. */
function platformIcon(p: Platform) {
  const name = platformName(p)
  return `<span class="fa fa-${platformIcons[p]}" role="img" aria-label="${name}" title="${name}"></span>`
}

export type PluginMarketplaceSettings = {
  downloader: string
  githubProxy: string
}

export const DEFAULT_PLUGIN_MARKETPLACE_SETTINGS: PluginMarketplaceSettings = {
  downloader: File.isNode ? 'Typora' : 'CLI',
  githubProxy: 'github',
}

export class PluginMarketplaceSettingTab extends SettingTab {

  get name() {
    return this.i18n.t.settingTabs.pluginMarketplace.name
  }

  private titleEl!: HTMLElement

  constructor(
    private config = useService('config-repository'),
    private settings = useService('settings'),
    private i18n = useService('i18n'),
    private github = useService('github'),
    private plugins = useService('plugin-manager'),
    private marketplace = useService('plugin-marketplace'),
    private mdRenderer = useService('markdown-renderer'),
  ) {
    super()

    settings.onChange('githubProxy', () => {
      this.removeRenderedReadmes()
      this.marketplace.clearReadmeCache()
      this.loadPluginList()
    })

    this.render()
    config.on('switch', () => {
      this.containerEl.innerHTML = ''
      this.render()
    })
  }

  render() {
    const { settings } = this
    const t = this.i18n.t.settingTabs.pluginMarketplace

    if (File.isNode)
      this.addSetting(setting => {
        setting.addName(t.downloader)
        setting.addDescription(t.downloaderDesc)
        setting.addSelect({
          options: Object.values(Downloader).filter(d => d !== 'CLI'),
          selected: settings.get('downloader'),
          onchange: event => settings.set('downloader', event.target.value)
        })
      })

    this.addSetting(setting => {
      setting.addName(t.githubProxy)
      setting.addDescription(t.githubProxyDesc)
      setting.addSelect({
        options: this.github.proxies.map(u => u.id),
        selected: settings.get('githubProxy'),
        onchange: event => settings.set('githubProxy', event.target.value)
      })
    })

    this.addSetting(setting => {
      setting.addName(t.searchPlugin)
      setting.addText(input => {
        input.oninput = debounce(() => {
          this.cleanPluginList()
          this.renderPluginList(input.value)
        }, 500)
      })
    })

    this.addSetting(setting => {
      setting.addTitle(title => {
        title.innerText = format(t.pluginList, [this.marketplace.pluginList.length])
        this.titleEl = title
      })
      setting.addButton(button => {
        button.title = t.sortByLastUpdate
        button.innerHTML = '<span class="fa fa-clock-o"></span>'
        button.onclick = () => this.toggleSort('updated')
      })
      setting.addButton(button => {
        button.title = t.sortByDownloads
        button.innerHTML = '<span class="fa fa-download"></span>'
        button.onclick = () => this.toggleSort('downloads')
      })
      setting.addButton(button => {
        button.title = t.reloadPluginList
        button.innerHTML = '<span class="fa fa-refresh"></span>'
        button.onclick = () => this.loadPluginList()
      })
    })

  }

  onshow() {
    this.loadPluginList()
  }

  private _loadPromise: Promise<void> | undefined
  private _pluginListVersion = 0
  private _sortField: 'updated' | 'downloads' | null = null
  private _sorted: {
    field: 'updated' | 'downloads' | null
    source: PluginMarketInfo[]
    stats: Record<string, PluginStat> | undefined
    list: PluginMarketInfo[]
  } | undefined
  private _platformInfo = new WeakMap<PluginMarketInfo, { platforms: Platform[], icons: string }>()

  private loadPluginList() {
    const version = ++this._pluginListVersion

    this.cleanPluginList()
    if (!this._loadPromise) {
      this._loadPromise = this.marketplace.loadCommunityPlugins().finally(() => {
        this._loadPromise = undefined
      })
    }

    return this._loadPromise.then(() => {
      if (version === this._pluginListVersion) {
        this.refreshTitle()
        this.renderPluginList()
      }
    })
  }

  refreshTitle() {
    const t = this.i18n.t.settingTabs.pluginMarketplace
    this.titleEl.textContent = format(t.pluginList, [this.marketplace.pluginList.length])
  }

  private renderPluginList(query: string = '') {
    query = query.toLowerCase()
    const list = this.sortedPluginList()
      .filter(p => !query || (p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)))

    list.forEach(p => this.renderPlugin(p))
  }

  private sortedPluginList(): PluginMarketInfo[] {
    const field = this._sortField
    const source = this.marketplace.pluginList
    const stats = field ? this.marketplace.pluginStats : undefined
    const cached = this._sorted

    if (cached && cached.field === field && cached.source === source && cached.stats === stats) {
      return cached.list
    }

    const list = [...source]
    if (field) {
      list.sort((a, b) => {
        const sa = stats![a.id]
        const sb = stats![b.id]
        return field === 'updated'
          ? (sb?.updated || 0) - (sa?.updated || 0)
          : (sb?.downloads || 0) - (sa?.downloads || 0)
      })
    } else {
      list.sort((a, b) => nameCollator.compare(a.name || a.id, b.name || b.id))
    }

    this._sorted = { field, source, stats, list }
    return list
  }

  private platformInfo(info: PluginMarketInfo) {
    let cached = this._platformInfo.get(info)
    if (!cached) {
      const platforms = knownPlatforms(info.platforms)
      cached = {
        platforms,
        icons: platforms.length > 0 ? platforms.map(platformIcon).join(' ') : '',
      }
      this._platformInfo.set(info, cached)
    }
    return cached
  }

  private toggleSort(field: 'updated' | 'downloads') {
    this._sortField = this._sortField === field ? null : field
    const input = this.containerEl.querySelector('input[type="text"]') as HTMLInputElement | null
    this.cleanPluginList()
    this.renderPluginList(input?.value ?? '')
  }

  private cleanPluginList() {
    this.containerEl.querySelectorAll('.typ-plugin-item')
      .forEach(el => el.remove())
  }

  private removeRenderedReadmes() {
    this.containerEl.querySelectorAll('.typ-expandable-section')
      .forEach(el => el.remove())
  }

  private renderPlugin(info: PluginMarketInfo) {
    const t = this.i18n.t.settingTabs.pluginMarketplace
    const { platforms: supportedPlatforms, icons: platformIconsHtml } = this.platformInfo(info)
    const currentPlatform = platform()

    this.addSetting(setting => {
      setting.containerEl.classList.add('typ-plugin-item')

      setting.addName(info.name || info.id)
      setting.addDescription(el => {
        const stats = this.marketplace.pluginStats[info.id]
        const downloads = stats ? stats.downloads.toLocaleString() : null
        const size = stats ? formatFileSize(stats.size) : null
        const lastUpdate = stats?.updated ? formatDate(stats.updated) : null

        $(el).append(
          `<span class="typ-plugin-meta"><span class="fa fa-user"></span> ${info.author}</span>`,

          $(`<span class="typ-plugin-meta"><span class="fa fa-github"></span> <a href="https://github.com/${info.repo}">Repository</a></span>`),

          lastUpdate ? `<span class="typ-plugin-meta" title="${t.lastUpdate}"><span class="fa fa-clock-o"></span> ${lastUpdate}</span>` : '',

          size ? `<span class="typ-plugin-meta" title="${t.size}"><span class="fa fa-file-archive-o"></span> ${size}</span>` : '',

          downloads ? `<span class="typ-plugin-meta" title="${t.downloads}"><span class="fa fa-download"></span> ${downloads}</span>` : '',

          platformIconsHtml
            ? `<span class="typ-plugin-meta">OS: ${platformIconsHtml}</span>`
            : '',
        )
      })
      setting.addDescription(info.description)

      new ExpandableSection({
        iconClass: 'fa-book',
        title: t.readmeViewDesc,
        labelView: t.readmeView,
        labelCollapse: t.readmeCollapse,
        labelLoading: t.readmeLoading,
        labelNotFound: t.readmeNotFound,
        fetchContent: () => this.marketplace.getPluginReadme(info).then(readme => readme && this.resolveReadmeUrls(info, readme)),
        mdRenderer: this.mdRenderer,
      }).addButtonTo(setting)

      // Without a reason, a row with no install buttons looks like a display fault.
      if (!supportedPlatforms.includes(currentPlatform)) {
        const el = document.createElement('div')
        el.className = 'typ-tag typ-plugin-unsupported'
        el.textContent = format(t.unsupportedPlatform, [platformName(currentPlatform)])
        // Placed after the README button, unlike `addTag()` which prepends.
        setting.controls.append(el)
        // No known platform to list means no tooltip, rather than "supports only .".
        if (supportedPlatforms.length > 0) {
          el.title = format(t.unsupportedPlatformDesc, [
            supportedPlatforms.map(platformName).join(', '),
          ])
        }
        return
      }
      if (this.plugins.manifests[info.id]) {
        setting.addButton(button => {
          button.textContent = t.installed
          button.classList.add('primary')
          button.disabled = true
        })
        return
      }

      setting.addButton(button => {
        button.innerHTML = '<span class="fa fa-cloud-download"></span> ' + t.installToGlobal
        button.title = t.installToGlobalDesc
        button.classList.add('primary')
        button.onclick = () => {
          button.disabled = true
          this.installPlugin(info, 'global')
            .then(() => setting.controls.remove())
            .catch(() => button.disabled = false)
        }
      })

      if (this.config.isUsingGlobalConfig) return

      setting.addButton(button => {
        button.innerHTML = '<span class="fa fa-cloud-download"></span> ' + t.installToVault
        button.title = t.installToVaultDesc
        button.classList.add('primary')
        button.onclick = () => {
          button.disabled = true
          this.installPlugin(info, 'vault')
            .then(() => setting.controls.remove())
            .catch(() => button.disabled = false)
        }
      })
    })
  }

  /**
   * Rewrite relative image/link references in README markdown to absolute URLs of the repository.
   */
  private resolveReadmeUrls(info: PluginMarketInfo, readme: PluginReadme): string {
    const dir = path.dirname(readme.filepath)
    const rawBase = this.github.rawUrl + info.repo + '/' + readme.branch + '/'
    const webBase = this.github.baseUrl + info.repo + '/blob/' + readme.branch + '/'

    const toAbsoluteRef = (ref: string, base: string): string | null => {
      if (!ref || ref.startsWith('#') || isProtocolRef(ref)) return null
      const target = ref.startsWith('/') ? ref.slice(1) : resolveRelativePath(dir, ref)
      return target ? base + target : null
    }

    let md = readme.md
      .replace(/(^|[^!("'=`])!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g, (match, prefix, alt, src) => {
        const url = toAbsoluteRef(src.trim(), rawBase)
        return url ? `${prefix}![${alt}](${url})` : match
      })

    md = md.replace(/(^|[^!("'=`])\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g, (match, prefix, label, href) => {
      const url = toAbsoluteRef(href.trim(), webBase)
      return url ? `${prefix}[${label}](${url})` : match
    })

    return md
  }

  private async installPlugin(info: PluginMarketInfo, pos: 'global' | 'vault') {
    const t = this.i18n.t.pluginMarketplace
    await this.marketplace.installPlugin(info, pos)
      .then(() => { Notice.success(format(t.installSuccessful, info)) })
  }

}


/**
 * Returns true when the reference has a protocol (http:, https:, data:, mailto:, //cdn… etc.) and must not be rewritten.
 */
function isProtocolRef(ref: string) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref)
}

/**
 * Resolve a path relative to `baseDir`, normalizing `.` and `..` segments. Returns null if it escapes the root.
 */
function resolveRelativePath(baseDir: string, target: string): string | null {
  const base = (baseDir === '' || baseDir === '.' ? [] : baseDir.split(/[\\/]+/).filter(Boolean))
    .map(s => s.toLowerCase())

  const segments = [...base]

  for (const seg of target.split('/')) {
    if (!seg || seg === '.') continue
    if (seg === '..') {
      if (!segments.length) return null
      segments.pop()
    } else {
      segments.push(seg)
    }
  }

  return segments.join('/')
}


function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
