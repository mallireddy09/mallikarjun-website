import { expect, test } from "@playwright/test";

const timelines = [
  { id: "experience", title: "Experience", list: "Employers", dates: 6 },
  { id: "education", title: "Education", list: "Schools", dates: 2 },
];

for (const timeline of timelines) {
  test(`${timeline.title} aligns dates with ${timeline.list.toLowerCase()} and stacks them on a small screen`, async ({ page, isMobile }, testInfo) => {
    await page.setViewportSize(isMobile ? { width: 375, height: 844 } : { width: 1440, height: 1080 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`./#${timeline.id}`);
    await page.evaluate(() => document.fonts.ready);

    const section = page.locator(`#${timeline.id}`);
    await expect(section.getByRole("heading", { name: timeline.title, exact: true })).toBeInViewport();
    const entries = section.getByRole("list", { name: timeline.list });
    const geometry = await entries.evaluate(list => {
      const measure = (row: Element, selector: string) => {
        const { top, bottom, left, right } = row.querySelector(selector)!.getBoundingClientRect();
        return { top, bottom, left, right };
      };
      const pairs = [...list.querySelectorAll(".timeline-row:has(.timeline-date)")].map(row => ({
        title: measure(row, ".timeline-name, h4"),
        date: measure(row, ".timeline-meta, .timeline-date"),
      }));
      const clipped = [...list.querySelectorAll("h3, h4, p")].some(node => {
        const rect = node.getBoundingClientRect();
        return node.scrollWidth > node.clientWidth + 1 || rect.left < 0 || rect.right > innerWidth;
      });
      return { pairs, right: list.getBoundingClientRect().right, clipped };
    });
    expect(geometry.pairs).toHaveLength(timeline.dates);
    expect(geometry.clipped).toBe(false);
    for (const { title, date } of geometry.pairs) {
      if (isMobile) expect(date.top).toBeGreaterThanOrEqual(title.bottom);
      else {
        expect(date.left).toBeGreaterThan(title.right);
        expect(date.right).toBeCloseTo(geometry.right, 0);
        expect(date.top).toBeLessThan(title.bottom);
        expect(date.bottom).toBeGreaterThan(title.top);
      }
    }

    for (const logo of await entries.locator("img").all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect.poll(() => logo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await section.screenshot({
      path: testInfo.outputPath(`${timeline.id}.png`),
      animations: "disabled",
      scale: "css",
      style: ".site-controls { visibility: hidden; }",
    });
  });
}

test("experience date disclosures work by keyboard and touch without hiding role descriptions", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#experience");
  const section = page.locator("#experience");
  const trigger = section.getByRole("button", { name: /exact dates for University at Buffalo/ });
  const date = section.getByText("Oct 7, 2023 – Feb 23, 2024", { exact: true });
  const note = section.getByText("Student Assistant (Campus Dining & Shops)", { exact: true });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(date).toHaveCount(0);
  await expect(note).toBeVisible();

  if (isMobile) await trigger.tap();
  else await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(date).toBeVisible();
  await expect(section.getByText("Break between roles: Feb 24, 2024 – Aug 25, 2024")).toBeVisible();

  if (isMobile) await trigger.tap();
  else await trigger.press("Space");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(date).toHaveCount(0);
  await expect(note).toBeVisible();
});

for (const { name, width, height, compact } of [
  { name: "small phone", width: 320, height: 568, compact: true },
  { name: "large iPhone portrait", width: 430, height: 739, compact: true },
  { name: "phone landscape", width: 814, height: 380, compact: true },
  { name: "narrow iPad Split View", width: 620, height: 1194, compact: true },
  { name: "full-width iPad portrait", width: 834, height: 1194, compact: false },
]) {
  test(`expanded Experience dates and tap targets on ${name}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "Requires a touch pointer");
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./#experience");
    const section = page.locator("#experience");
    const trigger = section.getByRole("button", { name: /exact dates for University at Buffalo/ });
    await expect(trigger).toHaveCSS("min-height", compact ? "44px" : "28px");
    const range = trigger.locator("..");
    await expect(range).toHaveCSS("text-align", "right");
    await trigger.tap();

    const exact = section.getByText("Oct 7, 2023 – Feb 23, 2024", { exact: true });
    await expect(exact).toHaveCSS("text-align", compact ? "left" : "right");
    const { date, title } = await exact.evaluate(node => {
      const bounds = (element: Element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return { date: bounds(node), title: bounds(node.previousElementSibling!) };
    });
    if (compact) {
      expect(date.left).toBeCloseTo(title.left, 0);
      expect(date.top).toBeGreaterThanOrEqual(title.bottom);
    } else {
      expect(date.left).toBeGreaterThan(title.right);
      expect(date.top).toBeLessThan(title.bottom);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("education and experience follow the existing light and dark portfolio accents", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const role = page.locator("#experience").getByRole("heading", { name: "Data Engineer II", exact: true });
  const degree = page.locator("#education").getByRole("heading", { name: "Master of Science in Data Science", exact: true });
  const experienceSurface = page.locator("#experience > div");
  await expect(role).toHaveCSS("color", "rgb(75, 156, 255)");
  await expect(degree).toHaveCSS("color", "rgb(75, 156, 255)");
  await expect(experienceSurface).toHaveCSS("background-color", "rgb(10, 10, 15)");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(role).toHaveCSS("color", "rgb(8, 105, 218)");
  await expect(degree).toHaveCSS("color", "rgb(8, 105, 218)");
  await expect(experienceSurface).toHaveCSS("background-color", "rgb(248, 249, 252)");
});
