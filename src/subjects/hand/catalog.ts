// Which letter "Handwriting" offers next. It reads the log alone, where a letter
// or a sheet that's been done has a mark: "placed" the first time, "rebuilt"
// after that. Nothing says how it went, and nothing is ever due.

import type { Derived } from '../../engine/fold.ts'
import { SETS, type Letter, type Sheet } from '../../gen/hand/bank.ts'
import type { Hand } from '../../gen/hand/write.ts'
import type { NewEv } from '../../sync/events.ts'

const lastDone = (d: Derived, id: string): number | undefined => d.marks[id]?.rebuilt ?? d.marks[id]?.placed
export const isDone = (d: Derived, id: string): boolean => lastDone(d, id) !== undefined

/** The first that hasn't been done. Once all have been, the one done longest ago. */
function next<T extends { id: string }>(d: Derived, all: readonly T[]): T { return all.find((x) => !isDone(d, x.id)) ?? [...all].sort((a, b) => lastDone(d, a.id)! - lastDone(d, b.id)!)[0] }
export const lettersOf = (hand: Hand): readonly Letter[] => SETS.filter((s) => s.hand === hand).flatMap((s) => s.groups.flatMap((g) => g.of))
export const nextLetter = (d: Derived, hand: Hand): Letter => next(d, lettersOf(hand))
export const nextSheet = (d: Derived, of: readonly Sheet[]): Sheet => next(d, of)

/** What the log hears when one is finished: that it was. */
export const doneEvent = (d: Derived, id: string): NewEv => ({ k: 'mk', skill: id, mark: isDone(d, id) ? 'rebuilt' : 'placed' })
