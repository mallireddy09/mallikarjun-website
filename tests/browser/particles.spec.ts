import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("an unavailable decorative chunk does not prevent interaction with the portfolio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route(/\/assets\/Particle-[^/]+\.js$/, route => route.abort("failed"));
  const reported = page.waitForEvent("console", message =>
    message.type() === "error" && message.text().includes("Could not load the particle background"));
  await page.goto("./");
  await reported;
  await expect(page.locator("#tsparticles canvas")).toHaveCount(0);
  await expect(page.locator("main h1")).toBeVisible();
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toContainClass("light-theme");
  expect(errors).toEqual([]);
});

test("particle background renders after initialization and theme changes", async ({ page }) => {
  const errors: string[] = [];
  const scripts = new Set<string>();
  const html = await readFile(new URL("../../build/index.html", import.meta.url), "utf8");
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith(".js") && !html.includes(path)) scripts.add(path);
  });
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const canvas = page.locator("#tsparticles canvas");
  for (const theme of ["dark-theme", "light-theme", "dark-theme"]) {
    if (!(await page.locator("html").getAttribute("class"))?.includes(theme)) {
      await page.getByRole("button", { name: "Toggle theme" }).click();
    }
    await expect(canvas).toHaveCount(1);
    await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
      // v4 can transfer its canvas to OffscreenCanvas; sample a copy of the image.
      const copy = document.createElement("canvas");
      copy.width = element.width;
      copy.height = element.height;
      const context = copy.getContext("2d")!;
      context.drawImage(element, 0, 0);
      const pixels = context.getImageData(0, 0, copy.width, copy.height).data;
      return pixels.some((value, index) => index % 4 === 3 && value > 0);
    })).toBe(true);
  }
  // A plugin waterfall can outlive the homepage when a visitor opens and reloads Resume.
  expect([...scripts]).toEqual([expect.stringMatching(/\/assets\/Particle-[^/]+\.js$/)]);
  expect(errors).toEqual([]);
});
