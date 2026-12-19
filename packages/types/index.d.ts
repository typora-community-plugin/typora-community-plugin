/// <reference types="jquery" />
import type * as OriginalCodeMirror from "codemirror"

export declare var _options: {
  /** access in Windows & Linux */
  appLocale: string
  /** access in macOS */
  locale: string

  appVersion: string
  initFilePath: string
  mountFolder: string
  tempPath: string
  userDataPath: string
  userPath: string
}


/**
 * Can only be accessed in macOS.
 */
export declare var bridge: {

  callHandler(cmd: "controller.openFolder", path: string): void
  callHandler(cmd: "controller.openInTypora", path: string): void
  callHandler(cmd: "controller.runCommand", opts: { args: string, cwd: string }, cb: ((results: [boolean, string, string, string]) => void)): void
  callHandler(cmd: "controller.showErrorDialog", msg: string): void
  //
  callHandler(cmd: "document.enterOversize"): void
  callHandler(cmd: "document.getContent", cb: (content: string) => void): void
  callHandler(cmd: "document.getDataFromFile"): void
  //
  callHandler(cmd: "library.fetchAllDocs", folder: string): void
  callHandler(cmd: "library.getRecentFolders", cb: (param0: any) => void): void
  callHandler(cmd: "library.listDocsUnder", folder: string, cb: (file: TFile) => void): void
  callHandler(cmd: "library.moveFile", opts: { source: string, dest: string, shouldOpen: boolean }): void
  callHandler(cmd: "library.newFile", filepath: string, cb: (param0: any) => void): void
  callHandler(cmd: "library.newFileUnder", folder: string): void
  callHandler(cmd: "library.newFolder", path: string, cb: (success: boolean) => void): void
  callHandler(cmd: "library.renameFile", opts: { old: string, new: string }, cb: (param0: any) => void): void
  callHandler(cmd: "library.search", opts: { text: string, caseSensitive: boolean, wholeWord: boolean, args: string[] }, cb: (param0: any) => void): void
  callHandler(cmd: "library.showProperty", filepath: string): void
  callHandler(cmd: "library.trashItem", filepath: string, cb: (param0: any) => void): void
  callHandler(cmd: "library.updateListItem", opts: { path: string, mark: boolean }): void
  callHandler(cmd: "library.updateListItemIfIsOpen", path: string): void
  //
  callHandler(cmd: "path.isDirectory", path: string, cb: (value: boolean) => void): void
  callHandler(cmd: "path.moveTo", opts: { source: string, folder: string }, cb: (param0: any) => void): void
  callHandler(cmd: "path.openFolderInFinder", path: string): void
  callHandler(cmd: "path.openFile", opts: { url: string, relateToFolder: boolean }, cb: (success: boolean) => void): void
  callHandler(cmd: "path.openURL", url: string): void
  callHandler(cmd: "path.removeFiles", files: string[], cb?: (param0: any) => void): void
  //
  callHandler(cmd: "quickOpen.cacheRecentFiles"): void
  callHandler(cmd: "quickOpen.initFileCache"): void
  callHandler(cmd: "quickOpen.query", query: string): void
  callHandler(cmd: "quickOpen.reindexFolderIfNeeded"): void
  callHandler(cmd: "quickOpen.setSearchState"): void
  callHandler(cmd: "quickOpen.setRecentFiles"): void
  callHandler(cmd: "quickOpen.setRecentFolders"): void
  callHandler(cmd: "quickOpen.stopQuery"): void
  callHandler(cmd: "quickOpen.updateCacheByRename"): void
  callHandler(cmd: "quickOpen.updateCache"): void
  callHandler(cmd: "quickOpen.updateResult"): void
  //
  callHandler(cmd: "touchBar.setFencesOnSetLang", value: boolean): void
  //
  callHandler(cmd: "window.focus"): void
  callHandler(cmd: "window.pasteAsPlainText"): void
  callHandler(cmd: "window.previewFile", path: string): void
  callHandler(cmd: "window.setTitlebarTextMarginLeft", margin: number | null): void
  //
  callHandler(cmd: string, data?: any, cb?: (param0: any) => void): void

  callSync(method: "clipboard.readText"): string
  callSync(method: "contextMenu.setItems", param1: any): any
  callSync(method: "document.isDocumentEdited"): boolean
  callSync(method: "images.convertFakeUrl", url: string): string
  callSync(method: "path.readText", filepath: string): string
  /**
   * Read a file as limited JSON, added in Typora 1.14.15.
   *
   * Returns a JSON string shaped like `{ content }`, `{ tooLarge: true }`,
   * `{ binary: true }` or `{ error }`.
   */
  callSync(method: "path.readTextLimited", filepath: string): string
  //
  callSync(method: string, data?: any, cb?: (param0: any) => void): any
}

/**
 * Can only be accessed in Windows & Linux
 */
export declare var ClientCommand: TClientCommand

interface TClientCommand {
  copyAsMarkdown(): void
  cut(): void
  setTheme(cssFilename: string): void

  /**
   * Toggle Chrome Devtools.
   */
  toggleDevTools(): void

  togglePreferencePanel(): void
  showPreferencePanel(): void

  toggleOutline(): void
  toggleFileList(): void
  toggleFileTree(): void

  pinWindow(): void
  unpinWindow(): void
}


/**
 * Typora's CodeMirror. Can be used to read code outside the editing area `div#write`, but cannot edit.
 */
export declare function CodeMirror(containerElement: HTMLElement, options: any, parentEditor: any, cid: string): OriginalCodeMirror.Editor

export declare namespace CodeMirror {
  /** Register a syntax highlighting mode. */
  function defineMode(id: string, modefactory: OriginalCodeMirror.ModeFactory<any>): void
  /** Mapping mode name to mode factory. */
  var modes: OriginalCodeMirror.ModeMap

  type Editor = OriginalCodeMirror.Editor
  type StringStream = OriginalCodeMirror.StringStream
  type Mode<T = any> = OriginalCodeMirror.Mode<T>
  type ModeFactory<T = any> = OriginalCodeMirror.ModeFactory<T>
  type ModeMap = OriginalCodeMirror.ModeMap
}

export type CodeMirrorStringStream = OriginalCodeMirror.StringStream
export type CodeMirrorMode<T = any> = OriginalCodeMirror.Mode<T>
export type CodeMirrorModeFactory<T = any> = OriginalCodeMirror.ModeFactory<T>


export declare var debugMode: boolean


export declare var File: File

interface File {

  bundle: Bundle

  changeCounter: ChangeCounter
  ChangeType: typeof ChangeType

  editor: Editor

  /**
   * @deprecated in Typora v1.4.x, use {@link Bundle.filePath} instead.
   */
  filePath: string

  getContent(): string

  /**
   * Get openned folder path.
   */
  getMountFolder(): string
  /**
   * Openned folder path.
   */
  mountFolder_: string

  isWin: boolean
  isLinux: boolean
  isMac: boolean
  isNode: boolean
  isSafari: boolean

  /**
   * Can only be accessed in Windows & Linux
   */
  megaMenu: MegaMenu

  /**
   * @since Typora v0.9.x
   * @deprecated in Typora v1.2.x, use {@link File.loadFile} instead.
   */
  loadInitData(): void

  /**
   * @since Typora v1.1.x
   */
  loadFile(filePath: string, isSwitchDoc: boolean, file: [string, string, { currentFilePath: string, currentFolderPath: string, isLocked: boolean, oversize: boolean }]): void

  /**
   * Only run in Windows & Linux
   * @since Typora v0.9.x
   */
  onFileOpened(): void

  option: Options

  sync(e: boolean, t: any, n: boolean, i: boolean): string

  readContentFrom(): [unknown, string]

  reloadContent(markdown: string, t?: boolean, n?: boolean, i?: boolean, r?: boolean, o?: boolean): void

  saveUseNode(param0?: boolean, param1?: boolean): Promise<any>

  setContent(e: string, t: boolean): void
  setMountFolder(path: string): void

  SupportedFiles: string[]

  useCRLF: boolean

  validateContentForSave(): boolean
}

interface Bundle {
  /**
   * access in macOS
   */
  currentFolderPath: string

  fileEncode: string
  fileName: string

  /**
   * @since Typora v1.4.x
   */
  filePath: string

  hasMidified: boolean
  modifiedDate: Date
  savedContent: string
}

interface ChangeCounter {
  updateChangeCount(type: ChangeType): void
}

declare enum ChangeType {
  NodeSaveFailed = -1,
  NSChangeDone = 0,
  NSChangeUndone = 1,
  NSChangeCleared = 2,
  NSChangeReadOtherContents = 3,
  NSChangeAutoSaved = 4,
  NSChangeRedone = 5,
}


export declare var editor: Editor

