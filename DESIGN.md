# TimYu'ui V1.2 — 个人通用前端设计规范

默认浅色，可切换深色。首页、设计系统、实验室、作品共享全站搜索。Ctrl/Cmd + K 搜索页面、组件与案例。复制示例需沿用本项目依赖和 `@` 指向 `src` 的别名。

> **硬性优先级红线（最高约束）**：
> **`截图复现任务 > 项目特有规范 > 个人通用规范`**
>
> 本文档约束新建前端项目、个人组件库演进与通用页面开发。凡以**截图高保真复现**为目标的任务，本通用规范自动让位，严格服从目标截图与该项目专属规范。
>
> - 首个完整参考案例（Dashboard 简体中文高保真复现）专属规范随案例归档于：[public/cases/2026.12.7/backup/DESIGN.md](public/cases/2026.12.7/backup/DESIGN.md)，静态页入口 [public/cases/2026.12.7/index.html](public/cases/2026.12.7/index.html)。
> - 首页 `#home`、设计系统 `#principles`、实验室 `#lab`、作品 `#templates` 保留原有 12 个板块与 `#<板块>/<docId>` 深链接。桌面 `FloatingSidebar` 只在设计系统出现，记住用户的折叠选择。
> - 单一令牌数据源：`src/design-system/tokens/index.js` + `src/design-system/tokens/tokens.css`（`:root` 浅色 + `.dark` 深色），由 `npm run verify:tokens` 自动校验。

---

## 0. V1.0 架构与范围决策

| 编号 | 议题 | V1.0 定稿方案 | 边界说明 |
| --- | --- | --- | --- |
| 1 | Token 共存策略 | 双轨隔离（`--ds-*` 语义令牌层 + 镜像校验脚本） | 不修改 `src/styles/dashboard.css` 一行代码；`scripts/verify-tokens.mjs` 保证 46 项值镜像 0 漂移 |
| 2 | 暗色模式 | **V1.1 浅 / 深双轨语义令牌** | `tokens.css` 同时提供 `:root`（Light）与 `.dark`（Dark）完整 `--ds-*` 语义覆写，由 `verify-tokens.mjs` 强制校验无孤立变量；组件、图表与浮层全自动适配 |
| 3 | 视觉验收工具 | 直连已连通的 **Chrome DevTools MCP** | 不回退至其他无头工具；通过截图与 `getComputedStyle` 校验 |
| 4 | 类型系统 | 保持纯 JS（`jsconfig.json` + `.jsx`）+ JSDoc | 通过 `@typedef` / `@param` 保证跨项目可读性与 IDE 提示，不引入 TS |
| 5 | 字体托管策略 | 本地自托管 `maple-medium.woff2` + Google Fonts 回退 | 不下载全量 `Noto Sans SC` 子集；离线环境自动回退系统无衬线字体 |

---

## 1. 色彩系统（Light Canonical V1.0）

### 1.1 已有设计事实（与 Dashboard Light 区块 100% 镜像一致）

