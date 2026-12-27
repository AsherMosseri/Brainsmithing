import { expect, test, type Page } from '@playwright/test'
import type { Puzzle } from '../src/games/logic/index.ts'
import { afterASession, fits, logOf, MONDAY, targets } from './after-session'
import { headingOf, scan, unfold } from './helpers'

// The logic puzzles: started, played with the keyboard and by tapping, left
// and taken up again after a reload, checked, hinted at and finished. The
// answer comes from what the app keeps on the device for a half-done one.

const TITLES = { sudoku: 'Sudoku', futoshiki: 'Futoshiki', calcudoku: 'Calcudoku', skyscrapers: 'Skyscrapers', nonogram: 'Nonograms', knights: 'Knights and knaves' } as const
type Id = keyof typeof TITLES

const message = (page: Page) => page.locator('.pl-say')
const cells = (page: Page) => page.getByRole('gridcell')
/** The puzzle on screen, from the device. */
const kept = (page: Page, id: Id) => page.evaluate((k) => (JSON.parse(localStorage.getItem(k) ?? 'null') as { g: { p: Puzzle; vals: number[] } } | null)?.g ?? null, `puzzle.${id}`)

async function open(page: Page, id: Id) {
  await page.getByRole('button', { name: TITLES[id], exact: true }).click()
  await expect(headingOf(page)).toHaveText(TITLES[id])
}
/** Starts a new one of the size and difficulty named, or the ones picked already. */
async function start(page: Page, ...picks: string[]) {
  for (const p of picks) { await page.getByRole('radio', { name: p, exact: true }).click(); await expect(page.getByRole('radio', { name: p, exact: true })).toHaveAttribute('aria-checked', 'true') }
  await page.getByRole('button', { name: /^Start/ }).click()
  await expect(page.locator('.pl-play')).toBeVisible()
}
async function games(page: Page) {
  await afterASession(page, MONDAY(17))
  await page.getByRole('button', { name: 'Games and puzzles' }).click()
  await expect(headingOf(page)).toHaveText('Games and puzzles')
}

test('a Sudoku by keyboard: notes, a wrong number, undo, a reload half way, and the end', async ({ page }) => {
  test.setTimeout(60_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await games(page)
  await open(page, 'sudoku')
  await start(page, '6 by 6', 'Gentle')
  const g = (await kept(page, 'sudoku'))!, want = g.p.solution as number[]
  await expect(cells(page)).toHaveCount(36)
  const first = g.vals.indexOf(0), cell = cells(page).nth(first)

  await cell.click()
  await expect(cell).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('n')
  await page.keyboard.press('2')
  await page.keyboard.press('4')
  await expect(cell).toHaveAccessibleName(/empty, notes 2 4/)
  await page.keyboard.press('n')
  await page.keyboard.press(String((want[first] % 6) + 1))
  await page.keyboard.press('c')
  await expect(message(page)).toHaveText(/doesn’t fit\.|has more than one/)
  await page.keyboard.press('u')
  await expect(cell).toHaveAccessibleName(/empty, notes 2 4/)
  await page.keyboard.press(String(want[first]))
  await page.keyboard.press('c')
  await expect(message(page)).toHaveText('Everything so far fits.')
  await page.keyboard.press('h')
  await expect(message(page)).toHaveText(/only|Only/)

  // Closed and opened again: the list offers it, with everything where it was.
  await page.reload()
  await page.getByRole('button', { name: 'Sudoku, 6 by 6, gentle' }).click()
  await page.keyboard.press('Enter')
  await expect(cells(page).nth(first)).toHaveAccessibleName(new RegExp(`, ${want[first]}$`))

  // From the first square, across and down with the arrow keys.
  await cells(page).first().click()
  for (let i = 0; i < 36; i++) {
    const c = i % 6, col = Math.floor(i / 6) % 2 ? 5 - c : c, at = Math.floor(i / 6) * 6 + col
    await expect(cells(page).nth(at)).toBeFocused()
    if (g.vals[at] === 0 && at !== first) await page.keyboard.press(String(want[at]))
    if (await headingOf(page).textContent() !== 'Sudoku') break
    await page.keyboard.press(c === 5 ? 'ArrowDown' : Math.floor(i / 6) % 2 ? 'ArrowLeft' : 'ArrowRight')
  }
  await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
  expect(await kept(page, 'sudoku')).toBeNull()
  await expect.poll(async () => (await logOf(page)).filter((e) => e.blk === 'puzzle').map((e) => [e.skill, e.ok, e.g])).toEqual([['lp-sudoku.6-1', true, null]])
  await page.getByRole('button', { name: 'Back to today' }).click()
  await page.getByRole('link', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { name: 'Games and puzzles' })).toBeVisible()
  await unfold(page)
  await expect(page.getByText('Hardest finished: 6 by 6, gentle.')).toBeVisible()
  expect(errors).toEqual([])
})

