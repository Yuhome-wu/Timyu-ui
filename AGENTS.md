# AGENTS.md — My Design System V1.0 前端工程与 Agent 协作约束

本文件约束在本仓库及复用本设计系统的所有 AI Coding Agent 行为。

## 1. 最高优先级仲裁规则（不可违背）

**`截图复现任务 > 项目特有规范 > 个人通用规范`**

1. 若当前任务目标是**还原或对齐用户提供的参考截图**，一切以截图视觉结构、坐标比例、原始文案与项目专属规范为准；通用设计系统（根目录 `DESIGN.md`）自动让位。
2. 若当前仓库存在项目特有规范（例如参考案例归档 `docs/cases/dashboard-zh-repro/DESIGN.md`），在该项目范围内优先遵循项目特有规范。
3. 仅在新建项目、新模块开发或无专属视觉稿约束时，默认遵循个人通用规范（根目录 `DESIGN.md` 与 `src/design-system/`）。

## 2. 目录与代码隔离红线

| 路径 | 职责 | 硬性约束 |
| --- | --- | --- |
| `src/design-system/tokens/` | Design Tokens 单一数据源（JS + JSDoc + `tokens.css`） | **仅定义 Light Canonical V1.0 令牌**；CSS 自定义属性严格使用 `--ds-*` 前缀，禁止污染 `:root` 裸变量 |
| `src/design-system/primitives/` | Shadcn UI (20) + Magic UI (8) + Iconify 统一导出 | 不新增额外 UI 组件库；不改写 Radix/Shadcn 核心无障碍行为 |
| `src/design-system/patterns/` | 跨项目可复用组合组件 | **严禁出现任何特定案例的业务文案或演示数值**（由 `scripts/verify-tokens.mjs` 自动拦截） |
| `src/design-system/fixtures/` | 独立演示数据与案例元信息 | 所有文档站及模板示例数据必须集中于此 |
| `src/playground/` | 设计系统文档站（`/playground`，10 板块 Hash 路由） | 保持 Light Canonical 展示，零外部路由依赖 |
| `src/styles/dashboard.css` | 冻结参考案例样式（含 V1.0 实验 `.dark` 扩展） | **V1.0 期间禁止修改**，避免破坏已验收 Dashboard 像素基准 |
| `backup/` | 原始零依赖 HTML/CSS 静态基准备份 | **严禁删除或修改其中任何文件** |
| `docs/cases/dashboard-zh-repro/` | 参考案例 #1 专属规范与图表规范 B 归档 | 与通用规范严格隔离 |

## 3. 关键工程规范

1. **语言与类型**：保持纯 JS（`jsconfig.json` + `.jsx`），所有导出 Token 与复用组件必须提供清晰的 JSDoc `@typedef` / `@param` 标注，不引入 TypeScript。
2. **暗色模式口径（V1.0）**：V1.0 设计系统与文档站冻结为 Light 单轨规范；保留参考案例已有的 `.dark .dashboard-root` 作 V1.0 实验扩展，不提前制定 V2 暗色 Token。
3. **图表规范双轨隔离**：
   - 通用图表必须走 **规范 A**（`EChartCard` + `createBaseChartOption()`，`renderer: 'svg'`，`ResizeObserver` + `dispose()`，`prefers-reduced-motion` 自动降级，演示数据必标「演示数据」）。
   - 禁止将 **规范 B**（Dashboard 手绘内联 SVG 固定坐标/柱长）写入任何通用组件或 `createBaseChartOption()`。
4. **已知避坑规则**：
   - Radix `TooltipTrigger asChild` 包裹含自有 `onClick` 的交互按钮（如 `AnimatedThemeToggler`）时，必须通过外层 `<span>` 或在组件内部合并 `onClick`，防止事件被吞没。
   - `AnimatedCircularProgressBar` 必须使用 CSS 变量传色并仅过渡 `stroke-dasharray, transform`，严禁 `transition: all`。
   - 指针锚定提示（`CursorFeedbackToast`）必须忽略 `(0, 0)` 合成点击坐标，防止退化至视口左上角。

## 4. 提交前必过验收门禁

每次改动完成后，必须依次通过以下全部门禁方可交付：

1. **Token 一致性与业务文案防泄漏校验**：
   ```powershell
   npm run verify:tokens
   ```
   必须退出码 `0`（46 项镜像 Token 零漂移、`tokens.css` 仅含 `--ds-*` 前缀、`patterns/` 零业务文案泄漏）。
2. **生产构建校验**：
   ```powershell
   npm run build
   ```
   必须退出码 `0`，无模块解析或样式编译报错。
3. **浏览器真实视觉与计算样式校验（仅使用 Chrome DevTools MCP）**：
   - 启动/连接本地 Vite 服务（`http://127.0.0.1:5173`）。
   - 通过 **Chrome DevTools MCP** 检查 `/`（Dashboard 参考案例）在 `1340×1200` Light 模式下的全页截图，对比基线确认零视觉回归，并执行 `getComputedStyle` 运行时采样配合 `node scripts/verify-tokens.mjs --runtime <json>` 复核。
   - 通过 **Chrome DevTools MCP** 检查 `/playground` 全部 10 个 Hash 板块（`#principles` 至 `#templates`），确认零 Console Error 且交互正常。
