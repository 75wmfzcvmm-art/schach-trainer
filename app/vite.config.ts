import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vitest/config";
import preact from "@preact/preset-vite";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };

const BASE = "/schach-trainer/";
/** iPhone-App (Capacitor): eigener Ordner, Dateien liegen in der App, kein Service Worker. Aufruf: scripts/ios-build.mjs */
const IOS_OUT = "dist-ios";

/** Startschutz direkt in index.html einbetten (läuft auch, wenn das App-Bundle nicht lädt). */
function inlineGuard(): Plugin {
  return {
    name: "inline-guard",
    transformIndexHtml: html => html.replace("<!--guard-->", `<script>${readFileSync(new URL("./src/guard/guard.js", import.meta.url), "utf8")}</script>`),
  };
}

/**
 * Content-Security-Policy (Rechts-Todo 14), nur im fertigen Build: Skripte nur von der eigenen Seite plus der eingebettete
 * Startschutz (per Prüfsumme), Verbindungen nur zur eigenen Seite, zu chess.com und zum Supabase-Projekt der Rangliste.
 * Muss nach inlineGuard laufen, damit die Prüfsumme zum eingebetteten Skript passt.
 */
function contentSecurityPolicy(): Plugin {
  let supabase = "";
  return {
    name: "content-security-policy",
    apply: "build",
    configResolved(c) {
      const url = c.env.VITE_SUPABASE_URL as string | undefined;
      supabase = url ? new URL(url).origin : "";
    },
    transformIndexHtml: {
      order: "post",
      handler: html => {
        const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
        const policy = [
          "default-src 'self'",
          `script-src 'self' 'wasm-unsafe-eval' ${inline.join(" ")}`.trim(),
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          "media-src 'self' blob:",
          "worker-src 'self' blob:",
          `connect-src 'self' https://api.chess.com ${supabase}`.trim(),
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join("; ");
        const out = html.replace(/<meta charset="UTF-8" \/>/, m => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
        if (out === html) throw new Error("Content-Security-Policy fehlt: <meta charset> nicht gefunden.");
        return out;
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: mode === "ios" ? "/" : BASE,
  build: mode === "ios" ? { outDir: IOS_OUT, emptyOutDir: true } : {},
  plugins: [
    preact(),
    inlineGuard(),
    contentSecurityPolicy(),
    VitePWA({
      disable: mode === "ios",
      filename: "sw.js",            // gleicher Name wie früher → ersetzt den alten Service Worker
      scope: BASE,
      registerType: "prompt",
      injectRegister: false,
      manifest: {
        name: "Zugzy – Schach-Eröffnungen",
        short_name: "Zugzy",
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
            options: { cacheName: "voice", rangeRequests: true, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 1500 } },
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
}));
