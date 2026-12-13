import { defineConfig, devices } from "@playwright/test";

const baseURL = new URL("http://127.0.0.1:4174/mallireddy09/");

export default defineConfig({
  testDir: "./tests/browser",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: baseURL.href, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    ...(process.env.CROSS_BROWSER === "1" ? [
      { name: "firefox", use: { ...devices["Desktop Firefox"] } },
      { name: "webkit", use: { ...devices["Desktop Safari"] } },
    ] : []),
  ],
  webServer: {
    command: `npm run preview -- --base=${baseURL.pathname} --port=${baseURL.port}`,
    url: baseURL.href,
    reuseExistingServer: false,
  },
});
