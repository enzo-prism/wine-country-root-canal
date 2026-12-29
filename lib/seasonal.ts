/* ------------------------------------------------------------------ *
 * Seasonal layer: a small, optional layer of delight on top of the
 * design system, never a re-theme. See README "Seasonal layer".
 *
 * Pages are prerendered, so the season is decided in the browser by a
 * tiny <head> script (`buildSeasonScript`) that sets
 * <html data-wc-season="christmas"> before first paint. Decorations switch
 * on and off on the practice's local calendar day without a redeploy, and
 * every seasonal style in app/globals.css is keyed off that attribute.
 *
 * No imports, so `node --experimental-strip-types --test lib/*.test.ts`
 * can load it directly.
 * ------------------------------------------------------------------ */

export const SEASON_ATTRIBUTE = "data-wc-season"
/** "on" when one-off seasonal motion may play (no reduced motion, no Save-Data). */
export const SEASON_MOTION_ATTRIBUTE = "data-wc-motion"
/** Present on the first page view of a browser session: the intro animations play once. */
export const SEASON_INTRO_ATTRIBUTE = "data-wc-intro"
/** "advent" (Nov 27 – Dec 23), "eve" (Dec 24 – 25) or "newyear" (Dec 26 – 31), on Santa Rosa's calendar. */
export const SEASON_PHASE_ATTRIBUTE = "data-wc-phase"
/** "day", "dusk" (sunset ± 30 min) or "night", on Santa Rosa's clock. Re-checked every 10 minutes. */
export const SEASON_DAYPART_ATTRIBUTE = "data-wc-daypart"
/** Present when the visitor paused the looping holiday animations (pause button, remembered). */
export const SEASON_PAUSED_ATTRIBUTE = "data-wc-paused"

/** `?season=christmas` previews, `?season=off` opts out, `?season=auto` resets. */
export const SEASON_QUERY_PARAM = "season"
/** localStorage: "off" keeps decorations off in this browser. */
export const SEASON_OPT_OUT_KEY = "wc-season"
/** sessionStorage: "1" forces the season on for this tab (previews and QA). */
export const SEASON_PREVIEW_KEY = "wc-season-preview"
/** localStorage: "1" keeps the looping holiday animations paused in this browser. */
export const SEASON_PAUSED_KEY = "wc-season-paused"
/** Review previews, honored only while the season is on: `?phase=eve|newyear|advent`, `?daypart=day|dusk|night`. */
export const SEASON_PHASE_PARAM = "phase"
export const SEASON_DAYPART_PARAM = "daypart"

export type SeasonPhase = "advent" | "eve" | "newyear"
export type SeasonDaypart = "day" | "dusk" | "night"
export const SEASON_PHASES: readonly SeasonPhase[] = ["advent", "eve", "newyear"]
export const SEASON_DAYPARTS: readonly SeasonDaypart[] = ["day", "dusk", "night"]

export type SeasonName = "christmas"

export type SeasonalTheme = {
  readonly id: string
  readonly name: SeasonName
  /** Inclusive local calendar days (YYYY-MM-DD) in `timeZone`. */
  readonly startsOn: string
  readonly endsOn: string
  readonly timeZone: string
  /** Seasonal favicon swapped in by the head script. */
  readonly icon: string
  /** Local month-day (MM-DD) each phase starts on; the first phase starts with the season. */
  readonly phases: readonly (readonly [SeasonPhase, string])[]
  /** Local sunset in minutes after midnight, by the week starting on each MM-DD (latest match wins). */
  readonly sunsets: readonly (readonly [string, number])[]
  /** Sunset used when no week matches (previews out of season). */
  readonly sunsetFallback: number
  /** Before this local minute it is still night (December civil dawn). */
  readonly dawn: number
}

/** From the day after Thanksgiving through New Year's Eve, on Santa Rosa time.
 *  Art lives in public/seasonal/christmas-2026/. */
export const christmas2026: SeasonalTheme = {
  id: "christmas-2026",
  name: "christmas",
  startsOn: "2026-11-27",
  endsOn: "2026-12-31",
  timeZone: "America/Los_Angeles",
  icon: "/seasonal/christmas-2026/icon.svg",
  phases: [
    ["advent", "11-27"],
    ["eve", "12-24"],
    ["newyear", "12-26"],
  ],
  // Santa Rosa, CA sunsets (PST), one value per week; the earliest, about 4:48pm, falls in early December.
  sunsets: [
    ["11-27", 16 * 60 + 51],
    ["12-01", 16 * 60 + 49],
    ["12-08", 16 * 60 + 48],
    ["12-15", 16 * 60 + 50],
    ["12-22", 16 * 60 + 53],
    ["12-29", 16 * 60 + 57],
  ],
  sunsetFallback: 16 * 60 + 47,
  dawn: 6 * 60 + 45,
}

