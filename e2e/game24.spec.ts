import { gzipSync } from 'node:zlib'
import { expect, test, type Page } from '@playwright/test'
import { frac, showFrac, type Frac } from '../src/gen/frac.ts'
import { apply, OPS, stepText, wayFrom, type Op, type Step } from '../src/games/solve24.ts'
import { masteredLog } from '../src/subjects/mental/sprint-fixture.ts'
import { headingOf, scan } from './helpers'

// The 24 game: offered under Games and puzzles after a first session, played by tapping and
// by keyboard, with undo, hints and a whole way shown; nothing recorded; calm
// in the evening; and a small phone in light and dark. The puzzles are random,
// so each test reads the numbers and works out its moves with the app's solver
// (which the unit tests check against a separate search).

const MONDAY = (h: number, m = 0) => new Date(2027, 0, 4, h, m)
const BEDTIME = { school: '22:00', weekend: '23:00' }
const WAKE = { school: '06:30', weekend: '08:30' }

const games = (page: Page) => page.getByRole('button', { name: 'Games and puzzles' })
const entry = (page: Page) => page.getByRole('button', { name: '24 game' })
/** Opens it from Today, by way of Games and puzzles. */
async function openIt(page: Page) {
  await games(page).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await entry(page).click()
}
const note = (page: Page) => page.locator('.game-note')
const tiles = (page: Page) => page.locator('.tiles button')
const op = (page: Page, o: Op) => page.locator('.ops button').nth(OPS.indexOf(o))
const KEY: Record<Op, string> = { '+': '+', '−': '-', '×': '*', '÷': '/' }

/** How many events the device's log holds. */
const logged = (page: Page) => page.evaluate(() => new Promise<number>((resolve, reject) => {
  const open = indexedDB.open('brainsmithing')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const q = open.result.transaction('events').objectStore('events').count()
    q.onsuccess = () => { resolve(q.result); open.result.close() }
    q.onerror = () => reject(q.error)
  }
}))

/** Opens the app at `now` with a backup in which a session ended yesterday; ends on Today. */
async function afterASession(page: Page, now: Date, o: { settings?: Record<string, unknown>; tricks?: string[] } = {}) {
  await page.clock.install({ time: now })
  await page.goto('/settings')
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
  const t = now.getTime() - 86_400_000
  const more: Record<string, unknown>[] = [
    { k: 'ss', t, phase: 'start', len: 10 },
    { k: 'ss', t: t + 60_000, phase: 'end', left: 0 },
    ...Object.entries({ 'asked.bedtime': true, ...o.settings }).map(([key, val], i) => ({ k: 'st', t: t + 120_000 + i, key, val })),
  ]
  const backup = { format: 'brainsmithing-backup', version: 1, events: masteredLog(o.tricks ?? [], now.getTime(), more) }
  await page.locator('input[type=file]').setInputFiles({ name: 'backup.json.gz', mimeType: 'application/gzip', buffer: gzipSync(JSON.stringify(backup)) })
  await expect(page.getByText(/^Restored \d+ answers and settings/)).toBeVisible()
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
}

/** The puzzle's numbers, from its heading. */
async function numbersOf(page: Page): Promise<number[]> {
  await expect(headingOf(page)).toHaveText(/^Make 24 from \d+, \d+, \d+ and \d+$/)
  return [...((await headingOf(page).textContent()) ?? '').replace('Make 24', '').matchAll(/\d+/g)].map((m) => Number(m[0]))
}
const fracs = (numbers: number[]) => numbers.map((n) => frac(n))

/** The four places in order: each one's number, or null once it's empty (key hints left out). */
const places = (page: Page) => page.locator('.tiles').evaluate((el) => [...el.children].map((c) => (c.tagName === 'BUTTON' ? c.firstChild!.textContent : null)))

/** After a merge: one tile fewer, or none once the last merge made 24. */
const merged = (page: Page, before: number) => expect(tiles(page)).toHaveCount(before === 2 ? 0 : before - 1)

/** Where a step's two numbers are. */
async function find(page: Page, s: Pick<Step, 'a' | 'b'>): Promise<[number, number]> {
  const at = await places(page)
  const a = at.indexOf(showFrac(s.a))
  const b = at.findIndex((x, i) => i !== a && x === showFrac(s.b))
  expect(a, `${showFrac(s.a)} in ${at.join(' ')}`).toBeGreaterThanOrEqual(0)
  expect(b, `${showFrac(s.b)} in ${at.join(' ')}`).toBeGreaterThanOrEqual(0)
  return [a, b]
}
const place = (page: Page, i: number) => page.locator('.tiles > *').nth(i)

