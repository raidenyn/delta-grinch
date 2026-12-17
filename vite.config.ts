import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  build: { chunkSizeWarningLimit: 2000, assetsInlineLimit: 0 },
  test: { include: ["tests/**/*.test.ts"], passWithNoTests: true },
});