| Token | 色值 | Dashboard 镜像变量 | 用途 |
| --- | --- | --- | --- |
| `--ds-surface-page` | `#fafafa` | `--page` | 页面画布底色 |
| `--ds-surface-card` | `#ffffff` | `--background` | 卡片、工具栏纯白底色 |
| `--ds-surface-soft` | `#f8f9fa` | `--soft` | 内嵌报表行与预览画布底色 |
| `--ds-surface-pill` | `#f4f4f5` | `--pill` | 胶囊徽章、灰底图标、进度轨道 |
| `--ds-surface-hover` | `#f4f4f5` | `--hover-bg` | 按钮与工具栏悬停底色 |
| `--ds-surface-row-hover` | `#f8f9fa` | `--row-hover` | 列表行悬停底色 |
| `--ds-surface-report-hover` | `#f1f3f5` | `--report-hover` | 内嵌报表项悬停底色 |
| `--ds-text-primary` | `#18181b` | `--ink` | 主文字、主操作按钮、选中态 |
| `--ds-text-muted` | `#68686f` | `--muted` | 副标题、次要数值、坐标轴、页脚 |
| `--ds-text-subtle` | `#52525b` | `--slate` | 灰底图标、三点菜单标记 |
| `--ds-border-default` | `#e5e7eb` | `--border` | 1px 外卡细边框、竖分隔线 |
| `--ds-border-hover` | `#d4d4d8` | `--hover-border` | 悬停边框强化 |
| `--ds-border-gridline` | `#e5e7eb` | `--gridline` | 图表虚线网格 |
| `--ds-accent-coral` / `-soft` | `#f26b3a` / `#fff1ed` | `--coral` / `--coral-soft` | 珊瑚橙强调色与软底 |
| `--ds-accent-teal` / `-soft` | `#2ca59d` / `#e8f7f5` | `--teal` / `--teal-soft` | 青绿强调色与软底 |
| `--ds-accent-blue` / `-soft` | `#285d76` / `#edf2f7` | `--blue` / `--blue-soft` | 深青蓝强调色与软底 |
| `--ds-accent-gold` / `-soft` | `#f5a623` / `#fef7e6` | `--gold` / `--gold-soft` | 琥珀金强调色与软底 |
| `--ds-accent-orange` | `#fb923c` | `--orange` | 暖橙警示 / 状态色 |
| `--ds-accent-green` | `#22c55e` | `--green` | 正向增长高亮 |
| `--ds-status-danger` | `#ef4444` | `--notification` | 未读红点与危险警示 |
| `--ds-chart-area` | `#3baea0` | `--area` | 面积图折线与渐变基色 |
| `--ds-chart-bar-up` / `-down` | `#f59e0b` / `#155e75` | `--bar-up` / `--bar-down` | 双向柱正/负色 |
| `--ds-chart-ring-blue` | `#1e5f74` | `--ring-blue` | 进度环中段色 |

### 1.2 建议新增（V1.0 通用语义扩展）

| Token | 色值 | 原因与用途 |
| --- | --- | --- |
| `--ds-surface-muted` | `#f4f4f5` | 显式区分于 `--ds-text-muted`，彻底消除 Shadcn `--muted` 与 Dashboard `--muted` 的语义冲突 |
| `--ds-text-inverse` | `#ffffff` | 深底反白文字独立语义变量 |
| `--ds-border-checkbox` | `#a1a1aa` | 抽离原硬编码未选复选框描边 |
| `--ds-status-success*` | `#10b981` / `#ecfdf5` / `#a7f3d0` / `#065f46` | 统一 CursorFeedbackToast 与状态徽章成功色板 |
| `--ds-status-warning*` | `#f59e0b` / `#fffbeb` / `#fde68a` / `#92400e` | 统一警示气泡与提示横幅色板 |
| `--ds-chart-focus-ring` | `rgba(59, 174, 160, 0.25)` | 搜索跳转卡片焦点高亮环 |
| `--ds-border-focus` | `#0485f7` | 可搜索选择框等控件的焦点 / 展开态描边（截图复刻新增） |
| `--ds-surface-option-active` | `#ebebec` | 下拉选项胶囊高亮底色（截图复刻新增） |
| `--ds-text-placeholder` | `#71717a` | 输入类控件占位符文字（截图复刻新增） |
| `--ds-icon-muted` | `#9ca3a2` | 控件内嵌次要图标（chevron 等，截图复刻新增） |

---

## 2. 字体与排版系统

### 2.1 已有设计事实

| 维度 | 规范值 | 说明 |
| --- | --- | --- |
| 主字体栈 | `"Maple Medium", Inter, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif` | 本地 `src/assets/fonts/maple-medium.woff2` 优先 + Google Fonts 外链回退 |
| 等宽数字 | `font-variant-numeric: tabular-nums` | 全局数据卡片、表格、滚动数字必开 |
| 字阶 | `10px`(环心) / `11px`(xs) / `12px`(sm) / `13px`(menu) / `14px`(body) / `15px`(growth) / `16px`(heading) / `clamp(18px,1.5vw,21px)`(metric) / `clamp(28px,2.5vw,34px)`(large) | 适配高密度信息展示 |
| 字重与行高 | `400 / 600 / 650 / 700`；行高 `1.15 / 1.25 / 1.35 / 1.5 / 1.55` | 标题 `650` 保留于参考案例事实，新通用组件可收敛至 `600` |

### 2.2 建议新增

