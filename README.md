# Wine Country Root Canal website

## Overview

Production Next.js website for Wine Country Root Canal (Santa Rosa, CA), focused on endodontic services, patient conversion, SEO, and local practice credibility.

This repository is currently used as the source of truth for the public site and is typically synced with v0-generated iterations.

## Deployment

### Production

https://www.winecountryrootcanal.com

- Production Vercel Project: https://vercel.com/enzo-design-prisms-projects/v0-wine-country-website-dz
- v0 Source: https://v0.dev/chat/projects/K4jYwtmcTC7
- Local Vercel link file: `.vercel/project.json` (gitignored; recreate with `vercel link --scope enzo-design-prisms-projects --project v0-wine-country-website-dz`)

## Core Technologies

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS + Shadcn UI (Radix primitives)
- React 19
- Vercel deployment

## Local Development

- Runtime: Node.js 22
- Package manager: pnpm 10.34.5
- Install dependencies: `pnpm install`
- Start dev server: `pnpm dev`
- Webpack fallback dev server: `pnpm dev:webpack`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Type check: `pnpm exec tsc --noEmit`
- Production server: `pnpm start`
- SEO check: `pnpm verify:seo`
- Install the browser once: `pnpm install:a11y-browser`
- Accessibility tests: `pnpm test:a11y`
- Critical E2E tests: `pnpm test:e2e`
- Complete browser suite: `pnpm test:browser`

## Architecture Snapshot

- `app/` contains App Router routes and metadata
  - `app/page.tsx`: homepage
  - `app/about/page.tsx`: about page and patient credibility content
  - `app/testimonials/page.tsx`: full patient testimonial page (all imported Google reviews)
  - `app/contact/page.tsx`: contact/location information
  - `app/accessibility/page.tsx`: accessibility statement, known limitations, and accommodation contacts
- `app/HomePageClient.tsx`: homepage client sections
- `app/cbct-scanner-santa-rosa/page.tsx`: primary local SEO landing page for CBCT and 3D imaging intent
- `components/service-page/`: shared procedure-page template (hero CTAs, why-endodontist block, imported Google review cards, mobile Call/Request bar)
- `components/` contains reusable UI and shared sections
- `lib/analytics.ts`: shared Vercel custom event taxonomy + attribute helper
- `lib/ga4.ts`: production-only GA4 helpers; separate `click_to_call` and `appointment_request_submit` events plus legacy `generate_lead`
- `lib/ga4-typeform-lead-script.ts`: Typeform `qYX51Bgz` popup hook with deduped successful submissions and separate phone-click intent
- `components/vercel-analytics.tsx`: Vercel Analytics client wrapper and privacy-safe `beforeSend` handling
- `components/vercel-custom-event-tracker.tsx`: global custom event dispatcher for instrumented links/buttons
- `components/reviews/` contains testimonial content and rendering logic:
  - `google-review-data.ts`
  - `google-review-highlights.tsx`
- `components/navbar.tsx`: top nav with new `About`-first ordering and `Testimonials` entry
- `components/footer.tsx`: footer with `Patient Testimonials` link
- `next.config.mjs`: image remote pattern config (`res.cloudinary.com`) + legacy redirects
- `tests/accessibility/`: axe, keyboard, focus, reflow, reduced-motion, and navigation regression tests
- `tests/e2e/`: public-route, conversion-link, contact-alternative, redirect, browser-error, and layout (alignment, wrapping, 200% text) tests
- `tests/fixtures.ts`: blocks GA4 and Vercel Analytics network traffic during automated QA, including public-domain tests
- `playwright.config.ts`: production-build browser-test configuration
- `eslint.config.mjs`: Next.js and JSX accessibility lint rules
- `.github/workflows/accessibility.yml`: pull-request and `main` browser-quality workflow

## Accessibility

WCAG 2.2 Level AA is the technical goal for the website. Automation is a regression guard, not proof of complete WCAG or ADA conformance.

The browser suite builds and starts the production application locally unless `A11Y_BASE_URL` is provided:

```bash
# One-time local browser setup
pnpm install:a11y-browser

# Static and browser checks
pnpm lint
pnpm exec tsc --noEmit
pnpm test:browser

# Run the same browser checks against a preview or production URL
A11Y_BASE_URL=https://example.vercel.app pnpm test:browser
```

