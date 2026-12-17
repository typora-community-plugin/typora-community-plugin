import { coreVersion, globalRootDir } from 'src/common/constants'
import { useService } from 'src/common/service'
import fs from 'src/io/fs/filesystem'
import { isCommandCancelled } from 'src/io/shell'
import path from 'src/path'
import { Notice } from 'src/ui/components/notice'
import { debounced, format, TimeoutError, withTimeout } from 'src/utils'
import * as versions from 'src/utils/versions'
import { bridge, File, JSBridge } from 'typora'
import type { Plugin } from "./plugin"
import type { PluginManifest, PluginPosition } from "./plugin-manifest"
import type { PluginMarketplace } from './plugin-marketplace'


/** Budget for the GitHub release lookup that decides whether an update exists. */
const VERSION_CHECK_TIMEOUT_MS = 30_000

/** Budget for downloading and unzipping the update package. */
const INSTALL_TIMEOUT_MS = 180_000


export class PluginManager {

  globalRootDir = globalRootDir()
  globalPluginsDir = ''
  vaultPluginsDir = ''

  enabledPlugins: Record<string, boolean> = {}
  manifests: Record<string, PluginManifest> = {}
  instances: Record<string, Plugin> = {}
  styles: Record<string, string> = {}

  private _marketplace?: PluginMarketplace
  private _lastEnabledText = ''

  /**
   * Lazily resolve the shared `plugin-marketplace` service.
   *
   * Resolving synchronously (instead of in a `setTimeout`) keeps `marketplace`
   * available as soon as the manager is constructed, so consumers such as
   * `PluginManagerSettingTab` can subscribe during `SettingsModal.onload`
   * without racing the manager's initialization.
   */
  get marketplace(): PluginMarketplace {
    if (!this._marketplace) {
      this._marketplace = useService('plugin-marketplace')
    }
    return this._marketplace
  }

  set marketplace(marketplace: PluginMarketplace) {
    this._marketplace = marketplace
  }

  constructor(
    private logger = useService('logger', ['PluginManager']),
    private config = useService('config-repository'),
    private vault = useService('vault'),
    private i18n = useService('i18n'),
    private env = useService('env'),
  ) { }

  get pluginsDataDir() {
    return path.join(this.config.configDir, 'data')
  }

  async loadFromVault() {
    const { PLUGIN_GLOBAL_DIR } = this.env

    this.globalPluginsDir = PLUGIN_GLOBAL_DIR
      ? PLUGIN_GLOBAL_DIR.replace(/\{VAULT\}/g, this.vault.path)
      : path.join(globalRootDir(), 'plugins')

    this.vaultPluginsDir = path.join(this.config.configDir, 'plugins')

    this.enabledPlugins = this.config.readConfigJson('plugins') ?? {}
    this._lastEnabledText = JSON.stringify(this._getEnabledConfig(), null, 2)

    await this.loadManifests()
    await this.loadPlugins()
  }

  async loadManifests() {
    await this._loadManifests('global', this.globalPluginsDir)
    await this._loadManifests('vault', this.vaultPluginsDir)
  }

  private async _loadManifests(position: PluginPosition, pluginsPath: string) {
    const pluginDirs = await this._readPluginsDir(pluginsPath)

    for (const dir of pluginDirs) {
      await this.loadManifest(position, dir)
    }
  }

  private async _readPluginsDir(pluginsPath: string) {
    if (!pluginsPath) return []

    try {
      // `path.isDirectory` does not run a shell command on macOS, so checking
      // first avoids an approval dialog for a directory that does not exist.
      const exists = await fs.isDirectory(pluginsPath).catch(() => false)
      if (!exists) return []

      const dirnames = await fs.listDirs(pluginsPath)
      return dirnames.map(dir => path.join(pluginsPath, dir))
    }
    catch (error) {
      if (isCommandCancelled(error)) {
        this.logger.warn(`Listing plugin directory was cancelled: ${pluginsPath}`)
      }
      return []
    }
  }

