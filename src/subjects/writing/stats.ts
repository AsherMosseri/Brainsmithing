// Writing on Today and on the Stats screen: when "Write something" is offered,
// and plain counts of what's been kept.

import type { Derived } from '../../engine/fold.ts'
import type { Settings } from '../../engine/settings.ts'
import { gamesOffered } from '../../games/catalog.ts'
import { KINDS } from '../../gen/writing/kit.ts'
import { written, type Piece } from '../../sync/pieces.ts'
import { finished, kindOf } from './catalog.ts'

/** With writing and English on, by the games' rule: once a first session has ended, and never in wind-down or after bedtime. */
export const writeOffered = (d: Derived, now: Date, s: Settings): boolean => s.writing && s.english && d.lastEnd !== null && gamesOffered(d, now, s)

export interface WritingStats { pieces: number; words: number; kinds: number; of: number }
/** Pieces and words count what's kept, a piece's last version only, so deleting one takes it out. Kinds tried come from the log, which keeps those. */
export function writingStats(d: Derived, pieces: readonly Piece[]): WritingStats {
  const all = written(pieces)
  return { pieces: all.length, words: all.reduce((n, p) => n + p.versions.at(-1)!.words, 0), kinds: new Set(finished(d).map(kindOf)).size, of: KINDS.length }
}
export const hasWriting = (d: Derived): boolean => finished(d).length > 0