Coverage includes all 26 shipped routes, automated WCAG A/AA scans, real skip-link activation and focus visibility, 320px reflow, reduced motion, desktop/mobile navigation, vendor-link contracts, contact alternatives, and all legacy redirects.

Ongoing rules:

- Add every new shipped route to both browser route lists under `tests/`.
- Add indexable routes to `lib/site-pages.ts` (drives the sitemap, `/llms.txt` and page JSON-LD), give them a real date in `lib/content-updates.ts`, and render `<PageSchema path="…" />` on the page.
- Keep `app/accessibility/page.tsx` review date, known limitations, and accommodation contacts current.
- Preserve phone/email alternatives when a task depends on Typeform, Jotform, Henry Schein, Vimeo, maps, or another third party.
- Human keyboard, screen-reader, zoom, caption/transcript, and vendor-flow reviews remain required for material changes.

See `ops/accessibility-runbook.md` for the release checklist and known external limitations.

## Major Content Features

### CBCT / 3D Imaging SEO Expansion

The site now includes a dedicated CBCT landing page intended to rank for local imaging-intent searches while keeping `/technology` positioned as a broader support page:

- `/cbct-scanner-santa-rosa`: primary local SEO landing page for CBCT, cone beam CT, and 3D dental imaging queries
- `/technology`: general endodontic technology overview with supporting links into the dedicated CBCT page
- `/dentists`: referral-facing content that now supports CBCT-informed case planning and referral trust

The CBCT page is also supported internally from:

- homepage
- contact page
- dentists page
- root canal therapy
- retreatment
- apicoectomy
- dental emergencies

Clinical wording for the CBCT content is intentionally conservative and should continue following:

```text
ops/clinical-content-playbook.md
```

### Patient Resources / Education Hub

A top-of-funnel education cluster under `/resources` captures informational search demand and feeds AI answer engines. Pages follow `ops/clinical-content-playbook.md` (qualified language, visible caveats, AAE sources) and carry FAQ and breadcrumb structured data where appropriate. `MedicalReviewByline` is reserved for actually reviewed content; updated cost and retreatment content uses editorial attribution until a clinician reviews the new version. FAQ content helps patients; FAQ markup is not a Google rich-result growth promise.

- `/resources`: hub linking every guide (also linked from navbar "For Patients" and the footer)
- `/resources/what-is-an-endodontist`
- `/resources/root-canal-cost`: itemized estimate questions for the Santa Rosa office, including consultation, imaging, insurance, payment and the separate restoration
- `/resources/root-canal-vs-extraction`: root canal vs. extraction vs. implant
- `/resources/root-canal-safety`: patient-facing safety guide, common myths, and the AAE's 2026 safety resources
- `/resources/cracked-tooth`: cracked tooth & cracked tooth syndrome
- `/resources/after-your-root-canal`: recovery guide with a printable, single-page checklist and office phone number
- `/resources/dental-injuries`: knocked-out teeth & dental trauma (emergency-flavored)

### Favicon and link previews

The browser mark is an ivory molar with a hillside cutout on merlot. The PNG icon set, Apple touch icon, multi-size ICO and legacy SVG all use the same generated mark. Social crawlers receive a static 1200 × 630 JPEG with the page’s name and illustration. Practice and visitor pages use the Sonoma oak. Treatment and education pages use the engraved molar.

Page titles and groups come from `lib/site-pages.ts`. After adding a page or changing its share title, install the pinned Chromium with `pnpm install:a11y-browser`, run `node --experimental-strip-types scripts/render-share-images.mjs` with Node 22, and commit the resulting JPEGs. Replace already-published art under a new versioned directory so link-preview caches see a new URL. The export uses the same local Playfair Display and Source Sans fonts as the site.

### Shared SEO helpers and local signals

