import { loadEnvFile } from "node:process";
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

loadEnvFile(".env.local");

/** Database tests. Each runs in a transaction that is rolled back. */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { environment: "node", include: ["tests/db/**/*.test.ts"], fileParallelism: false, testTimeout: 60_000, hookTimeout: 60_000 },
});
