import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, it } from "node:test"
import { runInNewContext } from "node:vm"

import {
  SEASON_ATTRIBUTE,
  SEASON_INTRO_ATTRIBUTE,
  SEASON_MOTION_ATTRIBUTE,
  SEASON_OPT_OUT_KEY,
  SEASON_PREVIEW_KEY,
  activeSeason,
  buildSeasonScript,
  christmas2026,
  isSeasonInRange,
  seasonIntroStorageKey,
} from "./seasonal.ts"

// The whole Christmas season is on Pacific Standard Time (UTC-8), and it
// ends on New Year's Eve, so the last minute falls on January 1 in UTC.
const BEFORE_LAST_MINUTE = "2026-11-27T07:59:00Z" // Nov 26 (Thanksgiving), 11:59pm PST
const START_MIDNIGHT = "2026-11-27T08:00:00Z" // Nov 27, 12:00am PST
const END_LAST_MINUTE = "2027-01-01T07:59:00Z" // Dec 31, 11:59pm PST
const AFTER_MIDNIGHT = "2027-01-01T08:00:00Z" // Jan 1, 12:00am PST

describe("isSeasonInRange", () => {
  it("follows Santa Rosa's calendar day, not UTC", () => {
    assert.equal(isSeasonInRange(christmas2026, new Date(BEFORE_LAST_MINUTE)), false)
    assert.equal(isSeasonInRange(christmas2026, new Date(START_MIDNIGHT)), true)
    assert.equal(isSeasonInRange(christmas2026, new Date(END_LAST_MINUTE)), true)
    assert.equal(isSeasonInRange(christmas2026, new Date(AFTER_MIDNIGHT)), false)
  })

  it("is on for the whole season, including launch day and Christmas Day", () => {
    assert.equal(activeSeason, christmas2026)
    assert.equal(isSeasonInRange(christmas2026, new Date("2026-11-28T20:00:00Z")), true)
    assert.equal(isSeasonInRange(christmas2026, new Date("2026-12-25T08:00:00Z")), true)
  })
})

type Store = Map<string, string> | "throws"

function storageArea(store: Map<string, string>) {
  return {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  }
}

function fakeLink(href: string) {
  const attrs = new Map<string, string>([
    ["href", href],
    ["sizes", "32x32"],
  ])
  return {
    attrs,
    getAttribute: (name: string) => attrs.get(name) ?? null,
    setAttribute: (name: string, value: string) => void attrs.set(name, value),
    removeAttribute: (name: string) => void attrs.delete(name),
  }
}

/** Runs the real inline script against a fake browser and returns <html>'s attributes. */
function runScript({
  now,
  search = "",
  local = new Map<string, string>(),
  session = new Map<string, string>(),
  reducedMotion = false,
  saveData = false,
}: {
  now: string
  search?: string
  local?: Store
  session?: Store
  reducedMotion?: boolean
  saveData?: boolean
}) {
  const attributes = new Map<string, string>()
  const links = [fakeLink("/icons/molar-32.png"), fakeLink("/favicon.ico")]
  const fixed = new Date(now).getTime()
  class FixedDate extends Date {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(fixed)
      else super(...(args as [string]))
    }
  }
  const window: Record<string, unknown> = {
    location: { search },
    matchMedia: (query: string) => ({ matches: reducedMotion && query.includes("reduce") }),
    navigator: { connection: { saveData } },
  }
  for (const [name, store] of [
    ["localStorage", local],
    ["sessionStorage", session],
  ] as const) {
    Object.defineProperty(window, name, {
      get() {
        if (store === "throws") throw new Error("SecurityError: storage is blocked")
        return storageArea(store)
      },
    })
  }
  const document = {
    head: {},
    documentElement: {
      getAttribute: (name: string) => attributes.get(name) ?? null,
      setAttribute: (name: string, value: string) => void attributes.set(name, value),
    },
    querySelectorAll: (selector: string) => {
      assert.equal(selector, 'link[rel~="icon"]')
      return links
    },
  }

  runInNewContext(buildSeasonScript(christmas2026), {
    window,
    document,
    Date: FixedDate,
    Intl,
    URLSearchParams,
    Object,
  })

  return { attributes, links }
}

const season = (run: ReturnType<typeof runScript>) => run.attributes.get(SEASON_ATTRIBUTE) ?? null

