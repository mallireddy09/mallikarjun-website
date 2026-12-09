import { expect, test } from "@playwright/test";

const timelines = [
  { id: "experience", title: "Professional Experience", list: "Professional experience", entries: 9 },
  { id: "education", title: "Education", list: "Education", entries: 2 },
];

for (const timeline of timelines) {
  test(`${timeline.title} keeps titles and dates readable without clipping`, async ({ page, isMobile }, testInfo) => {
    await page.setViewportSize(isMobile ? { width: 375, height: 844 } : { width: 1440, height: 1080 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`./#${timeline.id}`);
    await page.evaluate(() => document.fonts.ready);

    const section = page.locator(`#${timeline.id}`);
    await expect(section.getByRole("heading", { name: timeline.title, exact: true, level: 2 })).toBeInViewport();
    const entries = section.getByRole("list", { name: timeline.list, exact: true });
    await expect(entries.getByRole("article")).toHaveCount(timeline.entries);
    const geometry = await entries.evaluate(list => {
      const pairs = [...list.querySelectorAll(".timeline-heading")].map(row => {
        const title = row.querySelector("h3")!.getBoundingClientRect(), date = row.querySelector(".timeline-date")!.getBoundingClientRect();
        return { title: { top: title.top, bottom: title.bottom, right: title.right, left: title.left }, date: { top: date.top, bottom: date.bottom, left: date.left, right: date.right } };
      });
      const clipped = [...list.querySelectorAll("h3, dd, p, li")].some(node => {
        const rect = node.getBoundingClientRect();
        return node.scrollWidth > node.clientWidth + 1 || rect.left < 0 || rect.right > innerWidth;
      });
      return { pairs, clipped };
    });
    expect(geometry.pairs).toHaveLength(timeline.entries);
    expect(geometry.clipped).toBe(false);
    for (const { title, date } of geometry.pairs) {
      if (isMobile) expect(date.top).toBeGreaterThanOrEqual(title.bottom - 1);
      else expect(date.left).toBeGreaterThanOrEqual(title.left);
    }

    for (const logo of await section.locator(".timeline-badge img").all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect.poll(() => logo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await section.screenshot({ path: testInfo.outputPath(`${timeline.id}.png`), animations: "disabled", scale: "css", style: ".site-controls { visibility: hidden; }" });
  });
}

test("experience shows each duration once, at month precision, with explicit relationships", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#experience");
  const list = page.locator("#experience").getByRole("list", { name: "Professional experience", exact: true });
  const dates = await list.locator(".timeline-date").allTextContents();
  expect(new Set(dates).size).toBe(dates.length);
  for (const date of dates) expect(date).toMatch(/^[A-Z][a-z]+ \d{4}( – ([A-Z][a-z]+ \d{4}|Present))?$/);
  const homeDepot = list.getByRole("article").nth(1);
  await expect(homeDepot.getByRole("heading", { level: 3 })).toHaveText("Data Engineer");
  await expect(homeDepot.locator(".timeline-facts")).toContainText("Employer:Insight Global LLC");
  await expect(homeDepot.locator(".timeline-facts")).toContainText("Client:The Home Depot");
  await expect(homeDepot.locator(".timeline-facts")).toContainText("Engagement:Consulting");
  expect(await page.locator("#experience").getByRole("button").count()).toBe(0);
});

test("education and experience follow the light and dark portfolio surfaces", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const role = page.locator("#experience").getByRole("heading", { name: "Data Analyst & Engineer", exact: true });
  const card = page.locator("#experience .timeline-card").first();
  const current = page.locator("#experience .timeline-entry[data-current] .timeline-date");
  await expect(role).toHaveCSS("color", "rgb(232, 232, 240)");
  await expect(card).toHaveCSS("background-color", "rgb(17, 18, 26)");
  await expect(current).toHaveCSS("color", "rgb(75, 156, 255)");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(role).toHaveCSS("color", "rgb(26, 26, 46)");
  await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(current).toHaveCSS("color", "rgb(8, 105, 218)");
});
