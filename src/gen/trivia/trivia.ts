// Trivia: one fact as a question with choices, and why it's so. The facts are
// a file of their own, fetched when a session or a trivia set opens, so
// nothing here works until loadFacts() is done.

import { rng } from '../../engine/rng.ts'
import type { ChoiceAnswer, Problem, Tier } from '../mental/types.ts'
import type { Fact } from './kit.ts'

interface Loaded { all: readonly Fact[]; byId: ReadonlyMap<string, Fact> }
let loaded: Loaded | null = null
let loading: Promise<void> | null = null
/** Fetches the facts once; a failed try can be made again. */
export function loadFacts(): Promise<void> {
  loading ??= import('./bank/facts.ts').then(
    (m) => { loaded = { all: m.FACTS, byId: new Map(m.FACTS.map((f) => [f.id, f])) } },
    (e: unknown) => { loading = null; throw e },
  )
  return loading
}
export const factsLoaded = (): boolean => loaded !== null
function bank(): Loaded {
  if (!loaded) throw new Error('the facts aren’t loaded yet')
  return loaded
}
/** Every fact, in the order they come up. */
export const allFacts = (): readonly Fact[] => bank().all
export const findFact = (id: string): Fact | undefined => bank().byId.get(id)

/** Bump a fact's version when its question changes. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const factVersion = (id: string): number => VERSIONS[id] ?? 1

export interface FactProblem extends Omit<Problem, 'answer'> { answer: ChoiceAnswer }

/** The question a fact asks: the same id and seed always give the same order of choices. */
export function makeFact(id: string, seed: number): FactProblem {
  const f = findFact(id)
  if (!f) throw new Error(`no fact ${id}`)
  const options = rng(`${id}:${seed}`).shuffle([{ text: f.right, why: '' }, ...f.wrong.map((text) => ({ text, why: '', fault: 'fact' }))])
  return { tech: id, tier: 1 as Tier, decoy: false, params: { sentence: 0, ask: f.ask }, prompt: f.ask, expr: '', answer: { kind: 'choice', text: f.right, options }, b: 0 }
}
export const whyFact = (id: string): string => { const f = findFact(id); if (!f) throw new Error(`no fact ${id}`); return f.why }

export type { Fact }
