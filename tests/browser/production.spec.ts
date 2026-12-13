import { expect, test } from "@playwright/test";

const canonical = "https://mallireddy09.github.io/mallireddy09/";

test("the homepage loads its typeface and artwork locally without fetching viewer assets", async ({ baseURL, page }) => {
  if (!baseURL) throw new Error("Expected a configured Pages preview URL");
  const unexpected: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (!/^https?:$/.test(url.protocol)) return;
    if (!url.href.startsWith(baseURL) || /\.(pdf|mjs)$/.test(url.pathname)) unexpected.push(url.pathname);
  });
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    // Firefox preserves CSS quotation marks in FontFace.family.
    return [...document.fonts].filter(font => font.status === "loaded").map(font => font.family.replace(/^["']|["']$/g, ""));
  });
  expect(loaded).toContain("Nunito");
  await expect(page.locator("#tsparticles canvas")).toHaveCount(1);
  expect(unexpected).toEqual([]);
});

test("initial and rendered documents share one canonical URL and a readable main heading", async ({ browser, baseURL, page }) => {
  const staticPage = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    for (const view of [staticPage, page]) {
      const response = await view.goto("./");
      expect(response?.status()).toBe(200);
      // Runtime module preloads use the current origin; check the actual published HTML for hardcoded hosts.
      expect(await response?.text()).not.toMatch(/localhost|127\.0\.0\.1|%BASE_URL%/);
      await expect(view.getByRole("heading", { level: 1 })).toContainText("Mallikarjun Reddy");
      await expect(view.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
      await expect(view.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
      await expect(view.locator('script[type="application/ld+json"]')).toHaveCount(1);
      const preloads = await view.locator('link[rel="modulepreload"]').evaluateAll(links =>
        links.map(link => (link as HTMLLinkElement).href));
      for (const href of preloads) expect(href.startsWith(view.url())).toBe(true);
    }
    expect(await page.title()).toBe(await staticPage.title());
    await expect(staticPage.getByRole("link", { name: "GitHub projects" })).toHaveAttribute("href", /^https:\/\/github\.com\//);
    const levels = await page.locator("main :is(h1,h2,h3,h4,h5,h6):visible").evaluateAll(nodes => nodes.map(n => Number(n.tagName[1])));
    expect(levels[0]).toBe(1);
    expect(levels.every((level, i) => i === 0 || level <= levels[i - 1] + 1)).toBe(true);
    await expect(page.locator("img:not([alt])")).toHaveCount(0);
  } finally {
    await staticPage.close();
  }
});
