import { expect, test } from "@playwright/test";

test("certifications use compact cards with issued dates and separate artwork and credential links", async ({ page, context, isMobile }, testInfo) => {
  const credly = "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url";
  await context.route(credly, route => route.fulfill({ contentType: "text/html", body: "<title>Credential verification</title>" }));
  await page.setViewportSize(isMobile ? { width: 375, height: 844 } : { width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#certifications");

  const section = page.locator("#certifications");
  const gallery = section.getByRole("list", { name: "Certificates" });
  const cards = gallery.getByRole("listitem");
  const firstCard = cards.first();
  await expect(firstCard.getByRole("heading")).toHaveText("Professional Data Engineer");
  await expect(firstCard.getByText("Issued Dec 2026", { exact: true })).toBeVisible();
  await expect(cards.nth(1).getByText("Issued Jun 2025", { exact: true })).toBeVisible();
  await expect(gallery).not.toContainText(/expired|expires|expiration/i);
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
  const artworkUrl = new URL((await image.getAttribute("src"))!, page.url()).href;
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
      path: testInfo.outputPath("certifications.png"),
      animations: "disabled",
      scale: "css",
      style: ".site-controls { visibility: hidden; }",
    });
  }
});
