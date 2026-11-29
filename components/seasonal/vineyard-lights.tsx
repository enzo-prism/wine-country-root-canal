/**
 * December's signature moment: a Sonoma vineyard at dusk, engraved in the
 * brand's merlot and rose like the share-card art, whose rows of lights switch
 * on one by one before the star on the old oak. Every layer is a CSS
 * background (public/seasonal/christmas-2026/), so nothing downloads out of
 * season and this markup is a dozen empty spans. Each layer covers the same
 * box anchored bottom-right, so the separate files line up exactly.
 * Styles: app/globals.css, "Seasonal layer".
 */
const layers = [
  "land",
  "barn",
  "smoke",
  "row-0",
  "row-1",
  "row-2",
  "row-3",
  "row-4",
  "tree",
  "star",
  "glints",
] as const

export function VineyardLights({ className = "" }: { readonly className?: string }) {
  return (
    <div aria-hidden="true" className={`wc-season-only wc-vineyard pointer-events-none ${className}`}>
      {layers.map((layer) => (
        <span key={layer} className={`wc-vl wc-vl-${layer}`} />
      ))}
      {/* Light snow over the band, three depths (at most a dozen flakes on a phone). */}
      <span className="wc-vl-snow">
        <span className="wc-sway wc-sway-far">
          <span className="wc-snow wc-snow-far" />
        </span>
        <span className="wc-sway wc-sway-mid">
          <span className="wc-snow wc-snow-mid" />
        </span>
      </span>
    </div>
  )
}
