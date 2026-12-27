// Which small program is offered next, and what the log hears of one. As with a
// piece of writing, that's only that it was finished: "placed" the first time,
// "rebuilt" after that. Not how many tries it took, and none of the code.

import type { Derived } from '../../engine/fold.ts'
import { GROUPS, PROGRAMS } from '../../gen/programs/bank.ts'
import { logName, type Program } from '../../gen/programs/kit.ts'
import type { NewEv } from '../../sync/events.ts'
import type { KeptProgram } from '../../sync/programs.ts'

export const isDone = (d: Derived, p: Program): boolean => d.marks[logName(p)]?.placed !== undefined
export const doneEvent = (d: Derived, p: Program): NewEv => ({ k: 'mk', skill: logName(p), mark: isDone(d, p) ? 'rebuilt' : 'placed' })

/** What a program is kept under on the device. */
export const keptAs = (p: Program): string => `the.${p.id}`

/** The one to offer: the last one worked on that isn't finished, or else the first that hasn't been begun. Null once every one is done. */
export function nextProgram(d: Derived, kept: ReadonlyMap<string, KeptProgram>): { p: Program; begun: boolean } | null {
  const open = PROGRAMS.filter((p) => !isDone(d, p)), begun = open.filter((p) => kept.has(keptAs(p))).sort((a, b) => kept.get(keptAs(b))!.at - kept.get(keptAs(a))!.at)
  if (begun.length) return { p: begun[0], begun: true }
  // One from each group in turn, the first of each first, so the third isn't always like the second.
  const turns = Array.from({ length: Math.max(...GROUPS.map((g) => g.of.length)) }, (_, i) => GROUPS.flatMap((g) => g.of.slice(i, i + 1))).flat()
  const p = turns.find((x) => open.includes(x))
  return p ? { p, begun: false } : null
}
