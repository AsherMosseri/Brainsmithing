// Which small program is offered next, and what the log hears of one. As with a
// piece of writing, that's only that it was finished: "placed" the first time,
// "rebuilt" after that. Not how many tries it took, and none of the code.

import type { Derived } from '../../engine/fold.ts'
import { GROUPS } from '../../gen/programs/bank.ts'
import { logName, type Program } from '../../gen/programs/kit.ts'
import type { NewEv } from '../../sync/events.ts'
import type { KeptProgram } from '../../sync/programs.ts'

export const isDone = (d: Derived, p: Program): boolean => d.marks[logName(p)]?.placed !== undefined
export const doneEvent = (d: Derived, p: Program): NewEv => ({ k: 'mk', skill: logName(p), mark: isDone(d, p) ? 'rebuilt' : 'placed' })

/** What a program is kept under on the device. */
export const keptAs = (p: Program): string => `the.${p.id}`

/** The order they're offered in: the ones to begin with, and after those one from each group in turn, so the next is rarely much like the last. */
export const OFFERED: readonly Program[] = (() => {
  const [first, ...rest] = GROUPS
  return [...first.of, ...Array.from({ length: Math.max(...rest.map((g) => g.of.length)) }, (_, i) => rest.flatMap((g) => g.of.slice(i, i + 1))).flat()]
})()

/** The one to offer: the last one worked on that isn't finished, or else the first that hasn't been begun. Null once every one is done. */
export function nextProgram(d: Derived, kept: ReadonlyMap<string, KeptProgram>): { p: Program; begun: boolean } | null {
  const open = OFFERED.filter((p) => !isDone(d, p)), begun = open.filter((p) => kept.has(keptAs(p))).sort((a, b) => kept.get(keptAs(b))!.at - kept.get(keptAs(a))!.at)
  return begun.length ? { p: begun[0], begun: true } : open.length ? { p: open[0], begun: false } : null
}
