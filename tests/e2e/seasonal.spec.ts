import { expect, test } from "../fixtures"

// The December layer is decided in the browser by the <head> script in
// lib/seasonal.ts. ?season=christmas previews it on any date; ?season=off
// opts this browser out. Each test gets a fresh context, so storage is clean.

test("?season=christmas shows the seasonal layer without overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/?season=christmas&phase=advent", { waitUntil: "domcontentloaded" })

  await expect(page.locator("html")).toHaveAttribute("data-wc-season", "christmas")
  await expect(page.getByText("Merry Christmas from Sonoma County")).toBeVisible()
  await expect(page.locator(".wc-vineyard").first()).toBeVisible()
  await expect(page.locator(".wc-vineyard").first()).toHaveAttribute("aria-hidden", "true")

  const icon = await page.locator('link[rel~="icon"]').first().getAttribute("href")
  expect(icon).toBe("/seasonal/christmas-2026/icon.svg")

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)

  // The preview lasts for the tab's session, so the next page keeps it.
  await page.goto("/contact", { waitUntil: "domcontentloaded" })
  await expect(page.locator("html")).toHaveAttribute("data-wc-season", "christmas")
})

test("?season=off hides every seasonal element and remembers the choice", async ({ page }) => {
  await page.goto("/?season=off", { waitUntil: "domcontentloaded" })
  await expect(page.locator("html")).not.toHaveAttribute("data-wc-season", /.+/)
  await expect(page.getByText("Merry Christmas from Sonoma County")).toBeHidden()
  for (const element of await page.locator(".wc-season-only").all()) {
    await expect(element).toBeHidden()
  }

  await page.goto("/", { waitUntil: "domcontentloaded" })
  await expect(page.locator("html")).not.toHaveAttribute("data-wc-season", /.+/)

  await page.goto("/?season=auto", { waitUntil: "domcontentloaded" })
  const stored = await page.evaluate(() => window.localStorage.getItem("wc-season"))
  expect(stored).toBeNull()
})

test.describe("with reduced motion", () => {
  test("keeps the decorations but plays no seasonal motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/?season=christmas", { waitUntil: "domcontentloaded" })
    await expect(page.locator("html")).toHaveAttribute("data-wc-season", "christmas")
    await expect(page.locator("html")).not.toHaveAttribute("data-wc-motion", /.+/)
    await expect(page.locator("html")).not.toHaveAttribute("data-wc-intro", /.+/)
  })
})

test("the pause control stops the holiday loops and remembers the choice", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/?season=christmas", { waitUntil: "domcontentloaded" })

  await page.waitForLoadState("networkidle") // hydrated, so the button is wired up
  const pause = page.getByRole("button", { name: "Pause holiday animations" })
  await expect(pause).toBeVisible()
  await expect(pause).toHaveAttribute("aria-pressed", "false")
  await pause.click()
  await expect(pause).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator("html")).toHaveAttribute("data-wc-paused", "1")

  // The pause button never sits on top of the greeting or any other control.
  const box = await pause.boundingBox()
  const chip = await page.locator(".wc-chip").boundingBox()
  expect(box && chip && box.x >= chip.x + chip.width).toBeTruthy()

  await page.reload({ waitUntil: "networkidle" })
  await expect(page.locator("html")).toHaveAttribute("data-wc-paused", "1")
  await expect(page.getByRole("button", { name: "Pause holiday animations" })).toHaveAttribute("aria-pressed", "true")
  await page.getByRole("button", { name: "Pause holiday animations" }).click()
  await expect(page.locator("html")).not.toHaveAttribute("data-wc-paused", /.+/)
})

test("phase and daypart previews change the greeting and light the desktop vineyard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/?season=christmas&phase=newyear&daypart=night", { waitUntil: "domcontentloaded" })

  await expect(page.locator("html")).toHaveAttribute("data-wc-phase", "newyear")
  await expect(page.locator("html")).toHaveAttribute("data-wc-daypart", "night")
  await expect(page.locator(".wc-chip").getByText("Happy New Year from Sonoma County")).toBeVisible()
  await expect(page.locator(".wc-chip").getByText("Merry Christmas from Sonoma County")).toBeHidden()

  const scene = page.locator(".wc-dv")
  await expect(scene).toBeVisible()
  await expect(scene).toHaveAttribute("aria-hidden", "true")
  // The scene stays clear of the text column (its left tap strip starts at the clip edge).
  const sceneLeft = await page.locator(".wc-dv-hit-l").evaluate((node) => node.getBoundingClientRect().left)
  const textRight = await page.getByRole("link", { name: "Meet Dr. Anderson" }).first().evaluate((node) => node.getBoundingClientRect().right)
  expect(sceneLeft).toBeGreaterThan(textRight + 24)

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test.describe("with reduced motion, the pause control", () => {
  test("is hidden because nothing moves", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/?season=christmas", { waitUntil: "domcontentloaded" })
    const buttons = page.getByRole("button", { name: "Pause holiday animations", includeHidden: true })
    await expect(buttons).toHaveCount(2)
    for (const button of await buttons.all()) {
      await expect(button).toBeHidden()
    }
  })
})
