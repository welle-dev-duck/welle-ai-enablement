import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "client-only": fileURLToPath(
        new URL("./test/client-only.ts", import.meta.url),
      ),
    },
  },
  test: {
    include: ["src/**/*.spec.ts"],
    clearMocks: true,
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov", "json-summary"],
      include: [
        "src/i18n/translate.ts", "src/i18n/default-message.ts",
      ],
      thresholds: { lines: 85, functions: 85, branches: 70, statements: 85 },
    },
  },
});
