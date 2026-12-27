import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { masteredLog } from '../src/subjects/mental/sprint-fixture.ts'
import { headingOf, scan, solve, unfold } from './helpers'

// Sprint: the opt-in minute, on a controlled clock. A made-up backup gives the
// device its mastered tricks through Settings, the way a learner's own would
// arrive. Then: a whole minute with right, wrong and skipped problems, the best
// kept across a reload, pauses that stop the clock, bedtime, midnight, and a
// small phone.

const TRICKS = ['mm.b1', 'mm.a1', 'mm.b2']
const MONDAY = (h: number, m = 0, s = 0) => new Date(2027, 0, 4, h, m, s)
const BEDTIME = { school: '22:00', weekend: '23:00' }
const WAKE = { school: '06:30', weekend: '08:30' }

const games = (page: Page) => page.getByRole('button', { name: 'Games and puzzles' })
const entry = (page: Page) => page.getByRole('button', { name: '60-second sprint' })
/** Opens it from Today, by way of Games and puzzles. */
async function openIt(page: Page) {
  await games(page).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await entry(page).click()
}
const seconds = (page: Page) => page.locator('.sess-head .count')

type Ev = { k: string; key?: string; val?: unknown }
/** Everything in the device's log. */
const events = (page: Page) => page.evaluate(() => new Promise<Ev[]>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').getAll()
    q.onsuccess = () => { resolve(q.result as Ev[]); open.result.close() }
    q.onerror = () => reject(q.error)
  }
}))
const bests = async (page: Page) => (await events(page)).filter((e) => e.k === 'st' && e.key?.startsWith('sprint.best.'))

/** Opens the app at `now` and restores a backup in which the tricks are mastered; ends on Today. */
async function withMastered(page: Page, now: Date, settings: Record<string, unknown> = {}) {
  await page.clock.install({ time: now })
  await page.goto('/settings')
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
  const t = now.getTime() - 86_400_000
  const more = Object.entries({ 'asked.bedtime': true, ...settings }).map(([key, val], i) => ({ k: 'st', t: t + i, key, val }))
  const backup = { format: 'brainsmithing-backup', version: 1, events: masteredLog(TRICKS, now.getTime(), more) }
  await page.locator('input[type=file]').setInputFiles({ name: 'backup.json.gz', mimeType: 'application/gzip', buffer: gzipSync(JSON.stringify(backup)) })
  await expect(page.getByText(/^Restored \d+ answers and settings/)).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
}

/** Starts a sprint from Today with the clock stopped at `at`. */
async function start(page: Page, at: Date) {
  await page.clock.pauseAt(at)
  await openIt(page)
  await expect(headingOf(page)).toHaveText('60-second sprint')
  await page.keyboard.press('Enter')
  await expect(page.locator('h1.prompt')).toBeVisible()
  await expect(seconds(page)).toHaveText('60 s')
}

const promptOf = async (page: Page) => (await page.locator('h1.prompt').textContent()) ?? ''
const wrongFor = (right: string) => (right === '1' ? '2' : '1')

