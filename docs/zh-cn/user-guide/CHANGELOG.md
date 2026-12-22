# 更新日志

## v2.10.123

- **侧栏**
  - fix(core/ui/sidebar/search): 修复 macOS 下搜索面板标题与输入框未对齐的问题

- **工作区**
  - fix(core/ui/components/ui): 对齐标签关闭图标与标签文字
  - fix(core/ui/components/menu): 修复标签页的右键菜单在 macOS 下意外关闭的问题 [#130](https://github.com/typora-community-plugin/typora-community-plugin/issues/130)

## v2.10.120

- **侧栏**
  - fix(core/ui/sidebar): 隔离插件面板与 Typora 原生布局，显示插件面板时隐藏 macOS 原生标题栏 [#102](https://github.com/typora-community-plugin/typora-community-plugin/issues/102)

- **工作区**
  - feat(core/ui/statusbar): macOS 新增兼容状态栏，支持插件状态栏项目与 `showStatusBar` 设置 [#129](https://github.com/typora-community-plugin/typora-community-plugin/issues/129)
  - feat(core/ui/statusbar): 新增「切换状态栏」命令
  - feat(core/ui/layout/sidedock): 新增「切换右侧栏」命令
  - feat(core/ui/layout/sidedock): 右侧栏标签右键菜单支持启用或禁用标签页 [#129](https://github.com/typora-community-plugin/typora-community-plugin/issues/129)
  - fix(core/ui/layout/tabs): 标签拖放改为比较容器元素，并按子节点归属确定活动叶子
  - fix(core/ui): 防止活动叶子与标签节点缺失时出错
  - fix(core/ui): 对齐 macOS 下工作区顶部与侧栏
  - refactor(core/ui/layout): 调整文件标签、右侧栏面板标签样式

- **设置**
  - feat(core/config): 新增「打开配置目录」命令，并改进配置切换时的命令注册生命周期

- **开发者**
  - feat(types): 扩充 Typora API 声明并添加 `@since` 版本标注
  - fix(core/ui): 提升 modal 与 notice 层级至编辑器工具栏之上
  - fix(core/ui/editor): Typora 1.1+ 使用选项对象调用 `reloadContent()`

- **插件更新**
  - [code-folding][]
    - feat: 支持更多 CodeMirror 语言的折叠功能
    - fix: 在 CodeMirror 模式定义后再进行装饰，以防止抛错

## v2.10.107

- **侧栏**
  - feat(core/ui/sidebar/file-explorer): 文件管理新增悬停「更多」按钮，点击打开上下文菜单 [#127](https://github.com/typora-community-plugin/typora-community-plugin/issues/127)

- **工作区**
  - fix(core/io/vault): 修复保存未命名文档后标签标题仍为 Untitled 的问题 [#128](https://github.com/typora-community-plugin/typora-community-plugin/issues/128)

- **设置**
  - feat(core/ui/settings/tabs/plugin-manager): 「已安装插件」新增「打开插件目录」按钮，并支持屏幕阅读器播报更新与卸载进度 by @jprisant [#123](https://github.com/typora-community-plugin/typora-community-plugin/pull/123)
  - feat(core/ui/settings/tabs/plugin-marketplace): 插件不支持当前平台时给出说明标签，平台图标补充无障碍名称 by @jprisant [#124](https://github.com/typora-community-plugin/typora-community-plugin/pull/124)
  - feat(core/ui/settings/tabs/hotkey): 支持用键盘移除快捷键，录制完成后焦点移到新标签 by @jprisant [#125](https://github.com/typora-community-plugin/typora-community-plugin/pull/125)
  - fix(core/ui/settings/modal): 按标签页而非名称定位导航项，修复同名插件设置页错乱与名称含引号时失效 by @jprisant [#126](https://github.com/typora-community-plugin/typora-community-plugin/pull/126)
  - fix(core/ui/settings/tabs/plugin-manager): 忽略重复的更新与卸载点击，重绘后保留忙碌状态与搜索筛选 by @jprisant [#120](https://github.com/typora-community-plugin/typora-community-plugin/pull/120)
  - fix(core/plugin): 更新前校验下载结果，替换文件后重新加载插件实例，超时更新中止并清理暂存目录
  - refactor(core/ui/settings): 插件市场默认按名称排序，并显示「已安装」按钮
  - refactor(core/plugin): 卸载插件失败时记录并弹出提示，移除失败保留插件以便重试

## v2.10.97

- fix(core/io): 修复在 macOS 下无法加载插件的问题 by @tommy-amzn [#122](https://github.com/typora-community-plugin/typora-community-plugin/issues/122)

## v2.10.96

- feat(core/io/helper): 新增 macOS 文件操作助手客户端，通过本地助手读写文件减少在 macOS 中使用 Typora v1.14.16 时反复弹出授权对话框 [#116](https://github.com/typora-community-plugin/typora-community-plugin/issues/116)

- **设置**
  - feat(core/ui/settings): 设置导航支持键盘操作与屏幕阅读器，设置项自动关联标题与说明 by @jprisant [#118](https://github.com/typora-community-plugin/typora-community-plugin/pull/118)
  - feat(core/ui/settings/tabs/hotkey): 快捷键页将命令分为「核心命令」与「插件命令」，并按插件启停状态刷新列表 by @jprisant [#119](https://github.com/typora-community-plugin/typora-community-plugin/pull/119)
  - fix(core/ui/settings/tabs/about): 关闭自动检查更新后清除导航与条目上的更新角标

## v2.10.92

- fix(core): 减少在 macOS 中使用 Typora v1.14.16 时反复弹出授权对话框 [#116](https://github.com/typora-community-plugin/typora-community-plugin/issues/116)
  - feat(core/io/fs): 新增 `isFile()`、`listDirs()`，macOS 下避免逐项 shell 调用
  - fix(core/io): 避免 macOS 授权弹窗导致的失败，并跳过内容无变化的配置写入
  - fix(core/io/logger): macOS 开发模式跳过文件日志，避免反复弹出授权对话框
  - perf(core/metadata): macOS 下通过原生文件树索引文件，不再依赖 shell 命令

- **工作区**
  - fix(core/ui/views/markdown): 点击交换后同步激活预览标签页，主题未提供边框色时活动标签也有指示线
  - fix(core/ui/views/markdown): 重置工作区时不再重新打开已分离的预览叶子，避免出现重复标签页
  - fix(core/ui/views/markdown-view): 关闭「自动交换」后，重新加载视图不会再自动启用

- **开发者**
  - feat(core): 开发模式支持 ES5 转译插件继承核心 ES6 类
  - feat(core/vault): 新增 `file:create` 事件，新建文件自动同步到元数据缓存
  - chore(lint): 引入 Biome 统一 lint，并接入 husky + lint-staged 提交门禁
  - chore(core): 新增 i18n key 一致性检查，防止语言文件漂移
  - chore(build): 根构建脚本改用 pnpm 拓扑顺序，任一包构建失败即停止
  - chore(tsconfig): 迁移到 TS6 兼容的编译选项
  - chore(core): 发布的类型声明排除开发演示与测试基础设施
  - ci: 新增 CI 工作流，发布流程加入审计、lint、类型检查与测试门禁

- **安装脚本**
  - fix(installer/windows): 避免重复注入 loader，按完整文档匹配 userData 路径

## v2.10.86

- **设置**
  - fix(core/ui/settings/tab/plugin-marketplace): 修复点击“已安装插件”才显示“可更新插件数量”的问题

- **开发者**
  - fix(core/ui/components/menu): 菜单图标支持传入元素（如 SVG），并修正图标与子菜单指示器的定位

## v2.10.84

- fix(core): 校验 GitHub Release 信息并增强版本号解析容错，避免关于页与插件市场崩溃

- **工作区**
  - fix(core/io): 未挂载文件夹时按空仓库路径处理，避免 metadata 误扫工作目录

- **编辑器**
  - feat(core/ui/editor/markdown-renderer): Markdown 预览支持渲染 mermaid、sequence 与 flow 图表，并新增异步 `renderTo` 选项
  - fix(core/ui/editor/renderer): 预览代码块支持解析工作区之外的实例

- **开发者**
  - fix(core/ui): 新增左侧边栏层级，并提升 popover、modal、notice 的层叠顺序
  - feat(core/ui): 新增 `--typ-layer-popover` 层级变量，位于编辑器与 modal 之间
  - feat(core/ui/editor): 新增 `insertMarkdown()` API，支持在选区或光标处插入 Markdown
  - fix(core/ui/editor): 等待原生右键菜单渲染后再调用插件菜单项
  - fix(core/ui/menu): 通过 `show` class 切换右键菜单，与 Typora 原生菜单一致
  - fix(core/hotkey): 支持 macOS 的 Cmd 快捷键
  - refactor(core/plugin-internal): 延迟加载仅开发环境使用的测试插件，生产环境不打包测试插件

- **插件更新**
  - [chat][]: 支持「在此处询问 AI」弹出窗口。 @XingYujieee [chat#2](https://github.com/typora-community-plugin/typora-plugin-chat/pull/2)

## v2.10.73

- fix(core/ui/sidebar/advanced-search): 否定词按整文件排除，正文任意位置命中即排除该文件
- fix(core/ui/sidebar/advanced-search): 修复括号分组丢失 OR 语义的问题
- refactor(core/ui/sidebar/advanced-search): 高级搜索模式说明移除对正则表达式的错误描述
- docs(user-guide): 重写并扩充用户指南，新增设置、工作区、文件视图与命令面板文档

- **工作区**
  - refactor(core/ui/layout/floating): 浮动窗口尺寸改为内联设置，并修复内容未填满的问题

- **编辑器**
  - fix(core/ui/editor/postprocessor): 单个 HTML 后处理器异常不再中断其余元素

- **开发者**
  - refactor(core/plugin): `registerMarkdownSugguest` 更名为 `registerMarkdownSuggest`，保留弃用别名
  - docs(dev-guide): 扩充并刷新中英文 API 文档

## v2.10.70

- fix(core/metadata): 增量更新增加并发限制，避免 EMFILE
- fix(core/ui/sidebar/search): 支持以数字开头的标签，拒绝纯数字标签（如 `#100`）
- fix(core/ui/settings/tabs/hotkey): 快捷键设置页更新文案

## v2.10.67

- **设置**
  - feat(core/ui/settings): 设置弹窗侧边栏新增筛选输入框

- **开发者**
  - feat(core/metadata): 新增提供者签名，缓存签名不一致时自动重建索引
  - fix(core/ui/editor/renderer): 预览渲染使用独立 cid 命名空间，避免与编辑器查找冲突

- **插件更新**
  - [tag][]: 支持显示标签数量

## v2.10.64

- **设置**
  - fix(core/ui/settings/tab/hotkey): 快捷键设置页仅列出在命令面板中显示的命令

- **开发者**
  - fix(core/metadata): 修复无法索引任何文件的问题
  - refactor(core/metadata): 删除或重命名文件时发送 `index:remove` 事件

## v2.10.61

- **安装脚本**
  - fix(installer/windows): Windows 下始终从脚本目录复制插件文件，不再受已安装状态影响
  - fix(installer): 修复 bash 安装脚本重复写入 `<script>` 并跳过复制的问题。by @asgeirtj [#109](https://github.com/typora-community-plugin/typora-community-plugin/pull/109)

- **工作区**
  - fix(core): 修复启动竞态导致功能区与侧边栏未加载 [#110](https://github.com/typora-community-plugin/typora-community-plugin/issues/110)

- **开发者**
  - feat(core/metadata): 元数据提供者支持可配置的合并策略
  - feat(core/metadata): 新增提供者 `unregister` 方法，`register` 返回 dispose 函数

## v2.10.56

- feat(core/metadata): Metadata API 新增文件变更方法（update/remove/rename）
- refactor(core/metadata): 保持元数据缓存与文件变更同步
- fix(core/ui/quick-open-panel): 打开文件时没有更新“最近打开”缓存

- **编辑器**
  - fix(core/ui/editor/codeblock): 修复部分代码块无法渲染的问题
  - fix(core/ui/editor/postprocessor): 防止 IME 输入期间装饰文本被后处理

## v2.10.52

- refactor(core/ui): 暗色主题下优化边框与文字颜色的显示效果

- **设置**
  - feat(core/ui/settings/tabs/hotkey): 快捷键设置页新增搜索功能

## v2.10.50

- feat(command): 命令面板新增“最近命令”追踪，按分隔组展示

- **设置**
  - refactor(core/ui/settings/tab/about): 移除"关于"标签页的检查更新延迟

- **安装脚本**
  - feat(installer): Windows 安装脚本新增 Typora 进程检查
  - fix(installer): Windows 安装脚本修复无法移除 loader.js 的 `<script>` 标签
  - refactor(installer): Windows 安装脚本改用 junction link 指向 plugins 目录，自定义安装位置的 Typora 不需要管理员权限安装插件 [#105](https://github.com/typora-community-plugin/typora-community-plugin/issues/105)

## v2.10.45

- **开发者**
  - fix(core/ui/editor/postprocessor): 修复在标题、表格中无法装饰文本的问题

- **新增插件**
  - [csv][]: CSV 文件渲染与编辑

## v2.10.44

- **编辑器**
  - feat(core): 支持自定义协议 URL 链接处理（如 `vscode://` 等）

- **开发者**
  - feat(core/ui/components/menu): 右键菜单项新增 data-key 属性验证

## v2.10.42

- fix(core/ui/components/menu): 修复自定义菜单边距问题

- **设置**
  - feat(core/ui/settings/tabs/about): 新增自动检查更新功能

- **开发者**
  - feat(core/ui/editor/codeblock): 引入代码块语言注册与图表渲染支持

- **插件更新**
  - [abcjs][]: 支持语法高亮
  - [kanban][]
    - 简化新增卡片的操作
    - 标签统一为 [tag][] 的配色
    - 修复不能垂直滚动的问题
  - [tag][]: `#tag` 语法高亮不再需要包裹 `<a>`
  - [wavedrom][]: 支持语法高亮
  - [wikilink][]: `[[wikilink]]` 语法高亮不再需要包裹 `<a>`

## v2.10.39

- **开发者**
  - refactor(core/ui/editor/postprocessor): `HighlightedTextPostprocessor` 重命名为 `DecoratedTextPostprocessor`

- **新增插件**
  - [kanban][]: 渲染 Markdown 文件为交互式看板

## v2.10.38

- **设置**
  - feat(core/ui/settings-modal): 设置侧栏标签支持徽章（pill），“已安装插件”标签显示可更新插件数量([#103](https://github.com/typora-community-plugin/typora-community-plugin/issues/103))。感谢 @jprisant ([#99](https://github.com/typora-community-plugin/typora-community-plugin/discussions/99))

- **开发者**
  - feat(core/ui/editor): 新增编辑器右键菜单扩展（通过 `editor-menu` 事件）
  - feat(core/ui/editor/postprocessor): 新增 `HighlightedTextPostprocessor`，支持内联文本高亮
  - refactor(core/ui/view-manager): 添加自定义视图重复注册保护
  - refactor(core/plugin-internal/test): 将功能测试示例从 devtools 抽离为独立内部插件，支持正常生命周期管理

## v2.10.35

- **元数据**
  - feat(core/metadata): 扩展 metadata providers 以支持图片索引
  - refactor(core/metadata): deep merge（1 层）metadata 结果

- **工作区**
  - refactor(core/ui/layout/workspace-root): 自定义视图文件路由到 workspace 而非 Typora 原生编辑器

- **设置**
  - feat(core/ui/settings/tabs-plugin/workspace): 新增音频/视频/图片查看器的开关设置项

- **开发者**
  - feat(core/io/fs): macOS 文件系统补充 `size` 字段支持

## v2.10.33

- **工作区**
  - feat(core/ui/views/image-view): 新增 ImageView，支持在标签页中查看图片
  - feat(core/ui/views/audio-view): 新增 AudioView，支持音频播放
  - feat(core/ui/views/video-view): 新增 VideoView，支持视频播放

- **设置**
  - feat(core/ui/settings/modal): 侧栏的插件设置标签按字母顺序排序

## v2.10.29

- **设置**
  - fix(core/ui/settings/item): 添加徽章时自动创建设置名称。修复插件列表无法完整显示的问题

## v2.10.28

- **设置**
  - feat(core/ui/settings/tabs-plugin/workspace): 新增“主编辑器区域 → 使用文件标签页”设置项

- **插件市场**
  - feat(core/ui/settings/tabs/plugin-marketplace): 插件列表标题显示当前插件数量

- **新增插件**
  - [codeblock-runner][]: 运行代码块中的代码并显示输出。

## v2.10.26

- **编辑器**
  - feat(core/ui/editor/postprocessor): 代码块按钮组固定视口顶部（sticky）

- **插件管理**
  - fix(core/plugin/manager): 更新插件后启用复选框未自动勾选

- **开发者**
  - feat(core/ui/layout/sidedock): 侧栏调整大小结束后触发 `split:resized` 事件（与 workspace-root 中的版本一致）

- **插件更新**
  - [wikilink][]: 支持使用语法 `![[wikilink]]` 嵌入 Markdown

## v2.10.23

- **工作区**
  - fix(core/ui/views/markdown-view/md-editor-mode): 修复 WorkspaceSplit 右侧 是 MarkdownView（编辑器模式）时，无法调整大小的问题

- **开发者**
  - feat(core/ui/layout/workspace-root): WorkspaceSplit 调整大小结束后触发 `split:resized` 事件

- **新增插件**
  - [mini-outline][]: 编辑器右侧的浮动大纲

## v2.10.21

- refactor(core/ui/settings): 使用 `flex-wrap` 和 `min-width` 改善设置项布局弹性，修复调整大小时的内容换行问题
- refactor(core/ui/settings): 优化 prefix/postfix 间距逻辑，统一前缀与后缀之间的视觉间隔
- refactor(core/ui/layout/sidedock): 右侧栏的所有标签放到同一个标签组中

- **插件市场**
  - feat(core/ui/settings/tabs/plugin-marketplace): 支持按更新时间或下载量排序

- **新增插件**
  - [git][]: 在 Typora 中提交 Git commit

- **插件更新**
  - [chat][]
    - 完善供应商和模型设置界面
    - 添加更多内置供应商
  - [templater][]: 完善 i18n
  - [wikilink][]: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+鼠标单击 在浮动窗口中预览链接的文件

## v2.10.18

- **插件市场**
  - feat(core/ui/settings/tabs/plugin-marketplace): 新增“查看 README”按钮，获取并渲染插件仓库的 `README.md`

- **设置**
  - feat(core/ui/settings/tabs/about): “关于”设置页新增“更新日志”查看器
  - feat(core/ui/settings/tab/about): 语言选择器显示本地化的语言名称

## v2.10.15

- fix(core/plugin/marketplace): 修复首日发布的插件无法安装的问题，在 `newestVersion` 和统计数据均缺失时回退到 GitHub Release API

## v2.10.14

- fix(core/ui/settings/tabs/plugin-manager): 多语言插件列表使用 description 字段显示描述信息

- **工作区**
  - fix(core/ui/layout/floating): 修复调整视图大小时同时会选中内容的问题

- **新增插件**
  - [codeblock-previewer-plus][]: 代码块预览增强插件

## v2.10.12

- refactor(core/net/github): 更新 GitHub 代理列表，调整 fallback 代理顺序

- **开发者**
  - feat(core/command/command-manager): 注册 `core.workspace.floating-split:open-leaf` 命令
  - feat(core/ui/layout/floating): 新增带标题栏的 window 主题
  - feat(core/ui/layout/floating): 新增 `closable` 混入，支持浮动视图 `onClose` 回调
  - refactor(core/ui/layout/floating): 新增 `openFloatingLeaf` 命令与工具函数

## v2.10.10

- **插件市场**
  - feat(core/plugin/plugin-marketplace): 加载本地化的社区插件列表
  - refactor(core/ui/settings/tabs/plugin-manager): 加载列表时自动检查插件更新，并从统计数据推导最新版本（避免多次请求 Github API）
  - fix(core/plugin/plugin-marketplace): 解析插件最新版本时去除 `v` 前缀，避免版本号比较错误

- **开发者**
  - feat(core/ui/settings/item): `sidebar` 布局上下文新增 `panel.addSetting()`

## v2.10.6

- **开发者**
  - feat(core/ui/settings/item): 设置弹出框新增侧边栏布局组件，重构设置弹窗样式并补充测试

- **新增插件**
  - [chat][]: 和 AI 协作编写笔记

## v2.10.5

- **开发者**
  - feat(core/os): 新增跨平台 OS 抽象层，支持浏览器环境回退

## v2.10.4

- **工作区**
  - feat(core/ui/layout/sidedock): 右侧边栏宽度持久化到设置，最小宽度提升至 280px
  - refactor(core/ui/layout/sidedock): 隐藏侧边栏标签页的关闭按钮

## v2.10.2

- **工作区**
  - fix(core/ui/layout/sidedock): 避免多次调用 `ensureRightSidedockLeaf()` 会创建重复视图

## v2.10.1

- **工作区**
  - feat(core/ui/layout/floating): 新增浮动工作区容器
  - feat(core/ui/layout/sidedock): 新增右侧边栏面板
  - fix(core/ui/layout/split): 修复开发环境下无法调整分割区大小的问题

## v2.9.18

- fix(core/plugin-internal/manager): 卸载插件时不持久化禁用状态，确保下次启动时能重新加载

- **工作区**
  - fix(core/ui/layout/workspace-root): 修复 macOS 无法操作编辑区的问题 ([#96](https://github.com/typora-community-plugin/typora-community-plugin/issues/96))
  - fix(core/path): 修复 macOS 标签页标题无法显示的问题

- **开发者**
  - feat(core/ui/settings/tabs/about): 新增调试模式下的"更新"按钮，支持手动输入 Core 更新包下载链接进行开发调试

## v2.9.14

- fix(core/ui/editor/postprocessor/codeblock): 支持非工作区环境下的代码块后处理器
- docs(installer/README): 修正 macOS 安装/卸载脚本名称
- docs(releasing): 完善发布流程，新增自动打包说明

## v2.9.13

- **设置**
  - feat(core/ui/settings/tabs/plugin-marketplace): 插件市场卡片新增插件更新日期信息
  - feat(core/ui/settings/tabs/plugin-marketplace): 插件市场卡片新增插件文件大小信息
  - feat(core/ui/settings/tabs/plugin-marketplace): 插件市场卡片新增插件下载量统计信息
  - fix(core/ui/settings/tabs/plugin-marketplace): 修复更新插件后出现重复提示通知的问题
  - fix(core/plugin-manager): 处理更新检查错误，失败时不中断检测循环并显示错误提示
  - fix(core/settings): 修复无法保存内置插件的 启用/禁用 配置的问题

- **文档**
  - docs: 添加快捷键和 i18n 指南，完善 README（含德国語言支持说明）

## v2.9.7

- feat(core/i18n): 新增德语翻译，完善英语本地化

## v2.9.6

- **工作区**
  - fix(core/ui/layout/workspace-root): 关闭所有标签页后无法重新打开

- **开发者**
  - feat(core/ui/statusbar/statistics): 新增 `registerSelectionStatistic()` 方法，允许注册自定义选中词统计行

## v2.9.4

- refactor(settings): 迁移 settings 配置文件到 v2 版本

- **工作区**
  - feat(core/ui/views/markdown-view): 点击自动切换编辑/预览视图 ([#92](https://github.com/typora-community-plugin/typora-community-plugin/issues/92))
  - refactor(ui/settings/tabs): 将工作区相关配置从“外观”配置页迁移到内置插件“工作区”配置页

- **插件更新**
  - [collapsible-section][]
    - feat: 新增细粒度的启用/禁用控制
    - feat: 支持按功能的 glob 模式过滤，精确匹配文件路径
    - feat: 基于 frontmatter 的 uncollapsableSections / collapsableSections 权限过滤
  - [footnotes][]
    - fix(reindex): 修复无法重新编号的问题

## v2.9.0

- feat(core/ui/statusbar): 新增 **统计组件（Statistics）**，支持可扩展的词数行注册、通过 `StatisticContext` 进行跨统计项评估，以及内置统计值的 DOM 回退方案
- docs: 新增 [高级搜索](./4c-advanced-search.md) 文档
- docs: 重写并重构 Ribbon（活动栏）指南

- **fix(core/ui/sidebar/search)**
  - 支持正文中的层级内联标签如 `#foo/sub`
  - tag 查询改用精确匹配而非子串匹配
  - onshow 中始终添加 `ty-on-search`，防止文件资源管理器遮挡
  - 在 openGlobalSearch 中绕过 AdvancedSearchMode 装饰
  - 对引号短语应用否定前缀
  - 通过原始行文本匹配带非字母前缀的裸词
  - 支持查询语法中的括号分组
  - 通过原始行文本匹配含标点的引号短语
  - 支持查询语法中的 OR 运算符
  - 将多个裸词视为 AND 查询而非字面短语
  - 通过 rAF 批量渲染搜索结果，防止 UI 冻结
  - 防止进度条被 Flex 布局压缩
  - 使全局搜索进度条在两种模式下均可工作
  - 路由否定字段查询到混合搜索
  - 向 ripgrep 传递文本令牌作为独立的 `-e` 参数
  - 修正简单值 frontmatter tag 的 lineNumber
  - 显示 tag 字段匹配的实际 frontmatter 行文本
  - 限制内联 `#tag` 匹配仅在有效位置生效
  - 追加到已有结果项时去重字段匹配
  - tag 查询还扫描元数据索引以匹配仅含 frontmatter 的文件
- **fix(core/metadata)**: processFile 在提供 content 时跳过过时的 mtime 检查
- **fix(core/ui/statusbar)**: 防止面板打开时双重 eval()，并添加节流工具函数
- **docs(dev-guide)**: 新增 [Statistics API](./dev-guide/3-statistics.md) 开发文档
- **docs**: 重组文档结构，en-us 与 zh-cn 同步

- **新增插件**
  - [statistics][]: 显示文档统计信息。

## v2.8.2

- **开发者**
  - refactor(core/ui/sidebar/search): 恢复 `GlobalSearch.openGlobalSearch()` 为原行为，高级搜索作为单独的新方法 `GlobalSearch.openAdvancedSearch()`

- **插件更新**
  - [tag][]: 支持高级搜索

## v2.8.1

- feat(core/ui/sidebar/search): 添加 **高级搜索**，支持如 `(书籍 电影) OR tag:游戏` 的表达式
- feat(core/ui/sidebar/search): 添加搜索进度条

## v2.7.7

- feat(core/ui/components/notice): 添加新命令 `关闭所有提示信息`

- **开发者**
  - feat(core/metadata): `index:done` 支持粘性事件
  - feat(core/ui/components/notice): 添加一个配置项 `type: info|suceess|warning|error`
  - feat(core/ui/components/notice): 支持使用静态方法 `Notice.info|suceess|warning|error` 创建 `Notice`
  - refactor(core/ui/editor/suggestion): 注册相同触发词的输入建议（自动完成）时，扁平化合并的输入建议

- **BREAKING CHANGE**
  - refactor(core/metadata): 重命名事件名

## v2.7.1

- feat(core/inertnal-plugin): 添加 **内置插件**
- feat(core/metadata): 添加 **Metadata API**，开发者可以通过 `app.metadata` 访问。
- fix(core/ui/siderbar): 不能使用 `workspace.getViewByType()` 查找 `GlobalSearchView` 实例，导致 tag 插件无法搜索标签 ([typora-plugin-tag#3](https://github.com/typora-community-plugin/typora-plugin-tag/issues/3))
- refactor(core/ui/settings/appearance): 隐藏废弃选项 `显示文件标签页`

- **插件更新**
  - [note-refactor][]
    - feat: 支持提取笔记时重命名
  - [note-snippets][]
    - fix: 不支持使用 CRLF 作为换行符的笔记片段
    - fix: 不能从使用 CRLF 作为换行符的笔记片段中解析触发词名称

## v2.5.54

- **工作区**
  - feat(core/ui/layout/tabs/contextmenu): 文件标签页右键菜单支持“在 右侧/下方 打开”
  - fix(core/ui/layout/tabs/use-scroll-record): 有时不能恢复滚动条位置
  - fix(core/ui/layout/root): 支持未命名文件 (Ctrl+N) ([#87](https://github.com/typora-community-plugin/typora-community-plugin/issues/87))

## v2.5.51

- **安装脚本**
  - fix(installer/windows): 复制文件不成功

## v2.5.50

- **安装脚本**
  - fix(installer/windows): 无法正确提取 `$userDataPath`
- **开发者**
  - feat(rollup-plugin): 支持使用 `import` 导入 Node.js 内置模块

## v2.5.48

- chore: 兼容旧版本 Typora ([#82](https://github.com/typora-community-plugin/typora-community-plugin/issues/82))

- **安装脚本**
  - feat: 支持 windows/linux/macOS 安装/卸载 脚本

## v2.5.46

- **工作区**
  - feat(core/ui/layout/tabs): 打开 Markdown 后关闭 NewTab
  - fix(core/ui/layout/tabs/scroll-record): 修复有时候不能记录编辑器滚动条位置的问题 ([#80](https://github.com/typora-community-plugin/typora-community-plugin/issues/80))
  - fix(core/ui/layout/root): 修复“重置工作区”后不能编辑文件的问题
  - fix(core/ui/layout/root): 修复在分栏情况下，打开非活动的编辑器 Tab 会在活动的预览分栏中打开 Tab 的问题
- **开发者**
  - refactor(core/ui/components/notice): 移除 Notice 的 `closeable` 属性（现在 Notice 是必须可关闭的）

## v2.5.42

- **工作区**
  - fix(core/ui/layout/root): 关闭唯一一个文件后，无法再次打开。([#79](https://github.com/typora-community-plugin/typora-community-plugin/issues/79))
  - fix(core/ui/ribbon): 不能正确调整侧栏宽度的问题
- **开发者**
  - feat(core/ui/editor/suggestion): 支持多个相同的触发文本的输入建议（自动完成）

- **插件更新**
  - [collapsible-section][]
    - fix(codeblock): 修复自动折叠空代码块的问题

## v2.5.37

- **工作区**
  - feat(core/ui/workspace/layout/tabs): 记录文件标签的滚动条位置 ([#78](https://github.com/typora-community-plugin/typora-community-plugin/issues/78))
- **开发者**
  - feat(core/ui/workspace/layout/root): 新增事件 `leaf:will-deactive` `leaf:active`

## v2.5.35

- fix(core/io/vault): 事件 `file:rename` 同时会触发 `file:delete`
- fix(core/ui/workspace/root): 文件 重命名/删除 不能更新文件标签

- **插件更新**
  - [collapsible-section][]
    - feat: 折叠代码块的新样式 `first_line`
  - [footnotes][]
    - feat: 使用自动完成添加脚注定义
    - fix: 修复自动完成建议为空时不能添加脚注定义的问题
  - [templater][]
    - feat: 创建笔记之后支持打开
    - fix: 修复 rollup 转译 `AsyncFunction` 为 `Function` 后导致抛出错误

## v2.5.33

- **视图**
  - fix(core/ui/settings/tabs/marketplace): 安装失败后不显示安装按钮

- **新增插件**
  - [styled-text][]: 为匹配正则表达式的文本添加临时样式

## v2.5.32

- **视图**
  - fix: 修复关闭设置对话框后，不能更新文本类型的设置项（因为输入框没有失去焦点）的问题

- **工作区**
  - feat(core/ui/view/empty): 支持修改设置，现在可以显示空白的新标签页
  - fix(core/ui/views/empty): 重新显示新标签页时，重复渲染其内容

- **插件更新**
  - [collapsible-section][]: 修复在编辑视图无法自动折叠代码的问题
  - [image-viewer][]: 兼容 Workspace API


## v2.5.29

- refactor(core): 在 macOS 为 `String.trimEnd()` 添加兼容

- **插件更新**
  - [markmap][]
    - feat: 使用命令 `在右侧打开正在编辑的 Markdown 的 Markmap 视图`
    - fix: 支持在 Markdown 文件 `frontMatter.markmap` 写入 markmap 配置
    - fix: 修复不能使用语法 `<img>` 显示图片的问题

## v2.5.28

- **工作区**
  - feat(core/command): 运行命令时支持传参
  - feat(core/ui/layout): 支持通过 URI 创建自定义视图
  - refactor(core/ui): 默认启用工作区
  - fix(core/ui/layout/root): 修复禁用活动栏后工作区位置不正确的问题

- **插件更新**
  - [codeblock-highlight-mapper][]: 修复默认语言高亮不正确的问题
  - [markmap][] 修复不能使用语法 `![]()` 显示图片的问题

## v2.5.24

- **工作区**
  - fix(core/ui/layout/tabs): 修复右键“New Tab”内容区会打开标签栏右键菜单的问题
  - fix(core/ui/layout/root): 修复无法在 macOS 显示工作区的文件标签栏的问题

## v2.5.22

- **工作区**
  - feat(core/ui/editor/postprocessor): 代码块按钮支持从预览视图中获取代码

- **插件更新**
  - [codeblock-highlight-mapper][]: 支持工作区预览视图
  - [front-matter][]: 修复不能正确禁用 `updated` 属性的问题. by @Veikkkk


## v2.5.20

- **工作区** 
  - feat(core/ui/editor/renderer): 为预览视图启用后处理器

## v2.5.19

- **工作区** → Markdown 预览
  - feat(core/ui/editor/renderer): 支持在预览视图渲染多行 LaTex
  - feat(core/ui/editor/postprocessor/codeblock): 支持从预览视图中的代码块获取代码
  - feat(core/ui/editor/postprocessor/html): 支持获取编辑/预览视图的根元素
  - refactor(core/ui/editor/renderer): 使用 Typora 代码块设置渲染预览视图中的代码块
  - fix(core/ui/editor/renderer): 修复预览视图不能显示空行的问题
  - fix(core/ui/layout/root): 修复点击工作区中的网络链接导致 Typora 闪退的问题

- **插件更新**
  - [collapsible-section][]: 兼容工作区API

## v2.5.13

- **工作区**
  - fix(core/ui/editor/postprocessor): 编辑器事件会额外触发预览视图的后处理器
  - fix(core/ui/editor/postprocessor): 打开任意文件（包括新增的预览视图）会触发编辑器的后处理器

## v2.5.11

- **工作区**
  - fix(core/ui/views/markdown): `#write` 宽度大于 `content`，无法完整显示内容 [#69](https://github.com/typora-community-plugin/typora-community-plugin/issues/69)

## v2.5.10

- feat(installer): 从注册表查找 Typora 安装路径。by @Veikkkk
- fix(core/ui): 在 macOS 中打开侧栏时，不能显示完整的搜索面板

## v2.5.8

- **工作区**
  - fix(core/ui/layout/tabs): 不能通过右键菜单关闭唯一的 Tab

## v2.5.7

- feat(core/net): 支持切换下载器
- fix(core/net): 不支持重定向
- fix(core/export): 不能导出 html/pdf

## v2.5.4

- fix(core/ui/editor/preprocessor): 无法在保存前还原笔记

## v2.5.3

- **工作区**
  - feat(core/ui/layout/tabs): 区分 非活动的/打开的/活动的 标签
  - fix(core/ui/layout/views/markdown): 关闭唯一一个标签后，不能打开新标签页
  - fix(core/ui/layout): 分屏后丢失活动的标签

## v2.5.1

- **工作区**
  - fix(core/ui/views/markdown): 无法正确打开文件

## v2.5.0

- feat(core/ui/layout): 添加 **Workspace API**，支持分屏

## v2.4.1

- feat(core/export-manager): 支持使用 **Export API** 修改导出的 HTML。
- chore(core/net): 显示更明确的网络请求的错误信息。

- **插件更新**
  - [templater][]: 模板目录支持绝对路径
  - [wavedrom][]: 渲染图形到导出的 HTML

## v2.3.41

- fix(core/ui/components/menu): 修复点击文件侧栏空白处，右键菜单项不能展示的问题
- fix(core/ui/components/menu): 修复父菜单项前面有分割线或隐藏菜单项时，子菜单定位不准的问题

## v2.3.39

- feat(core/ui/components/menu): 支持自定义内部上下文菜单
- feat(core/ui/worlspace): 支持自定义文件管理器上下文菜单 `file-menu`
- feat(core/ui/components/menu): 支持级联上下文菜单

## v2.3.36

- feat(installer): 支持单用户安装的 Typora
- feat(common/events): 为插件 Trigger 提供 `getEventNames()`

- **新增插件**
  - [trigger][]: 为命令设置一个触发器，以自动执行。

- **插件更新**
  - [markmap][]: 自定义配置
  - [front-matter][]: 笔记聚焦时间统计

## v2.3.34

- fix: 在 macOS 不能从插件市场安装插件

## v2.3.33

- **新增插件**
  - [templater][]: 从模板创建笔记
    - feat: 从模板创建笔记
    - fix: 无法处理 Front Matter 的问题
    - fix: 从模板粘贴内容到当前笔记时，无法合并 Front Matter 的问题

- **插件更新**
  - [code-folding][]:
    - fix: 修复在 Linux 下不能折叠代码的问题
    - fix: 修复不能折叠 ruby & sql 的问题
  - [collapsible-section][]
    - feat: 使用命令窗口折叠/展开 h1~h6 标题 & 单纯引用块

## v2.3.32

- feat(core/ui/quick-open): 支持类 vscode 的 input-box & quick-pick
- fix(core/ui/ribbon): 修复在 macOS 下不能打开 APP 设置地问题 ([#36](https://github.com/typora-community-plugin/typora-community-plugin/issues/36))

## v2.3.30

- fix(core/ui/component/notice): 修复不能在 setMessage 之前 setCloseable 的问题
- fix(core/ui/editor/string-mask): 修复不能处理 `<direct-link>` 语法的问题

## v2.3.28

- feat(core/ui/components): 可关闭的提示信息
- feat(core/ui/editor/suggest): 支持自定义条目的类型（原本支持文本，现在也支持对象）
- feat(core/ui/editor/suggest): 支持在子语法内触发建议（原本只支持纯文本，内联语法被 Typora 格式化后无法识别）
- refactor(core/ui/editor): 暴露获取/设置 md 的 API

- **插件更新**
  - [footnotes][]: 
    - feat: 支持脚注标记（`[^` 触发）的自动完成
    - fix: 修复可能标号错误的问题

## v2.3.24

- fix(core/ui/editor/html-mask): 不能解析箭头 `<-`
- fix(core/ui/editor/html-mask): 不能解析非 html 标签，如 `<a\n`

- **新增插件**
  - [footnotes][]: 重新编号数字脚注

## v2.3.22

- fix(core/ui/tabs): 事件 'file:delete' 被触发时报错
- fix(core/ui/tabs): 重命名文件后不能重命名标签页

- **插件更新**
  - [collapsible-section][]
    - feat: 折叠/展开 引用块
    - feat: 折叠/展开 标注块
  - [image-viewer][]
    - feat: 包裹在 HTML 中的图片，点击时可以查看大图
  - [wikilink][]
    - fix: 修复不能缓存所有路径的问题
    - fix: 修复切换目录后触发太多事件的问题
    - fix: 修复有时不能使用输入建议的问题

## v2.3.20

- fix(core/ui/settings/tabs/marketplace): 在 macOS `app.plugin.marketplace` 调用可能先于创建的问题

## v2.3.19

- fix(core/ui/ribbon): 点击设置按钮丢失激活状态
- fix(core/ui/ribbon): 启动时隐藏 ribbon 会抛出错误
- fix(core/ui/sidebar): 启动后没有激活默认按钮

## v2.3.16

- fix(core/ui/ribbon): 修复关闭活动栏后不能再次显示的问题
- fix(core/ui/sidebar): 侧栏折叠时，点击非激活的 ribbon 无法显示侧栏
- refactor(core/ui/components/editable-table): 编辑中的行有更好的样式

## v2.3.13

- ~~fix(core/ui/ribbon): 修复关闭活动栏后不能再次显示的问题~~
- fix(core/ui/editor/link): 修复添加给有后缀文件添加 `.md` 的问题

## v2.3.11

- feat(croe/ui/editor): 超链接支持无后缀文件名时自动添加 `.md` 后缀，作为 Markdown 打开（类似 Obsidian）。默认关闭

## v2.3.10

- refactor(core/plugin): 暴露新 API 来注册 MarkdownEditor 事件 & 输入建议

## v2.3.9

- fix(core/app): 修复不能打开中文链接的问题
- fix(core/app): 修复不能打开前缀不为 `.` 的相对链接的问题
- fix(core/app): 修复不能打开被 `<>` 包裹的链接的问题

## v2.3.6

- fix(core/ui/tab/plugin-manager): 修复卸载再重新安装插件后，无法显示该插件的问题
- fix(core/app): 修复无法打开带锚点的超链接的问题

## v2.3.4

- fix(core/ui/components/tabs): 修复不能“关闭其他标签”和“关闭右侧标签”的问题

## v2.3.3

- fix(core/io/config): 修复不能从全局设置切换到本地配置的问题

## v2.3.2

- refactor(core/ui): 解耦控制器和 UI 视图
- fix(core/io/config): 修复启动后首次加载配置时，无法加载全局配置的问题
- chore(core,loader): 支持修改 `loader.json` 的 debug 属性为 `true` 打印用于调试的日志

- **新增插件**
  - [wavedrom][]: 在多行代码块中使用 Wavedrom

## v2.2.22

- fix(core/io/config): 修复不能正确加载语言文件的问题

## v2.2.21

- fix(core/ui): 修复来自 v2.2.20 的 Windows/Linux 下的布局问题

## v2.2.20

- fix(core/ui): 修复 macOS 下的布局问题

## v2.2.19

- refactor(core/ui/settings): 设置对话框显示它是全局还是本地配置
- fix(core/io/config): 命令面板中显示切换到当前配置的无用命令

## v2.2.17

- fix(core/commands): 修复不能解绑默认快捷键的问题
- fix(core/ui/tabs): 重命名文件后 Tab 丢失的问题

## v2.2.15

- fix(core/ui/tabs): 修复在 macOS 全屏下头部标题和文件标签页之间存在空隙的问题
- fix(core/ui/commands): 命令列表过长时，无法完全展示

## v2.2.13

- fix(core/ui/settings): 修复全屏时边框线消失的问题
- ~~fix(core/ui/tabs): 修复在 macOS 全屏下头部标题和文件标签页之间存在空隙的问题~~

## v2.2.11

- fix(core/io/vault): 修复在 macOS 不能触发文件变更事件的问题
- fix(core/ui/tabs): 修复在 macOS 头部标题和文件标签页之间存在空隙的问题
- refactor(core/ui): 统一活动指示器的宽度（活动 Ribbon、活动文件、活动 Tab）

## v2.2.8

- pref(core): 提高在 macOS 上的性能
- refactor(core/ui/ribbon): 活动栏图标更小、线条更细

## v2.2.6

- fix(core): 修复不能在 macOS 上使用的问题

## v2.2.5

- fix(core/commands): 从命令面板中隐藏“打开命令面板”的命令
- fix(core/ui/components/menu): 英文菜单项宽度不足

- **插件更新**
  - [note-snippets][]
    - fix: 修复不能从全局设置中加载笔记片段的问题

## v2.2.3

- fix(core/io/config): 修复不能保存全局设置的问题

## v2.2.2

- feat(core/io/config): 支持全局设置

- **破坏性变更**
  - refactor(core/io/vault): 移除方法 `vault.readConfigJson()` 和 `vault.writeConfigJson()`

- **插件更新**
  - [collapsible-section][]
    - feat: 保留手动折叠同时，支持禁用自动折叠
    - feat: 代码行数超过限制时才自动折叠

## v2.1.4

- fix(core/command/manager): 反注册命令失败的问题

## v2.1.3

- fix(core/command/manager): 改变目录后，没有重置所有用户快捷键的问题
- fix(core/settings): 监听器抛出异常后，阻止设置保存和其他监听器执行的问题
- fix(core/ui/components): 修复抬起鼠标时，会触发保存设置的问题
- fix(core/ui/quick-open-panel): 缺少注册事件监听器销毁回调的问题

- **新增插件**
  - [image-viewer][]: 查看当前文档所有图片。

- **插件更新**
  - [drakmode][]
    - fix: 反转了多媒体颜色的问题
    - fix: 不兼容 [image-viewer][] 的问题
  - [front-matter][]
    - feat: 禁用自动插入 `created` 或 `updated`
    - feat: 为新笔记自动插入指定字段名
  - [image-location][]
    - feat: 相对于当前笔记目录的根目录解析 Front Matter 属性 `typora-root-url`
    - feat: 图片上传命令，支持占位符 `${vault}`（它会被解析为当前笔记目录的根路径）
    - feat: 插入图片时，简化图片绝对路径为相对于 当前笔记目录的根目录 的相对路径

## v2.0.20

- fix(core/locales/i18n): 修复在加载失败后不能再次尝试加载下一个语言文件的问题

## v2.0.19

- fix(core/plugin/manager): 切换笔记目录会修改插件启用状态
- fix(core/ui/sidebar/search): `openGlobalSearch()` 不能激活 Ribbon 按钮

- **插件更新**
  - [codeblock-highlight-mapper][]: 加快没有映射的代码块的渲染速度

## v2.0.17

- fix(core/ui/sidebar): 启用“显示不支持的文件”后不能禁用

- **插件更新**
  - [tag][]: 在插件面板中点击搜索按钮，跳转到搜索面板搜索该标签

## v2.0.15

- fix(core/ui/sidebar): 拖放文件会意外地使用 Typora 打开它

## v2.0.14

- fix(core/ui/sidebar): 修复文件树有时不能显示不支持的文件的问题

- **插件更新**
  - [collapsible-section][]
    - 支持通过命令面板折叠/展开所有代码块
    - 修复展开所有代码块后，新展示的代码块仍然折叠的问题
    - 修复新增的代码块会被折叠的问题

## v2.0.13

- feat(core/ui/ribbon): 点击 Ribbon 时高亮
- fix(core/ui/sidebar): 修复点击同一个 Ribbon 按钮时，不能折叠/展开侧栏的问题
- fix(core/component/draggable): 修复可以使用非左键拖动 Ribbon 的问题
- fix(core/ui/tabs): 修复点击到 Tab 的文件扩展名时，不能切换 Tab 的问题
- fix(core/ui/editor): 修复创建新行不触发 edit 事件的问题

- **新增插件**
  - [code-folding][]: 代码折叠
  - [image-location][]: 相对于当前笔记目录的根目录解析图片路径

- **插件更新**
  - [codeblock-highlight-mapper][]: 改变实现方式，不需要修改 Markdown 就可以实现高亮
  - [collapsible-section][]: 支持折叠表格
  - [drakmode][]: 添加状态栏按钮

## v2.0.8

- feat(core/plugin): 提供 API 来支持添加状态栏按钮
- feat(core/ui/tabs): 支持隐藏文件扩展名
- feat(core/ui/tabs): 中键点击文件标签可以关闭标签
- feat(core/ui/tabs): 使用右键菜单关闭当前标签

- **新增插件**
  - [drakmode][]: 暗黑模式

## v2.0.4

- **新增插件**
  - [abcjs][]: ABC记谱法

## v2.0.0

- feat(core/ui/siderbar/search): 保留搜索面板的搜索结果

## v2.0.0-beta.37

- feat(core/ui/tabs): 限制文件标签的最大宽度
- feat(core/ui/tabs): 支持关闭当前文件标签，然后自动打开相邻标签 (#5)

## v2.0.0-beta.36

- feat(core/net): Github 代理被移除后，自动重置

## v2.0.0-beta.33

- 增强对 macOS 的兼容性

## v2.0.0-beta.26

- feat(core/setting/tab/plugin-manager): 显示检查所有插件更新的进度

## v2.0.0-beta.24

- feat(core/plugin): 检查所有插件更新
- feat(core/settings/tab/plugin-marketplace): 插件市场新增刷新插件列表的按钮

## v2.0.0-beta.22

- feat(core/ui/ribbon): 活动栏按钮支持拖动
- feat(core/ui/ribbon): 活动栏按钮支持显示/隐藏

## v2.0.0-beta.19

- feat(core/settings): 配置迁移

## v2.0.0-beta.15

- feat(core/plugin): 支持更新插件

## v2.0.0-beta.14

- feat(core/plugin): 如果 core 版本过低，不启用插件

## v2.0.0-beta.11

- feat(core/settings/tab/plugin): 插件列表中搜索插件
- feat(core/settings/tab/about): 新增自定义显示语言
- feat(core/settings/tab/about): 新增在“关于”中更新 core 的按钮

## v2.0.0-beta.10

- feat(core/ui/quick-open-panel): “快速打开面板”中在当前窗口打开文件
- feat(core): 在“快速打开面板”中排除指定文件夹

## v2.0.0-beta.9

- feat(core/component/notice): 添加右上角的提示气泡

## v2.0.0-beta.7

- feat(core/ui/sidebar/file-explorer): “文件管理”中显示不支持的文件
- feat(core/ui/editor): 在当前窗口打开 Markdown 超链接
- feat(core/settings/tab/plugin-manager): 显示已安装插件数量
- feat(core/ui/sidebar/search): 显示搜索结果所在文件的完整路径

## v2.0.0-beta.6

- feat(core/plugin/marketplace): 支持 Github 代理

## v2.0.0-beta.5

- feat(core/plugin): 支持卸载插件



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
