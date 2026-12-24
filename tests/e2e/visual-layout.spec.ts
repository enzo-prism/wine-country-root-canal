import { expect, test } from "../fixtures"

/**
 * Layout rules that are easy to break and invisible to the accessibility and overflow checks.
 * Season is switched off so the checks read the same all year.
 */
const guidePages = [
  "/resources/cracked-tooth",
  "/resources/dental-injuries",
  "/resources/after-your-root-canal",
  "/resources/root-canal-vs-extraction",
  "/resources/what-is-an-endodontist",
  "/resources/root-canal-safety",
  "/contact",
]

const relatedLinkPages = [
  "/cbct-scanner-santa-rosa",
  "/endodontic-procedures/apicoectomy",
  "/resources/after-your-root-canal",
  "/resources/dental-injuries",
  "/resources/root-canal-cost",
]

for (const path of guidePages) {
  test(`${path} keeps every section on the page title's column`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${path}?season=off`)
    const strays = await page.evaluate(() => {
      const main = document.querySelector("main")!
      const left = main.querySelector("h1")!.getBoundingClientRect().left
      const body = main.lastElementChild!.firstElementChild!
      return [...body.children]
        .map((el) => ({ text: el.textContent!.trim().slice(0, 40), offset: el.getBoundingClientRect().left - left }))
        .filter(({ offset }) => Math.abs(offset) > 1)
    })
    expect(strays).toEqual([])
  })
}

test("buttons keep their labels inside at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  for (const path of ["/", "/dentists", "/contact", "/endodontic-procedures/root-canal-therapy"]) {
    await page.goto(`${path}?season=off`)
    const spills = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main a > span, main button > span")]
        .filter((label) => !label.classList.contains("sr-only") && label.offsetWidth > 0)
        .filter((label) => label.getBoundingClientRect().right > label.parentElement!.getBoundingClientRect().right + 1)
        .map((label) => label.textContent),
    )
    expect(spills, path).toEqual([])
  }
})

test("phone numbers never break across two lines", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ["/", "/dentists", "/forms", "/your-visit", "/accessibility"]) {
    await page.goto(`${path}?season=off`)
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('main p a[href^="tel:"], main li a[href^="tel:"]')]
        .filter((link) => link.querySelector("svg") === null)
        .filter((link) => {
          const text = document.createRange()
          text.selectNodeContents(link)
          return new Set([...text.getClientRects()].map((rect) => Math.round(rect.top))).size > 1
        })
        .map((link) => link.textContent),
    )
    expect(broken, path).toEqual([])
  }
})

test("pages fit a phone at 200% text size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ["/", "/about", "/contact", "/dentists", "/forms", "/resources", "/resources/root-canal-cost", "/technology", "/your-visit"]) {
    await page.goto(`${path}?season=off`)
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, path).toBeLessThanOrEqual(1)
  }
})

test("related links are real lists with 44px touch targets", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of relatedLinkPages) {
    await page.goto(`${path}?season=off`)
    const links = page.locator("[data-related-links] a")
    expect(await links.count(), path).toBeGreaterThan(1)
    for (const box of await Promise.all((await links.all()).map((link) => link.boundingBox()))) {
      expect(box!.height, path).toBeGreaterThanOrEqual(44)
    }
  }
})
