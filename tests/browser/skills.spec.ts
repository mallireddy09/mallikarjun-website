import { expect, test } from "@playwright/test";

for (const theme of ["dark", "light"]) {
  test(`Skills presents the workflow and branded matrix in ${theme} mode`, async ({ page, isMobile }, testInfo) => {
    await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(theme === "dark" ? "./#skills" : "./");
    if (theme === "light") await page.getByRole("button", { name: "Toggle theme" }).click();
    const skills = page.locator("#skills");
    await skills.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await expect(skills.locator("details")).toHaveCount(0);
    await expect(skills.locator(".skill-category")).toHaveCount(6);
    const ball = skills.locator("header canvas");
    await expect(ball).toBeVisible();
    await expect(skills.locator(".section-index")).toHaveCount(0);
    const placement = await ball.evaluate(canvas => {
      const heading = canvas.closest("header")!.querySelector("h2")!.getBoundingClientRect();
      const sphere = canvas.getBoundingClientRect();
      return { gap: sphere.left - heading.right, offset: sphere.y + sphere.height / 2 - heading.y - heading.height / 2 };
    });
    expect(placement.gap).toBeGreaterThan(0);
    expect(placement.gap).toBeLessThanOrEqual(24);
    expect(Math.abs(placement.offset)).toBeLessThan(1);
    await expect(skills.locator(".stage-tabs [role='tab']")).toHaveCount(4);
    await expect(skills.locator(".stage-summary")).toHaveCount(0);
    await expect(skills.locator(".stage-name")).toHaveText(["Ingest", "Process", "Store", "Observe"]);
    const tabHeights = await skills.locator(".stage-tabs [role='tab']").evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect().height));
    for (const height of tabHeights) {
      expect(height).toBeGreaterThanOrEqual(44);
      expect(height).toBeLessThanOrEqual(120);
    }
    await expect(skills.locator(".skill-matrix .skill-category")).toHaveCount(6);
    await expect(skills.locator(".skill-matrix a")).toHaveCount(38);
    const marks = skills.locator(".skill-matrix img");
    await expect(marks).toHaveCount(33);
    const broken = await marks.evaluateAll(async nodes => {
      const images = nodes as HTMLImageElement[];
      await Promise.all(images.map(image => { image.loading = "eager"; return image.decode(); }));
      return images.filter(image => !image.naturalWidth || !image.checkVisibility() ||
        !image.src.startsWith(`${location.origin}/mallireddy09/images/skills/`)).map(image => image.src);
    });
    expect(broken).toEqual([]);
    const columns = await skills.locator(".stage-tabs, .skill-matrix").evaluateAll(grids =>
      grids.map(grid => getComputedStyle(grid).gridTemplateColumns.split(" ").length));
    expect(columns).toEqual(isMobile ? [2, 1] : [4, 3]);
    const background = await skills.locator("> div > div").evaluate(root => {
      const style = getComputedStyle(root);
      const before = getComputedStyle(root, "::before");
      return {
        backgroundColor: style.backgroundColor,
        backgroundImage: style.backgroundImage,
        zIndex: style.zIndex,
        beforeContent: before.content,
        beforeBackgroundImage: before.backgroundImage,
      };
    });
    expect(background).toEqual({
      backgroundColor: "rgba(0, 0, 0, 0)",
      backgroundImage: "none",
      zIndex: "auto",
      beforeContent: "none",
      beforeBackgroundImage: "none",
    });
    await expect(page.locator(".skip-link")).not.toBeInViewport();
    // A tall element capture includes fixed controls translated outside the viewport.
    await skills.screenshot({
      path: testInfo.outputPath(`skills-${theme}.png`), scale: "css", animations: "disabled",
      style: ".skip-link:not(:focus) { visibility: hidden; }",
    });
    const store = skills.getByRole("tab", { name: "Store" });
    if (isMobile) await store.tap();
    else await store.press("Enter");
    const panel = skills.getByRole("tabpanel");
    await expect(panel).toContainText("Give every dataset a home");
    await expect(panel).toContainText("Design warehouses, lakehouses, and search systems");
    await expect(panel).not.toContainText("Snowflake");
    await expect(panel.locator("ul")).toHaveCount(0);
    await expect(panel).toHaveCSS("border-top-style", "solid");
    await expect(panel).toHaveCSS("border-bottom-style", "solid");
    await expect(panel).toHaveCSS("border-radius", "12px");
    const closeAboveDescription = await panel.evaluate(node => {
      const close = node.querySelector("button")!.getBoundingClientRect();
      const body = node.querySelector("p")!.getBoundingClientRect();
      const heading = node.querySelector("h4")!.getBoundingClientRect();
      return { closeRightOfHeading: close.left >= heading.right - 1, closeNotBelowBody: close.top < body.bottom };
    });
    expect(closeAboveDescription).toEqual({ closeRightOfHeading: true, closeNotBelowBody: true });
    await skills.screenshot({
      path: testInfo.outputPath(`skills-stage-open-${theme}.png`), scale: "css", animations: "disabled",
      style: ".skip-link:not(:focus) { visibility: hidden; }",
    });
    await skills.getByRole("button", { name: "Close stage details" }).click();
    await expect(store).toBeFocused();
  });
}

test("skill matrix labels stay whole on tablets and reflow at double text size", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator("#skills .skill-links a").first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  for (const [width, zoom] of [[651, 100], [768, 100], [1024, 100], [320, 100], [320, 200], [768, 200]]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(size => { document.documentElement.style.fontSize = `${size}%`; }, zoom);
    const issues = await page.locator("#skills").evaluate((section, size) => {
      const bounds = section.getBoundingClientRect();
      const elements = section.querySelectorAll<HTMLElement>("h4, .stage-name, .skill-links a");
      return Array.from(elements).filter(element => {
        const box = element.getBoundingClientRect();
        if (box.left < bounds.left - 1 || box.right > bounds.right + 1 || element.scrollWidth > element.clientWidth + 1) return true;
        if (!element.matches(".skill-links a")) return false;
        const range = document.createRange();
        range.selectNodeContents(element);
        const text = range.getBoundingClientRect();
        return box.height < 44 || text.bottom > box.bottom + 1 ||
          (size === 100 && text.height > parseFloat(getComputedStyle(element).lineHeight) + 1);
      }).map(element => element.textContent);
    }, zoom);
    expect(issues, `${width}px at ${zoom}%`).toEqual([]);
  }
});
