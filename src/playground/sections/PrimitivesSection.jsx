import { Fragment, useState } from 'react';
import { toast as sonnerToast } from 'sonner';
import {
  Bell,
  Calendar as CalendarIcon,
  MoreHorizontal,
  Search,
} from 'lucide-react';
import {
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  DialogClose,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  IconifyIcon,
  Input,
  Progress,
  ScrollArea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Slider,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../../design-system/primitives/index.js';
import {
  ICONIFY_GALLERY_FIXTURES,
  OVERLAY_FIXTURES,
  TABLE_FIXTURES,
} from '../../design-system/fixtures/components.fixtures.js';
import { MorphingDialog, MorphingPopover, SpringDrawer, dsFeedbackToast } from '../../design-system/patterns/index.js';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';
import { getSectionTitle } from '../docSections.js';

export default function PrimitivesSection({ detailId = '', onNavigate }) {
  // detailId 已由 UiPlayground 用 getDocTarget 确认过；这里只把它当作视图 key，切换详情时整组重挂载。
  return <PrimitivesSectionView key={detailId || 'browse'} detailId={detailId} onNavigate={onNavigate} />;
}

function PrimitivesSectionView({ detailId, onNavigate }) {
  const detailLinks = { section: 'primitives', detailId, onNavigate };
  const [disabled, setDisabled] = useState(false);
  const [checked, setChecked] = useState(true);
  const [notifyOn, setNotifyOn] = useState(false);
  const [switchOn, setSwitchOn] = useState(true);
  const [sliderVal, setSliderVal] = useState([68]);
  const [period, setPeriod] = useState('30d');
  const [date, setDate] = useState(() => new Date(2026, 11, 7));

  const formattedDate = date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate()
      ).padStart(2, '0')}`
    : '未选择';

  return (
    <div className="space-y-[var(--ds-space-5)]">
      {detailId ? null : (
        <h1 className="font-bold tracking-tight" style={{ fontSize: 'var(--ds-font-metric)' }}>
          {getSectionTitle('primitives')}
        </h1>
      )}

      {/* 1. Buttons & Form Controls */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="Button"
        title="按钮与表单控件"
        controls={
          <label className="inline-flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-xs)] cursor-pointer">
            <Switch checked={disabled} onCheckedChange={setDisabled} />
            <span style={{ color: 'var(--ds-text-muted)' }}>禁用态</span>
          </label>
        }
        usage={[
          '主操作每屏只保留一个；次级动作用 secondary / outline，破坏性操作用 destructive 并要求二次确认。',
          '输入框与选择器始终提供可见标签或 aria-label，不要只依赖 placeholder。',
        ]}
        a11y={[
          'Tab 依次聚焦按钮、输入框与选择器；Space / Enter 触发按钮，Select 用 ↑↓ 选择、Esc 收起。',
          'Checkbox 与 Switch 由外层 label 关联可读文本；禁用态不响应指针与键盘，但仍保留名称。',
        ]}
        params={[
          { param: 'variant', value: 'default | secondary | outline | ghost | destructive', note: '语义层级' },
          { param: 'size', value: 'sm | default | lg | icon-sm', note: '尺寸档位' },
          { param: 'disabled', value: 'boolean', note: '禁用态不响应交互' },
        ]}
        code={`import { useState } from 'react';