describe("buildSeasonScript", () => {
  it("turns the season on only inside the date range", () => {
    assert.equal(season(runScript({ now: BEFORE_LAST_MINUTE })), null)
    assert.equal(season(runScript({ now: START_MIDNIGHT })), "christmas")
    assert.equal(season(runScript({ now: END_LAST_MINUTE })), "christmas")
    assert.equal(season(runScript({ now: AFTER_MIDNIGHT })), null)
  })

  it("previews out of season with ?season=christmas for the rest of the session", () => {
    const session = new Map<string, string>()
    assert.equal(season(runScript({ now: AFTER_MIDNIGHT, search: "?season=christmas", session })), "christmas")
    assert.equal(session.get(SEASON_PREVIEW_KEY), "1")
    assert.equal(season(runScript({ now: AFTER_MIDNIGHT, session })), "christmas")
  })

  it("opts a browser out with ?season=off and resets with ?season=auto", () => {
    const local = new Map<string, string>()
    assert.equal(season(runScript({ now: START_MIDNIGHT, search: "?season=off", local })), null)
    assert.equal(local.get(SEASON_OPT_OUT_KEY), "off")
    assert.equal(season(runScript({ now: START_MIDNIGHT, local })), null)
    assert.equal(season(runScript({ now: START_MIDNIGHT, search: "?season=auto", local })), "christmas")
    assert.equal(local.has(SEASON_OPT_OUT_KEY), false)
  })

  it("lets an explicit ?season=off win over an active preview", () => {
    const session = new Map([[SEASON_PREVIEW_KEY, "1"]])
    assert.equal(season(runScript({ now: START_MIDNIGHT, search: "?season=off", session })), null)
    assert.equal(session.has(SEASON_PREVIEW_KEY), false)
  })

  it("still follows the calendar (and honors ?season=) when storage is blocked", () => {
    assert.equal(season(runScript({ now: START_MIDNIGHT, local: "throws", session: "throws" })), "christmas")
    assert.equal(season(runScript({ now: AFTER_MIDNIGHT, local: "throws", session: "throws" })), null)
    assert.equal(
      season(runScript({ now: AFTER_MIDNIGHT, search: "?season=christmas", local: "throws", session: "throws" })),
      "christmas",
    )
  })

  it("plays the intro once per session, and only when motion is allowed", () => {
    const session = new Map<string, string>()
    const first = runScript({ now: START_MIDNIGHT, session })
    assert.equal(first.attributes.get(SEASON_MOTION_ATTRIBUTE), "on")
    assert.equal(first.attributes.get(SEASON_INTRO_ATTRIBUTE), "1")
    assert.equal(session.get(seasonIntroStorageKey(christmas2026)), "1")

    const second = runScript({ now: START_MIDNIGHT, session })
    assert.equal(second.attributes.get(SEASON_MOTION_ATTRIBUTE), "on")
    assert.equal(second.attributes.has(SEASON_INTRO_ATTRIBUTE), false)
  })

  it("keeps the decorations but drops all motion for reduced motion and Save-Data", () => {
    for (const options of [{ reducedMotion: true }, { saveData: true }]) {
      const session = new Map<string, string>()
      const run = runScript({ now: START_MIDNIGHT, session, ...options })
      assert.equal(season(run), "christmas")
      assert.equal(run.attributes.has(SEASON_MOTION_ATTRIBUTE), false)
      assert.equal(run.attributes.has(SEASON_INTRO_ATTRIBUTE), false)
      assert.equal(session.size, 0)
    }
  })

  it("sets no attributes at all out of season", () => {
    assert.equal(runScript({ now: AFTER_MIDNIGHT }).attributes.size, 0)
  })

  it("swaps the favicon only while the season is on", () => {
    const on = runScript({ now: START_MIDNIGHT })
    assert.deepEqual(
      on.links.map((link) => link.getAttribute("href")),
      [christmas2026.icon, christmas2026.icon],
    )
    assert.equal(on.links[0]!.attrs.has("sizes"), false)
    const off = runScript({ now: AFTER_MIDNIGHT })
    assert.deepEqual(
      off.links.map((link) => link.getAttribute("href")),
      ["/icons/molar-32.png", "/favicon.ico"],
    )
  })

  it("escapes markup in the inlined config", () => {
    assert.doesNotMatch(buildSeasonScript(christmas2026), /<\/?script/i)
  })
})

describe("seasonal layer files", () => {
  const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

  it("ships the seasonal favicon and every art file the CSS references", () => {
    assert.ok(activeSeason)
    assert.ok(activeSeason.startsOn <= activeSeason.endsOn)
    assert.ok(existsSync(join(process.cwd(), "public", activeSeason.icon)), `${activeSeason.icon} is missing`)
    const css = read("app/globals.css")
    const urls = [...css.matchAll(/url\("(\/seasonal\/[^"]+)"\)/g)].map((m) => m[1]!)
    assert.ok(urls.length >= 10, "expected seasonal art urls in globals.css")
    for (const url of urls) {
      assert.ok(url.startsWith(`/seasonal/${activeSeason.id}/`), `${url} is not in the active season folder`)
      assert.ok(existsSync(join(process.cwd(), "public", url)), `${url} is missing`)
    }
  })

  it("injects the season script in the root layout's <head>", () => {
    const layout = read("app/layout.tsx")
    assert.match(layout, /buildSeasonScript\(activeSeason\)/)
    assert.match(layout, /<html[^>]*suppressHydrationWarning/)
  })
})
