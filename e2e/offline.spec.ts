import { expect, test } from '@playwright/test'
import { afterASession, MONDAY } from './after-session'
import { keptWriting } from './helpers'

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

test('the games open offline too, though their file was never asked for', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await afterASession(page, MONDAY(17))
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Games and puzzles' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Games and puzzles')
  await context.setOffline(false)
})

test('the writing tasks open offline, and what’s written stays through a reload', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await afterASession(page, MONDAY(17))
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Write something' }).click()
  await expect(page.getByRole('heading', { name: 'A good next one' })).toBeVisible()
  await page.locator('.shelf button').first().click()
  await page.getByRole('button', { name: /^Start writing/ }).click()
  await page.keyboard.type('Written with no network')
  await expect.poll(async () => (await keptWriting(page, 'drafts')).map((x) => x.text)).toEqual(['Written with no network'])
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Go on with' })).toBeVisible()
  await page.locator('.shelf button').first().click()
  await expect(page.getByRole('textbox', { name: 'Your writing' })).toHaveValue('Written with no network')
  await context.setOffline(false)
})
