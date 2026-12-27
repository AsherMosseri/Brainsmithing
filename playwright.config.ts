import { defineConfig, devices } from '@playwright/test'

// E2E_PORT lets two checkouts (git worktrees) run their e2e suites side by side.
const port = Number(process.env.E2E_PORT ?? 4173)

// The signed-in run (npm run test:e2e:signed-in, scripts/e2e-signed-in.mjs)
// sets this to its emulator build, and runs only signed-in.spec.ts.
const signedIn = process.env.E2E_SIGNED_IN_DIST

const chrome = devices['Desktop Chrome']
// Safari's engine, which Asher's iPhone and iPad run.
const safari = devices['Desktop Safari']

// End-to-end tests run against the production build (npm run build first),
// served by vite preview.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // The signed-in tests share one emulator, which each clears first: one at a time.
  workers: signedIn ? 1 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  // One retry in CI, with a trace of the retry, so a flaky run shows up as flaky rather than hiding.
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${port}`, trace: 'on-first-retry' },
  webServer: {
    command: `npx vite preview --port ${port} --strictPort${signedIn ? ` --outDir '${signedIn}'` : ''}`,
    url: `http://localhost:${port}`,
    // A server already on the port would be the wrong build for the signed-in run.
    reuseExistingServer: !process.env.CI && !signedIn,
  },
  projects: signedIn
    ? [
        { name: 'chromium', use: chrome, testMatch: /signed-in\.spec/ },
        { name: 'webkit', use: safari, testMatch: /signed-in\.spec/ },
      ]
    : [
        { name: 'chromium', use: chrome, testIgnore: [/signed-in\.spec/, /(aloud|say-it)-mic\.spec/] },
        // Service-worker response checks are Chromium-only.
        { name: 'webkit', use: safari, testIgnore: [/service-worker\.spec/, /signed-in\.spec/, /(aloud|say-it)-mic\.spec/] },
        // A made-up microphone that beeps, and says yes when it's asked for. Only Chromium has one, so only these files run with it.
        { name: 'chromium-mic', use: { ...chrome, launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } }, testMatch: /(aloud|say-it)-mic\.spec/ },
      ],
})
