import { expect, test } from "@playwright/test";

test("experience aligns dates with employers and stacks them on a small screen", async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === "mobile";
  await page.setViewportSize(mobile ? { width: 375, height: 844 } : { width: 1440, height: 1080 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#experience");
  await page.evaluate(() => document.fonts.ready);

  const section = page.locator("#experience");
  await expect(section.getByRole("heading", { name: "Experience", exact: true })).toBeInViewport();
  const employers = section.getByRole("list", { name: "Employers" });
  const geometry = await employers.evaluate(list => {
    const bounds = (selector: string, parent: Element = list) => parent.querySelector(selector)!.getBoundingClientRect();
    const pairs = [...list.querySelectorAll(".experience-row:has(> .experience-date)")].map(row => {
      const title = bounds(".experience-name, h4", row);
      const date = bounds(".experience-date", row);
      return { titleBottom: title.bottom, dateTop: date.top, titleRight: title.right, dateLeft: date.left, dateRight: date.right };
    });
    const clipped = [...list.querySelectorAll("h3, h4, p")].some(node => {
      const rect = node.getBoundingClientRect();
      return node.scrollWidth > node.clientWidth + 1 || rect.left < 0 || rect.right > innerWidth;
    });
    return { pairs, right: list.getBoundingClientRect().right, clipped };
  });
  expect(geometry.pairs).toHaveLength(11);
  expect(geometry.clipped).toBe(false);
  for (const { titleBottom, dateTop, titleRight, dateLeft, dateRight } of geometry.pairs) {
    if (mobile) expect(dateTop).toBeGreaterThanOrEqual(titleBottom);
    else {
      expect(dateLeft).toBeGreaterThan(titleRight);
      expect(dateRight).toBeCloseTo(geometry.right, 0);
    }
  }

  for (const logo of await employers.locator("img").all()) {
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await section.screenshot({
    path: testInfo.outputPath("experience.png"),
    animations: "disabled",
    scale: "css",
    style: ".site-controls { visibility: hidden; }",
  });
});

test("experience follows the existing light and dark portfolio accents", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const role = page.locator("#experience").getByRole("heading", { name: "Data Engineer II", exact: true });
  await expect(role).toHaveCSS("color", "rgb(75, 156, 255)");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(role).toHaveCSS("color", "rgb(8, 105, 218)");
});