  async loadManifest(position: PluginPosition, pluginPath: string) {
    const manifestPath = path.join(pluginPath, 'manifest.json')

    try {
      const text = fs.readTextSync(manifestPath)
      if (!text) {
        throw new Error(`Empty plugin manifest: ${manifestPath}`)
      }

      const manifest = JSON.parse(text) as PluginManifest
      if (!manifest?.id) {
        throw new Error(`Invalid plugin manifest: ${manifestPath}`)
      }

      manifest.position = position
      manifest.dir = pluginPath

      this.manifests[manifest.id] = manifest
    }
    catch (error) {
      this.logger.error(error)
    }
  }

  /**
   * Load and enable all non-disabled plugins.
   */
  loadPlugins() {
    return Promise.all(
      Object.keys(this.manifests)
        .filter(id => this.enabledPlugins[id])
        .map(id => this.enablePlugin(id))
    )
  }

  /**
   * Unload all enabled plugins without persisting a disabled state.
   *
   * `unloadPlugin()` is for actually disabling a plugin. Using it here would
   * remove every id from `enabledPlugins` and write an empty `plugins.json`
   * during a config switch, before the new config is loaded.
   */
  unloadPlugins() {
    for (const id of Object.keys(this.enabledPlugins)) {
      try {
        this.instances[id]?.unload()
        document.getElementById(`typora-plugin:${id}`)?.remove()
      }
      catch (error) {
        this.logger.error(`Plugin.unload:${id}`, error)
      }

      delete this.instances[id]
      delete this.styles[id]
    }
  }

  async loadPlugin(id: string) {
    try {
      const manifest = this.manifests[id]

      const module = await import(`file://${path.join(manifest.dir!, 'main.js')}?v=${manifest.version}`)

      const PluginImplement = module.default
      this.instances[id] = new PluginImplement(useService('app'), manifest)

      const cssPath = path.join(manifest.dir!, 'style.css')
      try {
        const cssText = fs.readTextSync(cssPath)
        if (cssText) this.styles[id] = cssText
      }
      catch { }
    }
    catch (error) {
      this.logger.error(`Plugin.load:${id}`, error)
    }
  }

  unloadPlugin(id: string) {
    this.disablePlugin(id)
    delete this.instances[id]
    delete this.styles[id]
  }

  async enablePlugin(id: string) {
    if (versions.compare(coreVersion(), this.manifests[id].minCoreVersion) < 0) {
      this.disablePlugin(id)

      const msg = format(this.i18n.t.pluginManager.needNewerCoreVersion, this.manifests[id])
      Notice.info(msg)
      return
    }

    if (!this.instances[id]) {
      await this.loadPlugin(id)
    }

    try {
      this.instances[id].load()
    } catch (error) {
      this.logger.error(error)
    }

    if (this.styles[id]) {
      document.head.insertAdjacentHTML('beforeend', `<style id="typora-plugin:${id}">${this.styles[id]}</style>`)
    }

    this.enabledPlugins[id] = true
    this._saveEnabledConfig()
  }

  disablePlugin(id: string) {
    try {
      this.instances[id]?.unload()
      document.getElementById(`typora-plugin:${id}`)?.remove()
    } catch (error) {
      this.logger.error(`Plugin.unload:${id}`, error)
    }

    delete this.enabledPlugins[id]
    this._saveEnabledConfig()
  }

