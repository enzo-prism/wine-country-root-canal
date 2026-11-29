"use client"

import { useEffect, useState } from "react"

import { SEASON_PAUSED_ATTRIBUTE, SEASON_PAUSED_KEY } from "@/lib/seasonal"

/**
 * "Pause holiday animations": stops the looping December ambience (snow,
 * twinkling lights) and remembers the choice in this browser. Shown only while
 * seasonal motion is on (CSS: hidden for reduced motion, Save-Data and out of
 * season), so it satisfies WCAG 2.2.2 for the loops without adding a control
 * when nothing moves. The head script restores the saved choice before paint.
 */
const CHANGE_EVENT = "wc-season-paused-change"

export function SeasonPause({ className = "" }: { readonly className?: string }) {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    // The hero renders one button per layout; keep them in step.
    const sync = () => setPaused(document.documentElement.hasAttribute(SEASON_PAUSED_ATTRIBUTE))
    window.addEventListener(CHANGE_EVENT, sync)
    return () => window.removeEventListener(CHANGE_EVENT, sync)
  }, [])

  useEffect(() => {
    let saved = false
    try {
      saved = window.localStorage.getItem(SEASON_PAUSED_KEY) === "1"
    } catch {
      // Blocked storage: fall back to whatever the page says.
    }
    const root = document.documentElement
    if (saved) root.setAttribute(SEASON_PAUSED_ATTRIBUTE, "1")
    setPaused(saved || root.hasAttribute(SEASON_PAUSED_ATTRIBUTE))
  }, [])

  const toggle = () => {
    const next = !paused
    setPaused(next)
    const root = document.documentElement
    if (next) root.setAttribute(SEASON_PAUSED_ATTRIBUTE, "1")
    else root.removeAttribute(SEASON_PAUSED_ATTRIBUTE)
    window.dispatchEvent(new Event(CHANGE_EVENT))
    try {
      if (next) window.localStorage.setItem(SEASON_PAUSED_KEY, "1")
      else window.localStorage.removeItem(SEASON_PAUSED_KEY)
    } catch {
      // Blocked storage: the choice lasts for this page only.
    }
  }

  return (
    <button
      type="button"
      aria-pressed={paused}
      aria-label="Pause holiday animations"
      title={paused ? "Holiday animations paused" : "Pause holiday animations"}
      onClick={toggle}
      className={`wc-season-only wc-pause ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="wc-pause-flake">
        <path d="M12 12L12 3.4M12 6.4l-1.67 1.99M12 6.4l1.67 1.99M12 12L19.45 7.7M16.85 9.2l-2.56 -0.45M16.85 9.2l-0.89 2.44M12 12L19.45 16.3M16.85 14.8l-0.89 -2.44M16.85 14.8l-2.56 0.45M12 12L12 20.6M12 17.6l1.67 -1.99M12 17.6l-1.67 -1.99M12 12L4.55 16.3M7.15 14.8l2.56 0.45M7.15 14.8l0.89 -2.44M12 12L4.55 7.7M7.15 9.2l0.89 2.44M7.15 9.2l2.56 -0.45" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="wc-pause-play">
        <path d="M9 7.5v9l7.5-4.5z" fill="currentColor" />
      </svg>
    </button>
  )
}
