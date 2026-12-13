# TimYu'ui — 个人设计系统与前端交互实验室

[项目交接与阶段验收](docs/HANDOFF.md) · [作品复盘与资产筛选](docs/CASE-REVIEW.md) · [设计规范](DESIGN.md)

首页展示可交互的渐变色样和精选作品。进入设计系统查阅规范与组件，进入实验室调试背景和图标。顶部搜索或 Ctrl/Cmd + K 可以直达页面、组件与案例。默认浅色，可切换深色。复制示例需沿用本项目依赖和 `@` 指向 `src` 的别名。

- **技术栈**：React 19 + Vite 6 + Tailwind CSS v4 + Shadcn UI + Magic UI + Motion + Iconify + ECharts (SVG)
- **自托管字体**：本地 `src/assets/fonts/maple-medium.woff2` + `Inter` / `Noto Sans SC` 回退 + `tabular-nums`
- **设计系统资产**：
  - `src/design-system/tokens/`：单一数据源（JS + JSDoc + `--ds-*` 前缀 `tokens.css`），浅色默认、深色可切换
  - `src/design-system/primitives/`：Shadcn UI + Magic UI + Iconify 统一出口
  - `src/design-system/patterns/`：零业务文案耦合的通用组合组件
  - `src/design-system/fixtures/`：独立演示数据与文档搜索索引
  - `src/playground/`：全站导航与 Hash 路由，保留原有 12 个板块及 20 组示例的深链接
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

## 页面入口

| 页面 | 站内地址 |
| --- | --- |
| 首页 | `/` 或 `#home` |
| 设计系统 | `#principles`，从 `#components` 查找组件，示例直达 `#patterns/SearchableSelect` |
| 实验室 | `#lab` 浏览实验和渐变收藏，动态背景 `#backgrounds`，动态图标 `#morphicons` |
| 作品 | `#templates`，数据仪表盘 `#templates/2026.12.7`，等离子晶球 `#templates/2026.12.8` |

在首页点击色片，或聚焦后按 Enter、空格轮换配色。桌面版设计系统可手动收起侧栏，浏览器会记住选择。窄屏通过顶部菜单切换页面。

组件总览按基础组件、组合组件、图表和动效组织 20 组示例。可以按中文、英文或别名搜索，进入详情切换预览和代码，查看适用范围、交互状态、参数与键盘说明。返回总览时保留本次筛选，刷新后恢复全部。直接访问 `#patterns` 等原板块可以连续浏览，原有示例深链接打开对应组的详情。

实验室可收藏两个工坊和四种配色，收藏只保存在当前浏览器。点击色样查看两端色值和 CSS，进入工坊可实时调参、收起面板、全屏预览、复制 JSX 或 JSON 配置。两个工坊默认暂停，按 Esc 退出页内全屏。重置背景会恢复当前预设，重置图标会恢复默认序列和筛选。需要保留本次参数时请复制配置。

作品页可查看成品、设计复盘、资产去向和来源。仪表盘保留[独立冻结版本](public/cases/2026.12.7/index.html)与原图。搜索 Dashboard 或 WebGL 可分别直达复盘。晶球先显示实拍图，按「启动体验」才加载 WebGL。开启减少动态时初始暂停，按「继续」可主动播放。浏览器禁用本地存储时仍能切换主题和折叠侧栏，偏好可能无法保存。

## 优先级红线

**`截图复现任务 > 项目特有规范 > 个人通用规范`**
