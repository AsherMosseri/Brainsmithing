import { expect, test, type Page } from '@playwright/test'
import { button, look, onDevice, openAloud, openTask, RECORD, STOP } from './aloud'
import { logOf } from './after-session'
import { headingOf } from './helpers'

// Out loud with Chromium's made-up microphone, which beeps once a second
// (playwright.config.ts, "chromium-mic"): a take, the first beside the last, what's
// kept on the device and how it goes, and a take that ends when the page is hidden.

/** Remembers every microphone it hands over, so a test can ask whether any is still on. */
const watchMics = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { mics: MediaStreamTrack[] }, real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
  w.mics = []
  navigator.mediaDevices.getUserMedia = async (c) => { const s = await real(c); w.mics.push(...s.getTracks()); return s }
})
const mics = (page: Page) => page.evaluate(() => (window as unknown as { mics: MediaStreamTrack[] }).mics.map((t) => t.readyState))
const time = (page: Page) => page.getByRole('timer')
/** One take of a second or two. */
async function record(page: Page) {
  await button(page, RECORD).click()
  await expect(time(page)).toBeVisible()
  await expect(time(page)).not.toHaveText('0:00')
  await button(page, STOP).click()
  await expect(headingOf(page)).toHaveText('Hear it back')
}

test.beforeEach(async ({ page }) => { await watchMics(page) })

test('a take, heard back, and another beside it; the microphone is off in between', async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = [], sent: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await openAloud(page)
  await openTask(page, 'Tell a story', 'The goat at the concert')
  page.on('request', (r) => { if (r.method() === 'POST' || r.method() === 'PUT') sent.push(r.url()) })
  expect(await mics(page)).toEqual([])
  await record(page)
  await expect(headingOf(page)).toBeFocused()
  await expect.poll(() => mics(page)).toEqual(['ended'])
  await expect(page.getByText(/^It’s \d+ seconds? long\./)).toBeVisible()
  await button(page, 'Play your recording').click()
  await expect(button(page, 'Pause your recording')).toBeVisible()
  // At the end it's back at the start.
  await expect(button(page, 'Play your recording')).toBeVisible({ timeout: 15_000 })
  await button(page, 'Try it again').click()
  await expect(headingOf(page)).toBeFocused()
  await record(page)
  expect(await mics(page)).toEqual(['ended', 'ended'])
  for (const name of ['Play the first one', 'Play this one']) await expect(button(page, name)).toBeVisible()
  // Playing one stops the other.
  await button(page, 'Play the first one').click()
  await button(page, 'Play this one').click()
  await expect(button(page, 'Pause the first one')).toHaveCount(0)
  await expect.poll(() => onDevice(page)).toEqual([2, 2])
  await button(page, 'Delete the first one').click()
  await expect(page.getByText('That recording is deleted.')).toBeVisible()
  await expect.poll(() => onDevice(page)).toEqual([1, 1])
  await button(page, 'Good enough, stop here').click()
  await expect(headingOf(page)).toHaveText('Said, and done.')
  const log = JSON.stringify((await logOf(page)).filter((e) => e.skill?.startsWith('say.')))
  expect(log).not.toMatch(/audio|seconds|ms"/)
  expect(sent).toEqual([])
  expect(errors).toEqual([])
})

test('by the keyboard: Enter begins and ends it, focus stays on the button, and Esc ends a take before it leaves', async ({ page }) => {
  await openAloud(page)
  await openTask(page, 'Ask and answer', 'Two more days')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: 'Recording.' })).toHaveCount(1)
  await expect(time(page)).toHaveText('0:01')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Hear it back')
  await button(page, 'Try it again').click()
  await button(page, RECORD).focus()
  await page.keyboard.press('Space')
  await expect(button(page, STOP)).toBeFocused()
  await expect(time(page)).toHaveText('0:01')
  await page.keyboard.press('Space')
  await expect(headingOf(page)).toHaveText('Hear it back')
})

test('the newest six stay, and are there after a reload; one goes at once, and all of them when asked', async ({ page }) => {
  test.setTimeout(180_000)
  await openAloud(page)
  await openTask(page, 'Ask and answer', 'Two more days')
  for (let i = 0; i < 8; i++) { if (i) await button(page, 'Try it again').click(); await record(page) }
  await expect(page.getByText('which is plenty')).toBeVisible()
  await expect.poll(() => onDevice(page)).toEqual([6, 6])
  await page.goto('/aloud')
  await expect(page.locator('.al-kept li')).toHaveCount(6)
  await button(page, 'Play recording 1, Two more days').click()
  await expect(button(page, 'Pause recording 1, Two more days')).toBeVisible()
  await button(page, 'Delete recording 1, Two more days').click()
  await expect(page.locator('.al-kept li')).toHaveCount(5)
  await expect(page.getByRole('heading', { name: 'Your recordings' })).toBeFocused()
  await button(page, 'Delete all recordings').click()
  await button(page, 'Keep them').click()
  expect(await onDevice(page)).toEqual([5, 5])
  await button(page, 'Delete all recordings').click()
  await button(page, 'Delete them all').click()
  await expect(page.getByText('All recordings are deleted.')).toBeVisible()
  await expect(page.locator('.al-kept li')).toHaveCount(0)
  expect(await onDevice(page)).toEqual([0, 0])
})

test('out of sight, a take ends and is kept; left in the middle, it isn’t', async ({ page }) => {
  await openAloud(page)
  await openTask(page, 'Ask and answer', 'Two more days')
  await button(page, RECORD).click()
  await expect(time(page)).toHaveText('0:01')
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.getByText('The recording stopped when this page went out of sight.')).toBeVisible()
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }) })
  await expect.poll(() => onDevice(page)).toEqual([1, 1])
  await button(page, 'Try it again').click()
  await button(page, RECORD).click()
  await expect(time(page)).toHaveText('0:01')
  await button(page, /^Back$/).click()
  await expect(headingOf(page)).toHaveText('Out loud')
  await expect.poll(() => mics(page)).toEqual(['ended', 'ended'])
  expect(await onDevice(page)).toEqual([1, 1])
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })
  test('recording, and two takes side by side, fit and pass axe', async ({ page }) => {
    test.setTimeout(120_000)
    await openAloud(page)
    await openTask(page, 'Describe it, or read it', 'Read it aloud: the ladder')
    await button(page, RECORD).click()
    await expect(button(page, STOP)).toBeInViewport({ ratio: 1 })
    await look(page, 'recording')
    // Most of the screen is still the text, to read from.
    expect(await page.locator('.actionbar').evaluate((e) => e.getBoundingClientRect().height / window.innerHeight)).toBeLessThan(0.35)
    // A press in its first 0.6 seconds isn't counted, and the test's clock can stand still while axe is at work.
    await expect(time(page)).not.toHaveText('0:00')
    await button(page, STOP).click()
    await expect(page.locator('main h1, main [role=alert]')).toHaveText(['Hear it back'])
    await look(page, 'one take')
    await button(page, 'Try it again').click()
    await record(page)
    await look(page, 'two takes')
    await button(page, 'Good enough, stop here').click()
    await button(page, 'Back to Out loud').click()
    await expect(page.locator('.al-kept li')).toHaveCount(2)
    await look(page, 'the recordings')
    await button(page, 'Delete all recordings').click()
    await look(page, 'asking before all of them go')
  })
})
