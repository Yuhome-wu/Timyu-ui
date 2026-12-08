import { useState } from 'react';
import { Archive, ShieldCheck } from 'lucide-react';
import { Switch } from '../../design-system/primitives/index.js';
import { EChartCard } from '../../design-system/patterns/index.js';
import {
  NORM_A_AREA_OPTION,
  NORM_A_DIVERGING_BAR_OPTION,
  NORM_A_RING_OPTION,
  NORM_B_DASHBOARD_SVG_ARCHIVE,
} from '../../design-system/fixtures/charts.fixtures.js';
import { CHART_TOKENS } from '../../design-system/tokens/index.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';

export default function ChartsSection() {
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">08. 图表设计规范（双规严格隔离）</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          为防止通用图表标准污染高保真截图复现坐标，图表规范严格拆分为两条独立体系：
          <strong style={{ color: 'var(--ds-text-primary)' }}> 规范 A（面向复用的 ECharts SVG 通用规范）</strong>
          与{' '}
          <strong style={{ color: 'var(--ds-text-primary)' }}>规范 B（Dashboard 手绘内联 SVG 归档规格）</strong>。
        </p>
      </div>

      {/* NORM A: Reusable ECharts SVG */}
      <ComponentPreviewBox
        title="规范 A · ECharts (SVG) 通用复用图表规范"
        description="所有新项目数据可视化默认经由 EChartCard + createBaseChartOption() 渲染，强制 SVG 输出、ResizeObserver 自适应与演示数据标识。"
        controls={
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <Switch
              checked={simulateReducedMotion}
              onCheckedChange={setSimulateReducedMotion}
            />
            <span style={{ color: 'var(--ds-text-muted)' }}>模拟减少动态 (animation: false)</span>
          </label>
        }
        usage={[
          '渲染器固定为 renderer: "svg"，保证高分屏清晰度并与页面 Maple Medium / tabular-nums 字体保持一致。',
          '组件卸载必须执行 observer.disconnect() 与 chart.dispose()，避免多图切换内存泄漏。',
          CHART_TOKENS.disclosureRule,
          '检测到 prefers-reduced-motion: reduce 时自动关闭图表入场动画。',
        ]}
        params={[
          { param: 'renderer', value: CHART_TOKENS.renderer, note: '矢量渲染，避免 Canvas 高分屏发虚' },
          { param: 'axis.gridlineDash', value: '[3, 4] (#e5e7eb)', note: '1px 水平虚线网格' },
          { param: 'area.lineColor', value: CHART_TOKENS.area.lineColor, note: '面积图主折线 + 48%→2% 垂直渐变' },
          { param: 'divergingBar', value: `${CHART_TOKENS.divergingBar.positiveColor} / ${CHART_TOKENS.divergingBar.negativeColor}`, note: '正负双向 10px 胶囊柱，端部圆角 5px' },
          { param: 'tooltip.bg / radius', value: `${CHART_TOKENS.tooltip.backgroundColor} / ${CHART_TOKENS.tooltip.borderRadius}px`, note: '深色高对比悬浮气泡' },
        ]}
        code={`import { EChartCard } from '@/design-system/patterns';
import { NORM_A_AREA_OPTION } from '@/design-system/fixtures/charts.fixtures';

<EChartCard
  title="周请求趋势"
  subtitle="SVG 矢量渲染 · 支持悬浮提示与自适应缩放"
  option={NORM_A_AREA_OPTION}
  height={230}
  isDemoData
/>`}
      >
        <div className="mb-3 flex items-center gap-2 text-xs" style={{ color: 'var(--ds-accent-teal)' }}>
          <ShieldCheck className="size-4" />
          <span>以下 3 张示例均使用独立 fixtures 演示数据，与参考案例指标完全解耦。</span>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <EChartCard
            key={`area-${simulateReducedMotion}`}
            title="趋势面积图"
            subtitle="虚线网格 [3, 4] · 青绿垂直渐变"
            option={NORM_A_AREA_OPTION}
            height={224}
            isDemoData
            reducedMotion={simulateReducedMotion || undefined}
          />
          <EChartCard
            key={`bar-${simulateReducedMotion}`}
            title="双向对比胶囊柱"
            subtitle="正负堆叠 · 10px 宽 · 5px 端圆角"
            option={NORM_A_DIVERGING_BAR_OPTION}
            height={224}
            isDemoData
            reducedMotion={simulateReducedMotion || undefined}
          />
          <EChartCard
            key={`ring-${simulateReducedMotion}`}
            title="状态占比环形图"
            subtitle="6 色标准色板 · 2px 白边分隔"
            option={NORM_A_RING_OPTION}
            height={224}
            isDemoData
            reducedMotion={simulateReducedMotion || undefined}
          />
        </div>
      </ComponentPreviewBox>

      {/* NORM B: Dashboard Hand-Crafted Inline SVG Archive */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Archive className="size-4" style={{ color: 'var(--ds-accent-coral)' }} />
            <h2 className="text-sm font-semibold">
              规范 B · Dashboard 手绘内联 SVG 复现规格（只读归档）
            </h2>
          </div>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--ds-accent-coral-soft)',
              color: 'var(--ds-accent-coral)',
            }}
          >
            仅归档 · 禁止混入规范 A
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          以下硬编码坐标系、柱长与半径来源于 300×270 参考截图高保真复现任务，完整原文归档于{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>docs/cases/dashboard-zh-repro/DESIGN.md</code>{' '}
          与{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>backup/index.html</code>，供溯源核对，不作为新项目默认参数。
        </p>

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
                <th className="py-2 pr-3 font-medium">归档图形</th>
                <th className="py-2 pr-3 font-medium">固有坐标系</th>
                <th className="py-2 pr-3 font-medium">几何参数</th>
                <th className="py-2 pr-3 font-medium">视觉风格</th>
                <th className="py-2 font-medium">原样硬编码数据</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
              {NORM_B_DASHBOARD_SVG_ARCHIVE.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">{item.name}</td>
                  <td
                    className="py-2.5 pr-3 whitespace-nowrap"
                    style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-accent-blue)' }}
                  >
                    {item.viewBox}
                  </td>
                  <td className="py-2.5 pr-3" style={{ color: 'var(--ds-text-subtle)' }}>
                    {item.plotArea}
                  </td>
                  <td className="py-2.5 pr-3" style={{ color: 'var(--ds-text-muted)' }}>
                    {item.styling}
                  </td>
                  <td
                    className="py-2.5"
                    style={{ fontFamily: 'var(--ds-font-mono)', color: 'var(--ds-text-muted)' }}
                  >
                    {item.hardcodedValues}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
