import { expect, test } from "@playwright/test";
import { prepareClipboard } from "./clipboard";

const sections = ["home", "about", "experience", "skills", "projects", "credentials", "contact"];
const navSections = sections.filter(id => id !== "home");
const themeWidths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const breakpointWidths = [400, 401, 480, 481, 650, 651, 800, 801, 900, 1200, 1201];

for (const width of [...themeWidths, ...breakpointWidths]) {
  const themes = themeWidths.includes(width) ? ["dark", "light"] : ["dark"];
  for (const theme of themes) test(`section order and layout at ${width}px in ${theme} mode`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    await expect(page.locator("html")).toContainClass(`${theme}-theme`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".portfolio-section")).toHaveCount(sections.length);
    expect(await page.locator(".portfolio-section").evaluateAll(nodes => nodes.map(node => node.id))).toEqual(sections);
    await expect(page.locator("#site-nav .brand-mark-link")).toHaveAttribute("href", "#home");
    expect(await page.locator("#site-nav .nav-items a").evaluateAll(nodes => nodes.map(node => node.getAttribute("href")?.slice(1)))).toEqual(navSections);
    for (const section of sections) {
      await page.locator(`#${section}`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${section}`).getByRole("heading").first()).toBeVisible();
    }
    const geometry = await page.evaluate(() => {
      const sections = [...document.querySelectorAll<HTMLElement>(".portfolio-section")].map(element => {
        const rect = element.getBoundingClientRect();
        return { id: element.id, top: rect.top + scrollY, bottom: rect.bottom + scrollY, width: rect.width };
      });
      const overflow = [...document.querySelectorAll<HTMLElement>("main :is(h1, h2, h3, h4, p, button, summary, .grid-item, .gallery-item, .stage-tabs, .contact-banner, .timeline-meta, .timeline-name)")].filter(element => {
        if (!element.checkVisibility() || element.closest('[aria-hidden="true"]') || element.classList.contains("copy-status")) return false;
        const rect = element.getBoundingClientRect();
        // Section titles intentionally draw a decorative underline wider than the text.
        const contentOverflow = element.tagName !== "H2" && element.scrollWidth > element.clientWidth + 2;
        return rect.left < -1 || rect.right > innerWidth + 1 || contentOverflow;
      }).map(element => ({ tag: element.tagName, class: element.className, text: element.textContent?.slice(0, 70), width: element.clientWidth, scrollWidth: element.scrollWidth }));
      const overlappingLabels = [...document.querySelectorAll(".stage-tabs button")].flatMap(button => {
        const label = button.querySelector(".stage-name")!;
        const range = document.createRange();
        range.selectNodeContents(label);
        const text = range.getBoundingClientRect();
        const arrow = button.querySelector(".stage-arrow")!.getBoundingClientRect();
        return text.right > arrow.left + 1 && text.bottom > arrow.top && text.top < arrow.bottom
          ? [{ label: label.textContent, overlapPixels: text.right - arrow.left }] : [];
      });
      const clippedDiagramLabels = [...document.querySelectorAll<SVGGElement>(".pipeline-node")].flatMap(node => {
        const label = node.querySelector("text")!;
        const bounds = label.getBBox();
        const cardWidth = Number(node.querySelector(".node-face")!.getAttribute("width"));
        return bounds.x + bounds.width > cardWidth - 8 ? [label.textContent] : [];
      });
      return { sections, overflow, overlappingLabels, clippedDiagramLabels, documentWidth: document.documentElement.scrollWidth, viewportWidth: innerWidth };
    });
    await testInfo.attach("layout-measurements", { body: JSON.stringify(geometry, null, 2), contentType: "application/json" });
    await page.screenshot({ path: testInfo.outputPath(`layout-${theme}-${width}.png`), fullPage: true, animations: "disabled", scale: "css" });
    expect.soft(geometry.documentWidth).toBeLessThanOrEqual(width);
    expect.soft(geometry.overflow).toEqual([]);
    expect.soft(geometry.overlappingLabels).toEqual([]);
    expect.soft(geometry.clippedDiagramLabels).toEqual([]);
    for (let index = 0; index < geometry.sections.length; index++) {
      expect.soft(geometry.sections[index].width).toBeGreaterThan(0);
      if (index) expect.soft(geometry.sections[index].top).toBeGreaterThanOrEqual(geometry.sections[index - 1].bottom - 1);
    }
  });
}

test("double-size text leaves headings and experience dates readable on narrow screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator("#experience .timeline-heading")).toHaveCount(6);
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await document.fonts.ready;
  });
  for (const width of [320, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 640 });
    const issues = await page.evaluate(() => {
      const clipped = [...document.querySelectorAll<HTMLElement>("h1, #credentials h2, .highlights-card :is(h4, p), #experience :is(h3, h4, p, button)")].some(el =>
        el.checkVisibility() && (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 1));
      const overlap = [...document.querySelectorAll("#experience .timeline-heading")].some(row => {
        const name = row.querySelector(".timeline-name")!.getBoundingClientRect();
        const date = row.querySelector(".timeline-meta")!.getBoundingClientRect();
        return !name.width || (name.right > date.left && name.bottom > date.top && date.bottom > name.top);
      });
      return { clipped, overlap };
    });
    expect(issues, `${width}px`).toEqual({ clipped: false, overlap: false });
  }
});

test("enlarged desktop text keeps Skills selected and the stage labels clear of arrows", async ({ page, isMobile }) => {
  test.skip(isMobile, "Requires the horizontal desktop navigation bar");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1201, height: 900 });
  await page.goto("./");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const skills = page.locator('#site-nav a[href="#skills"]');
  await skills.click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(skills).toHaveAttribute("aria-current", "location");
  for (const width of [1201, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.locator(".stage-name").evaluateAll(labels =>
      labels.filter(label => label.scrollWidth > label.clientWidth + 1).map(label => label.textContent));
    expect(clipped, `${width}px`).toEqual([]);
  }
});

test("the resume toolbar fits a narrow screen with double-size text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("./resume/");
  await expect(page.getByRole("link", { name: "Download Resume" })).toBeVisible();
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await document.fonts.ready;
  });
  // This header sits inside main, so it isn't the document's banner landmark.
  const toolbar = page.locator(".resume-topbar");
  await expect(toolbar.getByRole("link")).toHaveCount(2);
  for (const link of await toolbar.getByRole("link").all()) {
    await expect(link).toBeInViewport({ ratio: 1 });
    expect(await link.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
});

test("all navigation links, horizontal desktop bar, mobile drawer keyboard behavior, and theme switching", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  if (!isMobile) {
    const geometry = await page.locator("#site-nav").evaluate(bar => {
      const box = bar.getBoundingClientRect();
      const links = [...bar.querySelectorAll<HTMLElement>(".nav-items a")].map(a => a.getBoundingClientRect());
      const sameRow = links.every(rect => Math.abs(rect.top - links[0].top) <= 2);
      const increasingX = links.every((rect, i) => i === 0 || rect.left >= links[i - 1].right - 1);
      return { width: box.width, height: box.height, sameRow, increasingX };
    });
    expect(geometry.width).toBeGreaterThan(geometry.height);
    expect(geometry.sameRow).toBe(true);
    expect(geometry.increasingX).toBe(true);
  }
  for (const id of sections) {
    // Reveal the floating menu before opening it after navigating down the page on mobile.
    const controls = page.locator(".site-controls");
    if (await controls.count() && await controls.evaluate(element => element.classList.contains("is-hidden"))) {
      await page.evaluate(() => window.scrollBy(0, -96));
      await expect(page.locator(".ham-burger-menu")).toHaveCSS("opacity", "1");
    }
    const open = page.getByRole("button", { name: "Open menu", exact: true });
    if (await open.isVisible()) await open.click();
    const link = id === "home"
      ? page.locator("#site-nav .brand-mark-link")
      : page.locator(`#site-nav .nav-items a[href="#${id}"]`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  if (isMobile) {
    await page.evaluate(() => window.scrollBy(0, -96));
    await expect(page.locator(".theme-toggle-btn")).toHaveCSS("opacity", "1");
  }
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toContainClass("light-theme");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 252)");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toContainClass("dark-theme");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(10, 10, 15)");
  const open = page.getByRole("button", { name: "Open menu", exact: true });
  if (await open.isVisible()) {
    await open.click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#site-nav")).toHaveAttribute("inert", "");
    await expect(open).toBeFocused();
  }
});

