import { defineConfig } from "vitest/config";

export default defineConfig({
  // Understand the "@/" import shortcut from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    // A simulated browser page, so components can be rendered.
    environment: "jsdom",
  },
});
