import { expect, test } from '@playwright/test'

// Device check C12's speed check runs the real fold (main thread and worker) and reports both times.
test('the speed check on About runs both folds and shows the times', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('button', { name: /About, credits/ }).click()
  await page.getByRole('button', { name: 'Run the speed check' }).click()
  const rows = page.locator('.rows[role="status"] li')
  await expect(rows).toHaveCount(2, { timeout: 60_000 })
  const times = await rows.locator('.v').allTextContents()
  console.log(`speed check (${test.info().project.name}): ${times.join(', ')}`)
  expect(times[0]).toMatch(/^[\d,]+ ms$/)
  expect(times[1]).toMatch(/^[\d.]+ s$/)
  await expect(page.getByRole('button', { name: 'Run it again' })).toBeVisible()
})
