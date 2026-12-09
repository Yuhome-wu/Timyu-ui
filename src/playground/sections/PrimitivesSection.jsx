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

export default function PrimitivesSection() {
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
    <div className="space-y-5">
      <h1 className="text-xl font-bold tracking-tight">06. 基础组件</h1>
      {/* AI-NOTE: 统一从 src/design-system/primitives/index.js 导出 Shadcn UI (20) + Iconify，覆盖按钮、表单、浮层、反馈、数据表、命令检索、日历与图标 */}

      {/* 1. Buttons & Form Controls */}
      <ComponentPreviewBox
        title="按钮与表单控件"
        description="Button / Input / Select / Checkbox / Switch"
        controls={
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <Switch checked={disabled} onCheckedChange={setDisabled} />
            <span style={{ color: 'var(--ds-text-muted)' }}>禁用态</span>
          </label>
        }
        usage={[
          '主按钮使用高对比语义底色与 8px 圆角；次级操作使用 secondary / outline / ghost 降低视觉噪音。',
          'Checkbox 勾选框推荐 4px 圆角；所有表单输入与开关变更均给出明确视觉反馈。',
        ]}
        params={[
          { param: '--ds-radius-control', value: '8px', note: '按钮、输入框与下拉触发器圆角' },
          { param: '--ds-radius-checkbox', value: '4px', note: '复选框圆角' },
          { param: '--ds-duration-fast', value: '150ms ease', note: '悬停底色与边框过渡' },
        ]}
        code={`import { Button, Input, Select, Checkbox, Switch } from '@/design-system/primitives';

<div className="flex flex-wrap items-center gap-2">
  <Button size="sm">默认按钮</Button>
  <Button size="sm" variant="outline">描边按钮</Button>
  <Checkbox checked={checked} onCheckedChange={setChecked} />
  <Switch checked={enabled} onCheckedChange={setEnabled} />
</div>`}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Left Panel: Button Variants + Sizes */}
          <div
            className="flex flex-col justify-between gap-5 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-5"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                Button 语义变体
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={disabled} onClick={() => dsFeedbackToast.success('触发默认按钮')}>
                  默认按钮
                </Button>
                <Button size="sm" variant="secondary" disabled={disabled} onClick={() => dsFeedbackToast.info('触发次级按钮')}>
                  次级按钮
                </Button>
                <Button size="sm" variant="outline" disabled={disabled} onClick={() => dsFeedbackToast.info('触发描边按钮')}>
                  描边按钮
                </Button>
                <Button size="sm" variant="ghost" disabled={disabled}>
                  幽灵按钮
                </Button>
                <Button size="sm" variant="destructive" disabled={disabled} onClick={() => dsFeedbackToast.warning('请确认危险操作')}>
                  危险操作
                </Button>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4" style={{ borderColor: 'var(--ds-border-default)' }}>
              <p className="text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                Input &amp; Select 组合输入
              </p>
              <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_136px]">
                <Input
                  disabled={disabled}
                  placeholder="输入关键词筛选..."
                  className="bg-[var(--ds-surface-soft)]"
                />
                <Select value={period} onValueChange={setPeriod} disabled={disabled}>
                  <SelectTrigger className="bg-[var(--ds-surface-soft)]">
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
            className="flex flex-col justify-between rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-5"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
              Checkbox &amp; Switch 选项面板
            </p>
            <div className="mt-3 divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
              <label className="flex items-center justify-between gap-3 py-3 text-xs cursor-pointer">
                <span className="flex items-center gap-2.5">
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

              <label className="flex items-center justify-between gap-3 py-3 text-xs cursor-pointer">
                <span className="flex items-center gap-2.5">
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

              <label className="flex items-center justify-between gap-3 pt-3 text-xs cursor-pointer">
                <span className="font-medium">定时自动刷新</span>
                <Switch disabled={disabled} checked={switchOn} onCheckedChange={setSwitchOn} />
              </label>
            </div>
          </div>
        </div>
      </ComponentPreviewBox>

      <ComponentPreviewBox
        title="浮层与弹出交互"
        description="共享布局弹窗、快捷备注、双向手势抽屉、菜单与工具栏提示。"
        usage={[
          '弹窗与气泡共享 layoutId，弹窗由 Radix 管理焦点。抽屉从把手拖动，松手后关闭或回弹。',
          '菜单快捷键为排版示例。TooltipTrigger 包裹带 onClick 的按钮时需合并事件或使用外层 span。',
        ]}
        params={[
          { param: 'layout spring', value: 'Dialog 0.28s / Popover 0.30s' },
          { param: 'drawer spring', value: 'stiffness 340 / damping 32' },
          { param: '--ds-shadow-popover', value: '浅 / 深双层柔和投影' },
        ]}
        code={`import { MorphingDialog, MorphingPopover, SpringDrawer } from '@/design-system/patterns';
import { DropdownMenu, Tooltip } from '@/design-system/primitives';`}
      >
        <OverlayScenarios />
      </ComponentPreviewBox>

      {/* 3. Feedback, Tabs, Card, Skeleton & Sonner */}
      <ComponentPreviewBox
        title="反馈、进度与卡片容器"
        description="Tabs / Slider / Progress / Card / Skeleton / Sonner"
        usage={[
          'Slider 与 Progress 支持 0–100 实时同步；Skeleton 受 prefers-reduced-motion 保护。',
          '页面级系统通知使用 Sonner，高频微交互使用 CursorFeedbackToast。',
        ]}
        code={`import { Tabs, Slider, Progress, Card, Skeleton } from '@/design-system/primitives';
import { toast } from 'sonner';

<Slider value={val} onValueChange={setVal} max={100} />
<Progress value={val[0]} />`}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Left: Tabs + Slider + Progress */}
          <div
            className="rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-5"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <Tabs defaultValue="meter" className="space-y-4">
              <TabsList className="w-full">
                <TabsTrigger value="meter" className="flex-1 text-xs">
                  Slider &amp; Progress
                </TabsTrigger>
                <TabsTrigger value="skeleton" className="flex-1 text-xs">
                  Skeleton 骨架屏
                </TabsTrigger>
              </TabsList>

              <TabsContent value="meter" className="space-y-4 pt-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                    实时联动进度
                  </span>
                  <span className="text-2xl font-bold tracking-tight">{sliderVal[0]}%</span>
                </div>
                <Slider value={sliderVal} onValueChange={setSliderVal} max={100} step={1} />
                <Progress value={sliderVal[0]} />
              </TabsContent>

              <TabsContent value="skeleton" className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-3/5" />
                    <Skeleton className="h-3 w-2/5" />
                  </div>
                </div>
                <Skeleton className="h-14 w-full rounded-[var(--ds-radius-control)]" />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right: Card + Sonner Notifications */}
          <Card className="justify-between border-[var(--ds-border-default)] bg-[var(--ds-surface-card)] py-5 shadow-none">
            <CardHeader className="px-5">
              <div className="flex items-center gap-2">
                <Bell className="size-4" style={{ color: 'var(--ds-accent-teal)' }} />
                <CardTitle className="text-sm">Card &amp; Sonner 全局通知</CardTitle>
              </div>
              <CardDescription className="text-xs">
                点击下方按钮测试页面右上角堆叠通知
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 px-5 pt-2">
              <Button
                size="sm"
                variant="outline"
                className="bg-[var(--ds-surface-soft)] text-xs"
                onClick={() => sonnerToast.success('配置已保存并生效')}
              >
                成功通知
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-[var(--ds-surface-soft)] text-xs"
                onClick={() => sonnerToast.info('检测到可用组件更新')}
              >
                信息通知
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-[var(--ds-surface-soft)] text-xs"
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
        title="数据表格与滚动容器（Table / ScrollArea）"
        description="全宽展示，避免窄列裁切，支持固定高度平滑滚动与 tabular-nums 右对齐。"
        usage={[
          'Table 必须给予充足水平宽度，外层配合 ScrollArea 限制最大可视高度。',
          '数值与规格列统一右对齐并启用 tabular-nums。',
        ]}
        code={`import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, ScrollArea } from '@/design-system/primitives';

<ScrollArea className="h-64">
  <Table>...</Table>
</ScrollArea>`}
      >
        <div
          className="overflow-hidden rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)]"
          style={{ borderColor: 'var(--ds-border-default)' }}
        >
          <ScrollArea className="h-64 w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">组件名</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="pr-4 text-right">尺寸规格</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TABLE_FIXTURES.map((row) => (
                  <TableRow key={row.name}>
                    <TableCell
                      className="pl-4 text-xs font-semibold"
                      style={{ fontFamily: 'var(--ds-font-mono)' }}
                    >
                      {row.name}
                    </TableCell>
                    <TableCell className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                      {row.category}
                    </TableCell>
                    <TableCell className="text-xs">
                      <span
                        className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--ds-accent-teal-soft)',
                          color: 'var(--ds-accent-teal)',
                        }}
                      >
                        {row.status}
                      </span>
                    </TableCell>
                    <TableCell
                      className="pr-4 text-right text-xs"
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
        title="命令检索与日期选择（Command / Calendar）"
        description="Command 键盘快速检索面板与 Calendar 日期选择器双栏并排展示。"
        code={`import { Command, CommandInput, CommandList, CommandItem, Calendar } from '@/design-system/primitives';`}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Left: Command */}
          <div
            className="flex flex-col rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
              <Search className="size-3.5" />
              <span>Command 实时过滤</span>
            </div>
            <Command className="flex-1 rounded-[var(--ds-radius-control)] border" style={{ borderColor: 'var(--ds-border-default)' }}>
              <CommandInput placeholder="输入组件名快速定位..." />
              <CommandList className="max-h-[248px]">
                <CommandEmpty>未找到匹配组件</CommandEmpty>
                <CommandGroup heading="组合组件">
                  {TABLE_FIXTURES.map((item) => (
                    <CommandItem
                      key={item.name}
                      onSelect={() => dsFeedbackToast.info(`选中：${item.name}`)}
                      className="flex items-center justify-between"
                    >
                      <span>{item.name}</span>
                      <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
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
            className="flex flex-col rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <div className="mb-2 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                <CalendarIcon className="size-3.5" />
                <span>Calendar 日期选择</span>
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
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
              <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md" />
            </div>
          </div>
        </div>
      </ComponentPreviewBox>

      {/* 6. Iconify Multi-Set Gallery */}
      <ComponentPreviewBox
        title="图标体系（Lucide + Iconify）"
        description="桌面常规图标统一 18px / 1.7 描边，Iconify 按需扩展多套风格化图标。"
        code={`import { IconifyIcon } from '@/design-system/primitives';

<IconifyIcon icon="lucide:layout-dashboard" width={18} height={18} />`}
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {ICONIFY_GALLERY_FIXTURES.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => dsFeedbackToast.info(`图标：${item.name}`)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-[var(--ds-radius-control)] border bg-[var(--ds-surface-card)] p-3.5 text-center transition-[transform,background-color,border-color] duration-150 hover:-translate-y-0.5 hover:border-[var(--ds-border-hover)] hover:bg-[var(--ds-surface-hover)] cursor-pointer"
              style={{ borderColor: 'var(--ds-border-default)' }}
            >
              <IconifyIcon icon={item.name} width={20} height={20} />
              <span className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </ComponentPreviewBox>
    </div>
  );
}

const overlaySceneClass = 'flex min-h-36 min-w-0 flex-col justify-between gap-4 rounded-(--ds-radius-card) border border-(--ds-border-default) bg-(--ds-surface-soft) p-4';
const overlayLabelClass = 'text-sm font-semibold text-(--ds-text-primary)';

function OverlayScenarios() {
  const [noteOpen, setNoteOpen] = useState(false);
  const [savedNote, setSavedNote] = useState('');
  const [selectedTools, setSelectedTools] = useState([]);
  const { dialog, note, drawer, menu, toolbar } = OVERLAY_FIXTURES;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>原地变形弹窗</h4>
        <MorphingDialog
          title={dialog.title}
          description={dialog.description}
          icon={
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-(--ds-accent-teal-soft) text-(--ds-text-primary)">
              <IconifyIcon icon="lucide:clipboard-check" width={19} height={19} />
            </span>
          }
          badge={
            <span className="whitespace-nowrap rounded-full bg-(--ds-surface-pill) px-2 py-1 text-xs text-(--ds-text-subtle)">
              {dialog.status}
            </span>
          }
        >
          <dl className="my-5 divide-y divide-(--ds-border-default) rounded-lg border border-(--ds-border-default) bg-(--ds-surface-soft) px-3 text-sm">
            {dialog.details.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-3 py-2.5">
                <dt className="text-(--ds-text-muted)">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex justify-end gap-2">
            <DialogClose asChild><Button variant="outline" size="sm">返回</Button></DialogClose>
            <DialogClose asChild>
              <Button size="sm" onClick={() => dsFeedbackToast.success('评审已确认')}>确认评审</Button>
            </DialogClose>
          </div>
        </MorphingDialog>
      </div>

      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>快捷备注</h4>
        <div className="space-y-2">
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
              <label className="block space-y-2 text-sm font-medium">
                <span>备注</span>
                <Input name="note" required pattern={'.*\\S.*'} maxLength={80} placeholder={note.placeholder} defaultValue={savedNote} />
              </label>
              <div className="mt-3 flex justify-end">
                <Button type="submit" size="sm">保存</Button>
              </div>
            </form>
          </MorphingPopover>
          <div role="status" className="wrap-anywhere text-xs text-(--ds-text-muted)">
            {savedNote && <><span className="sr-only">{note.saved} </span>{savedNote}</>}
          </div>
        </div>
      </div>

      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>手势抽屉</h4>
        <div className="flex flex-wrap gap-2">
          {drawer.entries.map(({ direction, label, icon, gesture }) => (
            <SpringDrawer
              key={direction}
              direction={direction}
              title={label}
              description={gesture}
              trigger={
                <Button variant="outline" size="sm">
                  <IconifyIcon icon={icon} width={16} height={16} />
                  {label}
                </Button>
              }
            >
              <fieldset className="my-5 space-y-2">
                <legend className="mb-2 text-sm font-medium">筛选条件</legend>
                {drawer.filters.map((filter) => (
                  <label key={filter} className="flex cursor-pointer items-center gap-2 rounded-lg border border-(--ds-border-default) px-3 py-2.5 text-sm">
                    <Checkbox />{filter}
                  </label>
                ))}
              </fieldset>
              <DialogClose asChild><Button size="sm">完成</Button></DialogClose>
            </SpringDrawer>
          ))}
        </div>
      </div>

      <div className={overlaySceneClass}>
        <h4 className={overlayLabelClass}>操作菜单与工具提示</h4>
        <div className="inline-flex w-fit items-center gap-1 rounded-lg border border-(--ds-border-default) bg-(--ds-surface-card) p-1" role="group" aria-label="快捷工具">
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
          <div className="mx-0.5 h-5 border-l border-(--ds-border-default)" aria-hidden="true" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal aria-hidden="true" className="size-4" />更多
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-44">
              <DropdownMenuLabel>文档操作</DropdownMenuLabel>
              {menu.map(({ label, icon, hint, variant }) => (
                <Fragment key={icon}>
                  {variant === 'destructive' && <DropdownMenuSeparator />}
                  <DropdownMenuItem variant={variant} onSelect={() => dsFeedbackToast.info(`已选择${label}`)}>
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