import {
  Button,
  Checkbox,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from '@/design-system/primitives';

export default function ButtonFormExample() {
  const [keyword, setKeyword] = useState('');
  const [range, setRange] = useState('30d');
  const [autoCheck, setAutoCheck] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  return (
    <div className="flex flex-col gap-[var(--ds-space-4)]">
      <div className="flex flex-wrap gap-[var(--ds-space-2)]">
        <Button size="sm">主操作</Button>
        <Button size="sm" variant="secondary">次级操作</Button>
        <Button size="sm" variant="outline">描边操作</Button>
        <Button size="sm" variant="destructive">危险操作</Button>
      </div>

      <div className="grid gap-[var(--ds-space-2)] sm:grid-cols-2">
        <Input
          aria-label="筛选关键词"
          placeholder="输入关键词筛选..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger aria-label="时间范围">
            <SelectValue placeholder="时间范围" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">近 7 天</SelectItem>
            <SelectItem value="30d">近 30 天</SelectItem>
            <SelectItem value="90d">近 90 天</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <label className="flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-sm)]">
        <Checkbox checked={autoCheck} onCheckedChange={(value) => setAutoCheck(Boolean(value))} />
        <span>自动令牌校验</span>
      </label>
      <label className="flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-sm)]">
        <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
        <span>定时自动刷新</span>
      </label>
    </div>
  );
}`}
      >
        <div className="grid gap-[var(--ds-space-4)] lg:grid-cols-2">
          {/* Left Panel: Button Variants + Sizes */}
          <div
            className="flex flex-col justify-between gap-[var(--ds-space-5)] rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-5)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="space-y-[var(--ds-space-3)]">
              <p className="text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                Button 语义变体
              </p>
              <div className="flex flex-wrap gap-[var(--ds-space-2)]">
                <Button size="sm" disabled={disabled}>
                  默认按钮
                </Button>
                <Button size="sm" variant="secondary" disabled={disabled}>
                  次级按钮
                </Button>
                <Button size="sm" variant="outline" disabled={disabled}>
                  描边按钮
                </Button>
                <Button size="sm" variant="ghost" disabled={disabled}>
                  幽灵按钮
                </Button>
                <Button size="sm" variant="destructive" disabled={disabled}>
                  危险操作
                </Button>
              </div>
            </div>

            <div className="space-y-[var(--ds-space-3)] border-t pt-[var(--ds-space-4)]" style={{ borderColor: 'var(--ds-border-default)' }}>
              <p className="text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                Input &amp; Select 组合输入
              </p>
              <div className="grid gap-[var(--ds-space-3)] sm:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--ds-space-12)*3))]">
                <Input
                  disabled={disabled}
                  aria-label="筛选关键词"
                  placeholder="输入关键词筛选..."
                  className="bg-[var(--ds-surface-soft)]"
                />
                <Select value={period} onValueChange={setPeriod} disabled={disabled}>
                  <SelectTrigger aria-label="时间范围" className="bg-[var(--ds-surface-soft)]">
                    <SelectValue placeholder="时间范围" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">近 7 天</SelectItem>
                    <SelectItem value="30d">近 30 天</SelectItem>
                    <SelectItem value="90d">近 90 天</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Right Panel: Structured Preferences Card (Checkbox + Switch) */}
          <div
            className="flex flex-col justify-between rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-5)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <p className="text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
              Checkbox &amp; Switch 选项面板
            </p>
            <div className="mt-[var(--ds-space-3)] divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
              <label className="flex items-center justify-between gap-[var(--ds-space-3)] py-[var(--ds-space-3)] text-[length:var(--ds-font-sm)] leading-[1.33] cursor-pointer">
                <span className="flex items-center gap-[var(--ds-space-3)]">
                  <Checkbox
                    disabled={disabled}
                    checked={checked}
                    onCheckedChange={(v) => setChecked(Boolean(v))}
                  />
                  <span className="font-medium">自动令牌校验</span>
                </span>
                <span style={{ color: 'var(--ds-text-muted)' }}>
                  {checked ? '已启用' : '未启用'}
                </span>
              </label>

              <label className="flex items-center justify-between gap-[var(--ds-space-3)] py-[var(--ds-space-3)] text-[length:var(--ds-font-sm)] leading-[1.33] cursor-pointer">
                <span className="flex items-center gap-[var(--ds-space-3)]">
                  <Checkbox
                    disabled={disabled}
                    checked={notifyOn}
                    onCheckedChange={(v) => setNotifyOn(Boolean(v))}
                  />
                  <span className="font-medium">构建结果桌面提醒</span>
                </span>
                <span style={{ color: 'var(--ds-text-muted)' }}>
                  {notifyOn ? '已勾选' : '未勾选'}
                </span>
              </label>

              <label className="flex items-center justify-between gap-[var(--ds-space-3)] pt-[var(--ds-space-3)] text-[length:var(--ds-font-sm)] leading-[1.33] cursor-pointer">
                <span className="font-medium">定时自动刷新</span>
                <Switch disabled={disabled} checked={switchOn} onCheckedChange={setSwitchOn} />
              </label>
            </div>
          </div>
        </div>
      </ComponentPreviewBox>

      <ComponentPreviewBox
        {...detailLinks}
        docId="MorphingDialog"
        title="浮层与弹出交互"
        usage={[
          '共享 layoutId 的弹窗、气泡与抽屉都由 Radix 管理焦点与 Esc 关闭，触发器必须是真实 button。',
          '轻量单字段输入用 MorphingPopover，较长表单或需要步骤说明时用 MorphingDialog。',
        ]}
        a11y={[
          '打开后焦点进入浮层，Esc 关闭并把焦点归还触发按钮；关闭动作统一使用 DialogClose 保证焦点回收。',
          'Tooltip 只做补充提示，不承载唯一信息；TooltipTrigger 包裹带 onClick 的按钮时需合并事件或加外层 span。',
        ]}
        params={[
          { param: 'title / description', value: 'string | ReactNode', note: '同时作为浮层的可访问标题与描述' },
          { param: 'direction', value: 'bottom | right', note: 'SpringDrawer 展开方向' },
          { param: 'layoutId', value: 'string', note: '同屏多实例需区分命名空间' },
        ]}
        code={`import { useState } from 'react';
import { Button, Checkbox, DialogClose, Input } from '@/design-system/primitives';
import { MorphingDialog, MorphingPopover, SpringDrawer } from '@/design-system/patterns';

export default function OverlayExample() {
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState('');

  return (
    <div className="flex flex-wrap items-center gap-[var(--ds-space-2)]">
      <MorphingDialog
        title="发布检查清单"
        description="确认发布范围与检查状态后完成评审。"
        badge={<span className="text-[length:var(--ds-font-xs)]">待确认</span>}
      >
        <p className="text-[length:var(--ds-font-sm)]">发布范围：组件文档与示例。</p>
        <div className="mt-[var(--ds-space-4)] flex justify-end gap-[var(--ds-space-2)]">
          <DialogClose asChild>
            <Button variant="outline" size="sm">返回</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button size="sm">确认评审</Button>
          </DialogClose>
        </div>
      </MorphingDialog>

      <MorphingPopover trigger={<>添加备注</>} label="添加快捷备注">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get('note') ?? '').trim();
            if (!value) return;
            setSaved(value);
          }}
        >
          <label className="flex flex-col gap-[var(--ds-space-2)] text-[length:var(--ds-font-sm)]">
            <span>备注</span>
            <Input
              name="note"
              required
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <div className="mt-[var(--ds-space-3)] flex justify-end">
            <Button type="submit" size="sm">保存</Button>
          </div>
        </form>
        <p role="status" className="text-[length:var(--ds-font-xs)]">{saved}</p>
      </MorphingPopover>

      <SpringDrawer
        direction="right"
        title="筛选条件"
        description="向右拖动把手关闭抽屉。"
        trigger={<Button variant="outline" size="sm">打开抽屉</Button>}
      >
        <fieldset className="flex flex-col gap-[var(--ds-space-2)]">
          <legend className="text-[length:var(--ds-font-sm)]">筛选条件</legend>
          <label className="flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-sm)]">
            <Checkbox />仅显示未完成
          </label>
        </fieldset>
        <DialogClose asChild>
          <Button size="sm">完成</Button>
        </DialogClose>
      </SpringDrawer>
    </div>
  );
}`}
      >
        <OverlayScenarios />
      </ComponentPreviewBox>

      {/* 3. Feedback, Tabs, Card, Skeleton & Sonner */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="Slider"
        title="反馈、进度与卡片容器"
        usage={[
          'Slider 表达「取值」，Progress 表达「已发生的结果」，两者不要互相替代。',
          'Skeleton 只在等待首屏数据时出现，数据到位即移除，避免长期占位。',
        ]}
        a11y={[
          '每个 Slider Thumb 必须有名称（thumbLabels）；←→ 按 step 调整，Home / End 跳到最小与最大值。',
          'Progress 用 aria-label 说明衡量的对象；Tabs 用 ←→ 切换标签，Space / Enter 激活。',
        ]}
        params={[
          { param: 'value / onValueChange', value: 'number[]', note: 'Slider 受控取值数组' },
          { param: 'thumbLabels', value: 'string[]', note: '逐个 Thumb 的可访问名称' },
          { param: 'value（Progress）', value: '0–100', note: '进度百分比' },
        ]}
        code={`import { useState } from 'react';