| Token | 规范值 | 用途 |
| --- | --- | --- |
| `--ds-font-mono` | `"Maple Medium", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` | 文档站代码片段、Token 路径表与参数列 |

### 2.3 界面提示

- 如果标题、控件或画面已经说明用途，删去重复引导。保留不易发现的操作、关键限制、真实状态和错误恢复方法。
- 组件文档保留选用依据、键盘操作和 API。工程约束、实现原理与给 AI 的维护备注写进源码注释或开发文档。
- 删减提示时保留可访问名称与状态播报。不要把多余文字移入读屏内容、工具提示或更小的字号。

---

## 3. 间距、圆角、边框与阴影系统

### 3.1 已有设计事实

- **间距节奏（4px 基准）**：`--ds-space-1..7` = `4 / 8 / 12 / 16 / 20 / 24 / 28px`。桌面外层左右内距 `28px`，栅格间距 `16px`，卡片内距 `20px`。
- **圆角**：外卡 `12px` (`--ds-radius-card`)、内嵌行/浮层 `10px` (`--ds-radius-inner`)、按钮/图标盒/输入框 `8px` (`--ds-radius-control`)、菜单项 `6px` (`--ds-radius-item`)、复选框 `4px` (`--ds-radius-checkbox`)、徽章 `999px` (`--ds-radius-pill`)。
- **边框与阴影**：外卡静态 `1px solid #e5e7eb`、无阴影；悬停边框过渡至 `#d4d4d8` 并叠加柔和投影 `--ds-shadow-card-hover`；浮层使用 `--ds-shadow-popover`。
- **图标体量**：常规图标 `18px`、描边 `1.7` (`--ds-icon-stroke`)；卡片图标盒 `36×36px`，紧凑列表图标盒 `32×32px`，工具栏按钮区 `30×30px`。

### 3.2 建议新增

- **扩展大间距**：`--ds-space-8 (32px)` / `--ds-space-10 (40px)` / `--ds-space-12 (48px)`，用于文档站与营销展示区留白。
- **浮层大圆角**：`--ds-radius-popover (20px)`，用于下拉 / 选择浮层等大圆角容器（截图复刻新增）。
- **Z-Index 层级阶梯**：`base: 0` / `sticky: 30` / `dropdown: 50` / `modal: 60` / `toast: 100`。

---

## 4. 布局与响应式规范（已有设计事实）

| 断点 | 容器与内距 | 栅格重排策略 |
| --- | --- | --- |
| 桌面 `≥ 1051px` | `max-width: 1280px`，左右 `28px`（有效内容 `1224px`） | 首行 6 列（4×1 + 1×2），二三行各 3 列（分析主卡跨 2 列且内部 62:38） |
| 平板 `≤ 1050px` | 左右内距 `16px`，卡片内距 `16px` | 首行四项 KPI 排 4 列，宽卡独占整行；第二行 `minmax(0,2fr) minmax(250px,1fr)` |
| 窄屏 `≤ 800px` | — | 第二行与第三行全部收敛为单列，取消卡片固定最小高度 |
| 移动 `≤ 560px` | 左右内距 `12px`，栅格 `gap: 12px` | KPI 收敛为 2 列，主分析组合卡改为上下堆叠（顶边 1px 分隔） |

---

## 5. 图表设计规范（双规严格拆分）

### 5.1 规范 A：ECharts (SVG) 通用复用规范（新项目默认）

统一经由 `src/design-system/patterns/EChartCard.jsx` 与 `createBaseChartOption()` 消费：

- **渲染器**：固定 `renderer: 'svg'`，保障矢量锐利与全局 `Maple Medium` / `tabular-nums` 一致。
- **生命周期**：必须绑定 `ResizeObserver` 自动自适应，并在组件卸载时执行 `observer.disconnect()` + `chart.dispose()`。
- **样式基线**：水平虚线网格 `[3, 4]`（`#e5e7eb`）、坐标刻度 `11px`（`#68686f`）、深色高对比 Tooltip（`#18181b` / `8px` 圆角）。
- **无障碍降级**：检测 `prefers-reduced-motion: reduce` 时自动关闭入场动画（`animation: false`）。
- **数据披露红线**：凡使用演示样例数据填充的图表，必须在副标题或卡片头显式标注 **「演示数据」**。

