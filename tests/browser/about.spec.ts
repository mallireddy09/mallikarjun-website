import { expect, test } from "@playwright/test";
import { measureContrast } from "./helpers/contrast";

for (const theme of ["dark", "light"]) {
  test(`About presents the narrative, CTA, and principles on the original background in ${theme} mode`, async ({ page, isMobile }, testInfo) => {
    await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(theme === "dark" ? "./#about" : "./");
    if (theme === "light") {
      await page.getByRole("button", { name: "Toggle theme" }).click();
      await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 252)");
    }

    const about = page.locator("#about");
    await about.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);

    await expect(about.getByRole("heading", { level: 2, name: "Building data infrastructure that runs without drama" })).toBeVisible();
    await expect(about.locator(".about-subtitle")).toHaveText("High-scale streaming and ML-ready data platforms");
    await expect(about.locator(".about-highlight")).toHaveText([
      "high-throughput systems",
      "trusted, production-ready infrastructure.",
    ]);
    await expect(about.locator(".about-pillar")).toHaveCount(0);
    await expect(about.locator(".highlights-card li")).toHaveCount(4);

    const cta = about.getByRole("link", { name: "View my work", exact: true });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "#projects");

    const background = await about.locator("> div").evaluate(root => {
      const style = getComputedStyle(root);
      return { backgroundColor: style.backgroundColor, backgroundImage: style.backgroundImage };
    });
    expect(background).toEqual({ backgroundColor: "rgba(0, 0, 0, 0)", backgroundImage: "none" });

    const columns = await about.locator(".about-grid").evaluate(grid =>
      getComputedStyle(grid).gridTemplateColumns.split(" ").length,
    );
    expect(columns).toBe(isMobile ? 1 : 2);

    if (!isMobile) {
      const alignment = await about.evaluate(section => {
        const heading = section.querySelector(".about-narrative h2")!.getBoundingClientRect();
        const ctaBox = section.querySelector(".about-cta a")!.getBoundingClientRect();
        const card = section.querySelector(".highlights-card")!.getBoundingClientRect();
        return { topDiff: Math.abs(card.top - heading.top), bottomDiff: Math.abs(card.bottom - ctaBox.bottom) };
      });
      expect(alignment.topDiff).toBeLessThanOrEqual(2);
      expect(alignment.bottomDiff).toBeLessThanOrEqual(2);
    }

    expect(await measureContrast(about.locator(".about-highlight").first(), "color", "body")).toBeGreaterThanOrEqual(4.5);
    expect(await measureContrast(cta, "color", "self")).toBeGreaterThanOrEqual(4.5);
    expect(await measureContrast(about.locator(".highlights-card h4").first(), "color", ".highlights-card")).toBeGreaterThanOrEqual(4.5);
    expect(await measureContrast(about.locator(".highlights-card li p").first(), "color", ".highlights-card")).toBeGreaterThanOrEqual(4.5);

    await about.screenshot({
      path: testInfo.outputPath(`about-${theme}.png`),
      scale: "css",
      animations: "disabled",
      style: ".skip-link:not(:focus) { visibility: hidden; }",
    });

    await cta.click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator("#projects")).toBeInViewport();
  });
}
