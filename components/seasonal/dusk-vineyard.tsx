"use client"

import { useEffect, useRef, type PointerEvent } from "react"

import { replay } from "@/components/seasonal/season-tap"

/**
 * December, large screens: a Sonoma vineyard at dusk behind Dr. Anderson's
 * portrait. Rows of vines strung with warm lights recede toward a lit winery,
 * a farmhouse and the old oak, under a sky that follows Santa Rosa's clock
 * (html[data-wc-daypart]): soft by day, glowing at dusk and night.
 *
 * It sits inside the portrait's frame box and is sized from it (the SVGs share
 * one 1320 x 606 viewBox with the portrait at 280..720 x 40..590), so every
 * layer lines up at any width; a clip-path keeps it clear of the text column.
 * Every layer is a CSS background (public/seasonal/christmas-2026/dusk-*.svg),
 * so nothing downloads out of season. Styles: app/globals.css, "Dusk vineyard".
 *
 * Tapping a strip of rows sends a wave of light along them. The loops (snow,
 * twinkle) pause while the scene is off screen; the pause button and reduced
 * motion stop them entirely.
 */
const ROWS = [0, 1, 2, 3, 4, 5, 6] as const

export function DuskVineyard() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) node.removeAttribute("data-idle")
      else node.setAttribute("data-idle", "")
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const chase = (side: "l" | "r") => (event: PointerEvent<HTMLSpanElement>) => {
    const flash = ref.current?.querySelector<HTMLElement>(`.wc-dv-flash-${side}`)
    if (flash) replay(flash, "data-chase")
    event.currentTarget.blur?.()
  }

  return (
    <span ref={ref} aria-hidden="true" className="wc-season-only wc-dv">
      <span className="wc-dv-sky" />
      <span className="wc-dv-dusk" />
      <span className="wc-dv-night" />
      <span className="wc-dv-stars" />
      <span className="wc-dv-stars-b" />
      <span className="wc-dv-bursts" />
      <span className="wc-dv-land" />
      <span className="wc-dv-haze" />
      <span className="wc-dv-shade" />
      <span className="wc-dv-glow" />
      <span className="wc-dv-bloom" />
      {ROWS.map((row) => (
        <span key={row} className={`wc-dv-row wc-dv-row-${row}`} />
      ))}
      <span className="wc-dv-oak" />
      <span className="wc-dv-star" />
      <span className="wc-dv-flash wc-dv-flash-l" />
      <span className="wc-dv-flash wc-dv-flash-r" />
      <span className="wc-dv-shoot" />
      <span className="wc-sway wc-sway-far">
        <span className="wc-snow wc-snow-far" />
      </span>
      <span className="wc-sway wc-sway-mid">
        <span className="wc-snow wc-snow-mid" />
      </span>
      <span className="wc-sway wc-sway-near">
        <span className="wc-snow wc-snow-near" />
      </span>
      <span className="wc-dv-hit wc-dv-hit-l" onPointerDown={chase("l")} />
      <span className="wc-dv-hit wc-dv-hit-r" onPointerDown={chase("r")} />
    </span>
  )
}
