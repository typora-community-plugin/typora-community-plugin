import 'src/setup-test-env'
import { PluginManagerSettingTab } from 'src/ui/settings/tabs/plugin-manager-setting-tab'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'


const t = {
  name: 'Installed Plugins',
  searchPlugin: 'Search plugins',
  titleInstalled: 'Installed: {0}',
  update: 'Update',
  uninstall: 'Uninstall',
}

/** A promise the test settles by hand, to hold an operation in flight. */
function deferred() {
  let resolve!: () => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

let plugins: any

beforeEach(() => {
  vi.useFakeTimers()
  const info = { id: 'acme', description: 'Acme plugin', newestVersion: '1.1.0' }
  plugins = {
    manifests: {
      acme: { id: 'acme', name: 'Acme', description: 'Acme plugin', version: '1.0.0', author: 'Acme', position: 'global' },
    },
    enabledPlugins: { acme: true },
    marketplace: {
      on: vi.fn(),
      getPlugin: (id: string) => id === 'acme' ? info : undefined,
      loadCommunityPlugins: () => new Promise<void>(() => { }),
    },
    updatePlugin: vi.fn(),
    uninstallPlugin: vi.fn(),
    enablePlugin: vi.fn(),
    disablePlugin: vi.fn(),
  }
})

afterEach(() => vi.useRealTimers())

function createTab() {
  const tab = new PluginManagerSettingTab(
    { on: vi.fn() } as any,
    { t: { settingTabs: { plugins: t } } } as any,
    plugins,
    { setTabPill: vi.fn() } as any,
  )
  document.body.append(tab.containerEl)
  // The constructor schedules a first render after a second; let it run, then
  // show the tab, so no later timer redraws the list under a test.
  vi.advanceTimersByTime(1e3)
  tab.onshow()
  return tab
}

function button(tab: PluginManagerSettingTab, title: string) {
  return tab.containerEl.querySelector<HTMLButtonElement>(`.typ-plugin-item[data-id="acme"] button[title="${title}"]`)!
}

/** Dispatch a click directly, as a disabled button would not stop a scripted click. */
function press(el: HTMLButtonElement) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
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

  it('enables the buttons again after a failed operation, so it can be retried', async () => {
    const op = deferred()
    plugins.uninstallPlugin.mockReturnValueOnce(op.promise)
    const unhandled = vi.fn()
    process.on('unhandledRejection', unhandled)
    const tab = createTab()

    press(button(tab, 'Uninstall'))
    op.reject(new Error('disk busy'))
    await settle()

    expect(button(tab, 'Uninstall').disabled).toBe(false)
    expect(button(tab, 'Update').disabled).toBe(false)

    plugins.uninstallPlugin.mockReturnValueOnce(Promise.resolve())
    press(button(tab, 'Uninstall'))

    expect(plugins.uninstallPlugin).toHaveBeenCalledTimes(2)
    process.off('unhandledRejection', unhandled)
  })
})
