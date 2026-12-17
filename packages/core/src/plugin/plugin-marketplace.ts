import { Events } from 'src/common/events'
import { knownPlatforms } from 'src/common/platform'
import { useService } from 'src/common/service'
import fs from 'src/io/fs/filesystem'
import path from 'src/path'
import { Notice } from 'src/ui/components/notice'
import * as versions from "src/utils/versions"
import type { PluginManifest, PluginPosition } from "./plugin-manifest"


export type PluginMarketInfo = Pick<PluginManifest, "id" | "name" | "description" | "author" | "repo" | "platforms"> & {
  newestVersion?: string
}

export type PluginStat = {
  downloads: number
  updated: number
  size: number
  [version: string]: number | undefined
}

export type PluginReadme = {
  md: string
  branch: string
  filepath: string
}

export class PluginMarketplace extends Events<{ 'stats:loaded'(): void }> {

  pluginList: PluginMarketInfo[] = []
  pluginStats: Record<string, PluginStat> = {}

  private _readmeCache = new Map<string, Promise<PluginReadme | undefined>>()

  get isLoaded() {
    return !!this.pluginList.length
  }

  constructor(
    protected logger = useService('logger', ['PluginMarketplace']),
    private i18n = useService('i18n'),
    private github = useService('github'),
    private plugins = useService('plugin-manager'),
  ) {
    super()
  }

  getPlugin(id: string) {
    return this.pluginList.find(p => p.id === id)
  }

  async getPluginNewestVersion(info: PluginMarketInfo) {
    if (info.newestVersion) return info.newestVersion

    const statsVersion = this.getStatsNewestVersion(info.id)
    if (statsVersion) return statsVersion

    return this.github.getReleaseInfo(info.repo)
      .then(data => data.tag_name)
  }

  loadCommunityPlugins(): Promise<void> {
    return Promise.all([
      this.loadCommunityPluginList(),
      this.loadCommunityPluginStats(),
    ])
      .then(() => this.markUpdatesAvailable())
      .then(() => this.emit('stats:loaded'))
  }

  private async loadCommunityPluginList(): Promise<void> {
    const repo = 'typora-community-plugin/typora-plugin-releases';
    const branch = 'main';
    const locale = this.i18n.locale.toLowerCase();

    const fileNames = locale && locale !== 'en'
      ? [`community-plugins.${locale}.json`, 'community-plugins.json']
      : ['community-plugins.json'];

    for (const fileName of fileNames) {
      try {
        const list = await this.github.getJSON<PluginMarketInfo[]>(repo, branch, fileName);
        if (Array.isArray(list) && list.length > 0) {
          // The JSON is remote and untyped at runtime, so keep only values the
          // UI can map to a known platform.
          this.pluginList = list.map(info => ({
            ...info,
            platforms: knownPlatforms(info.platforms),
          }));
          return;
        }
        this.logger.warn(`Failed to load ${fileName}.`);
      } catch (_error) {
        this.logger.warn(`Failed to load ${fileName}.`);
      }
    }

    this.logger.error('Failed to load community plugin list.');
  }

  private markUpdatesAvailable() {
    for (const info of this.pluginList) {
      const newestVersion = this.getStatsNewestVersion(info.id)
      const installedVersion = this.plugins.manifests[info.id]?.version

      // Keep `newestVersion` only when it actually is newer than the installed
      // plugin, so that every consumer agrees on what "has update" means.
      if (!newestVersion || (installedVersion && versions.compare(installedVersion, newestVersion) >= 0)) {
        delete info.newestVersion
      } else {
        info.newestVersion = newestVersion
      }
    }
  }

  private getStatsNewestVersion(id: string): string | undefined {
    const stats = this.pluginStats[id]
    if (!stats) return

    let newest: string | undefined
    for (const key of Object.keys(stats)) {
      const version = key.replace(/^v/i, '')
      if (/^\d/.test(version) && (!newest || versions.compare(newest, version) < 0)) {
        newest = version
      }
    }
    return newest
  }

  /**
   * Get the README.md content of a plugin repository.
   * Resolves `undefined` when no README is found or the request fails.
   */
  getPluginReadme(info: PluginMarketInfo): Promise<PluginReadme | undefined> {
    const key = info.repo
    if (!this._readmeCache.has(key)) {
      this._readmeCache.set(key, this.fetchReadme(key))
    }
    return this._readmeCache.get(key)!
  }

  clearReadmeCache() {
    this._readmeCache.clear()
  }

  private readmeFilepaths(): string[] {
    const paths: string[] = []
    const locale = this.i18n.locale.toLowerCase()
    if (locale && locale !== 'en') {
      const [lang, region] = locale.split('-')
      const suffix = lang + (region ? `-${region.toUpperCase()}` : '')
      paths.push(`README.${suffix}.md`)
    }
    return [...paths, 'README.md', 'readme.md', 'Readme.md']
  }