/** Answers the problem on screen, then waits for the next one. */
async function answer(page: Page, how: 'right' | 'wrong' | 'skip'): Promise<{ prompt: string; right: string }> {
  const prompt = await promptOf(page)
  const right = solve(prompt)!
  expect(right, prompt).not.toBeNull()
  if (how === 'skip') await page.getByRole('button', { name: 'Skip' }).click()
  else {
    for (const ch of how === 'right' ? right : wrongFor(right)) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  // The same problem never comes back soon, so a new prompt means the answer went in.
  await expect(page.locator('h1.prompt')).not.toHaveText(prompt)
  return { prompt, right }
}

test('nothing is offered until times tables are known', async ({ page }) => {
  await page.goto('/')
  await games(page).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await expect(page.getByRole('button', { name: 'Sudoku' })).toBeVisible()
  await expect(entry(page)).toHaveCount(0)
  // Not by its address either.
  await page.goto('/sprint')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('a minute: the score, the right answers after it, and a best that’s kept', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await withMastered(page, MONDAY(17))
  const before = (await events(page)).length
  await page.clock.pauseAt(MONDAY(17, 5))
  await openIt(page)
  await expect(headingOf(page)).toHaveText('60-second sprint')
  await expect(headingOf(page)).toBeFocused()
  await expect(page.getByText('There’s no best yet, so the first one sets it.')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(seconds(page)).toHaveText('60 s')
  await expect(page.locator('h1.prompt')).toBeFocused()

  await answer(page, 'right')
  await expect(page.locator('h1.prompt')).toBeFocused()
  await page.clock.runFor(2000)
  await expect(seconds(page)).toHaveText('58 s')
  // The countdown isn't read out: one note near the end is all. (The answer box is an <output>, so it has the status role too.)
  const note = page.locator('.sprint p[role=status]')
  await expect(seconds(page)).toHaveAttribute('aria-live', 'off')
  await expect(note).toHaveText('')
  const wrong = await answer(page, 'wrong')
  // A miss isn't marked during the minute.
  await expect(page.locator('.verdict')).toHaveCount(0)
  const skipped = await answer(page, 'skip')
  await expect(page.locator('h1.prompt')).toBeFocused()
  await answer(page, 'right')
  await answer(page, 'right')
  await page.clock.runFor(48_000)
  await expect(seconds(page)).toHaveText('10 s')
  await expect(note).toHaveText('10 seconds left')
  // Typed but not checked when the minute ends: it doesn't count.
  await page.keyboard.press('7')
  await page.clock.runFor(10_000)

  await expect(headingOf(page)).toHaveText('Time’s up. 3 right.')
  await expect(headingOf(page)).toBeFocused()
  await expect(page.getByText('That’s your first one with the keyboard, so it’s your best so far.')).toBeVisible()
  const rows = page.getByRole('region', { name: 'The answers to the others' }).getByRole('listitem')
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(0)).toContainText(wrong.prompt)
  await expect(rows.nth(0)).toContainText(`You wrote ${wrongFor(wrong.right)}.`)
  expect(((await rows.nth(0).locator('.v').textContent()) ?? '').replace(/,/g, '')).toBe(wrong.right)
  await expect(rows.nth(1)).toContainText(skipped.prompt)
  await expect(rows.nth(1)).toContainText('Skipped.')

  // An Enter meant for the last answer doesn't close the result; a later one does.
  await page.keyboard.press('Enter')
  await page.clock.runFor(1500)
  await expect(headingOf(page)).toHaveText('Time’s up. 3 right.')
  await page.keyboard.press('Enter')
  await expect(page.locator('.plan-line')).toBeVisible()

  // The best is the only thing recorded: no attempts, so nothing for reviews or ability.
  await expect.poll(async () => (await bests(page)).map((e) => e.val)).toEqual([3])
  const kept = await bests(page)
  expect(kept[0].key).toMatch(/^sprint\.best\.kbd\.w[a-z0-9]{5}$/)
  expect(await events(page)).toHaveLength(before + 1)

  // It's there after a reload, and a slower minute leaves it alone.
  await page.clock.resume()
  await page.reload()
  await start(page, MONDAY(17, 30))
  await answer(page, 'right')
  await page.clock.runFor(60_000)
  await expect(headingOf(page)).toHaveText('Time’s up. 1 right.')
  await expect(page.getByText('Your best with the keyboard is still 3.')).toBeVisible()
  await page.clock.runFor(1500)

  // Again, to match it, then to beat it.
  await page.getByRole('button', { name: 'Go again' }).click()
  await expect(seconds(page)).toHaveText('60 s')
  for (let i = 0; i < 3; i++) await answer(page, 'right')
  await page.clock.runFor(60_000)
  await expect(page.getByText('That matches your best with the keyboard.')).toBeVisible()
  await page.clock.runFor(1500)
  await page.getByRole('button', { name: 'Go again' }).click()
  await expect(seconds(page)).toHaveText('60 s')
  for (let i = 0; i < 4; i++) await answer(page, 'right')
  await page.clock.runFor(60_000)
  await expect(page.getByText('That beats your best of 3 with the keyboard.')).toBeVisible()
  await expect.poll(async () => (await bests(page)).map((e) => e.val).sort()).toEqual([3, 4])
  await page.clock.runFor(1500)
  await page.getByRole('button', { name: 'Back to today' }).click()
  await openIt(page)
  await expect(page.getByText('Your best is 4 right with the keyboard.')).toBeVisible()
  expect(errors).toEqual([])
})

test('the minute waits while the app is away, asleep or paused, and leaving keeps nothing', async ({ page }) => {
  await withMastered(page, MONDAY(17))
  await start(page, MONDAY(17, 5))
  await answer(page, 'right')
  await page.clock.runFor(3000)
  await expect(seconds(page)).toHaveText('57 s')

  // To the background and back a while later.
  const first = await promptOf(page)
  const show = (state: 'hidden' | 'visible') => page.evaluate((v) => {
    Object.defineProperty(document, 'visibilityState', { value: v, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
  await show('hidden')
  await page.clock.runFor(120_000)
  await show('visible')
  await expect(headingOf(page)).toHaveText('Paused with 57 s left')
  await expect(headingOf(page)).toBeFocused()
  // The problem was put away, so a pause doesn't buy time to think about it.
  await expect(page.getByText(first, { exact: true })).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(seconds(page)).toHaveText('57 s')
  await expect(page.locator('h1.prompt')).toBeFocused()
  await expect(page.locator('h1.prompt')).not.toHaveText(first)

  // The device sleeps without telling the page: timers just stop, then five minutes have gone by.
  await page.clock.runFor(5000)
  await expect(seconds(page)).toHaveText('52 s')
  await page.clock.fastForward(300_000)
  await expect(headingOf(page)).toHaveText('Paused with 52 s left')
  await page.getByRole('button', { name: 'Resume' }).click()
  await expect(seconds(page)).toHaveText('52 s')

  // Esc pauses, and leaving from there is fine: no best, no answers.
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Paused with 52 s left')
  await page.getByRole('button', { name: 'Back to today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
  expect(await bests(page)).toEqual([])

  // The Back button mid-minute is the same.
  await openIt(page)
  await page.getByRole('button', { name: /^Start/ }).click()
  await answer(page, 'right')
  await page.goBack()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await page.clock.runFor(60_000)
  expect(await bests(page)).toEqual([])
})

test('nothing timed in wind-down or after bedtime, even one paused before it', async ({ page }) => {
  await withMastered(page, MONDAY(20, 0), { bedtime: BEDTIME, wake: WAKE, windDown: 60 })
  await expect(games(page)).toBeVisible()
  await start(page, MONDAY(20, 58))
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  // Wind-down starts at 9:00 pm.
  await page.clock.runFor(180_000)
  await expect(page.getByText(/timed rounds are done for today/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Resume' })).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(games(page)).toHaveCount(0)
  // After bedtime too, and not by its address.
  await page.clock.resume()
  await page.clock.setSystemTime(MONDAY(22, 30))
  await page.goto('/sprint')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
  await expect(games(page)).toHaveCount(0)
})

test('a minute that runs past midnight counts like any other', async ({ page }) => {
  await withMastered(page, MONDAY(23, 50))
  await start(page, MONDAY(23, 59, 40))
  await answer(page, 'right')
  await page.clock.runFor(30_000)
  await expect(seconds(page)).toHaveText('30 s')
  await answer(page, 'right')
  await page.clock.runFor(30_000)
  await expect(headingOf(page)).toHaveText('Time’s up. 2 right.')
  await expect.poll(async () => (await bests(page)).map((e) => e.val)).toEqual([2])
})

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`a small phone, ${scheme}`, () => {
    test.use({ viewport: { width: 320, height: 568 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('fits, passes axe, and works by touch', async ({ page }) => {
      test.setTimeout(60_000)
      const fits = async (where: string) => expect(await page.evaluate(() => document.documentElement.scrollWidth), where).toBeLessThanOrEqual(320)
      // The clock runs by itself here: axe needs its timers.
      await withMastered(page, MONDAY(17))
      await games(page).click()
      expect((await entry(page).boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await fits('Games and puzzles')
      await scan(page, 'the games, with the sprint')
      await entry(page).click()
      await expect(headingOf(page)).toHaveText('60-second sprint')
      await fits('the intro')
      await scan(page, 'sprint intro')
      await page.getByRole('button', { name: /^Start/ }).click()
      await expect(page.locator('h1.prompt')).toBeVisible()
      await fits('a problem')
      await expect(page.locator('h1.prompt')).toBeInViewport({ ratio: 1 })
      await expect(page.locator('.caret')).toHaveCSS('animation-name', 'none')
      for (const b of await page.locator('.sprint button').all()) {
        await expect(b).toBeInViewport({ ratio: 1 })
        const box = (await b.boundingBox())!
        expect(box.height).toBeGreaterThanOrEqual(44)
        expect(box.width).toBeGreaterThanOrEqual(44)
      }
      await scan(page, 'sprint problem')
      const prompt = await promptOf(page)
      for (const ch of solve(prompt)!) await page.getByRole('button', { name: ch, exact: true }).click()
      await page.getByRole('button', { name: /^Check/ }).click()
      await expect(page.locator('h1.prompt')).not.toHaveText(prompt)
      await page.getByRole('button', { name: 'Skip' }).click()
      await page.getByRole('button', { name: /^Pause/ }).click()
      await expect(headingOf(page)).toHaveText(/^Paused with \d+ s left$/)
      await fits('paused')
      await scan(page, 'sprint paused')
      await page.getByRole('button', { name: /^Resume/ }).click()
      await expect(page.locator('h1.prompt')).toBeVisible()
      await page.clock.runFor(60_000)
      await expect(headingOf(page)).toHaveText('Time’s up. 1 right.')
      await expect(page.getByText('That’s your first one with the keypad, so it’s your best so far.')).toBeVisible()
      await fits('the result')
      await scan(page, 'sprint result')
    })
  })
}

test('Stats sets times-table speed beside this device’s own typing time', async ({ page }) => {
  await withMastered(page, MONDAY(17))
  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { name: 'Mental math' })).toBeVisible()
  await unfold(page)
  await expect(page.getByRole('heading', { name: 'Speed' })).toBeVisible()
  // No timing check on this device yet, so nothing to measure against.
  await expect(page.getByText(/Knowing them by heart/)).toHaveCount(0)
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    for (const ch of (await promptOf(page)).replace(/,/g, '')) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('.sess-head .block')).not.toHaveText('Timing check')
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { name: 'Mental math' })).toBeVisible()
  await unfold(page)
  await expect(page.getByText(/Knowing them by heart means about [\d.]+ s on this device: [\d.]+ s to type a number, plus a second to think\./)).toBeVisible()
})
