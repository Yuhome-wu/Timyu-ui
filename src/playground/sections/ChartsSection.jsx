import { useState } from 'react';
import { Button, Switch } from '../../design-system/primitives/index.js';
import { EChartCard } from '../../design-system/patterns/index.js';
import {
  NORM_A_AREA_OPTION,
  NORM_A_DIVERGING_BAR_OPTION,
  NORM_A_RING_OPTION,
} from '../../design-system/fixtures/charts.fixtures.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';
import { getSectionTitle } from '../docSections.js';

const CHART_VARIANTS = [
  {
    id: 'area',
    label: '面积图',
    title: '趋势面积图',
    subtitle: '虚线网格 [3, 4] · 青绿垂直渐变',
    option: NORM_A_AREA_OPTION,
  },
  {
    id: 'diverging',
    label: '双向柱图',
    title: '双向对比胶囊柱',
    subtitle: '正负堆叠 · 10px 宽 · 5px 端圆角',
    option: NORM_A_DIVERGING_BAR_OPTION,
  },
  {
    id: 'ring',
    label: '环形图',
    title: '状态占比环形图',
    subtitle: '6 色标准色板 · 2px 白边分隔',
    option: NORM_A_RING_OPTION,
  },
];

export default function ChartsSection({ detailId = '', onNavigate }) {
  // detailId 已由 UiPlayground 用 getDocTarget 确认过；这里只把它当作视图 key，切换详情时整组重挂载。
  return <ChartsSectionView key={detailId || 'browse'} detailId={detailId} onNavigate={onNavigate} />;
}

function ChartsSectionView({ detailId, onNavigate }) {
  const detailLinks = { section: 'charts', detailId, onNavigate };
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);
  const [variantId, setVariantId] = useState('area');
  const activeVariant = CHART_VARIANTS.find((item) => item.id === variantId) ?? CHART_VARIANTS[0];

  return (
    <div className="space-y-[var(--ds-space-5)]">
      {detailId ? null : (
        <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
          {getSectionTitle('charts')}
        </h1>
      )}
      {/* 双轨隔离：通用图表走 EChartCard + createBaseChartOption（renderer 固定 svg）；规范 B 手绘内联 SVG 只归档在 charts.fixtures.js 与 docs/cases/。 */}

      <ComponentPreviewBox
        {...detailLinks}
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
        <div className="flex flex-col gap-[var(--ds-space-4)]">
          <div
            role="group"
            aria-label="图表类型"
            className="flex flex-wrap items-center gap-[var(--ds-space-2)]"
          >
            {CHART_VARIANTS.map((variant) => (
              <Button
                key={variant.id}
                size="sm"
                variant={variant.id === variantId ? 'secondary' : 'outline'}
                aria-pressed={variant.id === variantId}
                onClick={() => setVariantId(variant.id)}
              >
                {variant.label}
              </Button>
            ))}
          </div>
          <EChartCard
            key={`${activeVariant.id}-${simulateReducedMotion}`}
            title={activeVariant.title}
            subtitle={activeVariant.subtitle}
            option={activeVariant.option}
            height={280}
            isDemoData
            reducedMotion={simulateReducedMotion || undefined}
          />
        </div>
      </ComponentPreviewBox>

    </div>
  );
}
