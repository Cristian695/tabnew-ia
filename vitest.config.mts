import { loadEnvFile } from "node:process";

import { defineConfig } from "vitest/config";

// Tests run against a production build, so Next.js does not load the
// development env file itself. Existing variables keep precedence, which lets
// CI point DATABASE_URL at its own database.
try {
  loadEnvFile(".env.development");
} catch {
  // No env file: rely on the environment.
}

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/global-setup.ts"],
    // The first request hits a freshly started production server.
    testTimeout: 15_000,
  },
});