import {
  Progress,
  Skeleton,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/design-system/primitives';

export default function FeedbackExample() {
  const [value, setValue] = useState([68]);

  return (
    <Tabs defaultValue="meter" className="flex flex-col gap-[var(--ds-space-3)]">
      <TabsList>
        <TabsTrigger value="meter">Slider &amp; Progress</TabsTrigger>
        <TabsTrigger value="skeleton">Skeleton</TabsTrigger>
      </TabsList>

      <TabsContent value="meter" className="flex flex-col gap-[var(--ds-space-3)]">
        <Slider
          value={value}
          onValueChange={setValue}
          max={100}
          step={1}
          thumbLabels={['实时联动进度']}
        />
        <Progress value={value[0]} aria-label="实时联动进度" />
        <p className="text-[length:var(--ds-font-xs)]">当前进度：{value[0]}%</p>
      </TabsContent>

      <TabsContent value="skeleton" className="flex flex-col gap-[var(--ds-space-2)]">
        <Skeleton className="h-[var(--ds-space-4)] w-3/5" />
        <Skeleton className="h-[var(--ds-space-10)] w-full" />
      </TabsContent>
    </Tabs>
  );
}`}
      >
        <div className="grid gap-[var(--ds-space-4)] lg:grid-cols-2">
          {/* Left: Tabs + Slider + Progress */}
          <div
            className="rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-3)] sm:p-[var(--ds-space-5)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <Tabs defaultValue="meter" className="space-y-[var(--ds-space-4)]">
              <TabsList className="w-full">
                <TabsTrigger
                  value="meter"
                  className="flex-1 px-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] sm:px-[var(--ds-space-2)]"
                >
                  Slider &amp; Progress
                </TabsTrigger>
                <TabsTrigger
                  value="skeleton"
                  className="flex-1 px-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] sm:px-[var(--ds-space-2)]"
                >
                  Skeleton 骨架屏
                </TabsTrigger>
              </TabsList>

              <TabsContent value="meter" className="space-y-[var(--ds-space-4)] pt-[var(--ds-space-1)]">
                <div className="flex items-baseline justify-between">
                  <span className="text-[length:var(--ds-font-sm)] leading-[1.33] font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                    实时联动进度
                  </span>
                  <span className="text-[length:var(--ds-font-metric)] leading-[1.25] font-bold tracking-tight">{sliderVal[0]}%</span>
                </div>
                <Slider
                  value={sliderVal}
                  onValueChange={setSliderVal}
                  max={100}
                  step={1}
                  thumbLabels={['实时联动进度']}
                />
                <Progress value={sliderVal[0]} aria-label="实时联动进度" />
              </TabsContent>

              <TabsContent value="skeleton" className="space-y-[var(--ds-space-3)] pt-[var(--ds-space-1)]">
                <div className="flex items-center gap-[var(--ds-space-3)]">
                  <Skeleton className="size-[var(--ds-space-10)] rounded-[var(--ds-radius-pill)]" />
                  <div className="flex-1 space-y-[var(--ds-space-2)]">
                    <Skeleton className="h-[var(--ds-space-4)] w-3/5" />
                    <Skeleton className="h-[var(--ds-space-3)] w-2/5" />
                  </div>
                </div>
                <Skeleton className="h-[var(--ds-space-12)] w-full rounded-[var(--ds-radius-control)]" />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right: Card + Sonner Notifications */}
          <Card className="justify-between border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] py-[var(--ds-space-5)] shadow-none">
            <CardHeader className="px-[var(--ds-space-5)]">
              <div className="flex items-center gap-[var(--ds-space-2)]">
                <Bell className="size-[var(--ds-space-4)]" style={{ color: 'var(--ds-accent-teal)' }} />
                <CardTitle className="text-[length:var(--ds-font-body)] leading-[1.43]">Card &amp; Sonner 全局通知</CardTitle>
              </div>
              <CardDescription className="text-[length:var(--ds-font-sm)] leading-[1.33]">
                点击下方按钮测试页面右上角堆叠通知
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-[var(--ds-space-2)] px-[var(--ds-space-5)] pt-[var(--ds-space-2)]">
              <Button
                size="sm"
                variant="outline"
                className="bg-[var(--ds-surface-soft)] text-[length:var(--ds-font-sm)] leading-[1.33]"
                onClick={() => sonnerToast.success('配置已保存并生效')}
              >
                成功通知
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-[var(--ds-surface-soft)] text-[length:var(--ds-font-sm)] leading-[1.33]"
                onClick={() => sonnerToast.info('检测到可用组件更新')}
              >
                信息通知
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-[var(--ds-surface-soft)] text-[length:var(--ds-font-sm)] leading-[1.33]"
                onClick={() => sonnerToast.warning('请先确认变更范围')}
              >
                警示通知
              </Button>
            </CardContent>
          </Card>
        </div>
      </ComponentPreviewBox>

      {/* 4. Full-Width Data Table + ScrollArea (No Clipping!) */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="Table"
        title="数据表格与滚动容器"
        usage={[
          '列较多时外层用 ScrollArea 限高，表头保持可见；窄屏优先减列而不是压缩字号。',
          '数值与规格列统一右对齐并开启 tabular-nums，保证跨行对齐。',
        ]}
        a11y={[
          '用 TableHeader + TableHead 生成语义表头，读屏会按列播报单元格内容。',
          '不要用 div 模拟表格；ScrollArea 区域可通过 Tab 进入后滚动。',
        ]}
        params={[
          { param: 'ScrollArea', value: '限高容器', note: '纵向滚动，滚动条内嵌于容器' },
          { param: 'TableHead', value: '需显式声明列语义', note: '数值列加 text-right' },
        ]}
        code={`import {
  ScrollArea,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/design-system/primitives';
import { TABLE_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function TableExample() {
  return (
    <ScrollArea className="h-[var(--ds-space-12)] w-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>组件名</TableHead>
            <TableHead>分类</TableHead>
            <TableHead className="text-right">尺寸规格</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TABLE_FIXTURES.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.category}</TableCell>
              <TableCell className="text-right">{row.density}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}`}
      >
        <div
          className="overflow-hidden rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <ScrollArea className="h-[calc(var(--ds-space-12)*5)] w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-[var(--ds-space-4)]">组件名</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="pr-[var(--ds-space-4)] text-right">尺寸规格</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TABLE_FIXTURES.map((row) => (
                  <TableRow key={row.name}>
                    <TableCell
                      className="pl-[var(--ds-space-4)] text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold"
                      style={{ fontFamily: 'var(--ds-font-mono)' }}
                    >
                      {row.name}
                    </TableCell>
                    <TableCell className="text-[length:var(--ds-font-sm)] leading-[1.33]" style={{ color: 'var(--ds-text-muted)' }}>
                      {row.category}
                    </TableCell>
                    <TableCell className="text-[length:var(--ds-font-sm)] leading-[1.33]">
                      <span
                        className="inline-flex rounded-[var(--ds-radius-pill)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] font-medium"
                        style={{
                          backgroundColor: 'var(--ds-status-success-bg)',
                          color: 'var(--ds-status-success-text)',
                        }}
                      >
                        {row.status}
                      </span>
                    </TableCell>
                    <TableCell
                      className="pr-[var(--ds-space-4)] text-right text-[length:var(--ds-font-sm)] leading-[1.33]"
                      style={{ color: 'var(--ds-text-subtle)' }}
                    >
                      {row.density}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </ComponentPreviewBox>

      {/* 5. Command Palette + Calendar (Balanced 2-Column Split) */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="Command"
        title="命令检索与日期选择"
        usage={[
          'Command 适合在页面内就地过滤候选项，不承载表单校验或提交。',
          '全局弹层搜索由应用壳统一实现，本演示的 Command 不绑定任何全局快捷键。',
        ]}
        a11y={[
          'Command 的 label 会生成输入框的可访问名称；↑↓ 移动候选高亮，Enter 更新选中项，选中不会执行命令。',
          'Calendar 用 ←→ 切换日期、PageUp / PageDown 切换月份、Enter 选中。',
        ]}
        params={[
          { param: 'label', value: 'string', note: 'cmdk 根标签，为输入框提供名称' },
          { param: 'defaultValue', value: 'string', note: '非空且不对应任何条目可避免首帧选中' },
          { param: 'mode（Calendar）', value: "'single'", note: '单选日期' },
        ]}
        code={`import { useState } from 'react';
import {
  Calendar,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/design-system/primitives';
import { TABLE_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function CommandCalendarExample() {
  const [query, setQuery] = useState('');
  const [date, setDate] = useState(new Date(2026, 11, 7));

  return (
    <div className="grid gap-[var(--ds-space-4)] lg:grid-cols-2">
      <Command
        defaultValue="__idle__"
        label="组件命令检索"
        className="rounded-[var(--ds-radius-control)] border"
      >
        <CommandInput
          placeholder="输入组件名快速定位..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList label="组件检索结果">
          <CommandEmpty>未找到匹配组件</CommandEmpty>
          <CommandGroup heading="组合组件">
            {TABLE_FIXTURES.map((item) => (
              <CommandItem key={item.name}>{item.name}</CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>

      <Calendar mode="single" selected={date} onSelect={setDate} />
    </div>
  );
}`}
      >
        <div className="grid gap-[var(--ds-space-4)] lg:grid-cols-2">
          {/* Left: Command */}
          <div
            className="flex flex-col rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-4)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="mb-[var(--ds-space-3)] flex items-center gap-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
              <Search className="size-[var(--ds-space-4)]" />
              <span>Command 实时过滤</span>
            </div>
            {/* defaultValue 不匹配任何条目：首帧无选中项，避免 cmdk 挂载时滚动文档 */}
            <Command
              defaultValue="__idle__"
              label="组件命令检索"
              className="flex-1 rounded-[var(--ds-radius-control)] border"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <CommandInput placeholder="输入组件名快速定位..." />
              <CommandList label="组件检索结果" className="max-h-[calc(var(--ds-space-12)*5)]">
                <CommandEmpty>未找到匹配组件</CommandEmpty>
                <CommandGroup heading="组合组件">
                  {TABLE_FIXTURES.map((item) => (
                    <CommandItem
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <span>{item.name}</span>
                      <span className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                        {item.category}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </div>

          {/* Right: Calendar */}
          <div
            className="flex flex-col rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-4)]"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="mb-[var(--ds-space-2)] flex items-center justify-between gap-[var(--ds-space-2)] text-[length:var(--ds-font-sm)] leading-[1.33]">
              <span className="inline-flex items-center gap-[var(--ds-space-2)] font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                <CalendarIcon className="size-[var(--ds-space-4)]" />
                <span>Calendar 日期选择</span>
              </span>
              <span
                className="rounded-[var(--ds-radius-pill)] px-[var(--ds-space-3)] py-[var(--ds-space-1)] text-[length:var(--ds-font-xs)] font-medium"
                style={{
                  backgroundColor: 'var(--ds-surface-pill)',
                  color: 'var(--ds-text-primary)',
                  fontFamily: 'var(--ds-font-mono)',
                }}
              >
                {formattedDate}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-center">
              <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-[var(--ds-radius-item)]" />
            </div>
          </div>
        </div>
      </ComponentPreviewBox>

      {/* 6. Iconify Multi-Set Gallery */}
      <ComponentPreviewBox
        {...detailLinks}
        docId="IconifyIcon"
        title="图标体系（Lucide + Iconify）"
        usage={[
          '图标尺寸与描边统一取 token；同一界面里同类图标只保留一种风格。',
          '装饰性图标对读屏隐藏，承载语义时配可见文本或 aria-label。',
        ]}
        a11y={[
          '仅图标按钮必须有 aria-label；纯装饰图标加 aria-hidden="true"。',
          '图标不替代文字标签，标题与操作文案保持可见。',
        ]}
        params={[
          { param: 'icon', value: 'string', note: 'Iconify 图标名（库:名称）' },
          { param: 'width / height', value: 'number', note: '图标尺寸' },
        ]}
        code={`import { IconifyIcon } from '@/design-system/primitives';
import { ICONIFY_GALLERY_FIXTURES } from '@/design-system/fixtures/components.fixtures.js';

export default function IconGalleryExample() {
  return (
    <div className="grid grid-cols-2 gap-[var(--ds-space-2)] sm:grid-cols-5">
      {ICONIFY_GALLERY_FIXTURES.map((item) => (
        <div key={item.name} className="flex flex-col items-center gap-[var(--ds-space-1)]">
          <IconifyIcon icon={item.name} width={20} height={20} aria-hidden="true" />
          <span className="text-[length:var(--ds-font-xs)]">{item.label}</span>
        </div>
      ))}
    </div>
  );
}`}
      >
        <div className="grid grid-cols-2 gap-[var(--ds-space-3)] sm:grid-cols-5">
          {ICONIFY_GALLERY_FIXTURES.map((item) => (
            <div
              key={item.name}
              className="flex flex-col items-center justify-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border bg-[var(--ds-surface-card)] p-[var(--ds-space-3)] text-center"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <IconifyIcon icon={item.name} width={20} height={20} aria-hidden="true" />
              <span className="text-[length:var(--ds-font-xs)]" style={{ color: 'var(--ds-text-muted)' }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </ComponentPreviewBox>
    </div>
  );
}

const overlaySceneClass = 'flex min-h-[calc(var(--ds-space-12)*3)] min-w-0 flex-col justify-between gap-[var(--ds-space-4)] rounded-(--ds-radius-card) border border-(--ds-border-default) bg-(--ds-surface-soft) p-[var(--ds-space-4)]';
const overlayLabelClass = 'text-[length:var(--ds-font-body)] leading-[1.43] font-semibold text-(--ds-text-primary)';

function OverlayScenarios() {
  const [noteOpen, setNoteOpen] = useState(false);
  const [savedNote, setSavedNote] = useState('');
  const [selectedTools, setSelectedTools] = useState([]);
  const { dialog, note, drawer, menu, toolbar } = OVERLAY_FIXTURES;
  // 两个方向共用一个抽屉实例：切换方向时重挂载，避免同屏重复挂载浮层。
  const [drawerDirection, setDrawerDirection] = useState(drawer.entries[0].direction);
  const activeDrawer =
    drawer.entries.find(({ direction }) => direction === drawerDirection) ?? drawer.entries[0];

  return (
    <div className="grid gap-[var(--ds-space-3)] sm:grid-cols-2">
      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>原地变形弹窗</h4>
        <MorphingDialog
          title={dialog.title}
          description={dialog.description}
          icon={
            <span className="grid size-[var(--ds-space-10)] shrink-0 place-items-center rounded-[var(--ds-radius-control)] bg-(--ds-accent-teal-soft) text-(--ds-text-primary)">
              <IconifyIcon icon="lucide:clipboard-check" width={19} height={19} />
            </span>
          }
          badge={
            <span className="whitespace-nowrap rounded-[var(--ds-radius-pill)] bg-(--ds-surface-pill) px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] leading-[1.33] text-(--ds-text-subtle)">
              {dialog.status}
            </span>
          }
        >
          <dl className="my-[var(--ds-space-5)] divide-y divide-(--ds-border-default) rounded-[var(--ds-radius-control)] border border-(--ds-border-default) bg-(--ds-surface-soft) px-[var(--ds-space-3)] text-[length:var(--ds-font-body)] leading-[1.43]">
            {dialog.details.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-[var(--ds-space-3)] py-[var(--ds-space-3)]">
                <dt className="text-(--ds-text-muted)">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex justify-end gap-[var(--ds-space-2)]">
            <DialogClose asChild><Button variant="outline" size="sm">返回</Button></DialogClose>
            <DialogClose asChild>
              <Button size="sm" onClick={() => dsFeedbackToast.success('评审已确认')}>确认评审</Button>
            </DialogClose>
          </div>
        </MorphingDialog>
      </div>

      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>快捷备注</h4>
        <div className="space-y-[var(--ds-space-2)]">
          <MorphingPopover
            label={note.label}
            open={noteOpen}
            onOpenChange={setNoteOpen}
            trigger={<><IconifyIcon icon="lucide:message-square-plus" width={16} height={16} />{note.label}</>}
          >
            <form onSubmit={(event) => {
              event.preventDefault();
              const value = String(new FormData(event.currentTarget).get('note')).trim();
              if (!value) return;
              setSavedNote(value);
              setNoteOpen(false);
            }}>
              <label className="block space-y-[var(--ds-space-2)] text-[length:var(--ds-font-body)] leading-[1.43] font-medium">
                <span>备注</span>
                <Input name="note" required pattern={'.*\\S.*'} maxLength={80} placeholder={note.placeholder} defaultValue={savedNote} />
              </label>
              <div className="mt-[var(--ds-space-3)] flex justify-end">
                <Button type="submit" size="sm">保存</Button>
              </div>
            </form>
          </MorphingPopover>
          <div role="status" className="wrap-anywhere text-[length:var(--ds-font-sm)] leading-[1.33] text-(--ds-text-muted)">
            {savedNote && <><span className="sr-only">{note.saved} </span>{savedNote}</>}
          </div>
        </div>
      </div>

      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>手势抽屉</h4>
        <div className="flex flex-wrap items-center gap-[var(--ds-space-2)]">
          <div
            className="inline-flex rounded-[var(--ds-radius-control)] border border-(--ds-border-default) bg-(--ds-surface-card) p-[var(--ds-space-1)]"
            role="group"
            aria-label="抽屉方向"
          >
            {drawer.entries.map(({ direction, label }) => (
              <button
                key={direction}
                type="button"
                aria-pressed={drawerDirection === direction}
                onClick={() => setDrawerDirection(direction)}
                className={`rounded-[var(--ds-radius-item)] px-[var(--ds-space-2)] py-[var(--ds-space-1)] text-[length:var(--ds-font-sm)] leading-[1.33] font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ds-border-focus) ${
                  drawerDirection === direction
                    ? 'bg-(--ds-surface-pill) text-(--ds-text-primary)'
                    : 'text-(--ds-text-muted)'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <SpringDrawer
            key={drawerDirection}
            direction={drawerDirection}
            title={activeDrawer.label}
            description={activeDrawer.gesture}
            trigger={
              <Button variant="outline" size="sm">
                <IconifyIcon icon={activeDrawer.icon} width={16} height={16} />
                打开{activeDrawer.label}
              </Button>
            }
          >
            <fieldset className="my-[var(--ds-space-5)] space-y-[var(--ds-space-2)]">
              <legend className="mb-[var(--ds-space-2)] text-[length:var(--ds-font-body)] leading-[1.43] font-medium">筛选条件</legend>
              {drawer.filters.map((filter) => (
                <label key={filter} className="flex cursor-pointer items-center gap-[var(--ds-space-2)] rounded-[var(--ds-radius-control)] border border-(--ds-border-default) px-[var(--ds-space-3)] py-[var(--ds-space-3)] text-[length:var(--ds-font-body)] leading-[1.43]">
                  <Checkbox />{filter}
                </label>
              ))}
            </fieldset>
            <DialogClose asChild><Button size="sm">完成</Button></DialogClose>
          </SpringDrawer>
        </div>
      </div>

      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>操作菜单与工具提示</h4>
        <div className="inline-flex w-fit items-center gap-[var(--ds-space-1)] rounded-[var(--ds-radius-control)] border border-(--ds-border-default) bg-(--ds-surface-card) p-[var(--ds-space-1)]" role="group" aria-label="快捷工具">
          {toolbar.map(({ label, icon }) => {
            const selected = selectedTools.includes(label);
            return (
              <Tooltip key={icon}>
                <TooltipTrigger asChild>
                  <Button
                    variant={selected ? 'secondary' : 'ghost'}
                    size="icon-sm"
                    aria-label={label}
                    aria-pressed={selected}
                    onClick={() => setSelectedTools((current) => selected ? current.filter((item) => item !== label) : [...current, label])}
                  >
                    <IconifyIcon icon={icon} width={16} height={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent sideOffset={8}>{label}</TooltipContent>
              </Tooltip>
            );
          })}
          <div className="mx-[var(--ds-space-1)] h-[var(--ds-space-5)] border-l border-(--ds-border-default)" aria-hidden="true" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal aria-hidden="true" className="size-[var(--ds-space-4)]" />更多
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-[calc(var(--ds-space-12)*4)]">
              <DropdownMenuLabel>文档操作</DropdownMenuLabel>
              {menu.map(({ label, icon, hint, variant }) => (
                <Fragment key={icon}>
                  {variant === 'destructive' && <DropdownMenuSeparator />}
                  <DropdownMenuItem variant={variant}>
                    <IconifyIcon icon={icon} width={16} height={16} />
                    {label}
                    <DropdownMenuShortcut aria-hidden="true">{hint}</DropdownMenuShortcut>
                  </DropdownMenuItem>
                </Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
