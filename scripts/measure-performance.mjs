// Lab measurement of the production preview: node scripts/measure-performance.mjs [baseUrl] [screenshotDir]
// Start the server first: npm run preview -- --base=/mallireddy09/ --port=4174
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium, devices } from "@playwright/test";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:4174/mallireddy09/";
const screenshotDir = process.argv[3];
const SAMPLES = 3;
const PROFILES = [
  { name: "mobile", device: devices["Pixel 7"], cpuSlowdown: 4, network: { latency: 150, downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8 } },
  { name: "desktop", device: devices["Desktop Chrome"], cpuSlowdown: 1, network: null },
];

const observeVitals = () => {
  window.__lab = { lcp: 0, cls: 0, longTasks: 0, longTaskMs: 0, interactions: [] };
  new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__lab.lcp = entry.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__lab.cls += entry.value; }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver(list => { for (const entry of list.getEntries()) { window.__lab.longTasks += 1; window.__lab.longTaskMs += entry.duration; } }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver(list => { for (const entry of list.getEntries()) if (entry.interactionId) window.__lab.interactions.push(entry.duration); }).observe({ type: "event", durationThreshold: 16, buffered: true });
};

async function interact(page) {
  await page.getByRole("button", { name: /theme/i }).first().click();
  await page.getByRole("button", { name: /theme/i }).first().click();
  await page.locator("#skills").scrollIntoViewIfNeeded();
  for (const tab of await page.getByRole("tab").all()) await tab.click();
  await page.locator("#projects").scrollIntoViewIfNeeded();
  const filter = page.locator("#projects .buttons button").nth(1);
  if (await filter.count()) await filter.click();
  await page.waitForTimeout(500);
}

async function sample(browser, profile, index) {
  const context = await browser.newContext({ ...profile.device });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (profile.network) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...profile.network });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile.cpuSlowdown });
  let transferBytes = 0, scriptBytes = 0, imageBytes = 0, fontBytes = 0;
  const types = new Map();
  cdp.on("Network.responseReceived", ({ requestId, type }) => types.set(requestId, type));
  cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
    transferBytes += encodedDataLength;
    const type = types.get(requestId);
    if (type === "Script") scriptBytes += encodedDataLength;
    if (type === "Image") imageBytes += encodedDataLength;
    if (type === "Font") fontBytes += encodedDataLength;
  });
  const consoleErrors = [];
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("pageerror", error => consoleErrors.push(error.message));
  await page.addInitScript(observeVitals);
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const load = await page.evaluate(() => ({ ...window.__lab, domContentLoaded: performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd }));
  if (screenshotDir && index === 0) {
    for (const theme of ["dark", "light"]) {
      if (theme === "light") await page.getByRole("button", { name: /theme/i }).first().click();
      await page.screenshot({ path: join(screenshotDir, `${profile.name}-${theme}-hero.png`) });
      await page.screenshot({ path: join(screenshotDir, `${profile.name}-${theme}-full.png`), fullPage: true });
    }
    await page.getByRole("button", { name: /theme/i }).first().click();
  }
  await interact(page);
  const { interactions, cls } = await page.evaluate(() => window.__lab);
  await context.close();
  return {
    lcpMs: Math.round(load.lcp), clsAfterLoad: Number(load.cls.toFixed(4)), clsAfterInteraction: Number(cls.toFixed(4)),
    longTasks: load.longTasks, longTaskMs: Math.round(load.longTaskMs), domContentLoadedMs: Math.round(load.domContentLoaded),
    maxScriptedInteractionMs: interactions.length ? Math.max(...interactions) : 0,
    transferKB: Math.round(transferBytes / 1024), scriptKB: Math.round(scriptBytes / 1024), imageKB: Math.round(imageBytes / 1024), fontKB: Math.round(fontBytes / 1024),
    consoleErrors,
  };
}

const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
const browser = await chromium.launch();
const report = { measuredAt: new Date().toISOString(), baseUrl, browser: browser.version(), samples: SAMPLES, kind: "lab (no field data)", profiles: {} };
for (const profile of PROFILES) {
  const runs = [];
  for (let index = 0; index < SAMPLES; index += 1) runs.push(await sample(browser, profile, index));
  const keys = Object.keys(runs[0]).filter(key => key !== "consoleErrors");
  report.profiles[profile.name] = {
    throttling: { cpuSlowdown: profile.cpuSlowdown, network: profile.network ? "150 ms RTT, 1.6 Mbps down" : "none" },
    median: Object.fromEntries(keys.map(key => [key, median(runs.map(run => run[key]))])),
    consoleErrors: [...new Set(runs.flatMap(run => run.consoleErrors))],
  };
}
await browser.close();
console.log(JSON.stringify(report, null, 2));
