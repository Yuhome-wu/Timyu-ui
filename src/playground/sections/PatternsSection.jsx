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

export default function PatternsSection({ onNavigate }) {
  const [useSpotlight, setUseSpotlight] = useState(true);
  const [useTicker, setUseTicker] = useState(true);
  const [rowDensity, setRowDensity] = useState('compact');
  const [useAnimList, setUseAnimList] = useState(true);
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
    <div className="space-y-5">
      <h1 className="text-xl font-bold tracking-tight">07. 组合组件</h1>
      {/* AI-NOTE: 12 项解耦模式位于 src/design-system/patterns/。MorphingDialog、MorphingPopover、SpringDrawer 的演示见 #primitives；演示数据统一在 fixtures/。 */}

      {/* 1. StatKpiCard */}
      <ComponentPreviewBox
        title="StatKpiCard · KPI 摘要卡片"
        docId="StatKpiCard"
        description="支持 5 档语义色调（coral / teal / blue / gold / neutral）、趋势方向、可选 MagicCard 聚光与 NumberTicker 滚动计数。"
        status="pattern"
        controls={
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <Switch checked={useSpotlight} onCheckedChange={setUseSpotlight} />
              <span style={{ color: 'var(--ds-text-muted)' }}>聚光边框</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <Switch checked={useTicker} onCheckedChange={setUseTicker} />
              <span style={{ color: 'var(--ds-text-muted)' }}>滚动数字</span>
            </label>
          </div>
        }
        usage={[
          '建议每行放置 4 张（或搭配宽卡组成 6 列栅格），最小高度 168px–172px 保持节奏对齐。',
          '数字区自动开启 tabular-nums，并支持 prefix / suffix / decimalPlaces 精准控制。',
        ]}
        params={[
          { param: 'tone', value: 'coral | teal | blue | gold | neutral', note: '映射 --ds-accent-* 与软底色' },
          { param: 'min-height / padding', value: '168px / 20px', note: '消费 --ds-space-5 与 --ds-radius-card' },
          { param: 'spotlight', value: 'boolean', note: '启用 MagicCard 径向聚光边框' },
        ]}
        code={`import { StatKpiCard } from '@/design-system/patterns';
import { IconifyIcon } from '@/design-system/primitives';

<StatKpiCard
  tone="teal"
  icon={<IconifyIcon icon="lucide:activity" width={18} height={18} />}
  value={98.4}
  suffix="%"
  decimalPlaces={1}
  animated
  spotlight
  label="服务可用率"
  period="近 7 天"
  trend={{ text: '+0.6%', direction: 'up' }}
/>`}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPI_FIXTURES.map((kpi) => (
            <StatKpiCard
              key={`${kpi.id}-${useTicker}`}
              tone={kpi.tone}
              icon={<IconifyIcon icon={kpi.iconName} width={18} height={18} />}
              value={kpi.value}
              suffix={kpi.suffix}
              decimalPlaces={kpi.decimalPlaces}
              animated={useTicker}
              spotlight={useSpotlight}
              label={kpi.label}
              period={kpi.period}
              trend={kpi.trend}
            />
          ))}
        </div>
      </ComponentPreviewBox>

      {/* Row 2: 2-Column Bento (MetricListRow + NotificationPopover/Toast) */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* 2. SectionCardHeading & MetricListRow */}
        <ComponentPreviewBox
          title="SectionCardHeading + MetricListRow"
          docId="MetricListRow"
          description="组合标准卡片标题栏（含三点操作菜单）与高密度指标列表行，支持 compact (44px) 与 comfortable (52px) 两档密度。"
          controls={
            <div className="inline-flex rounded-[var(--ds-radius-control)] p-0.5 text-xs" style={{ backgroundColor: 'var(--ds-surface-pill)' }}>
              {[
                { id: 'compact', label: '44px' },
                { id: 'comfortable', label: '52px' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setRowDensity(d.id)}
                  aria-pressed={rowDensity === d.id}
                  aria-label={`行密度 ${d.label}`}
                  className={`rounded-[var(--ds-radius-item)] px-2 py-1 font-medium cursor-pointer ${
                    rowDensity === d.id ? 'bg-[var(--ds-surface-card)] shadow-2xs' : ''
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          }
          usage={[
            'SectionCardHeading 统一卡片 16px 标题 + 12px 副标题 + 右上角 24×24px 三点菜单。',
            'MetricListRow 内置 32px 图标盒（也可通过 leading 传入自定义进度环）与右对齐 tabular-nums 数值列。',
          ]}
          params={[
            { param: 'density', value: 'compact (44px) | comfortable (52px)', note: '对应原营销行 / 车辆行密度' },
            { param: 'hover', value: '--ds-surface-row-hover (#f8f9fa)', note: '150ms 平滑底色过渡' },
          ]}
          code={`import { SectionCardHeading, MetricListRow } from '@/design-system/patterns';

<SectionCardHeading
  title="通道吞吐明细"
  subtitle="最近 24 小时聚合统计"
  badge="演示数据"
  actions={[{ id: 'export', label: '导出 CSV', onSelect: handleExport }]}
/>
<MetricListRow
  tone="teal"
  icon={<IconifyIcon icon="lucide:webhook" width={16} height={16} />}
  title="API 网关调用"
  subtitle="核心业务接口"
  secondaryValue="12,480 次"
  value="99.2%"
/>`}
        >
          <div
            className="rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-4"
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
            <div className="mt-3 space-y-1">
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
          title="NotificationPopover + CursorFeedbackToast"
          docId="NotificationPopover"
          description="复刻已验收的顶部通知中心（已读不发灰、可逆切换）与指针上方轻提示。"
          controls={
            <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
              <Switch checked={useAnimList} onCheckedChange={setUseAnimList} />
              <span style={{ color: 'var(--ds-text-muted)' }}>弹性入场</span>
            </label>
          }
          usage={[
            'NotificationPopover 已读条目仅柔化字重与状态点透明度（0.35），禁用整行 opacity-60 避免灰蒙感。',
            'CursorFeedbackToast 自动锚定于点击指针正上方 14px，自动边界防溢出并忽略合成事件的 (0,0) 坐标。',
          ]}
          params={[
            { param: 'toast enter / hold / exit', value: '0.14s / 1.0–1.2s / 0.45s', note: '缓出位移 y: -10px' },
            { param: 'anchorOffsetY', value: '14px', note: '顶部不足时自动翻转至指针下方 18px' },
            { param: 'Popover 宽度', value: '320px (w-80)', note: '内含 max-h-64 防撑爆视口' },
          ]}
          code={`import { NotificationPopover, dsFeedbackToast } from '@/design-system/patterns';

<NotificationPopover items={notifications} onToggleAll={(act) => dsFeedbackToast.success(act)} />
<Button onClick={() => dsFeedbackToast.success('已保存设置')}>触发指针提示</Button>`}
        >
          <div className="flex h-full min-h-[250px] flex-col justify-center gap-4 rounded-[var(--ds-radius-card)] border bg-[var(--ds-surface-card)] p-5" style={{ borderColor: 'var(--ds-border-default)' }}>
            <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--ds-border-default)' }}>
              <span className="text-xs font-semibold">顶部通知中心入口</span>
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

            <div className="space-y-2.5">
              <span className="block text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                指针锚定轻提示
              </span>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[var(--ds-surface-soft)] text-xs"
                  onClick={() => dsFeedbackToast.success('配置已保存', { description: '停留 1.2s 后平滑上浮淡出' })}
                >
                  成功提示
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[var(--ds-surface-soft)] text-xs"
                  onClick={() => dsFeedbackToast.info('单行轻提示（停留 1.0s）')}
                >
                  信息提示
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-[var(--ds-surface-soft)] text-xs"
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
      <div className="grid gap-5 xl:grid-cols-2">
        {/* 4. SearchableSelect */}
        <ComponentPreviewBox
          title="SearchableSelect · 可搜索选择框"
          docId="SearchableSelect"
          description="截图复刻：36px 触发框 + 2px 焦点描边、20px 圆角浮层、胶囊形高亮选项；支持输入过滤、方向键 / Enter / Esc 导航与上下自动翻转。"
          usage={[
            '展开时输入框清空并列出全部选项，输入即按 label 过滤；选中后收起并回填选项 label。',
            '焦点描边为 2px 内描边（outline-offset: -2px），不改变盒尺寸，避免展开瞬间文本位移。',
            '浮层宽度跟随触发框（--radix-popover-trigger-width），下方空间不足时自动向上翻转。',
          ]}
          params={[
            { param: '触发框', value: '36px 高 / 12px 圆角', note: '消费 --ds-radius-card、--ds-border-default' },
            { param: '焦点描边', value: '2px --ds-border-focus', note: '截图色值 #0485f7，内描边零位移' },
            { param: '浮层', value: '20px 圆角 / 8px 内距 / 8px 偏移', note: '消费 --ds-radius-popover、--ds-shadow-popover' },
            { param: '选项行', value: '36px 高 / 6px 间距 / 胶囊高亮', note: '高亮底色 --ds-surface-option-active' },
          ]}
          code={`import { SearchableSelect } from '@/design-system/patterns';

<SearchableSelect
  label="Favorite Animal"
  placeholder="Search animals..."
  options={options}
  value={value}
  onValueChange={(nextValue, option) => setValue(nextValue)}
/>`}
        >
          <div className="mx-auto min-h-[340px] w-full max-w-[340px]">
            <SearchableSelect
              label={SEARCHABLE_SELECT_FIXTURES.label}
              placeholder={SEARCHABLE_SELECT_FIXTURES.placeholder}
              options={SEARCHABLE_SELECT_FIXTURES.options}
              value={favoriteAnimal}
              onValueChange={setFavoriteAnimal}
            />
            <p className="mt-3 px-2 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              当前值：{favoriteAnimal || '未选择'}
            </p>
          </div>
        </ComponentPreviewBox>

        {/* 5. CommandCombobox */}
        <ComponentPreviewBox
          title="CommandCombobox · 就地输入命令搜索"
          docId="CommandCombobox"
          description="真实输入框 + 下方锚定结果浮层：点击即出现光标，聚焦或输入即展开分组结果，方向键 / Enter / Esc 导航，无需先点开模态面板。"
          usage={[
            '触发框是真实 input，点击立即出现光标；聚焦或输入时在下方 8px 处锚定展开结果，页面不被遮罩打断。',
            '结果按 groups 分组展示，meta 字段右对齐显示次要信息（锚点、路径等）。',
            '选择后自动收起并清空输入、焦点回到页面，适合「搜索并跳转」而非「选择取值」的场景。',
          ]}
          params={[
            { param: '触发框', value: '36px 高 / 8px 圆角', note: '默认 --ds-surface-pill 底色，聚焦转白底 + 2px 内描边' },
            { param: '浮层', value: '20px 圆角 / 8px 内距 / 8px 偏移', note: '宽度跟随触发框，消费 --ds-shadow-popover' },
            { param: 'enableShortcut', value: 'boolean', note: '绑定 Ctrl/Cmd+K 聚焦输入框' },
          ]}
          code={`import { CommandCombobox } from '@/design-system/patterns';

<CommandCombobox
  groups={searchGroups}
  placeholder="输入关键词搜索..."
  enableShortcut
  onSelect={(item) => jumpTo(item.id)}
/>`}
        >
          <div className="mx-auto min-h-[340px] w-full max-w-[340px] pt-7">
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
        title="FloatingSidebar · 磁吸浮动侧边栏"
        docId="FloatingSidebar"
        description="全高独立悬浮导航壳：支持整栏悬停浮起、指针径向追光、高对比青绿磁吸滑行浮标、选中项独立浮卡与一键折叠窄栏（本站左侧栏即由本组件驱动）。"
        controls={
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
            <Switch checked={demoCollapsed} onCheckedChange={setDemoCollapsed} />
            <span style={{ color: 'var(--ds-text-muted)' }}>折叠图标窄栏</span>
          </label>
        }
        usage={[
          'mode="fixed" 用于全屏应用外壳（fixed top-5 bottom-5 left-5）；mode="embedded" 可直接嵌入局部预览或分栏容器。',
          '同屏存在多个实例时通过 layoutScope 隔离 layoutId 命名空间，防止磁吸滑行浮标跨容器串轨。',
          'header 与 footer 支持 render function（({ collapsed }) => ...），折叠态自动隐藏文字并弹出 Tooltip。',
        ]}
        params={[
          { param: 'width', value: '254px / 72px (collapsed)', note: '250ms 平滑宽度过渡' },
          { param: 'radius', value: '22px', note: '大圆角悬浮面板 + 磨砂半透底' },
          { param: 'hoverPill', value: '22% 青绿半透底 + 60% 细边', note: '弹簧 stiffness 360 / damping 26' },
          { param: 'panelLift', value: 'y: -5px / scale: 1.006', note: '悬停整体微浮起 + 投影加深 + 追光' },
        ]}
        code={`import { FloatingSidebar } from '@/design-system/patterns';

<FloatingSidebar
  groups={navGroups}
  activeId={activeId}
  onSelect={setActiveId}
  mode="fixed"
  layoutScope="app-nav"
  header={({ collapsed }) => <BrandLogo compact={collapsed} />}
  footer={({ collapsed }) => <ThemeToggle compact={collapsed} />}
/>`}
      >
        <div className="flex min-h-[420px] items-stretch gap-5 p-2">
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
                <span className="flex w-[46px] shrink-0 items-center justify-center">
                  <span
                    className="grid size-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold"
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
                  className="truncate whitespace-nowrap text-xs font-bold"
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
            className="flex flex-1 flex-col justify-center rounded-[var(--ds-radius-card)] border border-dashed p-6 text-center"
            style={{
              borderColor: 'var(--ds-border-default)',
              backgroundColor: 'var(--ds-surface-card)',
            }}
          >
            <p className="text-sm font-semibold">当前激活视图：{demoNavId}</p>
            <p className="mt-1.5 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              把鼠标在左侧嵌入式 FloatingSidebar 上下划动，体验高对比磁吸滑行浮标、整栏浮起追光与一键折叠效果。
            </p>
          </div>
        </div>
      </ComponentPreviewBox>
    </div>
  );
}
