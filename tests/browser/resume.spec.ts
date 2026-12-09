import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

function hasDocumentInk(sheet: HTMLCanvasElement | HTMLImageElement) {
  const canvas = sheet instanceof HTMLCanvasElement ? sheet : document.createElement("canvas");
  if (sheet instanceof HTMLImageElement) {
    canvas.width = sheet.naturalWidth;
    canvas.height = sheet.naturalHeight;
    canvas.getContext("2d")!.drawImage(sheet, 0, 0);
  }
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
  return pixels.some((value, index) => index % 4 === 0 && value < 128 && pixels[index + 3] > 0);
}

test("the production build includes standalone Resume and 404 entries with their own metadata", async ({ isMobile }) => {
  test.skip(isMobile);
  const root = new URL("../../build/", import.meta.url);
  const [home, resume, missing] = await Promise.all([
    readFile(new URL("index.html", root), "utf8"),
    readFile(new URL("resume/index.html", root), "utf8"),
    readFile(new URL("404.html", root), "utf8"),
  ]);
  expect(missing).toBe(home);
  expect(resume).toContain("<title>Resume | Mallikarjun Reddy Reddy</title>");
  expect(resume).toContain('<link rel="canonical" href="https://mallireddy09.github.io/mallireddy09/resume/"/>');
  expect(resume).toContain('<meta property="og:url" content="https://mallireddy09.github.io/mallireddy09/resume/">');
  const strip = (html: string) => html.replace(/<title>[^<]*<\/title>|<meta (name|property)="(description|og:title|og:description|og:url|twitter:title)" content="[^"]*">|<link rel="canonical"[^>]*>/g, "");
  expect(strip(resume)).toBe(strip(home));
  expect(resume).toContain('http-equiv="Content-Security-Policy"');
  expect(resume).toMatch(/<script type="module"[^>]+src="\/mallireddy09\/assets\//);
});

test("resume icon previews the first PDF page on hover and keyboard focus", async ({ page, isMobile }, testInfo) => {
  test.skip(isMobile);
  const pdfRequests: string[] = [];
  page.on("request", request => {
    if (/\.pdf$|\/pdf(?:\.worker)?[-.]/.test(new URL(request.url()).pathname)) pdfRequests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const resume = page.getByRole("link", { name: "View résumé", exact: true });
  expect(pdfRequests).toEqual([]);

  await resume.hover();
  const preview = page.getByRole("tooltip").filter({ hasText: "First page" });
  const sheet = preview.getByRole("img", { name: "First page of the resume" });
  await expect(sheet).toBeVisible();
  const aspectRatio = await sheet.evaluate(async (image: HTMLImageElement) => {
    await image.decode();
    return image.naturalHeight / image.naturalWidth;
  });
  expect(aspectRatio).toBeCloseTo(841.89 / 595.276, 2);
  expect(await sheet.evaluate(hasDocumentInk)).toBe(true);
  await expect(preview.getByRole("img")).toHaveCount(1);
  await expect(preview.getByRole("link")).toHaveCount(0);
  const bounds = (await preview.boundingBox())!;
  const icons = (await page.locator(".social").boundingBox())!;
  expect(bounds.y + bounds.height <= icons.y - 4 || bounds.y >= icons.y + icons.height + 4).toBe(true);
  await preview.screenshot({ path: testInfo.outputPath("resume-hover.png"), animations: "disabled", scale: "css" });

  await page.mouse.move(0, 0);
  await expect(preview).toBeHidden();
  await resume.hover();
  await expect(sheet).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(preview).toBeHidden();
  await page.keyboard.press("Tab");
  await resume.focus();
  await expect(preview).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview).toBeHidden();
  await expect(resume).toBeFocused();
  expect(pdfRequests).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/mallireddy09\/resume\/$/);
});

test("opening Resume and returning preserves the theme and desktop drawer without reloading", async ({ page, isMobile }) => {
  let documentRequests = 0;
  page.on("request", request => {
    if (request.isNavigationRequest() && request.resourceType() === "document") documentRequests++;
  });
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const html = page.locator("html");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(html).toHaveClass("light-theme");
  if (!isMobile) await page.getByRole("button", { name: "Close menu", exact: true }).click();

  const resume = page.getByRole("link", { name: "View résumé", exact: true });
  if (isMobile) await resume.tap(); else await resume.click();
  await expect(page).toHaveURL(/\/mallireddy09\/resume\/$/);
  await expect(html).toHaveClass("light-theme");

  await page.getByRole("link", { name: "Back to portfolio" }).click();
  await expect(page).toHaveURL(/\/mallireddy09\/$/);
  await expect(html).toHaveClass("light-theme");
  if (!isMobile) await expect(page.locator("#site-sidebar")).toHaveAttribute("aria-hidden", "true");
  expect(documentRequests).toBe(1);
});

test("resume logo opens the full document and downloads the exact original PDF", async ({ page, context, isMobile }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("./");
  const resume = page.getByRole("link", { name: "View résumé", exact: true });
  await expect(resume).toHaveAttribute("href", "/mallireddy09/resume/");
  if (isMobile) await resume.tap(); else await resume.click();
  await expect(page).toHaveURL(/\/mallireddy09\/resume\/$/);
  expect(context.pages()).toHaveLength(1);

  // Reload the shareable document URL independently of the homepage.
  expect((await page.reload())?.status()).toBe(200);
  await expect(page).toHaveTitle("Resume | Mallikarjun Reddy Reddy");
  const document = page.getByRole("region", { name: "Resume document" });
  await expect(document.getByRole("figure")).toHaveCount(3);
  await expect(document.getByRole("figure", { name: "Resume page 1" })).toContainText("NVIDIA Corporation");
  await expect(document.getByRole("figure", { name: "Resume page 2" })).toContainText("IGATE Solutions LLC");
  await expect(document.getByRole("figure", { name: "Resume page 3" })).toContainText("Google Cloud Certified");
  for (const canvas of await document.locator("canvas").all()) {
    expect(await canvas.evaluate(hasDocumentInk)).toBe(true);
    const box = (await canvas.boundingBox())!;
    expect(box.height / box.width).toBeCloseTo(841.89 / 595.276, 2);
    const { width, height, dpr } = await canvas.evaluate((sheet: HTMLCanvasElement) => ({
      width: sheet.width, height: sheet.height, dpr: Math.min(window.devicePixelRatio, 2),
    }));
    expect(width).toBe(Math.ceil(Math.min(box.width, 860) * dpr));
    expect(height / width).toBeCloseTo(841.89 / 595.276, 2);
    if (isMobile) {
      const previousWidth = 860 * dpr;
      const previousPixels = previousWidth * Math.ceil(previousWidth * 841.89 / 595.276);
      expect(width * height).toBeLessThan(previousPixels / 2);
    }
  }
  expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  const downloadLink = page.getByRole("link", { name: "Download Resume" });
  const box = (await downloadLink.boundingBox())!;
  expect(box.x).toBeGreaterThan(page.viewportSize()!.width / 2);
  expect(box.y).toBeLessThan(60);
  const [download] = await Promise.all([page.waitForEvent("download"), downloadLink.click()]);
  expect(download.suggestedFilename()).toBe("Mallikarjun_Reddy_Reddy_Resume.pdf");
  const [actual, original] = await Promise.all([
    readFile(await download.path()),
    readFile(new URL("../../src/data/Mallikarjun_Resume.pdf", import.meta.url)),
  ]);
  expect(actual.equals(original)).toBe(true);
  await expect(page.locator(".resume-topbar").getByRole("link")).toHaveCount(2);
  expect(errors).toEqual([]);

  await page.getByRole("link", { name: "Back to portfolio" }).click();
  await expect(page).toHaveURL(/\/mallireddy09\/$/);
  await expect(resume).toBeVisible();
});

test("a wider viewport upgrades the canvas and preserves the print layout", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.setViewportSize({ width: 400, height: 800 });
  await page.goto("./resume/");
  const sheets = page.getByRole("region", { name: "Resume document" }).getByRole("figure");
  await expect(sheets).toHaveCount(3);
  const firstCanvas = sheets.first().locator("canvas");
  const originalWidth = await firstCanvas.evaluate(canvas => (canvas as HTMLCanvasElement).width);

  await page.setViewportSize({ width: 1_100, height: 800 });
  await expect.poll(() => firstCanvas.evaluate(canvas => (canvas as HTMLCanvasElement).width)).toBe(860);
  expect(860).toBeGreaterThan(originalWidth);
  expect(await firstCanvas.evaluate(hasDocumentInk)).toBe(true);

  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("link", { name: "Download Resume" })).toBeHidden();
  await expect(sheets).toHaveCount(3);
  await expect(sheets.first()).toHaveCSS("break-inside", "avoid");
  await expect(sheets.nth(1)).toHaveCSS("break-before", "page");
  await expect(sheets.nth(2)).toHaveCSS("break-before", "page");
});