- The homepage and root canal therapy Quick Answers link to `/your-visit#referrals`. Patients can call to confirm requirements, and referring dentists can use `/dentists#referral-form`.
- `lib/seo.ts` → `buildMetadata({ title, description, path, ogTitle?, ogDescription?, image?, noindex? })`: single source of truth for canonical + complete OpenGraph (always includes an image) + Twitter. All page metadata routes through it to avoid Next.js's shallow-merge dropping `og:image`/per-page `og:url`. Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to emit the GSC verification tag.
- `components/reviewed-by.tsx` (`MedicalReviewByline`): E-E-A-T byline on clinical pages.
- `components/breadcrumbs.tsx` (`Breadcrumbs`): visible trail + `BreadcrumbList` JSON-LD; used on nested procedure and resources pages.
- `components/areas-we-serve.tsx` (`AreasWeServe`): one honest "areas we serve" section naming real Sonoma County communities (home + contact). Not doorway pages — see `ops/local-seo-checklist.md`. The site-wide `WebSite` + `Dentist`/`LocalBusiness` JSON-LD comes from `buildSiteGraph()` in `lib/schema.ts` and carries `geo`, `areaServed`, `availableService`, `employee`, `medicalSpecialty`, and `priceRange`.
- `components/page-schema.tsx` (`PageSchema`): the one WebPage-family node per indexable page (`MedicalWebPage`, `CollectionPage`, `AboutPage`, …) from `lib/schema.ts`, linked by `@id` to the website, the practice, Dr. Anderson and each procedure/condition. `reviewedBy` appears only for `lib/medical-review.ts` entries.
- `app/llms.txt/route.ts`: generated llms.txt (practice facts + every page in `lib/site-pages.ts`). Do not recreate `public/llms.txt`.

### Testimonials / Reviews

The site now includes a dedicated testimonials page and review highlights across key pages:

- Home page hero-adjacent review section (compact)
- About page testimonial section (compact)
- `/testimonials` full list showing all imported Google reviews

Review data is centralized in:

```text
components/reviews/google-review-data.ts
```

Current synced state (public listing verified 2026-12-24):

- `googleReviewSummary.rating`: `4.9`
- `googleReviewSummary.totalReviews`: `210` (live Google Business listing count)
- `googleReviewSummary.importedReviewRows`: `163`
- `googleReviews` dataset rows: `163`
- Current verified imported distribution: `160` five-star rows and `3` one-star rows

`totalReviews` is Google's public listing total and is what on-site badges use. The imported
card dataset stays at 163 until new testimonials are approved. Those imported-row numbers
are lower than the earlier "172-review corpus" because `6e6846d` removed 6 misattributed
reviews (other doctors / LA metro) and renumbered IDs. `pnpm analyze:reviews` is the
authority for imported-row integrity — if it and this section disagree, the script is
right and this section is stale.

Review analysis command:

```bash
pnpm analyze:reviews
```

Deep-dive analysis note:

```text
ops/google-reviews-deep-analysis-2026-03-03.md
```

If a new review is collected:

1. Add/adjust an entry in `googleReviews`
2. Keep name, rating, source, and quote fields populated consistently
3. Update `googleReviewSummary` when overall aggregate metrics change
4. Re-run `pnpm analyze:reviews` and confirm no integrity regressions

### Navigation and Footer

- Desktop top nav order starts with `About` and includes `Testimonials`
- Mobile menu includes `Patient Reviews` link to `/testimonials`
- Footer includes `Patient Testimonials` under "Our Practice"

## Seasonal layer (Christmas 2026)

A small, optional layer of December delight on top of the normal design, never a re-theme:
a dusk vineyard band under the hero whose light strings switch on row by row before a star
lights on the Sonoma oak, a grapevine wreath on Dr. Anderson's portrait, a string of lights
under the header and over the footer, a starry night with one shooting star on the practice
statement band, firelight behind the office-hours card, and a short footer greeting.
On desktop the hero portrait sits in a lit dusk vineyard (rows of warm lights receding to
the hills, a winery and the Sonoma oak) that follows the visitor's clock.

- **When:** 2026-11-27 through 2026-12-31 on Santa Rosa time (`America/Los_Angeles`).
  Pages are static, so the decision is made in the browser by an inline `<head>` script
  (`buildSeasonScript` in `lib/seasonal.ts`) that sets `<html data-wc-season="christmas">`
  before first paint. Any error leaves it off. No redeploy is needed on either date.
- **Preview / opt out:** `?season=christmas` previews it on any date for the rest of the tab
  session, `?season=off` turns it off in this browser, `?season=auto` resets both.
