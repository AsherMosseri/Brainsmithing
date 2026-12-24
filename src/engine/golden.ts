// What a fold comes to, small enough to keep as a fixture: every number that
// decides difficulty, order or due days in the subjects that existed before math.

import type { Derived } from './fold.ts'

const r9 = (x: number) => Math.round(x * 1e9) / 1e9

export const digest = (d: Derived) => ({
  subjects: Object.fromEntries(Object.entries(d.subjects).map(([k, v]) => [k, [r9(v.v), v.n]])),
  skills: Object.fromEntries(Object.entries(d.skills).map(([k, v]) => [k, [r9(v.v), v.n, v.attempts, v.times.length, v.last3.filter(Boolean).length]])),
  cards: Object.fromEntries(Object.entries(d.cards).map(([k, c]) => [k, [c.dueDay, c.lastDay, r9(c.c7.stability), r9(c.c7.difficulty), c.c7.lapses]])),
  marks: d.marks, credit: d.credit, lastAgain: d.lastAgain, hist: d.hist, firsts: d.firsts, days: d.days, lastEnd: d.lastEnd, n: d.n,
})
