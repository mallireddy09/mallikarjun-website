import { expect, test } from "@playwright/test";
import { measureContrast as contrast } from "./helpers/contrast";

for (const theme of ["light", "dark"]) {
  test(`chart, PDF focus and primary actions keep contrast in ${theme} mode`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    await expect(page.locator("html")).toContainClass(`js ${theme}-theme`);
    await page.locator(".hero-art").getByRole("button", { name: "Analytics" }).click();
    const bars = page.locator('[aria-modal="true"] .chart-bar');
    await expect(bars).toHaveCount(7);
    for (const bar of await bars.all()) {
      expect(await contrast(bar, "backgroundColor", '[role="dialog"]')).toBeGreaterThanOrEqual(3);
    }
    await page.keyboard.press("Escape");
    const contactResume = page.locator(".contact-banner .contact-resume");
    await contactResume.scrollIntoViewIfNeeded();
    await expect(contactResume).toBeVisible();
    expect(await contrast(contactResume, "color")).toBeGreaterThanOrEqual(4.5);
    if (!isMobile) {
      await contactResume.hover();
      expect(await contrast(contactResume, "color")).toBeGreaterThanOrEqual(4.5);
    }
    for (const name of ["Resume", "Download Resume"]) {
      const link = name === "Resume"
        ? page.locator(".social").getByRole("link", { name, exact: true })
        : page.getByRole("link", { name, exact: true });
      if (name === "Resume") await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();
      expect(await contrast(link, "color")).toBeGreaterThanOrEqual(4.5);
      if (!isMobile) {
        await link.hover();
        await expect(link).toHaveCSS("opacity", "1");
        expect(await contrast(link, "color")).toBeGreaterThanOrEqual(4.5);
      }
      if (name === "Resume") await link.click();
    }
    const pdfLink = page.locator(".resume-pdf-link").first();
    await page.keyboard.press("Tab");
    await pdfLink.focus();
    await expect(pdfLink).toHaveCSS("outline-style", "solid");
    expect(await contrast(pdfLink, "outlineColor", "figure")).toBeGreaterThanOrEqual(3);
  });
}
