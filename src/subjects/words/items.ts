// Turning a word's or a word part's slot into a question. Reviews are typed;
// practice is chosen from four. Each time, the sentence asked least often so
// far comes up, so a word is always met in a fresh one until all six are used.

import type { Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { makePart, makeWord, partAsks, typedAsks, whyWord, wordAsks, wordKey, wordVersion, type Ask, type WordProblem } from '../../gen/words/words.ts'
import type { Served } from '../items.ts'
import { isPart, WORDS_SKILL } from './catalog.ts'

const SEED_MAX = 2 ** 31 - 1

/** How often a word's question has been answered, and its sentence, typed or chosen. An older version counts too: its choices were others, but its sentence was the same. */
function used(d: Derived, id: string, ask: Ask): number {
  const n = (a: string) => Array.from({ length: wordVersion(id) }, (_, i) => d.items[`${id}#${a}@${i + 1}`]?.n ?? 0).reduce((x, y) => x + y)
  return ask[0] === 't' ? n(ask) + n(`c${ask.slice(1)}`) : ask[0] === 'c' ? n(ask) + n(`t${ask.slice(1)}`) : n(ask)
}

/** Practice opens with a sentence the first reviews don't use, so those stay fresh. */
const practiceOrder = (id: string): Ask[] => { const all = wordAsks(id), last = all.filter((a) => a[0] === 'c').at(-1)!; return [last, ...all.filter((a) => a !== last)] }

export function serveVocab(slot: Slot, d: Derived, pt: number, r: Rng, asked: ReadonlySet<string>): Served {
  const id = slot.tech, part = isPart(id), typed = !part && slot.role !== 'practice'
  const asks = part ? partAsks(id) : typed ? typedAsks() : practiceOrder(id)
  const seed = r.int(0, SEED_MAX), make = (a: Ask): WordProblem => (part ? makePart : makeWord)(id, a, seed)
  const rank = (a: Ask) => (asked.has(wordKey(make(a))) ? 1000 : 0) + used(d, id, a)
  const ask = slot.role === 'explain' ? asks[0] : [...asks].sort((a, b) => rank(a) - rank(b))[0]
  const problem = make(ask)
  return { slot, pt, skill: part ? id : WORDS_SKILL, tier: 2, seed, problem, card: id, item: `${id}#${ask}`, cv: wordVersion(id), lines: whyWord(id, ask) }
}
