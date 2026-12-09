import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const theme of ["dark", "light"] as const) {
  test(`portfolio has no automatically detectable WCAG 2.2 AA violations in ${theme} mode`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#certifications details.more-certificates summary").click();
    await page.locator("#skills details summary").click();
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    await testInfo.attach("axe-results", { body: JSON.stringify(results.violations, null, 2), contentType: "application/json" });
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target.join(" ")) }))).toEqual([]);
  });
}

test("resume page has no automatically detectable WCAG 2.2 AA violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./resume/");
  await expect(page.getByRole("region", { name: "Resume document" }).locator("canvas").first()).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target.join(" ")) }))).toEqual([]);
});

test("every heading level follows its parent without skipping", async ({ page }) => {
  await page.goto("./");
  const levels = await page.locator("main").evaluate(main => [...main.querySelectorAll("h1, h2, h3, h4, h5, h6")]
    .filter(heading => heading.checkVisibility() && !heading.closest("[aria-hidden='true'], details:not([open])"))
    .map(heading => Number(heading.tagName[1])));
  expect(levels[0]).toBe(1);
  for (let index = 1; index < levels.length; index++) expect(levels[index] - levels[index - 1]).toBeLessThanOrEqual(1);
  expect(levels.filter(level => level === 1)).toHaveLength(1);
});
