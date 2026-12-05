import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:4173/schach-trainer/", locale: "de-DE", trace: "retain-on-failure" },
  webServer: {
    command: "node node_modules/vite/bin/vite.js preview --port 4173 --strictPort",
    url: "http://localhost:4173/schach-trainer/",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium-phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "iphone-webkit", use: { ...devices["iPhone 13"] } },
  ],
});
