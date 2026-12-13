import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    // テストごとに、差し替えた環境変数・グローバル・mock を元に戻す
    unstubEnvs: true,
    unstubGlobals: true,
    mockReset: true,
    restoreMocks: true,
  },
});