interface Editor {
  /** @since Typora v0.9.x */
  autoComplete: AutoComplete
  /** @since Typora v0.9.x */
  brush: Brush
  /** @since Typora v0.9.x */
  contextMenu: ContextMenu
  /** @since Typora v0.9.x */
  diagrams: Diagram
  /** @since Typora v0.9.x */
  docMenu: DocMenu
  /** @since Typora v0.9.x */
  dropTargetDom: HTMLElement | null
  /** @since Typora v0.9.x */
  EditHelper: EditHelper
  /** @since Typora v0.9.x */
  emoji: Emoji
  /** @since Typora v0.9.x */
  export: Export
  /** @since Typora v0.9.x */
  fences: Fences
  /** @since Typora v1.14.x */
  filePreview: FilePreview
  /** @since Typora v0.9.x */
  focusCid: string | null
  /** @since Typora v0.9.x */
  htmlBlock: HTMLBlock
  /** @since Typora v0.9.x */
  imgEdit: ImageEdit
  /**
   * Whether an IME composition is currently active.
   * @since Typora v0.9.x
   */
  isIME: boolean
  /** @since Typora v0.9.x */
  isMousePressed: boolean
  /** @since Typora v0.9.x */
  keypressMsg: string | null
  /** @since Typora v0.9.x */
  lastKey: number
  /** @since Typora v0.9.x */
  lastKeyTime: number
  /** @since Typora v0.9.x */
  lastKeydownEvent: Event | null
  /** @since Typora v0.9.x */
  lastCursor: CursorBookmark | null
  /** @since Typora v0.9.x */
  lastScrolling: number
  /** @since Typora v0.9.x */
  library: Library
  /** @since Typora v0.9.x */
  localSettingBridge: LocalSettingBridge
  /** @since Typora v0.9.x */
  MarkParser: MarkParser
  /** @since Typora v0.9.x */
  mathBlock: MathBlock
  /** @since Typora v0.9.x */
  mathInline: MathInline
  /** @since Typora v0.9.x */
  nodeMap: NodeMap
  /** @since Typora v0.9.x */
  quickOpenPanel: QuickOpenPanel
  /** @since Typora v0.9.x */
  searchPanel: SearchPanel
  /** @since Typora v0.9.x */
  selection: Selection
  /** @since Typora v0.9.x */
  sessionStr: string
  /** @since Typora v0.9.x */
  sourceView: SourceView
  /** @since Typora v0.9.x */
  spellChecker: SpellCheck
  /** @since Typora v0.9.x */
  strollingBySelect: boolean
  /** @since Typora v0.9.x */
  stylize: Stylize
  /** @since Typora v0.9.x */
  tableEdit: TableEdit
  /** @since Typora v1.13.x */
  toolbar: EditorToolbar
  /** @since Typora v0.9.x */
  undo: Undo
  /** @since Typora v1.1.x */
  useIMEKeyboard: boolean
  /** @since Typora v0.9.x */
  UserOp: TUserOp
  /** @since Typora v0.9.x */
  word: Word
  /** @since Typora v0.9.x */
  wordCount: WordCount
  /**
   * Editor writing area `div#write`
   * @since Typora v0.9.x
   */
  writingArea: HTMLElement

  /**
   * Called after the spell-checker pre-processes the editing area.
   * @since Typora v1.4.x
   */
  afterSpellChecking: () => void

  /**
   * Initialized by the brush and called on first brush run.
   * @since Typora v0.9.x
   */
  _brushInitCallback: (() => void) | null | undefined

  /**
   * Clipboard storage for custom paste handling.
   * @since Typora v0.9.x
   */
  _pasteboard: Record<string, any>

  /**
   * Timer IDs keyed by event name, used by `lazyFireEvent_`.
   * @since Typora v0.9.x
   */
  timerPool_: Record<string, number | null>

  /**
   * Source of the current busy mode, if any.
   * @since Typora v1.1.x
   */
  busyModeSource: "content" | "html" | null | undefined

  /**
   * Timer ID of delayed script execution in the editing area.
   * @since Typora v0.9.x
   */
  scriptTimer: number | null | undefined

  /**
   * Default paragraph line height (px), updated by selection metrics.
   * @since Typora v0.9.x
   */
  defaultTextHeight: number

  /**
   * Whether math elements need to remove the trailing symbol after rendering.
   * @since Typora v1.4.x
   */
  needRemoveMathAfterSym: boolean

  /**
   * Current inline/block styles at the cursor, used by the editor toolbar.
   * @since Typora v0.9.x
   */
  styleBookmark: StyleBookmark

  /** @since Typora v0.9.x */
  getNode(cid?: string | null, param1?: boolean, param2?: boolean): Node | null

  /** @since Typora v0.9.x */
  findElemById(cid?: string | null): JQuery<HTMLElement>

  /** @since Typora v0.9.x */
  findNodeByElem($el: JQuery): Node | null

  /** @since Typora v0.9.x */
  getJQueryElem(node?: globalThis.Node | null): JQuery<HTMLElement>

  /** @since Typora v0.9.x */
  getMarkElem(node?: globalThis.Node | JQuery | null): JQuery<HTMLElement>

  /**
   * Get current note's markdown string.
   * @since Typora v0.9.x
   */
  getMarkdown(): string

  /** @since Typora v0.11.x */
  warpContentWithOption(markdown: string): string

  /** @since Typora v0.9.x */
  reset(markdown: string): void

  /** @since Typora v0.9.x */
  store(nodeOrCid?: Node | string | null, recursive?: boolean): Node | undefined

  /**
   * Persist DOM changes under the given node back into the node map.
   * @since Typora v0.9.x
   */
  refreshUnder(element?: Element | null, param1?: boolean, param2?: boolean): Promise<any> | undefined

  /**
   * Refresh the editor rendering.
   * @since Typora v0.9.x
   */
  refresh(param0?: boolean, param1?: boolean, param2?: boolean): void

  /**
   * Refresh only the focused node.
   * @since Typora v0.9.x
   */
  quickRefresh(): void

  /** @since Typora v0.9.x */
  cleanTooltip(): void

  /**
   * Move the editing focus to a node.
   * @returns The focused node CID.
   * @since Typora v0.9.x
   */
  refocus(cid?: string | null, param1?: boolean, param2?: boolean, param3?: any, param4?: boolean): string | null | undefined

  /** @since Typora v0.9.x */
  focusAndRestorePos(): void

  /** @since Typora v0.9.x */
  isScrolling(): boolean

  /** @since Typora v0.9.x */
  forceClick(event: MouseEvent): void

  /** @since Typora v0.9.x */
  lazyFireEvent_(element: JQuery | HTMLElement | string, eventName: string, param2?: number): void

  /** @since Typora v0.9.x */
  simpleParse(node: Node, param1?: any): [Command, Node, string, Node[]] | null | undefined

  /** @since Typora v0.9.x */
  autoRemoveUnholdable(param0?: boolean): void

  /** @since Typora v1.4.x */
  beforeSpellChecking(): void

  /** @since Typora v0.11.x */
  freeLayout(): void

  /** @since Typora v1.4.x */
  tryEnterBusyModeWithDelay(delay?: number): void

  /** @since Typora v0.9.x */
  tryEnterBusyMode(content?: string | null, param1?: boolean, param2?: boolean): void

  /** @since Typora v0.9.x */
  runAllScript(): void

  /** @since Typora v0.9.x */
  registerBridge(): void

  /** @since Typora v0.9.x */
  setCurLinkElem($el: JQuery | undefined): void

  /** @since Typora v0.11.x */
  getCurrentLinkHref(): string | null

  /** @since Typora v0.11.x */
  openCurrentLink(): void

  /** @since Typora v0.11.x */
  copyCurrentLink(): void

  /** @since Typora v0.9.x */
  tryOpenLink($el: JQuery, param1?: boolean): boolean | undefined

  /**
   * @since Typora v0.9.x
   * @deprecated in Typora v1.2.x, use {@link Editor.tryOpenUrl} instead.
   */
  tryOpenUrl_(url: string, param1?: boolean): void
  /**
   * @param url relative file path or web url
   * @since Typora v1.2.x
   */
  tryOpenUrl(url: string, param1?: boolean): void

  /** @since Typora v0.9.x */
  onDropContent(content: any, range?: Rangy | null): false | undefined

  /** @since Typora v0.9.x */
  insertText(text: string): void

  /** @since Typora v0.9.x */
  finishRawBlockEdit(event?: Event): void

  /** @since Typora v0.9.x */
  restoreLastCursor(event?: Event, param1?: boolean): void

  /** @since Typora v0.9.x */
  toggleFocusMode(): void

  /** @since Typora v0.9.x */
  updateFocusMode(enabled: boolean, param1?: boolean, param2?: boolean): void

  /** @since Typora v0.9.x */
  setTypeWriterMode(enabled: boolean, param1?: boolean, param2?: boolean): void

  /** @since Typora v0.9.x */
  toggleTypeWriterMode(enabled?: boolean): void

  /** @since Typora v0.9.x */
  resetPasteboard(): void

  /** @since Typora v0.9.x */
  setPasteboard(key: string, value: any): void

  /** @since Typora v0.9.x */
  syncFullContent(): void

  /** @since Typora v0.9.x */
  applyFullContent(fromSourceMode?: boolean, content?: string): Promise<void>

  /** @since Typora v0.9.x */
  syncChange(changes: any[]): void

  /** @since Typora v0.9.x */
  applyChange(change: string | any[]): void

  /** @since Typora v0.9.x */
  startScrolling(toTop?: boolean): void

  /** @since Typora v0.9.x */
  stopScrolling(): void

  /** @since Typora v0.9.x */
  scheduleFullContentSync(): void

  /**
   * @internal
   * @since Typora v0.9.x
   */
  _bindGlobal(): void
  /**
   * @internal
   * @since Typora v0.9.x
   */
  _bindKeyEvents(): void
  /**
   * @internal
   * @since Typora v0.9.x
   */
  _bindMouseEvents(): void
}

