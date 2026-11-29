import { expect, test } from "../fixtures"

// The December layer is decided in the browser by the <head> script in
// lib/seasonal.ts. ?season=christmas previews it on any date; ?season=off
// opts this browser out. Each test gets a fresh context, so storage is clean.

test("?season=christmas shows the seasonal layer without overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/?season=christmas", { waitUntil: "domcontentloaded" })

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
