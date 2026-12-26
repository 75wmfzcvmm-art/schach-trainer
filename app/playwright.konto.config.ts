import { defineConfig, devices } from "@playwright/test";

/**
 * Kontotests: gebaute App gegen das echte SQL mit nachgestellter Anmeldung (e2e-konto/server.mjs). Nicht Teil der CI.
 * Aufruf: npm run e2e:konto (vorher PGLITE setzen, siehe supabase/CLAUDE.md)
 */
export default defineConfig({
  testDir: "e2e-konto",
  timeout: 45_000,
  fullyParallel: true,
  use: { baseURL: "http://localhost:4329/schach-trainer/", locale: "de-DE", trace: "retain-on-failure" },
  webServer: {
    command: `${process.env.NODE24 ?? "node"} e2e-konto/server.mjs`,
    url: "http://localhost:4329/schach-trainer/",
    reuseExistingServer: true,
    env: { PGLITE: process.env.PGLITE ?? "", DIST: process.env.DIST ?? "dist-konto" },
  },
  projects: [
    { name: "chromium-phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "iphone-webkit", use: { ...devices["iPhone 13"] } },
  ],
});