interface CursorBookmark {
  /** @since Typora v0.9.x */
  type: "cursor"
  /** @since Typora v0.9.x */
  id?: string
  /** @since Typora v0.9.x */
  startId?: string
  /** @since Typora v0.9.x */
  endId?: string
  /** @since Typora v0.9.x */
  start?: number
  /** @since Typora v0.9.x */
  end?: number
  /** @since Typora v0.9.x */
  pos?: { line: number, ch: number }
  /** @since Typora v0.9.x */
  selections?: any[]
  /** @since Typora v0.9.x */
  focus?: string
  /** @since Typora v0.9.x */
  inSourceMode?: boolean
}

interface StyleBookmark {
  /** @since Typora v0.9.x */
  cursor: Rangy | null
  /** @since Typora v0.9.x */
  style: {
    inline?: string[]
    block?: string[]
    state?: string
  }
}

interface MarkParser {
  /** @since Typora v0.9.x */
  parseInline(...args: any[]): any
  /** @since Typora v0.9.x */
  quickParse(...args: any[]): any
  /** @since Typora v0.9.x */
  parsePandocAttr(...args: any[]): any
  /** @since Typora v0.9.x */
  attrToString(...args: any[]): string
}

interface MathInline {
  /** @since Typora v0.9.x */
  onLeaveDocument(): void
  /** @since Typora v0.9.x */
  renderAll(param0?: boolean): Promise<void> | void
  /** @since Typora v0.9.x */
  renderInToc(): void
  /** @since Typora v0.9.x */
  copyAsImage(...args: any[]): void
  /** @since Typora v0.9.x */
  copyAsMathML(param0?: boolean): void
  /** @since Typora v0.9.x */
  copyAsTex(): void
}

interface MathBlock {
  /** @since Typora v0.9.x */
  cache?: Record<string, any>
  /** @since Typora v0.9.x */
  currentCm?: OriginalCodeMirror.Editor
  /** @since Typora v1.1.x */
  cacheUnder(...args: any[]): any
  /** @since Typora v0.11.x */
  cleanUpAMS(): void
  /** @since Typora v0.9.x */
  clearCache(): void
  /** @since Typora v0.9.x */
  copyAsImage(...args: any[]): void
  /** @since Typora v0.9.x */
  copyAsMathML(...args: any[]): void
  /** @since Typora v0.9.x */
  copyAsTex(...args: any[]): void
  /** @since Typora v0.9.x */
  forceRefresh(): Promise<any> | undefined
  /** @since Typora v0.11.x */
  isMathJaxReady(): boolean
  /** @since Typora v1.13.x */
  reloadConfigs(): void
  /** @since Typora v0.9.x */
  remove(...args: any[]): void
  /** @since Typora v0.11.x */
  renderUnder(param0?: any, param1?: boolean): Promise<any> | undefined
  /** @since Typora v0.11.x */
  restoreMathState(...args: any[]): void
  /** @since Typora v0.11.x */
  saveMathState(...args: any[]): void
  /** @since Typora v0.9.x */
  stopEditing(cid?: string, param0?: boolean): void
  /** @since Typora v0.9.x */
  syncToNode(node: Node): void
  /** @since Typora v0.9.x */
  tryAddTagUndo(...args: any[]): any
  /** @since Typora v0.9.x */
  updateDiagram(...args: any[]): void
}

interface HTMLBlock {
  /** @since Typora v0.9.x */
  currentCm?: OriginalCodeMirror.Editor
  /** @since Typora v0.9.x */
  beforeDeleteFences(...args: any[]): void
  /** @since Typora v0.9.x */
  refreshUnder(element?: Element | null): Promise<any> | undefined
  /** @since Typora v0.9.x */
  resetVideoDom(video: Element | null): void
  /** @since Typora v0.9.x */
  stopEditing(cid?: string, param0?: boolean): void
  /** @since Typora v0.9.x */
  syncToNode(node: Node): void
}

interface EditorToolbar {
  /** @since Typora v1.13.x */
  dom: HTMLElement | null
  /** @since Typora v1.13.x */
  tooltipDom: JQuery | null
  /** @since Typora v1.13.x */
  init(): void
  /** @since Typora v1.13.x */
  updateFromOptions(): void
  /** @since Typora v1.14.x */
  setVisible(visible: boolean): void
  /** @since Typora v1.13.x */
  destroy(): void
}

interface SearchPanel {
  /** @since Typora v0.9.x */
  isOpen(): boolean
  /** @since Typora v0.9.x */
  showPanel(...args: any[]): void
  /** @since Typora v0.9.x */
  closePanel(param0?: boolean): void
  /** @since Typora v0.9.x */
  doSearch(query: string, options?: any): void
  /** @since Typora v0.9.x */
  clearSearch(): void
  /** @since Typora v0.9.x */
  resetSearchStatus(param0?: any): void
  /** @since Typora v0.9.x */
  replaceAll(...args: any[]): void
  /** @since Typora v0.9.x */
  replaceSelection(...args: any[]): void
}

interface FilePreview {
  /** @since Typora v1.14.x */
  visible: boolean
  /** @since Typora v1.14.x */
  show(path: string): void
  /** @since Typora v1.14.x */
  hide(): void
}

interface Emoji {
  /** @since Typora v0.9.x */
  autoCompleteOption(): AutoCompleteOptions
  /** @since Typora v0.9.x */
  search(query: string): string[]
}

interface Word {
  /** @since Typora v0.9.x */
  search(context: string, start: number, length: number, param3: any): Promise<any> | any[]
}

interface SpellCheck {
  /** @since Typora v0.9.x */
  curSpellchecker: any
  /** @since Typora v0.9.x */
  langMode_: string
  /** @since Typora v0.9.x */
  reset(force?: boolean): void
  /** @since Typora v0.9.x */
  getSpellCheckLang_(): string
  /** @since Typora v0.9.x */
  getSpellChecker(): any
  /** @since Typora v0.9.x */
  show(): void
  /** @since Typora v0.9.x */
  hide(): void
}

interface ContextMenu {
  /** @since Typora v1.2.x */
  updateTableVisibility(): void
  /** @since Typora v0.9.x */
  show(...args: any[]): void
  /** @since Typora v0.9.x */
  hide(...args: any[]): void
  /** @since Typora v0.9.x */
  showExtMenu(selector: string, $el: JQuery): void
  /** @since Typora v0.9.x */
  showCustom($el: JQuery, type?: string): void
  /** @since Typora v0.9.x */
  hideCustomMenu(): void
  /** @since Typora v0.9.x */
  restoreLastCursor(): void
}

interface AutoComplete {
  state: {
    anchor: TRange
    all: string[]
    match: string[]
  }
  initState(): void
  show(items: string[], anchor: any, text: string, opts: AutoCompleteOptions): void
  hide(): void
  apply(text: string): void
}

interface TRange {
  start: number
  end: number
  containerNode: HTMLElement
}

interface AutoCompleteOptions {
  type?: string
  search?(query: string): string[]
  /**
   * @returns HTML
   */
  render?(text: string, isActive: boolean): string
  beforeApply?(text: string): string
}

interface Brush {
  inline: {
    output(md: string): string
  }
}

/**
 * Typora's native diagram engine, managing diagram codeblocks (mermaid, etc.).
 */
export interface Diagram {
  constructor: DiagramClass

  /**
   * Build the `.md-diagram-panel` of the diagram codeblock and start preview.
   */
  startPreview(cid: string, ...args: any[]): any

  /**
   * Update the diagram preview of the codeblock `cid`.
   */
  updateDiagram(cid: string, ...args: any[]): any
}

export interface DiagramClass {
  /** Diagram language list. */
  MODES: string[]
  /** Whether `lang` is a diagram type. */
  isDiagramType(lang: string): boolean
}

interface DocMenu {
  buildMetaMap(): Record<string, any>
  getMetaNode(): Node
  getValueInMeta(key: string, metaNode?: Node): string
  removeProperty(key: string, metaNode?: Node): void
  writeProperty(key: string, value: string): void

  getLocalRootUrl(path?: string): string

  addEmptyDef(supText: string, type: string): void
  jumpToFootnote(p0: any, p1: any): any
  jumpToFootnoteDef(p0: any): any
  refreshFootnoteReverseLink(p0: any): any
  showTooltipForSup($sup: JQuery): void
}

export declare var MathJax: TMathJax

interface TMathJax {
  typesetPromise(elements: HTMLElement[]): Promise<any>
}

/**
 * @example
 * // import type
 * import { Node } from 'typora'
 * let node: Node
 * let NodeClass: typeof Node
 *
 * @example
 * // get constructor of Node
 * let NodeClass = editor.nodeMap.allNodes.first()?.__proto__.constructor
 */
export declare class Node {

  static parseFrom(markdown: string): [string]

  __proto__: {
    constructor: typeof Node
  }

  id: string
  cid: string
  attributes: NodeAttribute

  constructor(options: NodeConstructOpts)

  get(key: "before" | "after"): Node | undefined
  get(key: string): any

  set(key: string, value: any): void

  /** @since Typora v1.x */
  addAfter(node: Node): void
}

interface NodeAttribute {
  id: string
  type: "meta_block"
  text: string
  ref?: string
  children: {
    _map: Map<string, Node>
    _set: []
    length: number
  }
  before?: Node
  after?: Node
}

interface NodeConstructOpts {
  type: string
  in?: NodeMap
  attachTo?: NodeMap
  after?: Node
  before?: Node
  lang?: string
  text?: string
  pattern?: string
}

