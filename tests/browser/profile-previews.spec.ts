import { expect, test } from "@playwright/test";

const profiles = [
  { label: "GitHub", handle: "mallireddy09", destination: "github.com/mallireddy09", href: "https://github.com/mallireddy09" },
  { label: "LinkedIn", handle: "mallireddy09", destination: "www.linkedin.com/in/mallireddy09", href: "https://www.linkedin.com/in/mallireddy09/" },
  { label: "X (Twitter)", handle: "@MalliReddy09", destination: "x.com/mallireddy09", href: "https://x.com/mallireddy09" },
];

for (const theme of ["dark", "light"]) {
  test(`focused profile previews hide when their icons scroll offscreen in ${theme} mode`, async ({ page, isMobile }) => {
    test.skip(isMobile);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await page.goto("./");
      if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
      for (const profile of profiles) {
        const link = page.locator(".social").getByRole("link", { name: profile.label, exact: true });
        await page.keyboard.press("Tab");
        await link.focus();
        const preview = page.getByRole("tooltip").filter({ hasText: profile.destination });
        await expect(preview).toBeVisible();
        await page.locator("#projects").scrollIntoViewIfNeeded();
        await expect(link).toBeFocused();
        await expect(link).not.toBeInViewport();
        await expect(page.getByRole("tooltip")).toHaveCount(0);
        await link.scrollIntoViewIfNeeded();
        await expect(preview).toBeVisible();
        await link.blur();
        await expect(page.getByRole("tooltip")).toHaveCount(0);
      }
    }
  });

  test(`profile icons show their account previews in ${theme} mode`, async ({ page, isMobile, browserName }) => {
    test.skip(isMobile);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    const url = page.url();
    for (const profile of profiles) {
      const link = page.locator(".social").getByRole("link", { name: profile.label, exact: true });
      await link.hover();
      const preview = page.getByRole("tooltip").filter({ hasText: profile.destination });
      await expect(preview).toBeVisible();
      await expect(preview).toContainText("Mallikarjun Reddy");
      await expect(preview).toContainText(profile.handle);
      await preview.locator(".preview-portrait").evaluate((image: HTMLImageElement) => image.decode());
      const distinctContent = { GitHub: "he/him", LinkedIn: "500+ connections", "X (Twitter)": "Joined August 2018" };
      await expect(preview).toContainText(distinctContent[profile.label as keyof typeof distinctContent]);
      const bounds = (await preview.boundingBox())!;
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize()!.width);
      const icons = (await page.locator(".social").boundingBox())!;
      const nav = (await page.locator("#site-nav").boundingBox())!;
      expect(bounds.y).toBeGreaterThanOrEqual(nav.y + nav.height);
      expect(bounds.y + bounds.height <= icons.y - 4 || bounds.y >= icons.y + icons.height + 4).toBe(true);
      await expect(page.getByRole("tooltip")).toHaveCount(1);
      expect(await page.locator(".social a").evaluateAll(links => links.every(link => {
        const box = link.getBoundingClientRect();
        return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest("a") === link;
      }))).toBe(true);
      await page.locator('#site-nav .nav-items a[href="#about"]').click({ trial: true });
      expect(page.url()).toBe(url);
    }
    await page.mouse.move(0, 0);
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    expect(await page.locator(".social a").evaluateAll(links => links.map(link => link.getAttribute("aria-label") ?? link.textContent))).toEqual([
      "GitHub", "LinkedIn", "X (Twitter)", "Resume",
    ]);
    await page.locator(".social").getByRole("link", { name: "GitHub", exact: true }).focus();
    await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
    const linkedin = page.locator(".social").getByRole("link", { name: "LinkedIn", exact: true });
    await expect(linkedin).toBeFocused();
    const preview = page.getByRole("tooltip").filter({ hasText: "www.linkedin.com/in/mallireddy09" });
    await expect(preview).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(preview).toBeHidden();
    await expect(linkedin).toBeFocused();
    await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "false");
  });
}

test("a preview dismissed while its trigger is offscreen stays closed on return", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto("./");
  const link = page.locator(".social").getByRole("link", { name: "GitHub", exact: true });
  await page.keyboard.press("Tab");
  await link.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await expect(page.getByRole("tooltip")).toBeHidden();
  await link.blur();
  // Wait beyond the pointer grace period before the trigger returns to view.
  await page.waitForTimeout(250);
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeInViewport();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(page.getByRole("tooltip")).toHaveCount(0);
});

test("hover previews stay readable under the pointer and dismiss with Escape", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto("./");
  for (const name of ["GitHub", "Resume"]) {
    const link = page.locator(".social").getByRole("link", { name, exact: true });
    await expect(link).not.toHaveAttribute("aria-haspopup", "dialog");
    await link.hover();
    const tooltip = page.getByRole("tooltip");
    await tooltip.hover();
    await expect(tooltip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
  }
});

test("profile icons open their configured pages in a new tab", async ({ page, context, isMobile }) => {
  await context.route(url => profiles.some(profile => url.href === profile.href), route => route.fulfill({ contentType: "text/html", body: "<title>Profile destination</title>" }));
  await page.goto("./");
  let popupCount = 0;
  page.on("popup", () => popupCount++);
  for (const [index, profile] of profiles.entries()) {
    const link = page.locator(".social").getByRole("link", { name: profile.label, exact: true });
    await expect(link).toHaveAttribute("href", profile.href);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    if (!isMobile) {
      await page.mouse.move(0, 0);
      await link.hover();
      await expect(page.getByRole("tooltip").filter({ hasText: profile.destination })).toBeVisible();
    }
    if (isMobile) {
      await expect(link).toHaveAttribute("aria-haspopup", "dialog");
      await link.tap();
      await expect(page.getByRole("dialog", { name: `${profile.label} preview` })).toBeVisible();
      expect(context.pages()).toHaveLength(1);
      expect(popupCount).toBe(index);
    }
    const destination = isMobile ? page.getByRole("link", { name: `Open ${profile.label}`, exact: true }) : link;
    const [popup] = await Promise.all([page.waitForEvent("popup"), destination.click()]);
    await expect(popup).toHaveURL(profile.href);
    expect(popupCount).toBe(index + 1);
    expect(context.pages()).toHaveLength(2);
    await popup.close();
    expect(context.pages()).toHaveLength(1);
    if (isMobile) await page.getByRole("button", { name: "Close preview" }).click();
  }
});