test('a nonogram and an island of knights by tapping', async ({ page }) => {
  await games(page)
  await open(page, 'nonogram')
  await start(page, '5 by 5', 'Gentle')
  const n = (await kept(page, 'nonogram'))!, squares = n.p.solution as number[]
  await page.getByRole('button', { name: 'Empty', exact: true }).click()
  await cells(page).nth(squares.indexOf(2)).click()
  await expect(cells(page).nth(squares.indexOf(2))).toHaveAccessibleName(/marked empty$/)
  await page.getByRole('button', { name: 'Filled', exact: true }).click()
  for (const [i, m] of squares.entries()) if (m === 1) await cells(page).nth(i).click()
  await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
  await expect(page.getByRole('img', { name: 'The finished pattern' })).toBeVisible()
  await page.getByRole('button', { name: 'All games' }).click()

  await open(page, 'knights')
  await start(page, '3 people', 'Gentle')
  const k = (await kept(page, 'knights'))!, kinds = k.p.solution as boolean[], names = (k.p as { names: string[] }).names
  const pick = (i: number, knight: boolean) => page.getByRole('button', { name: `${names[i]}: ${knight ? 'Knight' : 'Knave'}` }).click()
  for (const [i, x] of kinds.entries()) await pick(i, !x)
  await expect(message(page)).toHaveText(/^That’s every person, but not quite there\./)
  for (const [i, x] of kinds.entries()) await pick(i, x)
  await expect(headingOf(page)).toHaveText('That’s it, all of it fits.')
  // The next one is of the same kind.
  await page.getByRole('button', { name: /^Another one/ }).click()
  await expect(page.locator('.pl-people li')).toHaveCount(3)
})

const LOOKS = [
  { name: 'a small phone, dark', viewport: { width: 320, height: 568 }, colorScheme: 'dark' },
  { name: 'a phone, light', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  { name: 'a Mac, dark', viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
] as const
for (const { name: look, ...use } of LOOKS) {
  test.describe(look, () => {
    test.use(use)
    test('every puzzle at its biggest fits, passes axe, and has 44 px targets', async ({ page }) => {
      test.setTimeout(120_000)
      await games(page)
      const biggest: Record<Id, string> = { sudoku: '9 by 9', futoshiki: '5 by 5', calcudoku: '6 by 6', skyscrapers: '5 by 5', nonogram: '8 by 8', knights: '5 people' }
      for (const id of Object.keys(TITLES) as Id[]) {
        await open(page, id)
        await fits(page, `${id}, choosing`)
        await targets(page, `${id}, choosing`)
        await scan(page, `${id}, choosing`)
        await start(page, biggest[id])
        await fits(page, id)
        await targets(page, id)
        if (id !== 'knights') {
          const box = (await cells(page).first().boundingBox())!
          // A 9 by 9 or 8 by 8 board can't have 44 px squares on a phone: they take all the width there is.
          expect.soft(box.width, `${id}'s squares`).toBeGreaterThanOrEqual(use.viewport.width < 390 ? (id === 'sudoku' || id === 'nonogram' ? 29 : 44) : id === 'sudoku' || id === 'nonogram' ? 36 : 44)
          // Square, give or take a heavier line on one side.
          expect.soft(Math.abs(box.width - box.height), `${id}'s squares`).toBeLessThan(1.5)
          // The whole board, the number keys and the tools are on screen together.
          await expect.soft(cells(page).last(), id).toBeInViewport({ ratio: 0.9 })
          await expect.soft(page.getByRole('button', { name: 'Hint', exact: true }), id).toBeInViewport({ ratio: 0.9 })
        }
        await page.getByRole('button', { name: 'Hint', exact: true }).click()
        await expect(message(page)).toHaveText(/\S/)
        await fits(page, `${id}, a hint`)
        await scan(page, `${id}, a hint`)
        await page.keyboard.press('Escape')
        await expect(headingOf(page)).toHaveText('Games and puzzles')
      }
      await scan(page, 'the list with puzzles half done')
    })
  })
}
