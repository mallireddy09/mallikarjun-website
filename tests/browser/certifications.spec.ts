import { expect, test } from "@playwright/test";

test("the lead Google Cloud certification displays its image and opens Credly", async ({ page, context }) => {
  const credly = "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url";
  await context.route(credly, route => route.fulfill({ contentType: "text/html", body: "<title>Credential verification</title>" }));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#certifications");

  const firstCard = page.locator("#certifications").getByRole("link").first();
  await expect(firstCard).toHaveAccessibleName("Google Cloud Certified: Professional Data Engineer (opens in a new tab)");
  const image = firstCard.locator("img");
  await image.scrollIntoViewIfNeeded();
  await image.evaluate((art: HTMLImageElement) => art.decode());
  await expect(image).toHaveCSS("object-fit", "contain");

  const [credential] = await Promise.all([page.waitForEvent("popup"), firstCard.click()]);
  await expect(credential).toHaveURL(credly);
});
