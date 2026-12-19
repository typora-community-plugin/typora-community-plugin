import 'src/setup-test-env'
import en from 'src/locales/lang.en.json'
import { afterEach, describe, expect, it, vi } from 'vitest'


const platform = vi.hoisted(() => ({ value: 'win32' }))

vi.mock('src/common/constants', async importOriginal => ({
  ...await importOriginal<typeof import('src/common/constants')>(),
  platform: () => platform.value,
}))

const { AppearanceSettingTab, DEFAULT_APPEARANCE_SETTINGS } = await import('src/ui/settings/tabs/appearance-setting-tab')


afterEach(() => {
  platform.value = 'win32'
  document.body.innerHTML = ''
})

describe('AppearanceSettingTab file explorer more button setting', () => {

  it('defaults to enabled on macOS and disabled on other platforms', async () => {
    expect(DEFAULT_APPEARANCE_SETTINGS.showFileExplorerMoreButton).toBe(false)

    vi.resetModules()
    platform.value = 'darwin'
    vi.doMock('src/common/constants', async importOriginal => ({
      ...await importOriginal<typeof import('src/common/constants')>(),
      platform: () => 'darwin',
    }))
    const { DEFAULT_APPEARANCE_SETTINGS: darwinDefaults } = await import('src/ui/settings/tabs/appearance-setting-tab')
    expect(darwinDefaults.showFileExplorerMoreButton).toBe(true)
  })

  it('renders the status bar checkbox only on macOS', () => {
    const settings = {
      get: vi.fn((key: string) => key === 'showStatusBar'),
      set: vi.fn(),
    }
    const i18n = { t: { settingTabs: { appearance: en.settingTabs.appearance } } } as any

    platform.value = 'darwin'
    const macTab = new AppearanceSettingTab({ on: vi.fn() } as any, settings as any, i18n)
    document.body.append(macTab.containerEl)

    const macRow = Array.from(macTab.containerEl.querySelectorAll<HTMLElement>('.typ-setting-item'))
      .find(el => el.querySelector('.typ-setting-name')?.textContent?.includes(en.settingTabs.appearance.showStatusBar))!
    expect(macRow).toBeDefined()
    const checkbox = macRow.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    expect(settings.get).toHaveBeenCalledWith('showStatusBar')
    expect(checkbox.checked).toBe(true)
    checkbox.click()
    expect(settings.set).toHaveBeenCalledWith('showStatusBar', false)

    document.body.innerHTML = ''
    platform.value = 'win32'
    const winTab = new AppearanceSettingTab({ on: vi.fn() } as any, settings as any, i18n)
    document.body.append(winTab.containerEl)
    const winRow = Array.from(winTab.containerEl.querySelectorAll<HTMLElement>('.typ-setting-item'))
      .find(el => el.querySelector('.typ-setting-name')?.textContent?.includes(en.settingTabs.appearance.showStatusBar))
    expect(winRow).toBeUndefined()
  })

  it('renders a checkbox bound to showFileExplorerMoreButton in the file explorer section', () => {
    const settings = {
      get: vi.fn(() => false),
      set: vi.fn(),
    }
    const tab = new AppearanceSettingTab(
      { on: vi.fn() } as any,
      settings as any,
      { t: { settingTabs: { appearance: en.settingTabs.appearance } } } as any,
    )
    document.body.append(tab.containerEl)

    const row = Array.from(tab.containerEl.querySelectorAll<HTMLElement>('.typ-setting-item'))
      .find(el => el.querySelector('.typ-setting-name')?.textContent?.includes(en.settingTabs.appearance.showFileExplorerMoreButton))!
    const checkbox = row.querySelector<HTMLInputElement>('input[type="checkbox"]')!

    expect(settings.get).toHaveBeenCalledWith('showFileExplorerMoreButton')
    expect(checkbox.checked).toBe(false)
    checkbox.click()
    expect(settings.set).toHaveBeenCalledWith('showFileExplorerMoreButton', true)
  })
})