interface EditHelper {
  /**
   * Wrap the range `[start, end)` within the text node with `<span class="className">`.
   *
   * The range will be unwrapped after the text in that line is edited.
   *
   * @example
   * const range = editor.selection.rangy.createRange()
   * range.moveToBookmark({ containerNode, start, end })
   * editor.EditHelper.markRange(range, className)
   */
  markRange(range: Rangy, className: string): void

  /**
   * Show notification on top of editing area.
   *
   * @param msg Message. Can be a string with HTML.
   */
  showNotification(msg: string): void
}

interface Export {
  exportToHTML(options: any): string
}

export interface Fences {
  /**
   * Mapping cid to CodeMirror instance
   */
  queue: Record<string, OriginalCodeMirror.Editor>

  /**
   * All code fence languages, for autocomplete.
   */
  ALL: string[]

  /**
   * Create a new CodeMirror instance on the `<pre>` element and add it to queue.
   */
  addCodeBlock(cid: string): OriginalCodeMirror.Editor
  /**
   * Get the `CodeMirror` instance of the codeblock in the Typora editor `div#write`.
   *
   * @tips **[[Typroa Community Plugin]](https://github.com/typora-community-plugin/typora-community-plugin)**
   * If you need to get the `CodeMirror` instance in the `MarkdownView` (including the editing view and
   * the previewing view), please use `MarkdownView.getCodeMirrorInstance()`.
   * @example
   * ```js
   * if (app.workspace.activeLeaf.type === 'core.markdown') {
   *   app.workspace.activeLeaf.view.getCodeMirrorInstance()
   * }
   * ```
   */
  getCm(cid: string): OriginalCodeMirror.Editor | null
  getValue(cid: string): string

  refreshEditor(p0?: boolean, p1?: boolean, containerEl?: HTMLElement): void
}

interface ImageEdit {
  getImageUploaderCommand(uploader?: string): string
  getRealSrc(url: string): string
  resolveImagePath(url: string): string
}

type SidebarTab = 'outline' | 'files' | 'file-list' | 'file-tree' | 'search' | ''

type SortTypeValue = -10 | -3 | -2 | -1 | 0 | 1 | 2 | 3

interface SortTypeMap {
  CreateDateDescend: -3
  DateDescend: -2
  AlphabetDescend: -1
  NaturalDescend: -10
  Natural: 0
  Alphabet: 1
  Date: 2
  CreateDate: 3
}

type FileChangeEvent =
  | { type: "created" | "removed" | "modified", path: string, isDir?: boolean }
  | { type: "rename", newPath: string, oldPath: string, isDir?: boolean }

interface CursorBackup {
  type?: string
  id?: string
  startId?: string
  endId?: string
  start?: number
  end?: number
  pos?: { line: number, ch: number }
  selections?: any[]
  focus?: string
  inSourceMode?: boolean
  scrollOffset?: number
  date?: Date
}

interface FileWatcher {
  close(): void
}

interface Library {
  /** @since Typora v0.9.x */
  editor: Editor

  /** @since Typora v0.9.x */
  fileList: FileListView
  /** @since Typora v0.9.x */
  fileTree: FileTreeView
  /** @since Typora v0.9.x */
  fileSearch: FileSearchView
  /** @since Typora v0.9.x */
  outline: Outline

  /** @since Typora v0.9.x */
  root: TFile | null | undefined
  /** @since Typora v0.9.x */
  items: any
  /** @since Typora v0.9.x */
  fsWatcher: FileWatcher | null | undefined
  /** @since Typora v0.11.x */
  watchedFolder: string | null | undefined
  /** @since Typora v0.9.x */
  unixWatchers: Record<string, FileWatcher | null>
  /** @since Typora v0.9.x */
  useTreeStyle: boolean
  /** @since Typora v0.9.x */
  supportResize_: boolean | undefined
  /** @since Typora v0.9.x */
  onInit_: boolean
  /** @since Typora v0.9.x */
  cursorBackups: Record<string, CursorBackup>
  /** @since Typora v0.9.x */
  SortType: SortTypeMap
  /** @since Typora v0.9.x */
  defaultTab: SidebarTab
  /** @since Typora v0.9.x */
  draggingItem: string | null
  /** @since Typora v0.9.x */
  filesInDragging: string[]
  /** @since Typora v0.9.x */
  savedSidebarStatus: boolean | undefined
  /** @since Typora v0.9.x */
  silent: string | boolean | undefined
  /** @since Typora v0.9.x */
  strollingBySelect: boolean
  /** @since Typora v0.9.x */
  nextChangeHighlight: string | null | undefined
  /** @since Typora v0.9.x */
  nextChangeHighlightTimer: number | null | undefined
  /** @since Typora v0.9.x */
  _onSwitchDocumentTarget: boolean | undefined
  /** @since Typora v1.14.x */
  _fileViewArmed: boolean | undefined
  /** @since Typora v1.14.x */
  _fileViewRenaming: boolean | undefined
  /** @since Typora v1.14.x */
  _pinPath: string | null | undefined
  /** @since Typora v1.14.x */
  _lastFileItem: HTMLElement | null | undefined

  /** @since Typora v1.1.x */
  doSwitchByNode(filepath: string, param1?: boolean): Promise<void>
  /** @since Typora v0.9.x */
  registerBridge(): void
  /** @since Typora v0.9.x */
  supportResize(): boolean
  /** @since Typora v0.9.x */
  bindLiveResize(): void
  /** @since Typora v1.4.x */
  listenCurrentTransition(): void
  /** @since Typora v0.9.x */
  setSidebarWidth(width: number, saveInSettings: boolean): void
  /** @since Typora v0.9.x */
  isSuppressOnChange(): boolean
  /** @since Typora v0.9.x */
  markFocusOnDialogClose(): void
  /** @since Typora v0.9.x */
  pauseOnChange(param0?: boolean, filepath?: string): void
  /** @since Typora v0.9.x */
  resumeOnChange(): void
  /** @since Typora v0.9.x */
  isFileTabShown(): boolean
  /** @since Typora v0.9.x */
  isSidebarShown(): boolean
  /** @since Typora v0.9.x */
  isOutlineShown(): boolean
  /** @since Typora v0.9.x */
  getActiveTab(): SidebarTab
  /** @since Typora v0.9.x */
  togglePanel(tab: SidebarTab): void
  /** @since Typora v0.9.x */
  toggleSidebar(): void
  /** @since Typora v0.9.x */
  tmpHideSidebar(param0?: boolean): void
  /** @since Typora v0.9.x */
  recoverSidebar(): void
  /** @since Typora v0.9.x */
  updateMenu(tab: string): void
  /** @since Typora v0.9.x */
  hideSidebar(saveSetting?: boolean): void
  /** @since Typora v0.9.x */
  showSidebar(tab?: SidebarTab, param1?: boolean): void
  /** @since Typora v0.9.x */
  show(tab?: SidebarTab): void
  /** @since Typora v1.4.x */
  updateOption(): void
  /** @since Typora v0.9.x */
  switchTreeOrList(useTreeStyle: boolean): void
  /** @since Typora v0.9.x */
  backupCursor(): void

  /**
   * @param normalizedPath If path are not normalized, it may judge as different vault and open a new window to load the file.
   * @param callback When it call, writting area DOM is not prepared
   * @since Typora v0.9.x
   */
  openFile(normalizedPath: string, callback?: (success?: boolean) => void, asMarkdown?: boolean): void

  /** @since Typora v1.14.x */
  _shouldPreview(filepath: string): boolean
  /** @since Typora v1.14.x */
  previewNonMarkdownFile(filepath: string, callback?: (success?: boolean) => void): void
  /** @since Typora v1.14.x */
  doPreview(filepath: string): void
  /** @since Typora v1.14.x */
  exitPreview(): void
  /** @since Typora v0.9.x */
  openWithCtrl(filepath: string, isDirectory?: boolean): void
  /** @since Typora v0.9.x */
  openFileInNewWindow(filepath: string, isDirectory?: boolean): void
  /** @since Typora v0.9.x */
  onLoadFolderFailed(silent?: boolean | string): void
  /** @since Typora v0.11.x */
  addWatch(folder: string): void
  /** @since Typora v1.1.x */
  unwatchByUnix(folder: string): void
  /** @since Typora v1.1.x */
  addWatchByUnix(path: string): void
  /** @since Typora v0.9.x */
  addFolderWatchByWin(path: string, param1?: any): void
  /** @since Typora v0.9.x */
  bindContext(): void
  /** @since Typora v0.9.x */
  clearDraggingItem(): void
  /** @since Typora v0.9.x */
  setDraggingItem(item: string | null, param1?: boolean, event?: Event): void
  /** @since Typora v0.9.x */
  expandAllSearch(): void
  /** @since Typora v0.9.x */
  collapseAllSearch(): void
  /** @since Typora v0.9.x */
  bindEvents(): void
  /** @since Typora v1.5.x */
  execRenameFileByNode(oldPath: string, newPath: string, backup?: boolean): Promise<[any, string?]>
  /** @since Typora v0.9.x */
  copyOrMoveFiles(files: string[], folder: string): void
  /** @since Typora v0.9.x */
  sortType(): SortTypeValue
  /** @since Typora v1.4.x */
  dateAffectsSort(): boolean
  /** @since Typora v0.9.x */
  compareItem(a: TFile, b: TFile): number
  /** @since Typora v0.9.x */
  setSortType(sortType: SortTypeValue): void
  /** @since Typora v0.9.x */
  selectFolder(): void
  /** @since Typora v0.9.x */
  showSidebarMenu(): void
  /** @since Typora v0.9.x */
  init(): void

