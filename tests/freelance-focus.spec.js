const { test, expect } = require("@playwright/test");

test.describe("Kunal hire site — freelance first", () => {
  test("Homepage first screen speaks to clients, with a way to get in touch", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero-editorial__outline")).toHaveText("for small businesses");
    await expect(page.locator(".hero-editorial__pitch")).toContainText("small businesses");
    await expect(page.locator(".hero-editorial__pitch")).toContainText("WhatsApp");
    await expect(page.locator(".hero-editorial__actions").getByRole("link", { name: "WhatsApp me" })).toHaveAttribute("href", /wa\.me\/918534049747/);
    await expect(page.locator(".hero-editorial__actions").getByRole("link", { name: "WhatsApp me" })).toHaveAttribute("href", /Business%20type/);
    await expect(page.locator(".hero-editorial__actions").getByRole("link", { name: "WhatsApp me" })).toHaveAttribute("href", /Pages%20needed/);
    await expect(page.locator(".hero-editorial__actions").getByRole("link", { name: "WhatsApp me" })).toHaveAttribute("href", /Timeline/);
    await expect(page.locator("body")).not.toContainText("open to work");
    await expect(page.locator("body")).not.toContainText("Open to full-time roles");
    await expect(page.locator("body")).not.toContainText("Work a hiring manager can click today");
    await expect(page.locator("body")).not.toContainText("Hire me for a role");
    await expect(page.locator("body")).not.toContainText("Two ways to work together");
  });

  test("Freelance pages are linked from homepage nav and body", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".nav__links").getByRole("link", { name: "Hire me" })).toHaveAttribute("href", "hire/");
    await expect(page.locator("#hire a[href='hire/']").first()).toBeVisible();
    await expect(page.locator("#hire a[href='web-designer-gurugram/']").first()).toBeVisible();
    await expect(page.locator("#hire a[href='web-designer-india/']").first()).toBeVisible();
    await expect(page.locator("#hire a[href='jobs/']")).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "Hire me for a project" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Live client work you can open today" })).toBeVisible();
  });

  test("Employer content lives on /jobs/, and /hire/ stays the freelance page", async ({ page }) => {
    await page.goto("/jobs/");
    await expect(page).toHaveTitle(/Open to web designer and front-end roles/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://kunalvarshney.com/jobs/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Open to web designer and front-end roles");
    await expect(page.getByRole("link", { name: "Résumé" }).first()).toHaveAttribute("href", "../resume/index.html");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index/);

    await page.goto("/hire/");
    await expect(page).toHaveTitle(/Hire a freelance web designer/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://kunalvarshney.com/hire/");
  });

  test("Homepage SEO matches the freelance focus", async ({ page, request }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Freelance web designer for small businesses/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /small businesses/);
    await expect(page.locator('meta[name="description"]')).not.toHaveAttribute("content", /roles/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://kunalvarshney.com/");
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(ld).toContain("Freelance web designer");
    expect(ld).not.toContain("Open to full-time roles");

    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("https://kunalvarshney.com/jobs/");
    expect(sitemap).toContain("https://kunalvarshney.com/hire/");
    expect(sitemap).not.toContain("/preview/");
  });

  test("Padma case study no longer claims to be the only live client site", async ({ page }) => {
    await page.goto("/work/padma.html");
    await expect(page.locator("body")).not.toContainText("only live client site");
    await expect(page.locator("body")).not.toContainText("only client site labelled live");
    await expect(page.locator("body")).toContainText("Sameer Exports is also live");
  });

  test("Preview stays unlinked and noindex", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator('a[href*="preview"]')).toHaveCount(0);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/preview/");
    const preview = await (await request.get("/preview/")).text();
    expect(preview).toMatch(/noindex/);
  });
});
