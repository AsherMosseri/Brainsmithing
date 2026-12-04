import { expect, test } from '@playwright/test'

// Offline: once the service worker is installed, the app opens with no
// network at all, from its cached shell and the answers kept on the device.

test('the installed app opens offline with its saved state', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)

  await page.getByRole('button', { name: 'Not now' }).click()
  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('radio', { name: '20 min' }).click()
  await expect(page.getByRole('radio', { name: '20 min' })).toHaveAttribute('aria-checked', 'true')

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(page.getByRole('radio', { name: '20 min' })).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await expect(page.getByRole('heading', { name: /timing check/ })).toBeVisible()
  await context.setOffline(false)
})