  /**
   * Switch sidebar view.
   * @since Typora v0.9.x
   */
  switch(view: SidebarTab, param1?: boolean): void

  /** @since Typora v0.9.x */
  shouldIgnore(path: string): boolean
  /** @since Typora v1.14.x */
  applyFileFilterChange(): void
  /** @since Typora v0.9.x */
  calcMountFolder(param0?: any): Promise<string | null>
  /** @since Typora v0.9.x */
  renderIfNeed(): boolean
  /** @since Typora v0.9.x */
  findElemFromPath(path: string): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  revealInSidebar(): void
  /** @since Typora v0.9.x */
  revealInFileList(): void
  /** @since Typora v0.9.x */
  revealInFileTree(): void
  /** @since Typora v0.9.x */
  markCurrentFile(focus?: boolean, param1?: boolean): void
  /** @since Typora v0.9.x */
  markOpenedFile(path: string): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  end(): void
  /** @since Typora v0.9.x */
  refreshMenuVisibility(): void
  /** @since Typora v1.1.x */
  isReadOnlyRoot(): boolean | undefined
  /** @since Typora v0.9.x */
  onRootChanged(path?: string | null, param1?: boolean): void
  /** @since Typora v0.9.x */
  setMountFolder(path: string, showSidebar?: boolean, source?: string | boolean): void
  /** @since Typora v0.9.x */
  onFileUpdated(change: { path?: string, lastModifiedDate?: Date } | null): void
  /** @since Typora v0.9.x */
  onFileChanges(changes: FileChangeEvent[]): void
  /** @since Typora v0.9.x */
  getDelegate(): FileListView | FileTreeView
  /** @since Typora v1.14.x */
  getFileViewContainer(): HTMLElement | null
  /** @since Typora v1.14.x */
  getFileViewFocusTarget(): HTMLElement | null
  /** @since Typora v1.14.x */
  armFileView(item?: HTMLElement | null): void
  /** @since Typora v1.14.x */
  disarmFileView(): void
  /** @since Typora v1.14.x */
  commitFileView(): void
  /** @since Typora v1.14.x */
  getSelectableFileItems(): HTMLElement[]
  /** @since Typora v1.14.x */
  getSelectedFileItem(): HTMLElement | null
  /** @since Typora v1.14.x */
  setSelectedFileItem(item: HTMLElement | null, scroll?: boolean): void
  /** @since Typora v1.14.x */
  scrollFileItemIntoView(item: HTMLElement): void
  /** @since Typora v1.14.x */
  moveFileSelection(up: boolean): void
  /** @since Typora v1.14.x */
  moveFileSelectionToEnd(toEnd: boolean): void
  /** @since Typora v1.14.x */
  getFirstChildTreeNode(item: HTMLElement): HTMLElement | null
  /** @since Typora v1.14.x */
  getParentTreeNode(item: HTMLElement): HTMLElement | null
  /** @since Typora v1.14.x */
  expandTreeSelection(): void
  /** @since Typora v1.14.x */
  collapseTreeSelection(): void
  /** @since Typora v1.14.x */
  activateFileSelection(): void
  /** @since Typora v1.14.x */
  pinFileSelection(path: string): void
  /** @since Typora v1.14.x */
  toggleTreeFolder(item: Element | null): void
  /** @since Typora v1.14.x */
  renameFileSelection(): void
  /** @since Typora v1.14.x */
  exitFileViewToEditor(): void
  /** @since Typora v1.14.x */
  focusPanelOnRenamedItem(path: string): void
  /** @since Typora v1.14.x */
  onFileViewKeyDown(event: KeyboardEvent): void
  /** @since Typora v1.14.x */
  isFileViewNavKey(event: KeyboardEvent): boolean
  /** @since Typora v1.14.x */
  bindFileViewKeyboard(): void
  /** @since Typora v1.14.x */
  clearFileSelection(): void
  /** @since Typora v1.14.x */
  ensureFileSelection(): HTMLElement | null
  /** @since Typora v0.9.x */
  isDiscardableUntitled(): boolean
  /** @since Typora v0.9.x */
  newFile(element?: any): void
  /** @since Typora v0.9.x */
  openFileCommand(element: any): void
  /** @since Typora v0.9.x */
  openFileInNewWindowCommand(element: any): void
  /** @since Typora v0.9.x */
  copyFullPathCommand(element: any): void
  /** @since Typora v0.9.x */
  revealFileInFinderCommand(element: string | any): void
  /** @since Typora v0.9.x */
  renameFileCommand(element: any, param1?: boolean): void
  /** @since Typora v0.9.x */
  newFileCommand(element: any, isFolder?: boolean): void
  /** @since Typora v0.9.x */
  newFolderCommand(element: any): void
  /** @since Typora v0.9.x */
  doDeleteFile(filepath: string | null, element?: any, callback?: (success: boolean) => void): void
  /** @since Typora v0.9.x */
  deleteFileCommand(element: any): void
  /** @since Typora v0.9.x */
  showFilePropertyCommand(element: any): void
  /** @since Typora v0.9.x */
  duplicateFileCommand(element: any): void
  /** @since Typora v0.9.x */
  scheduleChangeHighlight(path: string): void
  /** @since Typora v0.9.x */
  refreshPanelCommand(): void
  /** @since Typora v1.5.x */
  tryChangeEmptyFileFormat(oldPath: string, newPath: string): Promise<boolean>
  /** @since Typora v1.5.x */
  cannotRename(oldPath: string, newPath: string, param2?: any): Promise<boolean>
  /** @since Typora v0.9.x */
  bindRename(
    $input: JQuery,
    onRename: (input: JQuery) => void,
    onCancel: () => void,
    param3?: any,
    param4?: any,
    param5?: any,
    param6?: any,
    param7?: any,
  ): void
}

interface FileListView {
  /** @since Typora v0.9.x */
  parent: Library
  /** @since Typora v0.9.x */
  editor: Editor
  /** @since Typora v0.9.x */
  $template: JQuery
  /** @since Typora v1.4.x */
  noGroup: boolean
  /** @since Typora v1.4.x */
  sortType: SortTypeValue | undefined
  /** @since Typora v0.9.x */
  dirArr: Array<{ path: string, content: TFile[] }>
  /** @since Typora v0.9.x */
  dirMap: Record<string, { path: string, content: TFile[] }>
  /** @since Typora v0.9.x */
  files: TFile[]

  /** @since Typora v0.9.x */
  registerBridge(): void
  /** @since Typora v0.9.x */
  isShown(): boolean
  /** @since Typora v0.9.x */
  isRendering(): string | boolean | undefined
  /** @since Typora v0.9.x */
  renderIfNeed(): boolean
  /** @since Typora v0.9.x */
  appendTreeByNode(path: string, callback: (...args: any[]) => void, depth?: number, container?: JQuery): void
  /** @since Typora v0.9.x */
  fetchAllDocsByNode(): void
  /** @since Typora v0.9.x */
  fetchSummaryByNode(path: string, fileInfo: any, callback: (summary: string) => void): void
  /** @since Typora v0.9.x */
  render(force?: boolean): void
  /** @since Typora v0.9.x */
  endRender(error?: boolean, param1?: any, param2?: any): void
  /** @since Typora v0.9.x */
  setSortType(sortType: SortTypeValue): void
  /** @since Typora v0.9.x */
  setGroupByFolder(group: boolean): void
  /** @since Typora v0.9.x */
  getItem(path: string): TFile | { path: string, isDir: true } | undefined
  /** @since Typora v1.1.x */
  getIndexOnView(view: HTMLElement, index: number): number
  /** @since Typora v0.9.x */
  computeIndex(file: TFile): number
  /** @since Typora v0.9.x */
  appendItemToView(
    file: TFile,
    param1?: boolean,
    container?: DocumentFragment | null,
    options?: { forceMark?: boolean, skipAnim?: boolean },
  ): HTMLElement | undefined
  /** @since Typora v0.9.x */
  removeFileOrFolder(path: string, immediate?: boolean): void
  /** @since Typora v0.9.x */
  removeItemFromView(
    file: { path: string, oldPath?: string, folderPath?: string },
    param1?: boolean,
    immediate?: boolean,
  ): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  appendItemToViewByMac(fileJson: string, param1?: boolean, forceMark?: boolean): void
  /** @since Typora v0.9.x */
  bindEvents(): void
  /** @since Typora v0.9.x */
  needRepaint(force?: boolean): void
  /** @since Typora v0.9.x */
  findNodeFromPath(path: string): TFile | { path: string, isDir: true } | undefined
  /** @since Typora v0.9.x */
  findElemFromPath(path: string, param1?: boolean): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  onAddFile(file: TFile): HTMLElement | undefined
  /** @since Typora v0.9.x */
  onChangeForMac(events: FileChangeEvent[]): void
  /** @since Typora v0.9.x */
  onChangeForWin(filepath: string, isChangeType: boolean, changes: any[]): void
  /** @since Typora v0.9.x */
  update(filepath: string, param1?: any): void
  /** @since Typora v0.9.x */
  highlight(path: string): void
  /** @since Typora v0.9.x */
  focusToFile(path: string, param1?: boolean): void
  /** @since Typora v0.9.x */
  newFile(): void
  /** @since Typora v0.9.x */
  onFileUpdated(filepath: string, info?: any): void
  /** @since Typora v0.9.x */
  newFileCommand($el: JQuery): void
  /** @since Typora v0.9.x */
  renameFileCommand(element: any, param1?: boolean): void
}