test("the links printed on the resume can be opened by mouse, touch, and keyboard", async ({ page, context, isMobile }) => {
  const linkedinUrl = "https://www.linkedin.com/in/mallireddy09/";
  await context.route(linkedinUrl, route => route.fulfill({ contentType: "text/html", body: "<title>LinkedIn</title>" }));
  await page.goto("./resume/");
  const firstSheet = page.getByRole("figure", { name: "Resume page 1" });
  const linkedin = firstSheet.getByRole("link", { name: "LinkedIn" });
  await expect(linkedin).toHaveAttribute("href", linkedinUrl);
  const [profile] = await Promise.all([
    page.waitForEvent("popup"),
    isMobile ? linkedin.tap() : linkedin.click(),
  ]);
  await expect(profile).toHaveURL(linkedinUrl);
  await profile.close();

  const portfolio = firstSheet.getByRole("link", { name: "Portfolio" });
  await expect(portfolio).toHaveAttribute("href", "/mallireddy09/");
  if (isMobile) {
    await portfolio.tap();
  } else {
    await portfolio.focus();
    await expect(portfolio).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page).toHaveURL(/\/mallireddy09\/$/);
  await expect(page.getByRole("link", { name: "View résumé", exact: true })).toBeVisible();
});

test("the blue glass download button stays readable in both themes", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("./resume/");
  const download = page.getByRole("link", { name: "Download Resume" });
  await expect(download).toHaveCSS("background-image", /linear-gradient/);
  await expect(download).toHaveCSS("box-shadow", /inset/);
  const contrast = () => download.evaluate(link => {
    const channels = (color: string) => color.match(/[\d.]+/g)!.map(Number);
    const luminance = (rgb: number[]) => rgb.slice(0, 3)
      .map(channel => channel / 255)
      .map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
      .reduce((total, channel, index) => total + channel * [.2126, .7152, .0722][index], 0);
    const style = getComputedStyle(link);
    const base = channels(style.backgroundColor);
    const stops = [...style.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)]
      .map(([, color]) => {
        const rgba = channels(color);
        const alpha = rgba[3] ?? 1;
        return base.slice(0, 3).map((channel, index) => rgba[index] * alpha + channel * (1 - alpha));
      });
    if (!stops.length) throw new Error("No RGB gradient stops to check");
    const backgrounds = [base, ...stops].map(luminance);
    return Math.min(...Array.from(link.querySelectorAll("span, svg"), item => {
      const foreground = luminance(channels(getComputedStyle(item).color));
      return Math.min(...backgrounds.map(background => (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05)));
    }));
  });

  for (const theme of ["dark-theme", "light-theme"]) {
    await page.locator("html").evaluate((element, name) => element.setAttribute("class", name), theme);
    await expect(download.getByText("Download Resume")).toBeInViewport({ ratio: 1 });
    expect(await contrast()).toBeGreaterThanOrEqual(4.5);
    if (!isMobile) {
      await download.hover();
      expect(await contrast()).toBeGreaterThanOrEqual(4.5);
      await page.mouse.move(0, 0);
    }
  }
});

for (const { name, scope } of [{ name: "Download Résumé", scope: ".hero-actions" }, { name: "Download résumé (PDF)", scope: "#contact" }]) {
  test(`the "${name}" link downloads the exact original PDF without leaving the page`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    const link = page.locator(scope).getByRole("link", { name, exact: true });
    await link.scrollIntoViewIfNeeded();
    const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
    expect(download.suggestedFilename()).toBe("Mallikarjun_Reddy_Reddy_Resume.pdf");
    const [actual, original] = await Promise.all([
      readFile(await download.path()),
      readFile(new URL("../../src/data/Mallikarjun_Resume.pdf", import.meta.url)),
    ]);
    expect(actual.equals(original)).toBe(true);
    await expect(page).toHaveURL(/\/mallireddy09\/$/);
  });
}
