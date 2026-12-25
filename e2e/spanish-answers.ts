import { expect, type Page } from '@playwright/test'
import { problem } from '../src/gen/spanish/index.ts'
import { keyAnswer, type Problem } from '../src/gen/spanish/make.ts'
import type { Sitting } from '../src/subjects/spanish/course.ts'

/** The Spanish sitting on screen, as the device keeps it. Only one is half done in these tests. */
export const sittingOf = (page: Page): Promise<Sitting> => page.evaluate(() => (Object.values(JSON.parse(localStorage.getItem('spanish.sittings')!) as Record<string, { s: unknown }>)[0].s)) as Promise<Sitting>
/** The question on screen, made again from what's kept. */
export async function questionOf(page: Page): Promise<{ s: Sitting; p: Problem }> {
  const s = await sittingOf(page), a = s.asks[s.at], p = problem(a.skill, a.kind, a.seed)
  await expect(page.locator('main h1')).toHaveText(p.ask.replaceAll('`', ''))
  return { s, p }
}
/** Gives the key's answer to the question on screen, whatever its kind, without checking it. */
export async function enterKey(page: Page) {
  const { p } = await questionOf(page), key = keyAnswer(p)
  if (p.kind === 'means') { await page.locator('.es-choices button').nth(key.pick!).click(); return }
  if (p.kind === 'order') {
    // One that's pressed is off, so the same place is the same word throughout.
    for (const i of key.order!) await page.locator(`.es-bank [data-word="${i}"]`).click()
    return
  }
  await page.locator('.jv-blank').fill(key.typed)
}
export async function answerRight(page: Page) {
  await enterKey(page)
  await page.getByRole('button', { name: /^Check/ }).click()
}
