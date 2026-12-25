import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["**/dist/**", "**/coverage/**"]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    // These rules read type information, so they can catch mistakes such as a missing `await`.
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true },
    },
  },
  // Last, so it can turn off every rule that would conflict with Prettier.
  prettier,
);
