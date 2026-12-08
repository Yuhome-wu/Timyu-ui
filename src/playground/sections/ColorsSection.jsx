import { AlertTriangle, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import {
  COLOR_TOKENS,
  DASHBOARD_COLOR_MIRROR_MAP,
  TOKEN_COLLISION_REGISTRY,
} from '../../design-system/tokens/index.js';
import { dsFeedbackToast } from '../../design-system/patterns/CursorFeedbackToast.jsx';

const GROUPS = [
  {
    title: '表面与背景（Surface）',
    tag: '已有事实',
    items: [
      { name: '--ds-surface-page', value: COLOR_TOKENS.surface.page, role: '页面画布底色' },
      { name: '--ds-surface-card', value: COLOR_TOKENS.surface.card, role: '卡片与顶部工具栏' },
      { name: '--ds-surface-soft', value: COLOR_TOKENS.surface.soft, role: '内嵌报表行 / 次级画布' },
      { name: '--ds-surface-pill', value: COLOR_TOKENS.surface.pill, role: '徽章、头像底、进度轨道' },
      { name: '--ds-surface-hover', value: COLOR_TOKENS.surface.hover, role: '按钮与工具栏悬停底' },
      { name: '--ds-surface-report-hover', value: COLOR_TOKENS.surface.reportHover, role: '内嵌报表行悬停底' },
    ],
  },
  {
    title: '文字与边框（Text & Border）',
    tag: '已有事实',
    items: [
      { name: '--ds-text-primary', value: COLOR_TOKENS.text.primary, role: '主文字、主按钮、选中态' },
      { name: '--ds-text-muted', value: COLOR_TOKENS.text.muted, role: '副标题、坐标轴、页脚' },
      { name: '--ds-text-subtle', value: COLOR_TOKENS.text.subtle, role: '灰底图标、菜单标记' },
      { name: '--ds-border-default', value: COLOR_TOKENS.border.default, role: '1px 卡片边框与网格线' },
      { name: '--ds-border-hover', value: COLOR_TOKENS.border.hover, role: '悬停边框强化' },
      { name: '--ds-border-checkbox', value: COLOR_TOKENS.border.checkbox, role: '未选复选框轮廓' },
    ],
  },
  {
    title: '语义强调与图表色板（Accent & Chart）',
    tag: '已有事实',
    items: [
      { name: '--ds-accent-coral', value: COLOR_TOKENS.accent.coral, role: '珊瑚橙主色（软底 #fff1ed）' },
      { name: '--ds-accent-teal', value: COLOR_TOKENS.accent.teal, role: '青绿主色（软底 #e8f7f5）' },
      { name: '--ds-accent-blue', value: COLOR_TOKENS.accent.blue, role: '深青蓝（软底 #edf2f7）' },
      { name: '--ds-accent-gold', value: COLOR_TOKENS.accent.gold, role: '琥珀金（软底 #fef7e6）' },
      { name: '--ds-accent-orange', value: COLOR_TOKENS.accent.orange, role: '暖橙警示 / 故障进度' },
      { name: '--ds-accent-green', value: COLOR_TOKENS.accent.green, role: '正向增长高亮' },
      { name: '--ds-chart-area', value: COLOR_TOKENS.chart.area, role: '面积图折线与垂直渐变' },
      { name: '--ds-chart-bar-up', value: COLOR_TOKENS.chart.barUp, role: '双向柱正向色' },
      { name: '--ds-chart-bar-down', value: COLOR_TOKENS.chart.barDown, role: '双向柱负向色' },
      { name: '--ds-chart-ring-blue', value: COLOR_TOKENS.chart.ringBlue, role: '进度环中段色' },
    ],
  },
  {
    title: '状态反馈色（Status Feedback）',
    tag: '已有事实 + 语义归类',
    items: [
      { name: '--ds-status-success', value: COLOR_TOKENS.status.success, role: '成功图标（背景 #ecfdf5 / 边框 #a7f3d0）' },
      { name: '--ds-status-warning', value: COLOR_TOKENS.status.warning, role: '警示图标（背景 #fffbeb / 边框 #fde68a）' },
      { name: '--ds-status-danger', value: COLOR_TOKENS.status.danger, role: '红点通知与危险操作' },
      { name: '--ds-status-info', value: COLOR_TOKENS.status.info, role: '中性信息提示主色' },
    ],
  },
];

export default function ColorsSection() {
  const [copiedKey, setCopiedKey] = useState('');

  const copyToken = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(text);
      dsFeedbackToast.success(`已复制 ${text}`);
      window.setTimeout(() => setCopiedKey(''), 1200);
    } catch {
      dsFeedbackToast.info(`令牌值：${text}`);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="rounded-[var(--ds-radius-card)] border p-6"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h1 className="text-xl font-bold">02. 色彩系统（Light Canonical V1.0）</h1>
        <p className="mt-1.5 text-xs leading-[1.6]" style={{ color: 'var(--ds-text-muted)' }}>
          所有色板均直接读取自单一数据源{' '}
          <code style={{ fontFamily: 'var(--ds-font-mono)' }}>src/design-system/tokens/colors.js</code>
          ，共镜像 {DASHBOARD_COLOR_MIRROR_MAP.length} 项 Dashboard 浅色变量。点击任意色卡即可复制 CSS 变量名或 Hex 色值。
        </p>

        <div
          className="mt-4 flex items-start gap-2.5 rounded-[var(--ds-radius-inner)] border p-3 text-xs"
          style={{
            backgroundColor: 'var(--ds-accent-gold-soft)',
            borderColor: 'var(--ds-status-warning-border)',
            color: 'var(--ds-status-warning-text)',
          }}
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <span className="font-semibold">决策 2（方案 2）边界说明：</span>
            V1.0 正式色彩规范仅包含 Light 模式。参考案例中已经实现的{' '}
            <code style={{ fontFamily: 'var(--ds-font-mono)' }}>.dark .dashboard-root</code>{' '}
            保留原样不删改，明确标记为「V1.0 实验扩展」，待 V2 统一制定多主题对比度规范。
          </div>
        </div>
      </div>

      {GROUPS.map((group) => (
        <section
          key={group.title}
          className="rounded-[var(--ds-radius-card)] border p-5"
          style={{
            backgroundColor: 'var(--ds-surface-card)',
            borderColor: 'var(--ds-border-default)',
          }}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{group.title}</h2>
            <span
              className="rounded-full px-2 py-0.5 text-[11px]"
              style={{
                backgroundColor: 'var(--ds-surface-pill)',
                color: 'var(--ds-text-muted)',
              }}
            >
              {group.tag}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((swatch) => (
              <div
                key={swatch.name}
                className="flex items-center gap-3 rounded-[var(--ds-radius-inner)] border p-3 transition-colors hover:border-[var(--ds-border-hover)]"
                style={{ borderColor: 'var(--ds-border-default)' }}
              >
                <button
                  type="button"
                  onClick={() => copyToken(swatch.value)}
                  title={`点击复制 ${swatch.value}`}
                  className="size-11 shrink-0 rounded-[var(--ds-radius-control)] border cursor-pointer"
                  style={{
                    backgroundColor: swatch.value,
                    borderColor: 'rgba(24, 24, 27, 0.1)',
                  }}
                />
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => copyToken(`var(${swatch.name})`)}
                    className="flex items-center gap-1 text-left text-xs font-semibold hover:underline cursor-pointer"
                    style={{
                      fontFamily: 'var(--ds-font-mono)',
                      color: 'var(--ds-text-primary)',
                    }}
                  >
                    <span className="truncate">{swatch.name}</span>
                    {copiedKey === `var(${swatch.name})` ? (
                      <Check className="size-3 shrink-0" />
                    ) : (
                      <Copy className="size-3 shrink-0 opacity-50" />
                    )}
                  </button>
                  <p
                    className="mt-0.5 text-[11px]"
                    style={{
                      fontFamily: 'var(--ds-font-mono)',
                      color: 'var(--ds-accent-blue)',
                    }}
                  >
                    {swatch.value}
                  </p>
                  <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                    {swatch.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Collision Registry */}
      <section
        className="rounded-[var(--ds-radius-card)] border p-5"
        style={{
          backgroundColor: 'var(--ds-surface-card)',
          borderColor: 'var(--ds-border-default)',
        }}
      >
        <h2 className="text-sm font-semibold">同名变量冲突台账与 --ds-* 隔离映射</h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
          记录 dashboard.css 与 ui-system.css 中已核实的 7 项同名冲突；新组件统一消费 --ds-* 前缀，彻底杜绝语义串扰。
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className="border-b"
                style={{
                  borderColor: 'var(--ds-border-default)',
                  color: 'var(--ds-text-muted)',
                }}
              >
                <th className="py-2 pr-3 font-medium">冲突变量</th>
                <th className="py-2 pr-3 font-medium">Dashboard 含义</th>
                <th className="py-2 pr-3 font-medium">Shadcn (:root) 含义</th>
                <th className="py-2 font-medium">V1.0 推荐替代 Token</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--ds-border-default)' }}>
              {TOKEN_COLLISION_REGISTRY.map((item) => (
                <tr key={item.cssVar}>
                  <td className="py-2 pr-3 font-semibold" style={{ fontFamily: 'var(--ds-font-mono)' }}>
                    {item.cssVar}
                  </td>
                  <td className="py-2 pr-3" style={{ color: 'var(--ds-text-subtle)' }}>
                    {item.dashboardMeaning}
                  </td>
                  <td className="py-2 pr-3" style={{ color: 'var(--ds-text-muted)' }}>
                    {item.shadcnMeaning}
                  </td>
                  <td
                    className="py-2 font-semibold"
                    style={{
                      fontFamily: 'var(--ds-font-mono)',
                      color: 'var(--ds-accent-teal)',
                    }}
                  >
                    {item.dsReplacement}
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
