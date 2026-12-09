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
        <h1 className="text-xl font-bold">08. 图表组件</h1>
        {/* AI-NOTE: 通用图表统一走规范 A（EChartCard + createBaseChartOption, renderer: 'svg'）；规范 B Dashboard 手绘内联 SVG 仅归档于 charts.fixtures.js & docs/cases/dashboard-zh-repro/ */}
      </div>

      {/* NORM A: Reusable ECharts SVG */}
      <ComponentPreviewBox
        title="ECharts (SVG) 图表套件"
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
        {/* AI-NOTE: 以下 3 张示例均使用独立 fixtures 演示数据，与参考案例指标完全解耦 */}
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

      {/* AI-NOTE: Chart Norm B (Dashboard Hand-Crafted Inline SVG Archive) is preserved in `src/design-system/fixtures/charts.fixtures.js` (`NORM_B_DASHBOARD_SVG_ARCHIVE`) for AI/engineering reference only, hidden from visual UI showcase. */}
    </div>
  );
}
