# CLAUDE.md

This file provides operating guidance for agents working in this repository.

## Development Commands

```bash
# Install dependencies (uses pnpm)
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linting
pnpm lint

# Type checking
pnpm exec tsc --noEmit

# SEO/redirect verification
pnpm verify:seo

# Install Chromium once
pnpm install:a11y-browser

# Accessibility-only browser checks
pnpm test:a11y

# Critical user-journey E2E checks
pnpm test:e2e

# Complete production-build browser suite
pnpm test:browser
```

## Project Architecture

This is a Next.js 15 application for Wine Country Root Canal, a dental practice website. Key architectural decisions:

### Tech Stack
- **Framework**: Next.js 15.5.28 with App Router
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS with custom brand colors + Shadcn/ui components
- **Forms**: react-hook-form with zod validation
- **Package Manager**: pnpm
- **Deployment target**: Vercel (`main` branch)

### Directory Structure
- `/app` - Next.js App Router pages and layouts
- `/components` - Reusable UI and page sections
- `/components/reviews` - Centralized testimonials data and rendering components
- `/components/ui` - Shadcn/Radix base components
- `/lib` - Utility functions and shared logic
- `/hooks` - Custom React hooks
- `/public/images` - Static assets
- `/ops` - operational documentation and checklists

### Key Features and Route Map
- `app/page.tsx` + `app/HomePageClient.tsx`: homepage and service sections
- `app/about/page.tsx`: practice and provider details (including Dr. Anderson profile image)
- `app/testimonials/page.tsx`: dedicated patient testimonials page
- `app/contact/page.tsx` + `app/contact/ContactPageClient.tsx`: practice contact/NAP details
- `app/dentists/page.tsx` + `app/DentistsPageClient.tsx`: referring-dentist content
- `app/endodontic-procedures/*`: procedures hub plus root-canal-therapy, signs-symptoms,
  retreatment, apicoectomy (leaf pages use `components/service-page/service-page-layout.tsx`)
- `components/service-page/`: shared service-page template, sticky mobile Call bar, why-endodontist section, imported Google review cards
- `app/resources/*`: patient-education hub plus seven guides (what-is-an-endodontist,
  root-canal-cost, root-canal-vs-extraction, cracked-tooth, after-your-root-canal,
  dental-injuries, root-canal-safety)
- `app/cbct-scanner-santa-rosa/page.tsx`: primary CBCT / 3D imaging local SEO landing page
- `app/technology/page.tsx`: broader technology overview that funnels into the CBCT page
- `app/dental-emergencies/page.tsx`, `app/forms/page.tsx`, `app/privacy/page.tsx`,
  `app/accessibility/page.tsx`, `app/thank-you/page.tsx` (noindex)
- `components/navbar.tsx`: top navigation including About-first ordering and `/testimonials`
- `components/footer.tsx`: footer patient links including `/testimonials`
- `components/reviews/google-review-data.ts`: source of truth for review data
- `components/reviews/google-review-highlights.tsx`: reusable review section component (compact/full)
- `lib/seo.ts` (`buildMetadata`): all page metadata must route through this helper
- `lib/site-pages.ts`: registry of every indexable page; drives `app/sitemap.tsx`, `app/llms.txt/route.ts` and page JSON-LD
- `lib/schema.ts` + `components/page-schema.tsx`: one linked JSON-LD graph (WebSite, practice, Dr. Anderson, procedures); every indexable page renders exactly one `<PageSchema path=… />`
- `lib/content-updates.ts`: actual substantive edit dates used by the sitemap, never build timestamps (every registry page needs one; `pnpm test:unit` enforces it)
- `components/patient-education-note.tsx`: editorial attribution without claiming a clinician review
- `lib/video-captions.ts` + `/public/captions`: source automatic captions, explicitly unverified
- `ops/seo-aeo-release-2026-11-20.md`: current SEO/AEO release (entity graph, llms.txt, sitemap dates); `ops/seo-aeo-release-2026-11-06.md` covers the earlier page/measurement release
- `ops/seo-release-2026-12-24.md`: search title/description test on five pages; record later title changes there so before/after windows stay clean
- `components/page-shell.tsx` exports `PAGE_COLUMN_CLASS`, the one reading column for guide pages (heading and body share a left edge); `components/related-links.tsx` renders related links with 44px targets
- `tests/e2e/visual-layout.spec.ts`: column alignment, button labels at 320px, unbroken phone numbers, 200% text size
- `components/breadcrumbs.tsx`, `components/reviewed-by.tsx`, `components/areas-we-serve.tsx`,
  `components/faq-details.tsx`: shared SEO / E-E-A-T sections

### Key Design Patterns
1. **Component Composition**: pages compose shared primitives and custom sections
2. **Theme System**: CSS variables-based theming with light mode default
3. **Typography**: Playfair Display for headings, Source Sans 3 for body text
4. **Path Aliases**: use `@/*` for root-relative imports

