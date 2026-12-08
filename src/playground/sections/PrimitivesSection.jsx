import { useState } from 'react';
import { toast as sonnerToast } from 'sonner';
import {
  Button,
  Calendar,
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
  COMPONENT_ADOPTION_MATRIX,
  ICONIFY_GALLERY_FIXTURES,
  TABLE_FIXTURES,
} from '../../design-system/fixtures/components.fixtures.js';
import { dsFeedbackToast } from '../../design-system/patterns/CursorFeedbackToast.jsx';
import ComponentPreviewBox from '../ComponentPreviewBox.jsx';

export default function PrimitivesSection() {
  const [disabled, setDisabled] = useState(false);
  const [checked, setChecked] = useState(true);
  const [switchOn, setSwitchOn] = useState(true);
  const [sliderVal, setSliderVal] = useState([64]);
  const [period, setPeriod] = useState('30d');
  const [date, setDate] = useState(() => new Date(2026, 11, 7));

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">06. 基础组件（Shadcn UI × 20 + Iconify）</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          统一从{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>src/design-system/primitives/index.js</code>{' '}
          导出，不引入新 UI 库。除「不纳入」清单外，其余组件全部作为设计库待选模板开放取用。
        </p>
      </div>

      {/* 1. Button & Form Controls */}
      <ComponentPreviewBox
        title="表单与操作控件（Button / Input / Select / Checkbox / Switch）"
        description="覆盖主/次按钮、文本输入、周期下拉选择、复选框与布尔开关；支持一键切换禁用态检查对比度。"
        controls={
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <Switch checked={disabled} onCheckedChange={setDisabled} />
            <span style={{ color: 'var(--ds-text-muted)' }}>模拟禁用态</span>
          </label>
        }
        usage={[
          '主按钮使用高对比纯墨色 (#18181b) 配白色文字，8px 圆角；次级操作使用 outline 或 ghost 降低视觉噪音。',
          'Checkbox 勾选框在紧凑卡片列表内推荐 15px 尺寸 + 4px 圆角，未选边框 #a1a1aa，选中填充 #18181b。',
          '所有交互状态变更应给出即时轻反馈，避免静默无响应。',
        ]}
        params={[
          { param: '--ds-radius-control', value: '8px', note: '按钮、输入框与下拉触发器圆角' },
          { param: '--ds-radius-checkbox', value: '4px', note: '复选框圆角' },
          { param: '--ds-border-checkbox', value: '#a1a1aa', note: '未选态复选框描边' },
          { param: '--ds-duration-fast', value: '150ms ease', note: '悬停底色与边框过渡时长' },
        ]}
        code={`import { Button, Input, Select, Checkbox, Switch } from '@/design-system/primitives';

<div className="flex flex-wrap items-center gap-2">
  <Button size="sm">主操作按钮</Button>
  <Button size="sm" variant="outline">描边按钮</Button>
  <Checkbox checked={checked} onCheckedChange={setChecked} />
  <Switch checked={enabled} onCheckedChange={setEnabled} />
</div>`}
      >
        <div className="space-y-4">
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

          <div className="grid gap-3 sm:grid-cols-2">
            <Input disabled={disabled} placeholder="输入通用筛选关键词..." className="bg-[var(--ds-surface-card)]" />
            <Select value={period} onValueChange={setPeriod} disabled={disabled}>
              <SelectTrigger className="bg-[var(--ds-surface-card)]">
                <SelectValue placeholder="选择统计窗口" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">近 7 天</SelectItem>
                <SelectItem value="30d">近 30 天</SelectItem>
                <SelectItem value="90d">近 90 天</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <Checkbox
                disabled={disabled}
                checked={checked}
                onCheckedChange={(v) => setChecked(Boolean(v))}
              />
              <span>启用自动校验（{checked ? '已勾选' : '未勾选'}）</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <Switch disabled={disabled} checked={switchOn} onCheckedChange={setSwitchOn} />
              <span>定时刷新开关（{switchOn ? '开启' : '关闭'}）</span>
            </label>
          </div>
        </div>
      </ComponentPreviewBox>

      {/* 2. Overlays: Dialog, Sheet, Popover, DropdownMenu, Tooltip */}
      <ComponentPreviewBox
        title="浮层与命令交互（Dialog / Sheet / Popover / DropdownMenu / Tooltip）"
        description="全部浮层经 ui-system.css 统一 10px 圆角、#e5e7eb 细边与柔和阴影，避免 Radix Portal 默认黑边。"
        usage={[
          'Dialog 适用于需二次确认的关键提交；Sheet 适用于承载移动端导航或右侧筛选抽屉。',
          'DropdownMenu 单项高度约 30px、圆角 6px，文字 13px；Tooltip 延迟 200ms，用于工具栏纯图标按钮语义补充。',
          '切勿在 Radix TooltipTrigger asChild 内直接覆盖子组件自身的 onClick，需使用外层 span 或合并事件。',
        ]}
        params={[
          { param: '--ds-radius-inner', value: '10px', note: 'Popover / DropdownMenu 容器圆角' },
          { param: '--ds-shadow-popover', value: '0 10px 28px -8px rgba(24,24,27,0.1)', note: '浮层柔和投影' },
          { param: '--ds-font-menu', value: '13px / lh 1.35', note: '菜单项标准排版' },
          { param: '--ds-z-dropdown / modal', value: '50 / 60', note: '建议统一浮层层级' },
        ]}
        code={`import { Dialog, DialogTrigger, DialogContent, DropdownMenu, Popover, Tooltip } from '@/design-system/primitives';

<Tooltip>
  <TooltipTrigger asChild>
    <Button size="sm" variant="outline">工具按钮</Button>
  </TooltipTrigger>
  <TooltipContent>语义提示文案</TooltipContent>
</Tooltip>`}
      >
        <div className="flex flex-wrap gap-2.5">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="bg-[var(--ds-surface-card)]">打开 Dialog 弹窗</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>确认配置变更</DialogTitle>
                <DialogDescription>
                  此弹窗演示通用二次确认模式，具体业务文案通过 props 注入。
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button size="sm" onClick={() => dsFeedbackToast.success('已确认操作')}>
                  确认提交
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger asChild>
              <Button size="sm" variant="outline" className="bg-[var(--ds-surface-card)]">打开 Sheet 抽屉</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>侧边筛选抽屉</SheetTitle>
                <SheetDescription>
                  适合在不破坏主页面栅格密度的前提下展示高级配置与详情面板。
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>

          <Popover>
            <PopoverTrigger asChild>
              <Button size="sm" variant="outline" className="bg-[var(--ds-surface-card)]">打开 Popover 气泡</Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 text-xs">
              <p className="font-semibold">口径与说明</p>
              <p className="mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                浮层边框锁定为 #e5e7eb，与卡片边框保持视觉一致。
              </p>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="bg-[var(--ds-surface-card)]">打开 Dropdown 菜单</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>通用操作</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => dsFeedbackToast.info('执行：查看详情')}>
                查看详情
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => dsFeedbackToast.info('执行：导出 JSON')}>
                导出 JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" variant="secondary">悬停查看 Tooltip</Button>
            </TooltipTrigger>
            <TooltipContent>标准 200ms 延迟语义提示</TooltipContent>
          </Tooltip>
        </div>
      </ComponentPreviewBox>

      {/* 3. Feedback & Data Display (Pending business acceptance) */}
      <ComponentPreviewBox
        title="反馈、数据表与选择器（Tabs / Slider / Progress / Skeleton / Table / ScrollArea / Command / Calendar / Sonner）"
        description="已在文档站完成渲染与交互验证，可直接作为待选模板取用。"
        usage={[
          '页面级系统通知可使用 Sonner；高频点击微交互优先使用组合组件 CursorFeedbackToast（指针上方 14px）。',
          '数据表外层配合 ScrollArea 限制可视高度，表头与数值列遵循 tabular-nums 右对齐。',
        ]}
        params={[
          { param: 'Slider / Progress', value: '0–100 联动', note: '支持实时拖动并同步百分比文本' },
          { param: 'ScrollArea 建议高', value: '224px (h-56)', note: '防止长列表撑破卡片高度' },
          { param: 'Skeleton 骨架', value: 'animate-pulse', note: '受 prefers-reduced-motion 降级保护' },
        ]}
        code={`import { Tabs, Slider, Progress, Table, ScrollArea, Command, Calendar } from '@/design-system/primitives';

<Slider value={val} onValueChange={setVal} max={100} step={1} />
<Progress value={val[0]} />`}
      >
        <Tabs defaultValue="feedback" className="space-y-4">
          <TabsList>
            <TabsTrigger value="feedback">进度 / 骨架 / Sonner</TabsTrigger>
            <TabsTrigger value="data">Table / Command / Calendar</TabsTrigger>
          </TabsList>

          <TabsContent value="feedback" className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4" style={{ borderColor: 'var(--ds-border-default)' }}>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span style={{ color: 'var(--ds-text-muted)' }}>Slider 调节值</span>
                  <span className="font-semibold">{sliderVal[0]}%</span>
                </div>
                <Slider value={sliderVal} onValueChange={setSliderVal} max={100} step={1} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span style={{ color: 'var(--ds-text-muted)' }}>Progress 同步进度</span>
                  <span>{sliderVal[0]}%</span>
                </div>
                <Progress value={sliderVal[0]} />
              </div>
            </div>

            <div className="space-y-4 rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-4" style={{ borderColor: 'var(--ds-border-default)' }}>
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => sonnerToast.success('Sonner 全局成功提示')}>
                  触发 Sonner 成功
                </Button>
                <Button size="sm" variant="outline" onClick={() => sonnerToast.info('Sonner 页面级信息提示')}>
                  触发 Sonner 信息
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="data" className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-3" style={{ borderColor: 'var(--ds-border-default)' }}>
              <ScrollArea className="h-56">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>组件名</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">规格</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {TABLE_FIXTURES.map((row) => (
                      <TableRow key={row.name}>
                        <TableCell className="text-xs font-medium">{row.name}</TableCell>
                        <TableCell className="text-xs">{row.status}</TableCell>
                        <TableCell className="text-right text-xs">{row.density}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>

            <div className="rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-3" style={{ borderColor: 'var(--ds-border-default)' }}>
              <Command className="rounded-md border">
                <CommandInput placeholder="搜索组件..." />
                <CommandList>
                  <CommandEmpty>无匹配结果</CommandEmpty>
                  <CommandGroup heading="通用组合模式">
                    {TABLE_FIXTURES.slice(0, 4).map((item) => (
                      <CommandItem
                        key={item.name}
                        onSelect={() => dsFeedbackToast.info(`选中组件：${item.name}`)}
                      >
                        {item.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </div>

            <div className="flex items-center justify-center rounded-[var(--ds-radius-inner)] border bg-[var(--ds-surface-card)] p-2" style={{ borderColor: 'var(--ds-border-default)' }}>
              <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md" />
            </div>
          </TabsContent>
        </Tabs>
      </ComponentPreviewBox>

      {/* 4. Iconify Multi-Set Gallery */}
      <ComponentPreviewBox
        title="图标体系（Lucide 主力 + @iconify/react 扩展）"
        description="桌面常规图标统一 18px、1.7 描边；Iconify 用于按需引入 Tabler / Solar / MDI 等风格化图标。"
        usage={[
          '常规界面操作图标优先使用 Lucide（18px，strokeWidth 1.7），保持线条与圆角端点一致。',
          '需要双色或特定领域符号时，通过 IconifyIcon 按需加载，避免整包打包冗余 SVG。',
        ]}
        params={[
          { param: '--ds-icon-stroke', value: '1.7', note: '标准线性图标描边粗细' },
          { param: 'iconBoxSize', value: '36px / 32px', note: '卡片顶部 36px，紧凑列表行 32px' },
        ]}
        code={`import { IconifyIcon } from '@/design-system/primitives';

<IconifyIcon icon="lucide:layout-dashboard" width={18} height={18} />`}
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {ICONIFY_GALLERY_FIXTURES.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => dsFeedbackToast.info(`图标：${item.name}`)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-[var(--ds-radius-control)] border bg-[var(--ds-surface-card)] p-3 text-center transition-colors hover:bg-[var(--ds-surface-hover)] cursor-pointer"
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

      {/* 5. Component Inclusion / Exclusion Matrix */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="text-sm font-semibold">V1.0 组件资产清单（待选模板 / 不纳入）</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[var(--ds-radius-inner)] border p-4" style={{ borderColor: 'var(--ds-border-default)' }}>
            <span
              className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: 'var(--ds-accent-teal-soft)', color: 'var(--ds-accent-teal)' }}
            >
              待选模板（{COMPONENT_ADOPTION_MATRIX.templates.length} 项）
            </span>
            <ul className="mt-3 space-y-2 text-xs">
              {COMPONENT_ADOPTION_MATRIX.templates.map((it) => (
                <li key={it.name}>
                  <p className="font-semibold">{it.name}</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>{it.note}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--ds-radius-inner)] border p-4" style={{ borderColor: 'var(--ds-border-default)' }}>
            <span
              className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: 'var(--ds-accent-coral-soft)', color: 'var(--ds-accent-coral)' }}
            >
              不纳入通用库（{COMPONENT_ADOPTION_MATRIX.excluded.length} 项）
            </span>
            <ul className="mt-3 space-y-2 text-xs">
              {COMPONENT_ADOPTION_MATRIX.excluded.map((it) => (
                <li key={it.name}>
                  <p className="font-semibold">{it.name}</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>{it.reason}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
