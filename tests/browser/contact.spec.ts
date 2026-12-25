import { expect, test } from "@playwright/test";
import { prepareClipboard } from "./clipboard";

test("contact uses clean token surfaces in both dark and light themes", async ({ page }) => {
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
  await expect(banner).toHaveCSS("background-color", "rgb(233, 241, 251)");
  await expect(banner).toHaveCSS("background-image", "none");
  await expect(heading).toHaveCSS("color", "rgb(15, 28, 46)");
});

test("copy confirmation expires after ten seconds and desktop heading and subtitle stay single-line", async ({ page, context, browserName, isMobile }) => {
  await prepareClipboard(context, browserName);
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install();
  await page.goto("./");
  const banner = page.locator(".contact-banner");
  await banner.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  await expect(banner.getByRole("link", { name: /say hello/i })).toHaveCount(0);

  const emailLink = banner.locator('a[href^="mailto:"]');
  const copy = banner.getByRole("button", { name: "Copy email", exact: true });
  await expect(emailLink).toBeVisible();
  if (!isMobile) {
    const lineCount = (node: HTMLElement) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.getClientRects().length;
    };
    const [headingLines, subtitleLines, emailBox, copyBox] = await Promise.all([
      banner.locator("h2").evaluate(lineCount),
      banner.locator(".contact-subtitle").evaluate(lineCount),
      emailLink.boundingBox(),
      copy.boundingBox(),
    ]);
    expect(headingLines).toBe(1);
    expect(subtitleLines).toBe(1);
    expect(emailBox!.x + emailBox!.width).toBeLessThanOrEqual(copyBox!.x);
  }

  await copy.click();
  const copied = page.getByRole("button", { name: "Email copied", exact: true });
  await expect(copied).toBeVisible();
  await expect(copied).toHaveCSS("background-image", "none");
  await page.clock.fastForward(9_000);
  await expect(page.getByRole("button", { name: "Email copied", exact: true })).toBeVisible();
  await page.clock.fastForward(1_000);
  await expect(page.getByRole("button", { name: "Copy email", exact: true })).toBeVisible();
});

test("contact banner includes Resume logo+label and GitHub, LinkedIn, and X links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const banner = page.locator(".contact-banner");
  await banner.scrollIntoViewIfNeeded();

  expect(await banner.locator(".contact-links a").evaluateAll(links =>
    links.map(link => link.getAttribute("aria-label") ?? link.textContent),
  )).toEqual(["GitHub", "LinkedIn", "X (Twitter)", "Resume"]);

  const resume = banner.getByRole("link", { name: "Resume", exact: true });
  await expect(resume).toBeVisible();
  await expect(resume).toHaveText("Resume");
  await expect(resume).toHaveAttribute("href", "/mallireddy09/resume/");
  await expect(resume.locator("img")).toHaveAttribute("src", /resume-clear-3d\.webp$/);

  for (const [label, href] of [
    ["GitHub", "https://github.com/mallireddy09"],
    ["LinkedIn", "https://www.linkedin.com/in/mallireddy09/"],
    ["X (Twitter)", "https://x.com/mallireddy09"],
  ] as const) {
    const link = banner.getByRole("link", { name: label, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", href);
    await expect(link.locator("img")).toBeVisible();
  }

  await resume.click();
  await expect(page).toHaveURL(/\/mallireddy09\/resume\/$/);
});
