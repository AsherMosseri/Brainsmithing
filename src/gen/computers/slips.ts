// Some wrong answers are right by luck: 00 back to front is still 00. Nobody
// should be told such an answer is a slip, so those are left out as each
// question is made.

import type { Draft, Maker, Unit } from '../plain/kit.ts'

const right = (d: Draft) => (d.num ? d.num.value : d.words?.[0])
const honest = ([name, make]: Maker): Maker => [name, (r) => { const d = make(r); return d.slips ? { ...d, slips: d.slips.filter(([x]) => x !== right(d)) } : d }]
export const noLuckySlips = (u: Unit): Unit => ({
  ...u, skills: u.skills.map((s) => ({ ...s, bank: Object.fromEntries(Object.entries(s.bank).map(([kind, makers]) => [kind, makers.map(honest)])) })),
})
