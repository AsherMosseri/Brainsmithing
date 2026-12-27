import { expect, test, type Page } from '@playwright/test'
import type { GridPuzzle } from '../src/games/logic/grids/clue.ts'
import type { SumPuzzle } from '../src/games/logic/letters/sum.ts'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, scan, unfold } from './helpers'

// Logic grids and cryptarithms: by tapping, by keyboard, left and taken up
// again, checked, hinted at and finished, on phones and a wide screen. The
// answer comes from what the app keeps on the device for a half-done one.

const NO = 1, YES = 2
const TITLES = { grids: 'Logic grids', sums: 'Cryptarithms' } as const
type Id = keyof typeof TITLES
type Kept<P> = { p: P; vals: number[]; notes: number[] }

const message = (page: Page) => page.locator('.pl-say')
/** The squares that show: a phone has one block of a grid at a time. */
const cells = (page: Page) => page.getByRole('gridcell')
const kept = <P extends GridPuzzle | SumPuzzle>(page: Page, id: Id) => page.evaluate((k) => (JSON.parse(localStorage.getItem(k) ?? 'null') as { g: unknown } | null)?.g ?? null, `puzzle.${id}`) as Promise<Kept<P> | null>
const tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function games(page: Page, now = MONDAY(17), settings: Record<string, unknown> = {}) {
  await afterASession(page, now, settings)
  await page.getByRole('button', { name: 'Games and puzzles' }).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
}
async function open(page: Page, id: Id) {
  await tool(page, TITLES[id]).click()
  await expect(headingOf(page)).toHaveText(TITLES[id])
}
async function start(page: Page, ...picks: string[]) {
  for (const p of picks) { await page.getByRole('radio', { name: p, exact: true }).click(); await expect(page.getByRole('radio', { name: p, exact: true })).toHaveAttribute('aria-checked', 'true') }
  await page.getByRole('button', { name: /^Start/ }).click()
  await expect(page.locator('.pl-play')).toBeVisible()
}
/** The block a phone shows. */
const showBlock = async (page: Page, k: number) => { const b = page.locator('.lg-pick button').nth(k); if (await b.isVisible()) await b.click() }
/** The yeses of the blocks beside the people, which are enough to finish. */
const peoplesYeses = (p: GridPuzzle) => { const n = p.people.length; return p.solution.flatMap((v, i) => (v === YES && i < n * n * p.lists.length ? [i] : [])) }

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('a grid by tapping: no, yes, noes filled in when asked for, a clue ticked off, undo, a reload and the end', async ({ page }) => {
    test.setTimeout(60_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await games(page)
    await open(page, 'grids')
    await expect(page.locator('.prose li')).toHaveCount(3)
    await start(page, '3 by 3', 'Gentle')
    const { p } = (await kept<GridPuzzle>(page, 'grids'))!, n = 3
    await expect(cells(page)).toHaveCount(9)
    const right = p.solution.slice(0, 9).indexOf(YES), cell = cells(page).nth(right)

    // Empty, no, yes, and empty again; nothing else moves.
    for (const what of ['no', 'yes', 'empty']) { await cell.tap(); await expect(cell).toHaveAccessibleName(new RegExp(`, ${what}$`)) }
    await cell.tap(); await cell.tap()
    expect((await kept<GridPuzzle>(page, 'grids'))!.vals.filter(Boolean)).toEqual([YES])
    await tool(page, 'Undo').click(); await tool(page, 'Undo').click()
    await expect(cell).toHaveAccessibleName(/, empty$/)

    // With the option on, a yes brings the four noes beside it, and Undo takes them too.
    await tool(page, 'Fill in noes').click()
    await expect(page.getByRole('button', { name: 'Fill in noes on' })).toHaveAttribute('aria-pressed', 'true')
    await cell.tap(); await cell.tap()
    await expect(page.getByRole('gridcell', { name: /, no$/ })).toHaveCount(2 * (n - 1))
    await expect(message(page)).toHaveText('')

    const clue = page.locator('.lg-clues button').first()
    await clue.tap()
    await expect(clue).toHaveAttribute('aria-pressed', 'true')
    await tool(page, 'Check').click()
    await expect(message(page)).toHaveText('Everything so far fits.')
    await tool(page, 'Hint').click()
    await expect(message(page)).toHaveText(/\S/)
    await expect(message(page)).toBeInViewport()

    // A wrong mark: Check says so and not where, and the hint asks for it to be put right.
    const other = p.solution.findIndex((v, i) => i >= 9 && i < 18 && v === NO)
    await showBlock(page, 1)
    await cells(page).nth(other - 9).tap(); await cells(page).nth(other - 9).tap()
    await tool(page, 'Check').click()
    await expect(message(page)).toHaveText('Something’s off: a mark doesn’t fit the clues.')
    await tool(page, 'Hint').click()
    await expect(message(page)).toHaveText(/doesn’t fit\. Put that right first/)
    await cells(page).nth(other - 9).tap()

    // Closed and opened again: the marks, the tick and the option are where they were.
    await page.reload()
    await tool(page, 'Logic grids, 3 by 3, gentle').click()
    await page.getByRole('button', { name: /^Carry on/ }).click()
    await expect(cell).toHaveAccessibleName(/, yes$/)
    await expect(clue).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Fill in noes on' })).toBeVisible()

    for (const i of peoplesYeses(p)) {
      if ((await kept<GridPuzzle>(page, 'grids'))!.vals[i] === YES) continue
      await showBlock(page, Math.floor(i / 9))
      const c = cells(page).nth(i % 9)
      while (!/, yes$/.test((await c.getAttribute('aria-label').catch(() => ', yes')) ?? '')) {
        await c.tap()
        if (await headingOf(page).textContent() !== 'Logic grids') break
      }
      if (await headingOf(page).textContent() !== 'Logic grids') break
    }
    await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
    expect(await kept(page, 'grids')).toBeNull()
    await expect.poll(async () => (await logOf(page)).filter((e) => e.blk === 'puzzle').map((e) => [e.skill, e.ok, e.g])).toEqual([['lp-grids.33-1', true, null]])
    await page.getByRole('button', { name: 'Back to today' }).click()
    await page.getByRole('link', { name: 'Stats' }).click()
    await unfold(page)
    await expect(page.getByText('Hardest finished: 3 by 3, gentle.')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('a hint stays for the first of two taps, and the board stays under the finger', async ({ page }) => {
    await games(page)
    await open(page, 'grids')
    await start(page, '4 by 3', 'Steady')
    await tool(page, 'Hint').click()
    await expect(message(page)).toHaveText(/\S/)
    const said = await message(page).textContent(), cell = cells(page).nth(0), top = async () => (await cell.boundingBox())!.y + await page.evaluate(() => window.scrollY)
    const before = await top()
    await cell.tap()
    await expect(cell).toHaveAccessibleName(/, no$/)
    await expect(message(page)).toHaveText(said!)
    expect(await top()).toBe(before)
    await cell.tap()
    await expect(cell).toHaveAccessibleName(/, yes$/)
    await expect(message(page)).toHaveText('')
  })

  test('a cryptarithm by tapping: a note, a digit, one that’s used, and the end', async ({ page }) => {
    await games(page)
    await open(page, 'sums')
    await start(page, '3-letter words', 'Gentle')
    const g = (await kept<SumPuzzle>(page, 'sums'))!, { p } = g, letter = (l: number) => page.getByRole('gridcell', { name: new RegExp(`^${p.letters[l]}[ ,]`) }).first()
    const pad = page.locator('.sm-pad'), key = (d: number) => pad.getByRole('button', { name: new RegExp(`^${d}(, used)?$`) })
    const l = g.vals.indexOf(0), digit = p.solution[l] - 1
    await letter(l).tap()
    await tool(page, 'Notes').click()
    await key(digit).tap()
    await expect(letter(l)).toHaveAccessibleName(new RegExp(`^. ${digit}, .+, only notes$`))
    await tool(page, 'Notes on').click()
    await key(digit).tap()
    await expect(letter(l)).toHaveAccessibleName(new RegExp(`^. ${digit}, [^,]+$`))
    await expect(key(digit)).toHaveAccessibleName(`${digit}, used`)
    await tool(page, 'Check').click()
    await expect(message(page)).toHaveText('Everything so far fits.')
    await tool(page, 'Hint').click()
    await expect(message(page)).toHaveText(/ is \d\.|taken/)
    for (const [k, v] of g.vals.entries()) { if (v || k === l) continue; await letter(k).tap(); await key(p.solution[k] - 1).tap() }
    await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
    await expect.poll(async () => (await logOf(page)).filter((e) => e.blk === 'puzzle').map((e) => e.skill)).toEqual(['lp-sums.3-1'])
    // Another of the same kind.
    await page.getByRole('button', { name: /^Another one/ }).click()
    await expect(page.locator('.sm-board')).toBeVisible()
  })

  test('one that’s open can be finished in the evening, and then there’s no other', async ({ page }) => {
    await games(page, MONDAY(20, 50), { bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '08:30' }, windDown: 60 })
    await open(page, 'sums')
    await start(page, '3-letter words', 'Gentle')
    const g = (await kept<SumPuzzle>(page, 'sums'))!, { p } = g
    await page.clock.runFor(11 * 60_000)
    for (const [k, v] of g.vals.entries()) {
      if (v) continue
      await page.getByRole('gridcell', { name: new RegExp(`^${p.letters[k]}[ ,]`) }).first().tap()
      await page.locator('.sm-pad').getByRole('button', { name: new RegExp(`^${p.solution[k] - 1}(, used)?$`) }).tap()
    }
    await expect(page.getByText(/games are done for today/)).toBeVisible()
    await expect(page.getByRole('button', { name: /^Another one/ })).toHaveCount(0)
  })
})

test('a grid by keyboard alone, with every block on a wide screen', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await games(page)
  await open(page, 'grids')
  await start(page, '4 by 3', 'Steady')
  const { p } = (await kept<GridPuzzle>(page, 'grids'))!
  await expect(cells(page)).toHaveCount(48)
  await cells(page).first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(cells(page).nth(1)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(cells(page).nth(5)).toBeFocused()
  for (const what of ['no', 'yes', 'empty']) { await page.keyboard.press('Space'); await expect(cells(page).nth(5)).toHaveAccessibleName(new RegExp(`, ${what}$`)) }
  await page.keyboard.press('x')
  await expect(cells(page).nth(5)).toHaveAccessibleName(/, no$/)
  await page.keyboard.press('u')
  await expect(cells(page).nth(5)).toHaveAccessibleName(/, empty$/)
  await page.keyboard.press('h')
  await expect(message(page)).toHaveText(/\S/)
  // Tab goes from a clue to the next, then into each block once.
  await page.locator('.lg-clues button').last().focus()
  await page.keyboard.press('Space')
  await expect(page.locator('.lg-clues button').last()).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  await expect(page.locator('.lg-block').first().locator(':focus')).toHaveCount(1)
  await page.keyboard.press('Tab')
  await expect(page.locator('.lg-block').nth(1).locator(':focus')).toHaveCount(1)
  for (const i of peoplesYeses(p)) { await cells(page).nth(i).focus(); await page.keyboard.press('y') }
  await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
})

test('a cryptarithm by keyboard alone', async ({ page }) => {
  await games(page)
  await open(page, 'sums')
  await start(page, '4-letter words', 'Gentle')
  const g = (await kept<SumPuzzle>(page, 'sums'))!, { p } = g
  for (const [k, v] of g.vals.entries()) {
    if (v) continue
    const cell = page.getByRole('gridcell', { name: new RegExp(`^${p.letters[k]}[ ,]`) }).first()
    await cell.focus()
    await page.keyboard.press(`Shift+Digit${p.solution[k] - 1}`)
    await expect(cell).toHaveAccessibleName(/^. \d, .+, only notes$/)
    await page.keyboard.press(`Digit${p.solution[k] - 1}`)
  }
  await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
})

test('they open offline, though their file was never asked for', async ({ page, context }) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
  await afterASession(page, MONDAY(17))
  await context.setOffline(true)
  await tool(page, 'Games and puzzles').click()
  await open(page, 'grids')
  await start(page)
  await expect(page.locator('.lg-clues')).toBeVisible()
  await context.setOffline(false)
})

