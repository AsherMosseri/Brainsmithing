import { expect, test, type Page } from '@playwright/test'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, planOf, scan, unfold } from './helpers'

// The brain games: found on Today after a first session, each played to its
// end from the keyboard on a controlled clock, with what it leaves in the log
// and in Stats; no games in the evening; and every screen's look on a small
// phone and a Mac, light and dark. Answers are mostly whatever comes first:
// that right ones count as right is for the unit tests.

const more = (page: Page) => page.getByRole('button', { name: 'Games and puzzles' })
const verdict = (page: Page) => page.locator('.verdict')
const GAMES = { 'Number recall': 6, 'Lit path': 6, 'Look back': 3, 'Missing piece': 8, Trios: 5, 'Same shape, turned': 8, 'Find the rule': 5, 'Spot on the line': 8 }
type Name = keyof typeof GAMES

async function list(page: Page) {
  await more(page).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
}
async function begin(page: Page, name: Name) {
  await page.getByRole('button', { name, exact: true }).click()
  await expect(headingOf(page)).toHaveText(name)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: /^Stop/ })).toBeVisible()
}

/** Runs the clock until what's shown has been shown. Each step waits for the one before it to be drawn, so the clock goes a little at a time. */
async function watch(page: Page, then: RegExp) {
  for (let i = 0; i < 80 && !then.test((await headingOf(page).textContent()) ?? ''); i++) await page.clock.runFor(1200)
  await expect(headingOf(page)).toHaveText(then)
}

/** Gives an answer to the round on screen and checks it, or plays one step of a game that has no Check. */
async function answer(page: Page, name: Name) {
  switch (name) {
    case 'Number recall': {
      await watch(page, /^Type them/)
      for (let i = 0; i < 12; i++) await page.keyboard.press('1')
      break
    }
    case 'Lit path': {
      await watch(page, /^Tap them/)
      const check = page.getByRole('button', { name: /^Check/ })
      for (let i = 0; i < 16 && await check.isDisabled(); i++) await page.locator('.pl-path button').nth(i).click()
      break
    }
    case 'Missing piece': await page.keyboard.press('1'); break
    case 'Same shape, turned': await page.keyboard.press('2'); break
    case 'Trios': for (const i of [0, 1, 2]) await page.locator('.pl-tiles button').nth(i).click(); break
    case 'Spot on the line': await page.keyboard.press('ArrowRight'); break
    default: throw new Error(name)
  }
  await expect(page.getByRole('button', { name: /^Check/ })).toBeEnabled()
  await page.keyboard.press('Enter')
  await expect(verdict(page)).toHaveText(/\S/)
}

/** One round of Look back: Enter for the letters with nothing to compare, then 2 (different) for the rest. */
async function lookBack(page: Page) {
  for (let i = 0; i < 20 && !(await verdict(page).count()); i++) {
    const lead = page.locator('.lead').first(), before = await lead.textContent()
    await page.keyboard.press(await page.getByRole('button', { name: /^Different/ }).count() ? '2' : 'Enter')
    await expect.poll(async () => (await verdict(page).count()) > 0 || (await lead.textContent()) !== before).toBe(true)
  }
}

async function play(page: Page, name: Name) {
  await begin(page, name)
  if (name === 'Find the rule') {
    for (let i = 0; i < 70 && !(await page.getByRole('button', { name: /^Play again/ }).count()); i++) await page.keyboard.press(String((i % 3) + 1))
  } else {
    for (let n = 1; n <= GAMES[name]; n++) {
      if (name === 'Look back') await lookBack(page)
      else await answer(page, name)
      const next = page.getByRole('button', { name: n === GAMES[name] ? /^Finish/ : /^Next/ })
      await expect(next).toBeVisible()
      await page.keyboard.press('Enter')
      await expect(verdict(page)).toHaveCount(0)
    }
  }
  await expect(headingOf(page)).toHaveText('That’s it for this one.')
}

