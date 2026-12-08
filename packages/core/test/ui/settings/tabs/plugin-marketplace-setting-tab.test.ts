import 'src/setup-test-env'
import { PluginMarketplaceSettingTab } from 'src/ui/settings/tabs/plugin-marketplace-setting-tab'
import { beforeEach, describe, expect, it, vi } from 'vitest'


// Pin the platform, so the tests do not depend on the machine that runs them.
vi.mock('src/common/constants', async importOriginal => ({
  ...await importOriginal<typeof import('src/common/constants')>(),
  platform: () => 'win32',
}))

const t = {
  name: 'Plugin Marketplace',
  downloader: 'Downloader',
  downloaderDesc: '',
  githubProxy: 'Github proxy',
  githubProxyDesc: '',
  searchPlugin: 'Search plugins',
  pluginList: 'Plugin List ({0} plugins)',
  sortByLastUpdate: 'Sort by last update',
  sortByDownloads: 'Sort by downloads',
  reloadPluginList: 'Reload',
  lastUpdate: 'Last Update',
  size: 'Size',
  downloads: 'Downloads',
  installToGlobal: 'Global',
  installToGlobalDesc: 'Install to global',
  installToVault: 'Vault',
  installToVaultDesc: 'Install to vault',
  readmeView: 'README',
  readmeViewDesc: 'README',
  readmeCollapse: 'Collapse',
  readmeLoading: 'Loading',
  readmeNotFound: 'Not found',
  unsupportedPlatform: 'Not available on {0}',
  unsupportedPlatformDesc: 'This plugin supports only {0}.',
}

function plugin(id: string, platforms: string[]) {
  return { id, name: id, description: `${id} plugin`, author: 'Acme', repo: `acme/${id}`, platforms }
}

let marketplace: any
let plugins: any

beforeEach(() => {
  marketplace = {
    pluginList: [plugin('both', ['win32', 'darwin']), plugin('maconly', ['darwin', 'linux'])],
    pluginStats: {},
    loadCommunityPlugins: () => Promise.resolve(),
    getPluginReadme: vi.fn(),
  }
  plugins = { manifests: {} }
})

/**
 * Builds the tab and waits for its plugin list. It returns the tab inside an
 * object: a View has a `then` method, so awaiting a View itself would
 * resolve to its element.
 */
async function createTab() {
  const tab = new PluginMarketplaceSettingTab(
    { on: vi.fn(), isUsingGlobalConfig: false } as any,
    { onChange: vi.fn(), get: vi.fn() } as any,
    { t: { settingTabs: { pluginMarketplace: t } } } as any,
    { proxies: [], rawUrl: '', baseUrl: '' } as any,
    plugins,
    marketplace,
    {} as any,
  )
  document.body.append(tab.containerEl)
  tab.onshow()
  await new Promise(resolve => setTimeout(resolve))
  return { tab }
}

function row(tab: PluginMarketplaceSettingTab, name: string) {
  return Array.from(tab.containerEl.querySelectorAll<HTMLElement>('.typ-plugin-item'))
    .find(el => el.textContent!.includes(`${name} plugin`))!
}

function installButtons(el: HTMLElement) {
  return Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
    .filter(b => b.title.startsWith('Install to'))
}


describe('PluginMarketplaceSettingTab platform support', () => {

  it('offers both installs for a plugin that supports this platform, with no reason shown', async () => {
    const { tab } = await createTab()
    const el = row(tab, 'both')

    expect(installButtons(el)).toHaveLength(2)
    expect(el.querySelector('.typ-plugin-unsupported')).toBeNull()
  })

  it('says why a plugin for other platforms cannot be installed', async () => {
    const { tab } = await createTab()
    const el = row(tab, 'maconly')

    expect(installButtons(el)).toHaveLength(0)
    const reason = el.querySelector<HTMLElement>('.typ-plugin-unsupported')!
    expect(reason.textContent!.trim()).toBe('Not available on Windows')
    expect(reason.title).toBe('This plugin supports only macOS, Linux.')
  })

  it('names each platform icon for screen readers and on hover', async () => {
    const { tab } = await createTab()
    const icons = Array.from(row(tab, 'maconly').querySelectorAll<HTMLElement>('.fa-apple, .fa-linux'))

    expect(icons.map(i => i.getAttribute('aria-label'))).toEqual(['macOS', 'Linux'])
    expect(icons.map(i => i.title)).toEqual(['macOS', 'Linux'])
    expect(icons.every(i => i.getAttribute('role') === 'img')).toBe(true)
  })

  it('still shows the reason for an unsupported plugin that is somehow installed', async () => {
    plugins.manifests.maconly = { id: 'maconly' }
    const { tab } = await createTab()

    expect(row(tab, 'maconly').querySelector('.typ-plugin-unsupported')).not.toBeNull()
  })
})
