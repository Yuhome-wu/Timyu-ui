import { ArrowRight, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { DESIGN_TOKENS } from '../../design-system/tokens/index.js';

const PRIORITY_LEVELS = [
  {
    rank: 'P0 · 最高优先级',
    title: '截图复现任务',
    tone: { bg: 'var(--ds-accent-coral-soft)', fg: 'var(--ds-accent-coral)' },
    desc: '当任务目标是对齐参考截图（如高保真复现 Dashboard）时，以像素结构、坐标与原始文案为准，个人通用规范自动让位。',
  },
  {
    rank: 'P1 · 项目层',
    title: '项目特有规范',
    tone: { bg: 'var(--ds-accent-teal-soft)', fg: 'var(--ds-accent-teal)' },
    desc: '具体仓库或品牌方定义的配色、字体、交互协议与业务组件，归档于对应案例目录（如 docs/cases/dashboard-zh-repro/）。',
  },
  {
    rank: 'P2 · 通用基线',
    title: '个人通用规范（本系统 V1.0）',
    tone: { bg: 'var(--ds-accent-blue-soft)', fg: 'var(--ds-accent-blue)' },
    desc: '约束新立项的 Web 应用与通用后台页面：提供克制、清爽、信息密度均衡的 Light 视觉基线与解耦组件资产。',
  },
];

const DECISIONS_SUMMARY = [
  {
    id: '01',
    topic: 'Token 共存策略',
    decision: '双轨镜像（--ds-* + verify-tokens.mjs）',
    detail: '新建 src/design-system/tokens/ 与 --ds-* CSS 层，不修改 dashboard.css 一行代码；脚本强制校验 46 项值镜像 0 漂移。',
  },
  {
    id: '02',
    topic: '暗色模式口径',
    decision: '方案 2：V1.0 冻结 Light Canonical',
    detail: 'V1.0 规范与文档站聚焦浅色主基线；Dashboard 现有 .dark 代码原样保留并标注为 V1.0 实验扩展，排期 V2 正式标准化。',
  },
  {
    id: '03',
    topic: '验收工具栈',
    decision: '直连 Chrome DevTools MCP',
    detail: '不回退至其他工具；所有视觉与计算样式验收均以本会话已连通的 Chrome DevTools MCP 截图与 DOM 探针为准。',
  },
  {
    id: '04',
    topic: '类型系统策略',
    decision: '纯 JS + JSDoc 类型标注',
    detail: '保持仓库轻量 jsconfig + .jsx 架构，通过 @typedef / @param 提供 IDE 补全与跨项目可读性，不引入 TS 编译成本。',
  },
  {
    id: '05',
    topic: '字体托管策略',
    decision: '本地主字体 + Google Fonts 回退',
    detail: '保留本地自托管 maple-medium.woff2（2.41 MB）与 Google Fonts Inter / Noto Sans SC 外链回退，不额外下载全量中文子集。',
  },
];

const PRINCIPLES = [
  {
    title: '1. 纸面克制、数据先行',
    body: '浅灰底 (#fafafa) 承载纯白卡片 (#ffffff) 与 1px 细灰边 (#e5e7eb)，静态无阴影，将视觉注意力让渡给 KPI 数值与图表趋势。',
  },
  {
    title: '2. 事实与建议严格分层',
    body: '所有规范表格清晰区分「已有设计事实」与「建议新增」，杜绝用新规范反向污染已经验收的参考案例。',
  },
  {
    title: '3. 零业务文案耦合',
    body: '组合组件 (patterns/) 严禁硬编码任何案例指标或业务文案；演示数据统一放在 fixtures/ 并由校验脚本自动巡检拦截。',
  },
  {
    title: '4. 图表双规隔离',
    body: '通用复用图表统一走 ECharts SVG（规范 A）；参考案例手绘内联 SVG 硬编码坐标单独归档（规范 B），绝不混写。',
  },
];

export default function PrinciplesSection({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--ds-accent-teal-soft)',
              color: 'var(--ds-accent-teal)',
            }}
          >
            <Sparkles className="size-3" />
            My Design System v{DESIGN_TOKENS.version}
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px]"
            style={{
              backgroundColor: 'var(--ds-surface-pill)',
              color: 'var(--ds-text-muted)',
            }}
          >
            Light Canonical · React 19 + Tailwind CSS v4 + Shadcn + Magic UI + Motion + ECharts
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight">
          01. 设计原则与架构约束
        </h1>
        <p
          className="mt-2 max-w-3xl text-sm leading-[1.6]"
          style={{ color: 'var(--ds-text-muted)' }}
        >
          本设计系统由已验收的高保真数据仪表盘沉淀而来，目标不是改版既有界面，而是将其色彩、排版、间距、交互微动效与组件工程资产抽离为可跨项目复用的单一事实源。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('colors')}
            className="inline-flex items-center gap-1.5 rounded-[var(--ds-radius-control)] px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'var(--ds-text-primary)',
              color: 'var(--ds-text-inverse)',
            }}
          >
            <span>浏览色彩令牌</span>
            <ArrowRight className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('patterns')}
            className="inline-flex items-center gap-1.5 rounded-[var(--ds-radius-control)] border px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
            style={{
              borderColor: 'var(--ds-border-default)',
              color: 'var(--ds-text-primary)',
            }}
          >
            <span>查看解耦组合组件</span>
          </button>
        </div>
      </div>

      {/* Priority Rule */}
      <div
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4" style={{ color: 'var(--ds-accent-coral)' }} />
          <h2 className="text-base font-semibold">硬性优先级仲裁规则</h2>
        </div>
        <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
          写入根目录 DESIGN.md 与 AGENTS.md，防止通用设计系统误伤高保真截图复现类任务。
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {PRIORITY_LEVELS.map((item) => (
            <div
              key={item.rank}
              className="rounded-[var(--ds-radius-inner)] border p-4"
              style={{
                borderColor: 'var(--ds-border-default)',
                backgroundColor: 'var(--ds-surface-soft)',
              }}
            >
              <span
                className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: item.tone.bg, color: item.tone.fg }}
              >
                {item.rank}
              </span>
              <h3 className="mt-2.5 text-sm font-semibold">{item.title}</h3>
              <p
                className="mt-1.5 text-xs leading-[1.55]"
                style={{ color: 'var(--ds-text-muted)' }}
              >
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Core Principles */}
      <div className="grid gap-4 md:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <div
            key={p.title}
            className="rounded-[var(--ds-radius-card)] border p-5"
            style={{
              backgroundColor: 'var(--ds-surface-card)',
              borderColor: 'var(--ds-border-default)',
            }}
          >
            <h3 className="text-sm font-semibold">{p.title}</h3>
            <p
              className="mt-1.5 text-xs leading-[1.6]"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              {p.body}
            </p>
          </div>
        ))}
      </div>

      {/* 5 Confirmed Architecture Decisions */}
      <div
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4" style={{ color: 'var(--ds-accent-teal)' }} />
          <h2 className="text-base font-semibold">V1.0 五项已冻结架构决策</h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className="border-b"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  color: 'var(--ds-text-muted)',
                }}
              >
                <th className="py-2 pr-3 font-medium">编号</th>
                <th className="py-2 pr-3 font-medium">议题</th>
                <th className="py-2 pr-3 font-medium">采纳方案</th>
                <th className="py-2 font-medium">落地细节</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
              {DECISIONS_SUMMARY.map((d) => (
                <tr key={d.id}>
                  <td
                    className="py-2.5 pr-3 font-semibold"
                    style={{ fontFamily: 'var(--ds-font-mono)' }}
                  >
                    {d.id}
                  </td>
                  <td className="py-2.5 pr-3 font-medium whitespace-nowrap">{d.topic}</td>
                  <td
                    className="py-2.5 pr-3 font-semibold whitespace-nowrap"
                    style={{ color: 'var(--ds-accent-blue)' }}
                  >
                    {d.decision}
                  </td>
                  <td className="py-2.5 leading-[1.5]" style={{ color: 'var(--ds-text-muted)' }}>
                    {d.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
