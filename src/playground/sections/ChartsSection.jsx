import { useState } from 'react';
import { Switch } from '../../design-system/primitives/index.js';
import { EChartCard } from '../../design-system/patterns/index.js';
import {
  NORM_A_AREA_OPTION,
  NORM_A_DIVERGING_BAR_OPTION,
  NORM_A_RING_OPTION,
} from '../../design-system/fixtures/charts.fixtures.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';
import { DOC_SECTIONS } from '../docSections.js';

const CHARTS_SECTION = DOC_SECTIONS.find((section) => section.id === 'charts');

export default function ChartsSection() {
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);

  return (
    <div className="space-y-5">
      <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
        {CHARTS_SECTION.index}. {CHARTS_SECTION.label}
      </h1>
      {/* 双轨隔离：通用图表走 EChartCard + createBaseChartOption（renderer 固定 svg）；规范 B 手绘内联 SVG 只归档在 charts.fixtures.js 与 docs/cases/。 */}

      {/* NORM A: Reusable ECharts SVG */}
      <ComponentPreviewBox
        docId="EChartCard"
        title="ECharts (SVG) 图表套件"
        controls={
          <label className="inline-flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] cursor-pointer">
            <Switch
              checked={simulateReducedMotion}
              onCheckedChange={setSimulateReducedMotion}
            />
            <span style={{ color: 'var(--ds-text-muted)' }}>减少动态（animation: false）</span>
          </label>
        }
        usage={[
          '通用图表统一走 EChartCard + createBaseChartOption()，渲染器固定 svg。',
          '演示数据必须显示「演示数据」标识；规范 B 的手绘内联 SVG 仅作归档，不得混入通用图表。',
          '组件卸载时断开 ResizeObserver 并 dispose 实例，避免多图切换内存泄漏。',
        ]}
        a11y={[
          '图表提供标题与副标题文本；关键数值在表格或正文中同样可获得，不依赖悬浮提示。',
          'prefers-reduced-motion 时关闭入场动画；容器尺寸变化由 ResizeObserver 自动重排。',
        ]}
        params={[
          { param: 'option', value: 'EChartsOption', note: '经 createBaseChartOption() 生成' },
          { param: 'isDemoData', value: 'boolean', note: '显示「演示数据」标识' },
          { param: 'reducedMotion', value: 'boolean', note: '强制关闭动画以便对照' },
          { param: 'height', value: 'number', note: '图表容器高度' },
        ]}
        code={`import { useState } from 'react';
import { Switch } from '@/design-system/primitives';
import { EChartCard } from '@/design-system/patterns';
import { NORM_A_AREA_OPTION } from '@/design-system/fixtures/charts.fixtures.js';

export default function EChartCardExample() {
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <div className="flex flex-col gap-[var(--ds-space-3)]">
      <label className="flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)]">
        <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} />
        <span>减少动态</span>
      </label>
      <EChartCard
        title="周请求趋势"
        subtitle="SVG 矢量渲染 · 演示数据"
        option={NORM_A_AREA_OPTION}
        height={240}
        isDemoData
        reducedMotion={reducedMotion}
      />
    </div>
  );
}`}
      >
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

    </div>
  );
}
