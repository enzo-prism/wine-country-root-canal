import type { ReactNode } from "react"
import Link from "next/link"

import type { analyticsAttributes } from "@/lib/analytics"
import { cn } from "@/lib/utils"

export type RelatedLink = {
  href: string
  label: ReactNode
  analytics?: ReturnType<typeof analyticsAttributes>
}

/**
 * Wrapping row of related-page links. Spacing separates the links (no dots, which end up stranded at
 * line ends on phones), and each link keeps a 44px touch target.
 */
export function RelatedLinks({ links, className }: { links: RelatedLink[]; className?: string }) {
  return (
    <ul data-related-links className={cn("flex flex-wrap gap-x-8 text-base", className)}>
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="inline-flex min-h-11 items-center text-brand-merlot underline underline-offset-4 hover:text-brand-rose-beige"
            {...link.analytics}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
