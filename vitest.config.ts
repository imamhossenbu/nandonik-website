import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  // The real package throws outside a React Server bundle.
  resolve: { alias: { "server-only": new URL("./tests/server-only.ts", import.meta.url).pathname } },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    // These need the real database: `npm run test:db`.
    exclude: ["tests/db/**", "node_modules/**"],
  },
});