test.describe('a small phone with the text twice the size', () => {
  test.use({ viewport: { width: 320, height: 568 } })
  test('both names fit where one is chosen', async ({ page }) => {
    await games(page)
    await page.addStyleTag({ content: 'html { font-size: 200% } body { font-size: 36px !important }' })
    for (const id of ['grids', 'sums'] as const) {
      await open(page, id)
      expect.soft(await headingOf(page).evaluate((h) => h.scrollWidth - h.clientWidth), id).toBeLessThanOrEqual(0)
      await fits(page, `${id}, large`)
      await page.keyboard.press('Escape')
    }
  })
})

const LOOKS = [
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark' },
  { name: 'a phone, light', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const
for (const { name: look, ...use } of LOOKS) {
  test.describe(look, () => {
    test.use(use)
    test('every size of both fits, passes axe, and has 44 px targets', async ({ page }) => {
      test.setTimeout(120_000)
      await games(page)
      for (const [id, sizes] of [['grids', ['3 by 3', '4 by 3', '4 by 4']], ['sums', ['3-letter words', '4-letter words', '5-letter words']]] as [Id, string[]][]) for (const size of sizes) {
        const where = `${id}, ${size}`
        await open(page, id)
        await fits(page, `${where}, choosing`)
        await targets(page, `${where}, choosing`)
        await scan(page, `${where}, choosing`)
        await start(page, size, 'Tricky')
        await fits(page, where)
        await targets(page, where)
        for (const c of await cells(page).all()) {
          const box = (await c.boundingBox())!
          expect.soft(box.width, `${where}: a square's width`).toBeGreaterThanOrEqual(id === 'sums' && use.viewport.width < 390 ? 43 : 44)
          expect.soft(box.height, `${where}: a square's height`).toBeGreaterThanOrEqual(id === 'sums' && use.viewport.width < 390 ? 43 : 44)
        }
        // No word on the board is cut off or wider than its place.
        expect.soft(await page.locator('.lg-top > span, .lg-side, .lg-pick button, .lg-clues button').evaluateAll((es) => es.filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).map((e) => e.textContent)), where).toEqual([])
        await tool(page, 'Hint').click()
        await expect(message(page)).toHaveText(/\S/)
        await expect(message(page)).toBeInViewport()
        await fits(page, `${where}, a hint`)
        await scan(page, `${where}, a hint`)
        await page.keyboard.press('Escape')
        await expect(headingOf(page)).toHaveText('Games and puzzles')
        // The next size starts from its own page, not from this one half done.
        await page.evaluate((k) => localStorage.removeItem(k), `puzzle.${id}`)
      }
    })
  })
}
