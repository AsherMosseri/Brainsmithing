// Skills whose problem makers come in a file of their own (later/), so they
// don't weigh on starting the app: graphs, lines and systems. What the planner
// needs, the time a problem takes and its version, is here from the start. The
// makers arrive with the stories (loadStories), before any session, and
// nothing makes a problem earlier than that.

import type { MathGenerator, Problem, Tier } from './types.ts'

export type Maker = Pick<MathGenerator, 'gen' | 'steps' | 'slips' | 'mistakes'>
export type LateMeta = Pick<MathGenerator, 'id' | 'v' | 'when' | 'idea' | 'softTime'>

let makers: Readonly<Record<string, Maker>> | null = null
export const bringMakers = (m: Readonly<Record<string, Maker>>): void => { makers = m }
export const makersLoaded = (): boolean => makers !== null
function makerOf(id: string): Maker {
  if (!makers) throw new Error('the graph and line problems aren’t loaded yet')
  return makers[id]
}

export const late = (meta: LateMeta): MathGenerator => ({
  ...meta,
  late: true,
  gen: (r, tier: Tier) => makerOf(meta.id).gen(r, tier),
  steps: (p: Problem) => makerOf(meta.id).steps(p),
  slips: (p: Problem) => makerOf(meta.id).slips?.(p) ?? [],
  mistakes: (p: Problem) => makerOf(meta.id).mistakes?.(p) ?? [],
})
