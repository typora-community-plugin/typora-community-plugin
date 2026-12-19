import './plugin-test.scss'
import { useService } from "src/common/service"
import { InternalPlugin, type InternalPluginManifest } from "src/plugin-internal/internal-plugin"
import { EditaleTableTestTab } from "src/ui/components/editable-table-test"
import { setupTestCodeblock } from "src/ui/editor/codeblock/codeblock-test"
import { type DecoratedTextMatch, DecoratedTextPostprocessor } from "src/ui/editor/postprocessor/decorated-text-postprocessor"
import { BarSlashSuggest, FooSlashSuggest } from "src/ui/editor/suggestion/suggest-test"
import { setupTestFloatingView } from "src/ui/layout/floating/index-test"
import { setupTestSidedockView } from "src/ui/layout/sidedock/index-test"
import { BUILT_IN } from "src/ui/ribbon/workspace-ribbon"
import { SettingItemTestTab } from "src/ui/settings/setting-item-test"
import { SettingsModal } from "src/ui/settings/settings-modal"
import { TEST_SELECTION_STATS, TEST_STATS } from "src/ui/statusbar/statistics-test"
import { setupTestStatusBar } from "src/ui/statusbar/status-bar-test"
import { html } from "src/utils"
import { JSBridge } from "typora"
import { PLUGIN_TEST_ID } from "./plugin-test-manifest"


export { PLUGIN_TEST_ID }

export class TestPlugin extends InternalPlugin {

  declare manifest: InternalPluginManifest

  constructor() {
    super(PLUGIN_TEST_ID)

    this.manifest = {
      id: PLUGIN_TEST_ID,
      name: 'Test',
      description: 'Test `@typora-community-plugin/core` features in development.',
    }
  }

  onload(app = useService('app')) {

    // Test Ribbon Button
    const ribbon = useService('ribbon')
    this.register(
      ribbon.addButton({
        [BUILT_IN]: true,
        group: 'bottom',
        id: 'core.devtools',
        title: 'Devtools',
        icon: html`<div><i class="fa fa-wrench"></i></div>`,
        onclick() {
          JSBridge.invoke("window.toggleDevTools")
        }
      }))

    // Test SettingTab
    const modal = app.workspace.getViewByType(SettingsModal)!
    modal.once('load', () => {
      this.register(modal.addGroupedTab(2, new SettingItemTestTab()))
      this.register(modal.addGroupedTab(2, new EditaleTableTestTab()))
    })

    // Test Statistic
    this.register(
      app.features.statistics.registerStatistic(TEST_STATS))
    this.register(
      app.features.statistics.registerSelectionStatistic(TEST_SELECTION_STATS))

    // Test Suggest
    this.register(
      app.features.markdownEditor.suggestion.register(new FooSlashSuggest()))
    this.register(
      app.features.markdownEditor.suggestion.register(new BarSlashSuggest()))

    // Test Codeblock
    this.register(setupTestCodeblock())

    // Test Right SidedockView
    this.register(setupTestSidedockView())

    // Test FloatingView
    this.register(setupTestFloatingView())

    // Test StatusBar items
    this.register(setupTestStatusBar(this))

    // Test File Explorer Context Menu
    this.register(
      app.workspace.on('file-menu', ({ menu }) => {
        menu.addItem(item =>
          item
            .setKey('test.file.menu')
            .setTitle('Test File Menu')
            .onClick(() => useService('notice', ['Run Test File Menu Success!']).show()))
      }))
    this.register(
      app.workspace.on('file-menu', ({ menu }) => {
        menu.addItem(item =>
          item
            .setKey('test.file.menu.icon')
            .setIcon('info-circle')
            .setTitle('Test File Menu with Icon')
            .onClick(() => useService('notice', ['Run Test File Menu Success!']).show()))
      }))


    // Test Editor Context Menu
    this.register(
      app.workspace.on('editor-menu', ({ menu }) => {
        menu.addItem(item =>
          item
            .setTitle('Test ContextMenu')
            .onClick(() => useService('notice', ['Run Test ContextMenu Success!']).show()))
      }))

    // Test Wikilink Highlight Postprocessor
    const tagMatches: DecoratedTextMatch[] = [
      {
        regexp: /(^|\s)(#[^\u2000-\u206F\u2E00-\u2E7F'!"#$%&()*+,.:;<=>?@^`{|}~[\]\\\s]+)/g,
        classname: 'typ-tag__test',
        onClick: (_event, element) => {
          useService('notice', [element.textContent ?? ''])
        },
      },
    ]
    this.register(
      app.features.markdownEditor.postProcessor.register(
        DecoratedTextPostprocessor.from({
          matches: tagMatches,
        })))
  }

  onunload() {
  }
}
