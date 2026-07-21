import { defineConfig } from "@playwright/test";

/**
 * E2E tests assume the full stack (frontend + backend + appointment
 * service + MongoDB) is already running - typically via
 * `docker compose up -d` in CI (see .github/workflows/test.yml's e2e
 * job) or manually during local development. This file intentionally
 * does NOT define a `webServer` block to auto-start anything, since the
 * three Node services and MongoDB can't be started by a single command
 * Playwright would know how to run.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "list" : "html",
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
});
