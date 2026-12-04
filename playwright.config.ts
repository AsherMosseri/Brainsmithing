import { defineConfig, devices } from '@playwright/test'

// End-to-end tests run against the production build (npm run build first),
// served by vite preview.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  // One retry in CI, with a trace of the retry, so a flaky run shows up as flaky rather than hiding.
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Safari's engine, which Asher's iPhone and iPad run. Service-worker response checks are Chromium-only.
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /service-worker\.spec/ },
  ],
})
