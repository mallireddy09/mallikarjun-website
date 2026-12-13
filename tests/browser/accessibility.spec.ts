import { expect, test } from "@playwright/test";

test("the first keyboard stop bypasses navigation and the focus ring survives project selection", async ({ browserName, page }) => {
  await page.goto("./");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeAttached();
  // WebKit on macOS uses Option+Tab for links with default keyboard navigation.
  await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  const filter = page.locator("#projects button").nth(1);
  await filter.focus();
  await page.keyboard.press("Space");
  await expect(filter).toHaveAttribute("aria-pressed", "true");
  await expect(filter).toHaveCSS("outline-style", "solid");
  await expect(filter).toBeInViewport();
  const decoration = page.locator("#projects h2 [aria-hidden=true]");
  expect(await decoration.evaluate(node => getComputedStyle(node, "::before").content)).toBe('"projects"');
});

test("all drawer stops remain visible and inside the dialog on a short screen", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const opener = page.getByRole("button", { name: "Open menu", exact: true });
  await opener.click();
  const drawer = page.getByRole("dialog", { name: "Site navigation" });
  await expect(drawer).toHaveAttribute("aria-modal", "true");
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  const stops = drawer.locator('a[href], input:visible, .site-controls button');
  const count = await stops.count();
  expect(count).toBeGreaterThanOrEqual(11);
  for (let i = 0; i < count; i++) {
    await expect(stops.nth(i)).toBeFocused();
    await expect(stops.nth(i)).toBeInViewport();
    await page.keyboard.press("Tab");
  }
  await expect(stops.first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(stops.last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
});

test("the site motion control pauses continuous content independently of the OS", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  await expect(page.locator("#site-sidebar")).toBeAttached();
  const opener = page.getByRole("button", { name: "Open menu", exact: true });
  const overlay = await opener.isVisible();
  if (overlay) await opener.click();
  const pause = page.getByRole("checkbox", { name: "Reduce motion" });
  await pause.check();
  await expect(page.locator(".typed-cursor")).toHaveCount(0);
  await expect(page.locator(".data-pulse").first()).toBeHidden();
  await expect(page.locator(".flow-packet")).toHaveCSS("animation-name", "none");
  if (!overlay) {
    await page.getByRole("button", { name: "Preview Uber" }).hover();
    await expect(page.locator(".uber-car")).toHaveCSS("animation-name", "none");
    await page.mouse.move(0, 0);
  }
  await pause.uncheck();
  await expect(page.locator(".typed-cursor")).toHaveCount(1);
  await pause.focus();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(pause).toHaveCount(0);
  if (overlay) await expect(page.getByRole("button", { name: "Close menu", exact: true })).toBeFocused();
  await expect(page.locator(".typed-cursor")).toHaveCount(0);
});

test("a tall example has a keyboard scroll target, and Escape returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 400 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const trigger = page.locator(".hero-art").getByRole("button", { name: "AI / ML" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "AI / ML" });
  const body = dialog.getByRole("region", { name: "AI / ML example details" });
  await expect(dialog.getByRole("button", { name: "Close example" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(body).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(() => body.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
