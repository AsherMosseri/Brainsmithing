import { expect, type Page } from '@playwright/test'
import { BIOLOGY } from '../src/gen/biology/index.ts'
import { BUSINESS } from '../src/gen/business/index.ts'
import { CHEMISTRY } from '../src/gen/chemistry/index.ts'
import { COMPUTERS } from '../src/gen/computers/index.ts'
import { EARTH_SPACE } from '../src/gen/earth/index.ts'
import { ENGINEERING } from '../src/gen/engineering/index.ts'
import { EXAM } from '../src/gen/exam/index.ts'
import { GEOGRAPHY } from '../src/gen/geography/index.ts'
import { HISTORY } from '../src/gen/history/index.ts'
import { ITALIAN } from '../src/gen/italian/index.ts'
import { LECTURA } from '../src/gen/lectura/index.ts'
import { MAPS } from '../src/gen/maps/index.ts'
import { MONEY } from '../src/gen/money/index.ts'
import { PHYSICS } from '../src/gen/physics/index.ts'
import { keyAnswer, SURE, type Answer, type Bank, type Problem } from '../src/gen/plain/problem.ts'
import { SAT } from '../src/gen/sat/index.ts'
import { SKILLS } from '../src/gen/skills/index.ts'
import { SPEAKING } from '../src/gen/speaking/index.ts'
import { THINKING } from '../src/gen/thinking/index.ts'
import type { Sitting } from '../src/subjects/plain/course.ts'

export const EARLIER = [
  { screen: 'money', name: 'Money', bank: MONEY },
  { screen: 'thinking', name: 'Clear thinking', bank: THINKING },
  { screen: 'computers', name: 'How computers work', bank: COMPUTERS },
] as const satisfies readonly { screen: string; name: string; bank: Bank }[]
/** `drawn` has lessons whose examples hold a tree, an equation, a piece of the periodic table, a cliff in layers, a map of air pressure, or four columns. */
export const SCIENCE = [
  { screen: 'biology', name: 'Biology', bank: BIOLOGY, drawn: ['The tree of life', 'Where a tree comes from', 'When a letter changes'] },
  { screen: 'chemistry', name: 'Chemistry', bank: CHEMISTRY, drawn: ['Atoms and isotopes', 'How the periodic table works', 'Reactions as recipes'] },
  { screen: 'physics', name: 'Physics', bank: PHYSICS, drawn: ['Speed and place', 'Shaking in time'] },
  { screen: 'earth', name: 'Earth and space', bank: EARTH_SPACE, drawn: ['Which layer came first', 'Why wind blows, and which way', 'What makes a planet what it is'] },
] as const satisfies readonly { screen: string; name: string; bank: Bank; drawn: readonly string[] }[]
/** `drawn` has lessons whose examples are the widest: sums, a contract, times and places, people's own words. */
export const PEOPLE = [
  { screen: 'business', name: 'Business', bank: BUSINESS, drawn: ['A test you can fail', 'What a customer costs, and brings', 'The few lines that matter'] },
  { screen: 'skills', name: 'Everyday skills', bank: SKILLS, drawn: ['More of it, or less', 'A running toilet, and finding a leak', 'Your mail, files and passwords'] },
  { screen: 'speaking', name: 'Speaking and people', bank: SPEAKING, drawn: ['What they said, and what they meant', 'Disagreeing without a fight', 'One message, three readers'] },
] as const satisfies readonly { screen: string; name: string; bank: Bank; drawn: readonly string[] }[]
/** `drawn` has a map in letters, countries in three columns, maps with a number on each place, flags, long rows, dated events and a table with four columns. */
export const WORLD = [
  { screen: 'geography', name: 'Geography', bank: GEOGRAPHY, drawn: ['Drawing the districts', 'How big cities get', 'Religions on the map'] },
  { screen: 'maps', name: 'Maps and flags', bank: MAPS, drawn: ['Seven continents, five oceans', 'South America', 'Mexico, Central America and the big islands', 'Crosses'] },
  { screen: 'history', name: 'History', bank: HISTORY, drawn: ['Three revolutions, one idea', 'Why factories, and why there', 'Courts, crowds and laws'] },
  { screen: 'engineering', name: 'Engineering', bank: ENGINEERING, drawn: ['A table for choosing', 'Fitting a motor to a job', 'When something isn’t right'] },
] as const satisfies readonly { screen: string; name: string; bank: Bank; drawn: readonly string[] }[]
/** `drawn` has a long word in two columns, lines of math, the widest tables of three, and texts to read. */
export const LANGS = [
  { screen: 'sat', name: 'SAT', bank: SAT, drawn: ['The word that fits', 'The number that backs the claim', 'Let the units steer'] },
  { screen: 'sources', name: 'Sources and short answers', bank: EXAM, drawn: ['Before you read a number', 'Saying what a graph does', 'The sentence that joins them'] },
  { screen: 'italian', name: 'Italian', bank: ITALIAN, drawn: ['Il, lo, la', 'Gn and gli', 'Hello, please, thanks'] },
  { screen: 'spanish-reading', name: 'Spanish reading', bank: LECTURA, drawn: ['Signs that tell you what to do', 'Numbers, times and prices', 'A longer text, start to end'] },
] as const satisfies readonly { screen: string; name: string; bank: Bank; drawn: readonly string[] }[]
export const SUBJECTS = [...EARLIER, ...SCIENCE, ...PEOPLE, ...WORLD, ...LANGS]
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