interface FileTreeView {
  /** @since Typora v0.9.x */
  parent: Library
  /** @since Typora v0.9.x */
  editor: Editor
  /** @since Typora v0.9.x */
  $template: JQuery
  /** @since Typora v0.9.x */
  root?: TFile
  /** @since Typora v1.4.x */
  noGroup: boolean
  /** @since Typora v0.11.x */
  sortType: SortTypeValue | undefined

  /** @since Typora v0.9.x */
  getRoot(): TFile | undefined
  /** @since Typora v0.9.x */
  setRoot(root: TFile | null | undefined): TFile | null | undefined
  /** @since Typora v0.9.x */
  renderNode(file: TFile, notSort?: boolean): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  renderIfNeed(): boolean
  /** @since Typora v0.9.x */
  render(param0?: boolean): void
  /** @since Typora v0.9.x */
  findElemFromPath(path: string): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  focusToFile(
    path: string,
    param1?: boolean,
    param2?: boolean,
    callback?: ($el: JQuery<HTMLElement>) => void,
  ): void
  /** @since Typora v0.9.x */
  highlight(path: string): void
  /** @since Typora v0.9.x */
  markOpenedFile(path: string): JQuery<HTMLElement>
  /** @since Typora v0.9.x */
  needRepaint(): void
  /** @since Typora v0.9.x */
  findNodeFromPath(path: string, parents?: TFile[]): TFile | null | undefined
  /** @since Typora v0.9.x */
  expand(path: string, $el?: JQuery, callback?: () => void): boolean
  /** @since Typora v0.9.x */
  expandNode($el: JQuery, filepath: string, callback?: () => void): void
  /** @since Typora v0.9.x */
  setSortType(sortType: SortTypeValue): void
  /** @since Typora v1.4.x */
  setGroupByFolder(group: boolean): void
  /** @since Typora v0.9.x */
  onChangeForMac(events: FileChangeEvent[]): void
  /** @since Typora v0.9.x */
  isPathTooDeepToDisplay(path: string, parents?: TFile[]): boolean
  /** @since Typora v0.9.x */
  onChangeForWin(filepath: string, changes: any[], type?: "add" | "change" | "unlink"): void
  /** @since Typora v0.9.x */
  onFileUpdated(filepath: string): void
  /** @since Typora v0.9.x */
  onRemoveFile(fileOrPath: TFile | string, parentFolder?: TFile): void
  /** @since Typora v0.9.x */
  onAddFile(file: TFile, parentFolder?: TFile): HTMLElement | undefined
  /** @since Typora v0.9.x */
  newFile(element: any): void
  /** @since Typora v0.9.x */
  newFolderCommand($el: JQuery): void
  /** @since Typora v0.9.x */
  newFileCommand($el: JQuery, isFolder: boolean): void
  /** @since Typora v0.9.x */
  renameFileCommand(element: any, param1?: boolean, param2?: any): void
  /** @since Typora v0.11.x */
  isShown(): boolean
  /** @since Typora v0.9.x */
  bindEvents(): void
}

interface TFile {
  /** @since Typora v0.9.x */
  name: string
  /** @since Typora v0.9.x */
  path: string
  /** @since Typora v0.9.x */
  fetched: boolean
  /** @since Typora v0.9.x */
  isDirectory: boolean
  /** @since Typora v0.9.x */
  isFile: boolean
  /** @since Typora v0.9.x */
  isOpen: boolean
  /** @since Typora v0.9.x */
  lastModified: Date
  /** @since Typora v1.4.x */
  createDate?: Date
  /** @since Typora v0.9.x */
  folderPath?: string
  /** @since Typora v0.9.x */
  folderName?: string
  /** @since Typora v0.9.x */
  summary?: string
  /** @since Typora v0.9.x */
  type?: string
  /** @since Typora v0.9.x */
  oldPath?: string
  /** @since Typora v1.7.x */
  pinned?: boolean
  /**
   * sub directories
   * @since Typora v0.9.x
   */
  subdir: TFile[]
  /**
   * sub files
   * @since Typora v0.9.x
   */
  content: TFile[]
}

interface Outline {
  /** @since Typora v0.9.x */
  editor: Editor
  /** @since Typora v0.9.x */
  parent: Library
  /** @since Typora v0.9.x */
  headerStr: string
  /** @since Typora v0.9.x */
  expandedOutlineItem?: string[] | null
  /** @since Typora v0.9.x */
  searchTimer?: any
  /** @since Typora v0.9.x */
  isShown_?: boolean

  /** @since Typora v0.9.x */
  bindEventForSearch(): void
  /** @since Typora v0.9.x */
  bindEventForToc(): void
  /** @since Typora v0.9.x */
  toggleSearch(): void
  /** @since Typora v0.9.x */
  expandAll(): void
  /** @since Typora v0.9.x */
  collapseAll(): void
  /** @since Typora v0.9.x */
  useCollapsibleOutline(): void
  /** @since Typora v0.9.x */
  useFlatOutline(): void
  /** @since Typora v0.9.x */
  bindContext(): void
  /** @since Typora v0.9.x */
  bindEventForOutline(): void
  /** @since Typora v0.9.x */
  bindEvents(): void
  /** @since Typora v0.9.x */
  showSearch(): void
  /** @since Typora v0.9.x */
  hideSearch(): void
  /** @since Typora v0.9.x */
  isSearchShown(): boolean
  /** @since Typora v0.9.x */
  clearSearch(param0?: boolean): void
  /** @since Typora v0.9.x */
  search(query: string): void
  /** @since Typora v0.9.x */
  updateOutlineHtml(toc: any, param1?: boolean): void
  /** @since Typora v0.9.x */
  highlightVisibleHeader(element?: any, param1?: number | null, param2?: boolean, param3?: boolean): void
  /** @since Typora v0.11.x */
  highlightVisibleHeaderWithDelay(element?: any): void
  /** @since Typora v0.9.x */
  renderOutline(): void
  /** @since Typora v0.9.x */
  moveUpOrDown(direction: boolean): void
  /** @since Typora v0.9.x */
  onEnterKey(event: KeyboardEvent): void
  /** @since Typora v0.9.x */
  showOutline(): void
  /** @since Typora v0.9.x */
  storeOutline(): string[]
  /** @since Typora v0.9.x */
  hideOutline(param0?: boolean): void
  /** @since Typora v0.9.x */
  autoHideOutline(): void
  /** @since Typora v0.9.x */
  toggleOutline(): void
  /** @since Typora v0.9.x */
  getHeaderMatrix(param0?: boolean): Array<[depth: number, text: string, cid: string]>
}

interface FileSearchView {
  /** @since Typora v0.9.x */
  parent: Library
  /** @since Typora v0.9.x */
  editor: Editor
  /** @since Typora v0.9.x */
  templateDom: HTMLElement

  /** @since Typora v0.9.x */
  caseSensitive: boolean
  /** @since Typora v0.9.x */
  wholeWord: boolean
  /**
   * @since Typora v1.4.x
   */
  useRegexp: boolean

  /** @since Typora v0.9.x */
  bindEvents(): void
  /** @since Typora v0.9.x */
  registerBridge(): void
  /** @since Typora v0.9.x */
  toggleSearch(): void
  /** @since Typora v0.9.x */
  clearSearch(): void
  /** @since Typora v0.9.x */
  clearContentHighlight(): void
  /** @since Typora v0.9.x */
  hide(): void
  /** @since Typora v0.9.x */
  hideSearch(param0?: boolean): void
  /** @since Typora v0.9.x */
  isActive(): boolean
  /** @since Typora v0.9.x */
  markOpenedFile(path: string): void
  /** @since Typora v0.9.x */
  search(query: string): void
  /** @since Typora v0.9.x */
  searchByMac(query: string): void
  /** @since Typora v0.9.x */
  searchByNode(query: string, childProcess: any): void
  /** @since Typora v0.9.x */
  buildRpArgs(query: string, args?: string[]): string[]
  /** @since Typora v0.9.x */
  show(param0?: boolean): void
  /** @since Typora v0.9.x */
  showSearch(param0?: boolean): void
  /** @since Typora v0.9.x */
  goto(line: number, match: number, lineText: string): void
  /** @since Typora v0.9.x */
  onErrorMsg(msg?: string): void

  /** @since Typora v0.9.x */
  endCount: 0 | 1 | 2
  /** @since Typora v0.9.x */
  curError: string

  /** @since Typora v0.9.x */
  onSearchUpdate(p0: string, p1?: any, p2?: any): void
  /** @since Typora v0.9.x */
  onSearchUpdate(jsonLines: string, p1: undefined, p2: undefined): void
  /** @since Typora v0.9.x */
  onSearchUpdate(file: string, isOnlySearchFileName: boolean, result: any): void
}
interface LocalSettingBridge {
  loadExportOption(opt: ExportOption): ExportSetting
}

interface ExportOption {
  type: "html" | "html-plain" | "image" | "pdf" | "custom"
  allowPerFileSetting: boolean
}

interface ExportSetting {
  appendHead?: string
}

interface NodeMap {
  allNodes: NodeCollection
  blocks: NodeCollection
  foot_list: NodeCollection
  link_list: NodeCollection
  toc: any

  getFirst(): Node | null
  getLast(): Node | null
}

