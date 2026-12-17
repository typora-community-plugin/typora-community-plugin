import './setting-tab.scss'
import type { App } from "src/app"
import type { Plugin } from "src/plugin/plugin"
import { View } from "src/ui/common/view"
import { html } from "src/utils"
import { SettingContainer, type SettingItem } from "./setting-item"


export abstract class SettingTab extends View {

  private _loaded = false

  abstract get name(): string

  /**
   * Optional pill/badge text displayed next to the tab name in the settings sidebar.
   * Use `SettingsModal.setTabPill()` to modify it later.
   */
  pill?: string | number

  constructor() {
    super()
    this.containerEl = html`<div class="typ-setting-tab"></div>`
  }

  addSettingTitle(text: string) {
    this.addSetting(setting => setting.addTitle(text))
  }

  addSetting(build: (setting: SettingItem) => void) {
    new SettingContainer(this.containerEl).addSetting(build)
  }

  /**
   * @deprecated compatible with old api (<=2.2.22)
   */
  load() {
    if (this._loaded) return
    // @ts-expect-error
    this.onload?.()
    this._loaded = true
  }

  /**
   * @deprecated compatible with old api (<=2.2.22)
   */
  unload() {
    if (!this._loaded) return
    this._loaded = false
    // @ts-expect-error
    this.onunload?.()
  }

  show() { this.onshow() }

  onshow() { }

  hide() { this.onhide() }

  onhide() { }
}

export abstract class PluginSettingTab extends SettingTab {

  // biome-ignore lint/correctness/noUnusedPrivateClassMembers: `app` is part of the plugin setting-tab API consumed by subclasses outside this repo
  constructor(private app: App, private plugin: Plugin) {
    super()
  }

  get name() {
    return this.plugin.manifest.name
  }
}