  async updatePlugin(id: string) {
    const { marketplace } = this
    const t = this.i18n.t.pluginManager
    const manifest = this.manifests[id]
    const info = marketplace.getPlugin(id)
    if (!manifest || !info) return

    // A hung network call would otherwise keep the plugin busy forever: the
    // settings tab releases its busy state only when this promise settles.
    // Racing a timeout keeps Update retryable instead of locking the row, and
    // reports here because neither `getPluginNewestVersion` nor the tab does.
    const version = await withTimeout(
      marketplace.getPluginNewestVersion(info),
      VERSION_CHECK_TIMEOUT_MS,
      t.updateTimeout
    ).catch(error => {
      this.logger.error(error)
      Notice.error(error.message)
      throw error
    })

    if (versions.compare(manifest.version, version) >= 0) {
      Notice.info(format(t.upToDate, manifest))
      return
    }

    const isEnabled = this.enabledPlugins[id]

    // `installPlugin` validates its download and replaces the folder in one step,
    // so no uninstall is needed here and none is done: uninstalling first would
    // delete the plugin before the download is known to be good, leaving a failed
    // update with nothing to fall back on. The old folder stays until the new one
    // is ready, which keeps Update retryable after any failure below.

    // The download is usually slower than the version check, so it gets a
    // longer budget. `installPlugin` reports its own failures, but not one
    // raised by the race around it. Aborting the signal on timeout stops a
    // late download from committing after a retry has already started.
    const installController = new AbortController()
    return withTimeout(
      marketplace.installPlugin(info, manifest.position!, installController.signal),
      INSTALL_TIMEOUT_MS,
      t.updateTimeout
    )
      .catch(error => {
        if (error instanceof TimeoutError) {
          installController.abort()
          this.logger.error(error)
          Notice.error(error.message)
        }
        throw error
      })
      .then(() => {
        this.unloadPlugin(id)
        return isEnabled ? this.enablePlugin(id) : undefined
      })
      .then(() => { Notice.success(format(t.updateSuccessful, manifest)) })
  }

  /**
   * Open an installed plugin's folder in the system file manager, the way
   * Typora's own `JSBridge.openFolder` does. On macOS that is a bridge call,
   * so it runs no shell command and asks for no confirmation.
   */
  async openPluginFolder(id: string) {
    const manifest = this.manifests[id]
    const dir = manifest?.dir
    const exists = !!dir && await fs.isDirectory(dir).catch(() => false)

    if (!exists) {
      Notice.error(format(this.i18n.t.pluginManager.folderNotFound, manifest ?? { name: id }))
      return
    }

    // Report a failure here: the caller is a click handler with nowhere to send it.
    try {
      if (File.isMac) {
        bridge.callHandler('path.openFolderInFinder', dir)
      }
      else {
        await JSBridge.invoke('shell.openItem', dir)
      }
    } catch (error) {
      this.logger.error(error)
      Notice.error(error instanceof Error ? error.message : String(error))
    }
  }

  /**
   * Remove a plugin's folder, then forget it.
   *
   * The folder goes first on purpose: until the removal succeeds the manifest,
   * the enabled config and the settings row all stay as they are, so a failed
   * removal leaves a plugin the user can retry instead of a rowless folder
   * left behind on disk.
   *
   * Cancelling the macOS approval dialog rejects like any other failure, but it
   * is not reported as an error: the plugin stays installed and nothing is shown.
   */
  uninstallPlugin(id: string): Promise<void> {
    const dir = this.manifests[id]?.dir

    if (!dir) {
      throw new Error(`Cannot uninstall a plugin without a folder: ${id}`)
    }

    return fs.remove(dir)
      .catch(error => {
        // Cancelling the macOS approval dialog is a decision, not a failure:
        // nothing is reported as broken, and the plugin stays installed.
        if (isCommandCancelled(error)) {
          this.logger.warn(`Removing the plugin folder was cancelled: ${dir}`)
          throw error
        }

        // Report here, as installPlugin does, so a failed removal is shown
        // once whether Uninstall or Update started it.
        this.logger.error(error)
        Notice.error(error.message)
        throw error
      })
      .then(() => {
        this.unloadPlugin(id)
        delete this.manifests[id]
      })
  }

  private _getEnabledConfig() {
    const enabledPlugins: Record<string, boolean> = {}
    for (const id of Object.keys(this.enabledPlugins).sort()) {
      enabledPlugins[id] = this.enabledPlugins[id]
    }
    return enabledPlugins
  }

  @debounced(1e3)
  private _saveEnabledConfig() {
    const enabledPlugins = this._getEnabledConfig()
    const text = JSON.stringify(enabledPlugins, null, 2)
    if (text === this._lastEnabledText) return

    const result = this.config.writeConfigJson('plugins', enabledPlugins)
    if (result && typeof result.then === 'function') {
      result.then((saved: boolean) => {
        if (saved !== false) this._lastEnabledText = text
      }, () => { })
    }
    else {
      this._lastEnabledText = text
    }
  }
}
