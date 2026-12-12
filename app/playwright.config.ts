import { defineConfig, devices } from "@playwright/test";

/** Eigener Port, wenn parallel ein anderer Stand auf 4173 läuft (z. B. aus einem zweiten Worktree): E2E_PORT=4319. */
const port = process.env.E2E_PORT ?? "4173";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${port}/schach-trainer/`, locale: "de-DE", trace: "retain-on-failure" },
  webServer: {
    command: `node node_modules/vite/bin/vite.js preview --port ${port} --strictPort`,
    url: `http://localhost:${port}/schach-trainer/`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium-phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "iphone-webkit", use: { ...devices["iPhone 13"] } },
  ],
});
