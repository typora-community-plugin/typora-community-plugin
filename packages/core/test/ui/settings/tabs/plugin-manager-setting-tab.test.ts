import 'src/setup-test-env'
import { Notice } from 'src/ui/components/notice'
import { PluginManagerSettingTab } from 'src/ui/settings/tabs/plugin-manager-setting-tab'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'


const t = {
  name: 'Installed Plugins',
  searchPlugin: 'Search plugins',
  titleInstalled: 'Installed: {0}',
  update: 'Update',
  uninstall: 'Uninstall',
  openFolder: 'Open plugin folder',
  statusUpdating: 'Updating {0}…',
  statusUninstalling: 'Uninstalling {0}…',
  statusUpdated: '{0} updated.',
  statusUninstalled: '{0} uninstalled.',
  statusUpdateFailed: 'Failed to update {0}.',
  statusUninstallFailed: 'Failed to uninstall {0}.',
}

/** A promise the test settles by hand, to hold an operation in flight. */
function deferred() {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

let plugins: any
let setTabPill: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.useFakeTimers()
  const info = { id: 'acme', description: 'Acme plugin', newestVersion: '1.1.0' }
  setTabPill = vi.fn()
  plugins = {
    manifests: {
      acme: { id: 'acme', name: 'Acme', description: 'Acme plugin', version: '1.0.0', author: 'Acme', position: 'global', dir: '/plugins/acme' },
    },
    enabledPlugins: { acme: true },
    marketplace: {
      on: vi.fn(),
      getPlugin: (id: string) => id === 'acme' ? info : undefined,
      loadCommunityPlugins: () => new Promise<void>(() => { }),
    },
    updatePlugin: vi.fn(),
    uninstallPlugin: vi.fn(),
    openPluginFolder: vi.fn().mockResolvedValue(undefined),
    enablePlugin: vi.fn(),
    disablePlugin: vi.fn(),
  }
})

beforeEach(() => {
  vi.spyOn(Notice, 'error').mockImplementation(() => ({}) as any)
})

