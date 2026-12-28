// Reading passages, and the questions about them. The short and medium ones,
// which sessions use, are one file; the long ones, which only "A longer read"
// opens, another. Neither is fetched until it's asked for.

import { rng } from '../../engine/rng.ts'
import type { ChoiceAnswer, Problem, Tier } from '../mental/types.ts'
import type { Passage, Question } from './kit.ts'

type Shelf = 'session' | 'longer'
const shelves: Record<Shelf, readonly Passage[] | null> = { session: null, longer: null }
const loading: Record<Shelf, Promise<void> | null> = { session: null, longer: null }
let byId: ReadonlyMap<string, Passage> = new Map()

/** Fetches a shelf once; a failed try can be made again. */
function load(shelf: Shelf, fetch: () => Promise<{ PASSAGES: readonly Passage[] }>): Promise<void> {
  loading[shelf] ??= fetch().then(
    (m) => { shelves[shelf] = m.PASSAGES; byId = new Map([...byId, ...m.PASSAGES.map((p) => [p.id, p] as const)]) },
    (e: unknown) => { loading[shelf] = null; throw e },
  )
  return loading[shelf]
}
/** The short and medium passages. */
export const loadReading = (): Promise<void> => load('session', () => import('./bank/session.ts'))
export const readingLoaded = (): boolean => shelves.session !== null
/** Every passage, the long ones too. */
export const loadLonger = (): Promise<void> => Promise.all([loadReading(), load('longer', () => import('./bank/longer.ts'))]).then(() => undefined)
export const longerLoaded = (): boolean => readingLoaded() && shelves.longer !== null

/** Every passage that's been fetched, in the order they come up. */
export function allPassages(): readonly Passage[] {
  if (!shelves.session) throw new Error('the passages aren’t loaded yet')
  return [...shelves.session, ...(shelves.longer ?? [])]
}
export const findPassage = (id: string): Passage | undefined => byId.get(id)

/** Bump a passage's version when its text or a question changes. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = { 'rg.x1.ferry': 2, 'rg.s2.noon-shadow': 2, 'rg.s2.water-bear': 2, 'rg.s3.first-digits': 2, 'rg.s3.two-seasons': 2, 'rg.s3.a440': 2, 'rg.s3.dark-room': 2, 'rg.s3.once-only': 2, 'rg.s3.silent-letters': 2 }
export const passageVersion = (id: string): number => VERSIONS[id] ?? 1

export interface ReadingProblem extends Omit<Problem, 'answer'> { answer: ChoiceAnswer }

/** How hard a question is to start with: by band, and a little by kind. Guesses, not measured (docs/reading.md). */
const BAND_B = { 1: -0.6, 2: 0, 3: 0.6 } as const
const KIND_B: Readonly<Record<Question['kind'], number>> = { central: 0, detail: -0.4, infer: 0.3, evidence: 0.1, word: -0.1, structure: 0.2, compare: 0.3, data: 0 }

/** One of a passage's questions: the same seed always gives the same order of choices. */
export function makeReading(id: string, q: number, seed: number): ReadingProblem {
  const p = findPassage(id), x = p?.questions[q]
  if (!p || !x) throw new Error(`no question ${id}#${q}`)
  const options = rng(`${id}#${q}:${seed}`).shuffle([{ text: x.right, why: '' }, ...x.wrong.map((w) => ({ text: w.text, why: w.why, fault: w.fault }))])
  return { tech: id, tier: p.band as Tier, decoy: false, params: { q }, prompt: x.ask, expr: '', answer: { kind: 'choice', text: x.right, options }, b: BAND_B[p.band] + KIND_B[x.kind] }
}

/** The paragraph numbers a text mentions: "paragraph 3", "Paragraph 2", "paragraphs 2 and 4". */
export const mentions = (s: string): boolean => /\bparagraphs? \d/i.test(s)
/** Whether numbers help: the question or a choice names a paragraph, or, once it's answered, a reason does. */
export function numbered(x: Question, answered: boolean): boolean {
  return [x.ask, x.right, ...x.wrong.map((w) => w.text), ...(answered ? [x.why, ...x.wrong.map((w) => w.why)] : [])].some(mentions)
}
