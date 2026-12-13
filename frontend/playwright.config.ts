import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  globalSetup: "./e2e/globalSetup.ts",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "npm run dev",
      cwd: "../backend",
      port: 5000,
      reuseExistingServer: false,
      env: {
        PORT: "5000",
        NODE_ENV: "test",
        DATABASE_URL: "file:./test.db",
        JWT_SECRET: "e2e-test-jwt-secret-key-2026",
        JWT_EXPIRES_IN: "1h",
      },
    },
    {
      command: "npm run dev -- --port 5173",
      port: 5173,
      reuseExistingServer: false,
    },
  ],
});