interface NodeCollection {
  _map: Map<string, Node>

  get(id: string): Node | null

  _set: Node[]
  length: number

  add(node: Node): void
  at(index: number): Node | null
  first(): Node | null
  forEach(iteratee: (item: Node, index: number, arr: Node[]) => void, thisArgs?: any): void
  indexOf(node: Node): number
  map(iteratee: (item: Node, index: number, arr: Node[]) => void, thisArgs?: any): Node[]
  remove(node: Node): void
  sortedFirst(): Node | null
  sortedForEach(iteratee: (item: Node, index: number, arr: Node[], thisArgs?: any) => void): void

  reset(): void
  toArray(): Node[]
}

interface QuickOpenPanel {
  cacheFolder(mountFolder: string): void
  initFileCache(paths: string[], fileNames: string[], modifiedDates: Date[], param3: any, param4: any): void
  addInitFiles(filePaths: string[], fileNames: string[], modifiedDates: Date[]): void
  removeInitFiles(filePath: string): void

  setRecentFiles(files: string[]): void
  setRecentFolders(folders: string[]): void

  show(): void
  close(): void
}

interface Selection {
  rangy: RangyNs
  getRangy(deRange?: boolean): Rangy | null
  setRange(range: Rangy, param1: boolean): void

  getTextAround(): TextAround

  savedSel: Bookmark
  saveSelection($container: JQuery, rangy: Rangy): Bookmark
  restoreSelection($container: JQuery, bookmark?: Bookmark): void

  selectAll(): void
  selectLine(): void
  selectPhrase(): void
  selectWord(): void

  scrollAdjust($el?: JQuery, offset2Top?: number, param2?: number, param3?: boolean): void
}

type TextAround = [
  textBefore: string,
  textAfter: string,
  cursorRange: TRange
]

interface RangyNs {
  createRange(): Rangy
}

interface Rangy {
  collapsed: boolean
  startOffset: number
  endOffset: number
  commonAncestorContainer: globalThis.Node
  /** Whether the selection was made backwards (caret is at the range start). */
  isBackward?: boolean

  collapse(toStart?: boolean): void
  setStart(node: globalThis.Node, pos: number): void
  setEnd(node: globalThis.Node, pos: number): void

  select(): void

  extractContents(): DocumentFragment
  cloneContents(): DocumentFragment
  deleteContents(): void

  moveToBookmark(bookmark: Bookmark): void

  toHtml(): string
}

interface Bookmark {
  containerNode: globalThis.Node
  start: number
  end: number
}

interface SourceView {
  inSourceMode: boolean
  cm: OriginalCodeMirror.Editor
  prep(): void
  show(): void
  hide(): void
}

interface Stylize {
  insertMetaBlock(): void
}

interface TableEdit {
  addCol(arg0: any): void
  addRow(arg0: any, arg1: any): void
  copyTable(): void
  deleteCol(): void
  deleteRow(): void
  deleteTable(arg0: any, arg1: any): void
  getSibling(arg0: any, arg1: any, arg2: any): any
  insertTable(): void
  isTableEmpty(arg0: any): boolean
  moveColLeftOrRight(arg0: any): void
  moveRowUpOrDown(arg0: any): void
  moveTableCol(arg0: any, arg1: any, arg2: any): any
  moveTableRow(arg0: any, arg1: any, arg2: any): any
  moveToBelowCell(arg0: any, arg1: any, arg2: any): any
  moveToNextCell(arg0: any, arg1: any, arg2: any, arg3: any): any
  reformatTable(arg0: any): void
  resizeTableEdit(arg0: any): void
  showAlignCol(arg0: any): void
  showTableEdit(figure: JQuery): void
  unfocusAll(arg0: any): void
}

interface Undo {
  UndoManager: UndoManager
}

interface UndoManager {
  commandStack: Command[]

  append(a: Command, b: Command): void
}

interface Command {
  date: any
  incomplete: any
  redo: any
  source: any
  undo: any
}

interface TUserOp {
  backspaceHandler(editor: Editor, event: Event | null, type: 'delSelection' | 'Backspace' | 'Delete'): void
  deleteLine(editor: Editor): void
  getMarkdownSourceFrom(html: string): string
  insertParagraph(before?: boolean, editor?: Editor, elem?: JQuery<HTMLElement>): void
  pasteHandler(editor: Editor, content: string, isMarkdown?: boolean, param3?: boolean | Function): void
  prepMarkHtml(html: string, editor?: Editor): JQuery<HTMLElement>
  setClipboard(html: string | null, markhtml: string | null, text: string, shouldClear?: boolean, event?: any): void
}

interface WordCount {
  quickUpdate(param0: any, param1: any, param2: any): void
  update(markdown: string): void
  updateLabel(selCount: number, totalCount: number): void
}

interface MegaMenu {
  showPreferencePanel(): void
}

interface Options {
  imageUploader: string
  noLineWrapping: boolean
  showLineNumbersForFence: boolean
  codeIndentSize: number
}


/**
 * Get the CodeMirror mode definition (or mode name) for a language string.
 *
 * @since Typora v0.9.x
 * @param lang Language name, e.g. `js`, `typescript`, `language-python`.
 * @returns A CodeMirror mode name/definition, or `null` when `arg1` is truthy
 * and the language is not recognized. Returns the (normalized) input string
 * otherwise.
 */
export declare function getCodeMirrorMode(lang: string, arg1?: boolean, arg2?: boolean, arg3?: boolean): string | Record<string, any> | null


export declare function isInputComponent(el: Element | null): boolean


export declare var JSBridge: {
  invoke(command: "app.cancelQuit"): Promise<any>
  invoke(command: 'app.download', url: string, dir: string, filename: string): Promise<{ path: string, state: 'completed' | 'timeout' | 'error', type: any }>
  invoke(command: "app.onCloseWin", folder: string): Promise<any>
  invoke(command: "app.openFile", path: string, opts: { forceCreateWindow: boolean, mountFolder: string }): Promise<any>
  invoke(command: "app.openFileOrFolder", path: string, opts: { forceCreateWindow: boolean, mountFolder: string }): Promise<any>
  invoke(command: "app.openOrSwitch"): Promise<any>
  //
  invoke(command: "app.sendEvent", event: "willRename", data: { oldPath: string }): Promise<any>
  invoke(command: "app.sendEvent", event: "didRename", data: { oldPath: string, newPath: string }): Promise<any>
  invoke(command: "app.sendEvent", event: "willSave", filePath: string): Promise<any>
  invoke(command: "app.sendEvent", event: "didSave", data: { path: string, summary: any, lastModifiedDate: any }): Promise<any>
  //
  invoke(command: "clipboard.write", jsonStr: string): Promise<any>
  invoke(command: "controller.switchFolder", path: string): Promise<any>
  invoke(command: "document.checkIfMoveOnSave", path: string): Promise<any>
  //
  invoke(command: "document.currentPath"): Promise<any>
  invoke(command: "document.enterOversize"): Promise<any>
  invoke(command: "document.getContent"): Promise<any>
  invoke(command: "document.hasDuplicateName", filename: string): Promise<any>
  invoke(command: "document.loadInitData"): Promise<any>
  invoke(command: "document.newWindow"): Promise<any>
  invoke(command: "document.noOtherWindow"): Promise<any>
  invoke(command: "document.rename", newPath: string): Promise<any>
  invoke(command: "document.setContent", content: string): Promise<any>
  invoke(command: "document.switchDocument", path: string): Promise<any>
  invoke(command: "document.switchToUntitled", filename?: string, isFileExist?: boolean): Promise<any>
  //
  invoke(command: "executeJavaScript", i: number, code: string): Promise<any>
  invoke(command: "filesOp.clearUndo"): Promise<any>
  invoke(command: "menu.refreshThemeMenu"): Promise<any>
  invoke(command: "menu.updateCustomZoom"): Promise<any>
  invoke(command: "pandoc.version"): Promise<any>
  //
  invoke(command: "setting.clearRecentDocuments"): Promise<any>
  invoke(command: "setting.fetchAnalytics"): Promise<any>
  invoke(command: "setting.getDownloadingDicts"): Promise<any>
  invoke(command: "setting.getKeyBinding"): Promise<any>
  invoke(command: "setting.getRecentFiles"): Promise<any>
  invoke(command: "setting.getThemes"): Promise<any>
  invoke(command: "setting.getUnsavedDraftsPath"): Promise<any>
  invoke(command: "setting.getUserDict"): Promise<any>
  invoke(command: "setting.getUserDictionaryPath"): Promise<any>
  invoke(command: "setting.loadExports"): Promise<any>
  invoke(command: "setting.removeRecentDocument", path: string): Promise<any>
  invoke(command: "setting.setCurTheme", path: string, name: string): Promise<any>
  //
  /** Open file with default application. */
  invoke(command: "shell.openItem", path: string): Promise<any>
  invoke(command: "shell.trashItem", path: string): Promise<any>
  //
  invoke(command: "path.copyFile", opts: { from: string, to: string }): Promise<boolean>
  invoke(command: "path.moveFile", opts: { from: string, to: string }): Promise<boolean>
  invoke(command: "path.delete", path: string): Promise<any>
  //
  invoke(command: "theme.setThemeSource", mode: "system" | "light" | "dark"): Promise<any>
  //
  invoke(command: "url.request", url: string): Promise<any>
  //
  invoke(command: "webContents.cut"): Promise<any>
  invoke(command: "webContents.copy"): Promise<any>
  invoke(command: "webContents.paste"): Promise<any>
  invoke(command: "webContents.redo"): Promise<any>
  invoke(command: "webContents.selectAll"): Promise<any>
  invoke(command: "webContents.undo"): Promise<any>
  //
  invoke(command: "window.checkAsFocus"): Promise<any>
  invoke(command: "window.close"): Promise<any>
  invoke(command: "window.focus"): Promise<any>
  invoke(command: "window.fullscreen"): Promise<any>
  invoke(command: "window.inspectElement", x: number, y: number): Promise<any>
  invoke(command: "window.loadFinished"): Promise<any>
  invoke(command: "window.maximize"): Promise<any>
  invoke(command: "window.minimize"): Promise<any>
  invoke(command: "window.pin"): Promise<any>
  invoke(command: "window.restore"): Promise<any>
  invoke(command: "window.setInSourceMode", value: boolean): Promise<any>
  invoke(command: "window.setMenuBarVisibility", value: boolean): Promise<any>
  invoke(command: "window.toggleDevTools"): Promise<any>
  invoke(command: "window.unpin"): Promise<any>
  //
  invoke(command: string, ...args: any[]): Promise<any>

  putSetting(key: string, value: any): void

  showInBrowser(url: string): void
}