- **Phase and time of day:** the same script sets `data-wc-phase` (`advent` Nov 27 to Dec 23,
  `eve` Dec 24 to 25, `newyear` Dec 26 to 31) and `data-wc-daypart` (`day`, `dusk` from 30
  minutes before to 30 minutes after the Santa Rosa sunset in the weekly `sunsets` table,
  `night`), and re-checks the daypart every 10 minutes. Eve plays a one-off moment (rows
  light one by one, a light chase, the star); New Year swaps the greetings and adds gold
  bursts. Preview with `&phase=eve|newyear` and `&daypart=day|dusk|night` (ignored when the
  season is off, not remembered).
- **Pause:** loops (twinkle, layered snow) run only while motion is allowed and carry a
  snowflake "Pause holiday animations" button in the hero (`SeasonPause`). The choice is
  saved in `localStorage` (`wc-season-paused`) and sets `data-wc-paused`. The button is
  hidden, and nothing loops, under reduced motion or Save-Data.
- **Files:** `lib/seasonal.ts` (dates, phases, sunsets, script), `components/seasonal/*`
  (`VineyardLights`, `DuskVineyard`, `SeasonPause`, `SeasonTap`, `SeasonPlay`), the "Seasonal layer" block at the end of `app/globals.css`, art and favicon
  in `public/seasonal/christmas-2026/`. Markup lives in the hero, practice statement, home
  contact, navbar, footer and not-found view, always `aria-hidden` and `.wc-season-only`.
- **Cost out of season:** all art is CSS-background SVG, so nothing downloads unless the
  attribute is set, and season-only markup is `display: none`.
- **Motion:** transform, opacity and clip-path only; the intro plays once per browser session
  and ends by about 4.6s; below-the-fold moments play once when scrolled into view. Tapping
  a wreath or the vineyard replays a short shimmer or light wave (decorative, `aria-hidden`,
  never over a control). Reduced motion or Save-Data keep the lit decorations and drop all
  motion.
- **Tests:** `lib/seasonal.test.ts` (date, phase and dusk-window boundaries, preview,
  opt-out, storage blocked, intro, pause restore, favicon, every CSS art URL exists) and
  `tests/e2e/seasonal.spec.ts`.
- **Retire or roll forward:** set `activeSeason` to `null` in `lib/seasonal.ts` to ship no
  script, or point it at a new theme with new dates and a new `public/seasonal/<id>/` folder.
  Delete the components, CSS block and art when the layer is no longer wanted.

## SEO and Trust Signals

- The about and testimonial sections are intended to support trust, conversion, and local relevance
- Local SEO checks are documented in:
  - `ops/local-seo-checklist.md`
- Vercel custom analytics implementation and governance are documented in:
  - `ops/vercel-analytics-custom-events.md`
- Clinical/research content governance is documented in:
  - `ops/clinical-content-playbook.md`
- Review markup is intentionally minimal and follows current local SEO policy in the checklist
- Use canonical URLs and redirect audits after route/content changes

## Analytics

The site uses Vercel Analytics for lightweight event tracking and CTA comparison, plus the existing GA4 property `G-VH6BCFFY75` for `generate_lead` conversions.

Current Vercel custom event taxonomy:

- `book_appointment_click`
- `referral_form_click`
- `phone_click`
- `email_click`
- `cbct_content_click`
- `google_review_click`
- `root_canal_safety_click`

Events are intentionally low-cardinality and use a flat `location` property for placement context.

Examples:

- `homepage_hero`
- `navbar_desktop`
- `technology_primary_cta`
- `footer_phone`

GA4 `form_start` fires when the appointment Typeform (`qYX51Bgz`) opens. Successful submits emit `appointment_request_submit`; phone links emit `click_to_call`. Both also emit legacy `generate_lead` for existing dashboard continuity. Do not sum the dedicated events with the legacy event. A phone click is not a connected call and a submitted request is not a confirmed appointment. GA4 Admin key-event configuration was not changed. Only allowlisted params are sent. No patient names, emails, phones, notes, or Typeform response IDs. Page load, including `/thank-you`, does not invent a conversion.

Implementation details and guardrails live in:

```text
ops/vercel-analytics-custom-events.md
ops/ga4-lead-events.md
```

