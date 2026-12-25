import { expect, type Page } from '@playwright/test'
import { answerText, problem } from '../src/gen/java/index.ts'
import { keyAnswer, type Problem } from '../src/gen/java/program.ts'
import type { Sitting } from '../src/subjects/java/sitting.ts'

/** The Java sitting on screen, as the device keeps it. Only one is half done in these tests. */
export const sittingOf = (page: Page): Promise<Sitting> => page.evaluate(() => (Object.values(JSON.parse(localStorage.getItem('java.sittings')!) as Record<string, { s: unknown }>)[0].s)) as Promise<Sitting>
/** The question on screen, made again from what's kept. */
export async function questionOf(page: Page): Promise<{ s: Sitting; p: Problem }> {
  const s = await sittingOf(page), a = s.asks[s.at], p = problem(a.skill, a.kind, a.seed)
  await expect(page.locator('main h1')).toHaveText(p.draft.ask)
  return { s, p }
}
const boxes = (page: Page) => page.locator('.jv-blank')

/** Moves the lines into the key's order with their own buttons, one place at a time. */
export async function putInOrder(page: Page, p: Problem) {
  const now = [...p.start]
  for (let to = 0; to < now.length; to++) {
    for (let at = now.indexOf(to); at > to; at--) {
      await page.getByRole('button', { name: `Move line ${at + 1} up`, exact: true }).click();
      [now[at - 1], now[at]] = [now[at], now[at - 1]]
      await expect(page.locator('.jv-order + p')).toHaveText(new RegExp(`^Now line ${at} of ${now.length}: \\S`))
    }
  }
}
/** Types the key's answer to the question on screen, whatever its kind, without checking it. */
export async function enterKey(page: Page) {
  const { p } = await questionOf(page), key = keyAnswer(p)
  if (p.kind === 'says') { await boxes(page).fill(answerText(p)); return }
  if (p.kind === 'fix') {
    await page.getByRole('button', { name: new RegExp(`^Change line ${p.bug!.line + 1}:`) }).click()
    await boxes(page).fill(p.bug!.right.trim())
    return
  }
  if (p.kind === 'order') await putInOrder(page, p)
  // In the key's order the blanks are in the order they're numbered.
  for (const [i, x] of key.typed.entries()) await boxes(page).nth(i).fill(x)
}
export async function answerRight(page: Page) {
  await enterKey(page)
  await page.getByRole('button', { name: /^Check/ }).click()
}
