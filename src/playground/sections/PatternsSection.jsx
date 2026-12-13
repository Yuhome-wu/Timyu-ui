import { useState } from 'react';
import { BarChart3, Boxes, Compass, Layers, Settings } from 'lucide-react';
import {
  Button,
  IconifyIcon,
  Switch,
} from '../../design-system/primitives/index.js';
import {
  CommandCombobox,
  FloatingSidebar,
  MetricListRow,
  NotificationPopover,
  SearchableSelect,
  SectionCardHeading,
  StatKpiCard,
  dsFeedbackToast,
} from '../../design-system/patterns/index.js';
import {
  COMMAND_SEARCH_FIXTURES,
  KPI_FIXTURES,
  METRIC_LIST_FIXTURES,
  NOTIFICATION_FIXTURES,
  SEARCHABLE_SELECT_FIXTURES,
} from '../../design-system/fixtures/components.fixtures.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';
import { getSectionTitle } from '../docSections.js';

export default function PatternsSection({ detailId = '', onNavigate }) {
  // detailId 已由 UiPlayground 用 getDocTarget 确认过；这里只把它当作视图 key，切换详情时整组重挂载。
  return <PatternsSectionView key={detailId || 'browse'} detailId={detailId} onNavigate={onNavigate} />;
}

function PatternsSectionView({ detailId, onNavigate }) {
  const detailLinks = { section: 'patterns', detailId, onNavigate };
  const [useSpotlight, setUseSpotlight] = useState(false);
  const [useTicker, setUseTicker] = useState(false);
  const [kpiIndex, setKpiIndex] = useState(0);
  const [rowDensity, setRowDensity] = useState('compact');
  const [useAnimList, setUseAnimList] = useState(false);
  const [favoriteAnimal, setFavoriteAnimal] = useState('');
  const [demoNavId, setDemoNavId] = useState('overview');
  const [demoCollapsed, setDemoCollapsed] = useState(false);

  const demoSidebarGroups = [
    {
      label: '工作台',
      items: [
        { id: 'overview', label: '空间概览', badge: '01', icon: Compass },
        { id: 'components', label: '组件资产', badge: '02', icon: Boxes },
        { id: 'patterns', label: '组合模式', badge: '03', icon: Layers },
      ],
    },
    {
      label: '分析与配置',
      items: [
        { id: 'analytics', label: '数据图表', badge: '04', icon: BarChart3 },
        { id: 'settings', label: '外观设置', badge: '05', icon: Settings },
      ],
    },
  ];

  return (
    <div className="space-y-[var(--ds-space-5)]">
      {detailId ? null : (
        <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
          {getSectionTitle('patterns')}
        </h1>
      )}

      {/* 1. StatKpiCard */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="StatKpiCard"
        title="StatKpiCard · KPI 摘要卡片"
        controls={
          <div className="flex flex-wrap items-center gap-[var(--ds-space-3)] text-[length:var(--ds-font-xs)]">
            <label className="inline-flex items-center gap-[var(--ds-space-2)] cursor-pointer">
              <Switch checked={useSpotlight} onCheckedChange={setUseSpotlight} />
              <span style={{ color: 'var(--ds-text-muted)' }}>内部聚光</span>
            </label>
            <label className="inline-flex items-center gap-[var(--ds-space-2)] cursor-pointer">
              <Switch checked={useTicker} onCheckedChange={setUseTicker} />
              <span style={{ color: 'var(--ds-text-muted)' }}>滚动数字</span>
            </label>
          </div>
        }
        usage={[
          '一屏只渲染一个 KPI 摘要实例，其余数值交给 MetricListRow，避免重复卡片堆叠。',
          '内部聚光与滚动数字是可选变体，数据类页面默认关闭，仅在演示或强调单指标时开启。',
        ]}
        a11y={[
          '变体切换按钮用 aria-pressed 暴露当前选择，切换后焦点留在按钮上。',
          '趋势方向不只靠颜色表达：保留 ↑ / ↓ 图标与文案，数值开启 tabular-nums。',
        ]}
        params={[
          { param: 'tone', value: 'coral | teal | blue | gold | neutral', note: '语义色调' },
          { param: 'animated', value: 'boolean', note: '数字滚动，减少动态时直接呈现终值' },
          { param: 'spotlight', value: 'boolean', note: '可选卡片内部聚光，默认关闭；边框保持中性' },
        ]}
        code={`import { useState } from 'react';
import { IconifyIcon, Switch } from '@/design-system/primitives';
import { StatKpiCard } from '@/design-system/patterns';
import { KPI_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function StatKpiCardExample() {
  const [index, setIndex] = useState(0);
  const [spotlight, setSpotlight] = useState(false);
  const kpi = KPI_FIXTURES[index];

  return (
    <div className="grid w-full gap-[var(--ds-space-5)] lg:grid-cols-2 lg:items-center">
      <div
        role="group"
        aria-label="KPI 变体"
        className="flex w-full min-w-0 flex-col gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)]"
        style={{ backgroundColor: 'var(--ds-surface-pill)' }}
      >
        {KPI_FIXTURES.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={itemIndex === index}
            onClick={() => setIndex(itemIndex)}
            className="flex w-full min-w-0 items-center justify-between gap-[var(--ds-space-3)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-left text-[length:var(--ds-font-sm)] leading-[1.33] transition-colors hover:bg-[var(--ds-surface-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] cursor-pointer"
            style={{
              color: itemIndex === index ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
              fontWeight: itemIndex === index ? 600 : 500,
              ...(itemIndex === index ? { backgroundColor: 'var(--ds-surface-card)' } : null),
            }}
          >
            <span className="flex min-w-0 items-center gap-[var(--ds-space-2)]">
              <IconifyIcon icon={item.iconName} width={16} height={16} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </span>
            <span
              className="shrink-0 text-[length:var(--ds-font-xs)]"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              {item.period}
            </span>
          </button>
        ))}
      </div>

      <div className="w-full min-w-0">
        <StatKpiCard
          key={kpi.id}
          tone={kpi.tone}
          icon={<IconifyIcon icon={kpi.iconName} width={18} height={18} />}
          value={kpi.value}
          suffix={kpi.suffix}
          decimalPlaces={kpi.decimalPlaces}
          animated={false}
          spotlight={spotlight}
          label={kpi.label}
          period={kpi.period}
          trend={kpi.trend}
        />
      </div>

      <label className="flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] lg:col-span-2 cursor-pointer">
        <Switch checked={spotlight} onCheckedChange={setSpotlight} />
        <span>内部聚光</span>
      </label>
    </div>
  );
}`}
      >
        <div className="grid w-full gap-[var(--ds-space-5)] lg:grid-cols-2 lg:items-center">
          {/* 轻量纵向选择区：四个变体各占一行，与唯一 KPI 实例左右并排 */}
          <div
            role="group"
            aria-label="KPI 变体"
            className="flex w-full min-w-0 flex-col gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)]"
            style={{ backgroundColor: 'var(--ds-surface-pill)' }}
          >
            {KPI_FIXTURES.map((kpi, index) => {
              const selected = index === kpiIndex;
              return (
                <button
                  key={kpi.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setKpiIndex(index)}
                  className="flex w-full min-w-0 items-center justify-between gap-[var(--ds-space-3)] rounded-[var(--ds-radius-item)] px-[var(--ds-space-3)] py-[var(--ds-space-2)] text-left text-[length:var(--ds-font-sm)] leading-[1.33] transition-colors hover:bg-[var(--ds-surface-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-border-focus)] cursor-pointer"
                  style={{
                    color: selected ? 'var(--ds-text-primary)' : 'var(--ds-text-subtle)',
                    fontWeight: selected ? 600 : 500,
                    ...(selected ? { backgroundColor: 'var(--ds-surface-card)' } : null),
                  }}
                >
                  <span className="flex min-w-0 items-center gap-[var(--ds-space-2)]">
                    <IconifyIcon icon={kpi.iconName} width={16} height={16} aria-hidden="true" />
                    <span className="truncate">{kpi.label}</span>
                  </span>
                  <span
                    className="shrink-0 text-[length:var(--ds-font-xs)]"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    {kpi.period}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="w-full min-w-0">
            <StatKpiCard
              key={`${KPI_FIXTURES[kpiIndex].id}-${useTicker}`}
              tone={KPI_FIXTURES[kpiIndex].tone}
              icon={
                <IconifyIcon icon={KPI_FIXTURES[kpiIndex].iconName} width={18} height={18} />
              }
              value={KPI_FIXTURES[kpiIndex].value}
              suffix={KPI_FIXTURES[kpiIndex].suffix}
              decimalPlaces={KPI_FIXTURES[kpiIndex].decimalPlaces}
              animated={useTicker}
              spotlight={useSpotlight}
              label={KPI_FIXTURES[kpiIndex].label}
              period={KPI_FIXTURES[kpiIndex].period}
              trend={KPI_FIXTURES[kpiIndex].trend}
            />
          </div>
        </div>
      </ComponentPreviewBox>

      {/* Row 2: 2-Column Bento (MetricListRow + NotificationPopover/Toast) */}
      <div className={`grid gap-[var(--ds-space-5)] empty:hidden${detailId ? '' : ' xl:grid-cols-2'}`}>
        {/* 2. SectionCardHeading & MetricListRow */}
        <ComponentPreviewBox
          {...detailLinks}
          docId="MetricListRow"
          title="SectionCardHeading + MetricListRow"
          controls={
            <div
              className="inline-flex rounded-[var(--ds-radius-control)] p-[var(--ds-space-1)] text-[length:var(--ds-font-xs)]"
              style={{ backgroundColor: 'var(--ds-surface-pill)' }}
            >
              {[
                { id: 'compact', label: '紧凑' },
                { id: 'comfortable', label: '宽松' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRowDensity(option.id)}
                  aria-pressed={rowDensity === option.id}
                  className={`rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] font-medium cursor-pointer ${
                    rowDensity === option.id ? 'bg-[var(--ds-surface-card)]' : ''
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
          usage={[
            'SectionCardHeading 与 MetricListRow 组合成标准卡片；行密度只有紧凑、宽松两档。',
            '动作菜单项要自解释（例如「导出报表」），不要出现「操作 1」这类占位文案。',
          ]}
          a11y={[
            '只读行不要加 onClick；可点击行由 button 承载，标题与数值仍在可读文本中。',
            '密度切换按钮用 aria-pressed；卡片菜单用 DropdownMenu 的 ↑↓ / Enter / Esc 键盘导航。',
          ]}
          params={[
            { param: 'density', value: 'compact | comfortable', note: '两档行高' },
            { param: 'actions', value: 'Array<{ id, label, onSelect?, separatorBefore? }>', note: '卡片右上角菜单项' },
            { param: 'leading', value: 'ReactNode', note: '自定义前置插槽（如进度环）' },
          ]}
          code={`import { useState } from 'react';
import { Button, IconifyIcon } from '@/design-system/primitives';
import { MetricListRow, SectionCardHeading } from '@/design-system/patterns';
import { METRIC_LIST_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function MetricListExample() {
  const [density, setDensity] = useState('compact');

  return (
    <div className="rounded-[var(--ds-radius-card)] border p-[var(--ds-space-4)]">
      <SectionCardHeading
        title="运行通道明细"
        subtitle="按调用量排序的指标列表示范"
        badge="演示数据"
        actions={[{ id: 'export', label: '导出报表' }]}
      />

      <div className="mt-[var(--ds-space-3)]">
        {METRIC_LIST_FIXTURES.map((row) => (
          <MetricListRow
            key={row.id}
            tone={row.tone}
            density={density}
            icon={<IconifyIcon icon={row.iconName} width={16} height={16} />}
            title={row.title}
            subtitle={row.subtitle}
            secondaryValue={row.secondaryValue}
            value={row.value}
          />
        ))}
      </div>

      <div className="mt-[var(--ds-space-3)] flex gap-[var(--ds-space-2)]">
        <Button
          size="sm"
          aria-pressed={density === 'compact'}
          onClick={() => setDensity('compact')}
        >
          紧凑
        </Button>
        <Button
          size="sm"
          aria-pressed={density === 'comfortable'}
          onClick={() => setDensity('comfortable')}
        >
          宽松
        </Button>
      </div>
    </div>
  );
}`}
        >
          <div
            className="rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-4)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <SectionCardHeading
              title="运行通道明细"
              subtitle="按调用量排序的通用指标列表示范"
              badge="演示数据"
              actions={[
                { id: 'refresh', label: '刷新数据', onSelect: () => dsFeedbackToast.success('已刷新列表数据') },
                { id: 'export', label: '导出报表', separatorBefore: true, onSelect: () => dsFeedbackToast.info('已准备 CSV 导出') },
              ]}
            />
            <div className="mt-[var(--ds-space-3)] space-y-[var(--ds-space-1)]">
              {METRIC_LIST_FIXTURES.map((row) => (
                <MetricListRow
                  key={row.id}
                  tone={row.tone}
                  density={rowDensity}
                  icon={<IconifyIcon icon={row.iconName} width={16} height={16} />}
                  title={row.title}
                  subtitle={row.subtitle}
                  secondaryValue={row.secondaryValue}
                  value={row.value}
                />
              ))}
            </div>
          </div>
        </ComponentPreviewBox>

        {/* 3. NotificationPopover + CursorFeedbackToast */}
        <ComponentPreviewBox
          {...detailLinks}
          docId="NotificationPopover"
          title="NotificationPopover + CursorFeedbackToast"
          controls={
            <label className="inline-flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] cursor-pointer">
              <Switch checked={useAnimList} onCheckedChange={setUseAnimList} />
              <span style={{ color: 'var(--ds-text-muted)' }}>弹性入场</span>
            </label>
          }
          usage={[
            '通知中心放在应用壳顶部；已读条目只减弱字重与状态点，不做整行降透明度。',
            '指针轻提示只做一次性确认反馈，不承载需要持久阅读的信息。',
          ]}
          a11y={[
            '触发器按钮提供可读名称与未读数量；面板内条目可 Tab 聚焦并用 Enter 打开。',
            '轻提示不抢焦点，通过 role="status" 播报；触碰操作同样能在指针锚点上方出现。',
          ]}
          params={[
            { param: 'items', value: 'Array<{ id, title, description, time, color? }>', note: '通知数据' },
            { param: 'useAnimatedList', value: 'boolean', note: '减少动态时自动降级' },
            { param: 'onItemSelect / onToggleAll', value: 'callback', note: '阅读与全读切换回调' },
          ]}
          code={`import { Button } from '@/design-system/primitives';
import { NotificationPopover, dsFeedbackToast } from '@/design-system/patterns';
import { NOTIFICATION_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function NotificationExample() {
  return (
    <div className="flex flex-wrap items-center gap-[var(--ds-space-3)]">
      <NotificationPopover
        items={NOTIFICATION_FIXTURES}
        onItemSelect={(item) => dsFeedbackToast.info(\`已阅读：\${item.title}\`)}
        onToggleAll={(action) =>
          dsFeedbackToast.success(action === 'read-all' ? '已全部标记为已读' : '已恢复未读状态')
        }
      />
      <Button size="sm" onClick={() => dsFeedbackToast.success('配置已保存')}>
        触发指针轻提示
      </Button>
    </div>
  );
}`}
        >
          <div className="flex flex-col justify-center gap-[var(--ds-space-4)]">
            <div className="flex items-center justify-between border-b pb-[var(--ds-space-4)]" style={{ borderColor: 'var(--ds-border-default)' }}>
              <span className="text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold">顶部通知中心入口</span>
              <NotificationPopover
                items={NOTIFICATION_FIXTURES}
                useAnimatedList={useAnimList}
                onItemSelect={(item) => dsFeedbackToast.info(`已阅读：${item.title}`)}
                onToggleAll={(act) =>
                  act === 'read-all'
                    ? dsFeedbackToast.success('已将全部通知标记为已读')
                    : dsFeedbackToast.info('已恢复未读状态')
                }
              />
            </div>

            <div className="space-y-[var(--ds-space-3)]">
              <span className="block text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                指针锚定轻提示
              </span>
              <div className="flex flex-wrap gap-[var(--ds-space-2)]">
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[var(--ds-surface-soft)] text-[length:var(--ds-font-sm)] leading-[1.33]"
                  onClick={() => dsFeedbackToast.success('配置已保存', { description: '停留 1.2s 后平滑上浮淡出' })}
                >
                  成功提示
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[var(--ds-surface-soft)] text-[length:var(--ds-font-sm)] leading-[1.33]"
                  onClick={() => dsFeedbackToast.info('单行轻提示（停留 1.0s）')}
                >
                  信息提示
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[var(--ds-surface-soft)] text-[length:var(--ds-font-sm)] leading-[1.33]"
                  onClick={() => dsFeedbackToast.warning('检测到未保存更改')}
                >
                  警示提示
                </Button>
              </div>
            </div>
          </div>
        </ComponentPreviewBox>
      </div>

      {/* Row 3: 2-Column Bento (SearchableSelect + CommandCombobox) */}
      <div className={`grid gap-[var(--ds-space-5)] empty:hidden${detailId ? '' : ' xl:grid-cols-2'}`}>
        {/* 4. SearchableSelect */}
        <ComponentPreviewBox
          {...detailLinks}
          docId="SearchableSelect"
          title="SearchableSelect · 可搜索选择框"
          usage={[
            '选项超过 8 项或需要按名称检索时用它替代普通 Select。',
            '展开时输入即过滤，选中后回填选项名称；它不承担自由文本写入。',
          ]}
          a11y={[
            '输入框绑定 label；↓ 展开并定位首个选项，↑↓ 移动，Enter 选中，Esc 收起且焦点留在输入框。',
            '选项使用 role="option" 与 aria-selected 暴露选中状态，空结果给出明确提示。',
          ]}
          params={[
            { param: 'options', value: 'Array<{ value, label }>', note: '可搜索选项数据' },
            { param: 'value / onValueChange', value: 'string / (value, option) => void', note: '受控取值与回调' },
            { param: 'label / placeholder', value: 'string', note: '字段标签与占位文案' },
          ]}
          code={`import { useState } from 'react';
import { SearchableSelect } from '@/design-system/patterns';
import { SEARCHABLE_SELECT_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function SearchableSelectExample() {
  const [value, setValue] = useState('');

  return (
    <div className="flex flex-col gap-[var(--ds-space-2)]">
      <SearchableSelect
        label={SEARCHABLE_SELECT_FIXTURES.label}
        placeholder={SEARCHABLE_SELECT_FIXTURES.placeholder}
        options={SEARCHABLE_SELECT_FIXTURES.options}
        value={value}
        onValueChange={(nextValue) => setValue(nextValue)}
      />
      <p role="status" className="text-[length:var(--ds-font-xs)]">
        当前选择：{value || '未选择'}
      </p>
    </div>
  );
}`}
        >
          <div className="w-full min-w-0">
            <SearchableSelect
              label={SEARCHABLE_SELECT_FIXTURES.label}
              placeholder={SEARCHABLE_SELECT_FIXTURES.placeholder}
              options={SEARCHABLE_SELECT_FIXTURES.options}
              value={favoriteAnimal}
              onValueChange={setFavoriteAnimal}
            />
            <p className="mt-[var(--ds-space-3)] px-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
              当前值：{favoriteAnimal || '未选择'}
            </p>
          </div>
        </ComponentPreviewBox>

        {/* 5. CommandCombobox */}
        <ComponentPreviewBox
          {...detailLinks}
          docId="CommandCombobox"
          title="CommandCombobox · 就地输入命令搜索"
          usage={[
            '就地输入加锚定结果，适合「搜索并跳转」；全局 Ctrl / Cmd + K 由应用壳统一注册。',
            '结果按 groups 分组，meta 展示所属板块或路径，方便跨板块定位。',
          ]}
          a11y={[
            '输入框暴露 aria-expanded / aria-controls / aria-activedescendant，↑↓ 移动选项，Enter 选中，Esc 收起。',
            '选中后收起并清空输入，由目标区块标题接收焦点，读屏会播报新位置。',
          ]}
          params={[
            { param: 'groups', value: 'Array<{ heading, items }>', note: '分组结果数据' },
            { param: 'enableShortcut', value: 'boolean', note: '默认 false，全局快捷键由应用壳注册' },
            { param: 'ariaLabel', value: 'string', note: '输入框可访问名称' },
          ]}
          code={`import { CommandCombobox } from '@/design-system/patterns';
import { COMMAND_SEARCH_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function CommandComboboxExample() {
  return (
    <CommandCombobox
      groups={COMMAND_SEARCH_FIXTURES}
      placeholder="搜索组件库板块..."
      ariaLabel="搜索组件库板块"
      shortcutHint=""
      onSelect={(item) => {
        window.location.hash = \`#\${item.id}\`;
      }}
    />
  );
}`}
        >
          <div className="w-full min-w-0">
            {/* 本页演示不再自行绑定全局快捷键，统一搜索由后续阶段接入 */}
            <CommandCombobox
              groups={COMMAND_SEARCH_FIXTURES}
              placeholder="搜索组件库板块..."
              ariaLabel="搜索组件库板块"
              shortcutHint=""
              enableShortcut={false}
              onSelect={(item) => {
                onNavigate?.(item.id);
              }}
            />
          </div>
        </ComponentPreviewBox>
      </div>

      {/* 6. FloatingSidebar */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="FloatingSidebar"
        title="FloatingSidebar · 浮动侧边栏"
        controls={
          <label className="inline-flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] cursor-pointer">
            <Switch checked={demoCollapsed} onCheckedChange={setDemoCollapsed} />
            <span style={{ color: 'var(--ds-text-muted)' }}>折叠图标窄栏</span>
          </label>
        }
        usage={[
          'mode="fixed" 用于应用外壳，embedded 用于局部预览；同屏多个实例用 layoutScope 区分动效命名空间。',
          '折叠后只保留图标，必须通过 Tooltip 与 aria-label 补足名称。',
        ]}
        a11y={[
          '导航项是 button 列表，当前项用 aria-current="page"；折叠按钮提供展开 / 收起名称。',
          '键盘 Tab 顺序与视觉顺序一致，focus-visible 描边始终可见。',
        ]}
        params={[
          { param: 'groups', value: 'Array<{ label, items }>', note: '分组导航数据' },
          { param: 'activeId / onSelect', value: 'string / (id) => void', note: '当前项与切换回调' },
          { param: 'mode / layoutScope', value: "'fixed' | 'embedded' / string", note: '外壳模式与多实例命名空间' },
        ]}
        code={`import { useState } from 'react';
import { BarChart3, Boxes, Compass } from 'lucide-react';
import { FloatingSidebar } from '@/design-system/patterns';

const GROUPS = [
  {
    label: '工作台',
    items: [
      { id: 'overview', label: '空间概览', badge: '01', icon: Compass },
      { id: 'components', label: '组件资产', badge: '02', icon: Boxes },
      { id: 'analytics', label: '数据图表', badge: '03', icon: BarChart3 },
    ],
  },
];

export default function FloatingSidebarExample() {
  const [activeId, setActiveId] = useState('overview');

  return (
    <div className="flex gap-[var(--ds-space-4)]">
      <FloatingSidebar
        groups={GROUPS}
        activeId={activeId}
        onSelect={setActiveId}
        mode="embedded"
        layoutScope="example-sidebar"
      />
      <p className="text-[length:var(--ds-font-sm)]">当前激活：{activeId}</p>
    </div>
  );
}`}
      >
        <div className="flex min-h-[calc(var(--ds-space-12)*9)] items-stretch gap-[var(--ds-space-5)] p-[var(--ds-space-2)]">
          <FloatingSidebar
            groups={demoSidebarGroups}
            activeId={demoNavId}
            onSelect={setDemoNavId}
            collapsed={demoCollapsed}
            onCollapsedChange={setDemoCollapsed}
            mode="embedded"
            layoutScope="patterns-demo"
            header={({ collapsed: isCol, toggleCollapsed }) => (
              <button
                type="button"
                onClick={() => (isCol ? toggleCollapsed() : undefined)}
                aria-label={isCol ? '展开演示侧边栏' : 'Workspace'}
                className={`flex min-w-0 flex-1 items-center text-left ${isCol ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span className="flex w-[var(--ds-layout-sidebar-rail)] shrink-0 items-center justify-center">
                  <span
                    className="grid size-[var(--ds-space-7)] shrink-0 place-items-center rounded-[var(--ds-radius-control)] text-[length:var(--ds-font-xs)] font-bold"
                    style={{
                      backgroundColor: 'var(--ds-text-primary)',
                      color: 'var(--ds-text-inverse)',
                    }}
                  >
                    UI
                  </span>
                </span>
                <span
                  aria-hidden={isCol}
                  className="truncate whitespace-nowrap text-[length:var(--ds-font-sm)] leading-[1.33] font-bold"
                  style={{
                    opacity: isCol ? 0 : 1,
                    transition: isCol ? 'opacity 90ms ease-out' : 'opacity 160ms ease-out 70ms',
                  }}
                >
                  Workspace
                </span>
              </button>
            )}
          />
          <div
            className="flex flex-1 flex-col justify-center rounded-[var(--ds-radius-card)] border border-dashed p-[var(--ds-space-6)] text-center"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
            }}
          >
            <p className="text-[length:var(--ds-font-body)] leading-[1.43] font-semibold">当前激活视图：{demoNavId}</p>
            <p className="mt-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
              把鼠标在左侧嵌入式 FloatingSidebar 上下划动，体验高对比滑行浮标、内部高光与一键折叠效果。
            </p>
          </div>
        </div>
      </ComponentPreviewBox>
    </div>
  );
}
