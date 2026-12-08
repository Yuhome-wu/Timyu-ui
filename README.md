# My Design System V1.0 — 独立通用前端模板

无任何业务耦合的完整个人通用前端起步模板（零缩水）：

- **技术栈**：React 19 + Vite 6 + Tailwind CSS v4 + Shadcn UI (20) + Magic UI (8) + Motion + Iconify + ECharts (SVG)
- **自托管字体**：本地 `src/assets/fonts/maple-medium.woff2` + Google Fonts `Inter` / `Noto Sans SC` 回退 + `tabular-nums`
- **完整设计系统资产**：
  - `src/design-system/tokens/`：Light Canonical V1.0 单一数据源（JS + JSDoc + `--ds-*` 前缀 `tokens.css`）
  - `src/design-system/primitives/`：Shadcn UI (20) + Magic UI (8) + Iconify 统一出口
  - `src/design-system/patterns/`：8 个零业务文案耦合的通用组合组件（`StatKpiCard`、`SectionCardHeading`、`MetricListRow`、`NotificationPopover`、`CommandCombobox`、`SearchableSelect`、`CursorFeedbackToast`、`EChartCard`）
  - `src/design-system/fixtures/`：独立演示数据
  - `src/playground/`：完整 10 板块交互式设计系统文档站（默认在 `/` 打开）
- **工程门禁**：`DESIGN.md`、`AGENTS.md` 与 `npm run verify:tokens`

## 快速开始

```powershell
npm install
npm run verify:tokens
npm run dev
```

## 优先级红线

**`截图复现任务 > 项目特有规范 > 个人通用规范`**
