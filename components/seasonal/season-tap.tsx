"use client"

import type { PointerEvent, ReactNode } from "react"

/** Restarts a one-off CSS animation keyed off `attribute` (remove, reflow, set). */
export function replay(node: HTMLElement, attribute: string) {
  node.removeAttribute(attribute)
  void node.offsetWidth
  node.setAttribute(attribute, "")
}

/**
 * A decorative piece that reacts to a tap or click (the wreath swings and its
 * lights chase). Never focusable and `aria-hidden`; the reaction is CSS keyed
 * off data-tap and only runs when seasonal motion is on.
 */
export function SeasonTap({ className = "", children }: { readonly className?: string; readonly children?: ReactNode }) {
  const onPointerDown = (event: PointerEvent<HTMLSpanElement>) => replay(event.currentTarget, "data-tap")
  return (
    <span aria-hidden="true" className={className} onPointerDown={onPointerDown}>
      {children}
    </span>
  )
}
