const { test, expect } = require("@playwright/test");

const WA_PREFILL = /wa\.me\/918534049747\?text=.*Business%20type.*Pages%20needed.*Timeline/;

test.describe("Kunal hire site — client and employer paths", () => {
  test("Homepage shows process, inclusion and a client FAQ", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "How a project runs" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "What is included" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Questions before you write" })).toBeVisible();
    await expect(page.locator("#hire .home-faq details")).toHaveCount(4);
  });

  test("Hire and jobs keep their header links on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/hire/");
    await expect(page.locator(".nav__links").getByRole("link", { name: "WhatsApp me" })).toBeVisible();
    await page.goto("/jobs/");
    await expect(page.locator(".nav__links").getByRole("link", { name: "Résumé" })).toBeVisible();
  });

  test("Hire page asks for business type, pages and timeline on WhatsApp", async ({ page }) => {
    await page.goto("/hire/");
    await expect(page.getByRole("heading", { name: "What is included" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Questions people ask" })).toBeVisible();
    const wa = page.locator('a[href*="wa.me/918534049747"]').first();
    await expect(wa).toHaveAttribute("href", WA_PREFILL);
    await expect(page.locator('a[href="mailto:kunalvrshn@gmail.com?subject=Project"]').first()).toBeVisible();
    await expect(page.locator('a[href="tel:+918534049747"]').first()).toBeVisible();
  });

  test("Jobs page puts skills, work and the résumé first", async ({ page }) => {
    await page.goto("/jobs/");
    await expect(page.getByRole("heading", { name: "What I bring to a team" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Work a hiring manager can open" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Résumé" }).first()).toBeVisible();
    await expect(page.locator('a[href="../assets/Kunal-Varshney-Resume.pdf"]')).toBeVisible();
    await expect(page.locator("body")).toContainText("HTML, CSS, JavaScript");
  });

  test("Work page links the portfolio case study", async ({ page }) => {
    await page.goto("/work/");
    await expect(page.locator('a[href="portfolio.html"]')).toBeVisible();
  });

  test("Bhagwan case study no longer points at missing subpages", async ({ page }) => {
    await page.goto("/work/bhagwan.html");
    await expect(page.locator('a[href*="/bhagwan/deities"]')).toHaveCount(0);
    await expect(page.locator('a[href*="/bhagwan/kathas"]')).toHaveCount(0);
    await expect(page.locator('a[href*="/bhagwan/gyaan"]')).toHaveCount(0);
    await expect(page.locator('a[href*="/bhagwan/koti"]')).toHaveCount(0);
    await expect(page.locator('a[href*="/bhagwan/about"]')).toHaveCount(0);
    await expect(page.locator('a[href="https://kunalvarshney.com/bhagwan/"]').first()).toBeVisible();
  });
});

test.describe("Kunal hire site — internal crawl", () => {
  test("internal pages and assets linked from the site return 200", async ({ request }) => {
    const start = [
      "/",
      "/hire/",
      "/jobs/",
      "/work/",
      "/resume/",
      "/portfolios/",
      "/gaming/",
      "/web-designer-gurugram/",
      "/web-designer-india/",
      "/sitemap.xml",
    ];
    const seen = new Set();
    const queue = [...start];
    const broken = [];

    while (queue.length) {
      const path = queue.shift();
      if (seen.has(path)) continue;
      seen.add(path);
      const res = await request.get(path);
      if (!res.ok()) {
        broken.push(`${path} -> ${res.status()}`);
        continue;
      }
      const type = res.headers()["content-type"] || "";
      if (!type.includes("text/html") && !path.endsWith(".html") && path !== "/") continue;
      const html = await res.text();
      const attrs = [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)].map((m) => m[1]);
      for (const raw of attrs) {
        if (!raw || raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("https://wa.me") || raw.startsWith("#") || raw.startsWith("data:")) continue;
        let url;
        try {
          url = new URL(raw, "http://127.0.0.1:4180" + path);
        } catch {
          continue;
        }
        if (url.origin !== "http://127.0.0.1:4180") continue;
        if (url.pathname.startsWith("/assets/videos/")) continue;
        const next = url.pathname + url.search;
        if (!seen.has(next) && (next.endsWith("/") || next.endsWith(".html") || next.endsWith(".css") || next.endsWith(".js") || next.endsWith(".png") || next.endsWith(".jpg") || next.endsWith(".webp") || next.endsWith(".svg") || next.endsWith(".ico") || next.endsWith(".pdf") || next.endsWith(".woff2") || next.endsWith(".xml"))) {
          queue.push(next);
        }
      }
    }

    expect(broken, broken.join("\n")).toEqual([]);
    expect(seen.size).toBeGreaterThan(20);
  });
});
