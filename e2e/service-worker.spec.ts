import { expect, test } from '@playwright/test'

// The installed app's service worker answers navigations with the app shell.
// It must never answer Firebase's sign-in helpers under /__/ (or the other
// network-only paths): if it did, signing in from the Home Screen app would
// load the app instead of finishing the sign-in. Response.fromServiceWorker()
// is Chromium-only in Playwright, so this runs in Chromium.

test('the service worker serves the app shell but never the sign-in paths', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)

  const shell = await page.goto('/stats')
  expect(shell?.fromServiceWorker(), 'an app route comes from the shell').toBe(true)

  for (const path of ['/__/auth/handler?apiKey=x', '/__/auth/iframe', '/__/firebase/init.json', '/api/grade', '/diag/', '/samples/', '/widget.json', '/widget-trivia.json']) {
    const res = await page.goto(path)
    expect(res?.fromServiceWorker(), path).toBe(false)
  }
})
