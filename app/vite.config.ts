import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vitest/config";
import preact from "@preact/preset-vite";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };

const BASE = "/schach-trainer/";

/** Startschutz direkt in index.html einbetten (läuft auch, wenn das App-Bundle nicht lädt). */
function inlineGuard(): Plugin {
  return {
    name: "inline-guard",
    transformIndexHtml: html => html.replace("<!--guard-->", `<script>${readFileSync(new URL("./src/guard/guard.js", import.meta.url), "utf8")}</script>`),
  };
}

export default defineConfig({
  base: BASE,
  plugins: [
    preact(),
    inlineGuard(),
    VitePWA({
      filename: "sw.js",            // gleicher Name wie früher → ersetzt den alten Service Worker
      scope: BASE,
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "Kibitzo – Schach-Eröffnungen",
        short_name: "Kibitzo",
        description: "Eröffnungsmuster trainieren wie Karteikarten.",
        lang: "de",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#0a1322",
        theme_color: "#0a1322",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,woff2,wasm,txt}", "openings.json", "voice/*.mp3"],
        globIgnores: ["packs/**", "motifs/**", "notes/**", "voice/guide-*"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        importScripts: ["sw-cleanup.js"],
        runtimeCaching: [
          {   // Seitenaufrufe: erst Netz, dann Cache (Design §9.8)
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: { cacheName: "pages", networkTimeoutSeconds: 4, precacheFallback: { fallbackURL: "index.html" } },
          },
          {   // Gambis Stimme (auch Akzent-Ordner): nach dem ersten Abspielen aus dem Gerät, nicht mehr aus dem Netz
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes("/voice/"),
            handler: "CacheFirst",
            options: { cacheName: "voice", rangeRequests: true, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 600 } },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.endsWith("/packs/index.json"),
            handler: "NetworkFirst",
            options: { cacheName: "packs-index", networkTimeoutSeconds: 4 },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.includes("/packs/"),
            handler: "StaleWhileRevalidate",
            options: { cacheName: "packs" },
          },
        ],
      },
    }),
  ],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  test: {
    environment: "happy-dom",
    setupFiles: ["test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
