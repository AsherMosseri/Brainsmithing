import { expect, type Page } from '@playwright/test'
import { COMPUTERS } from '../src/gen/computers/index.ts'
import { MONEY } from '../src/gen/money/index.ts'
import { keyAnswer, SURE, type Answer, type Bank, type Problem } from '../src/gen/plain/problem.ts'
import { THINKING } from '../src/gen/thinking/index.ts'
import type { Sitting } from '../src/subjects/plain/course.ts'

export const SUBJECTS = [
  { screen: 'money', name: 'Money', bank: MONEY },
  { screen: 'thinking', name: 'Clear thinking', bank: THINKING },
  { screen: 'computers', name: 'How computers work', bank: COMPUTERS },
] as const satisfies readonly { screen: string; name: string; bank: Bank }[]
export type Subject = (typeof SUBJECTS)[number]

/** The subject's sitting on screen, as the device keeps it. Only one is half done in these tests. */
export const sittingOf = (page: Page, x: Subject): Promise<Sitting> => page.evaluate((key) => (Object.values(JSON.parse(localStorage.getItem(key)!) as Record<string, { s: unknown }>)[0].s), `${x.screen}.sittings`) as Promise<Sitting>
/** The question on screen, made again from what's kept. */
export async function questionOf(page: Page, x: Subject): Promise<Problem> {
  const s = await sittingOf(page, x), a = s.asks[s.at], p = x.bank.problem(a.skill, a.kind, a.seed)
  await expect(page.locator('main h1')).toHaveText(p.ask.replaceAll('`', ''))
  return p
}
/** Plainly wrong, in the shape of the question. */
export function wrongTo(p: Problem): Answer {
  if (p.kind === 'number') return { typed: String(p.num!.value * 7 + 1234), picks: [] }
  if (p.kind === 'word') return { typed: 'zzzz', picks: [] }
  if (p.kind === 'order') return { typed: '', picks: [...keyAnswer(p).picks].reverse() }
  if (p.kind === 'all') return { typed: '', picks: p.options.flatMap((o, i) => (o.right ? [] : [i])) }
  return { typed: '', picks: [p.options.findIndex((o) => !o.right)], ...(p.kind === 'sure' ? { sure: 90 } : {}) }
}
/** Gives an answer to the question on screen, without checking it. */
export async function give(page: Page, p: Problem, a: Answer) {
  if (p.kind === 'number' || p.kind === 'word') { await page.locator('.jv-blank').fill(a.typed); return }
  for (const i of a.picks) await page.locator('.pn-options button').nth(i).click()
  if (a.sure !== undefined) await page.locator('.pn-sure button').nth(SURE.indexOf(a.sure)).click()
}
export const giveRight = async (page: Page, x: Subject) => { const p = await questionOf(page, x); await give(page, p, keyAnswer(p)); return p }
