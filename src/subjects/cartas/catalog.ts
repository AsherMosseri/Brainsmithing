// Which longer read or letter is offered next, and what the log hears of one.
// A question about a text is an answer like any other, with no grade, so nothing
// comes due for it. A text that's been read, and a letter that's been answered,
// is a mark, as in Say it. What someone writes is never in the log.

import type { Derived } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { cartaVersion } from '../../gen/cartas/cartas.ts'
import type { Choice, Letter, Level, Question, Read } from '../../gen/cartas/kit.ts'
import type { KeptCarta } from '../../sync/cartas.ts'
import type { Input, NewEv } from '../../sync/events.ts'
import { comesBack } from '../sayit/catalog.ts'

export { comesBack, ratedEvent, type Rate } from '../sayit/catalog.ts'

/** The last day it was read or answered. */
export const lastDone = (d: Derived, id: string): number | undefined => d.marks[id]?.rebuilt ?? d.marks[id]?.placed
export const readEvent = (d: Derived, id: string): NewEv => ({ k: 'mk', skill: id, mark: lastDone(d, id) === undefined ? 'placed' : 'rebuilt' })

/** The next one to read: the first that hasn't been, and once they all have, the one read longest ago. */
export function nextRead(d: Derived, all: readonly Read[]): { read: Read; again: boolean } {
  const fresh = all.find((x) => lastDone(d, x.id) === undefined)
  return fresh ? { read: fresh, again: false } : { read: [...all].sort((a, b) => lastDone(d, a.id)! - lastDone(d, b.id)!)[0], again: true }
}

/** An answer that was begun and not finished. */
export const begun = (x: KeptCarta | undefined): boolean => x !== undefined && !x.done && x.text.trim() !== ''
/** The next letter: one that's been begun, then one that was missed on another day, then the first that hasn't been answered. Null once they all have. */
export function nextLetter(d: Derived, all: readonly Letter[], kept: ReadonlyMap<string, KeptCarta>, today: number): { letter: Letter; why: 'begun' | 'back' | 'new' } | null {
  const half = all.filter((x) => begun(kept.get(x.id))).sort((a, b) => kept.get(b.id)!.at - kept.get(a.id)!.at)[0]
  if (half) return { letter: half, why: 'begun' }
  const back = all.find((x) => comesBack(d, x.id, today))
  if (back) return { letter: back, why: 'back' }
  const fresh = all.find((x) => lastDone(d, x.id) === undefined && d.marks[x.id]?.setback === undefined)
  return fresh ? { letter: fresh, why: 'new' } : null
}

/** Where the right choice stands in each of a text's four questions. Never in one place for three of them, since that looks like a pattern. */
function placesOf(id: string, seed: number): number[] {
  const r = rng(`${id}:${seed}`)
  for (;;) {
    const at = Array.from({ length: 4 }, () => r.int(0, 2))
    if ([0, 1, 2].every((n) => at.filter((x) => x === n).length < 3)) return at
  }
}
/** The choices, in an order of their own each time. */
export function choicesOf(id: string, q: number, x: Question, seed: number): Choice[] {
  const out = rng(`${id}.${q}:${seed}`).shuffle(x.choices.filter((c) => !c.ok))
  out.splice(placesOf(id, seed)[q], 0, x.choices.find((c) => c.ok)!)
  return out
}
const HARD: Readonly<Record<Level, number>> = { 1: -0.3, 2: 0.4, 3: 1.1 }
export function answerEvent(read: Read, q: number, resp: string, o: { seed: number; ms: number; vis: boolean; inp: Input }): NewEv {
  const x = read.questions[q], right = x.choices.find((c) => c.ok)!.text, name = `${read.id}.q${q + 1}`
  return { k: 'at', skill: read.id, gen: `${name}@${cartaVersion(name)}`, seed: o.seed, tier: read.level, prompt: `${read.title}: ${x.ask}`, ans: right, resp, ok: resp === right, ms: o.ms, b: HARD[read.level], c: 1 / x.choices.length, g: null, vis: o.vis, blk: 'read', inp: o.inp }
}

/** What an answer starts as. */
export const blankCarta = (id: string): Omit<KeptCarta, 'at'> => ({ id, text: '', stage: 'write', ticks: [], done: false })
/** Far past what a letter here could need, and little enough to keep. */
export const LONGEST = 4000
