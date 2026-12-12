import { defineConfig, devices } from "@playwright/test";

// Behaviour tests against the built playground (`npm run build` in /playground
// first). Chromium exercises the anchored layer; Firefox/WebKit exercise
// whatever they support — the classic fallback where anchor-scope is missing.
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:4329",
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1280, height: 800 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: "cd playground && npx astro preview --port 4329",
    url: "http://localhost:4329",
    reuseExistingServer: !process.env.CI,
  },
});
