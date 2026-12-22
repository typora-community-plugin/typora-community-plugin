# Changelog

## v2.10.123

- **Sidebar**
  - fix(core/ui/sidebar/search): fix the search panel header and input not being aligned on macOS

- **Workspace**
  - fix(core/ui/components/ui): align the tab close icon with the tab text
  - fix(core/ui/components/menu): fix the tab context menu unexpectedly closing on macOS [#130](https://github.com/typora-community-plugin/typora-community-plugin/issues/130)

## v2.10.120

- **Sidebar**
  - fix(core/ui/sidebar): isolate plugin panels from Typora's native layout, and hide the macOS native title bar when showing plugin panels [#102](https://github.com/typora-community-plugin/typora-community-plugin/issues/102)

- **Workspace**
  - feat(core/ui/statusbar): add a compatible status bar on macOS, supporting plugin status bar items and the `showStatusBar` setting [#129](https://github.com/typora-community-plugin/typora-community-plugin/issues/129)
  - feat(core/ui/statusbar): add a "Toggle Status Bar" command
  - feat(core/ui/layout/sidedock): add a "Toggle Right Sidebar" command
  - feat(core/ui/layout/sidedock): right sidebar tab context menu supports enabling or disabling tabs [#129](https://github.com/typora-community-plugin/typora-community-plugin/issues/129)
  - fix(core/ui/layout/tabs): compare container elements for tab drag-and-drop, and determine the active leaf by child node ownership
  - fix(core/ui): prevent errors when the active leaf or tab node is missing
  - fix(core/ui): align the top of the workspace with the sidebar on macOS
  - refactor(core/ui/layout): adjust styles for file tabs and right sidebar panel tabs

- **Settings**
  - feat(core/config): add an "Open Config Directory" command, and improve the command registration lifecycle when switching configs

- **Developer**
  - feat(types): expand Typora API declarations and add `@since` version annotations
  - fix(core/ui): raise modal and notice layers above the editor toolbar
  - fix(core/ui/editor): use an options object to call `reloadContent()` on Typora 1.1+

- **Plugin Update**
  - [code-folding][]
    - feat: support code folding for more CodeMirror languages
    - fix: decorate after CodeMirror mode definitions to prevent errors

## v2.10.107

- **Sidebar**
  - feat(core/ui/sidebar/file-explorer): file explorer adds a hover "More" button; clicking it opens the context menu [#127](https://github.com/typora-community-plugin/typora-community-plugin/issues/127)

- **Workspace**
  - fix(core/io/vault): fix tab title still showing "Untitled" after saving an untitled document [#128](https://github.com/typora-community-plugin/typora-community-plugin/issues/128)

- **Settings**
  - feat(core/ui/settings/tabs/plugin-manager): add an "Open plugin folder" button to "Installed Plugins", with screen reader announcements for update and uninstall progress by @jprisant [#123](https://github.com/typora-community-plugin/typora-community-plugin/pull/123)
  - feat(core/ui/settings/tabs/plugin-marketplace): show an explanatory label when a plugin does not support the current platform, and add accessible names to platform icons by @jprisant [#124](https://github.com/typora-community-plugin/typora-community-plugin/pull/124)
  - feat(core/ui/settings/tabs/hotkey): support removing hotkeys via keyboard; focus moves to the new tag after recording completes by @jprisant [#125](https://github.com/typora-community-plugin/typora-community-plugin/pull/125)
  - fix(core/ui/settings/modal): locate nav items by tab instead of name, fixing scrambled settings pages for plugins with the same name and failures when names contain quotes by @jprisant [#126](https://github.com/typora-community-plugin/typora-community-plugin/pull/126)
  - fix(core/ui/settings/tabs/plugin-manager): ignore duplicate update and uninstall clicks, and preserve busy state and search filter after re-rendering by @jprisant [#120](https://github.com/typora-community-plugin/typora-community-plugin/pull/120)
  - fix(core/plugin): validate download results before updating, reload plugin instances after replacing files, abort timed-out updates and clean up staging directories
  - refactor(core/ui/settings): plugin marketplace sorts by name by default and shows the "Installed" button
  - refactor(core/plugin): log and show a notice when plugin uninstall fails; keep the plugin on removal failure so it can be retried

## v2.10.97

- fix(core/io): fix plugins failing to load on macOS. by @tommy-amzn [#122](https://github.com/typora-community-plugin/typora-community-plugin/issues/122)

## v2.10.96

- feat(core/io/helper): add a macOS file operation helper client; read and write files through a local helper to reduce repeated authorization dialogs when using Typora v1.14.16 on macOS [#116](https://github.com/typora-community-plugin/typora-community-plugin/issues/116)

- **Settings**
  - feat(core/ui/settings): settings navigation supports keyboard operation and screen readers, and setting items automatically link their headings and descriptions by @jprisant [#118](https://github.com/typora-community-plugin/typora-community-plugin/pull/118)
  - feat(core/ui/settings/tabs/hotkey): the hotkey page groups commands into "Core Commands" and "Plugin Commands", and refreshes the list based on plugin enable state by @jprisant [#119](https://github.com/typora-community-plugin/typora-community-plugin/pull/119)
  - fix(core/ui/settings/tabs/about): clear update badges on navigation and entries after turning off automatic update checks

## v2.10.92

- fix(core): reduce repeated authorization dialogs when using Typora v1.14.16 on macOS [#116](https://github.com/typora-community-plugin/typora-community-plugin/issues/116)
  - feat(core/io/fs): add `isFile()` and `listDirs()` to avoid per-item shell calls on macOS
  - fix(core/io): avoid failures caused by macOS authorization dialogs, and skip config writes when the content is unchanged
  - fix(core/io/logger): skip file logging in development mode on macOS to avoid repeated authorization dialogs
  - perf(core/metadata): index files through the native file tree on macOS instead of relying on shell commands

- **Workspace**
  - fix(core/ui/views/markdown): sync-activate the preview tab after clicking swap; the active tab now shows an indicator line even when the theme provides no border color
  - fix(core/ui/views/markdown): do not reopen detached preview leaves when resetting the workspace, avoiding duplicate tabs
  - fix(core/ui/views/markdown-view): after turning off "Auto Swap", reloading the view no longer re-enables it

- **Developer**
  - feat(core): in development mode, ES5-transpiled plugins can extend core ES6 classes
  - feat(core/vault): add the `file:create` event; newly created files are synced to the metadata cache automatically
  - chore(lint): adopt Biome for unified linting, wired into a husky + lint-staged commit gate
  - chore(core): add an i18n key consistency check to prevent language files from drifting
  - chore(build): root build script now uses pnpm topological order and stops when any package build fails
  - chore(tsconfig): migrate to TS6-compatible compiler options
  - chore(core): exclude development demos and test infrastructure from published type declarations
  - ci: add a CI workflow; the release process now includes audit, lint, type check and test gates

- **Installer**
  - fix(installer/windows): avoid injecting the loader repeatedly; match the userData path against the whole document

## v2.10.86

- **Settings**
  - fix(core/ui/settings/tab/plugin-marketplace): fix the "updatable plugin count" only appearing after clicking "Installed Plugins"

- **Developer**
  - fix(core/ui/components/menu): menu icons now accept elements (e.g. SVG), and fix the positioning of icons and submenu indicators

## v2.10.84

- fix(core): validate GitHub Release information and make version parsing more tolerant, preventing the About page and plugin marketplace from crashing

- **Workspace**
  - fix(core/io): treat an unmounted folder as an empty vault path to prevent metadata from accidentally scanning the working directory

- **Editor**
  - feat(core/ui/editor/markdown-renderer): Markdown preview supports rendering mermaid, sequence and flow charts, and adds an async `renderTo` option
  - fix(core/ui/editor/renderer): preview code blocks support resolving instances outside the workspace

- **Developer**
  - fix(core/ui): add a left sidebar layer and raise the stacking order of popover, modal and notice
  - feat(core/ui): add the `--typ-layer-popover` layer variable, positioned between the editor and modal
  - feat(core/ui/editor): add the `insertMarkdown()` API to insert Markdown at the selection or cursor
  - fix(core/ui/editor): wait for the native context menu to render before invoking plugin menu items
  - fix(core/ui/menu): toggle the context menu via the `show` class, consistent with Typora's native menu
  - fix(core/hotkey): support Cmd shortcuts on macOS
  - refactor(core/plugin-internal): lazy-load test plugins used only in development; do not bundle test plugins in production

- **Plugin Update**
  - [chat][]: support the "Ask AI here" popup window. @XingYujieee [chat#2](https://github.com/typora-community-plugin/typora-plugin-chat/pull/2)

## v2.10.73

- fix(core/ui/sidebar/advanced-search): negated words exclude the whole file; a match anywhere in the body excludes it
- fix(core/ui/sidebar/advanced-search): fix parenthesized groups losing OR semantics
- refactor(core/ui/sidebar/advanced-search): remove the incorrect regex claim from advanced search mode descriptions
- docs(user-guide): rewrite and expand the user guide with new settings, workspace, file views and command palette docs

- **Workspace**
  - refactor(core/ui/layout/floating): set floating window size inline and fix content not filling the window

- **Editor**
  - fix(core/ui/editor/postprocessor): a single HTML post-processor failure no longer interrupts the remaining elements

- **Developer**
  - refactor(core/plugin): rename `registerMarkdownSugguest` to `registerMarkdownSuggest`, keeping a deprecated alias
  - docs(dev-guide): expand and refresh the API documentation in English and Chinese

## v2.10.70

- fix(core/metadata): add concurrency limit to incremental updates to avoid EMFILE
- fix(core/ui/sidebar/search): support tags starting with digits, reject pure numeric tags (e.g. `#100`)
- fix(core/ui/settings/tabs/hotkey): update wording on the hotkey settings page

## v2.10.67

- **Settings**
  - feat(core/ui/settings): add a filter input box to the settings modal sidebar

- **Developer**
  - feat(core/metadata): add provider signature; automatically rebuild the index when the cached signature is inconsistent
  - fix(core/ui/editor/renderer): use a separate cid namespace for preview rendering to avoid conflicts with editor lookups

- **Plugin Update**
  - [tag][]: support displaying tag count

## v2.10.64

- **Settings**
  - fix(core/ui/settings/tab/hotkey): hotkey settings page only lists commands shown in the command palette

- **Developer**
  - fix(core/metadata): fix inability to index any file
  - refactor(core/metadata): emit `index:remove` event when deleting or renaming files

## v2.10.61

- **Installer**
  - fix(installer/windows): always copy plugin files from the script directory on Windows, no longer affected by installed state
  - fix(installer): fix bash installer script writing `<script>` repeatedly and skipping copying. by @asgeirtj [#109](https://github.com/typora-community-plugin/typora-community-plugin/pull/109)

- **Workspace**
  - fix(core): fix startup race causing ribbon and sidebar not to load [#110](https://github.com/typora-community-plugin/typora-community-plugin/issues/110)

- **Developer**
  - feat(core/metadata): metadata providers support configurable merge strategy
  - feat(core/metadata): add provider `unregister` method, `register` returns a dispose function

## v2.10.56

- feat(core/metadata): Metadata API add file change methods (update/remove/rename)
- refactor(core/metadata): keep metadata cache synchronized with file changes
- fix(core/ui/quick-open-panel): recent files cache not updated when opening a file

- **Editor**
  - fix(core/ui/editor/codeblock): fix some code blocks unable to render
  - fix(core/ui/editor/postprocessor): prevent decorated text from being post-processed during IME input

## v2.10.52

- refactor(core/ui): improve border and text color display in dark theme

- **Settings**
  - feat(core/ui/settings/tabs/hotkey): add search functionality to hotkey settings page

## v2.10.50

- feat(command): add "Recent Commands" tracking in command palette, displayed by separator group

- **Settings**
  - refactor(core/ui/settings/tab/about): remove update check delay from About tab

- **Installer**
  - feat(installer): add Typora process check to Windows installer script
  - fix(installer): fix inability to remove `<script>` tag from loader.js in Windows installer script
  - refactor(installer): use junction link pointing to plugins directory in Windows installer, custom installation path no longer requires admin privileges [#105](https://github.com/typora-community-plugin/typora-community-plugin/issues/105)

## v2.10.45

- **Developer**
  - fix(core/ui/editor/postprocessor): fix inability to decorate text in headings and tables

- **New Plugin**
  - [csv][]: CSV file rendering and editing

## v2.10.44

- **Editor**
  - feat(core): support custom protocol URL link handling (e.g., `vscode://`)

- **Developer**
  - feat(core/ui/components/menu): add data-key attribute validation for context menu items

## v2.10.42

- fix(core/ui/components/menu): fix custom menu margin issue

- **Settings**
  - feat(core/ui/settings/tabs/about): add auto update check feature with badge display

- **Developer**
  - feat(core/ui/editor/codeblock): introduce code block language registration and chart rendering support

- **Plugin Updates**
  - [abcjs][]: add syntax highlighting support
  - [kanban][]
    - simplify adding new cards
    - unify tag colors to match the [tag][] plugin styling
    - fix inability to scroll vertically
  - [tag][]: `#tag` syntax highlighting no longer requires wrapping with `<a>`
  - [wavedrom][]: add syntax highlighting support
  - [wikilink][]: `[[wikilink]]` syntax highlighting no longer requires wrapping with `<a>`

## v2.10.39

- **Developer**
  - refactor(core/ui/editor/postprocessor): `HighlightedTextPostprocessor` renamed to `DecoratedTextPostprocessor`

- **New Plugin**
  - [kanban][]: Render Markdown files as an interactive Kanban board.

## v2.10.38

- **Editor**
  - feat(core/ui/editor/postprocessor): add `HighlightedTextPostprocessor` for inline text highlighting
  - feat(core/ui/editor): add editor context menu extension (via `editor-menu` event)

- **Settings**
  - feat(core/ui/settings-modal): settings sidebar tabs support badges (pill); the "Installed Plugins" tab shows the number of updatable plugins ([#103](https://github.com/typora-community-plugin/typora-community-plugin/issues/103)). Thanks to @jprisant ([#99](https://github.com/typora-community-plugin/typora-community-plugin/discussions/99))

- **Developer**
  - refactor(core/plugin-internal/test): extract functional test example from devtools into standalone internal plugin with proper lifecycle management
  - refactor(core/ui/view-manager): add duplicate custom view registration protection

## v2.10.35

- **Metadata**
  - feat(core/metadata): extend metadata providers for image indexing
  - refactor(core/metadata): deep merge (1-layer) metadata results

- **Workspace**
  - refactor(core/ui/layout/workspace-root): route custom view files to workspace instead of native Typora editor

- **Settings**
  - feat(core/ui/settings/tabs-plugin/workspace): add audio/video/image viewer toggle settings

- **Developer**
  - feat(core/io/fs): add `size` field support to macOS filesystem API

## v2.10.33

- **Workspace**
  - feat(core/ui/views/image-view): add ImageView for viewing images in tabs
  - feat(core/ui/views/audio-view): add AudioView for audio playback
  - feat(core/ui/views/video-view): add VideoView for video playback

- **Settings**
  - feat(core/ui/settings/modal): sort plugin settings tabs alphabetically in sidebar

## v2.10.29

- **Settings**
  - fix(core/ui/settings/item): auto-create setting name when adding badge. Fix plugin list not displaying completely

## v2.10.28

- **Settings**
  - feat(core/ui/settings/tabs-plugin/workspace): add "Main Editor Area → Use File Tabs" setting

- **Plugin Marketplace**
  - feat(core/ui/settings/tabs/plugin-marketplace): show current plugin count in the plugin list title

- **New Plugin**
  - [codeblock-runner][]: Run code in codeblocks and display the output.

## v2.10.26

- **Editor**
  - feat(core/ui/editor/postprocessor): code block button group fixed to viewport top (sticky)

- **Plugin Management**
  - fix(core/plugin/manager): checkbox not auto-checked after enabling a plugin update

- **Developer**
  - feat(core/ui/layout/sidedock): trigger `split:resized` event after sidedock resizing ends (consistent with workspace-root version)

- **Plugin Updates**
  - [wikilink][]: support embedding Markdown with syntax `![[wikilink]]`

## v2.10.23

- **Workspace**
  - fix(core/ui/views/markdown-view/md-editor-mode): fix inability to resize when WorkspaceSplit right side is a MarkdownView (editor mode)

- **Developer**
  - feat(core/ui/layout/workspace-root): trigger `split:resized` event after WorkspaceSplit resizing ends

- **New Plugin**
  - [mini-outline][]: Floating outline on the right side of the editor

## v2.10.21

- refactor(core/ui/settings): use `flex-wrap` and `min-width` to improve the flexibility of setting item layout, fixing content wrapping issues when resizing
- refactor(core/ui/settings): optimize prefix/postfix spacing logic to unify the visual gap between prefixes and suffixes
- refactor(core/ui/layout/sidedock): all tab in right sidedock will put in a same tabs

- **Plugin Marketplace**
  - feat(core/ui/settings/tabs/plugin-marketplace): support sorting by update time or download count

- **New Plugin**
  - [git][]: Submit Git commits in Typora

- **Plugin Updates**
  - [chat][]
    - Improve provider and model settings UI
    - Add more built-in providers
  - [templater][]: improve i18n
  - [wikilink][]: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+mouse click to preview the linked file in a floating window

## v2.10.18

- **Plugin Marketplace**
  - feat(core/ui/settings/tabs/plugin-marketplace): add a "View README" button to fetch and render the plugin repository's `README.md`

- **Settings**
  - feat(core/ui/settings/tabs/about): add a changelog viewer to the About settings page
  - feat(core/ui/settings/tab/about): language selector shows localized language names

## v2.10.15

- fix(core/plugin/marketplace): fix issue where plugins released on their first day could not be installed; fall back to GitHub Release API when `newestVersion` and statistics are both missing

## v2.10.14

- fix(core/ui/settings/tabs/plugin-manager): use description in i18n's plugin list

- **Workspace**
  - fix(core/ui/layout/floating): fix content selection when resizing view size

- **New Plugin**
  - [codeblock-previewer-plus][]: Code block preview enhancement plugin

## v2.10.12

- refactor(core/net/github): update GitHub proxy list and reorder fallback proxies

- **Developer**
  - feat(core/command/command-manager): register `core.workspace.floating-split:open-leaf` command
  - feat(core/ui/layout/floating): add window theme with titlebar
  - feat(core/ui/layout/floating): add `closable` mixin with `onClose` support for floating views
  - refactor(core/ui/layout/floating): add `openFloatingLeaf` command & utility function

## v2.10.10

- **Plugin Marketplace**
  - feat(core/plugin/plugin-marketplace): load localized community plugin list
  - refactor(core/ui/settings/tabs/plugin-manager): automatically check for plugin updates when loading the list and derive the latest version from statistics (avoid multiple requests to the GitHub API)
  - fix(core/plugin/plugin-marketplace): strip the `v` prefix when parsing a plugin's latest version to avoid incorrect version comparisons

- **Developer**
  - feat(core/ui/settings/item): add `panel.addSetting()` for the `sidebar` layout context

## v2.10.6

- **Developer**
  - feat(core/ui/settings/item): add a sidebar layout component to the settings modal, refactor the settings modal styles and supplement tests

- **New Plugin**
  - [chat][]: Write notes collaboratively with AI

## v2.10.5

- **Developer**
  - feat(core/os): add cross-platform OS abstraction with browser fallback

## v2.10.4

- **Workspace**
  - feat(core/ui/layout/sidedock): persist right-sidedock width to settings and raise min size to 280px
  - refactor(core/ui/layout/sidedock): hide tab close buttons

## v2.10.2

- **Workspace**
  - fix(core/ui/layout/sidedock): prevent duplicate leaves in `ensureRightSidedockLeaf()`

## v2.10.1

- **Workspace**
  - feat(core/ui/layout/floating): add floating workspace container
  - feat(core/ui/layout/sidedock): add right side dock panel
  - fix(core/ui/layout/split): fix inability to resize split in development environment

## v2.9.18

- fix(core/plugin-internal/manager): do not persist disabled state when uninstalling plugins, ensuring they can be reloaded on next startup

- **Workspace**
  - fix(core/ui/layout/workspace-root): fix inability to interact with the editor area on macOS ([#96](https://github.com/typora-community-plugin/typora-community-plugin/issues/96))
  - fix(core/path): fix tab title not displaying on macOS

- **Developer**
  - feat(core/ui/settings/tabs/about): add "Update" button in debug mode, supporting manual input of Core update package download link for development debugging

## v2.9.14

- fix(core/ui/editor/postprocessor/codeblock): support codeblock postprocessors without workspace
- docs(installer/README): correct macOS installer/uninstaller script names
- docs(releasing): improve release process documentation with automatic packaging notes

## v2.9.13

- **Settings**
  - feat(core/ui/settings/tabs/plugin-marketplace): add plugin last updated date to marketplace card
  - feat(core/ui/settings/tabs/plugin-marketplace): add plugin file size to marketplace card
  - feat(core/ui/settings/tabs/plugin-marketplace): add plugin download count to marketplace card
  - fix(core/ui/settings/tabs/plugin-marketplace): fix duplicate notification after updating plugins
  - fix(core/plugin-manager): handle update check errors, do not interrupt detection loop on failure and show error prompt
  - fix(core/settings): fix cannot save enable/disable config for built-in plugins

- **Documentation**
  - docs: add shortcut key and i18n guides, improve README (include German language support notes)

## v2.9.7

- feat(core/i18n): add German translation and improve English locales

## v2.9.6

- **Workspace**
  - fix(core/ui/layout/workspace-root): can not reopen after closing all tabs

- **Developer**
  - feat(core/ui/statusbar/statistics): add `registerSelectionStatistic()` method to register custom selection count stat row

## v2.9.4

- refactor(settings): migrate settings config to v2

- **Workspace**
  - feat(core/ui/views/markdown-view): switch edit/preview view on click ([#92](https://github.com/typora-community-plugin/typora-community-plugin/issues/92))
  - refactor(ui/settings/tabs): migrate workspace-related configs from "Appearance" settings tab to the built-in "Workspace" plugin settings

- **Plugin Update**
  - [collapsible-section][]
    - feat: add granular enable/disable controls
    - feat: add per-feature glob pattern filtering for file path targeting
    - feat: add frontmatter-based uncollapsableSections / collapsableSections permission filter
  - [footnotes][]
    - fix(reindex): can not reindex

## v2.9.0

- feat(core/ui/statusbar): add **Statistics component** with extensible word-count row registry, cross-stat evaluation via `StatisticContext`, and DOM fallback for built-in stat values
- docs(user-guide): add [Advanced Search](./4c-advanced-search.md) documentation
- docs(user-guide): rewrite and restructure Ribbon (Activity Bar) guide

- **fix(core/ui/sidebar/search)**
  - support hierarchical inline tags like `#foo/sub` in body text
  - use exact match for tag query instead of substring
  - always add `ty-on-search` in onshow to prevent file-explorer overlay
  - bypass AdvancedSearchMode decoration in openGlobalSearch
  - apply negation prefix to quoted phrases
  - match bare words with non-alpha prefix via raw line text
  - support parenthesized groups in query syntax
  - match quoted phrases with punctuation via raw line text
  - support OR operator in query syntax
  - treat multiple bare words as AND query instead of literal phrase
  - batch render search results via rAF to prevent UI freezes
  - prevent progress bar from being compressed by flex layout
  - make global search progress bar work in both modes
  - route negated field queries to hybrid search
  - pass text tokens as separate `-e` flags to ripgrep
  - correct lineNumber for simple-value frontmatter tags
  - show actual frontmatter line text for tag field matches
  - restrict inline `#tag` matching to valid positions
  - deduplicate field matches when appending to existing result item
  - tag query also scans metadata index for frontmatter-only matches
- **fix(core/metadata)**: processFile skips stale mtime check when content is provided
- **fix(core/ui/statusbar)**: prevent double eval() on panel open and add throttle utility
- **docs(dev-guide)**: add [Statistics API](./dev-guide/3-statistics.md) developer guide
- **docs**: reorganize documentation structure, sync en-us with zh-cn

- **New Plugin**
  - [statistics][]:  Display document statistics.

## v2.8.2

- **Developer**
  - refactor(core/ui/sidebar/search): Restore `GlobalSearch.openGlobalSearch()` to its original behavior, with advanced search as a separate new method `GlobalSearch.openAdvancedSearch()`.

- **Plugin Update**
  - [tag][]: support Advanced Search

## v2.8.1

- feat(core/ui/sidebar/search): Add **Advanced Search**, support expressions like `(book film) OR tag:game`
- feat(core/ui/sidebar/search): Add progressbar for searching

## v2.7.7

- feat(core/ui/components/notice): add a new command `Clear all notices`

- **Developer**
  - feat(core/metadata): `index:done` support StickyEvents
  - feat(core/ui/components/notice): add an option `type: info|suceess|warning|error` 
  - feat(core/ui/components/notice): support using `Notice.info|suceess|warning|error` to create `Notice`
  - refactor(core/ui/editor/suggestion): flatten merged suggests when registering suggests with the same trigger text.

- **BREAKING CHANGE**
  - refactor(core/metadata): rename event's names

## v2.7.1

- feat(core/inertnal-plugin): Add **Internal Plugin**
- feat(core/metadata): Add **Metadata API**. Developers can access `app.metadata`.
- fix(core/ui/siderbar): cannot search tag because it cannot use `workspace.getViewByType()` to find the `GlobalSearchView` ([typora-plugin-tag#3](https://github.com/typora-community-plugin/typora-plugin-tag/issues/3))
- refactor(core/ui/settings/appearance): hide the setting of `Show File Tabs (Deprecated)`

- **Plugin Update**
  - [note-refactor][]
    - feat: extract note with manual renaming
  - [note-snippets][]
    - fix: not support snippets with CRLF
    - fix: can not parse snippet's name in the file with CRLF

## v2.5.54

- **Workspace**
  - feat(core/ui/layout/tabs/contextmenu): split tab to right/down on FileTab's contextmenu
  - fix(core/ui/layout/tabs/use-scroll-record): can not recover `scrollTop` sometime
  - fix(core/ui/layout/root): support untitled file (Ctrl+N) ([#87](https://github.com/typora-community-plugin/typora-community-plugin/issues/87))

## v2.5.51

- **Installer**
  - fix(installer/windows): can not copy files successfully

## v2.5.50

- **Installer**
  - fix(installer/windows): can not find `$userDataPath`
- **Developer**
  - feat(rollup-plugin): support importing node.js internal modules

## v2.5.48

- chore: compatible with old version Typora. ([#82](https://github.com/typora-community-plugin/typora-community-plugin/issues/82))

- **Installer**
  - feat: support windows/linux/macOS installer/uninstaller

## v2.5.46

- **Workspace**
  - feat(core/ui/layout/tabs): close the NewTab after opening a markdown tab
  - fix(core/ui/layout/tabs/scroll-record): sometime can not record the scroll of editor ([#80](https://github.com/typora-community-plugin/typora-community-plugin/issues/80))
  - fix(core/ui/layout/root): can not edit markdown after resetting the workspace
  - fix(core/ui/layout/root): opening the deactived MarkdownEditor will open file in the actived SplitView
- **Developer**
  - refactor(core/ui/components/notice): remove `closeable`

## v2.5.42

- **Workspace**
  - fix(core/ui/layout/root): after closing the only file, it cannot be opened again. ([#79](https://github.com/typora-community-plugin/typora-community-plugin/issues/79))
  - fix(core/ui/ribbon): can not set width of the sidebar correctly
- **Developer**
  - feat(core/ui/editor/suggestion): support multiple suggestions with the same trigger text

- **Plugin Update**
  - [collapsible-section][]
    - fix(codeblock): auto fold the empty codeblock

## v2.5.37

- **Workspace**
  - feat(core/ui/workspace/layout/tabs): record tab's scrollTop ([#78](https://github.com/typora-community-plugin/typora-community-plugin/issues/78))
- **Developer**
  - feat(core/ui/workspace/layout/root): new evnet `leaf:will-deactive` `leaf:active`

## v2.5.35

- fix(core/io/vault): event `file:rename` will also emit `file:delete`
- fix(core/ui/workspace/root): can not update tabs after renamed/deleted files

- **Plugin Update**
  - [collapsible-section][]
    - feat: new folded codeblock style `first_line`
  - [footnotes][]
    - feat: use `suggest` to add a footnotes defination
    - fix: can not add footnote defination if suggestions is not empty
  - [templater][]
    - feat: support `openNote` after created a note
    - fix: throw an error because the `AsyncFunction` is transformed to a `Function` by rollup

## v2.5.33

- **UI**
  - fix(core/ui/settings/tabs/marketplace): can not re-show the install button after installation failed

- **New Plugin**
  - [styled-text][]: Decorate the text matching RegExp.

## v2.5.32

- **UI**
  - fix: cannot update a text setting after closing the Settings Modal because it does not lose focus.

- **Workspace**
  - feat(core/ui/view/empty): show blank new tab
  - fix(core/ui/views/empty): show the extra content in a new tab after re-showing the content

- **Plugin Update**
  - [collapsible-section][]: fix: can not auto fold codeblock in EditorView
  - [image-viewer][] fix: compatible with the Workspace API

## v2.5.29

- refactor(core): compatible `String.trimEnd()` with macOS

- **Plugin Update**
  - [markmap][]
    - feat: Use command to `View the editing markdown with Markmap on right`
    - fix: can not write `markmapOptions` in `frontMatter.markmap`
    - fix: can not show the image with `<img>`

## v2.5.28

- **Workspace**
  - feat(core/command): support run command with arguments
  - feat(core/ui/layout): support creating custom view by uri
  - refactor(core/ui): enable Workspace by default
  - fix(core/ui/layout/root): workspace position is not correctly after disabled the ribbon

- **Plugin Update**
  - [codeblock-highlight-mapper][] fix: can not show hightlight for default language
  - [markmap][] fix: can not show the image with `![]()`

## v2.5.24

- **Workspace**
  - fix(core/ui/layout/tabs): right click on new tab will show the contextmenu of the file tabs
  - fix(core/ui/layout/root): can not show the file tabs of the Workspace on macOS

## v2.5.22

- **Workspace**
  - feat(core/ui/editor/postprocessor): support get the code of the codeblock in the preview view's codeblock button

- **Plugin Update**
  - [codeblock-highlight-mapper][]: supported in Workspace's previewer
  - [front-matter][]: fix that can not disable `useUpdated`. by @Veikkkk

## v2.5.20

- **Workspace** 
  - feat(core/ui/editor/renderer): enable postprocessor for preview in MarkdownView

## v2.5.19

- **Workspace** → Markdown Preview
  - feat(core/ui/editor/renderer): support render multi-line LaTex in preview
  - feat(core/ui/editor/postprocessor): support to get the code of the codeblock in the preview view
  - feat(core/ui/editor/postprocessor/html): support to get the containerEl of MarkdownView (including preview view)
  - refactor(core/ui/editor/renderer): use Typora codeblock settings to render preview's codeblock
  - fix(core/ui/editor/renderer): can not show empty line in preview
  - fix(core/ui/layout/root): clicking on the link out of editor will close Typora unexpectly

- **Plugin Update**
  - [collapsible-section][]: compatible with workspace api

## v2.5.13

- **Workspace**
  - fix(core/ui/editor/postprocessor): editor's events will emit previewer's postprocessors
  - fix(core/ui/editor/postprocessor): open any file (includes previewer) will emit editor's postprocessors

## v2.5.11

- **Workspace**
  - fix(core/ui/views/markdown): `#write` width is larger than `content` [#69](https://github.com/typora-community-plugin/typora-community-plugin/issues/69)

## v2.5.10

- feat(installer): find Typora installation postion from registry. by @Veikkkk
- fix(core/ui): can not show all search panel when showing sidebar on macOS

## v2.5.8

- **Workspace**
  - fix(core/ui/layout/tabs): can not close the only tab by contextmenu

## v2.5.7

- feat(core/net): can switch the downloader
- fix(core/net): can not support redirecting
- fix(core/export): can not export html/pdf

## v2.5.4

- fix(core/ui/editor/preprocessor): can not process note before saving it

## v2.5.3

- **Workspace**
  - feat(core/ui/layout/tabs): seperate deactive/opened/actived tab
  - fix(core/ui/layout/views/markdown): can not open NewTab after closed the only one tab
  - fix(core/ui/layout): lost activeLeaf after split view

## v2.5.1

- **Workspace**
  - fix(core/ui/views/markdown): can not open file correctly

## v2.5.0

- feat(core/ui/layout): Add **Workspace API**, supports SplitView

## v2.4.1

- feat(core/export-manager): Support using **Export API** to modify the exported HTML.
- chore(core/net): Display more explicit error messages for network requests.

- **Plugin Update**
  - [templater][]: Template directory supports absolute paths
  - [wavedrom][]: Render graphics to the exported HTML

## v2.3.41

- fix(core/ui/components/menu): menu item can not be shown when clicking on whitespace in file explorer
- fix(core/ui/components/menu): submenu position is not correctly if a divider is in front of it

## v2.3.39

- feat(core/ui/components/menu): support internal contextmenu
- feat(core/ui/worlspace): support custom `file-menu`
- feat(core/ui/components/menu): support submenu

## v2.3.36

- feat(installer): support user installed Typora
- feat(common/events): add `getEventNames()` for plugin-trigger

- **New Plugin**
  - [trigger][]: Set a trigger for the command to execute automatically.

- **Plugin Update**
  - [markmap][]: custom options
  - [front-matter][]: Focused Time

## v2.3.34

- fix: can not install plugin from marketplace on macOS

## v2.3.33

- **New Plugin**
  - [templater][]: 
    - feat: create notes from templates
    - fix: can not handle Front Matter
    - fix: can not merge Front Matter when pasting content from template

- **Plugin Update**
  - [code-folding][]:
    - fix: can not fold code on linux
    - fix: can not fold ruby & sql
  - [collapsible-section][]
    - feat: fold/unfold h1~h6 & plain quoteblock by command

## v2.3.32

- feat(core/ui/quick-open): support input-box & quick-pick like vscode
- fix(core/ui/ribbon): can not open app settings on macOS ([#36](https://github.com/typora-community-plugin/typora-community-plugin/issues/36))

## v2.3.30

- fix(core/ui/component/notice): can not setCloseable before setMessage
- fix(core/ui/editor/string-mask): can not handle `<direct-link>`

## v2.3.28

- feat(core/ui/components): closeable notice
- feat(core/ui/editor/suggest): support custom suggest type
- feat(core/ui/editor/suggest): support triggering suggestions in the inline syntax
- refactor(core/ui/editor): expose api to get/set md

- **Plugin Update**
  - [footnotes][]: 
    - feat: footnote marker suggestion
    - fix: wrong order of re-indexing footnotes

## v2.3.24

- fix(core/ui/editor/html-mask): can not parse arrow `<-`
- fix(core/ui/editor/html-mask): can not parse not-tag text like `<a\n`

- **New Plugin**
  - [footnotes][]: Re-index the numerical footnotes.

## v2.3.22

- fix(core/ui/tabs): throws error when event 'file:delete' emited
- fix(core/ui/tabs): can not rename tab

- **Plugin Update**
  - [collapsible-section][]
    - feat: collapsible codeblock
    - feat: collapsible callout
  - [image-viewer][]
    - feat: click the image wrapped in html to preview the image
  - [wikilink][]
    - fix: not cache all file path
    - fix: file cache emit too much event after switched folder
    - fix: can not use suggestion

## v2.3.20

- fix(core/ui/settings/tabs/marketplace): throw error if `app.plugin.marketplace` loading slowly on macOS

## v2.3.19

- fix(core/ui/ribbon): lost active status when clicked settings buton
- fix(core/ui/ribbon): throw error when hide ribbon
- fix(core/ui/sidebar): no active any ribbon after lauched Typora

## v2.3.16

- fix(core/ui/ribbon): can not show ribbon after hided it
- fix(core/ui/sidebar): when sidebar is hidden, we can not show it by clicking the non-active ribbon button
- refactor(core/ui/components/editable-table): new style of editing row

## v2.3.13

- ~~fix(core/ui/ribbon): can not show ribbon after hided it~~
- fix(core/ui/editor/link): add `.md` if filepath has extension

## v2.3.11

- feat(croe/ui/editor): support markdown path without extension

## v2.3.10

- refactor(core/plugin): expose new API to register MarkdownEditor events & sugguest

## v2.3.9

- fix(core/app): can not open link with chinese
- fix(core/app): can not open non-absolute path without prefix `.`
- fix(core/app): can not open link wrapped with `<>`

## v2.3.6

- fix(core/ui/tab/plugin-manager): can not refresh list atfer uninstall & reinstall plugin
- fix(core/app): can not open link with anchor

## v2.3.4

- fix(core/ui/components/tabs): can not "close other tabs" & "close right tabs"

## v2.3.3

- fix(core/io/config): can not switch from global settings to vault settings

## v2.3.2

- refactor(core/ui): decouple controllors from ui views
- fix(core/io/config): can not load global settings if it has not vault settings
- chore(core,loader): set `loader.json`'s `debug` property to `true`, so that we can print logs for debugging

- **New Plugin**
  - [wavedrom][]: Use Wavedrom in codeblock

## v2.2.22

- fix(core/io/config): can not load i18n correctly

## v2.2.21

- fix(core/ui): layout problem on Windows/Linux from v2.2.20

## v2.2.20

- fix(core/ui): layout problem on macOS

## v2.2.19

- refactor(core/ui/settings): settings modal header shows it is gloabl or vault
- fix(core/io/config): can switch to current settings in command panel

## v2.2.17

- fix(core/commands): can not unbind hotkey
- fix(core/ui/tabs): lost tab after renamed file

## v2.2.15

- fix(core/ui/tabs): having gap in fullscreen on macOS
- fix(core/ui/commands): can not show all commands if too many commands

## v2.2.13

- fix(core/ui/settings): border disapear when fullscreen
- ~~fix(core/ui/tabs): having gap in fullscreen on macOS~~

## v2.2.11

- fix(core/io/vault): can not handle file change event on macOS
- fix(core/ui/tabs): having gap between header and tabs on macOS
- refactor(core/ui): unify indicator's width (active ribbon, active file, active tab)

## v2.2.8

- pref(core): speed up in macOS
- refactor(core/ui/ribbon): icon's stroke lighter

## v2.2.6

- fix(core): can not run in macOS

## v2.2.5

- fix(core/commands): show useless command "Open command panel" in command panel
- fix(core/ui/components/menu): width is not enough in English

- **Plugin Update**
  - [note-snippets][]
    - fix: can not load snippets form global settings

## v2.2.3

- fix(core/io/config): can not save global settings

## v2.2.2

- feat(core/io/config): support global settings

- **BREAKING CHANGE**
  - refactor(core/io/vault): remove `vault.readConfigJson()` and `vault.writeConfigJson()`

- **Plugin Update**
  - [collapsible-section][]
    - feat: can disable automatic codeblock folding when manual folding is supported
    - feat: automatically fold codeblock only when the number of code lines exceeds the limit

## v2.1.4

- fix(core/command/manager): failed to unregister command

## v2.1.3

- fix(core/command/manager): after changed vault, not reset user's hotkey
- fix(core/settings): listener failed will stop other listeners and setting's save
- fix(core/ui/components): save settings useless when mouse up
- fix(core/ui/quick-open-panel): miss registering event listener disposer

- **New Plugin**
  - [image-viewer][]: View all the images in the current Markdown.

- **Plugin Update**
  - [drakmode][]
    - fix: revert color of multi-media
    - fix: not compatible with plugin-image-viewer
  - [front-matter][]
    - feat: can disable adding prop `created` or `updated`
    - feat: can add property's names automatically
  - [image-location][]
    - feat: Resolve Front Matter `typora-root-url` relative to the vault's root
    - feat: Image Upload Command supports instruction `${vault}`
    - feat: Simplify the image's absolute path to relative path from vault root

## v2.0.20

- fix(core/locales/i18n): can not try to load next locale file if first locale file failed to load

## v2.0.19

- fix(core/plugin/manager): switch folder will change enabled plugins settings
- fix(core/ui/sidebar/search): `openGlobalSearch()` can not active ribbon

- **Plugin Update**
  - [codeblock-highlight-mapper][]: speed up non-mapped codeblock render

## v2.0.17

- fix(core/ui/sidebar): can not disable showing unsupported files

- **Plugin Update**
  - [tag][]: In tag panel, click tag's search button can jump to search panel and search it.

## v2.0.15

- fix(core/ui/sidebar): drop file will open it unexpectedly

## v2.0.14

- fix(core/ui/sidebar): file tree can not show unspported files in sometime

- **Plugin Update**
  - [collapsible-section][]
    - feat(codeblock): support using fold/unfold all codeblocks from command panel
    - fix(codeblock): After unfolding all, then scroll down. Some codeblock is still folded.
    - fix(codeblock): create a new codeblock will fold it

## v2.0.13

- feat(core/ui/ribbon): active ribbon button after click
- fix(core/ui/sidebar): can not click same button to toggle sidebar
- fix(core/component/draggable): can drag el with middle/right mouse button
- fix(core/ui/tabs): can not switch tab when click the file extension
- fix(core/ui/editor): creating new line or changing text style can not emit 'edit' event

- **New Plugin**
  - [code-folding][]: Make your codes foldable.
  - [image-location][]: Resolve image's location relative to vault's root.

- **Plugin Update**
  - [codeblock-highlight-mapper][]: Re-implements plugin so that it will not modfiy markdown
  - [collapsible-section][]: collapsible table
  - [drakmode][]: status bar button

## v2.0.8

- feat(core/plugin): support api to add status bar item
- feat(core/ui/tabs): support hide file extension of file tab
- feat(core/ui/tabs): click file tab with middle mouse button to close tab
- feat(core/ui/tabs): close active tab with contextmenu

- **New Plugin**
  - [drakmode][]: Dark Mode

## v2.0.4

- **New Plugin**
  - [abcjs][]: ABC Music Notation

## v2.0.0

- feat(core/ui/siderbar/search): keep search results

## v2.0.0-beta.37

- feat(core/ui/tabs): limit max-width of tab
- feat(core/ui/tabs): close current tab will open sibling tab (#5)

## v2.0.0-beta.36

- feat(core/net): reset github proxy when it removed

## v2.0.0-beta.33

- enhance compoatibility with macOS

## v2.0.0-beta.26

- feat(core/setting/tab/plugin-manager): show progress of checking for updates

## v2.0.0-beta.24

- feat(core/plugin): check all plugins for update
- feat(core/settings/tab/plugin-marketplace): reload plugin list button

## v2.0.0-beta.22

- feat(core/ui/ribbon): support drag to re-order button
- feat(core/ui/ribbon): suport show/hide button

## v2.0.0-beta.19

- feat(core/settings): setting migration

## v2.0.0-beta.15

- feat(core/plugin): update plugin

## v2.0.0-beta.14

- feat(core/plugin): not enable plugin which need higher core's version

## v2.0.0-beta.11

- feat(core/settings/tab/plugin): search plugins
- feat(core/settings/tab/about): custom display language
- feat(core/settings/tab/about): update `core` in about setting tab

## v2.0.0-beta.10

- feat(core/ui/quick-open-panel): open file in current window
- feat(core): ignore file

## v2.0.0-beta.9

- feat(core/component/notice): add notice

## v2.0.0-beta.7

- feat(core/ui/sidebar/file-explorer): show not supported file
- feat(core/ui/editor): open markdown link in current window
- feat(core/settings/tab/plugin-manager): show how many plugins installed
- feat(core/ui/sidebar/search): show search result full path

## v2.0.0-beta.6

- feat(core/plugin/marketplace): add github proxy `ghproxy`

## v2.0.0-beta.5

- feat(core/plugin): support uninstall plugin



[abcjs]: https://github.com/typora-community-plugin/typora-plugin-abcjs

[chat]: https://github.com/typora-community-plugin/typora-plugin-chat

[codeblock-copy-button]:https://github.com/typora-community-plugin/typora-plugin-codeblock-copy-button

[codeblock-highlight-mapper]: https://github.com/typora-community-plugin/typora-plugin-codeblock-highlight-mapper

[codeblock-previewer-plus]: https://github.com/typora-community-plugin/typora-plugin-codeblock-previewer-plus

[codeblock-runner]: https://github.com/typora-community-plugin/typora-plugin-codeblock-runner

[code-folding]: https://github.com/typora-community-plugin/typora-plugin-code-folding

[collapsible-section]: https://github.com/typora-community-plugin/typora-plugin-collapsible-section

[csv]: https://github.com/typora-community-plugin/typora-plugin-csv

[drakmode]: https://github.com/typora-community-plugin/typora-plugin-darkmode

[footnotes]: https://github.com/typora-community-plugin/typora-plugin-footnotes

[front-matter]: https://github.com/typora-community-plugin/typora-plugin-front-matter

[git]: https://github.com/typora-community-plugin/typora-plugin-git

[image-location]: https://github.com/typora-community-plugin/typora-plugin-image-location

[image-viewer]: https://github.com/typora-community-plugin/typora-plugin-image-viewer

[kanban]: https://github.com/typora-community-plugin/typora-plugin-kanban

[markmap]: https://github.com/typora-community-plugin/typora-plugin-markmap

[mini-outline]: https://github.com/typora-community-plugin/typora-plugin-mini-outline

[note-refactor]: https://github.com/typora-community-plugin/typora-plugin-note-refactor

[note-snippets]: https://github.com/typora-community-plugin/typora-plugin-note-snippets

[statistics]: https://github.com/typora-community-plugin/typora-plugin-statistics

[styled-text]: https://github.com/typora-community-plugin/typora-plugin-styled-text

[tag]: https://github.com/typora-community-plugin/typora-plugin-tag

[templater]: https://github.com/typora-community-plugin/typora-plugin-templater

[trigger]: https://github.com/typora-community-plugin/typora-plugin-trigger

[wavedrom]: https://github.com/typora-community-plugin/typora-plugin-wavedrom

[wikilink]: https://github.com/typora-community-plugin/typora-plugin-wikilink