### Brand Colors (defined in tailwind.config.ts)
- `brand-cream`: #FDF9F5
- `brand-merlot`: #762336
- `brand-rose-beige`: #9B6554 (accessible evolution of the original accent)
- `brand-dark-text`: #3D3D3D

These four are the complete set. A `brand-*` class that is not in this list (e.g. the
`brand-sage` that shipped on `/forms`) compiles to nothing and renders an unstyled
element with no build error. Add the token to `tailwind.config.ts` first.

### Gotchas That Have Already Shipped Bugs
- **Lint remains an explicit release gate.** Production builds no longer suppress TypeScript
  errors, but always run `pnpm lint`, `pnpm exec tsc --noEmit`, and the full browser suite
  before pushing to `main`.
- **Never wrap `<Navbar />` in a positioned container.** The header is `position: sticky`;
  a wrapper only as tall as the header gives it no room to travel and the nav scrolls away.
  Render it as a direct child of the page's full-height flex column.
- **Internal links use `next/link`, never raw `<a href="/...">`** (raw anchors force a full
  page reload). External links use `<a>` with `target="_blank" rel="noopener noreferrer"`.
- **`lib/schema.ts` structured data has no `logo`**; the favicon is maintained separately in `/public/icons`. Do not point it at `/images/91f17c7b-…png` — that file is the patient-forms
  QR code, not a logo.

- **There is no Tailwind typography plugin**, so `prose` classes do nothing. Long-form pages use
  `.prose-page` from `globals.css`.
- **Do not set `text-wrap: pretty` on paragraphs.** Safari's engine then wraps the footer address and
  captions too early. Headings use `balance`.
- **Print styles live in `globals.css`.** Browsers drop backgrounds on paper, so light text on a new
  dark background needs `print-color-adjust: exact` or a dark print color.

- **Seasonal layer (Christmas 2026).** `lib/seasonal.ts` injects a `<head>` script that sets
  `data-wc-season="christmas"` from Nov 27 through Dec 31 (Pacific). Season-only markup uses
  `.wc-season-only`, which is unlayered CSS and beats Tailwind display utilities on the same
  element, so put breakpoint visibility on a wrapper. Every `url("/seasonal/...")` in
  `globals.css` must exist (unit test). Preview with `?season=christmas`, opt out with
  `?season=off`; add `&phase=eve|newyear` or `&daypart=day|dusk|night` for the time arc.
  Loops must be gated on `html[data-wc-motion="on"]:not([data-wc-paused])` so the pause
  button and reduced motion stop them. Keep holiday copy free of invented hours, closures
  or offers. See README "Seasonal layer" to retire it.

### Important Configuration Notes
- `next.config.mjs` has:
  - `images.remotePatterns` allowing `res.cloudinary.com`
  - canonical redirects for legacy URL mappings
- `eslint.config.mjs` enables Next.js core-web-vitals and JSX accessibility rules.
- `playwright.config.ts` builds and serves the production app for accessibility and E2E checks.
- All browser specs import `tests/fixtures.ts`; its network isolation keeps synthetic QA out of GA4 and Vercel Analytics.
- CI and Vercel use Node 22 for the primary production project; local parity uses pnpm 10.34.5.
- Server Components are used where possible
- Navigation, SEO metadata, and testimonials rendering should be kept in sync when routes or content changes.

### Operational Workflow for Content Updates
- When adding/updating pages or navigation, update `README.md`, route usage docs, and `app/page.tsx`/`components/navbar.tsx` as appropriate.
- When reviews change, update `components/reviews/google-review-data.ts` and verify four placements:
  1. homepage (`app/HomePageClient.tsx`)
  2. about page (`app/about/page.tsx`)
  3. testimonials page (`app/testimonials/page.tsx`)
  4. service-page template (`components/service-page/service-page-reviews.tsx`)
- Run `pnpm analyze:reviews` after review updates to validate integrity and summary metrics.
- Keep footer and mobile/desktop nav links aligned for discoverability.
- Add every shipped route to both browser route lists under `tests/`; add indexable routes to
  `lib/site-pages.ts` (sitemap, llms.txt and JSON-LD follow) plus a `lib/content-updates.ts` date.
- Keep the accessibility statement review date, known limitations, and accommodation contacts current.
- Run `pnpm test:browser` before every release. Automation does not prove complete WCAG or ADA conformance.

### Form Integration
The site integrates with third-party forms on `/forms` for:
- New patient registration
- Referring doctor forms
- Patient testimonials

### SEO/Local Operations
- Maintain `ops/local-seo-checklist.md` for NAP, hours, categories, reviews workflow, and citation consistency.

### Deployment Notes
- Automatically deployed to Vercel from this repo.
- Project URL: https://vercel.com/enzo-design-prisms-projects/v0-wine-country-website-dz
- Required local gates: `pnpm install --frozen-lockfile`, `pnpm lint`,
  `pnpm exec tsc --noEmit`, `pnpm analyze:reviews`, `pnpm build`, `pnpm verify:seo`,
  and `pnpm test:browser`.
- After pushing `main`, wait for GitHub Actions and both Vercel projects, then test
  `https://www.winecountryrootcanal.com`.
