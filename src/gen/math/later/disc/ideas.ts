// A contest set is a bank of ideas, each one a problem with its own way in.
// The numbers change; the idea is what's asked for. Written for this app.

import { skill, txt, until, type Frac, type FullMaker, type R, type Vals, type Way, type Wrong } from './kit.ts'

/** The question, its numbers by name, and the answer. */
export type Told = readonly [q: string, v: Record<string, number>, answer: number | Frac]
export interface Idea { id: string; tier: 1 | 2 | 3; kind: string; make(r: R): Told | null; steps(v: Vals): string[]; off(v: Vals): Wrong[] }

const how = (all: readonly Idea[], v: Vals): Idea => all.find((x) => x.id === txt(v, 'it'))!
/** A skill made from a bank: at each tier, a kind for each sort of question. */
export function bank(id: string, when: string, idea: string, all: readonly Idea[]): FullMaker {
  const kinds = [...new Set(all.map((x) => `${x.tier}${x.kind}`))]
  return skill(id, when, idea, kinds.map((k): Way => {
    const tier = Number(k[0]), kind = k.slice(1), here = all.filter((x) => x.tier === tier && x.kind === kind)
    return {
      // The more ideas a sort has, the more often it comes.
      kind, told: true, at: [1, 2, 3].map((t) => (t === tier ? here.length : 0)) as [number, number, number], same: (v) => [txt(v, 'it'), ...Object.entries(v).filter(([k, x]) => typeof x === 'number' && k !== 'told').map(([, x]) => x)],
      make: (r) => until(() => { const x = r.pick(here), got = x.make(r); if (!got) return null; const [q, v, a] = got, w = { it: x.id, ...v } as unknown as Vals; return typeof a === 'number' || a.q === 1n ? { q, v: w, num: a } : { q, v: w, frac: a } }),
      steps: (v) => how(all, v).steps(v), slips: (v) => how(all, v).off(v),
    }
  }))
}
