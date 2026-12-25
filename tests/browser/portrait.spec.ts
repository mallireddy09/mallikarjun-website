import { expect, test } from "@playwright/test";

for (const theme of ["dark", "light"]) {
  test(`MR brand mark loads cleanly and navigates home in ${theme} mode`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("./#projects");
    await expect(page.locator("#projects")).toBeInViewport();
    const mark = page.locator("#site-nav .brand-mark-link");
    if (isMobile) {
      const menu = page.getByRole("button", { name: "Open menu", exact: true });
      await expect(async () => {
        await page.evaluate(() => window.scrollBy(0, -96));
        await expect(menu).toBeInViewport();
      }).toPass();
    }
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    if (isMobile) await page.getByRole("button", { name: "Open menu", exact: true }).click();
    await expect(page.locator("#site-nav")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
    const loaded = await mark.locator("img").evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return {
        naturalWidth: image.naturalWidth,
        src: image.src,
        width: image.getBoundingClientRect().width,
        height: image.getBoundingClientRect().height,
      };
    });
    expect(loaded.naturalWidth).toBeGreaterThan(0);
    expect(loaded.src).toContain("/mallireddy09/favicon-mr.svg");
    expect(loaded.width).toBeGreaterThanOrEqual(40);
    expect(loaded.height).toBeGreaterThanOrEqual(40);
    await mark.click();
    await expect(page).toHaveURL(/#home$/);
    if (isMobile) await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "true");
  });
}

test("MR brand mark supports keyboard activation and reduced motion", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#about");
  const mark = page.locator("#site-nav .brand-mark-link");
  await mark.focus();
  await expect(mark).toBeFocused();
  await expect(mark).toHaveCSS("transform", "none");
  await page.keyboard.press("Enter");
  await expect(mark).toBeFocused();
  await expect(page).toHaveURL(/#home$/);
});
