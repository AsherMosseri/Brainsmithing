// Which task "Out loud" offers next. It reads the log alone, where a task that's
// been done has a mark, as a finished piece of writing does: "placed" the first
// time, "rebuilt" after that. Nothing says how it went, or whether it was recorded.

import type { Derived } from '../../engine/fold.ts'
import { SAY_UNITS } from '../../gen/aloud/bank.ts'
import type { SayTask } from '../../gen/aloud/kit.ts'
import type { NewEv } from '../../sync/events.ts'

const lastDone = (d: Derived, id: string): number | undefined => d.marks[id]?.rebuilt ?? d.marks[id]?.placed
export const isDone = (d: Derived, id: string): boolean => lastDone(d, id) !== undefined

const total = (t: SayTask) => t.turns.reduce((a, x) => a + x.secs, 0)
/** Three sizes: half a minute, about a minute, and longer or more than once. */
const size = (t: SayTask) => (total(t) <= 30 ? 0 : total(t) <= 60 ? 1 : 2)
/** Every task in the order it's offered: short ones first, and within a size one from each unit in turn. */
export const OFFERED: readonly SayTask[] = [0, 1, 2].flatMap((of) => {
  const rows = SAY_UNITS.map((u) => u.tasks.filter((t) => size(t) === of))
  return Array.from({ length: Math.max(...rows.map((r) => r.length)) }, (_, i) => rows.flatMap((r) => r.slice(i, i + 1))).flat()
})

/** The first that hasn't been done. Once all have been, the one done longest ago. */
export function nextSay(d: Derived): SayTask {
  return OFFERED.find((t) => !isDone(d, t.id)) ?? [...OFFERED].sort((a, b) => lastDone(d, a.id)! - lastDone(d, b.id)!)[0]
}

/** What the log hears when a task is finished: that it was. */
export const saidEvent = (d: Derived, id: string): NewEv => ({ k: 'mk', skill: id, mark: isDone(d, id) ? 'rebuilt' : 'placed' })
