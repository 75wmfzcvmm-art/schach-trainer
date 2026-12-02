import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/schach-trainer/",
  test: { environment: "happy-dom", setupFiles: ["test/setup.ts"] },
});
