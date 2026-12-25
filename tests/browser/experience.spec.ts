import { expect, test, type Locator } from "@playwright/test";

const timelines = [
  { id: "experience", selector: "#experience", title: "Experience", list: "Employers", dates: 11 },
  { id: "credentials", selector: '#credentials [data-subsection="education"]', title: "Education", list: "Schools", dates: 2 },
];

async function expectChevron(trigger: Locator, direction: "up" | "down") {
  const tip = await trigger.evaluate(button => {
    const style = getComputedStyle(button, "::after");
    // The two borders meet at the bottom-right corner. Ignore the centering translation.
    const matrix = new DOMMatrix(style.transform);
    const { x, y } = matrix.transformPoint({ x: 1, y: 1, w: 0 });
    return { x, y };
  });
  expect(tip.x).toBeCloseTo(0);
  expect(Math.sign(tip.y)).toBe(direction === "up" ? -1 : 1);
}

for (const timeline of timelines) {
  test(`${timeline.title} aligns dates with ${timeline.list.toLowerCase()} at each screen size`, async ({ page, isMobile }, testInfo) => {
    await page.setViewportSize(isMobile ? { width: 375, height: 844 } : { width: 1440, height: 1080 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`./#${timeline.id}`);
    await page.evaluate(() => document.fonts.ready);

    const section = page.locator(timeline.selector);
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole("heading", { name: timeline.title, exact: true })).toBeInViewport();
    const entries = section.getByRole("list", { name: timeline.list });
    if (timeline.id === "experience") {
      await expect(entries).not.toContainText(/\b[A-Z][a-z]{2} \d{1,2}, \d{4}\b/);
      await expect(entries.getByText("Apr 2026", { exact: true })).toBeHidden();
      for (const company of ["Microsoft", "University at Buffalo"]) {
        const trigger = entries.getByRole("button", { name: `Roles at ${company}` });
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await trigger.click();
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
      }
      await expect(entries.getByText("Apr 2026", { exact: true })).toBeVisible();
    }
    const geometry = await entries.evaluate(list => {
      const measure = (row: Element, selector: string) => {
        const { top, bottom, left, right } = row.querySelector(selector)!.getBoundingClientRect();
        return { top, bottom, left, right };
      };
      const pairs = [...list.querySelectorAll(".timeline-row:has(.timeline-date)")].map(row => ({
        header: row.classList.contains("timeline-heading"),
        title: measure(row, ".timeline-name, h4, h5"),
        date: measure(row, ".timeline-meta, .timeline-date"),
      }));
      const clipped = [...list.querySelectorAll("h3, h4, h5, p")].some(node => {
        const rect = node.getBoundingClientRect();
        return node.scrollWidth > node.clientWidth + 1 || rect.left < 0 || rect.right > innerWidth;
      });
      return { pairs, right: list.getBoundingClientRect().right, clipped };
    });
    const mobileExperience = isMobile && timeline.id === "experience";
    expect(geometry.pairs).toHaveLength(timeline.dates);
    expect(geometry.clipped).toBe(false);
    for (const { header, title, date } of geometry.pairs) {
      if (mobileExperience && !header) expect(date.left).toBeCloseTo(title.left, 0);
      if (isMobile && !(mobileExperience && header)) expect(date.top).toBeGreaterThanOrEqual(title.bottom);
      else {
        expect(date.left).toBeGreaterThan(title.right);
        expect(date.right).toBeCloseTo(geometry.right, 0);
        expect(date.top).toBeLessThan(title.bottom);
        expect(date.bottom).toBeGreaterThan(title.top);
      }
    }

    for (const logo of await entries.locator("img").all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect.poll(() => logo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await section.screenshot({
      path: testInfo.outputPath(`${timeline.id}.png`),
      animations: "disabled",
      scale: "css",
      style: ".site-controls { visibility: hidden; }",
    });
  });
}

test("wide Experience shows single dates, and only multi-role companies collapse", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#experience");
  const section = page.locator("#experience");
  await expect(section.getByRole("button")).toHaveCount(2);
  const trigger = section.getByRole("button", { name: /Roles at University at Buffalo/ });
  const status = section.locator(".timeline-meta").filter({ hasText: "Jun 2026 – Present" });
  await expect(status).toHaveText("Jun 2026 – Present");
  await expect(section.getByText("Full-time")).toBeVisible();
  // Measure both elements in one frame so the initial hash scroll cannot split the readings.
  const { dot, dates } = await status.evaluate(row => ({
    dot: row.querySelector(".timeline-current")!.getBoundingClientRect().toJSON(),
    dates: row.querySelector(".timeline-date")!.getBoundingClientRect().toJSON(),
  }));
  expect(dot.right).toBeLessThan(dates.left);
  expect(dates.left - dot.right).toBeLessThanOrEqual(8);
  expect(dot.y + dot.height / 2).toBeCloseTo(dates.y + dates.height / 2, 0);
  const date = section.getByText("Oct 2023 – Feb 2024", { exact: true });
  const note = section.getByText("Student Assistant (Campus Dining & Shops)", { exact: true });
  const gap = section.getByText("Break between roles: Feb 2024 – Aug 2024");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toHaveText("Oct 2023 – Jan 2025");
  await expect(date).toBeHidden();
  await expect(note).toBeHidden();
  await expect(gap).toBeHidden();
  await expect(section.getByRole("heading", { name: "Data Engineer II", exact: true })).toBeVisible();

  if (isMobile) await trigger.tap();
  else await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(date).toBeVisible();
  await expect(note).toBeVisible();
  await expect(gap).toBeVisible();

  if (isMobile) await trigger.tap();
  else await trigger.press("Space");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(date).toBeHidden();
  await expect(note).toBeHidden();
  await expect(gap).toBeHidden();
});

test("Experience starts collapsed with role counts below Microsoft and UB headers and expands on click", async ({ page, isMobile }, testInfo) => {
  await page.setViewportSize({ width: isMobile ? 375 : 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#experience");
  const section = page.locator("#experience");
  const dot = section.locator(".timeline-current");
  await expect(dot).toBeEmpty();
  await expect(dot).toHaveCSS("width", "7px");
  await expect(dot).toHaveCSS("height", "7px");
  await expect(dot).toHaveCSS("border-radius", "50%");
  await expect(dot).toHaveCSS("background-color", "rgb(74, 222, 128)");
  await expect(dot).toHaveCSS("box-shadow", "none");
  const schedule = section.getByText("Full-time");
  await expect(schedule).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const [company, title, count] of [
    ["Microsoft", "Data Engineer II", "+2 earlier roles"],
    ["University at Buffalo", "Data Engineer", "2 student assistant roles"],
  ]) {
    const trigger = section.getByRole("button", { name: `Roles at ${company}` });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expectChevron(trigger, "down");
    const preview = section.locator(".timeline-preview").filter({ hasText: count });
    await expect(preview.getByRole("heading", { name: title, exact: true })).toHaveCSS("color", "rgb(96, 165, 250)");
    await expect(preview.getByText(count, { exact: true })).toHaveCSS("color", "rgb(156, 163, 175)");
    const placement = await preview.evaluate(node => {
      const header = node.previousElementSibling!;
      const name = header.querySelector(".timeline-name")!;
      const { left, top } = node.getBoundingClientRect();
      return {
        indent: left - name.getBoundingClientRect().left,
        gap: top - header.getBoundingClientRect().bottom,
      };
    });
    expect(placement.indent).toBeCloseTo(0, 0);
    expect(placement.gap).toBeGreaterThanOrEqual(0);
    expect(placement.gap).toBeLessThanOrEqual(8);
  }
  await section.screenshot({
    path: testInfo.outputPath("collapsed.png"), animations: "disabled", scale: "css",
    style: ".site-controls { visibility: hidden; }",
  });
  for (const company of ["Microsoft", "University at Buffalo"]) {
    const trigger = section.getByRole("button", { name: `Roles at ${company}` });
    if (isMobile) await trigger.tap();
    else await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expectChevron(trigger, "up");
  }
  await expect(section.locator(".timeline-preview")).toHaveCount(0);
});

test("badges and role markers stay centered on their connecting lines", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 375 : 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#experience");
  const section = page.locator("#experience");
  const microsoft = section.getByRole("button", { name: /Roles at Microsoft/ });
  const trigger = section.getByRole("button", { name: /Roles at University at Buffalo/ });
  const gap = section.getByText(/^Break/);
  await expect(microsoft).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(gap).toBeHidden();
  await microsoft.click();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(gap).toBeVisible();
  const geometry = await section.evaluate(root => {
    const listLeft = root.querySelector(".resume-content")!.getBoundingClientRect().left;
    const badges = [...root.querySelectorAll(".timeline-badge")].map(node => {
      const { left, top, right, bottom, width, height } = node.getBoundingClientRect();
      const image = node.querySelector("img")!;
      const logo = image.getBoundingClientRect();
      const { borderRadius, overflow, padding } = getComputedStyle(node);
      return {
        offset: left - listLeft, width, height, borderRadius, overflow, padding,
        fit: getComputedStyle(image).objectFit,
        insets: [logo.left - left, logo.top - top, right - logo.right, bottom - logo.bottom],
      };
    });
    const rails = [...root.querySelectorAll(".timeline-group:not(:last-child)")].map(group => {
      const line = getComputedStyle(group, "::before");
      const badge = group.querySelector(".timeline-badge")!.getBoundingClientRect();
      const next = group.nextElementSibling!.querySelector(".timeline-badge")!.getBoundingClientRect();
      return line.width === "1px" && parseFloat(line.left) === badge.width / 2
        && Math.abs(parseFloat(line.height) - (next.top - badge.top)) < 1;
    });
    const lines = [...root.querySelectorAll(".timeline-subentries > li:not(:last-child)")].map(role => {
      const marker = getComputedStyle(role, "::before");
      const line = getComputedStyle(role, "::after");
      const distance = role.nextElementSibling!.getBoundingClientRect().top - role.getBoundingClientRect().top;
      return parseFloat(line.left) + .5 === parseFloat(marker.width) / 2 && line.width === "1px"
        && Math.abs(parseFloat(line.height) - distance) < 1;
    });
    return { listLeft, badges, rails, lines };
  });
  if (isMobile) expect(geometry.listLeft).toBe(20);
  expect(geometry.badges).toHaveLength(6);
  for (const badge of geometry.badges) expect(badge).toEqual({
    offset: 0, width: 40, height: 40, borderRadius: "8px", overflow: "hidden",
    padding: "5px", fit: "contain", insets: [6, 6, 6, 6],
  });
  expect(geometry.rails).toEqual([true, true, true, true, true]);
  expect(geometry.lines).toEqual([true, true, true]);
  await trigger.press("Space");
  await expect(gap).toBeHidden();
  await expect(section.getByRole("heading", { name: "Data Engineer II", exact: true })).toBeVisible();
  await trigger.press("Enter");
  await expect(gap).toBeVisible();
});

for (const { name, width, height, compact } of [
  { name: "small phone", width: 320, height: 568, compact: true },
  { name: "large iPhone portrait", width: 430, height: 739, compact: true },
  { name: "phone landscape", width: 814, height: 380, compact: true },
  { name: "narrow iPad Split View", width: 620, height: 1194, compact: true },
  { name: "compact breakpoint", width: 768, height: 1024, compact: true },
  { name: "full-width iPad portrait", width: 834, height: 1194, compact: false },
]) {
  test(`expanded Experience dates and tap targets on ${name}`, async ({ page, isMobile }, testInfo) => {
    test.skip(!isMobile, "Requires a touch pointer");
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./#experience");
    const section = page.locator("#experience");
    const trigger = section.getByRole("button", { name: /Roles at University at Buffalo/ });
    await expect(trigger).toHaveCSS("min-height", "44px");
    const range = section.getByText("Oct 2023 – Jan 2025", { exact: true });
    await expect(range).toHaveCSS("text-align", "right");
    await expect(section.getByText(/^Break between roles:/)).toBeHidden();
    await expect(section.getByText("2 student assistant roles")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const splitNames = await section.locator(".timeline-name").evaluateAll(names => names
      .filter(node => !node.textContent?.includes(" ") && node.clientHeight > parseFloat(getComputedStyle(node).lineHeight))
      .map(node => node.textContent));
    expect(splitNames).toEqual([]);
    const headers = await section.locator(".timeline-heading").evaluateAll(rows => rows.map(row => {
      const name = row.querySelector(".timeline-name")!.getBoundingClientRect();
      const meta = row.querySelector(".timeline-meta")!.getBoundingClientRect();
      const dot = row.querySelector(".timeline-current")?.getBoundingClientRect();
      const date = row.querySelector(".timeline-date")!.getBoundingClientRect();
      return name.right < meta.left && name.top < meta.bottom && name.bottom > meta.top
        && Math.abs(meta.right - row.getBoundingClientRect().right) < 1
        && (!dot || (dot.right < date.left && dot.top > date.top && dot.bottom < date.bottom));
    }));
    expect(headers).toEqual(Array(6).fill(true));
    const smallOrgLinks = await section.locator(".timeline-organization").evaluateAll(links =>
      links.filter(link => {
        const box = link.getBoundingClientRect();
        return box.width < 44 || box.height < 44;
      }).map(link => link.textContent),
    );
    expect(smallOrgLinks).toEqual([]);
    await trigger.tap();
    await expect(section.getByText(/^Break between roles:/)).toBeVisible();
    await expect(section.getByText("2 student assistant roles")).toBeHidden();
    await expect(range).toBeVisible();
    if (width === 320) await section.screenshot({
      path: testInfo.outputPath("small-phone.png"), animations: "disabled", scale: "css",
      style: ".site-controls { visibility: hidden; }",
    });

    const rolePeriod = section.getByText("Oct 2023 – Feb 2024", { exact: true });
    await expect(rolePeriod).toHaveCSS("text-align", compact ? "left" : "right");
    const { date, title } = await rolePeriod.evaluate(node => {
      const bounds = (element: Element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return { date: bounds(node), title: bounds(node.previousElementSibling!) };
    });
    if (compact) {
      expect(date.left).toBeCloseTo(title.left, 0);
      expect(date.top).toBeGreaterThanOrEqual(title.bottom);
    } else {
      expect(date.left).toBeGreaterThan(title.right);
      expect(date.top).toBeLessThan(title.bottom);
    }
    await trigger.tap();
    await expect(section.getByText(/^Break/)).toBeHidden();
    await expect(section.getByText("2 student assistant roles")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("experience and education use the original portfolio colors in both themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const role = page.locator("#experience").getByRole("heading", { name: "Graduate Engineering Intern", exact: true });
  const degree = page.locator("#credentials").getByRole("heading", { name: "Master of Science in Data Science", exact: true });
  const experienceSurface = page.locator("#experience > div");
  const heading = experienceSurface.locator("h2");
  const date = experienceSurface.locator(".timeline-date").first();
  const badge = experienceSurface.locator(".timeline-badge").first();
  await expect(heading).toHaveCSS("color", "rgb(232, 232, 240)");
  await expect(date).toHaveCSS("color", "rgb(164, 172, 196)");
  await expect(badge).toHaveCSS("background-color", "rgb(18, 18, 26)");
  await expect(role).toHaveCSS("color", "rgb(75, 156, 255)");
  await expect(degree).toHaveCSS("color", "rgb(75, 156, 255)");
  await expect(experienceSurface).toHaveCSS("background-color", "rgb(10, 10, 15)");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(heading).toHaveCSS("color", "rgb(26, 26, 46)");
  await expect(date).toHaveCSS("color", "rgb(74, 74, 104)");
  await expect(badge).toHaveCSS("background-color", "rgb(232, 236, 241)");
  await expect(role).toHaveCSS("color", "rgb(8, 105, 218)");
  await expect(degree).toHaveCSS("color", "rgb(8, 105, 218)");
  await expect(experienceSurface).toHaveCSS("background-color", "rgb(248, 249, 252)");
});