afterEach(() => {
  // `createTab()` appends to `document.body`; without this the containers pile up
  // across cases and later queries can match an earlier test's rows.
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function createTab() {
  const tab = new PluginManagerSettingTab(
    { on: vi.fn() } as any,
    { t: { settingTabs: { plugins: t } } } as any,
    plugins,
    { setTabPill } as any,
  )
  document.body.append(tab.containerEl)
  // The constructor schedules a first render after a second; let it run, then
  // show the tab, so no later timer redraws the list under a test.
  vi.advanceTimersByTime(1e3)
  tab.onshow()
  return tab
}

function row(tab: PluginManagerSettingTab, id = 'acme') {
  return tab.containerEl.querySelector<HTMLElement>(`.typ-plugin-item[data-id="${id}"]`)
}

function button(tab: PluginManagerSettingTab, title: string, id = 'acme') {
  return row(tab, id)!.querySelector<HTMLButtonElement>(`button[title="${title}"]`)!
}

function checkbox(tab: PluginManagerSettingTab, id = 'acme') {
  return row(tab, id)!.querySelector<HTMLInputElement>('input[type="checkbox"]')!
}

/** Dispatch a click directly, as a disabled button would not stop a scripted click. */
function press(el: HTMLButtonElement) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

/** Adds a second plugin, so a search filter has something to hide. */
function addBeta() {
  plugins.manifests.beta = { id: 'beta', name: 'Beta', description: 'Beta plugin', version: '1.0.0', author: 'Beta', position: 'global' }
}

function search(tab: PluginManagerSettingTab) {
  return tab.containerEl.querySelector<HTMLInputElement>('input:not([type="checkbox"])')!
}

/** Types into the search box and lets the debounce run. */
function typeSearch(tab: PluginManagerSettingTab, value: string) {
  const input = search(tab)
  input.value = value
  input.dispatchEvent(new Event('input'))
  vi.advanceTimersByTime(500)
}

/** The screen-reader status line. */
function status(tab: PluginManagerSettingTab) {
  return tab.containerEl.querySelector<HTMLElement>('.typ-plugin-status')!
}

/** Lets `loadCommunityPlugins()` settle, so the deferred redraw runs. */
function loadMarketplace() {
  plugins.marketplace.loadCommunityPlugins = vi.fn(async () => { })
}

async function settle() {
  await vi.runAllTimersAsync()
}


describe('PluginManagerSettingTab repeated clicks', () => {

  it('ignores a second Uninstall click while the first is running', async () => {
    const op = deferred()
    plugins.uninstallPlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    press(button(tab, 'Uninstall'))

    expect(plugins.uninstallPlugin).toHaveBeenCalledTimes(1)

    op.resolve()
    await settle()

    expect(tab.containerEl.querySelector('.typ-plugin-item[data-id="acme"]')).toBeNull()
  })

  it('ignores a second Update click while the first is running', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    press(button(tab, 'Update'))

    expect(plugins.updatePlugin).toHaveBeenCalledTimes(1)
  })

  it('blocks Uninstall while an Update runs on the same plugin', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    press(button(tab, 'Uninstall'))

    expect(plugins.uninstallPlugin).not.toHaveBeenCalled()
  })

  it('disables both buttons while an operation runs', async () => {
    plugins.uninstallPlugin.mockReturnValue(deferred().promise)
    const tab = createTab()

    press(button(tab, 'Uninstall'))

    expect(button(tab, 'Uninstall').disabled).toBe(true)
    expect(button(tab, 'Update').disabled).toBe(true)
  })

  it('enables the buttons again after a failed operation, without a second report', async () => {
    const op = deferred()
    plugins.uninstallPlugin.mockReturnValueOnce(op.promise)
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    op.reject(new Error('disk busy'))
    await settle()

    expect(button(tab, 'Uninstall').disabled).toBe(false)
    expect(button(tab, 'Update').disabled).toBe(false)
    // PluginManager reports a rejected removal or install itself.
    expect(Notice.error).not.toHaveBeenCalled()
  })

  it('does not log a failed operation again, since PluginManager already did', async () => {
    // The tab has no logger of its own: every rejection path is reported by
    // PluginManager or the marketplace, so logging here would record it twice.
    const logError = vi.spyOn(console, 'error').mockImplementation(() => { })
    plugins.uninstallPlugin.mockImplementationOnce(() => Promise.reject(new Error('disk busy')))
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    await settle()

    expect(logError).not.toHaveBeenCalled()
  })

  it('enables the buttons again when Uninstall throws before returning a promise', async () => {
    // The real uninstallPlugin throws synchronously when the plugin has no folder.
    plugins.uninstallPlugin.mockImplementationOnce(() => {
      throw new Error('Cannot uninstall a plugin without a folder: acme')
    })
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    await settle()

    expect(button(tab, 'Uninstall').disabled).toBe(false)
    expect(button(tab, 'Update').disabled).toBe(false)
    expect(Notice.error).toHaveBeenCalledWith('Cannot uninstall a plugin without a folder: acme')
  })

  it('keeps the row after a failed Uninstall, so the plugin can be retried', async () => {
    // The real uninstallPlugin removes the folder before it forgets the plugin.
    plugins.uninstallPlugin.mockImplementationOnce(() => Promise.reject(new Error('EBUSY')))
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    await settle()

    expect(row(tab)).not.toBeNull()
    expect(button(tab, 'Uninstall').disabled).toBe(false)
  })

  it('keeps the row after a failed Update, so the plugin can be retried', async () => {
    // The real updatePlugin replaces the folder only once its download is valid,
    // so a failed update leaves the plugin installed and its row in place.
    plugins.updatePlugin.mockImplementationOnce(() => Promise.reject(new Error('EBUSY')))
    const tab = createTab()

    press(button(tab, 'Update'))
    await settle()

    expect(row(tab)).not.toBeNull()
    expect(button(tab, 'Update').disabled).toBe(false)
  })

  it('drops a row whose plugin is gone from `manifests`', async () => {
    // A redraw follows `manifests`, so a row can never outlive its manifest.
    plugins.updatePlugin.mockImplementationOnce((id: string) => {
      delete plugins.manifests[id]
      return Promise.reject(new Error('EBUSY'))
    })
    const tab = createTab()

    press(button(tab, 'Update'))
    await settle()

    expect(row(tab)).toBeNull()
  })

  it('unlocks the row once a hung Update times out', async () => {
    // The real updatePlugin races its network calls against a timeout, so a hung
    // request settles as a rejection instead of keeping the plugin busy forever.
    plugins.updatePlugin.mockImplementationOnce(() =>
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error('update timed out')), 30_000)
      })
    )
    const tab = createTab()

    press(button(tab, 'Update'))
    expect(button(tab, 'Update').disabled).toBe(true)

    vi.advanceTimersByTime(30_000)
    await settle()

    // The busy state is released, so Update can be retried.
    expect(button(tab, 'Update').disabled).toBe(false)
    expect(button(tab, 'Uninstall').disabled).toBe(false)
    expect(row(tab)!.hasAttribute('aria-busy')).toBe(false)
  })
})


