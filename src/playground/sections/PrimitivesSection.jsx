import { useState } from 'react';
import { toast as sonnerToast } from 'sonner';
import {
  Bell,
  Calendar as CalendarIcon,
  Layers,
  MessageSquare,
  MoreHorizontal,
  PanelRight,
  Search,
  Sparkles,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconifyIcon,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  ScrollArea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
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
  TABLE_FIXTURES,
} from '../../design-system/fixtures/components.fixtures.js';
import { dsFeedbackToast } from '../../design-system/patterns/CursorFeedbackToast.jsx';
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
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">06. 基础组件</h1>
        {/* AI-NOTE: 统一从 src/design-system/primitives/index.js 导出 Shadcn UI (20) + Iconify，覆盖按钮、表单、浮层、反馈、数据表、命令检索、日历与图标 */}
      </div>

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

      {/* 2. Overlays: Dialog, Sheet, Popover, DropdownMenu, Tooltip */}
      <ComponentPreviewBox
        title="浮层与弹出交互"
        description="Dialog / Sheet / Popover / DropdownMenu / Tooltip"
        usage={[
          'Dialog 用于二次确认；Sheet 用于侧边抽屉；Popover 承载轻信息浮层；DropdownMenu 承载操作菜单；Tooltip 延迟 200ms。',
          'TooltipTrigger asChild 包裹含自有 onClick 的组件时，需使用外层 span 或合并事件。',
        ]}
        params={[
          { param: '--ds-radius-inner', value: '10px', note: '浮层容器圆角' },
          { param: '--ds-shadow-popover', value: 'var(--ds-shadow-popover)', note: '自适应明暗浮层投影' },
          { param: '--ds-z-dropdown / modal', value: '50 / 60', note: '统一浮层层级' },
        ]}
        code={`import { Dialog, DialogTrigger, DialogContent, Sheet, Popover, DropdownMenu, Tooltip } from '@/design-system/primitives';`}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Dialog Tile */}
          <div
            className="flex flex-col items-center justify-between gap-3 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4 text-center"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <span
              className="grid size-9 place-items-center rounded-[var(--ds-radius-control)]"
              style={{ backgroundColor: 'var(--ds-accent-teal-soft)', color: 'var(--ds-accent-teal)' }}
            >
              <Layers className="size-4" strokeWidth={1.7} />
            </span>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="w-full bg-[var(--ds-surface-soft)] text-xs">
                  Dialog 弹窗
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>确认配置变更</DialogTitle>
                  <DialogDescription>
                    通用二次确认弹窗，支持 ESC 与遮罩关闭。
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button size="sm" onClick={() => dsFeedbackToast.success('已确认提交')}>
                    确认提交
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Sheet Tile */}
          <div
            className="flex flex-col items-center justify-between gap-3 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4 text-center"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <span
              className="grid size-9 place-items-center rounded-[var(--ds-radius-control)]"
              style={{ backgroundColor: 'var(--ds-accent-blue-soft)', color: 'var(--ds-accent-blue)' }}
            >
              <PanelRight className="size-4" strokeWidth={1.7} />
            </span>
            <Sheet>
              <SheetTrigger asChild>
                <Button size="sm" variant="outline" className="w-full bg-[var(--ds-surface-soft)] text-xs">
                  Sheet 抽屉
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>侧边抽屉面板</SheetTitle>
                  <SheetDescription>
                    承载高级筛选或详情信息，不打断主画布结构。
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </div>

          {/* Popover Tile */}
          <div
            className="flex flex-col items-center justify-between gap-3 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4 text-center"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <span
              className="grid size-9 place-items-center rounded-[var(--ds-radius-control)]"
              style={{ backgroundColor: 'var(--ds-accent-coral-soft)', color: 'var(--ds-accent-coral)' }}
            >
              <MessageSquare className="size-4" strokeWidth={1.7} />
            </span>
            <Popover>
              <PopoverTrigger asChild>
                <Button size="sm" variant="outline" className="w-full bg-[var(--ds-surface-soft)] text-xs">
                  Popover 气泡
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-60 text-xs">
                <p className="font-semibold">轻量浮层气泡</p>
                <p className="mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  自动适配浅/深色背景与柔和投影。
                </p>
              </PopoverContent>
            </Popover>
          </div>

          {/* DropdownMenu Tile */}
          <div
            className="flex flex-col items-center justify-between gap-3 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4 text-center"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <span
              className="grid size-9 place-items-center rounded-[var(--ds-radius-control)]"
              style={{ backgroundColor: 'var(--ds-accent-gold-soft)', color: 'var(--ds-accent-gold)' }}
            >
              <MoreHorizontal className="size-4" strokeWidth={1.7} />
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="w-full bg-[var(--ds-surface-soft)] text-xs">
                  Dropdown 菜单
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>快捷操作</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => dsFeedbackToast.info('执行：查看详情')}>
                  查看详情
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => dsFeedbackToast.info('执行：导出 JSON')}>
                  导出 JSON
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Tooltip Tile */}
          <div
            className="flex flex-col items-center justify-between gap-3 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4 text-center"
            style={{ borderColor: 'var(--ds-border-default)' }}
          >
            <span
              className="grid size-9 place-items-center rounded-[var(--ds-radius-control)]"
              style={{ backgroundColor: 'var(--ds-surface-pill)', color: 'var(--ds-text-subtle)' }}
            >
              <Sparkles className="size-4" strokeWidth={1.7} />
            </span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" variant="secondary" className="w-full text-xs">
                  Tooltip 提示
                </Button>
              </TooltipTrigger>
              <TooltipContent>200ms 延迟语义提示</TooltipContent>
            </Tooltip>
          </div>
        </div>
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