test('there from the first day, and not after bedtime, by its address either', async ({ page }) => {
  await page.goto('/')
  await more(page).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await afterASession(page, MONDAY(22, 30), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' } })
  await expect(more(page)).toHaveCount(0)
  await page.goto('/games')
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

for (const names of [['Number recall', 'Lit path', 'Look back'], ['Missing piece', 'Trios'], ['Same shape, turned', 'Find the rule', 'Spot on the line']] as Name[][]) {
  test(`played to the end: ${names.join(', ')}`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await afterASession(page, MONDAY(17))
    const plan = await planOf(page).textContent()
    await list(page)
    for (const name of names) {
      await play(page, name)
      // Each round is its own practice answer, never a review.
      const mine = (await logOf(page)).filter((e) => e.blk === 'game').slice(-GAMES[name])
      expect(mine.length).toBe(GAMES[name])
      expect(mine.every((e) => e.skill!.startsWith('bg-') && e.g === null)).toBe(true)
      await page.getByRole('button', { name: 'All games' }).click()
      await expect(headingOf(page)).toHaveText('Games and puzzles')
    }
    await page.keyboard.press('Escape')
    // What was played changes nothing about the day's plan.
    await expect(planOf(page)).toHaveText(plan!)
    await page.getByRole('link', { name: 'Stats' }).click()
    await expect(page.getByRole('heading', { name: 'Games and puzzles' })).toBeVisible()
    await unfold(page)
    const rows = page.locator('section.section').filter({ hasText: 'What you’ve played' }).locator('.rows .k')
    await expect(rows).toHaveCount(names.length)
    for (const name of names) await expect(rows.filter({ hasText: name })).toHaveCount(1)
    expect(errors).toEqual([])
  })
}

test('what’s showing is put away when the app is, and stopping keeps the rounds that were done', async ({ page }) => {
  await afterASession(page, MONDAY(17))
  await list(page)
  await begin(page, 'Number recall')
  await expect(headingOf(page)).toHaveText(/^Remember these/)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(headingOf(page)).toHaveText('Paused')
  await page.keyboard.press('Enter')
  await expect(headingOf(page)).toHaveText(/^Remember these/)
  await answer(page, 'Number recall')
  await page.keyboard.press('Escape')
  await expect(headingOf(page)).toHaveText('Games and puzzles')
  await expect.poll(async () => (await logOf(page)).filter((e) => e.blk === 'game').length).toBe(1)
})

test('no games in wind-down or after bedtime; one already open can be finished', async ({ page }) => {
  await afterASession(page, MONDAY(20, 50), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' }, windDown: 60 })
  await list(page)
  await begin(page, 'Trios')
  await page.clock.runFor(11 * 60_000)
  for (let n = 1; n <= GAMES.Trios; n++) { await answer(page, 'Trios'); await page.keyboard.press('Enter'); await expect(verdict(page)).toHaveCount(0) }
  await expect(page.getByText(/games are done for today/)).toBeVisible()
  await expect(page.getByRole('button', { name: /^Play again/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Back to today' }).click()
  await expect(page.locator('.plan-line')).toBeVisible()
  await expect(more(page)).toHaveCount(0)
  await page.goto('/games')
  await expect(page).toHaveURL(/\/$/)
})

const LOOKS = [
  { name: 'a small phone, light', viewport: { width: 320, height: 568 }, colorScheme: 'light', reducedMotion: 'reduce' },
  { name: 'a phone, dark', viewport: { width: 390, height: 844 }, colorScheme: 'dark', reducedMotion: 'no-preference' },
  { name: 'a Mac, light', viewport: { width: 1440, height: 900 }, colorScheme: 'light', reducedMotion: 'no-preference' },
] as const
for (const { name: look, ...use } of LOOKS) {
  test.describe(look, () => {
    test.use(use)
    test('every game fits, passes axe, and has 44 px targets', async ({ page }) => {
      test.setTimeout(120_000)
      const see = async (where: string) => { await fits(page, where); await targets(page, where); await scan(page, where) }
      await afterASession(page, MONDAY(17))
      await list(page)
      await see('the list')
      for (const name of Object.keys(GAMES) as Name[]) {
        await begin(page, name)
        if (name === 'Look back') { await page.keyboard.press('Enter'); await see(name); await lookBack(page) }
        else if (name === 'Find the rule') { await page.keyboard.press('1'); await expect(verdict(page)).toHaveCount(1) }
        else await answer(page, name)
        await see(`${name}, answered`)
        await page.keyboard.press('Escape')
        await expect(headingOf(page)).toHaveText('Games and puzzles')
      }
    })
  })
}

test.describe('without the games’ styles', () => {
  // The page's own requests, with no service worker to answer them from its cache.
  test.use({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })

  test('the page says so, and can be tried again', async ({ page }) => {
    const errors: string[] = [], file = /\/assets\/Games-[^/]*\.css$/
    page.on('pageerror', (e) => errors.push(e.message))
    await afterASession(page, MONDAY(17))
    await page.route(file, (r) => r.abort())
    await more(page).click()
    await expect(headingOf(page)).toHaveText('The games didn’t load')
    await page.unroute(file)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(headingOf(page)).toHaveText('Games and puzzles')
    expect(errors).toEqual([])
  })
})
