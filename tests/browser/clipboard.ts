import type { BrowserContext } from "@playwright/test";

export async function prepareClipboard(context: BrowserContext, browserName: string) {
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    return;
  }

  // Firefox and WebKit cannot grant this pair of permissions in Playwright.
  // Keep the value local to this test page and exercise the same async copy UI.
  await context.addInitScript(() => {
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        async writeText(text: string) { copied = text; },
        async readText() { return copied; },
      },
    });
  });
}
