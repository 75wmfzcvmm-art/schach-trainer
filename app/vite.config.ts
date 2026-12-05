import { defineConfig } from "vitest/config";
import preact from "@preact/preset-vite";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  base: "/schach-trainer/",
  plugins: [preact()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  test: {
    environment: "happy-dom",
    setupFiles: ["test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
