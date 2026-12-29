import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, it } from "node:test"
import { runInNewContext } from "node:vm"

import {
  SEASON_ATTRIBUTE,
  SEASON_DAYPART_ATTRIBUTE,
  SEASON_INTRO_ATTRIBUTE,
  SEASON_MOTION_ATTRIBUTE,
  SEASON_OPT_OUT_KEY,
  SEASON_PAUSED_ATTRIBUTE,
  SEASON_PAUSED_KEY,
  SEASON_PHASE_ATTRIBUTE,
  SEASON_PREVIEW_KEY,
  activeSeason,
  buildSeasonScript,
  christmas2026,
  isSeasonInRange,
  seasonDaypart,
  seasonIntroStorageKey,
  seasonLocalDate,
  seasonLocalMinutes,
  seasonPhase,
  seasonSunset,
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
    assert.ok(activeSeason)
    assert.deepEqual(activeSeason, { ...christmas2026, endsOn: "2026-12-25" })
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
  const clock = { now: new Date(now).getTime() }
  class FixedDate extends Date {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(clock.now)
      else super(...(args as [string]))
    }
  }
  const timers: { fn: () => void; ms: number }[] = []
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
    setInterval: (fn: () => void, ms: number) => void timers.push({ fn, ms }),
  })

  /** Moves the fake clock to `iso` and fires the script's interval, as the open tab would. */
  const advance = (iso: string) => {
    clock.now = new Date(iso).getTime()
    for (const timer of timers) timer.fn()
  }
  return { attributes, links, timers, advance }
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

  it("sets the phase on Santa Rosa's calendar: advent, Christmas Eve and Day, then New Year", () => {
    const phase = (now: string) => runScript({ now }).attributes.get(SEASON_PHASE_ATTRIBUTE) ?? null
    assert.equal(phase(START_MIDNIGHT), "advent")
    assert.equal(phase("2026-12-24T07:59:00Z"), "advent") // Dec 23, 11:59pm PST
    assert.equal(phase("2026-12-24T08:00:00Z"), "eve") // Dec 24, midnight PST
    assert.equal(phase("2026-12-26T07:59:00Z"), "eve") // Dec 25, 11:59pm PST
    assert.equal(phase("2026-12-26T08:00:00Z"), "newyear") // Dec 26, midnight PST
    assert.equal(phase(END_LAST_MINUTE), "newyear")
    assert.equal(phase(AFTER_MIDNIGHT), null) // Jan 1: everything is off
  })

  it("sets the daypart from the week's Santa Rosa sunset, with dusk 30 minutes either side", () => {
    // Week of Dec 8: sunset 4:48pm PST (00:48 UTC the next day).
    const part = (now: string) => runScript({ now }).attributes.get(SEASON_DAYPART_ATTRIBUTE) ?? null
    assert.equal(part("2026-12-08T14:44:00Z"), "night") // 6:44am
    assert.equal(part("2026-12-08T14:45:00Z"), "day") // 6:45am
    assert.equal(part("2026-12-09T00:17:00Z"), "day") // 4:17pm
    assert.equal(part("2026-12-09T00:18:00Z"), "dusk") // 4:18pm, sunset - 30
    assert.equal(part("2026-12-09T01:17:00Z"), "dusk") // 5:17pm
    assert.equal(part("2026-12-09T01:18:00Z"), "night") // 5:18pm, sunset + 30
    assert.equal(part("2026-12-09T08:00:00Z"), "night") // midnight
  })

  it("re-checks the daypart every 10 minutes while the tab is open", () => {
    const run = runScript({ now: "2026-12-09T00:10:00Z" }) // 4:10pm
    assert.equal(run.attributes.get(SEASON_DAYPART_ATTRIBUTE), "day")
    assert.deepEqual(
      run.timers.map((timer) => timer.ms),
      [600_000],
    )
    run.advance("2026-12-09T00:20:00Z")
    assert.equal(run.attributes.get(SEASON_DAYPART_ATTRIBUTE), "dusk")
    run.advance("2026-12-09T01:20:00Z")
    assert.equal(run.attributes.get(SEASON_DAYPART_ATTRIBUTE), "night")
    run.advance("2026-12-24T08:05:00Z") // Christmas Eve, just after midnight
    assert.equal(run.attributes.get(SEASON_PHASE_ATTRIBUTE), "eve")
  })

  it("previews ?phase= and ?daypart= only while the season is on", () => {
    const preview = runScript({ now: START_MIDNIGHT, search: "?phase=eve&daypart=night" })
    assert.equal(preview.attributes.get(SEASON_PHASE_ATTRIBUTE), "eve")
    assert.equal(preview.attributes.get(SEASON_DAYPART_ATTRIBUTE), "night")
    // The forced values survive the 10-minute re-check.
    preview.advance("2026-11-27T20:00:00Z")
    assert.equal(preview.attributes.get(SEASON_DAYPART_ATTRIBUTE), "night")

    const both = runScript({ now: AFTER_MIDNIGHT, search: "?season=christmas&phase=newyear&daypart=dusk" })
    assert.equal(both.attributes.get(SEASON_PHASE_ATTRIBUTE), "newyear")
    assert.equal(both.attributes.get(SEASON_DAYPART_ATTRIBUTE), "dusk")

    assert.equal(runScript({ now: AFTER_MIDNIGHT, search: "?phase=eve&daypart=night" }).attributes.size, 0)
    assert.equal(runScript({ now: START_MIDNIGHT, search: "?season=off&phase=eve" }).attributes.size, 0)
    // Unknown values fall back to the calendar and clock.
    const junk = runScript({ now: START_MIDNIGHT, search: "?phase=easter&daypart=noon" })
    assert.equal(junk.attributes.get(SEASON_PHASE_ATTRIBUTE), "advent")
    assert.equal(junk.attributes.get(SEASON_DAYPART_ATTRIBUTE), "night") // midnight
  })

  it("restores a remembered pause, but never sets it when motion is off", () => {
    const local = new Map([[SEASON_PAUSED_KEY, "1"]])
    assert.equal(runScript({ now: START_MIDNIGHT, local }).attributes.get(SEASON_PAUSED_ATTRIBUTE), "1")
    assert.equal(runScript({ now: START_MIDNIGHT }).attributes.has(SEASON_PAUSED_ATTRIBUTE), false)
    assert.equal(
      runScript({ now: START_MIDNIGHT, local, reducedMotion: true }).attributes.has(SEASON_PAUSED_ATTRIBUTE),
      false,
    )
    assert.equal(runScript({ now: AFTER_MIDNIGHT, local }).attributes.size, 0)
  })

  it("escapes markup in the inlined config", () => {
    assert.doesNotMatch(buildSeasonScript(christmas2026), /<\/?script/i)
  })
})