describe('PluginManagerSettingTab busy state across redraws', () => {

  it('keeps a plugin busy when the tab is shown again during an Update', async () => {
    plugins.updatePlugin.mockReturnValue(deferred().promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    tab.onshow()

    expect(button(tab, 'Update').disabled).toBe(true)
    expect(button(tab, 'Uninstall').disabled).toBe(true)
    press(button(tab, 'Uninstall'))
    expect(plugins.uninstallPlugin).not.toHaveBeenCalled()
  })

  it('keeps a plugin busy when a search redraws the list during an Update', async () => {
    plugins.updatePlugin.mockReturnValue(deferred().promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    const search = tab.containerEl.querySelector<HTMLInputElement>('input:not([type="checkbox"])')!
    search.value = 'acme'
    search.dispatchEvent(new Event('input'))
    vi.advanceTimersByTime(500)

    press(button(tab, 'Update'))
    expect(plugins.updatePlugin).toHaveBeenCalledTimes(1)
  })

  it('enables the redrawn row once the operation finishes', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    tab.onshow()
    op.reject(new Error('offline'))
    await settle()

    expect(button(tab, 'Update').disabled).toBe(false)
    expect(button(tab, 'Uninstall').disabled).toBe(false)
  })

  it('removes the redrawn row once an Uninstall finishes', async () => {
    const op = deferred()
    plugins.uninstallPlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    tab.onshow()
    op.resolve()
    await settle()

    expect(row(tab)).toBeNull()
  })

  it('disables the enable checkbox while an operation runs', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    expect(checkbox(tab).disabled).toBe(true)

    op.resolve()
    await settle()
    expect(checkbox(tab).disabled).toBe(false)
  })

  it('leaves another plugin untouched while one is busy', async () => {
    plugins.manifests.beta = { id: 'beta', name: 'Beta', description: 'Beta plugin', version: '1.0.0', author: 'Beta', position: 'global' }
    plugins.uninstallPlugin.mockReturnValue(deferred().promise)
    const tab = createTab()

    press(button(tab, 'Uninstall'))

    expect(button(tab, 'Uninstall', 'beta').disabled).toBe(false)
    expect(checkbox(tab, 'beta').disabled).toBe(false)
    press(button(tab, 'Uninstall', 'beta'))
    expect(plugins.uninstallPlugin).toHaveBeenCalledTimes(2)
  })

  it('marks the busy row and shows a spinner on the running button', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    expect(row(tab)!.getAttribute('aria-busy')).toBe('true')
    expect(button(tab, 'Update').querySelector('.fa-spinner')).not.toBeNull()
    expect(button(tab, 'Uninstall').querySelector('.fa-spinner')).toBeNull()

    op.resolve()
    await settle()
    expect(row(tab)!.hasAttribute('aria-busy')).toBe(false)
    expect(button(tab, 'Update').querySelector('.fa-spinner')).toBeNull()
  })
})


