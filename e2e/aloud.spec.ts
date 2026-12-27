import { expect, test, type Page } from '@playwright/test'
import { button, look, onDevice, openAloud, openTask, RECORD } from './aloud'
import { logOf } from './after-session'
import { headingOf } from './helpers'

// Out loud with no microphone to be had: a browser that doesn't record at all, one
// that's told no, and one with none. The task goes on without it. Real recordings,
// with a made-up microphone, are in aloud-mic.spec.ts.

type Win = Window & { asked: number }
/** `none` takes recording away. Otherwise asking for the microphone fails with this error. */
const mic = (page: Page, how: 'none' | 'NotAllowedError' | 'NotFoundError' | 'NotReadableError') => page.addInitScript((how) => {
  const w = window as unknown as Win
  w.asked = 0
  if (how === 'none') { Object.defineProperty(window, 'MediaRecorder', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); return }
  if (!('MediaRecorder' in window)) Object.defineProperty(window, 'MediaRecorder', { value: class { /* there, and never reached */ }, configurable: true })
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => { w.asked++; return Promise.reject(new DOMException('no', how)) } }, configurable: true })
}, how)
const asked = (page: Page) => page.evaluate(() => (window as unknown as Win).asked)

test('told no: it says how to allow it, and the task goes on without', async ({ page }) => {
  await mic(page, 'NotAllowedError')
  await openAloud(page)
  await openTask(page, 'Tell a story', 'The goat at the concert')
  // Nothing asks for the microphone until Record is pressed.
  expect(await asked(page)).toBe(0)
  await button(page, RECORD).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert')).toContainText('The microphone is off for this page.')
  expect(await asked(page)).toBe(1)
  await expect(button(page, RECORD)).toBeFocused()
  await button(page, 'I’ve said it, no recording').click()
  await expect(headingOf(page)).toHaveText('Look back at it')
  await expect(headingOf(page)).toBeFocused()
  await expect(button(page, /^Play/)).toHaveCount(0)
  await button(page, 'Good enough, stop here').click()
  await expect(headingOf(page)).toHaveText('Said, and done.')
  // The log knows that it was done, and nothing more.
  const mine = (await logOf(page)).filter((e) => e.skill?.startsWith('say.'))
  expect(mine).toHaveLength(1); expect(mine[0]).toMatchObject({ k: 'mk', skill: 'say.goat', mark: 'placed' })
  expect(await onDevice(page)).toEqual([0, 0])
})

test('no microphone, or one that’s busy, is said as that', async ({ page }) => {
  await mic(page, 'NotFoundError')
  await openAloud(page)
  await button(page, 'Open it').click()
  await button(page, RECORD).click()
  await expect(page.getByRole('alert')).toContainText('no microphone that the browser can find')
  await page.evaluate(() => { Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => Promise.reject(new DOMException('no', 'NotReadableError')) }, configurable: true }) })
  await button(page, RECORD).click()
  await expect(page.getByRole('alert')).toContainText('Something else has the microphone.')
})

test('by the keyboard alone, in a browser that doesn’t record: a story told three times', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await mic(page, 'none')
  await openAloud(page)
  await openTask(page, 'Tell a story', 'The same story, shorter')
  await expect(page.getByText('This browser can’t record.')).toBeVisible()
  await expect(button(page, RECORD)).toHaveCount(0)
  for (const at of ['1 of 3: The whole story', '2 of 3: In 45 seconds', '3 of 3: In 30 seconds']) {
    await expect(page.getByText(at, { exact: true })).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(headingOf(page)).toHaveText('Look back at it')
    await page.keyboard.press('Enter')
  }
  await expect(headingOf(page)).toHaveText('Said, and done.')
  await button(page, 'Back to Out loud').click()
  await expect(headingOf(page)).toHaveText('Out loud')
  await expect(button(page, /^The same story, shorter.*done$/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.plan-line')).toBeVisible()
  expect(errors).toEqual([])
})

test('a question nobody expected: handed over when it’s asked for, and another in its place', async ({ page }) => {
  await mic(page, 'none')
  await openAloud(page)
  await openTask(page, 'Ask and answer', 'A question you didn’t expect')
  await expect(page.locator('.al-dealt')).toBeEmpty()
  await button(page, 'Get a question').click()
  const first = await page.locator('.al-dealt').textContent()
  expect(first).toMatch(/\?$/)
  await button(page, 'Get another').click()
  await expect(page.locator('.al-dealt')).not.toHaveText(first!)
})

for (const c of [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', hasTouch: true },
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark', hasTouch: true },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', hasTouch: false },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', hasTouch: false },
] as const) test.describe(c.name, () => {
  test.use({ viewport: c.viewport, colorScheme: c.colorScheme, hasTouch: c.hasTouch, reducedMotion: 'reduce' })

  test('every screen fits, passes axe, and has buttons big enough to press', async ({ page }) => {
    test.setTimeout(180_000)
    await mic(page, 'NotAllowedError')
    await openAloud(page)
    await look(page, 'Out loud')
    for (const fold of await page.locator('details.jv-unit > summary').all()) await fold.click()
    await look(page, 'Out loud, unfolded')
    // A long text, a list, a question to be handed, and one that's said twice.
    for (const [unit, title] of [['Describe it, or read it', 'Read it aloud: the ladder'], ['Make a case', 'A plan with a hole in it'], ['Ask and answer', 'A question you didn’t expect'], ['Two listeners', 'Someone small, then someone sharp']] as const) {
      await openTask(page, unit, title)
      await expect(button(page, RECORD)).toBeInViewport({ ratio: 1 })
      await look(page, title)
      if (title.startsWith('A question')) { await button(page, 'Get a question').click(); await look(page, `${title}, handed`) }
      await button(page, RECORD).click()
      await expect(page.getByRole('alert')).toBeVisible()
      await look(page, `${title}, told no`)
      await button(page, 'I’ve said it, no recording').click()
      await look(page, `${title}, looking back`)
      const next = button(page, /^Next: /)
      if (await next.count()) { await expect(next).toBeInViewport({ ratio: 1 }); await next.click(); await button(page, 'I’ve said it, no recording').click(); await look(page, `${title}, the second time`) }
      await button(page, 'Good enough, stop here').click()
      await look(page, `${title}, done`)
      await button(page, 'Back to Out loud').click()
    }
  })

  test('with the text twice the size, nothing runs off the side', async ({ page }) => {
    test.setTimeout(120_000)
    await mic(page, 'NotAllowedError')
    await openAloud(page)
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    await look(page, 'Out loud, large')
    await openTask(page, 'What you made', 'A judge asks: what does it do?')
    await look(page, 'a task, large')
    await button(page, 'I’ve said it, no recording').click()
    await look(page, 'looking back, large')
  })
})
