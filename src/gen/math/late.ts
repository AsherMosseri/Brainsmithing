// Skills whose problem makers come in a file of their own (later/), so they
// don't weigh on starting the app: graphs, lines and systems. What the planner
// needs (the time a problem takes, its kinds and its version) is here from the start. The
// makers arrive with the stories (loadStories), before any session, and
// nothing makes a problem earlier than that.

import type { Kinds, MathGenerator, Problem, Tier } from './types.ts'

export type Maker = Pick<MathGenerator, 'gen' | 'steps' | 'slips' | 'mistakes'> & { kindOf(p: Problem): string; alike?(p: Problem): string; tells?(p: Problem): boolean }
/** A maker that brings its lesson's words with it too. */
export type FullMaker = Maker & Pick<MathGenerator, 'when' | 'idea'>
export type LateMeta = Pick<MathGenerator, 'id' | 'v' | 'when' | 'idea' | 'softTime'> & { kinds: Kinds }

let makers: Readonly<Record<string, Maker | FullMaker>> | null = null
export const bringMakers = (m: Readonly<Record<string, Maker | FullMaker>>): void => { makers = m }
export const makersLoaded = (): boolean => makers !== null
function makerOf(id: string): Maker | FullMaker {
  if (!makers) throw new Error('the graph and line problems aren’t loaded yet')
  return makers[id]
}

export const late = (meta: LateMeta): MathGenerator => ({
  ...meta,
  late: true,
  gen: (r, tier: Tier) => makerOf(meta.id).gen(r, tier),
  kindOf: (p: Problem) => makerOf(meta.id).kindOf(p),
  alike: (p: Problem) => makerOf(meta.id).alike?.(p) ?? null,
  tells: (p: Problem) => makerOf(meta.id).tells?.(p) ?? false,
  steps: (p: Problem) => makerOf(meta.id).steps(p),
  slips: (p: Problem) => makerOf(meta.id).slips?.(p) ?? [],
  mistakes: (p: Problem) => makerOf(meta.id).mistakes?.(p) ?? [],
})

/** The same for a skill whose lesson is written beside its maker: only what the planner reads is here from the start. */
export const lateAll = (id: string, v: number, softTime: LateMeta['softTime'], kinds: Kinds): MathGenerator => {
  const words = (k: 'when' | 'idea') => (makerOf(id) as FullMaker)[k]
  return Object.defineProperties(late({ id, v, softTime, kinds, when: '', idea: '' }), { when: { get: () => words('when') }, idea: { get: () => words('idea') } })
}
