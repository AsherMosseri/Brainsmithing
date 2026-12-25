// The log a writing spec starts from: every trick, math skill and English skill
// known, a session ended yesterday, and grammar's turn in English had already, so
// the next day's session has writing in it. No browser in here, so a unit test
// can plan that day (src/subjects/writing/session.test.ts).

import { TECHNIQUES } from '../src/gen/mental/index.ts'

/** Five in the afternoon, n days after January 3, 2027. The log ends on day 0. */
export const day = (n: number) => new Date(2027, 0, 3 + n, 17, 0)

/** The two skill maps come from whoever asks: a browser test reads their files, and a unit test has them. */
export function writingSeed(math: readonly { id: string; strand: string }[], english: readonly { id: string; cluster?: string }[], settings: Record<string, unknown> = {}): Record<string, unknown>[] {
  const placed = (ids: string[]) => ids.map((skill) => ({ k: 'mk', skill, mark: 'placed' }))
  const at = (when: Date, evs: Record<string, unknown>[]) => evs.map((e, i) => ({ ...e, t: when.getTime() + i * 1000 }))
  return [
    ...at(day(-4), [{ k: 'mk', skill: 'en', mark: 'dive' }, { k: 'mk', skill: 'wr.grammar', mark: 'dive' }]),
    ...at(day(0), [
      ...Object.entries({ ftc: false, words: false, spelling: false, trivia: false, reading: false, len: 20, 'asked.bedtime': true, ...settings }).map(([key, val]) => ({ k: 'st', key, val })),
      { k: 'ss', phase: 'start', len: 10 },
      ...placed(TECHNIQUES.map((t) => t.id)),
      ...[1, 2, 3, 4].map((seed) => ({ k: 'at', skill: TECHNIQUES[0].id, gen: `${TECHNIQUES[0].id}@1`, seed, tier: 3, prompt: '9 + 8', ans: '17', resp: '17', ok: true, ms: 2000, b: 2, g: null, blk: 'placement' })),
      ...placed([...new Set(math.map((s) => `ma.${s.strand}`)), ...math.map((s) => s.id)]),
      ...placed([...new Set(english.map((s) => `en.${s.cluster}`)), ...english.map((s) => s.id)]),
      { k: 'ss', phase: 'end', left: 0 },
    ]),
  ].map((e, i) => ({ ...e, id: `wseeds_${i.toString(36).padStart(6, '0')}` }))
}
