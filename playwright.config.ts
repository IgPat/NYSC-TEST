import { defineConfig, devices } from "@playwright/test";
import * as dotenv from "dotenv";

// read variables from .env file if present
dotenv.config();

export default defineConfig({
  testDir: "./tests",
  timeout: 30 * 1000,
  expect: {
    timeout: 5000,
  },
  // retry once on failure to help with intermittent network/system flakiness
  retries: 1,
  workers: 2,
  // ─── REPORTERS: Generate downloadable logs and reports ───────────────────
  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "test-results/test-results.json" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
    ["list"], // Console output
  ],
  // ──────────────────────────────────────────────────────────────────────────
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    actionTimeout: 10000, // [CHANGED] was 0 (disabled); 10s cap prevents infinite hangs on stuck actions
    trace: "on-first-retry",
    screenshot: "only-on-failure", // Capture screenshots on failures
    video: "retain-on-failure", // Capture videos on failures
    baseURL: process.env.BASE_URL || "http://localhost",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    /*{
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },*/
  ],
  outputFolder: "test-results",
  webServer: undefined, // Set this if you need to start a server before tests
});
