import type { App, AppSettings, EnvironmentVariables } from "src/app"
import type { CommandManager } from "src/command/command-manager"
import type { ExportManager } from "src/export-manager"
import type { HotkeyManager } from "src/hotkey-manager"
import type { ConfigRepository } from "src/io/config-repository"
import type { ILogger } from "src/io/logger/logger"
import { wrapWithLoggingProxy } from "src/io/logger/service-logger"
import type { Vault } from "src/io/vault"
import type { I18n } from "src/locales/i18n"
import type * as Locale from 'src/locales/lang.en.json'
import type { MetadataManager } from "src/metadata"
import type { GithubAPI } from "src/net/github"
import type { PluginManager } from "src/plugin/plugin-manager"
import type { PluginMarketplace } from "src/plugin/plugin-marketplace"
import type { InternalPluginManager } from "src/plugin-internal/internal-plugin-manager"
import type { Settings } from "src/settings/settings"
import type { Notice } from "src/ui/components/notice"
import type { InputBox, QuickPick } from "src/ui/components/quick-open"
import type { MarkdownEditor } from "src/ui/editor/markdown-editor"
import type { MarkdownRenderer } from "src/ui/editor/markdown-renderer"
import type { WorkspaceFloating } from "src/ui/layout/floating"
import type { SidedockTabs } from "src/ui/layout/sidedock/tabs"
import type { Direction, WorkspaceSplit } from "src/ui/layout/split"
import type { WorkspaceTabs } from "src/ui/layout/tabs"
import type { WorkspaceRoot } from "src/ui/layout/workspace-root"
import type { WorkspaceRibbon } from "src/ui/ribbon/workspace-ribbon"
import type { SettingsModal } from "src/ui/settings/settings-modal"
import type { FileExplorer } from "src/ui/sidebar/file-explorer"
import type { Sidebar } from "src/ui/sidebar/sidebar"
import type { ViewManager } from "src/ui/view-manager"
import type { Workspace } from "src/ui/workspace"
import { assert } from "src/utils"
import { isDebug } from "./constants"


type ServiceMap = {
  'app'(): App
  'command-manager'(): CommandManager
  'config-repository'(): ConfigRepository
  'env'(): EnvironmentVariables
  'exporter'(): ExportManager
  'github'(): GithubAPI
  'hotkey-manager'(): HotkeyManager
  'i18n'(): I18n<typeof Locale>
  'logger'(scope?: string): ILogger
  'metadata-manager'(): MetadataManager
  'internal-plugin-manager'(): InternalPluginManager
  'plugin-manager'(): PluginManager
  'plugin-marketplace'(): PluginMarketplace
  'settings'(): Settings<AppSettings>
  'vault'(): Vault

  'view-manager'(): ViewManager
  'workspace'(): Workspace
  'settings-modal'(): SettingsModal
  'markdown-editor'(): MarkdownEditor
  'markdown-renderer'(): MarkdownRenderer
  'ribbon'(): WorkspaceRibbon
  'file-explorer'(): FileExplorer
  'sidebar'(): Sidebar
  'input-box'(): InputBox
  'quick-pick'(): QuickPick
  'notice'(message: string, delay?: number): Notice

  'workspace-root'(): WorkspaceRoot
  'workspace-floating'(): WorkspaceFloating
  'workspace-split'(direction: Direction): WorkspaceSplit
  'workspace-tabs'(): WorkspaceTabs
  'sidedock-tabs'(): SidedockTabs
}

const services: Partial<ServiceMap> = {}
const loadedServices: Record<string, boolean> = {}
const stacks: string[] = []
const fixedServicesLoadingOrder: (keyof ServiceMap)[] = [
  'app', 'config-repository', 'settings', 'i18n', 'workspace'
]

export function registerService<K extends keyof ServiceMap>
  (id: K, factory: (args: Parameters<ServiceMap[K]>) => ReturnType<ServiceMap[K]>) {
  services[id] = factory as any
}

export function useService<K extends keyof ServiceMap>(id: K, args?: Parameters<ServiceMap[K]>): ReturnType<ServiceMap[K]> {
  if (process.env.IS_DEV) {

    assert(services[id], `[Service] "${id}" is not registered.`)
    const hasCircularDependency = stacks.includes(id)
    assert(!hasCircularDependency, `[Service] Circular dependency detected: ${[...stacks, id].join(' → ')}`)
    if (fixedServicesLoadingOrder.includes(id)) {
      const index = fixedServicesLoadingOrder.indexOf(id)
      const isLoadedInOrder = index === 0
      assert(isLoadedInOrder, `[Service] "${id}" should be loaded before: ${fixedServicesLoadingOrder.slice(0, index).join(' → ')}`)
      fixedServicesLoadingOrder.shift()
    }
  }

  stacks.push(id)

  if (isDebug() && !loadedServices[id]) {
    loadedServices[id] = true
    console.log(`[Service] Loading "${stacks.join(' → ')}"...`)
  }

  let service: any = (<any>services[id])(args)
  if (process.env.IS_DEV && id !== 'logger') {
    service = wrapWithLoggingProxy(service, id, useService('logger', [id]), {
      args: true,
      entry: true,
      exit: true,
      errors: true,
      perf: false,
    })
  }

  stacks.pop()

  return service
}
