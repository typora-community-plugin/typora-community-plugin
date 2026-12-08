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
  autoComplete: AutoComplete
  brush: Brush
  diagrams: Diagram
  docMenu: DocMenu
  EditHelper: EditHelper
  export: Export
  fences: Fences
  focusCid: string
  imgEdit: ImageEdit
  /** Whether an IME composition is currently active. */
  isIME: boolean
  library: Library
  localSettingBridge: LocalSettingBridge
  nodeMap: NodeMap
  quickOpenPanel: QuickOpenPanel
  selection: Selection
  sourceView: SourceView
  stylize: Stylize
  tableEdit: TableEdit
  undo: Undo
  UserOp: TUserOp
  wordCount: WordCount
  /** Editor writing area `div#write` */
  writingArea: HTMLElement

  getNode(cid: string): Node

  findElemById(cid: string): JQuery<HTMLElement>

  /**
   * Get current note's markdown string.
   */
  getMarkdown(): string

  reset(markdown: string): void
  tryOpenLink($el: JQuery, param1?: boolean): void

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

type SidebarTab = 'file-tree' | 'file-list' | 'outline' | ''

interface Library {

  fileList: FileListView
  fileTree: FileTreeView
  fileSearch: FileSearchView

  getActiveTab(): SidebarTab

  getDelegate(): FileListView | FileTreeView

  isFileTabShown(): boolean
  isOutlineShown(): boolean
  isSidebarShown(): boolean

  toggleSidebar(): void
  show(tab?: SidebarTab): void
  showSidebar(e?: any, t?: any): void
  hideSidebar(e?: any): void

  onFileChanges(arg0:
    Array<{ type: "created" | "removed", path: string, isDir: boolean } | { type: "rename", newPath: string, oldPath: string, isDir: boolean }>
  ): void

  /**
   * @param normalizedPath If path are not normalized, it may judge as different vault and open a new window to load the file.
   * @param callback When it call, writting area DOM is not prepared
   */
  openFile(normalizedPath: string, callback?: Function): void

  refreshPanelCommand(): void

  setSidebarWidth(width: number, saveInSettings: boolean): void

  /**
   * Switch sidebar view.
   */
  switch(view: SidebarTab, param1?: boolean): void
}

interface FileListView {
  onChangeForMac(e: any): void
  onChangeForWin(filepath: string, isChangeType: boolean, n: any[]): void
}

interface FileTreeView {
  expandNode($el: JQuery, filepath: string, callback: Function): void
  renderNode(file: TFile, notSort?: boolean): JQuery

  onChangeForMac(e: any): void
  onChangeForWin(filepath: string, t: any[], type?: "add" | "change" | "unlink"): void
  onRemoveFile(filepath: string, parentFolder?: TFile): void
}

interface TFile {
  name: string
  path: string
  fetched: boolean
  isDirectory: boolean
  isFile: boolean
  isOpen: boolean
  lastModified: Date
  /** sub directories */
  subdir: TFile[]
  /** sub files */
  content: TFile[]
}


interface FileSearchView {
  caseSensitive: boolean
  wholeWord: boolean
  /**
   * @since Typora v1.4.x
   */
  useRegexp: boolean

  clearSearch(): void
  clearContentHighlight(): void
  hide(): void
  hideSearch(param0?: boolean): void
  isActive(): boolean
  search(query: string): void
  searchByMac(query: string): void
  searchByNode(query: string): void
  buildRpArgs(query: string): string[]
  show(): void
  showSearch(param0?: boolean): void

  endCount: 0 | 1 | 2
  curError: string

  onSearchUpdate(p0: string, p1?: any, p2?: any): void
  onSearchUpdate(jsonLines: string, p1: undefined, p2: undefined): void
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


export declare function getCodeMirrorMode(lang: string, arg1?: boolean, arg2?: boolean): string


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
