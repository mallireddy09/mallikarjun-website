import { expect, test } from "@playwright/test";

test("contact matches the dark portfolio surface while keeping its light theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const banner = page.locator(".contact-banner");
  const heading = banner.getByRole("heading");
  const copy = banner.getByRole("button", { name: "Copy email" });

  await expect(banner).toHaveCSS("background-color", "rgb(18, 18, 26)");
  await expect(banner).toHaveCSS("background-image", "none");
  await expect(banner.getByText(/Have a data challenge/)).toHaveCSS("color", "rgb(164, 172, 196)");
  await expect(heading).toHaveCSS("color", "rgb(232, 232, 240)");
  await expect(copy).toHaveCSS("background-color", "rgb(10, 10, 15)");
  await expect(copy).toHaveCSS("color", "rgb(232, 232, 240)");

  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(banner).toHaveCSS("background-image", /linear-gradient/);
  await expect(heading).toHaveCSS("color", "rgb(9, 13, 21)");
});

test("copy confirmation expires after ten seconds and hello animation respects reduced motion", async ({ page, context, browserName }) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.install();
  await page.goto("./");
  const hello = page.getByRole("link", { name: "Say hello", exact: true });
  const arrow = hello.locator("span");
  await hello.scrollIntoViewIfNeeded();
  await expect(arrow).toHaveCSS("animation-name", "none");
  await hello.focus();
  await expect(arrow).toHaveCSS("animation-name", "hello-arrow-nudge");
  await page.getByRole("button", { name: "Copy email", exact: true }).click();
  const copied = page.getByRole("button", { name: "Email copied", exact: true });
  await expect(copied).toBeVisible();
  await expect(copied).toHaveCSS("background-image", "none");
  await page.clock.fastForward(9_000);
  await expect(page.getByRole("button", { name: "Email copied", exact: true })).toBeVisible();
  await page.clock.fastForward(1_000);
  await expect(page.getByRole("button", { name: "Copy email", exact: true })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(arrow).toHaveCSS("animation-name", "none");
});
