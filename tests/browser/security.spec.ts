import { expect, test } from "@playwright/test";

test("sphere artwork preserves the React center and uses canvas-compatible shapes and colors", async ({ page }) => {
  await page.goto("./");
  const artwork = await page.evaluate(() => {
    const context = document.createElement("canvas").getContext("2d")!;
    const svgs = [...document.querySelectorAll("#svg-container > svg")];
    const unsupported = svgs.flatMap(svg => {
      const group = svg.firstElementChild?.tagName === "g" ? svg.firstElementChild : svg;
      return [...group.children].filter(shape => {
        const fill = shape.getAttribute("fill") ?? group.getAttribute("fill") ?? "#FFF";
        return shape.tagName !== "path" || !shape.getAttribute("d") || !CSS.supports("color", fill);
      }).map(shape => shape.outerHTML);
    });
    const reactPaths = document.querySelectorAll('#svg-container g[fill="#61DAFB"] path');
    return {
      count: svgs.length,
      unsupported,
      reactCenter: [...reactPaths].some(path => context.isPointInPath(new Path2D(path.getAttribute("d")!), 64, 47.5)),
    };
  });
  expect(artwork.count).toBeGreaterThan(0);
  expect(artwork.unsupported).toEqual([]);
  expect(artwork.reactCenter).toBe(true);
});

test("deep links respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      if (this.id === "contact" && typeof options === "object") {
        this.setAttribute("data-scroll-behavior", options.behavior ?? "auto");
      }
      original.call(this, options);
    };
  });
  await page.goto("./#contact");
  await expect(page.locator("#contact")).toHaveAttribute("data-scroll-behavior", "instant");
  await expect(page.locator("#contact")).toBeInViewport();
});

test("the full role stays visible with either motion preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const role = page.locator(".hero-intro .hero-roles");
  await expect(page.locator(".scroll-indicator")).toHaveCount(0);
  await expect(role).toHaveText("Data & AI Engineer");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(role).toHaveText("Data & AI Engineer");
  await expect(page.getByRole("button", { name: "Pause role ticker" })).toHaveCount(0);
  await expect(page.locator(".hero-intro .typed-cursor")).toHaveCount(0);
});

test("HTML, SVG, and CSS images load under the deployment base", async ({ page }) => {
  await page.goto("./");
  const results = await page.evaluate(async () => {
    const urls = new Set<string>();
    document.querySelectorAll<HTMLImageElement>("img").forEach(image => urls.add(image.src));
    document.querySelectorAll<SVGImageElement>("svg image").forEach(image => urls.add(new URL(image.href.baseVal, location.href).href));
    document.querySelectorAll(".nav-icon").forEach(element => {
      const url = getComputedStyle(element).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      if (url) urls.add(new URL(url, location.href).href);
    });
    return Promise.all([...urls].map(async url => {
      const image = new Image();
      image.src = url;
      try { await image.decode(); return { url, loaded: true }; }
      catch { return { url, loaded: false }; }
    }));
  });
  expect(results.length).toBeGreaterThan(20);
  expect(results.filter(result => !result.loaded)).toEqual([]);
  const origin = new URL(page.url()).origin;
  expect(results.filter(({ url }) => url.startsWith(origin) && !new URL(url).pathname.startsWith("/mallireddy09/"))).toEqual([]);
});

test("production bundle renders and preserves navigation under CSP", async ({ page }) => {
  const errors: string[] = [];
  const violations: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.exposeFunction("recordCspViolation", (directive: string) => violations.push(directive));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", event => {
      // This binding belongs only to the test page.
      (window as unknown as { recordCspViolation: (directive: string) => void })
        .recordCspViolation(event.effectiveDirective);
    });
  });
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mallikarjun Reddy");
  await expect(page.locator(".portfolio-section")).toHaveCount(7);
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toContainClass("light-theme");
  const openMenu = page.getByRole("button", { name: "Open menu", exact: true });
  if (await openMenu.isVisible()) await openMenu.click();
  await page.locator('#site-nav a[href="#about"]').click();
  await expect(page).toHaveURL(/\/mallireddy09\/#about$/);
  await page.goto("./certification?ref=security");
  await expect(page).toHaveURL(/\/mallireddy09\/\?ref=security#credentials$/);
  expect(errors).toEqual([]);
  expect(violations).toEqual([]);
});

test("production CSP blocks an injected inline script", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const result = await page.evaluate(() => new Promise<{ directive: string; executed: boolean }>(resolve => {
    document.addEventListener("securitypolicyviolation", event => {
      resolve({
        directive: event.effectiveDirective,
        executed: Boolean((window as unknown as { injectedScriptExecuted?: boolean }).injectedScriptExecuted),
      });
    }, { once: true });
    const script = document.createElement("script");
    script.textContent = "window.injectedScriptExecuted = true";
    document.head.appendChild(script);
  }));
  expect(result).toEqual({ directive: "script-src-elem", executed: false });
});