describe('PluginManagerSettingTab search filter across redraws', () => {

  it('keeps the typed filter after a failed Update', async () => {
    addBeta()
    plugins.updatePlugin.mockImplementationOnce((id: string) => {
      delete plugins.manifests[id]
      return Promise.reject(new Error('EBUSY'))
    })
    const tab = createTab()

    typeSearch(tab, 'acme')
    expect(row(tab, 'beta')).toBeNull()

    press(button(tab, 'Update'))
    await settle()

    // The redraw runs without an explicit query, so the filter still applies.
    expect(search(tab).value).toBe('acme')
    expect(row(tab, 'beta')).toBeNull()
  })

  it('keeps the typed filter after a failed Uninstall', async () => {
    addBeta()
    plugins.uninstallPlugin.mockImplementationOnce(() => Promise.reject(new Error('EBUSY')))
    const tab = createTab()

    typeSearch(tab, 'beta')
    expect(row(tab)).toBeNull()

    press(button(tab, 'Uninstall', 'beta'))
    await settle()

    expect(search(tab).value).toBe('beta')
    expect(row(tab)).toBeNull()
    expect(row(tab, 'beta')).not.toBeNull()
  })

  it('keeps the typed filter after a successful Update', async () => {
    addBeta()
    plugins.updatePlugin.mockResolvedValue(undefined)
    const tab = createTab()

    typeSearch(tab, 'acme')
    press(button(tab, 'Update'))
    await settle()

    expect(search(tab).value).toBe('acme')
    expect(row(tab, 'beta')).toBeNull()
  })

  it('shows every plugin again once the search box is cleared', async () => {
    addBeta()
    const tab = createTab()

    typeSearch(tab, 'acme')
    expect(row(tab, 'beta')).toBeNull()

    typeSearch(tab, '')
    expect(row(tab)).not.toBeNull()
    expect(row(tab, 'beta')).not.toBeNull()
  })
})


describe('PluginManagerSettingTab accessible status', () => {

  it('announces an Update when it starts and when it finishes', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    expect(status(tab).getAttribute('role')).toBe('status')
    expect(status(tab).getAttribute('aria-live')).toBe('polite')

    press(button(tab, 'Update'))
    expect(status(tab).textContent).toBe('Updating Acme…')

    op.resolve()
    await settle()
    expect(status(tab).textContent).toBe('Acme updated.')
  })

  it('announces an Uninstall when it starts and when it finishes', async () => {
    const op = deferred()
    plugins.uninstallPlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    expect(status(tab).textContent).toBe('Uninstalling Acme…')

    op.resolve()
    await settle()
    expect(status(tab).textContent).toBe('Acme uninstalled.')
  })

  it('announces a failed Uninstall instead of leaving the progress text', async () => {
    plugins.uninstallPlugin.mockImplementationOnce(() => Promise.reject(new Error('EBUSY')))
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    await settle()

    // PluginManager reports the error itself; the live region moves off the
    // in-progress text and does not claim success.
    expect(status(tab).textContent).toBe('Failed to uninstall Acme.')
  })

  it('announces a failed Update, then the retry when it starts', async () => {
    plugins.updatePlugin.mockImplementationOnce(() => Promise.reject(new Error('EBUSY')))
    const tab = createTab()

    press(button(tab, 'Update'))
    await settle()
    expect(status(tab).textContent).toBe('Failed to update Acme.')

    plugins.updatePlugin.mockReturnValueOnce(deferred().promise)
    press(button(tab, 'Update'))
    expect(status(tab).textContent).toBe('Updating Acme…')
  })

  it('keeps one live region across redraws', async () => {
    plugins.updatePlugin.mockReturnValue(deferred().promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    tab.onshow()

    expect(tab.containerEl.querySelectorAll('.typ-plugin-status')).toHaveLength(1)
  })
})


