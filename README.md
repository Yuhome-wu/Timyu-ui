# TimYu'ui V1.2 — 个人通用前端模板

默认浅色，可切换深色。12 个板块，20 组可运行示例。Ctrl/Cmd + K 搜索板块、组件与案例。复制示例需沿用本项目依赖和 @ 指向 src 的别名。

- **技术栈**：React 19 + Vite 6 + Tailwind CSS v4 + Shadcn UI + Magic UI + Motion + Iconify + ECharts (SVG)
- **自托管字体**：本地 `src/assets/fonts/maple-medium.woff2` + `Inter` / `Noto Sans SC` 回退 + `tabular-nums`
- **设计系统资产**：
  - `src/design-system/tokens/`：单一数据源（JS + JSDoc + `--ds-*` 前缀 `tokens.css`），浅色默认、深色可切换
  - `src/design-system/primitives/`：Shadcn UI + Magic UI + Iconify 统一出口
  - `src/design-system/patterns/`：零业务文案耦合的通用组合组件
  - `src/design-system/fixtures/`：独立演示数据与文档搜索索引
  - `src/playground/`：文档站（12 个板块，Hash 路由，支持 `#<板块>/<docId>` 子目标深链接）
- **工程门禁**：`DESIGN.md`、`AGENTS.md` 与 `npm run verify:tokens`

## 快速开始

```powershell
npm install
npm run verify:tokens   # Token 一致性、消费端样式写死检查、patterns 业务文案隔离
npm run dev             # 开发预览 http://127.0.0.1:5174
npm run build           # 生产构建
```

浏览器运行时采样复核（可选，需要先采集页面 `getComputedStyle` 结果为 JSON）：

```powershell
node scripts/verify-tokens.mjs --runtime <runtime.json>
node scripts/verify-tokens.test.mjs   # 校验脚本自身的聚焦测试
```

## 真实入口

- 文档站首页：`/`（Hash 路由，例如 `#patterns/SearchableSelect`）
- 参考案例静态页：`public/cases/2026.12.7/index.html`

## 优先级红线

**`截图复现任务 > 项目特有规范 > 个人通用规范`**
