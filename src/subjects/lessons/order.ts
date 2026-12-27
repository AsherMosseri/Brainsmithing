// Which lesson comes next. Apart from the rest of the rules (catalog.ts), since
// Today asks it too and only this is in the main file.

import type { Derived } from '../../engine/fold.ts'

/** The lesson to offer: one that's been started and not finished, else the first not started, in the units' order. */
export function nextOf<S extends { id: string }>(skills: readonly S[], d: Derived): S | null {
  const open = skills.filter((s) => !d.cards[s.id])
  return open.find((s) => d.marks[s.id]?.started !== undefined) ?? open[0] ?? null
}