/** The season this build knows about, or null to ship no seasonal script. */
// Keep the complete artwork available for preview. End automatic display after Christmas Day.
export const activeSeason: SeasonalTheme | null = { ...christmas2026, endsOn: "2026-12-25" }

/** sessionStorage key: the intro animations have played in this session. */
export function seasonIntroStorageKey(theme: SeasonalTheme): string {
  return `wc-season-intro:${theme.id}`
}

/** YYYY-MM-DD for `now` on the theme's local calendar. */
export function seasonLocalDate(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).format(now)
}

/** Minutes after local midnight for `now` on the theme's clock. */
export function seasonLocalMinutes(now: Date, timeZone: string): number {
  const match = /(\d+):(\d+)/.exec(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(now),
  )
  return match ? (Number(match[1]) % 24) * 60 + Number(match[2]) : 0
}

/** The phase for a local YYYY-MM-DD (callers only ask while the season is on). */
export function seasonPhase(theme: SeasonalTheme, localDate: string): SeasonPhase {
  const day = localDate.slice(5)
  let phase = theme.phases[0]![0]
  for (const [name, from] of theme.phases) if (day >= from) phase = name
  return phase
}

/** The week's sunset (minutes after midnight) for a local YYYY-MM-DD. */
export function seasonSunset(theme: SeasonalTheme, localDate: string): number {
  const day = localDate.slice(5)
  let sunset = theme.sunsetFallback
  for (const [from, minutes] of theme.sunsets) if (day >= from) sunset = minutes
  return sunset
}

/** Dusk runs from 30 minutes before sunset to 30 minutes after; night lasts until dawn. */
export function seasonDaypart(theme: SeasonalTheme, localDate: string, minutes: number): SeasonDaypart {
  const sunset = seasonSunset(theme, localDate)
  if (minutes < theme.dawn || minutes >= sunset + 30) return "night"
  if (minutes >= sunset - 30) return "dusk"
  return "day"
}

export function isSeasonInRange(theme: SeasonalTheme, now: Date): boolean {
  const today = seasonLocalDate(now, theme.timeZone)
  return today >= theme.startsOn && today <= theme.endsOn
}

/** Client helper: true when the head script switched the season on and motion is allowed. */
export function seasonalMotionOn(): boolean {
  if (typeof document === "undefined" || !activeSeason) return false
  const root = document.documentElement
  return root.getAttribute(SEASON_ATTRIBUTE) === activeSeason.name && root.getAttribute(SEASON_MOTION_ATTRIBUTE) === "on"
}

/**
 * Inline <head> script. It runs synchronously before first paint, so seasonal
 * art never flashes in or shifts layout, and it fails closed (no attribute) on
 * any error. In season it also:
 * - sets data-wc-phase (advent / eve / newyear) from the local calendar and
 *   data-wc-daypart (day / dusk / night) from the local clock and the week's
 *   Santa Rosa sunset, re-checking both every 10 minutes while the tab is open;
 *   `?phase=` and `?daypart=` preview them (ignored out of season);
 * - sets data-wc-motion="on" unless the visitor prefers reduced motion or has
 *   Save-Data on, and data-wc-intro on the first page view of the session so
 *   the light-up intro plays once; data-wc-paused when the visitor paused the
 *   looping animations earlier (the pause button keeps it current after that);
 * - swaps the favicon links for the seasonal icon, and keeps doing so with a
 *   MutationObserver because Next can re-insert its metadata <link>s
 *   (apple-touch-icon is left alone);
 * - restores its attributes if React resets <html> after a hydration error.
 * Storage access is individually guarded because blocked site data makes even
 * the `localStorage` getter throw.
 */
