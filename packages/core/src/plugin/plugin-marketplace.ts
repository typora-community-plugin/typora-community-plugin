import { Events } from 'src/common/events'
import { knownPlatforms } from 'src/common/platform'
import { useService } from 'src/common/service'
import fs from 'src/io/fs/filesystem'
import path from 'src/path'
import { Notice } from 'src/ui/components/notice'
import { assert } from 'src/utils'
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
  private _installing = new Map<string, Promise<PluginManifest>>()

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
  installPlugin(info: PluginMarketInfo, position: PluginPosition): Promise<PluginManifest> {
    const key = `${position}:${info.id}`
    const running = this._installing.get(key)
    if (running) return running

    let install!: Promise<PluginManifest>
    install = this._installPlugin(info, position).finally(() => {
      if (this._installing.get(key) === install) this._installing.delete(key)
    })
    this._installing.set(key, install)
    return install
  }

  private _installPlugin(info: PluginMarketInfo, position: PluginPosition): Promise<PluginManifest> {
    let stagedDir: string | undefined
    const t = this.i18n.t.pluginMarketplace

    return Promise.resolve()
      .then(() => {
        const hasValidMarketInfo = isValidPluginId(info.id) && isValidPluginRepo(info.repo)
        assert(hasValidMarketInfo, t.invalidInfo)
        return this.getPluginNewestVersion(info)
      })
      .then(version => {
        const isValidVersion = isValidPluginVersion(version)
        assert(isValidVersion, t.invalidInfo)
        return this.github.downloadThenUnzipToTemp(info.repo, version, 'plugin.zip')
      })
      .then(tmp => {
        stagedDir = tmp
        return this.readStagedManifest(tmp, info.id, position)
      })
      // Only past validation does the install touch the destination.
      .then(async manifest => {
        const dir = position === 'global'
          ? this.plugins.globalPluginsDir
          : this.plugins.vaultPluginsDir
        const dest = path.join(dir, info.id)
        const backup = path.join(dir, `${info.id}.backup-${Date.now()}`)
        const arePathsInsideRoot = isPathInside(dir, dest) && isPathInside(dir, backup)
        assert(arePathsInsideRoot, t.invalidInfo)
        let backedUp = false

        await fs.mkdir(dir)

        try {
          if (await fs.isDirectory(dest).catch(() => false)) {
            await fs.move(dest, backup)
            backedUp = true
          }
          await fs.move(stagedDir!, dest)
          stagedDir = undefined
          this.plugins.manifests[manifest.id] = manifest
        }
        catch (error) {
          if (backedUp) {
            // A failed move may have left a partial destination; clear it so
            // the old folder can be restored in its place.
            await fs.remove(dest).catch(() => { })
            await fs.move(backup, dest).catch(restoreError => {
              this.logger.error(restoreError)
            })
          }
          throw error
        }

        if (backedUp) await this.cleanupBackup(backup)

        return manifest
      })
      .catch(async error => {
        // A staged download that never reached the move is ours to discard.
        if (stagedDir) await this.discardTemp(stagedDir)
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
        const isSamePluginId = manifest?.id === id
        assert(isSamePluginId, t.idNotCorrect)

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
  private async cleanupBackup(backup: string) {
    try {
      await fs.trash(backup)
    }
    catch (error) {
      this.logger.error(error)
      await fs.remove(backup).catch(() => { })
    }
  }
}

/** Name of a temporary backup left behind by a plugin replacement. */
export function isPluginBackupDir(dirname: string) {
  return /\.backup-\d+$/.test(dirname)
}

const PLUGIN_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const PLUGIN_REPO_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*\/[A-Za-z0-9][A-Za-z0-9._-]*$/
const PLUGIN_VERSION_RE = /^[0-9A-Za-z][0-9A-Za-z.+_-]*$/

function isValidPluginId(id: string) {
  return typeof id === 'string'
    && PLUGIN_ID_RE.test(id)
    && !id.includes('..')
    && !id.endsWith('.')
}

function isValidPluginRepo(repo: string) {
  return typeof repo === 'string'
    && PLUGIN_REPO_RE.test(repo)
    && repo.split('/').every(part => !part.includes('..') && !part.endsWith('.'))
}

function isValidPluginVersion(version: string) {
  return typeof version === 'string'
    && PLUGIN_VERSION_RE.test(version)
    && !version.includes('..')
}

function isPathInside(parent: string, child: string) {
  const rel = path.relative(parent, child)
  return !!rel
    && rel !== '..'
    && !rel.startsWith(`..${path.sep}`)
    && !path.isAbsolute(rel)
}
