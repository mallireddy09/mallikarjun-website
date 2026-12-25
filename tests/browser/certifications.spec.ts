import { expect, test } from "@playwright/test";

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`certificates stay still and only their links react with ${reducedMotion} motion`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("./#credentials");

    const card = page.getByRole("list", { name: "Certificates" }).getByRole("listitem").first();
    const surface = card.locator(".certificate-card");
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("data-scroll-revealed", "true");
    if (isMobile) {
      await card.getByRole("heading").tap();
    } else {
      const bounds = (await card.boundingBox())!;
      await card.hover({ position: { x: bounds.width / 2, y: bounds.height - 1 } });
      expect(await card.evaluate(el => el.matches(":hover"))).toBe(true);
    }

    await expect(surface).toHaveCSS("transform", "none");
    const link = card.getByRole("link").first();
    if (!isMobile) {
      await link.hover();
      await expect(link).toHaveCSS("text-decoration-line", "underline");
    }
    await expect(link).toHaveCSS("min-height", "44px");
    await page.mouse.move(0, 0);
    await expect(surface).toHaveCSS("transform", "none");
  });
}

test("Credentials shows first 4 certifications, expands remaining 3 in order, omits Python Developer Path, and includes Education", async ({ page, context, isMobile }, testInfo) => {
  const credly = "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url";
  await context.route(credly, route => route.fulfill({ contentType: "text/html", body: "<title>Credential verification</title>" }));
  await page.setViewportSize(isMobile ? { width: 375, height: 844 } : { width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#credentials");

  const section = page.locator("#credentials");
  await expect(section.getByRole("heading", { name: "Credentials", level: 2 })).toBeVisible();
  await expect(section.getByRole("heading", { name: "Certifications", level: 3 })).toBeVisible();
  await expect(section.getByRole("heading", { name: "Education", level: 3 })).toBeVisible();
  await expect(section.getByRole("list", { name: "Schools" }).getByRole("listitem")).toHaveCount(2);

  const gallery = section.getByRole("list", { name: "Certificates" });
  const cards = gallery.getByRole("listitem");
  await expect(cards).toHaveCount(4);

  const firstCard = cards.first();
  await expect(firstCard.getByRole("heading")).toHaveText("Professional Data Engineer");
  await expect(firstCard.getByText("Issued Dec 2026", { exact: true })).toBeVisible();
  await expect(cards.nth(1).getByText("Issued Jun 2025", { exact: true })).toBeVisible();
  await expect(gallery).not.toContainText(/expired|expires|expiration|Python Developer Path/i);
  const image = firstCard.locator("img");
  await image.scrollIntoViewIfNeeded();
  await image.evaluate((art: HTMLImageElement) => art.decode());
  await expect(image).toHaveCSS("object-fit", "contain");

  const [first, second, thumbnail, details] = await Promise.all([
    firstCard.boundingBox(), cards.nth(1).boundingBox(), image.boundingBox(), firstCard.getByRole("heading").boundingBox(),
  ]);
  expect(thumbnail!.x + thumbnail!.width).toBeLessThan(details!.x);
  if (isMobile) expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height);
  else {
    expect(second!.y).toBeCloseTo(first!.y, 0);
    expect(second!.x).toBeGreaterThanOrEqual(first!.x + first!.width);
  }

  const toggle = section.getByRole("button", { name: "Show more (3)" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(section.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
  await expect(cards).toHaveCount(7);
  await expect(gallery.locator("h4")).toHaveText([
    "Professional Data Engineer",
    "Fabric Data Engineer Associate",
    "Data Engineer Associate",
    "Fabric Analytics Engineer Associate",
    "Google Advanced Data Analytics Professional Certificate",
    "Google Data Analytics Professional Certificate",
    "Google AI Professional Certificate",
  ]);
  await expect(cards.nth(4).getByText("Issued Nov 2024", { exact: true })).toBeVisible();
  await expect(cards.nth(5).getByText("Issued Nov 2024", { exact: true })).toBeVisible();
  await expect(cards.nth(6).getByText("Issued Mar 2026", { exact: true })).toBeVisible();
  await expect(gallery).not.toContainText(/Python Developer Path/i);

  const artworkLink = firstCard.getByRole("link", { name: /View certificate/ });
  await expect(artworkLink).toHaveCSS("text-decoration-line", "none");
  const artworkUrl = new URL((await artworkLink.getAttribute("href"))!, page.url()).href;
  expect(new URL(artworkUrl).pathname).toMatch(/google_cloud_pde(?:-[^.]+)?\.png$/);
  const [artwork] = await Promise.all([page.waitForEvent("popup"), artworkLink.click()]);
  await expect(artwork).toHaveURL(artworkUrl);
  await artwork.close();
  const verifyLink = firstCard.getByRole("link", { name: /Verify credential/ });
  await expect(verifyLink).toHaveCSS("text-decoration-line", "none");
  const [credential] = await Promise.all([page.waitForEvent("popup"), verifyLink.click()]);
  await expect(credential).toHaveURL(credly);
  await credential.close();

  if (!isMobile) {
    await section.screenshot({
      path: testInfo.outputPath("credentials.png"),
      animations: "disabled",
      scale: "css",
      style: ".site-controls { visibility: hidden; }",
    });
  }
});

test("all seven cards load separate WebP thumbnails without fetching the original PNGs", async ({ page }) => {
  const stems = ["google_cloud_pde", "fabric_de", "databricks_de", "fabric_ae", "google_ada", "google_da", "google_ai"];
  const originals = stems.map(stem => new RegExp(`/${stem}(?:-[^.]+)?\\.png$`));
  const requestedArtwork: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (originals.some(pattern => pattern.test(path))) requestedArtwork.push(path);
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#credentials");
  const cards = page.getByRole("list", { name: "Certificates" }).getByRole("listitem");
  await expect(cards).toHaveCount(4);
  await page.getByRole("button", { name: "Show more (3)" }).click();
  await expect(cards).toHaveCount(stems.length);

  for (const [index, stem] of stems.entries()) {
    const card = cards.nth(index);
    const thumbnail = card.locator("img");
    const viewLabel = stem === "google_da" || stem === "google_ada" ? /View badge:/ : /View certificate:/;
    const artwork = card.getByRole("link", { name: viewLabel });
    await expect(artwork).toHaveAttribute("href", originals[index]);
    await expect(thumbnail).toHaveAttribute("loading", "lazy");
    await thumbnail.scrollIntoViewIfNeeded();
    const { path, width } = await thumbnail.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return { path: new URL(image.currentSrc).pathname, width: image.naturalWidth };
    });
    expect(path).toMatch(new RegExp(`/${stem}-thumb(?:-[^.]+)?\\.webp$`));
    expect(width).toBe(384);
  }

  expect(requestedArtwork).toEqual([]);
});
