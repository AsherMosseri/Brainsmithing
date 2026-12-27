// Skills whose problem makers come in a file of their own (later/), so they
// don't weigh on starting the app: graphs, lines and systems, then shapes and every strand since. What the planner
// needs (the time a problem takes, its kinds and its version) is here from the start. The
// makers arrive with the stories (loadStories), before any session, and
// nothing makes a problem earlier than that.

import type { Kinds, MathGenerator, Problem, Tier } from './types.ts'

export type Maker = Pick<MathGenerator, 'gen' | 'steps' | 'slips' | 'mistakes'> & { kindOf(p: Problem): string; alike?(p: Problem): string; tells?(p: Problem): boolean; leads?(p: Problem): boolean }
/** A maker that brings its lesson's words with it too. */
export type FullMaker = Maker & Pick<MathGenerator, 'when' | 'idea'>
/** One written before problems had kinds: strand 17's. */
export type PlainMaker = Omit<FullMaker, 'kindOf'> & { id: string }
type Any = Maker | FullMaker | PlainMaker
export type LateMeta = Pick<MathGenerator, 'id' | 'v' | 'when' | 'idea' | 'softTime' | 'kinds'>

let makers: Readonly<Record<string, Any>> | null = null
export const bringMakers = (m: Readonly<Record<string, Any>>): void => { makers = m }
export const makersLoaded = (): boolean => makers !== null
function makerOf(id: string): Any {
  if (!makers) throw new Error('the graph and line problems aren’t loaded yet')
  return makers[id]
}

export const late = (meta: LateMeta): MathGenerator => ({
  ...meta,
  late: true,
  gen: (r, tier: Tier) => makerOf(meta.id).gen(r, tier),
  ...(meta.kinds ? { kindOf: (p: Problem) => (makerOf(meta.id) as Maker).kindOf(p) } : {}),
  alike: (p: Problem) => makerOf(meta.id).alike?.(p) ?? null,
  tells: (p: Problem) => makerOf(meta.id).tells?.(p) ?? false,
  leads: (p: Problem) => makerOf(meta.id).leads?.(p) ?? true,
  steps: (p: Problem) => makerOf(meta.id).steps(p),
  slips: (p: Problem) => makerOf(meta.id).slips?.(p) ?? [],
  mistakes: (p: Problem) => makerOf(meta.id).mistakes?.(p) ?? [],
})

/** The same for a skill whose lesson is written beside its maker: only what the planner reads is here from the start. */
export const lateAll = (id: string, v: number, softTime: LateMeta['softTime'], kinds?: Kinds): MathGenerator => {
  const words = (k: 'when' | 'idea') => (makerOf(id) as FullMaker)[k]
  return Object.defineProperties(late({ id, v, softTime, ...(kinds && { kinds }), when: '', idea: '' }), { when: { get: () => words('when') }, idea: { get: () => words('idea') } })
}