Important implementation note:

- This repo currently uses `@vercel/analytics/react` inside a client wrapper component rather than the Next-specific wrapper because the current package/App Router combination did not behave cleanly with a custom `beforeSend` hook.

## November 2026 SEO / AEO release

See `ops/seo-aeo-release-2026-11-20.md` for the entity-graph/llms.txt follow-up and `ops/seo-aeo-release-2026-11-06.md` for route changes, source provenance, validation, reporting rules, and remaining practice-owned inputs. `lib/content-updates.ts` records real substantive edit dates for the sitemap; builds must not refresh every `lastModified`. The two doctor videos expose their existing automatic English captions in readable HTML and downloadable VTT files. These captions are explicitly unverified and still need human review.

## Clinical Content Updates

### Root Canal & Overall Health Section (March 2026)

- Canonical page updated:
  - `/endodontic-procedures/root-canal-therapy`
- Content intent:
  - Conservative clinical wording focused on "associated with" language.
  - Washington Post link presented as the primary reader-facing headline.
  - AAE + journal links provided as authoritative supporting sources.
- Source set for this update:
  - Journal of Translational Medicine study (published in 2025): `https://doi.org/10.1186/s12967-025-07110-0`
  - Washington Post article (published November 20, 2025): `https://www.washingtonpost.com/wellness/2025/11/20/root-canal-heart-disease-diabetes/`
  - AAE newsroom article: `https://newsroom.aae.org/press-releases/new-study-suggests-root-canal-treatment-linked-to-lower-risk-of-heart-disease-diabetes/`
  - AAE patient resource: `https://www.aae.org/patients/root-canal-treatment/saving-natural-tooth/`
  - AAE 2026 Root Canal Safety Fact Sheet: `https://www.aae.org/specialty/wp-content/uploads/sites/2/2023/10/RootCanalSafety_FactSheet_2026_final.pdf`

## Deployment Notes

When publishing content or route updates:

1. Update source in this repo
2. Run `pnpm install --frozen-lockfile`
3. Run `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm analyze:reviews`, and `pnpm build`
4. Run `pnpm verify:seo` against the production build
5. Run `pnpm test:browser`
6. Review the diff and update project/operational documentation
7. Push or merge the verified commit to `main`
8. Wait for the GitHub workflow and both Vercel deployments
9. Test the public custom domain after deployment

## Known Constraints and Gotchas

These are live traps that have already caused shipped bugs. Read before editing.

- **Production builds no longer suppress TypeScript failures.** Lint remains an explicit
  release gate. Before pushing to `main`, run `pnpm lint`, `pnpm exec tsc --noEmit`,
  `pnpm build`, `pnpm verify:seo`, and `pnpm test:browser`.
- **Only four brand color tokens exist**, defined in `tailwind.config.ts`: `brand-cream`,
  `brand-merlot`, `brand-rose-beige`, `brand-dark-text`. Anything else (`brand-sage`, etc.)
  silently compiles to nothing and renders an unstyled element. Add the token to the config
  before using a new `brand-*` class.
- **Do not wrap `<Navbar />` in a positioned container.** The header is `position: sticky`,
  so a wrapper only as tall as the header itself gives it zero room to travel and the nav
  scrolls away. Render it as a direct child of the page's full-height flex column.
- **Internal links must use `next/link`.** Raw `<a href="/...">` triggers a full page reload
  and drops client-side routing.
- The browser favicon is in `public/icons`. The practice schema in `lib/schema.ts`
  uses the office photograph. Reserve its `logo` field for the practice’s approved logo.
- **`app/privacy/page.tsx` still contains placeholder legal language**, while the site loads
  GA4 and Vercel Analytics (Hotjar session recording was removed because it captured
  clinical/contact pages and Hotjar does not sign BAAs). It is not approved legal copy. The practice and
  qualified counsel must review and replace it; do not describe it as finalized.

## SEO Verification

- **Structured data**: Keep entity facts and visible answers aligned. Validate supported types when changed; FAQ rich results were deprecated in May 2026, so FAQ markup is not a rich-result target.
- **Redirects and canonical consistency (local)**: run `pnpm verify:seo`.
- **Image checks**: confirm externally hosted images use allowed domains in `next.config.mjs`.