### 5.2 规范 B：Dashboard 手绘内联 SVG 复现规格（只读归档）

原 Dashboard 复现任务中的硬编码 SVG 坐标（`472×250` 面积图、`352×180` 双向 8 柱图、`44×44` `r=19` 进度环、`126×136` 人物插画）**完全独立归档**于 [public/cases/2026.12.7/backup/DESIGN.md](public/cases/2026.12.7/backup/DESIGN.md) 与 `public/cases/2026.12.7/backup/index.html`，绝不混入规范 A。

---

## 6. 交互与动画规范

| 类别 | 已有已验收参数 | 降级策略 |
| --- | --- | --- |
| 悬停微过渡 | `150ms–180ms ease`（底色/边框/柔和投影） | CSS `@media (prefers-reduced-motion: reduce)` 强制 `0.01ms` |
| 区块入场 `BlurFade` | `duration: 0.30–0.32s`，`offset: 3–4px`，`blur: 3–4px` | 外层 `<MotionConfig reducedMotion="user">` 自动关闭位移模糊 |
| 滚动数字 `NumberTicker` | `stiffness: 180`，`damping: 28`，配 `tabular-nums` | 减少动态模式下直接呈现终值 |
| 流光边框 `BorderBeam` | `borderWidth: 1.4px`，`duration: 9.5–11s`，**同屏 ≤ 2 处** | 减少动态模式下直接隐藏 |
| 环形进度 `AnimatedCircularProgressBar` | `strokeWidth: 7`，`gapPercent: 0`，CSS 变量传色，仅过渡 `stroke-dasharray, transform` | 禁止 `transition: all` 避免视图切换闪烁 |
| 指针轻提示 `CursorFeedbackToast` | 锚定指针上方 `14px`（自动防溢出、忽略 `(0,0)` 合成事件）；`0.14s` 进 → `1.0–1.2s` 停 → `0.45s` 上浮 `10px` 缓出 | 最多同屏 2 条 |

### 6.1 参数选择与操作反馈

- 一组短选项互斥时，优先复用 [JellyRadio](src/components/JellyRadio.jsx)。工坊、筛选和视图切换使用紧凑模式。保留选项原始值类型、可访问名称和面板关联。
- 原生按钮的命中范围固定。悬停时抬升内部胶囊，按下时收缩，松开后选中并回弹。折行后只推动同行邻项。减少动态时保留选中态、悬停对比和键盘焦点，关闭位移与缩放。
- 再次点击还会执行动作的控件沿用 Button。导航保留链接，独立开关保留各自的选中或展开状态。
- 复核时用真实数据量检查点击后的中间帧、快速换选和焦点，确认最终状态正确且实际看得到反馈。排查同类控件时先看共享组件和调用方。

### 6.2 浮层与弹出交互规范（V1.1 新增 · 吸收 Motion Primitives / Vaul / Base UI 精髓）

以「克制的物理弹簧 + 实色外壳与实色弹层 + 空间连续性」为核心，兼容浅色与深色模式，杜绝生硬淡入与花哨霓虹。日常文档一律使用实色外壳与实色弹层：底色取 `--ds-surface-card`、细边 `--ds-border-default`、投影 `--ds-shadow-popover`，不使用毛玻璃、背景模糊与光效：

