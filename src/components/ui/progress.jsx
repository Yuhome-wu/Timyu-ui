"use client"

import * as React from "react"
import { cn } from "cn"
import { Progress as ProgressPrimitive } from "radix-ui"

/**
 * 进度条（Radix 封装）。
 *
 * `value` 与 `max` 会透传给 Radix Root，保证 `role="progressbar"` 上出现
 * `aria-valuenow` / `data-state`；省略 `value` 时保留空进度（indeterminate）。
 *
 * @param {Object} props
 * @param {number | null} [props.value] 当前进度；null/省略表示未确定
 * @param {number} [props.max=100] 进度最大值
 */
function Progress({
  className,
  value = null,
  max = 100,
  style,
  ...props
}) {
  const percent =
    typeof value === "number" && max > 0
      ? Math.min(100, Math.max(0, (value / max) * 100))
      : 0

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(
        "relative h-[var(--ds-space-2)] w-full overflow-hidden rounded-[var(--ds-radius-pill)]",
        className
      )}
      style={{ backgroundColor: "var(--ds-surface-pill)", ...style }}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 transition-[transform]"
        style={{
          backgroundColor: "var(--ds-text-primary)",
          transform: `translateX(-${100 - percent}%)`,
        }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
