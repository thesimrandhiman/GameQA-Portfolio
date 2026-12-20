import { defineConfig, devices } from "@playwright/test";

const url = process.env.SITE_URL || "http://localhost:3000/GameQA-Portfolio/";
const channel = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: url, trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: process.env.SITE_URL
    ? undefined
    : { command: "npm start", url, env: { BROWSER: "none" }, reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
