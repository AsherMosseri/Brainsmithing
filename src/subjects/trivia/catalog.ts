// Trivia as the app sees it: which facts have come up, and which is next. It
// reads the log alone, so a day can be planned before the facts are fetched.
//
// A fact's life: asked once. Right, it's "placed" and never comes back. Missed,
// it's "started", asked once more from three days later, and then placed
// whatever the answer. It never gets a card.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { luck } from '../english/items.ts'
import type { MarkEv, NewEv } from '../../sync/events.ts'
import { allFacts, factsLoaded, factVersion, findFact, type FactProblem } from '../../gen/trivia/trivia.ts'

/** The subject. The close's answers are logged under one skill, apart from everything else's; a set's are a game's. */
export const TRIVIA = 'tr'
export const FACTS_SKILL = 'tr.facts', SET_SKILL = 'bg-trivia.t'
export const isTrivia = (id: string) => id.startsWith('tr.')
/** How many facts there are (checked by a test), so a plan knows when they've run out without fetching them. */
export const FACT_COUNT = 400
/** Seconds to read one, answer it and read why: with the word of the day, the close is about a minute. */
export const FACT_S = 15
/** Days before a missed fact is asked again. */
export const RECHECK_DAYS = 3
/** Facts in one set from the games list. */
export const SET_SIZE = 6

const seen = (d: Derived): string[] => Object.keys(d.marks).filter((id) => isTrivia(id) && (d.marks[id].started !== undefined || d.marks[id].placed !== undefined))
/** Missed facts whose second asking has come, the oldest first. */
export const rechecks = (d: Derived, today: number): string[] => seen(d)
  .filter((id) => d.marks[id].placed === undefined && today - d.marks[id].started! >= RECHECK_DAYS)
  .sort((a, b) => d.marks[a].started! - d.marks[b].started! || (a < b ? -1 : 1))

/** Whether today's session can end with a fact: one a day, however many sets have been played, while there are any. */
export const factToday = (d: Derived, today: number): boolean =>
  studyDay(new Date(d.skills[FACTS_SKILL]?.lastT ?? 0)) !== today && (seen(d).length < FACT_COUNT || rechecks(d, today).length > 0)

/** The next `n` facts: missed ones first, then new ones in order. Needs the facts. */
export function nextFacts(d: Derived, today: number, n: number): string[] {
  const again = rechecks(d, today).filter((id) => findFact(id))
  return [...again, ...allFacts().filter((f) => d.marks[f.id] === undefined).map((f) => f.id)].slice(0, n)
}
/** What an answer leaves on a fact: asked and done with, or to be asked once more. */
export const factMark = (d: Derived, id: string, ok: boolean): MarkEv['mark'] => (ok || d.marks[id]?.started !== undefined ? 'placed' : 'started')

/** A set from the games list: the same, and once every fact has come up, back to the first ones. */
export function setFacts(d: Derived, today: number, n = SET_SIZE): string[] {
  const next = nextFacts(d, today, n), day = (id: string) => d.marks[id].placed ?? d.marks[id].started ?? 0
  return next.length ? next : seen(d).filter((id) => findFact(id) && d.marks[id].placed !== undefined).sort((a, b) => day(a) - day(b) || (a < b ? -1 : 1)).slice(0, n)
}
/** What an answer in a set leaves in the log: a game's answer, which nothing else reads, and the fact's mark. */
export const setEvents = (d: Derived, p: FactProblem, seed: number, resp: string, ms: number, vis: boolean): NewEv[] => {
  const ok = resp === p.answer.text
  return [
    { k: 'at', skill: SET_SKILL, gen: `${p.tech}@${factVersion(p.tech)}`, seed, tier: 1, prompt: p.prompt, ans: p.answer.text, resp, ok, ms: Math.round(ms), b: p.b, c: luck(p.answer), g: null, vis, blk: 'game' },
    { k: 'mk', skill: p.tech, mark: factMark(d, p.tech, ok) },
  ]
}

/** Whether this version of the app has a fact (always, while they aren't there to ask). */
export const knownFact = (id: string): boolean => id === TRIVIA || id === FACTS_SKILL || !factsLoaded() || findFact(id) !== undefined

/** For Stats: how many have come up, and how many were right the first time. */
export function factStats(d: Derived): { seen: number; right: number } {
  const all = seen(d)
  return { seen: all.length, right: all.filter((id) => d.marks[id].started === undefined).length }
}