/**
 * Get current note's markdown string.
 */
export declare function getMarkdown(): string


type ModuleId =
  ('extract-zip'
    | 'extract-zip/node_modules/mkdirp'
    | 'extract-zip/node_modules/yauzl')
  | 'fs-extra'
  | ('fs-plus'
    | 'fs-plus/node_modules/async'
    | 'fs-plus/node_modules/brace-expansion'
    | 'fs-plus/node_modules/glob'
    | 'fs-plus/node_modules/minimatch'
    | 'fs-plus/node_modules/rimraf'
    | 'fs-plus/node_modules/underscore'
    | 'fs-plus/node_modules/underscore-plus')
  | 'getos'
  | 'hjson'
  | 'iconv-lite'
  | 'jschardet'
  | 'jsonfile'
  | 'native-reg'
  | 'node-machine-id'
  | ('lowdb'
    | 'lowdb/node_modules/lodash')
  | ('raven/node_modules/md5'
    | 'raven/node_modules/uuid')
  | 'spellchecker'
  | ('vscode-ripgrep'
    | 'vscode-ripgrep/node_modules/debug'
    | 'vscode-ripgrep/node_modules/ms')

/**
 * Import commonjs module.
 *
 * Access in Windows & Linux.
 */
export declare function reqnode(id: ModuleId): any
/**
 * Import commonjs module.
 *
 * Access in Windows & Linux.
 */
export declare function reqnode(id: string): any


/**
 * Set an attribute only when its value changed.
 *
 * @since Typora v0.9.x
 * @returns `true` if the attribute was set, `undefined` if the update was skipped.
 */
export declare function setAttributeOnlyNeeded(element: Element, name: string, value: string): boolean | undefined

/**
 * Replace the content of an element with the given HTML string.
 *
 * @since Typora v0.9.x
 */
export declare function setWritingContent(element: HTMLElement, html: string): void


/**
 * Called when the window gains focus on Windows & Linux.
 *
 * @since Typora v0.9.x
 * @param param0 Whether to skip restoring the document snapshot.
 * @param param1 Whether to skip refreshing the menu.
 */
export declare function onWindowFocusForNode(param0?: boolean, param1?: boolean): void

/**
 * Called when the window gains focus on macOS.
 *
 * @since Typora v0.11.x
 */
export declare function onWindowFocusForMac(): void

/**
 * Called when the window gains focus.
 *
 * @since Typora v0.9.x
 * @deprecated Removed in Typora v0.11.x, use {@link onWindowFocusForMac} instead.
 */
export declare function onWindowFocus(): void

/**
 * Called when the window loses focus.
 *
 * @since Typora v0.9.x
 */
export declare function onWindowBlur(): "DONE"

/**
 * Called when the window resigns active state on Windows & Linux.
 *
 * @since Typora v0.9.x
 * @returns Whether the window had a document to back up.
 */
export declare function onWindowResignForNode(): Promise<boolean>


/**
 * Called when the system power state changes.
 *
 * @since Typora v1.1.x
 */
export declare function onPowerChange(event: string): void

/**
 * Release an in-progress image capture/print window.
 *
 * @since Typora v0.9.x
 * @param clearNotification Whether to also hide the notification panel.
 */
export declare function releaseCaptureWin_(clearNotification?: boolean): void


/**
 * Remove the `?lastModify=...` cache-busting query from a URL.
 *
 * @since Typora v0.9.x
 */
export declare function removeLastModifyQuery(url?: string): string

/**
 * Append a `?lastModify=...` cache-busting query to a local `file:` URL.
 *
 * @since Typora v1.4.x
 */
export declare function addDateQuery(url: string): string


interface ImageEvent extends Event {
  /** @since Typora v0.9.x */
  target: HTMLImageElement
}

/**
 * Called when an image in the editor finishes loading.
 *
 * @since Typora v0.9.x
 */
export declare function onImageLoadedFunc(event: ImageEvent): void

/**
 * Called when an image in the editor fails to load.
 *
 * @since Typora v0.9.x
 */
export declare function onImageErrorFunc(event: ImageEvent): void

/**
 * Called when an image marked for quick action finishes loading.
 *
 * @since Typora v0.9.x
 */
export declare function onLoadedFuncForQuickAction(event: ImageEvent): void


/**
 * Initialize MathJax configuration before rendering math.
 *
 * @since Typora v1.13.x
 */
export declare function prepareMathJax(): Promise<void>


/**
 * Called after a `<webview>` in the editor has loaded.
 *
 * @since Typora v1.5.x
 */
export declare function loadedWebview(webview: HTMLElement): void

/**
 * Called after an iframe in the editor has loaded.
 *
 * @since Typora v0.9.x
 */
export declare function remoteOnLoad(iframe: HTMLIFrameElement): void

/**
 * Called when a `<video>` in the editor fails to load.
 *
 * @since Typora v0.9.x
 */
export declare function videoOnError(video: HTMLVideoElement): void

/**
 * Refresh an iframe identified by its `guest-id` attribute.
 *
 * @since Typora v0.9.x
 */
export declare function turnOnIframeRefreshTimer(guestId: string, param1?: any): void


interface ShowDialogOptions {
  /** @since Typora v0.11.x */
  title?: string
  /** @since Typora v0.11.x */
  message?: string
  /**
   * HTML content of the dialog body. Takes precedence over `message`.
   * @since Typora v0.11.x
   */
  html?: string
  /**
   * Dialog type, e.g. `"error"`.
   * @since Typora v0.11.x
   */
  type?: string
  /** @since Typora v0.11.x */
  tag?: string
  /** @since Typora v0.11.x */
  leftAlign?: boolean
  /** @since Typora v0.11.x */
  buttons?: string[]
  /** @since Typora v0.11.x */
  helperButtons?: string[]
  /** @since Typora v0.11.x */
  checkbox?: {
    label: string
    state?: boolean
  }
  /** @since Typora v0.11.x */
  backdrop?: boolean | "static"
  /** @since Typora v0.11.x */
  keyboard?: boolean
  /** @since Typora v0.11.x */
  callback?: (buttonIndex: number | null, checkboxState?: boolean | null) => void
}

/**
 * Show a modal dialog.
 *
 * @since Typora v0.11.x
 */
export declare function showDialog(options: ShowDialogOptions): void


interface ShowNotificationOptions {
  /**
   * Auto-hide timeout in milliseconds. Defaults to `10000`.
   * @since Typora v0.9.x
   */
  timeout?: number
  /**
   * Only auto-hide when the document is focused.
   * @since Typora v0.9.x
   */
  checkFocus?: boolean
}

/**
 * Show a notification message above the editor.
 *
 * @since Typora v0.9.x
 * @param message Message text. Treated as HTML when `isHTML` is truthy.
 * @param isHTML Whether `message` contains HTML.
 * @param buttons Button label or labels; the clicked index is passed to `callback`.
 * @param callback Called with the clicked button index.
 * @param options Auto-hide options, or a boolean to only auto-hide when focused.
 * @returns The notification jQuery element.
 */
export declare function showNotification(
  message: string,
  isHTML?: boolean,
  buttons?: string | string[],
  callback?: (index: number) => void,
  options?: boolean | ShowNotificationOptions,
): JQuery<HTMLElement>


/**
 * Called when the current file has been moved/renamed by macOS.
 *
 * @since Typora v0.9.x
 */
export declare function clientHandlerOnPresentationMoved(): void

/**
 * Apply a file rename to the current document.
 *
 * Access in Windows & Linux.
 *
 * @since Typora v0.9.x
 * @param newPath New file path, or empty to mark the document as untitled.
 */
export declare function doApplyRename(newPath?: string): void


type SmartScheduleHandle = [timeoutId: number, idleCallbackId: number | null]

/**
 * Schedule a callback to run after a delay and then during idle time.
 *
 * @since Typora v1.1.x
 */
export declare function requestSmartSchedule(callback: IdleRequestCallback, delay: number, timeout: number): SmartScheduleHandle

/**
 * Cancel a schedule created by {@link requestSmartSchedule}.
 *
 * @since Typora v1.1.x
 */
export declare function cancelSmartSchedule(handle: SmartScheduleHandle): void