describe("phase and daypart helpers", () => {
  it("match the head script's boundaries", () => {
    assert.equal(seasonPhase(christmas2026, "2026-11-27"), "advent")
    assert.equal(seasonPhase(christmas2026, "2026-12-23"), "advent")
    assert.equal(seasonPhase(christmas2026, "2026-12-24"), "eve")
    assert.equal(seasonPhase(christmas2026, "2026-12-25"), "eve")
    assert.equal(seasonPhase(christmas2026, "2026-12-26"), "newyear")
    assert.equal(seasonPhase(christmas2026, "2026-12-31"), "newyear")
    assert.equal(seasonSunset(christmas2026, "2026-12-08"), 16 * 60 + 48)
    assert.equal(seasonSunset(christmas2026, "2027-01-05"), christmas2026.sunsetFallback)
    assert.equal(seasonDaypart(christmas2026, "2026-12-08", 16 * 60 + 17), "day")
    assert.equal(seasonDaypart(christmas2026, "2026-12-08", 16 * 60 + 18), "dusk")
    assert.equal(seasonDaypart(christmas2026, "2026-12-08", 17 * 60 + 17), "dusk")
    assert.equal(seasonDaypart(christmas2026, "2026-12-08", 17 * 60 + 18), "night")
    assert.equal(seasonDaypart(christmas2026, "2026-12-08", 6 * 60 + 44), "night")
    assert.equal(seasonDaypart(christmas2026, "2026-12-08", 6 * 60 + 45), "day")
  })

  it("read Santa Rosa's wall clock, not UTC", () => {
    const now = new Date("2026-12-09T00:48:00Z")
    assert.equal(seasonLocalDate(now, christmas2026.timeZone), "2026-12-08")
    assert.equal(seasonLocalMinutes(now, christmas2026.timeZone), 16 * 60 + 48)
    assert.equal(seasonLocalMinutes(new Date("2026-12-09T08:00:00Z"), christmas2026.timeZone), 0)
  })

  it("keeps the sunset table in order and inside the season", () => {
    const days = christmas2026.sunsets.map(([day]) => day)
    assert.deepEqual([...days].sort(), days)
    assert.equal(days[0], christmas2026.startsOn.slice(5))
    for (const [, minutes] of christmas2026.sunsets) assert.ok(minutes > 16 * 60 + 40 && minutes < 17 * 60)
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
