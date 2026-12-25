import { expect, test } from "@playwright/test";

const icons = [
  { id: "about", animation: "info-spin" }, { id: "experience", animation: "bag-open" },
  { id: "skills", animation: "bulb-light" }, { id: "projects", animation: "project-fan" },
  { id: "credentials", animation: "award-pop" }, { id: "contact", animation: "envelope-open" },
];

for (const theme of ["dark", "light"]) {
  test(`each navigation icon reacts to activation in ${theme} mode`, async ({ page, isMobile }) => {
    const errors: string[] = [];
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("./");
    const observed: string[] = [];
    await page.exposeFunction("recordNavigationAnimation", (id: string, animation: string) => observed.push(`${id}:${animation}`));
    await page.evaluate(() => document.addEventListener("animationstart", event => {
      const id = event.target instanceof Element ? event.target.closest("[data-icon]")?.getAttribute("data-icon") : null;
      if (id) void (window as unknown as { recordNavigationAnimation(id: string, animation: string): Promise<void> })
        .recordNavigationAnimation(id, event.animationName);
    }));
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    for (const { id, animation } of icons) {
      if (isMobile) {
        await page.evaluate(() => window.scrollBy(0, -96));
        await page.getByRole("button", { name: "Open menu", exact: true }).click();
        await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "false");
      }
      const link = page.locator(`#site-nav .nav-items a[href="#${id}"]`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      const icon = link.locator(".nav-icon");
      await expect.poll(() => observed).toContain(`${id}:${animation}`);
      if (isMobile) {
        await expect(page.locator("#site-nav")).toHaveAttribute("aria-hidden", "true");
      }
      await expect(icon).not.toHaveClass(/is-reacting/);
    }
    expect(errors).toEqual([]);
  });
}

test("keyboard activation replays an icon reaction and reduced motion bypasses it", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto("./");
  const projects = page.locator('#site-nav .nav-items a[href="#projects"]');
  await projects.focus();
  for (let run = 0; run < 2; run++) {
    await page.keyboard.press("Enter");
    await expect(projects.locator(".nav-icon")).toHaveClass(/is-reacting/);
    await expect(projects.locator(".nav-icon")).not.toHaveClass(/is-reacting/);
    await expect(projects).toBeFocused();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("Enter");
  await expect(projects.locator(".nav-icon")).not.toHaveClass(/is-reacting/);
  expect(await projects.locator(".nav-icon").evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
});
