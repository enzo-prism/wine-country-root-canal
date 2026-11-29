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

/** `?season=christmas` previews, `?season=off` opts out, `?season=auto` resets. */
export const SEASON_QUERY_PARAM = "season"
/** localStorage: "off" keeps decorations off in this browser. */
export const SEASON_OPT_OUT_KEY = "wc-season"
/** sessionStorage: "1" forces the season on for this tab (previews and QA). */
export const SEASON_PREVIEW_KEY = "wc-season-preview"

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
}

/** The season this build knows about, or null to ship no seasonal script. */
export const activeSeason: SeasonalTheme | null = christmas2026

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
 * - sets data-wc-motion="on" unless the visitor prefers reduced motion or has
 *   Save-Data on, and data-wc-intro on the first page view of the session so
 *   the light-up intro plays once;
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
    name: theme.name,
    startsOn: theme.startsOn,
    endsOn: theme.endsOn,
    timeZone: theme.timeZone,
    param: SEASON_QUERY_PARAM,
    optOutKey: SEASON_OPT_OUT_KEY,
    previewKey: SEASON_PREVIEW_KEY,
    introKey: seasonIntroStorageKey(theme),
    icon: theme.icon,
  }).replace(/</g, "\\u003c")

  return `(function(c){try{
var d=document.documentElement;
function area(n){try{return window[n]||null}catch(e){return null}}
function get(s,k){try{return s?s.getItem(k):null}catch(e){return null}}
function put(s,k,v){try{if(s){if(v===null)s.removeItem(k);else s.setItem(k,v)}}catch(e){}}
var ls=area("localStorage"),ss=area("sessionStorage"),q=null;
try{q=new URLSearchParams(window.location.search).get(c.param)}catch(e){}
if(q==="off"){put(ls,c.optOutKey,"off");put(ss,c.previewKey,null)}
else if(q===c.name){put(ls,c.optOutKey,null);put(ss,c.previewKey,"1")}
else if(q==="auto"){put(ls,c.optOutKey,null);put(ss,c.previewKey,null)}
if(q==="off"||get(ls,c.optOutKey)==="off")return;
var on=q===c.name||get(ss,c.previewKey)==="1";
if(!on){var t=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:c.timeZone}).format(new Date());
on=/^\\d{4}-\\d{2}-\\d{2}$/.test(t)&&t>=c.startsOn&&t<=c.endsOn}
if(!on)return;
var a={};a[c.attribute]=c.name;
var calm=false;try{calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
try{var n=window.navigator&&window.navigator.connection;if(n&&n.saveData)calm=true}catch(e){}
if(!calm){a[c.motion]="on";if(get(ss,c.introKey)!=="1"){a[c.intro]="1";put(ss,c.introKey,"1")}}
function apply(){for(var k in a)if(d.getAttribute(k)!==a[k])d.setAttribute(k,a[k])}
apply();
try{new MutationObserver(apply).observe(d,{attributes:true,attributeFilter:Object.keys(a)})}catch(e){}
function icons(){var l=document.querySelectorAll('link[rel~="icon"]');for(var i=0;i<l.length;i++){if(l[i].getAttribute("href")!==c.icon){l[i].setAttribute("href",c.icon);l[i].setAttribute("type","image/svg+xml");l[i].removeAttribute("sizes")}}}
icons();try{new MutationObserver(icons).observe(document.head,{childList:true})}catch(e){}
}catch(e){}})(${config});`
}
