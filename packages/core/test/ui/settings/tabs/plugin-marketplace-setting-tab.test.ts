import 'src/setup-test-env'
import { PluginMarketplaceSettingTab } from 'src/ui/settings/tabs/plugin-marketplace-setting-tab'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'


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
  installed: 'Installed',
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

afterEach(() => {
  // `createTab()` appends to `document.body`; without this the containers pile up
  // across cases and later queries can match an earlier test's rows.
  document.body.innerHTML = ''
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
  // The load resolves in microtasks; poll quickly instead of waiting for the
  // default 50ms interval on every case.
  await vi.waitFor(() => {
    expect(tab.containerEl.querySelectorAll('.typ-plugin-item'))
      .toHaveLength(marketplace.pluginList.length)
  }, { interval: 1 })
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

function installedButton(el: HTMLElement) {
  return Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
    .find(b => b.textContent === 'Installed') ?? null
}

function rowNames(tab: PluginMarketplaceSettingTab) {
  return Array.from(tab.containerEl.querySelectorAll<HTMLElement>('.typ-plugin-item .typ-setting-name'))
    .map(el => el.textContent!.trim())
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
    const el = row(tab, 'maconly')

    expect(el.querySelector('.typ-plugin-unsupported')).not.toBeNull()
    expect(installedButton(el)).toBeNull()
  })

  it('places the unsupported reason after the README button', async () => {
    const { tab } = await createTab()
    const controls = row(tab, 'maconly').querySelector('.typ-setting-controls.postfix')!

    expect([...controls.children].map(el => el.className)).toEqual([
      expect.stringContaining('typ-button'),
      expect.stringContaining('typ-plugin-unsupported'),
    ])
  })

  it('shows a disabled installed button for an installed plugin it supports', async () => {
    plugins.manifests.both = { id: 'both' }
    const { tab } = await createTab()
    const el = row(tab, 'both')

    expect(installButtons(el)).toHaveLength(0)
    expect(el.querySelector('.typ-plugin-unsupported')).toBeNull()
    const button = installedButton(el)!
    expect(button).not.toBeNull()
    expect(button.textContent).toBe('Installed')
    expect(button.disabled).toBe(true)
  })

  it('ignores unknown platform values instead of rendering fa-undefined', async () => {
    marketplace.pluginList = [plugin('mixed', ['win32', 'freebsd', 'win32'])]
    const { tab } = await createTab()
    const el = row(tab, 'mixed')

    expect(el.querySelector('.fa-undefined')).toBeNull()
    expect(el.querySelectorAll('.fa-windows')).toHaveLength(1)
    expect(el.querySelectorAll('[role="img"]')).toHaveLength(1)
    expect(installButtons(el)).toHaveLength(2)
  })

  it('does not put an unknown platform value into markup or a tooltip', async () => {
    marketplace.pluginList = [plugin('evil', ['"><img src=x onerror=alert(1)>'])]
    const { tab } = await createTab()
    const el = row(tab, 'evil')

    expect(el.querySelector('img')).toBeNull()
    expect(el.querySelector('[title*="onerror"]')).toBeNull()
    expect(el.querySelector('[aria-label*="onerror"]')).toBeNull()
    expect(el.querySelector('.fa-undefined')).toBeNull()
    const reason = el.querySelector<HTMLElement>('.typ-plugin-unsupported')!
    expect(reason.textContent!.trim()).toBe('Not available on Windows')
    expect(reason.title).toBe('')
  })

  it('omits the OS line and the tooltip when platforms is empty', async () => {
    marketplace.pluginList = [plugin('none', [])]
    const { tab } = await createTab()
    const el = row(tab, 'none')

    expect(el.textContent).not.toContain('OS:')
    expect(el.querySelector('.fa-undefined')).toBeNull()
    const reason = el.querySelector<HTMLElement>('.typ-plugin-unsupported')!
    expect(reason.textContent!.trim()).toBe('Not available on Windows')
    expect(reason.title).toBe('')
  })

  it('treats missing platforms as empty instead of crashing', async () => {
    marketplace.pluginList = [{ ...plugin('missing', []), platforms: undefined }]
    const { tab } = await createTab()
    const el = row(tab, 'missing')

    expect(el.textContent).not.toContain('OS:')
    expect(el.querySelector('.typ-plugin-unsupported')!.textContent!.trim()).toBe('Not available on Windows')
  })

  it('lists only known platforms in the unsupported tooltip', async () => {
    marketplace.pluginList = [plugin('other', ['darwin', 'freebsd', 'linux'])]
    const { tab } = await createTab()
    const el = row(tab, 'other')

    const reason = el.querySelector<HTMLElement>('.typ-plugin-unsupported')!
    expect(reason.title).toBe('This plugin supports only macOS, Linux.')
  })
})

describe('PluginMarketplaceSettingTab sorting', () => {

  it('sorts plugins by name ascending by default', async () => {
    marketplace.pluginList = [plugin('zeta', ['win32']), plugin('alpha', ['win32']), plugin('beta', ['win32'])]
    const { tab } = await createTab()

    expect(rowNames(tab)).toEqual(['alpha', 'beta', 'zeta'])
  })

  it('falls back to name order after toggling a stat sort off', async () => {
    marketplace.pluginList = [plugin('gamma', ['win32']), plugin('alpha', ['win32']), plugin('beta', ['win32'])]
    marketplace.pluginStats = {
      gamma: { updated: 200, downloads: 1, size: 1 },
      alpha: { updated: 100, downloads: 3, size: 1 },
      beta: { updated: 300, downloads: 2, size: 1 },
    }
    const { tab } = await createTab()
    const sortButton = tab.containerEl.querySelector<HTMLButtonElement>('button[title="Sort by last update"]')!

    sortButton.click()
    expect(rowNames(tab)).toEqual(['beta', 'gamma', 'alpha'])

    sortButton.click()
    expect(rowNames(tab)).toEqual(['alpha', 'beta', 'gamma'])
  })
})
