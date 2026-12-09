import { expect, test } from "@playwright/test";

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`certification card hover respects pointer type and ${reducedMotion} motion`, async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("./#certifications");

    const card = page.getByRole("list", { name: "Data engineering certifications" }).getByRole("listitem").first();
    const surface = card.locator(".certificate-card");
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("data-scroll-revealed", "true");
    if (isMobile) {
      await card.locator("img").tap();
    } else {
      // Hover the bottom edge, which must stay active even as the surface lifts away.
      const bounds = (await card.boundingBox())!;
      await card.hover({ position: { x: bounds.width / 2, y: bounds.height - 1 } });
      expect(await card.evaluate(el => el.matches(":hover"))).toBe(true);
    }

    const lifts = !isMobile && reducedMotion === "no-preference";
    await expect(surface).toHaveCSS("transform", lifts ? "matrix(1, 0, 0, 1, 0, -3)" : "none");
    await page.mouse.move(0, 0);
    await expect(surface).toHaveCSS("transform", "none");
  });
}

test("featured certifications use compact cards with verified dates and separate artwork and credential links", async ({ page, context, isMobile }, testInfo) => {
  const credly = "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url";
  await context.route(credly, route => route.fulfill({ contentType: "text/html", body: "<title>Credential verification</title>" }));
  await page.setViewportSize(isMobile ? { width: 375, height: 844 } : { width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#certifications");

  const section = page.locator("#certifications");
  const gallery = section.getByRole("list", { name: "Data engineering certifications" });
  const cards = gallery.getByRole("listitem");
  await expect(cards).toHaveCount(4);
  const firstCard = cards.first();
  await expect(firstCard.getByRole("heading")).toHaveText("Professional Data Engineer");
  await expect(firstCard.getByText("Issued Dec 2026 · Expires Dec 2028", { exact: true })).toBeVisible();
  await expect(cards.nth(1).getByText("Issued May 2025 · Expires May 2027", { exact: true })).toBeVisible();
  await expect(cards.nth(2).getByText("Issued Jun 2025", { exact: true })).toBeVisible();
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

  const artworkLink = firstCard.getByRole("link", { name: /View certificate/ });
  await expect(artworkLink).toHaveCSS("text-decoration-line", "none");
  const artworkUrl = new URL((await artworkLink.getAttribute("href"))!, page.url()).href;
  expect(new URL(artworkUrl).pathname).toMatch(/google_cloud_pde(?:-[^.]+)?\.png$/);
  const [artwork] = await Promise.all([page.waitForEvent("popup"), artworkLink.click()]);
  await expect(artwork).toHaveURL(artworkUrl);
  await artwork.close();
  const verifyLink = firstCard.getByRole("link", { name: /Verify credential/ });
  const [credential] = await Promise.all([page.waitForEvent("popup"), verifyLink.click()]);
  await expect(credential).toHaveURL(credly);
  await credential.close();

  if (!isMobile) await section.screenshot({ path: testInfo.outputPath("certifications.png"), animations: "disabled", scale: "css", style: ".site-controls { visibility: hidden; }" });
});

test("all eight cards load separate WebP thumbnails without fetching the original PNGs", async ({ page }) => {
  const featured = ["google_cloud_pde", "databricks_de", "fabric_de", "fabric_ae"];
  const additional = ["mongodb_python", "google_ai", "google_da", "google_ada"];
  const originals = [...featured, ...additional].map(stem => new RegExp(`/${stem}(?:-[^.]+)?\\.png$`));
  const requestedArtwork: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (originals.some(pattern => pattern.test(path))) requestedArtwork.push(path);
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#certifications");
  const more = page.locator("#certifications details.more-certificates");
  await expect(more).not.toHaveAttribute("open");
  await more.locator("summary").click();
  await expect(more).toHaveAttribute("open", "");
  const groups = [
    { list: page.getByRole("list", { name: "Data engineering certifications" }), stems: featured },
    { list: page.getByRole("list", { name: "Additional certifications" }), stems: additional },
  ];
  for (const { list, stems } of groups) {
    const cards = list.getByRole("listitem");
    await expect(cards).toHaveCount(stems.length);
    for (const [index, stem] of stems.entries()) {
      const card = cards.nth(index);
      const thumbnail = card.locator("img");
      const viewLabel = stem === "google_da" || stem === "google_ada" ? /View badge:/ : /View certificate:/;
      await expect(card.getByRole("link", { name: viewLabel })).toHaveAttribute("href", new RegExp(`/${stem}(?:-[^.]+)?\\.png$`));
      await expect(thumbnail).toHaveAttribute("loading", "lazy");
      await thumbnail.scrollIntoViewIfNeeded();
      const { path, width } = await thumbnail.evaluate(async (image: HTMLImageElement) => {
        await image.decode();
        return { path: new URL(image.currentSrc).pathname, width: image.naturalWidth };
      });
      expect(path).toMatch(new RegExp(`/${stem}-thumb(?:-[^.]+)?\\.webp$`));
      expect(width).toBe(384);
    }
  }
  expect(requestedArtwork).toEqual([]);
});
