import { defineConfig } from "vite";

export default defineConfig({
  base: "/schach-trainer/",
  test: { environment: "happy-dom", setupFiles: ["test/setup.ts"] },
});