describe('PluginManagerSettingTab marketplace load redraw', () => {

  it('redraws the rows once the plugin list arrives', async () => {
    // The list is not loaded when the tab first draws, so a plugin installed by
    // that load only appears after the deferred redraw.
    let resolveLoad!: () => void
    plugins.marketplace.loadCommunityPlugins = vi.fn(
      () => new Promise<void>(resolve => { resolveLoad = resolve })
    )
    const tab = createTab()

    expect(row(tab, 'beta')).toBeNull()

    plugins.manifests.beta = { id: 'beta', name: 'Beta', description: 'Beta plugin', version: '1.0.0', author: 'Beta', position: 'global' }
    resolveLoad()
    await settle()

    expect(row(tab, 'beta')).not.toBeNull()
  })

  it('keeps the typed filter when the redraw lands after a search', async () => {
    addBeta()
    loadMarketplace()
    const tab = createTab()

    typeSearch(tab, 'acme')
    await settle()

    expect(search(tab).value).toBe('acme')
    expect(row(tab, 'beta')).toBeNull()
  })

  it('draws every plugin once the load lands with no filter typed', async () => {
    // The common path: the tab opens, the list loads, and nothing was filtered.
    let resolveLoad!: () => void
    plugins.marketplace.loadCommunityPlugins = vi.fn(
      () => new Promise<void>(resolve => { resolveLoad = resolve })
    )
    const tab = createTab()

    expect(row(tab, 'beta')).toBeNull()

    plugins.manifests.beta = { id: 'beta', name: 'Beta', description: 'Beta plugin', version: '1.0.0', author: 'Beta', position: 'global' }
    resolveLoad()
    await settle()

    expect(row(tab)).not.toBeNull()
    expect(row(tab, 'beta')).not.toBeNull()
  })

  it('survives a plugin list that fails to load', async () => {
    plugins.marketplace.loadCommunityPlugins = vi.fn(async () => { throw new Error('offline') })
    const tab = createTab()

    await settle()

    // The rows drawn before the load stay; only the redraw is skipped.
    expect(row(tab)).not.toBeNull()
  })
})


describe('PluginManagerSettingTab successful Update', () => {

  it('clears the update badge so Update is offered again only when a newer version appears', async () => {
    const info = plugins.marketplace.getPlugin('acme')
    plugins.updatePlugin.mockImplementation(async (): Promise<void> => {
      plugins.manifests.acme.version = '1.1.0'
      return undefined
    })
    const tab = createTab()

    expect(button(tab, 'Update').style.display).not.toBe('none')

    press(button(tab, 'Update'))
    await settle()

    // The row is redrawn from the new manifest, and `newestVersion` was cleared,
    // so there is nothing left to update to.
    expect(info.newestVersion).toBeUndefined()
    expect(row(tab)!.querySelector<HTMLButtonElement>('button[title="Update"]')!.style.display).toBe('none')
  })

  it('unlocks the row and keeps it drawn after a successful Update', async () => {
    const op = deferred()
    plugins.updatePlugin.mockReturnValue(op.promise)
    const tab = createTab()

    press(button(tab, 'Update'))
    expect(button(tab, 'Update').disabled).toBe(true)

    op.resolve()
    await settle()

    expect(row(tab)).not.toBeNull()
    expect(button(tab, 'Update').disabled).toBe(false)
    expect(checkbox(tab).disabled).toBe(false)
  })

  it('counts the updated plugin out of the tab pill', async () => {
    plugins.updatePlugin.mockImplementation(async (): Promise<void> => {
      plugins.manifests.acme.version = '1.1.0'
      return undefined
    })
    const tab = createTab()

    expect(setTabPill).toHaveBeenLastCalledWith(tab, 1)

    press(button(tab, 'Update'))
    await settle()

    expect(setTabPill).toHaveBeenLastCalledWith(tab, undefined)
  })

  it('offers no Update button for a plugin outside the marketplace', async () => {
    plugins.marketplace.getPlugin = (): undefined => undefined
    const tab = createTab()

    expect(row(tab)).not.toBeNull()
    expect(button(tab, 'Update').style.display).toBe('none')
  })
})


describe('PluginManagerSettingTab open plugin folder', () => {

  it('opens the plugin folder from its row', async () => {
    const tab = createTab()

    press(button(tab, 'Open plugin folder'))

    expect(plugins.openPluginFolder).toHaveBeenCalledWith('acme')
  })

  it('offers no folder button when the plugin folder is unknown', async () => {
    plugins.manifests.acme.dir = undefined
    const tab = createTab()

    expect(row(tab)!.querySelector('button[title="Open plugin folder"]')).toBeNull()
  })

  it('disables the folder button while an Update or Uninstall runs', async () => {
    const op = deferred()
    plugins.uninstallPlugin.mockReturnValue(op.promise)
    plugins.manifests.beta = { id: 'beta', name: 'Beta', description: 'Beta plugin', version: '1.0.0', author: 'Beta', position: 'global', dir: '/plugins/beta' }
    const tab = createTab()

    press(button(tab, 'Uninstall', 'beta'))

    expect(button(tab, 'Open plugin folder', 'beta').disabled).toBe(true)
    expect(button(tab, 'Open plugin folder').disabled).toBe(false)
  })
})
