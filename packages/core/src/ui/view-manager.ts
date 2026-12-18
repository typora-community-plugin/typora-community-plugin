import { useService } from "src/common/service"
import { wrapWithLoggingProxy } from "src/io/logger/service-logger"
import path from "src/path"
import { assert } from "src/utils"
import type { DisposeFunc } from "src/utils/types"
import type { WorkspaceLeaf } from "./layout/workspace-leaf"
import type { WorkspaceView } from "./layout/workspace-view"


export interface ViewState {
  /** Reistered type in `app.viewManager` */
  type: string
  state?: Record<string, any>
}

type ViewFactory = (leaf: WorkspaceLeaf, state?: ViewState) => WorkspaceView

export class ViewManager {

  private viewByType: Record<string, ViewFactory> = {}
  private typeByExtension: Record<string, string> = {}

  registerViewWithExtensions(extensions: string[], type: string, viewFactory: ViewFactory): DisposeFunc {
    this.registerExtensions(extensions, type)
    this.registerView(type, viewFactory)
    return () => {
      this.unregisterExtensions(extensions)
      this.unregisterView(type)
    }
  }

  registerExtensions(extensions: string[], type: string): DisposeFunc {
    extensions.forEach(ext => {
      this.registerExtension(ext, type)
    })
    return () => this.unregisterExtensions(extensions)
  }

  registerExtension(extension: string, type: string): DisposeFunc {
    assert(!this.typeByExtension[extension], `[ViewManager] This extension "${extension}" is already registered with a view type.`)

    this.typeByExtension[extension] = type
    return () => this.unregisterExtension(extension)
  }

  unregisterExtensions(extensions: string[]) {
    extensions.forEach(ext => {
      this.unregisterExtension(ext)
    })
  }

  unregisterExtension(extension: string) {
    delete this.typeByExtension[extension]
  }

  isExtensionRegistered(extension: string) {
    return !!this.getTypeByExtension(extension)
  }

  registerView(type: string, viewFactory: ViewFactory): DisposeFunc {
    assert(!this.viewByType[type], `[ViewManager] This view type "${type}" is already registered with a view factory function.`)

    if (process.env.IS_DEV) {
      this.viewByType[type] = (leaf: WorkspaceLeaf, state?: ViewState) => {
        const view = viewFactory(leaf, state)
        return wrapWithLoggingProxy(view, type, useService('logger', [type]), {
          args: true,
          entry: true,
          exit: true,
          errors: true,
          perf: false,
        })
      }
    } else {
      this.viewByType[type] = viewFactory
    }
    return () => this.unregisterView(type)
  }

  unregisterView(type: string) {
    delete this.viewByType[type]
  }

  getTypeByPath(filePath: string): string | undefined {
    const base = path.basename(filePath)
    const extParts: string[] = base.split('.')
    for (let i = 1; i < extParts.length; i++) {
      const ext = extParts.slice(i).join('.')
      const type = this.getTypeByExtension(ext)
      if (type) return type
    }
    return undefined
  }

  getTypeByExtension(extension: string): string {
    return this.typeByExtension[extension]
  }

  getViewCreatorByType(type: string): ViewFactory {
    return this.viewByType[type]
  }
}
