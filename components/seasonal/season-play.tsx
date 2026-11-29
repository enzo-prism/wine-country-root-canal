"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { seasonalMotionOn } from "@/lib/seasonal"

/**
 * Marks its box with `data-play` the first time it is mostly on screen, so a
 * one-off seasonal CSS animation runs where visitors can see it. Never plays
 * out of season, for reduced motion, or for Save-Data visitors (the head
 * script only sets data-wc-motion="on" when motion is allowed).
 */
export function SeasonPlay({
  children,
  className = "",
  threshold = 0.5,
}: {
  readonly children?: ReactNode
  readonly className?: string
  readonly threshold?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [play, setPlay] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || !seasonalMotionOn() || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        setPlay(true)
      },
      { threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold])

  return (
    <div ref={ref} aria-hidden="true" className={className} data-play={play ? "true" : undefined}>
      {children}
    </div>
  )
}