export function buildSeasonScript(theme: SeasonalTheme): string {
  const config = JSON.stringify({
    attribute: SEASON_ATTRIBUTE,
    motion: SEASON_MOTION_ATTRIBUTE,
    intro: SEASON_INTRO_ATTRIBUTE,
    phaseAttr: SEASON_PHASE_ATTRIBUTE,
    daypartAttr: SEASON_DAYPART_ATTRIBUTE,
    pausedAttr: SEASON_PAUSED_ATTRIBUTE,
    name: theme.name,
    startsOn: theme.startsOn,
    endsOn: theme.endsOn,
    timeZone: theme.timeZone,
    param: SEASON_QUERY_PARAM,
    phaseParam: SEASON_PHASE_PARAM,
    daypartParam: SEASON_DAYPART_PARAM,
    optOutKey: SEASON_OPT_OUT_KEY,
    previewKey: SEASON_PREVIEW_KEY,
    pausedKey: SEASON_PAUSED_KEY,
    introKey: seasonIntroStorageKey(theme),
    icon: theme.icon,
    phases: theme.phases,
    phaseNames: SEASON_PHASES,
    daypartNames: SEASON_DAYPARTS,
    sunsets: theme.sunsets,
    sunsetFallback: theme.sunsetFallback,
    dawn: theme.dawn,
  }).replace(/</g, "\\u003c")

  return `(function(c){try{
var d=document.documentElement;
function area(n){try{return window[n]||null}catch(e){return null}}
function get(s,k){try{return s?s.getItem(k):null}catch(e){return null}}
function put(s,k,v){try{if(s){if(v===null)s.removeItem(k);else s.setItem(k,v)}}catch(e){}}
var ls=area("localStorage"),ss=area("sessionStorage"),u=null,q=null;
try{u=new URLSearchParams(window.location.search);q=u.get(c.param)}catch(e){}
if(q==="off"){put(ls,c.optOutKey,"off");put(ss,c.previewKey,null)}
else if(q===c.name){put(ls,c.optOutKey,null);put(ss,c.previewKey,"1")}
else if(q==="auto"){put(ls,c.optOutKey,null);put(ss,c.previewKey,null)}
if(q==="off"||get(ls,c.optOutKey)==="off")return;
function day(){var t=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:c.timeZone}).format(new Date());return /^\\d{4}-\\d{2}-\\d{2}$/.test(t)?t:""}
var on=q===c.name||get(ss,c.previewKey)==="1";
if(!on){var t=day();on=t!==""&&t>=c.startsOn&&t<=c.endsOn}
if(!on)return;
function pick(k,list){var v=null;try{v=u&&u.get(k)}catch(e){}return v&&list.indexOf(v)>=0?v:null}
var fp=pick(c.phaseParam,c.phaseNames),fd=pick(c.daypartParam,c.daypartNames);
function phase(t){var p=c.phases[0][0],m=t.slice(5);for(var i=0;i<c.phases.length;i++)if(m>=c.phases[i][1])p=c.phases[i][0];return p}
function part(t){var m=t.slice(5),s=c.sunsetFallback,n=0;for(var i=0;i<c.sunsets.length;i++)if(m>=c.sunsets[i][0])s=c.sunsets[i][1];
var h=/(\\d+):(\\d+)/.exec(new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:c.timeZone}).format(new Date()));
if(h)n=(+h[1]%24)*60+(+h[2]);return n<c.dawn||n>=s+30?"night":n>=s-30?"dusk":"day"}
var a={};a[c.attribute]=c.name;
function clock(){var t=day();if(!t)return;a[c.phaseAttr]=fp||phase(t);a[c.daypartAttr]=fd||part(t)}
clock();
var calm=false;try{calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
try{var n=window.navigator&&window.navigator.connection;if(n&&n.saveData)calm=true}catch(e){}
if(!calm){a[c.motion]="on";if(get(ss,c.introKey)!=="1"){a[c.intro]="1";put(ss,c.introKey,"1")}
if(get(ls,c.pausedKey)==="1")d.setAttribute(c.pausedAttr,"1")}
function apply(){for(var k in a)if(d.getAttribute(k)!==a[k])d.setAttribute(k,a[k])}
apply();
try{new MutationObserver(apply).observe(d,{attributes:true,attributeFilter:Object.keys(a)})}catch(e){}
try{setInterval(function(){try{clock();apply()}catch(e){}},6e5)}catch(e){}
function icons(){var l=document.querySelectorAll('link[rel~="icon"]');for(var i=0;i<l.length;i++){if(l[i].getAttribute("href")!==c.icon){l[i].setAttribute("href",c.icon);l[i].setAttribute("type","image/svg+xml");l[i].removeAttribute("sizes")}}}
icons();try{new MutationObserver(icons).observe(document.head,{childList:true})}catch(e){}
}catch(e){}})(${config});`
}