| 浮层类型 | 核心交互与动效参数 | 材质与阴影规范 | 无障碍与降级 |
| --- | --- | --- | --- |
| **Morphing Dialog（原地变形弹窗）** | 触发卡片与展开弹窗共享 `layoutId`，点击触发器原地长成浮层；标题/图标使用 `layout="position"` 平滑位移；弹簧 `{ type: 'spring', bounce: 0.05, duration: 0.25 }`（或 `stiffness: 240, damping: 26`） | 实色遮罩（浅色 `--ds-surface-page`、深色 `--ds-surface-page` 加不透明度）+ 实色弹层 `--ds-surface-card` + 双层低透明投影 `--ds-shadow-popover` + `1px` 细边 | 支持 `Esc` 与点击遮罩关闭、焦点回退；`prefers-reduced-motion` 下关闭位移动画仅保留淡入淡出 |
| **Morphing Popover（原地变形气泡）** | 触发按钮与展开气泡共享 `layoutId`，弹簧 `{ type: 'spring', bounce: 0.08, duration: 0.30 }`；内容仅做透明度与轻微位移进出场，不使用模糊滤镜 | 实色卡面 `--ds-surface-card` + `--ds-border-default` 细边 + `--ds-shadow-popover` 双层柔和投影 | 点击外部或 `Esc` 关闭；减少动态下跳过进出场位移 |
| **Spring Drawer（手势物理抽屉）** | 基于 `motion/react` 手势拖拽（底部/右侧），内置顶部/侧边拖拽把手（handle），支持 1:1 跟手拖拽与松手速度/位移阈值自动关闭或弹回（弹簧 `stiffness: 340, damping: 32`） | 实色遮罩 + `--ds-radius-popover` 圆角 + `--ds-surface-card` 实色层与细边 | 支持 `Esc` / 遮罩点击 / 按钮关闭；减少动态下直接切入切出 |
| **Dropdown Menu & Tooltip（触发源方向缩放）** | 绑定 Radix `--radix-*-content-transform-origin` 从触发器方向微缩放（`scale(0.95) → scale(1)`，`150ms–180ms` 可中途打断）；下拉菜单项支持清晰悬停高亮与右侧快捷键对齐 | 实色容器 `--ds-surface-card` + `--ds-border-default` 1px 细边 + 双层低透明投影；Tooltip 延迟 `200ms` | 保留 Radix 完整键盘导航与 `aria-*` 语义 |

---

## 7. 组件资产清单与纳入标准

### 7.0 工坊按需演示（V1.2）

- **Background Studio 与 MorphIcon Studio 默认暂停**，由用户主动点击播放，避免开页即出现装饰动效。
- 文档示例中的 `BorderBeam` 流光默认关闭，仅在演示或强调单指标时开启；`MagicCard` 聚光只画在卡片内部，卡片外框始终保持中性色。
- 侧栏用共享胶囊表达悬停，当前页保留独立标记。全站搜索位于顶栏，只高亮当前选项。普通控件和卡片外框保持中性，聚光限制在卡片内部。系统开启减少动态效果时，导航与搜索直接切换到目标位置。
- 桌面主导航与 `JellyDock` 共享指针放大、抬升和选中回弹。文字入口保留原生链接与固定点击区域，只有内部胶囊参与形变。初次打开和同一区域内跳转不触发选中回弹。移动抽屉保持静态，开启减少动态效果后仍能辨认当前页与键盘焦点。
- 四种 Pastel Aurora 渐变是可选的色彩收藏，适合首页色样、色板和专项演示。首页以一件交互作品为视觉焦点，文档以阅读与检索为先。减少动态效果时，色样仍可手动换色。
- 同类内容可以复用统一的卡片模板。不同职责的内容应按信息层级选择目录、列表、预览画布或独立卡片。
- 所有动效遵循 `MotionConfig reducedMotion="user"`，系统减少动态时自动降级。

- **已入库通用组件（可直接取用）**：
  - 基础原语（`src/design-system/primitives/`）：Shadcn UI 全部 20 项 + Magic UI 全部 8 项 + React Bits 动态背景 2 项（`ShapeGrid`、`Grainient`）+ `@iconify/react`。
  - 解耦组合组件（`src/design-system/patterns/`，零业务文案）：`StatKpiCard`、`SectionCardHeading`、`MetricListRow`、`NotificationPopover`、`CommandCombobox`、`SearchableSelect`、`FloatingSidebar`、`MorphingDialog`、`MorphingPopover`、`SpringDrawer`、`CursorFeedbackToast`、`EChartCard`。
- **隔离归档（不混入通用库）**：
  - `CustomerPortraitArt`（案例专属插画）；
  - Dashboard 内联 SVG 坐标（归档为规范 B）；
  - Dashboard 业务文案与固定指标（随案例静态页归档，通用演示数据统一放 `src/design-system/fixtures/`）。

---

## 8. 工程清理记录

- 根目录冗余未引用的静态样式 `styles.css`（348 行，SHA-256 与 `backup/styles.css` 完全一致，全仓零引用）已在 V1.0 批次 C 清理；静态备份目录 `backup/` 原样完整保留。
