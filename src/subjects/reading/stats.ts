// Reading on Today and on the Stats screen: when a longer read is offered, how
// many passages have been read, and which kinds of question go well.

import type { Derived } from '../../engine/fold.ts'
import type { Settings } from '../../engine/settings.ts'
import { gamesOffered } from '../../games/catalog.ts'
import { KINDS, type Kind } from '../../gen/reading/kit.ts'
import { finished, isPassage, KIND_TITLES, kindSkill, resultOf, sizeOf, type Size } from './catalog.ts'

/** With reading and English on, by the games' rule: once a first session has ended, and never in wind-down or after bedtime. */
export const longerOffered = (d: Derived, now: Date, s: Settings): boolean => s.reading && s.english && d.lastEnd !== null && gamesOffered(d, now, s)

export const hasReading = (d: Derived): boolean => Object.keys(d.marks).some((id) => isPassage(id) && d.marks[id].started !== undefined)

/** Fewer answers than this about a kind of question say nothing yet. */
export const ENOUGH = 6
export type Going = 'well' | 'mixed' | 'work' | 'early'
export interface ReadingStats { read: Record<Size, number>; kinds: { kind: Kind; title: string; asked: number; going: Going }[] }

export function readingStats(d: Derived): ReadingStats {
  const read: Record<Size, number> = { s: 0, m: 0, l: 0, x: 0 }
  for (const id of finished(d)) read[sizeOf(id)]++
  // The estimate moves with the later answers, and allows for how hard each question was and for luck.
  const th = d.subjects.rg?.v ?? 0
  const kinds = KINDS.flatMap((kind) => {
    const k = d.skills[kindSkill(kind)]
    if (!k) return []
    const p = 1 / (1 + Math.exp(-(th + k.v))), going: Going = k.attempts < ENOUGH ? 'early' : p >= 0.72 ? 'well' : p >= 0.55 ? 'mixed' : 'work'
    return [{ kind, title: KIND_TITLES[kind], asked: k.attempts, going }]
  })
  const rank: Record<Going, number> = { work: 0, mixed: 1, well: 2, early: 3 }
  return { read, kinds: kinds.sort((a, b) => rank[a.going] - rank[b.going]) }
}
export const readTotal = (d: Derived): { asked: number; right: number } => finished(d).map((id) => resultOf(d, id)).reduce((a, x) => ({ asked: a.asked + x.asked, right: a.right + x.right }), { asked: 0, right: 0 })
