import { createServer, type Server } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const BUILD = fileURLToPath(new URL("../../build/", import.meta.url));
const BASE = "/mallireddy09/";
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".xml": "application/xml", ".txt": "text/plain", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".pdf": "application/pdf",
};

/** Serves build/ the way GitHub Pages serves a project site: files, directory indexes, else 404.html with a 404 status. */
function startPagesServer() {
  return new Promise<{ server: Server; origin: string }>(resolve => {
    const server = createServer(async (request, response) => {
      const url = new URL(request.url ?? "/", "http://pages.test");
      if (!url.pathname.startsWith(BASE)) { response.writeHead(404).end(); return; }
      const relative = normalize(decodeURIComponent(url.pathname.slice(BASE.length))).replace(/^(\.\.[/\\])+/, "");
      let file = join(BUILD, relative);
      try {
        const info = await stat(file);
        if (info.isDirectory()) {
          if (!url.pathname.endsWith("/")) { response.writeHead(301, { location: `${url.pathname}/${url.search}` }).end(); return; }
          file = join(file, "index.html");
          await stat(file);
        }
        response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
      } catch {
        response.writeHead(404, { "content-type": TYPES[".html"] }).end(await readFile(join(BUILD, "404.html")));
      }
    });
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({ server, origin: `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}` });
    });
  });
}

let pages: { server: Server; origin: string };
test.beforeAll(async () => { pages = await startPagesServer(); });
test.afterAll(async () => { await new Promise(resolve => pages.server.close(resolve)); });

test("static files return 200 with correct types and route metadata", async ({ request }) => {
  const expectations = [
    ["", "text/html", "<title>Mallikarjun Reddy Reddy | Data Engineer</title>"],
    ["resume/", "text/html", "<title>Resume | Mallikarjun Reddy Reddy</title>"],
    ["sitemap.xml", "application/xml", "<loc>https://mallireddy09.github.io/mallireddy09/resume/</loc>"],
    ["robots.txt", "text/plain", "Sitemap: https://mallireddy09.github.io/mallireddy09/sitemap.xml"],
    ["share-mr-squared.png", "image/png", null],
    ["manifest.json", "application/json", null],
  ] as const;
  for (const [path, type, text] of expectations) {
    const response = await request.get(`${pages.origin}${BASE}${path}`);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"]).toContain(type);
    if (text) expect(await response.text()).toContain(text);
  }
  const home = await (await request.get(`${pages.origin}${BASE}`)).text();
  const assets = [...home.matchAll(/(?:src|href)="(\/mallireddy09\/[^"]+)"/g)].map(match => match[1]);
  expect(assets.length).toBeGreaterThan(3);
  for (const asset of assets) expect((await request.get(`${pages.origin}${asset}`)).status(), asset).toBe(200);
  expect((await request.get(`${pages.origin}${BASE}resume`, { maxRedirects: 0 })).status()).toBe(301);
});

test("a legacy section URL gets a 404 status, then the app restores the section and query", async ({ page }) => {
  const violations: string[] = [];
  await page.exposeFunction("recordCspViolation", (directive: string) => violations.push(directive));
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", event => {
    (window as unknown as { recordCspViolation: (directive: string) => void }).recordCspViolation(event.effectiveDirective);
  }));
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto(`${pages.origin}${BASE}certification?ref=v2`);
  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL(`${pages.origin}${BASE}?ref=v2#certifications`);
  await expect(page.locator("#certifications")).toBeInViewport();
  expect(violations).toEqual([]);
});

test("an unknown URL gets a 404 status and a not-found page instead of the portfolio", async ({ page }) => {
  const response = await page.goto(`${pages.origin}${BASE}portfolio-v2-missing`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  await expect(page.locator("#site-sidebar")).toHaveCount(0);
  await expect(page).toHaveTitle("Page not found | Mallikarjun Reddy Reddy");
  await page.getByRole("link", { name: "Back to the portfolio" }).click();
  await expect(page).toHaveURL(`${pages.origin}${BASE}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mallikarjun Reddy Reddy");
});
