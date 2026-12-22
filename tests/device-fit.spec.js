const { test, expect } = require("@playwright/test");

const PAGES = ["/", "/work/", "/portfolios/", "/resume/", "/hire/", "/web-designer-gurugram/", "/web-designer-india/", "/jobs/"];
const SIZES = [
  { name: "phone", width: 390, height: 844 },
  { name: "small phone", width: 320, height: 568 },
  { name: "tablet", width: 768, height: 1024 },
];

test.describe("Kunal hire site — device fit", () => {
  for (const size of SIZES) {
    for (const path of PAGES) {
      test(`${path} does not overflow sideways on ${size.name}`, async ({ page }) => {
        await page.setViewportSize({ width: size.width, height: size.height });
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(1);
      });
    }
  }

  test("Home nav shows the name only, and the site has a favicon", async ({ page, request }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator(".nav__logo, .nav__logo-wrap")).toHaveCount(0);
    await expect(page.locator(".nav__brand-name")).toHaveText("Kunal Varshney");
    await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute("href", "/favicon.ico");
    const icon = await request.get("/favicon.ico");
    expect(icon.ok()).toBeTruthy();
  });

  test("Phone menu button is at least 44px tall", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const burger = page.locator(".nav__burger");
    await expect(burger).toBeVisible();
    const box = await burger.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  });
});