test("Credentials stays selected when a tall viewport clamps the scroll jump", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  const height = await page.locator("#credentials").evaluate(section =>
    Math.ceil(document.documentElement.scrollHeight - (section.getBoundingClientRect().top + scrollY) +
      parseFloat(getComputedStyle(section).scrollMarginTop) + 60),
  );
  await page.setViewportSize({ width: 1440, height });

  const credentials = page.locator('#site-nav a[href="#credentials"]');
  await credentials.click();
  await expect(page).toHaveURL(/#credentials$/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThanOrEqual(1);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(credentials).toHaveAttribute("aria-current", "location");
});

test("short portrait and landscape screens keep lower menu links reachable", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.goto("./");
    await page.getByRole("button", { name: "Open menu", exact: true }).click();
    const contactLink = page.locator('#site-nav .nav-items a[href="#contact"]');
    await contactLink.scrollIntoViewIfNeeded();
    await expect(contactLink).toBeInViewport();
    await page.screenshot({ path: testInfo.outputPath(`menu-${viewport.width}-${viewport.height}.png`), scale: "css" });
    await contactLink.click();
    await expect(page.locator("#contact")).toBeInViewport();
    await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
  }
});

test("project filters, pipeline keyboard tabs, skill links, and copy email", async ({ page, context, browserName }) => {
  await prepareClipboard(context, browserName);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const filters = page.locator("#projects button[aria-pressed]");
  const allCount = await page.locator("#projects .grid-item").count();
  for (const filter of await filters.all()) {
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    expect(await page.locator("#projects .grid-item").count()).toBeGreaterThan(0);
  }
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator("#projects .grid-item")).toHaveCount(allCount);
  const tabs = page.getByRole("tab");
  for (let index = 0; index < 4; index++) {
    await tabs.nth(index).click();
    await expect(tabs.nth(index)).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", `stage-${index}`);
  }
  await page.keyboard.press("Home");
  await expect(tabs.first()).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.last()).toBeFocused();
  await expect(page.locator("#skills .skill-matrix a:visible")).toHaveCount(38);
  await expect(page.locator("#skills summary")).toHaveCount(0);
  await page.getByRole("button", { name: "Copy email", exact: true }).click();
  await expect(page.getByRole("button", { name: "Email copied" })).toBeVisible();
  const address = await page.locator('a[href^="mailto:"]').getAttribute("href");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address?.slice(7));
});

test("layout survives desktop-to-phone resize and back", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("./");
  await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator("#site-nav")).toHaveClass(/site-topbar/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "true");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await expect(page.locator("body")).toHaveClass("nav-open");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("body")).not.toHaveClass("nav-open");
  await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator("#site-nav")).toHaveClass(/site-topbar/);
});
