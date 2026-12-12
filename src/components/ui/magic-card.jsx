"use client";
import React, { useCallback, useEffect, useRef } from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

import { cn } from "@/lib/utils"

function isOrbMode(props) {
  return props.mode === "orb"
}

// 内部染色层固定低透明度：只在卡片内部做柔光提示，不参与边框
const INNER_TINT_OPACITY = 0.18

/**
 * 指针聚光卡片：外层边框恒为中性色，聚光与染色只画在边线以内并裁剪到圆角。
 *
 * @param {Object} props
 * @param {import('react').ReactNode} props.children
 * @param {string} [props.className]
 * @param {number} [props.gradientSize=200] 内部聚光半径（px）
 * @param {string} [props.gradientColor] 内部聚光主色
 * @param {number} [props.gradientOpacity=0.8] 内部聚光不透明度
 * @param {string} [props.gradientFrom] 内部染色起始色
 * @param {string} [props.gradientTo] 内部染色结束色
 * @param {'gradient' | 'orb'} [props.mode='gradient'] 聚光形态
 * @returns {import('react').JSX.Element}
 */
export function MagicCard(props) {
  const {
    children,
    className,
    gradientSize = 200,
    gradientColor = "#262626",
    gradientOpacity = 0.8,
    gradientFrom = "#9E7AFF",
    gradientTo = "#FE8BBB",
    mode = "gradient",
  } = props

  const glowFrom = isOrbMode(props) ? (props.glowFrom ?? "#ee4f27") : "#ee4f27"
  const glowTo = isOrbMode(props) ? (props.glowTo ?? "#6b21ef") : "#6b21ef"
  const glowAngle = isOrbMode(props) ? (props.glowAngle ?? 90) : 90
  const glowSize = isOrbMode(props) ? (props.glowSize ?? 420) : 420
  const glowBlur = isOrbMode(props) ? (props.glowBlur ?? 60) : 60
  const glowOpacity = isOrbMode(props) ? (props.glowOpacity ?? 0.9) : 0.9

  const mouseX = useMotionValue(-gradientSize)
  const mouseY = useMotionValue(-gradientSize)

  const reduceMotion = useReducedMotion()
  const orbXSpring = useSpring(mouseX, { stiffness: 250, damping: 30, mass: 0.6 })
  const orbYSpring = useSpring(mouseY, { stiffness: 250, damping: 30, mass: 0.6 })
  const orbVisibleSpring = useSpring(0, { stiffness: 300, damping: 35 })
  const orbVisibleInstant = useMotionValue(0)

  const orbX = reduceMotion ? mouseX : orbXSpring
  const orbY = reduceMotion ? mouseY : orbYSpring
  const orbVisible = reduceMotion ? orbVisibleInstant : orbVisibleSpring

  const modeRef = useRef(mode)
  const glowOpacityRef = useRef(glowOpacity)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    glowOpacityRef.current = glowOpacity
  }, [glowOpacity])

  const reset = useCallback(
    (reason = "leave") => {
      if (modeRef.current !== "orb") return
      orbVisible.set(reason === "enter" ? glowOpacityRef.current : 0)
    },
    [orbVisible]
  )

  const handlePointerMove = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect()
      mouseX.set(e.clientX - rect.left)
      mouseY.set(e.clientY - rect.top)
    },
    [mouseX, mouseY]
  )

  const handlePointerEnter = useCallback(
    (e) => {
      reset("enter")
      handlePointerMove(e)
    },
    [reset, handlePointerMove]
  )

  useEffect(() => {
    const handleGlobalPointerOut = (e) => {
      if (!e.relatedTarget) reset("global")
    }
    const handleBlur = () => reset("global")
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") reset("global")
    }

    window.addEventListener("pointerout", handleGlobalPointerOut)
    window.addEventListener("blur", handleBlur)
    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      window.removeEventListener("pointerout", handleGlobalPointerOut)
      window.removeEventListener("blur", handleBlur)
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [reset])

  const spotlightBackground = useMotionTemplate`
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px,
      ${gradientColor},
      transparent 100%
    )
  `

  const tintBackground = useMotionTemplate`
    radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px,
      ${gradientFrom},
      ${gradientTo},
      transparent 100%
    )
  `

  return (
    <motion.div
      className={cn(
        "group relative isolate overflow-hidden rounded-[inherit] border",
        className
      )}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={() => reset("leave")}
      style={{
        borderColor: "var(--ds-border-default)",
        backgroundColor: "var(--ds-surface-card)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
      >
        {mode === "gradient" && (
          <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none">
            <motion.div
              suppressHydrationWarning
              className="absolute inset-0"
              style={{ background: spotlightBackground, opacity: gradientOpacity }}
            />
            <motion.div
              suppressHydrationWarning
              className="absolute inset-0"
              style={{ background: tintBackground, opacity: INNER_TINT_OPACITY }}
            />
          </div>
        )}

        {mode === "orb" && (
          <motion.div
            suppressHydrationWarning
            className="absolute mix-blend-multiply dark:mix-blend-screen"
            style={{
              width: glowSize,
              height: glowSize,
              x: orbX,
              y: orbY,
              translateX: "-50%",
              translateY: "-50%",
              borderRadius: 9999,
              filter: `blur(${glowBlur}px)`,
              opacity: orbVisible,
              background: `linear-gradient(${glowAngle}deg, ${glowFrom}, ${glowTo})`,
              willChange: "transform, opacity",
            }}
          />
        )}
      </div>
      <div className="relative z-40">{children}</div>
    </motion.div>
  )
}
