import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    css: false,
    include: ["src/**/*.test.{ts,tsx}"],
    environmentMatchGlobs: [
      ["src/__tests__/data/**", "node"],
      ["src/__tests__/**/*.test.tsx", "jsdom"],
      ["src/__tests__/components/**", "jsdom"],
      ["src/__tests__/modules/**", "jsdom"],
    ],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