  private async fetchReadme(repo: string): Promise<PluginReadme | undefined> {
    let branch = 'main'
    try {
      const defaultBranch = await this.github.getDefaultBranch(repo)
      if (defaultBranch) branch = defaultBranch
    } catch (_error) {
      this.logger.warn(`Failed to get default branch of ${repo}.`)
    }

    for (const filepath of this.readmeFilepaths()) {
      const md = await this.github.getFileText(repo, branch, filepath)
      if (md) return { md, branch, filepath }
    }
  }

  loadCommunityPluginStats(): Promise<Record<string, PluginStat>> {
    return this.github.getJSON('typora-community-plugin/typora-plugin-releases', 'main', 'community-plugin-stats.json')
      .then(res => this.pluginStats = res ?? {} as any)
      .catch(() => this.pluginStats = {})
  }

  /**
   * Install or replace a plugin.
   *
   * The download is validated in full before anything installed is touched: the
   * manifest is read and checked, and only then is the destination replaced. A
   * failure therefore leaves an existing plugin exactly as it was, which is what
   * lets `PluginManager.updatePlugin()` retry after a bad download.
   */
  installPlugin(info: PluginMarketInfo, position: PluginPosition, signal?: AbortSignal) {
    let stagedDir: string | undefined

    return this.getPluginNewestVersion(info)
      .then(version => this.github.downloadThenUnzipToTemp(info.repo, version, 'plugin.zip'))
      .then(tmp => {
        stagedDir = tmp
        throwIfAborted(signal)
        return this.readStagedManifest(tmp, info.id, position)
      })
      // Only past validation does the install touch the destination.
      .then(async manifest => {
        throwIfAborted(signal)

        const dir = position === 'global'
          ? this.plugins.globalPluginsDir
          : this.plugins.vaultPluginsDir
        const dest = path.join(dir, info.id)
        const backup = path.join(dir, `${info.id}.backup-${Date.now()}`)
        let backedUp = false
        let movedNew = false

        await fs.mkdir(dir)

        try {
          throwIfAborted(signal)
          if (await fs.isDirectory(dest).catch(() => false)) {
            throwIfAborted(signal)
            await fs.move(dest, backup)
            backedUp = true
          }
          throwIfAborted(signal)
          await fs.move(stagedDir!, dest)
          movedNew = true
          // The staging folder is gone once moved; only its new location is
          // left to roll back if a timeout lands before the manifest is kept.
          stagedDir = undefined
          throwIfAborted(signal)
          this.plugins.manifests[manifest.id] = manifest
        }
        catch (error) {
          if (movedNew || backedUp) {
            // A failed move may have left a partial destination; clear it so
            // the old folder can be restored in its place.
            await fs.remove(dest).catch(() => { })
          }
          if (backedUp) {
            await fs.move(backup, dest).catch(restoreError => {
              this.logger.error(restoreError)
            })
          }
          throw error
        }

        if (backedUp) this.cleanupBackup(backup)

        return manifest
      })
      .catch(async error => {
        // A staged download that never reached the move is ours to discard.
        if (stagedDir) await this.discardTemp(stagedDir)
        // The caller already reported the timeout that aborted this install.
        if (signal?.aborted) throw error
        this.logger.error(error)
        Notice.error(error.message)
        throw error
      })
  }

  /**
   * Read and validate a downloaded plugin's manifest, without touching anything
   * installed. Rejects when the archive is not the plugin that was requested.
   */
  private readStagedManifest(tmp: string, id: string, position: PluginPosition) {
    const t = this.i18n.t.pluginMarketplace

    return Promise.resolve()
      .then(() => fs.readTextSync(path.join(tmp, 'manifest.json')))
      .then(text => JSON.parse(text) as PluginManifest)
      .then(manifest => {
        if (!manifest?.id || manifest.id !== id) {
          throw new Error(t.idNotCorrect)
        }

        manifest.position = position
        manifest.dir = path.join(
          position === 'global' ? this.plugins.globalPluginsDir : this.plugins.vaultPluginsDir,
          id,
        )
        return manifest
      })
  }

  /** Drop a staged download once it can no longer be installed. */
  private async discardTemp(tmp: string) {
    await fs.remove(tmp).catch(() => { })
  }

  /** Remove the backup of the previous version after a successful replace. */
  private cleanupBackup(backup: string) {
    fs.trash(backup)
      .catch(error => {
        this.logger.error(error)
        return fs.remove(backup)
      })
      .catch(() => { })
  }
}

function throwIfAborted(signal?: AbortSignal) {
  if (!signal?.aborted) return

  const error = new Error('Plugin installation aborted')
  error.name = 'AbortError'
  throw error
}
