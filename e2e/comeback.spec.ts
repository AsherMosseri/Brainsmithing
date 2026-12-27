import { expect, test, type Page } from '@playwright/test'

// Coming back to an app that was left open, and what the browser hands over
// when it does: an overnight Today, a page answered from the host's cache, the
// phone's audio session, and the microphone.

test.use({ viewport: { width: 390, height: 844 } })

/** What iOS does when the app is opened again: no reload, only a visibility change. */
const reopen = (page: Page) => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) })

test('a session paused last night doesn’t offer Resume in the morning', async ({ page }) => {
  await page.clock.install({ time: new Date(2027, 0, 4, 17, 0) })
  await page.goto('/')
  await page.getByRole('button', { name: 'Not now' }).first().click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    for (const ch of ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()

  await page.clock.setSystemTime(new Date(2027, 0, 5, 9, 0))
  await reopen(page)
  await expect(page.locator('.date .short')).toHaveText('Tue, Jan 5')
  await expect(page.getByRole('button', { name: 'Resume' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Begin' }).click()
  await expect(page.locator('.sess-head')).toBeVisible()
})

test('a page answered from the host’s cache doesn’t make the clock look wrong', async ({ page }) => {
  await page.clock.install()
  let asked = 0
  await page.route('/', async (route) => {
    if (route.request().method() !== 'HEAD') return route.fallback()
    asked++
    await route.fulfill({ status: 200, headers: { date: new Date().toUTCString(), age: '204000' } })
  })
  await page.goto('/')
  await expect.poll(() => asked).toBeGreaterThan(0)
  await page.clock.runFor(61_000) // Today redraws each minute
  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible()
  await expect(page.getByText(/clock is off/)).toHaveCount(0)
})

test('the timed-calls drill keeps its tones on with the ring switch off, and gives the sound back after', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }) })
  const session = () => page.evaluate(() => (navigator as unknown as { audioSession: { type: string } }).audioSession.type)
  await page.goto('/')
  await page.getByRole('link', { name: 'Coach' }).click()
  await page.getByRole('heading', { name: 'Timed calls' }).click()
  await page.getByRole('button', { name: 'Start a match' }).click()
  await expect(page.locator('.drill')).toBeVisible()
  expect(await session()).toBe('playback')
  // Again, from the results screen.
  await page.getByRole('button', { name: 'Stop' }).click()
  expect(await session()).toBe('auto')
  await page.getByRole('button', { name: 'Run another match' }).click()
  await expect(page.locator('.drill')).toBeVisible()
  expect(await session()).toBe('playback')
  // Left mid-match with the Back button.
  await page.goBack()
  await expect(page.locator('.drill')).toHaveCount(0)
  expect(await session()).toBe('auto')
})

test('leaving while the browser asks for the microphone doesn’t leave it on', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { allow: () => void; stopped: number }
    w.stopped = 0
    const stream = { getTracks: () => [{ stop: () => { w.stopped++ } }] }
    const getUserMedia = () => new Promise((r) => { w.allow = () => r(stream) })
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true })
  })
  await page.goto('/coach')
  const part = page.getByRole('region', { name: 'Presentation practice' })
  await part.getByRole('heading', { name: 'Presentation practice' }).click()
  await part.getByRole('checkbox', { name: /Record it/ }).check()
  await part.getByRole('button', { name: 'Start' }).click()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Drive coach' })).toHaveCount(0)
  await page.evaluate(() => (window as unknown as { allow: () => void }).allow())
  await expect.poll(() => page.evaluate(() => (window as unknown as { stopped: number }).stopped)).toBe(1)
})