/** Makes a merge that leads to 24, or any merge but the last. */
async function byTap(page: Page, s: Step) {
  const before = await tiles(page).count()
  const [a, b] = await find(page, s)
  await place(page, a).click()
  await expect(place(page, a)).toHaveAttribute('aria-pressed', 'true')
  await op(page, s.op).click()
  await expect(op(page, s.op)).toHaveAttribute('aria-pressed', 'true')
  await place(page, b).click()
  await merged(page, before)
}
async function byKey(page: Page, s: Step) {
  const before = await tiles(page).count()
  const [a, b] = await find(page, s)
  await page.keyboard.press(String(a + 1))
  await page.keyboard.press(KEY[s.op])
  await page.keyboard.press(String(b + 1))
  await merged(page, before)
}

/** A first move after which 24 can't be made, or null for the few sets (3, 3, 3 and 8) where every one works. */
function deadEnd(numbers: number[]): Step | null {
  const all: Frac[] = fracs(numbers)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const o of OPS) {
    if (i === j) continue
    const out = apply(all[i], o, all[j])!
    if (!wayFrom([...all.filter((_, k) => k !== i && k !== j), out])) return { a: all[i], op: o, b: all[j], out }
  }
  return null
}

test('it isn’t there on the first day, by its address either', async ({ page }) => {
  await page.goto('/')
  await games(page).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await expect(page.getByRole('button', { name: 'Sudoku' })).toBeVisible()
  await expect(entry(page)).toHaveCount(0)
  await page.goto('/24')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('a puzzle by tapping: merge down to 24, then another, with nothing recorded', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await afterASession(page, MONDAY(17))
  const before = await logged(page)
  await openIt(page)
  await expect(page).toHaveURL(/\/24$/)
  await expect(page).toHaveTitle('24 game – Brainsmithing')
  await expect(headingOf(page)).toBeFocused()
  await expect(page.getByText('Use each number once.')).toBeVisible()
  await expect(tiles(page)).toHaveCount(4)

  const numbers = await numbersOf(page)
  expect(await places(page)).toEqual(numbers.map(String))
  const way = wayFrom(fracs(numbers))!
  for (const [i, s] of way.entries()) {
    await byTap(page, s)
    if (i === 2) break
    // The result is picked and ready, and one line says what happened.
    await expect(note(page)).toHaveText(`${stepText(s)} = ${showFrac(s.out)}`)
    await expect(page.locator('.tiles [aria-pressed=true]')).toHaveCount(1)
    await expect(page.locator('.ops [aria-pressed=true]')).toHaveCount(0)
  }
  await expect(headingOf(page)).toHaveText('That makes 24.')
  await expect(headingOf(page)).toBeFocused()
  await expect(page.locator('.made')).toHaveText(/ = 24$/)

  await page.getByRole('button', { name: 'Another puzzle' }).click()
  const next = await numbersOf(page)
  expect([...next].sort()).not.toEqual([...numbers].sort())
  await expect(headingOf(page)).toBeFocused()
  // How to play is said once a visit.
  await expect(page.getByText('Use each number once.')).toHaveCount(0)

  await page.getByRole('button', { name: /^Stop/ }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
  // The one thing kept is how hard the next one should be, on this device.
  expect(await logged(page)).toBe(before)
  expect(await page.evaluate(() => localStorage.getItem('games.24'))).toBe('1')
  expect(errors).toEqual([])
})

test('undo, start over, a hint, and a whole way shown', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await openIt(page)
  let numbers = await numbersOf(page)
  while (!deadEnd(numbers)) {
    const old = await headingOf(page).textContent()
    await page.getByRole('button', { name: 'Another puzzle' }).click()
    await expect(headingOf(page)).not.toHaveText(old!)
    numbers = await numbersOf(page)
  }
  const start = numbers.map(String)

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(note(page)).toHaveText('Nothing to undo yet.')
  await op(page, '+').click()
  await expect(note(page)).toHaveText('Pick a number first.')

  await page.getByRole('button', { name: 'Hint' }).click()
  const [first, second] = wayFrom(fracs(numbers))!
  await expect(note(page)).toHaveText(`Try ${stepText(first)}.`)

  // A move that can't reach 24: the hint says to go back, and going back works.
  await byTap(page, deadEnd(numbers)!)
  await page.getByRole('button', { name: 'Hint' }).click()
  await expect(note(page)).toHaveText('24 is out of reach from here. Undo once, and it’s possible again.')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(note(page)).toHaveText(/^Back to /)
  expect(await places(page)).toEqual(start)

  await byTap(page, first)
  await byTap(page, second)
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(tiles(page)).toHaveCount(4)
  expect(await places(page)).toEqual(start)

  await page.getByRole('button', { name: 'Show a way' }).click()
  await expect(headingOf(page)).toHaveText('One way to make 24')
  await expect(headingOf(page)).toBeFocused()
  await expect(page.locator('.steps li')).toHaveCount(3)
  await expect(page.locator('.steps li').last()).toHaveText(/ = 24$/)
  await expect(page.locator('.made')).toHaveText(/ = 24$/)
  await page.getByRole('button', { name: 'Back to today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
})

test('a puzzle with the keyboard only, and focus that stays with the result', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await games(page).click()
  await entry(page).focus()
  await page.keyboard.press('Enter')
  const numbers = await numbersOf(page)
  await expect(headingOf(page)).toBeFocused()
  const way = wayFrom(fracs(numbers))!
  const [, to] = await find(page, way[0])
  await byKey(page, way[0])
  // The keys show their hints now, and focus is on the result, where the second number was.
  await expect(page.getByText(/^Keys: 1 to 4/)).toBeVisible()
  await expect(place(page, to)).toBeFocused()
  await expect(place(page, to)).toHaveAttribute('aria-pressed', 'true')

  await page.keyboard.press('Backspace')
  await expect(tiles(page)).toHaveCount(4)
  await page.keyboard.press('h')
  await expect(note(page)).toHaveText(`Try ${stepText(way[0])}.`)
  await byKey(page, way[0])
  await page.keyboard.press('r')
  await expect(tiles(page)).toHaveCount(4)

  await byKey(page, way[0])
  await byKey(page, way[1])
  await byKey(page, way[2])
  await expect(headingOf(page)).toHaveText('That makes 24.')
  await expect(headingOf(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await numbersOf(page)
  await expect(headingOf(page)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.plan-line')).toBeVisible()
})

test('no games in wind-down or after bedtime; one already open can be finished', async ({ page }) => {
  await afterASession(page, MONDAY(20, 50), { settings: { bedtime: BEDTIME, wake: WAKE, windDown: 60 } })
  await openIt(page)
  const numbers = await numbersOf(page)
  await expect(page.getByRole('button', { name: 'Another puzzle' })).toBeVisible()
  // Wind-down starts at 9:00 pm.
  await page.clock.runFor(11 * 60_000)
  await expect(page.getByRole('button', { name: 'Another puzzle' })).toHaveCount(0)
  for (const s of wayFrom(fracs(numbers))!) await byTap(page, s)
  await expect(headingOf(page)).toHaveText('That makes 24.')
  await expect(page.getByText(/games are done for today/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Another puzzle' })).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(games(page)).toHaveCount(0)
  // After bedtime too, and not by its address.
  await page.clock.setSystemTime(MONDAY(22, 30))
  await page.goto('/24')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
  await expect(games(page)).toHaveCount(0)
})

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`a small phone, ${scheme}`, () => {
    test.use({ viewport: { width: 320, height: 568 }, colorScheme: scheme, reducedMotion: 'reduce' })

    test('fits, passes axe, and every button is a 44 px target', async ({ page }) => {
      test.setTimeout(60_000)
      const fits = async (where: string) => expect(await page.evaluate(() => document.documentElement.scrollWidth), where).toBeLessThanOrEqual(320)
      const targets = async (within: string) => {
        for (const b of await page.locator(`${within} button`).all()) {
          const box = (await b.boundingBox())!
          expect(box.height).toBeGreaterThanOrEqual(44)
          expect(box.width).toBeGreaterThanOrEqual(44)
        }
      }
      await afterASession(page, MONDAY(17), { tricks: ['mm.b1'] })
      const more = page.getByRole('region', { name: 'Whenever you like' })
      await expect(more.getByRole('button')).toHaveText(['Lessons', 'Games and puzzles', 'A longer read', 'Write something'])
      await targets('.more')
      await fits('Today')
      await scan(page, 'Today with the extras')
      await games(page).click()
      const quick = page.getByRole('region', { name: 'Focus and numbers' })
      await expect(quick.getByRole('button')).toHaveText(['Find the rule', 'Spot on the line', 'Rough guesses', '24 game', '60-second sprint'])
      await fits('Games and puzzles')
      await page.getByRole('button', { name: /^Today/ }).click()

      await openIt(page)
      const numbers = await numbersOf(page)
      await fits('a puzzle')
      await targets('.game')
      for (const b of await page.locator('.tiles button, .ops button').all()) await expect(b).toBeInViewport({ ratio: 1 })
      await scan(page, 'a 24 puzzle')
      const way = wayFrom(fracs(numbers))!
      await byTap(page, way[0])
      await op(page, '+').click()
      await fits('a merge')
      await scan(page, 'a 24 puzzle after a merge')
      await page.getByRole('button', { name: 'Start over' }).click()
      await expect(tiles(page)).toHaveCount(4)
      for (const s of way) await byTap(page, s)
      await expect(headingOf(page)).toHaveText('That makes 24.')
      await fits('solved')
      await scan(page, 'a 24 puzzle solved')
      await page.getByRole('button', { name: 'Another puzzle' }).click()
      await numbersOf(page)
      await page.getByRole('button', { name: 'Show a way' }).click()
      await expect(headingOf(page)).toHaveText('One way to make 24')
      await fits('a way shown')
      await scan(page, 'a way shown')
    })
  })
}
