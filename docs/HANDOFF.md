# TimYu'ui 项目交接与验收

## 当前完成情况 · 2026-12-23

### 液态玻璃工坊 · [正式站入口](https://yuhome-wu.github.io/Timyu-ui/#glasswork)

- 底部「GitHub 源码」与首页、设计概览统一指向 [TimYu UI 仓库](https://github.com/Yuhome-wu/Timyu-ui)，独立页与嵌入页面共用该链接。上游项目说明和许可见 [SOURCES.md](../public/glasswork/SOURCES.md)。
- 本地个人版由 Vite 开发或预览服务按需启用。仅当回环访问且本地素材齐备时，壁纸列表才增加 Tahoe、Sonoma、Ventura、Monterey 和 Big Sur。前两套支持动态播放，五套均有浅深色版本。默认仍是暂停的 Mesh。
- 本机素材和原作者 NOTICE 位于 Git 忽略的 `.local/glasswork/`，不在公开构建或 MIT 资源范围内。正式站保持原八项，个人壁纸参数在没有本机素材的环境会回落到 Mesh。不要将素材复制进 public、构建产物或提交。

- 拖拽优化覆盖搜索框、播放器和染色滑杆。位移使用独立 translate，拖动时用缓存像素更新当前控件，播放时约每 400 ms 刷新背景采样。Chromium 完整玻璃下，实际移动时暂用单通道折射，最后一次释放或取消后恢复设定色散。仅按下不切换。分享、CSS 导出和 WebGL 回退不变。
- Intel UHD 630、Chrome DevTools MCP、1494×850 视口、Mesh 播放、完整透明效果模拟下，播放器沿同一路径连续拖动 4 秒。旧版 86 次位置更新，生产包 269 次，超过 33.5 ms 的间隔从 84 次降至 8 次。该指标衡量模拟指针更新，背景独立按约 30 FPS 绘制。179 项测试、16 个入口及冻结案例复核通过。后续应在真实移动设备和非 Chromium 上复核。

实验室第三个入口为「液态玻璃」(`#glasswork`)，也可搜索 Glasswork 或折射。保留原 12 项顺序和旧收藏。独立页在 `public/glasswork/index.html`，[来源和许可](../public/glasswork/SOURCES.md)随资源存放。原版材质与参数面板通过同源 iframe 隔离，退出时卸载。外层复用 StudioFrame、StudioCard、StudioToolbar、StudioButton、Button、全屏状态和复制反馈，使用现有表面、边框、间距、字号及焦点令牌。

- 默认简体中文、Mesh 暂停。支持六种 WebGL 背景、五套材质预设、自定义图片和视频、拖拽复位、明暗切换及 CSS 导出。配置链接指向独立页，复制与独立打开前同步写入最新参数。自选媒体和随机照片不随链接传播。不含 Apple 壁纸，未引入全站玻璃样式。
- 验收通过 171 项测试、构建、16 个入口、46 项运行时令牌与冻结仪表盘截图对比。已复测手机全屏横竖屏、立即复制、Esc 先关弹窗再退出全屏、离开卸载。Chrome 模拟不覆盖实体手机或 Safari、Firefox 引擎。原有主包体积警告仍在。
- 下一步按用户反馈复核材质、交互与真实设备表现。当前可复用材质 CSS 与渲染模块，尚未封装 GlassCard、GlassButton 或 GlassDock。升级上游时保留本地依赖、暂停节流、分享范围及同步刷新事件。

### 图标工坊 · 已发布

**图标工坊新增 Kubai 动态图标模式。** [打开工坊](https://yuhome-wu.github.io/Timyu-ui/#morphicons) 后选择「动态图标」。原链接默认打开「图标变形」，保留原有导航和按钮图标。

- 反馈修复后，主图和列表默认按名称自动配色，徽章优先使用语义色。手选颜色后切图保留，点「自动」恢复。代码预览折行，桌面列表随右栏展开，手机面板保持在列表之前。
- 复测通过 147 项测试、15 个入口及 46 项运行时令牌。Chrome DevTools MCP 在 1494×710、216 项、代码展开、资源加载完成后，以 90 次动画帧回调滚动 900 CSS 像素。超过 33.5 ms 的帧间隔由旧站 86 次降至本地生产包 0 次，336 项为 1 次。该结果仅代表本机模拟。后续重点检查连续加载更多、滚动与快速悬停。

- 锁定 `kubai-icons-react@0.32.1`，共 5,453 项，分层 3,168、双色 822、线性 1,463。按需加载，支持搜索、分类、独立本机收藏、参数调整、JSX 与 JSON 复制、静态 SVG 和 PNG 下载。
- 本地验收通过 138 项测试、令牌校验、生产构建和 15 个入口检查。手机全屏参数面板已移到列表前。固定两处流光位置后，冻结仪表盘归档与构建全页截图一致。手机使用浏览器模拟，主包体积警告仍在。
- 发布状态以 [Pages 部署记录](https://github.com/Yuhome-wu/Timyu-ui/actions/workflows/deploy.yml) 为准。后续升级图标包时同步核对索引与分组，并复测三种风格的导出及手机全屏布局。

## 上一轮发布 · 2026-12-14

**全站果冻单选与工坊交互复用已发布。** [正式站](https://yuhome-wu.github.io/Timyu-ui/) · [动态图标工坊](https://yuhome-wu.github.io/Timyu-ui/#morphicons) · [组件总览](https://yuhome-wu.github.io/Timyu-ui/#components) · [部署记录](https://github.com/Yuhome-wu/Timyu-ui/actions) · [复验结果](#jelly-reuse)

最新功能提交 `e49a7a0`，发布分支 `main`。Phase 00 审计与 01–06 实施和发布已完成，02 首页、03 组件文档和 04 实验室已单独获用户确认。

[精简前](copy-review/before-MagicCard.jpg) · [精简后](copy-review/after-MagicCard.jpg) · [手机详情](copy-review/mobile-SearchableSelect.jpg) · [设计概览](copy-review/after-principles.jpg) · [实验室](copy-review/lab.jpg) · [色样弹窗](copy-review/palette.jpg) · [图标工坊](copy-review/after-morphicons.jpg) · [复核结果](#copy-review)

[作品索引](phase-05/works.jpg) · [暗色](phase-05/works-dark.jpg) · [手机索引](phase-05/works-mobile.jpg) · [仪表盘复盘](phase-05/dashboard.jpg) · [手机复盘](phase-05/dashboard-mobile.jpg) · [晶球暂停](phase-05/crystal-paused.jpg) · [手机晶球](phase-05/crystal-mobile.jpg) · [资产筛选](CASE-REVIEW.md) · [全局验收](#phase-06)

[实验室](phase-04/lab.jpg) · [手机暗色](phase-04/lab-mobile.jpg) · [我的收藏](phase-04/saved.jpg) · [配色预览](phase-04/palette.jpg) · [网格调参](phase-04/bg.jpg) · [流体全屏](phase-04/grain-full.jpg) · [图标工坊](phase-04/icons-dark.jpg) · [手机图标队列](phase-04/icons-mobile.jpg)

[组件总览](phase-03/catalog.jpg) · [详情](phase-03/detail.jpg) · [手机总览](phase-03/catalog-mobile.jpg) · [暗色筛选](phase-03/filtered-dark.jpg) · [暗色手机详情](phase-03/detail-mobile.jpg) · [暗色别名](phase-03/alias-dark.jpg)

[桌面浅色](phase-02/desktop.jpg) · [桌面深色](phase-02/dark.jpg) · [手机浅色](phase-02/mobile.jpg) · [手机深色](phase-02/mobile-dark.jpg) · [逐项验收与返工记录](#phase-02-review)

### 已经交付了什么

| 范围 | 已完成、可直接使用的能力 | 版本或入口 |
| --- | --- | --- |
| 改版前基线与审计 | 已恢复悬浮侧栏、搜索选中胶囊和卡片中性边框。审计确认旧首页重复展示仪表盘、全站共用侧栏、搜索入口依赖侧栏，已留存改版前基线 | [GitHub Pages](https://yuhome-wu.github.io/Timyu-ui/) 改版前的 `main` 为 `cfefa20` |
| 站点结构 | 首页、设计系统、实验室、作品四区可互相跳转。搜索移到顶栏，保留 Ctrl/Cmd + K。仅文档常驻灵动岛，折叠选择刷新后保留，窄屏通过抽屉导航 | `a0b684f` · `476b9a4` |
| 交互 | 顶栏复用 JellyDock 的悬停放大、回弹与邻项轻推，原生链接命中区固定。移动菜单保持静态，减少动态偏好即时生效 | `5717fe8` · `#motion/JellyDock` |
| 首页 | 品牌首屏与双入口、四色叠片及独立 CSS 复制、仪表盘大图与成品、三个关联组件、三条真实更新、GitHub 和回顶操作均已接通 | `2e0bfce` · `/` |
| 组件文档 | 总览可按名称、别名、分类查找。原 12 个板块可访问，20 组示例的旧地址直接打开独立详情。返回总览保留筛选 | `bd72537` → `4ef1110` · `#components` · `#patterns/SearchableSelect` |
| 实验与收藏 | 可收藏两间工坊和四种配色，预览渐变、复制 CSS。两工坊统一了播放、重置、参数收放、页内全屏、JSX 与 JSON 导出 | `9fdd194` · `#lab` · `#backgrounds` · `#morphicons` |
| 作品 | 两件作品可由搜索直达复盘、成品与资产去向。晶球按需启动，仪表盘有原图与五个关联链接 | `94bc944` · `#templates` |
| 文案精简 | 清理重复提示和维护说明，保留参数、键盘操作和异常反馈，补充后续文案规则 | `81c8b95` · [界面提示](../DESIGN.md) |
| 全站回归 | 解决存储被拒时整站白屏的问题，复核主题、导航、组件、搜索、实验和作品，完成本地生产包验收 | `56a50d4` |
| 全站交互复用 | 19 组互斥选择使用 JellyRadio，图标工坊标题随参数组居中。保留固定点击范围、按压回弹和减弱动态偏好。工坊参数切换避免重绘无关的图标列表 | `a8f66aa` → `e49a7a0` · [交互验收](#jelly-reuse) |
| 工坊全屏与悬停 | 全屏图标列表填满剩余空间，分类菜单、搜索和图标库切换均有悬停反馈。手机搜索框在空间不足时独占下一行 | `399d6b0` · `#morphicons` |

### 已经验证到哪一步

| 复验范围 | 最近一次对应阶段的记录 |
| --- | --- |
| 全站交互 | 85 项自动化测试通过。桌面、手机各复验 37 个入口、20 组详情和 57 行参数。实测三组参数的悬停、点击回弹与数值导出 |
| 图标工坊修复 | 12 组尺寸及高屏复验，搜索框输入、分类悬停、键盘与分页验证通过。见[发布复核](#morphicon-release) |
| 全站提示 | 20 组详情四个说明区正文精简约 57%，57 行参数名称保留。85 项测试通过。见[文案复核](#copy-review) |
| Phase 05–06 | 85 项测试、两种视口各 17 个页面与 20 个组件详情、8 种尺寸下 48 组布局检查通过。详见[回归结果](#phase-06) |
| Phase 04 实验室 | 72 项测试通过。两个端各 15 个页面、实验室三页五种尺寸、动态偏好切换、配置与收藏异常路径均已复核。冻结截图和 14 个静态文件一致 |
| Phase 03 组件文档 | 61 项自动化测试通过。桌面和手机各测 15 个页面及 20 个详情，20 组预览和代码均可切换。完整记录见下方 Phase 03 |
| Phase 02 工程与兼容 | 46 项自动化测试通过，Token 校验、生产构建和差异检查通过。冻结仪表盘 14 个构建文件一致，完整视口截图前后哈希相同 |
| Phase 02 页面与导航 | 8 种视口宽度无横向溢出。桌面和手机各检查 14 个路由，首页 9 个站内入口逐一点击，焦点到达目标标题 |
| Phase 02 交互返工 | 修复窄屏弹窗越界、复制期间换色误报、提示推动页面和选色热区漂移。四种颜色各测成功、拒绝、延迟成功、延迟拒绝，共 16 组 |
| 已知限制 | 手机用浏览器模拟，未覆盖实体手机和外部读屏软件。主包仍有体积警告，独立冻结案例的 favicon 请求可能返回 404。最近更新需人工维护 |

### 下一步

1. 反馈修复时附站内入口、主题、视口尺寸和操作步骤。先查同类控件与共享组件，再核对真实数据量下的悬停、按压、回弹、键盘与减少动态。
2. 新作品沿用[作品复盘与资产筛选](CASE-REVIEW.md)。正式组件按真实复用需求增加，暂缓专属 Skill。
3. 本次发布已结束。后续版本重新核对远端、分支与测试结果，再按授权部署。

## 接手与复核

- 发布分支为 `main`，`integration/timyu-studio` 保留为早期集成分支。先运行 `git status -sb` 和 `git log -5 --oneline`。用 `git diff cfefa20..e49a7a0 --stat` 查看本次发布相对旧站的累计改动，用 `git diff 7fdb3de..e49a7a0 --stat` 单看果冻交互复用。文档提交与页面代码提交分开核对。
- 真实仓库为 `my-design-system`。相邻的 `1ui-TimYu/2026.12.7` 属于冻结参考案例，勿在该目录开发。保留 `public/cases/2026.12.7/`、备份、已有作品与用户改动。
- 从 Phase 03 起，项目默认派遣 **AGY（Antigravity）与 Pi**，使用各自配置的默认模型。负责人负责设计、委派、文档、审查、返工、整合与最终验收。执行者按文件边界实现代码，AGY 也可协助视觉复核。负责人用 Chrome DevTools MCP 独立验证。问题退回原执行者，复测后再标记完成。每完成一步简要汇报。本次 Phase 05–06 按用户指定增加 Qoder，旧阶段保留当时实际执行者。
- 文档兼容 `/playground`。独立仪表盘位于 `/cases/2026.12.7/index.html`。仓库早期 V1.0 文件提及单主题、10 个板块与根路由仪表盘，验收按现行实现覆盖浅深主题与全部入口。
- 常用命令为 `npm run dev`（默认 5174），验收环境用 `node node_modules/vite/bin/vite.js --port 5173 --host 127.0.0.1`。启动前先查已有服务。

<a id="jelly-reuse"></a>

## 2026-12-14 · 复用果冻单选与按压反馈

首轮从 `7fdb3de` 到 `a8f66aa`，三个 AGY 会话分别负责公共单选与工坊、视图与筛选、组件示例与预设。负责人核对源码差异、录取真实指针事件和中间帧，在 Chrome DevTools MCP 实测后返工。以[图标工坊](https://yuhome-wu.github.io/Timyu-ui/#morphicons)为主路径。[部署记录](https://github.com/Yuhome-wu/Timyu-ui/actions/runs/49137774669)

[改动前](jelly-review/before-selected.jpg) · [标题调整前](jelly-review/before-align.jpg) · [标题居中后](jelly-review/aligned-selected.jpg) · [手机工坊](jelly-review/aligned-390.jpg) · [窄屏分类](jelly-review/review-catalog.jpg) · [折行隔离](jelly-review/wrap.jpg)

### 组件清单

| 位置 | 复用与取舍 |
| --- | --- |
| [JellyRadio](../src/components/JellyRadio.jsx) 与[样式](../src/components/JellyRadio.css) | 沿用 primitives 导出，补齐紧凑模式、列数、真实行隔离、单项可访问名称和受控面板关系。原生按钮固定，内部视觉层抬升、受压和回弹。沿用 usePrefersReducedMotion 响应系统偏好 |
| [StudioSegmented 与导出](../src/playground/StudioFrame.jsx) | 图标的弹簧、速度、描边，背景的图形、方向、渐变类型，以及两工坊的 JSX / 配置 JSON 选择 |
| [图标工坊](../src/playground/sections/MorphIconStudioSection.jsx)与[背景工坊](../src/playground/sections/BackgroundStudioSection.jsx) | Outline / Fill、Shape Grid / Grainient。图标列表复用现有 memo，稳定选择回调，切换参数时不重绘无关图标 |
| 目录、实验室、布局与查看方式 | 组件分类、全部探索与收藏、响应式断点、20 组详情的预览与代码、案例截图缩放均复用 JellyRadio |
| 示例 | 图表类型、进度环百分比、尺寸档位、列表密度、抽屉方向使用同一个单选组件 |
| 可重复操作 | 重设预设、KPI 变体、工坊操作按钮沿用 Button。色样保留渐变和选中环，首页只移动内部色点。保留顶栏原生链接、侧栏滑标、切换菜单、开关和独立展开按钮原有语义 |

以上按用途统计为 19 组互斥选择，同一用途在多页出现只计一次。放弃逐页新写动画，也放弃将所有按钮一律改成单选。重复点击预设仍能恢复参数，收藏仍可再次取消。

### 令牌与交互状态

| 元素 | 令牌 |
| --- | --- |
| 紧凑胶囊、文字、间距 | `--ds-radius-pill`、`--ds-space-7`、`--ds-font-xs`、`--ds-space-1`、`--ds-space-2` |
| 选中与未选中 | `--ds-text-primary`、`--ds-text-inverse`、`--ds-surface-pill`、`--ds-text-subtle` |
| 默认轮廓、悬停、键盘焦点 | `--ds-border-default`、`--ds-border-hover`、`--ds-shadow-float`、`--ds-border-focus` |
| 默认示例三档字阶 | `--ds-font-sm`、`--ds-font-menu`、`--ds-font-body` |

| 状态 | 判定与覆盖 |
| --- | --- |
| default / hover / active | 选中态有独立底色。实测三组参数悬停中心上浮 4 像素，按下和松开有可见形变，点击范围固定。320 宽断点选项折为两行时，指针移入第一行，第二行保持原位 |
| focus-visible | Tab 进入当前项，方向键、Home / End 改选。检查代码面板关联、退出弹窗回焦、取消最后一项收藏后回到空态按钮。切到减少动态时停止位移，仍可操作 |
| disabled / loading | 保留原控件的禁用与跳过逻辑，未新增异步单选状态。首批 320 个图标的桌面全屏保持内部滚动 |
| empty / error | 空收藏可返回全部探索，空搜索可清空。复制、存储和 WebGL 异常逻辑沿用既有实现，本轮未重跑全部异常注入 |

### 复验与返工

- 初版全屏有 320 个可用图标。三个参数切换时实测点击后首个绘制帧约为 601、521、426 毫秒，回弹几乎不可见。检查发现传给图标列表的回调在每次调参时都会重新创建。稳定回调并隔离示例后，同一视口下最后一轮本地采样约为 85、79、91 毫秒。此处是同一浏览器的单次观测，不代表其他设备的帧率。
- 正式站切换到 snappy、0.5×、1.5 时可见回弹。配置导出为字符串 snappy 和数值 0.5、1.5。首次页面加载时曾记录到布局尺寸变化，字体就绪后复测，悬浮和点击期间按钮范围稳定。
- 组件预览与代码在桌面和手机模拟各 20 组通过，57 行参数保留。两端各检查 37 个入口。测试了空收藏返回、弹窗缩放、方向键切换、列表密度、抽屉方向、图表切换、默认三档尺寸、渐变类型和预设重选。
- 本地令牌校验、生产构建、85 项 Node 测试及差异检查通过。冻结案例 14 个静态文件与构建输出一致。1340 × 1200 浅色整页截图与基线相同，46 项运行时变量与 4 项计算样式通过。移动端使用浏览器模拟，未实测实体手机与外部读屏器。

### 参数标题对齐 · `e49a7a0`

- [StudioFieldLabel 和 StudioSegmented](../src/playground/StudioFrame.jsx) 支持可选的居中标题。[图标工坊](../src/playground/sections/MorphIconStudioSection.jsx)对 spring、speed、stroke 启用，标题锚定整组静止按钮的中心。跟随当前选项会让标题随操作左右跳动，故放弃该方案。背景工坊的字段仍靠左。
- 组内横距 → `--ds-space-2`，宽屏组距 → `--ds-space-8`，窄屏组距 → `--ds-space-6`，纵向行距 → `--ds-space-3`。标题和所属胶囊一起换行。没有新增令牌。
- 在 320、390、430、640、740、768、1024、1536、1896 宽复测。普通与全屏布局、悬浮和选中状态下，标题文字中心与首尾按钮边界中点的最大实测偏差为 0.01 CSS 像素。同一宽度下切换选项未移动标题，未见页面横向溢出。


<a id="morphicon-release"></a>

## 2026-12-14 · 图标工坊修复与发布

**代码 `399d6b0`，前次线上基线 `cfefa20`。** 本次同步包含工作室首页、导航与搜索、组件目录和详情、实验室、作品、文案精简及本次图标工坊修复。AGY 只修改 [MorphIconStudioSection.jsx](../src/playground/sections/MorphIconStudioSection.jsx)，负责人复查差异、提出两轮修正并用 Chrome DevTools MCP 独立验收。

[修复前](morphicon-review/wide-before.jpg) · [同尺寸修复后](morphicon-review/online-wide.jpg) · [浅色分类悬停](morphicon-review/online-hover.jpg) · [深色分类悬停](morphicon-review/online-night.jpg)

| 验收项 | 结果 |
| --- | --- |
| 全屏高度 | 原先图标区最大高度固定为视口高度的 42%。桌面全屏现由网格和弹性布局分配工具栏以外的剩余高度。1896 × 900 下列表从 378 增至 661 像素，底部空白从 303 缩至正常内边距 20 像素 |
| 高屏与分页 | 1340 × 1200 下，原先 140 个图标仍会在加载按钮后留下 310 像素。桌面全屏首批至少 320 个，点击加载更多后为 500 个，退出全屏仍保留。筛选结果不足时按实际数量显示 |
| 搜索和分类 | 去除覆盖悬停与聚焦样式的行内颜色。指针移动时当前行高亮，已选行保留勾选。输入框获焦后焦点边框优先。390 宽全屏筛选「方向与箭头」时，输入区从 6 扩至 269 像素 |
| 组件与取舍 | 复用 StudioFrame、StudioCard、StudioToolbar、Popover、IconMatrixGrid 和原搜索输入框。未添加公共组件。放弃调大固定视口比例的办法，避免窗口高度、工具栏折行改变后再次留白 |
| 令牌 | 右栏内边距 → `--ds-space-5`，搜索最小宽度 → `--ds-space-12` 的三倍，控件和行圆角 → `--ds-radius-control`、`--ds-radius-item`，文字 → `--ds-font-xs`、`--ds-text-muted`，悬停与选中 → `--ds-surface-hover`、`--ds-surface-option-active`，焦点 → `--ds-border-focus`，弹层 → `--ds-z-modal` |
| default / hover / focus-visible | 核对普通与全屏切换、分类按钮和各行、Outline / Fill、输入框悬停和焦点。Esc 先关分类并回到触发器，再退出全屏 |
| disabled / loading / empty / error | 保持原有播放禁用逻辑。图标在本地分批展示，没有新增网络加载或异常状态。无匹配时仍可清空搜索，正常路径无控制台错误 |

本地验证覆盖 12 种窗口尺寸及单独的高屏用例。桌面双栏全屏无外层滚动，手机保留单列滚动。桌面和手机各检查 17 个页面，令牌检查、生产构建、85 项测试和差异检查通过。冻结仪表盘 14 个文件与截图一致，运行时 46 项变量和 4 项计算样式通过。主包 gzip 约 996 KB，仍有体积提示。窄屏使用浏览器模拟，未使用实体手机或外部读屏器。

[GitHub Actions 构建与 Pages 部署](https://github.com/Yuhome-wu/Timyu-ui/actions/runs/49134807725)均成功。正式站返回 `index-CH_JLAdc.js` 和 `index-yBjTei1U.css`，与本地构建相同。正式网址复验了 1896 × 900 全屏、1340 × 1200 分页、明暗主题悬停与聚焦、390 宽手机分类与搜索、Esc 回焦，桌面与手机各 17 个页面正常。工作流报告部分 Actions 的 Node.js 20 运行时弃用提示，本次未改 CI 配置。

<a id="copy-review"></a>

## 2026-12-14 · 全站提示与说明复核

**基线 `dd43619`，本地代码 `81c8b95`。** 两个 AGY 会话分别实现站点和组件文档的修改，负责人逐项审查、退回重写并用 Chrome DevTools MCP 复验。当时先在本地验收，后随 `399d6b0` 发布。后续按[设计规范 §2.3](../DESIGN.md)区分操作提示、技术文档和维护注释。

- 概览与作品页去掉复述标题的引导语。实验室默认展示色样、名称和操作，放大后可查来源、色值、CSS 与令牌。正常保存范围只在「我的收藏」显示，异常仍在当前视图提示。
- 工坊去掉重复图标名称、渲染方式与原始配置串。保留不易发现的操作、暂停与减少动态状态。组件示例用中文显示选中的导航名，图表继续标注演示数据。通知和列表改用日常示例，维护细节留在源码注释中。
- 20 组组件详情的「适用与用法、使用边界、交互状态、无障碍与键盘」正文合计从 **4,993 减至 2,134 个非空白字符**，减少约 57%。同一桌面视口统计实际可见正文，计入英文与标点，排除标题、摘要、参数表和代码。逐组核对 57 行参数名称一致。
- 放弃统一缩小字号、隐藏所有说明和用工具提示收纳维护备注的方案。保留组件选用依据、键盘帮助与错误恢复入口，不引入公共组件或令牌。

| 组件与复用 | 元素 → 令牌 |
| --- | --- |
| 复用 PrinciplesSection、ComponentsSection、TemplatesSection 与 CasePreviewDialog | 标题 → `--ds-font-metric`、`--ds-font-large`。说明 → `--ds-font-body`、`--ds-text-muted` |
| 复用 LabSection、Dialog、StudioHeading、StudioToolbar | 色样信息区 → `--ds-space-3`、`--ds-font-heading`。画布状态 → `--ds-font-xs`、`--ds-radius-pill` |
| 复用 ComponentPreviewBox、FloatingSidebar、SearchableSelect、EChartCard 和 CursorFeedbackToast | 详情说明 → `--ds-font-menu`、`--ds-text-subtle`。键盘焦点 → `--ds-border-focus` |

| 状态 | 复核结果 |
| --- | --- |
| default / hover | 四个色样均可预览、复制、收藏。悬停仍有放大提示，图标工坊主画面保留来源与目标 |
| focus-visible | 实测方向键、Home / End、翻面、选择回填和 Esc 回焦。原图切换仍有可读的选中态 |
| disabled / loading | 禁用示例有 10 个禁用控件。选择加载示例显示 4 个骨架占位，未修改异步流程 |
| empty / error | 空收藏仍可返回全部探索。模拟存储写入失败和剪贴板拒绝，保留临时收藏提示与手动复制入口 |

令牌校验、生产构建、85 项自动化测试和差异检查通过。桌面和手机模拟各测试 17 个页面及 20 组详情预览与代码切换，未见页面横向溢出或控制台错误。冻结案例 14 个静态文件、1340 × 1200 截图与基线一致，运行时 46 项变量和 4 项样式通过。当前本地构建主脚本 `index-WL88H6w4.js`、样式 `index-r_xwYYNO.css`。主包 gzip 约 996 KB，仍有体积提示。未使用实体手机或外部读屏器。

## Phase 05 · 作品与沉淀

**基线 `45326f4`，作品代码 `94bc944`。** AGY 实现索引与复盘，Pi 维护数据、搜索和路由，Qoder 接入等离子晶球。三位均使用原有默认模型。负责人将原工作台画布实拍为 1056 × 600 封面，在 Chrome DevTools MCP 独立验收。AGY 首轮看了 5 张图，返工后再看 6 张终稿和 2 张对照图，未发现阻断项。

### 用户验收路径

| 编号 | 从哪里开始 | 应该看到什么 |
| --- | --- | --- |
| W1 索引 | 顶栏「作品」或首页「全部作品」 | 左侧仪表盘、右侧晶球，手机纵向排列。封面与标题进复盘，仪表盘另有「打开案例」 |
| W2 复盘 | `#templates/2026.12.7` | 查看原图、适应窗口、Esc 回到原按钮。下方说明难点、选择、边界和资产去向，可进入五个关联示例 |
| W3 晶球 | `#templates/2026.12.8` | 先显示静帧，点击「启动体验」后移动指针。可暂停、继续、结束。开启减少动态时以暂停状态进入 |
| W4 查找 | Ctrl/Cmd + K 搜索「作品」、Dashboard、WebGL | 分别到索引、仪表盘、晶球。前进、后退和刷新保留目标，未知作品 ID 回退索引 |
| W5 沉淀 | 对照[资产筛选流程](CASE-REVIEW.md)与两篇复盘 | 搜索选择框可复用，手绘坐标只适用于原图，粒子与电弧留在实验，晶球配色只用于该作品 |

**取舍。** 两件作品保留不同构图，没加筛选器、轮播和第三个参数工坊。晶球的外部原件未改动，站内副本只适配 React 层的失败回调和替代画面，着色器、绘制参数与预设保持原样。实验专属画面不进入通用令牌，也没有新增公共组件。以后同步原件时需保留该回调。仪表盘按提供的截图复现，未注明原参考图的再分发授权。晶球未附独立开源许可。

### 组件与令牌

| 位置 | 复用或变更 | 主要令牌 |
| --- | --- | --- |
| [索引和复盘](../src/playground/sections/TemplatesSection.jsx) | 沿用 TemplatesSection、Button、createDocLinkHandler 和 CasePreviewDialog。后者继续用 Dialog | 标题与说明 → `--ds-font-large`、`--ds-font-metric`、`--ds-font-body`、`--ds-text-muted` |
| 封面和操作 | 用原生链接保留新标签页，封面与复盘共用一个交互入口 | 表面和轮廓 → `--ds-surface-soft`、`--ds-border-default`、`--ds-border-hover`、`--ds-border-focus`、`--ds-radius-card`、`--ds-radius-pill` |
| 复盘与资产去向 | 同一列宽规则用于表头和两行数据，窄屏将理由放到下一行 | 间距与结论 → `--ds-space-4`、`--ds-space-6`、`--ds-space-8`、`--ds-space-12`、`--ds-status-success-text`、`--ds-status-warning-text` |
| [晶球舞台](../src/playground/CrystalStage.jsx) | 新增作品专用容器。原图查看器只显示静态图片，两间工坊自带参数与导出。这里单独管理按需加载和释放，复用 Button、usePrefersReducedMotion 与工坊焦点样式 | 局部深色画布与工具条 → `--ds-surface-page`、`--ds-radius-card`、`--ds-radius-control`、`--ds-font-sm`、`--ds-space-3` |
| [搜索数据](../src/design-system/fixtures/docsSearch.fixtures.js)和路由 | 沿用 DocSearch、UiPlayground 和原有 Hash。作品按自身别名索引，[内容](../src/design-system/fixtures/caseShowcase.fixtures.js)与[封面](../src/design-system/fixtures/template.fixtures.js)分开维护 | 沿用搜索选中底 `--ds-gradient-mint-sky`，未增加全局令牌 |

### 交互状态与返工

| 状态 | 复测结论 |
| --- | --- |
| default | 首页精选仍为仪表盘，索引和晶球详情默认不创建晶球画布。实测生产包点击后才请求晶球模块 |
| hover | 悬停复盘时轻微放大图像、改变中性边线。独立的「打开案例」不会激活复盘悬停 |
| focus-visible | Tab 两次依次到复盘和成品链接，焦点环可见。晶球主按钮切换状态时保留焦点，结束后回到「启动体验」 |
| disabled | 请求期间主按钮设置 `aria-disabled`，保留键盘焦点，重复激活不再发起加载 |
| loading | 模拟慢速网络可见「正在加载…」和 `aria-busy`。静帧与画布高度在 1340 × 900 均为 538，740 × 360 均为 214 |
| empty | 搜索无匹配可返回精选。晶球没有关联组件时隐藏此区。作品列表为空只核对代码分支，未替换真实数据 |
| error | 断网保留静帧，联网直接重试可恢复。模拟 WebGL 不可用、丢失上下文或着色器链接失败后均退回静帧。无封面时保留文字、成品或启动入口 |

- 资产列初版因标签长短使理由起点错开。终稿在 1340、768 宽分别统一到横坐标 563、361。索引的两项仪表盘操作在 320 宽同排，点封面与打开成品分别命中正确地址。
- 浅色画布曾冲淡电弧，改为只有画面沿用深底。横向很宽时，实拍图两侧保留深色衬底。暂停、减少动态后间隔 600 毫秒采两帧，画面相同。恢复偏好后仍暂停，退出作品后画布卸载。
- 组件按实际示例组核对。BorderBeam 与 MagicCard 共用动效示例，CursorFeedbackToast 在通知中心示例里。五个关联入口均已实点核对，测试检查名称和落点。

<a id="phase-06"></a>

## Phase 06 · 全局验收与发布

**存储修复 `56a50d4`，本地验收通过。** 首轮按用户要求保留在本地。收到发布指令后已连同工坊修复一并发布，详见[正式站复验](#morphicon-release)。

| 范围 | 负责人检查结果 |
| --- | --- |
| 工程 | `npm run verify:tokens` 通过，112 个 CSS 变量、46 项镜像、15 个组合组件文件、20 个样式消费文件。生产构建成功，`node --test scripts/*.test.mjs` 通过 85 项，含 9 项作品与 4 项偏好测试。暂存差异无空白错误 |
| 页面 | 1340 × 900 和 390 × 844 各查 15 个主页面、2 个作品详情和 20 个组件详情。正常路径无控制台错误，标题焦点与路由一致。20 组示例均切至代码再回预览，核对真实可见面板 |
| 响应式 | 320、390、740、768、1024、1340、1440、1920 宽分别检查首页、组件总览、实验室、作品和两个详情，共 48 组，无页面横向溢出。320 宽原图弹窗切换适应窗口后内容宽与容器均为 286 |
| 跨区操作 | 复验首页切换配色、案例预览、收藏后刷新、两间工坊全屏与 Esc 回焦、移动菜单、全局搜索和浏览器历史。模拟禁用存储原本会白屏，修复后主题和侧栏可在本页切换。写入超额也不再打断操作，存储可用时刷新可恢复 |
| 冻结案例 | 14 个静态文件与构建输出一致。运行时 46 项变量、4 项计算样式通过。1340 × 1200 浅色截图在开发和生产预览刷新后均与历史基线逐字节相同。部分首次采样在人物轮廓和卡片边缘出现 13 个差异像素，未修改基线 |
| 本地生产预览 | 在 `/Timyu-ui/` 子路径验证入口、成品新页、封面、按需加载和故障恢复。主脚本 `index-CAFF2qb5.js`，样式 `index-BG9ONBcJ.css`，晶球 `CrystalizedBall-D1M9xCS9.js`。模拟断网时有预期的资源加载失败记录 |

**仍有边界。** 主包 gzip 约 1,001 KB，仍有体积提示。晶球单独打包，gzip 约 6.28 KB。移动端用 Chrome 视口模拟，未覆盖实体手机、外部读屏器、长时间 GPU 压力或其他浏览器。没有将实验提升为正式组件。

## Phase 04 · 实验室与设计收藏

**基线 `df6cf17`，代码 `9fdd194`，用户已确认。** AGY 负责实验室目录和收藏，Pi 负责两个工坊，使用各自的默认模型。AGY 审阅 10 张实测图并提出两项调整。负责人通过 Chrome DevTools MCP 独立复测。

### 范围和验收路径

| 编号 | 本次范围 | 验收动作 |
| --- | --- | --- |
| L1 导航与展示 | `#lab` 内的两间工坊与四色渐变 | 由顶栏和搜索进入，核对作品预览、独立地址与返回实验室 |
| L2 我的收藏 | 当前浏览器内管理收藏 | 加入、取消、筛选、刷新，检查空态、焦点恢复与存储失败 |
| L3 配色复用 | 雾桃、薄荷天空、水蓝浅绯、杏色冰川 | 查看来源与令牌，预览、复制实际 CSS、拒绝权限后手动复制 |
| L4 背景工坊 | `#backgrounds` 的 Shape Grid 与 Grainient | 切换预设、调参、播放、暂停、重置，检查收起面板及全屏退出 |
| L5 图标工坊 | `#morphicons` 的图标浏览器与序列 | 筛选、编辑队列、调速、形变、重置，核对全屏和键盘返回 |
| L6 输出与隔离 | 实时 JSX 和配置、明暗主题、减弱动态 | 核对导出值、失败处理、窄屏溢出与离开工坊后的资源释放 |

**本轮取舍。** 保留四个顶层入口，实验室使用已有两个工坊和首页色样数据。收藏是浏览器本地的选择，取消收藏不改变原始设计资产。配置通过导出复用，未引入账号、云同步或独立素材后台。独立 WebGL 案例接入和案例库复盘没有纳入本轮。

### 组件、数据与令牌

- [实验室](../src/playground/sections/LabSection.jsx)复用 Dialog、Button、MorphIcon、站内链接与首页配色。[素材映射](../src/design-system/fixtures/lab.fixtures.js)连接原始数据，[本地收藏](../src/playground/labCollection.js)只向 `timyu-lab-collection` 写入所选 ID。浏览器与站点来源不同，记录各自独立。
- [背景](../src/playground/sections/BackgroundStudioSection.jsx)继续用 ShapeGrid、Grainient。[图标](../src/playground/sections/MorphIconStudioSection.jsx)继续用 MorphIcon、Lucide 和 Heroicons。[StudioFrame](../src/playground/StudioFrame.jsx)复用 Button、Slider 和反馈组件，集中两个工坊重复的标题、工具栏、沉浸预览和导出。[工坊参数](../src/design-system/fixtures/studio.fixtures.js)维护预设与默认值。

| 元素 | 令牌 |
| --- | --- |
| 页面标题、正文与辅助色 | `--ds-font-large`、`--ds-font-body`、`--ds-text-primary`、`--ds-text-muted` |
| 操作面板、卡片、工具栏 | `--ds-surface-card`、`--ds-surface-soft`、`--ds-border-default`、`--ds-radius-card`、`--ds-space-4` |
| 色样、聚焦与全屏 | `--ds-gradient-mist-peach`、`--ds-gradient-mint-sky`、`--ds-gradient-aqua-blush`、`--ds-gradient-apricot-ice`、`--ds-border-focus`、`--ds-z-dropdown` |

### 验收结果与返工

| 状态 | 结果 |
| --- | --- |
| default / hover | 两间工坊默认暂停，调参可预览。网格关闭入场遮罩后首次打开即可见。背景重置恢复当前预设，图标重置恢复默认序列、参数和筛选 |
| focus-visible | 弹窗内取消收藏再关闭，焦点转至相邻项或空态按钮。全屏内反向 Tab 保持在工作台，Esc 退出回焦，Ctrl/Cmd + K 先退出再打开全局搜索 |
| disabled / loading | 背景播放中开启减少动态会停帧并禁用自动播放，恢复偏好后保持暂停。相隔 480 毫秒的两帧比较通过，所选预设和形状不变。切换偏好会重建画布，内部时间与轨迹从头开始。没有新增远程加载 |
| empty / error | 空收藏可返回全部，图标无匹配可清空。损坏的收藏不会自动覆写，写入失败时显示临时状态。模拟拒绝复制时，CSS、JSX 和 JSON 可手动选取 |

- 浏览器拒绝原生全屏时，原预览无法扩大。最终统一为覆盖浏览器视口的页内全屏，保留浏览器自身工具栏。修复了底部露白、窄屏工作台被压扁、搜索与 Esc 冲突。1340 × 900 下收起参数并全屏，画布实测 1314 × 812。
- 窄屏预览弹窗按可视高度限制，标题和操作保留，中间可滚动。按照 AGY 意见调整 CSS 声明换行与手机横滑提示。播放到队尾时只有序列横向移位，当前图标可见。
- 修复减弱动态改动中遗漏 Hook 导入造成的空白页。构建曾未能发现该问题，因此终验包含直接刷新工坊、核对标题、画布和控制台。
- 通过 `npm run verify:tokens`、生产构建、72 项 Node 测试及差异检查。19 个界面文件纳入样式检查。运行时复核 46 项变量和 4 个实测样式。冻结仪表盘 1340 × 1200 整页截图一致。桌面及手机各 15 个路由复验无控制台错误，实验室三页在 320、740、768、1024、1340 宽度没有页面横向溢出。
- 复制内容与权限拒绝、存储异常在隔离浏览器模拟。未在独立工程运行全部导出示例，未实测实体触屏、外部读屏器或长时间 GPU 资源占用。主包压缩后约 998 KB，仍有体积提示。

## Phase 03 · 组件文档

**2026-12-13 · 组件文档 `bd72537`，视觉修正 `4ef1110`。** 初版由两个 Pi 会话实现。AGY 额度恢复后参与首轮视觉审查。本次 Pi 修复两项对比度问题，AGY 修正焦点和参数列宽，并对照新旧截图。负责人通过 Chrome DevTools MCP 独立实测。

<a id="phase-03-visual"></a>

### 联合视觉复核 · 4 项通过

AGY 已查看 6 张返工后截图并对照旧版。复用 ComponentsSection、SearchableSelect、ComponentPreviewBox，保留路由焦点与窄屏单列。未新增组件或全局令牌。

| 原级别 | 首轮发现 | 修正与复验结果 |
| --- | --- | --- |
| P2 | [别名提示](../src/playground/sections/ComponentsSection.jsx#L338)与[选择框占位文字](../src/design-system/patterns/SearchableSelect.jsx#L171)暗色下原为 3.87∶1 | 局部使用 `--ds-text-muted` 后浅色 5.53∶1、深色 7.30∶1。别名提示悬停时分别为 5.03∶1、5.81∶1 |
| P2 | [选择框箭头](../src/design-system/patterns/SearchableSelect.jsx#L191)浅色下原为 2.57∶1 | 复用 `--ds-text-muted`，相对输入框底色，展开和收起均为浅色 5.53∶1、深色 7.30∶1 |
| P3 | [总览标题](../src/playground/sections/ComponentsSection.jsx#L155)和[详情标题](../src/playground/ComponentPreviewBox.jsx#L283)焦点框不同 | 复用 `--ds-border-focus` 和 `--ds-radius-item`。键盘进入时两页均有圆角焦点环，鼠标点击后标题获得焦点且不显示外框 |
| P3 | [参数表](../src/playground/ComponentPreviewBox.jsx#L31)前两列宽度上限使名称与类型换行 | 宽屏改用比例列，1340 宽下 SearchableSelect 三列由 144 / 192 / 604 调整到约 221 / 276 / 442 像素，三行参数均单行。320 宽保留单列，连续浏览的半栏说明也未溢出 |

复验涵盖 20 组详情和 15 个页面的桌面与窄屏布局、选择框展开、无结果、Esc 回焦和键盘选择。连续浏览下的 6 个组合组件在 4 种宽度展开说明后，未见参数文字横向溢出。61 项测试、令牌校验和构建通过，冻结仪表盘前后截图一致。未使用实体手机或外部读屏器。

### 交付与取舍

- [组件总览](../src/playground/sections/ComponentsSection.jsx) 复用 Input、已有检索评分、链接处理与侧栏。可从设计概览、侧栏、手机菜单和全站搜索进入。筛选保留在当前应用会话，刷新后清空。
- [详情页](../src/playground/ComponentPreviewBox.jsx) 复用原预览、源码、MorphIcon 与复制反馈，增加[使用边界与交互状态](../src/design-system/fixtures/componentGuides.fixtures.js)。现有分组含多个控件，按组保留 20 个独立地址，未将每个关联控件拆成新页面。总览只渲染索引，详情只展示当前组，避免重复维护演示代码。
- [目录测试](../scripts/component-catalog.test.mjs)和[详情测试](../scripts/component-details.test.mjs)覆盖索引、检索及说明数据。实际挂载、键盘和跳转由浏览器另验。

| 元素 | 沿用令牌 |
| --- | --- |
| 标题、指南、示例代码 | `--ds-font-large`、`--ds-font-body`、`--ds-font-menu`、`--ds-font-mono` |
| 分类与预览切换 | `--ds-text-primary`、`--ds-text-inverse`、`--ds-text-muted`、`--ds-radius-pill`、`--ds-space-8` |
| 目录、预览画布、悬停及焦点 | `--ds-surface-card`、`--ds-surface-soft`、`--ds-surface-hover`、`--ds-radius-card`、`--ds-border-focus` |

### 返工与验收

| 状态 | 实际结果 |
| --- | --- |
| default / hover | 明暗总览按组显示实际控件名，搜索 Input 后可见命中的名称。修正内联底色覆盖悬停样式。暗色未选分类数字对比度由 3.87∶1 提高到 7.30∶1 |
| focus-visible | 清除与空态重置后焦点回输入框。详情仅有一个主标题，焦点框收至文字范围。分开预览和代码的控制目标，切换时保留演示结果 |
| disabled / loading | 总览使用本地索引，没有新增异步加载或不可用入口。保留各组原有演示控件，未遍历所有控件组合 |
| empty / error | 长词无匹配可重置。错误或跨组 ID 回到原板块。模拟拒绝复制时选中代码供手动复制 |

- 验证了全部 20 组原链接的单组展示和标题回焦，桌面 1340 宽、手机 320 宽均无页面横向溢出。桌面及手机各检查 15 个页面。浏览器前进、后退、Ctrl/Cmd + K 入口、选择框回填和 SVG 图表切换已抽查。
- 在隔离浏览器中比对 20 组复制请求与代码文本。实际复制成功提示另用 JellyDock 抽查。未在外部工程逐组安装示例，未使用实体手机或外部读屏软件。
- Token 校验、构建、61 项测试和差异检查通过。16 个消费端文件受样式检查。冻结案例 14 个文件、1340 × 1200 整页截图、46 项运行时变量与 4 处样式均通过。构建仍有主包体积提示。

### 20 组示例与旧链接

一个示例可能包含多个控件。保留每组的地址和原始示例，旧地址直接打开该组详情。板块地址继续提供原有的连续浏览方式。总览入口为 `#components`，不改变首页四个顶层分区。

| 原板块 | 详情 ID，按现有搜索索引排序 | 现有入口 |
| --- | --- | --- |
| `#primitives` 基础组件 | Button、MorphingDialog、Slider、Table、Command、IconifyIcon | 表单、浮层、反馈、表格、命令与图标 |
| `#patterns` 组合组件 | StatKpiCard、MetricListRow、NotificationPopover、SearchableSelect、CommandCombobox、FloatingSidebar | 首页相关组件、悬浮侧栏更新、案例关联 |
| `#charts` 图表 | EChartCard | 面积图、双向柱图、环形图共用图表示例 |
| `#motion` 动效 | MagicCard、AnimatedList、LayoutMotion、TiltedCard、JellyRadio、JellyDock、BounceCards | 首页相关组件、聚光卡片和果冻导航更新、案例关联 |

旧地址拼写为板块加斜杠和 ID，例如 `#patterns/SearchableSelect`。所有示例使用[搜索索引](../src/design-system/fixtures/docsSearch.fixtures.js)中的名称与别名。BorderBeam 沿用 MagicCard，CursorFeedbackToast 沿用 NotificationPopover。案例的 `#templates` 子目标仍走案例页。

## 已确认的 35 项决策

这部分记录用户选择。它和下文的实现方案分开维护。仅当用户修订决定时才更改本表，并同步检查受影响的阶段。

| 编号 | 约定 |
| --- | --- |
| Q01–04 定位 | 01 服务本人和 AI，也对外展示。02 积累个人语言、真实模板与开发体系。03 共享字体、间距逻辑、交互和可访问性，配色、材质、密度、动效随项目调整。04 正式库追求可靠复用，实验室保留探索。 |
| Q05–09 语言 | 05 默认 Maple Medium、舒适留白、柔和悬浮形态、连续反馈和中性底色。06 正式项目优先复用再有限创造，实验自由。07 首页采用个人工作室定位。08 区分核心原则、默认风格与按需效果。09 区分参考、原创实验和成熟组件，写明来源与许可。 |
| Q10–15 资产 | 10 实验快速积累，正式库谨慎准入。11 每个任务结束都提炼经验，可不收录。12 实验本地引用，正式项目按需引入源码，暂缓 CLI。13 人与智能体都要能查阅规范。14 允许淘汰，保护已有依赖和冻结案例，删除或破坏兼容前另行确认。15 开放式个人系统，优先个人使用。 |
| Q16–21 架构 | 16 首页、文档、沉浸实验三种布局。17 首页、设计系统、实验室、作品四个顶级入口。18 品牌配一件精选交互作品，人工选择，不轮播。19 搜索在顶栏，支持 Ctrl/Cmd + K。20 组件总览与独立详情并存。21 实验统一操作框架，视觉隔离，按需暂停、重置、退出。 |
| Q22–26 视觉 | 22 创意展示和安静阅读按场景共存。23 分离式顶栏。24 文档灵动岛由用户手动收起并记忆。25 四种渐变是个人收藏，不承担全站识别。26 动态背景按场景启用，不铺满阅读页。 |
| Q27–31 组织 | 27 可广泛用卡片，服从信息分组。28 空间连续、物理反馈、可打断、减弱动态。29 明暗同等质量，默认浅色。30 收藏先归入实验室。31 同类内容可统一模板，异类内容避免机械套用。 |
| Q32–35 实施 | 32 正式区域和实验控制面板只用 --ds-*，实验内部隔离，参考案例按专属规范。33 保留成熟资产，系统重构。34 负责人裁决，用户验收重要阶段。35 专属 Skill 暂缓到真实项目验证后。 |

## 变更裁决

优先级为可访问性、项目既有规范、组件复用、视觉新颖度。用户已撤回最初的特效禁令。渐变、材质与动效按需要使用，卡片聚光在内部，普通控件与边线保持中性。首页不常驻侧栏。后续追加的果冻顶栏只影响桌面文字胶囊，保留原生链接和固定命中区，移动菜单静态。

## Phase 02 整页验收清单

**用户已确认的首页设计。** 保留四色叠片作为单一主作品，补上选色与复制，让访客在离开首页前就能用上收藏。精选作品只挑一件真实案例，提供看原图、开成品、查组件三条路径。更新指向已实现的变化，页尾承担回顶和源码访问。用户明确提出的果冻导航保持原行为。上述取舍不限制其他页面的表现。

| 编号 | 需要用户能完成的动作 | 本轮验收条件 |
| --- | --- | --- |
| H1 品牌 | 理解用途并进入设计系统或实验室 | 单一标题与双入口，保留顶部四区果冻导航与搜索 |
| H2 精选交互 | 识别四种配色，主动切换并复用 | 叠片可点击、键盘切换，选择和反馈明确，减弱动态有效 |
| H3 精选作品 | 看清案例、预览原图、打开成品及跳到相关组件 | 保留原图比例与回焦，图片不可用仍可打开成品 |
| H4 更新 | 区分实际变更与常驻入口，直达示例 | 基于 Git 可核对的内容与日期，链接可达 |
| H5 页尾 | 返回首页顶部、访问项目仓库 | 键盘可用，焦点与滚动位置一致，不污染路由 |
| H6 整体 | 在不同屏幕与主题下完整浏览 | 统一版心、节奏、无横向溢出，键盘、移动、明暗、减弱动态及冻结案例回归 |

### 验收时按这条路径走

1. 从根路径进入，先看首屏能否说清用途。鼠标划过四个顶栏入口，再用 Tab、Enter 激活。返回首页检查焦点和选中态。
2. 直接选取四种渐变，再按空格轮换。检查读出的色名与当前顶片，复制后确认声明可在不引入本仓库令牌的情况下使用。
3. 打开仪表盘大图，切换适应窗口和原图。Esc 关闭后焦点回到预览入口。点击相关组件，确认标题未被顶栏遮挡。
4. 逐条进入最近更新，核对链接。返回后从页尾回到顶部，焦点落到标题。手机端和深色模式各检查一次关键路径。
5. 记录体验判断为「通过」「需调整」或「未验」。需调整时写明页面、触发方式、实际结果和验收预期，退回对应执行者。仅通过自动测试不能代替用户判断。

### 对应文件

| 事项 | 现行入口 |
| --- | --- |
| 首页、案例与更新编排 | [HomeSection](../src/playground/sections/HomeSection.jsx) · [首页数据](../src/design-system/fixtures/home.fixtures.js) · [案例数据](../src/design-system/fixtures/template.fixtures.js) |
| 色样与配色来源 | [PaletteSculpture](../src/playground/PaletteSculpture.jsx) · [颜色令牌](../src/design-system/tokens/colors.js) |
| 路由与焦点 | [UiPlayground](../src/playground/UiPlayground.jsx) · [站内链接](../src/playground/docLink.js) · [原图弹窗](../src/playground/CasePreviewDialog.jsx) |
| 顶栏、侧栏与搜索 | [DocsLayout](../src/playground/DocsLayout.jsx) · [共享果冻动效](../src/design-system/patterns/useJellyDockMotion.js) · [FloatingSidebar](../src/design-system/patterns/FloatingSidebar.jsx) · [DocSearch](../src/playground/DocSearch.jsx) |
| 规则和检查 | [设计规范](../DESIGN.md) · [令牌检查](../scripts/verify-tokens.mjs) · [路由测试](../scripts/site-routes.test.mjs) |

## Phase 02 组件与令牌速查

已有的 Button、CasePreviewDialog、Dialog、PaletteSculpture 和站内链接处理函数继续使用。保留原有 JellyDock 动效、顶部搜索与主题切换。页内 SectionHeading 只合并两处重复排版。色样数据见[四色映射](../src/design-system/fixtures/palette.fixtures.js)，最近更新的目标约束见[首页链接测试](../scripts/home-links.test.mjs)。

| 元素 | 主要令牌 |
| --- | --- |
| 品牌标题、说明与署名 | `--ds-font-display`、`--ds-font-metric`、`--ds-font-heading`、`--ds-font-body`、`--ds-font-mono` |
| 版心、分区和控件 | `--ds-layout-max-width`、`--ds-space-2`、`--ds-space-4`、`--ds-space-8`、`--ds-space-10`、`--ds-space-12` |
| 叠片和直接选色 | `--ds-gradient-mist-peach`、`--ds-gradient-mint-sky`、`--ds-gradient-aqua-blush`、`--ds-gradient-apricot-ice` |
| 案例预览、边界与键盘焦点 | `--ds-surface-soft`、`--ds-surface-card`、`--ds-border-default`、`--ds-border-focus`、`--ds-radius-card`、`--ds-radius-inner` |
| 目录、更新、页尾 | `--ds-text-primary`、`--ds-text-muted`、`--ds-surface-hover`、`--ds-radius-item`、`--ds-radius-pill` |

**设计取舍。** 取消整张横向大卡。首页取景突出仪表盘上部，完整内容交给原图查看器与可运行案例。色样渲染使用已有令牌，复制给访客的是可独立使用的渐变声明。未添加自动播放、全屏底纹、轮播、外部依赖或新的路由层。

<a id="phase-02-review"></a>

## 2026-12-13 · Phase 02 验收结果

**本地代码 `2e0bfce`。技术验收和用户评审均已通过，后随工作室改版发布。** 本阶段从 `5717fe8` 起算。Pi 负责页面、案例弹窗和更新数据，Qoder 负责叠片与复制，负责人核对差异并在 Chrome DevTools MCP 独立复验。

[桌面浅色](phase-02/desktop.jpg) · [桌面深色](phase-02/dark.jpg) · [手机浅色](phase-02/mobile.jpg) · [手机深色](phase-02/mobile-dark.jpg)

| 项目 | 负责人复验 | 留给用户判断 |
| --- | --- | --- |
| H1 品牌与入口 | 8 个视口副题单行，两入口同排。平板从上下堆放改为双列 | 第一屏是否能表达你本人对设计与实验的兴趣 |
| H2 互动作品 | 4 种色样可点选，Enter / 空格可轮换。正常、拒绝、延迟成功、延迟拒绝分别覆盖全部颜色。选色时热区稳定，成功反馈不推移下一段 | 四色叠片是否继续作为首页主作品 |
| H3 精选作品 | 预览、原图、适应窗口、Esc 回焦、案例直达和三个组件链接通过。模拟封面失败后成品链接仍可用 | 预览取景和图文比例是否合适 |
| H4 最近更新 | 三条记录与 2026-12-13 提交 5717fe8、8ac52c3、cfefa20 核对，点击定位准确 | 当前三条主题是否适合长期展示 |
| H5 页尾 | 仓库地址与项目一致，回顶后滚动位置为 0，焦点回到 H1 | 页尾是否保留目前的简洁程度 |
| H6 整体 | 320、390、740、768、1024、1340、1440、1920 宽无页面横向溢出。桌面和手机各 14 个路由，20 个既有示例目标保留。9 个首页内链均实点，标题未被顶栏遮挡 | 用户独立体验桌面和手机后确认 |

### 返工与本轮沉淀

- 预览弹窗在 320 宽时，关闭按钮超出右边界。改为窄屏隐藏两个装饰图标并允许换行，实测三个操作同排，弹窗内部没有横向溢出。
- 复制薄荷天空后立即切色，延迟的成功提示曾错误指向杏色冰川。现在只处理仍有效的复制结果，过期失败也不会抢焦点。成功提示保留原按钮尺寸，作品标题位移从 26 降至 0。权限被拒后才展开手动复制区。
- 只看默认文案会漏掉热区移动。桌面切换短色名与长色名时原来横移约 15 像素。为色名留出稳定宽度，验收时比较全部四种名称。
- 设计经验先留在本页，不自动写入公共规范或 Skill。下一阶段可复用的检查是「连续切换时对比标签、操作结果与焦点归属」。

### 工程验证与范围

`npm run verify:tokens`、`npm run build`、`node --test scripts/*.test.mjs`、`git diff --check` 已通过。46 项测试含 3 项首页更新数据与路由检查。源码检查覆盖 112 个 CSS 变量、46 项镜像、15 个消费文件。运行时 `node scripts/verify-tokens.mjs --runtime <采样文件>` 核对 46 个变量及 4 个实际样式。冻结案例 14 个构建文件哈希相同，1340 × 1200 浅色完整视口前后截图一致。

- **default / hover / focus-visible** 覆盖浅深主题、色样选中、复制按钮悬停、键盘切换与弹窗焦点恢复。**disabled** 没有新增禁用场景。**loading** 检查延迟复制时更换选择。**empty** 无精选案例时按代码隐藏，未替换真实数据做空集浏览器测试。**error** 模拟剪贴板拒绝和封面失败。
- 已验证真实浏览器成功反馈。声明内容与延迟、拒绝路径通过隔离浏览器内的剪贴板替身核对，未读取用户系统剪贴板。截图来自浏览器模拟，未用实体手机或外部读屏软件。Vite 仍提示主包较大。冻结案例单独访问时原有 favicon 请求可能返回 404。
- 最近更新是人工策展，新增时在首页数据中维护真实日期、板块和目标。现有测试验证字段、顺序与索引，日期真实性仍需对照提交记录。

## 后续维护

每次任务结束先更新页首的**累计完成情况**，再写下一步。把新能力并入对应模块，保留已交付内容，注明本地与线上版本、复验范围、返工结论和未验证项。只有用户确认或实际发布后，才更新相应状态。后续阶段落地时，将已验证的能力移到页首，保留仍需交付的部分。

业务代码与交接文档分开提交，避免文档引用自身尚未生成的提交号。按重要性留少量截图和验证记录。未经确认的建议只列为待选。不要将中间消息、聊天全文、配置凭据、本机路径和调试转储写入仓库。
