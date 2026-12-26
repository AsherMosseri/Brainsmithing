// What the geometry skills rest on: the table of sines, answers that round the
// same however they're worked out, and questions that say what they want.

import { describe, expect, it } from 'vitest'
import { check, formToFix } from '../../../../subjects/items.ts'
import { S } from '../../build.ts'
import { GENERATORS, makeMath, mathById } from '../../index.ts'
import '../../stories/load-now.ts'
import type { Problem, Tier } from '../../types.ts'
import { outOf, shown3, surd, trig } from './kit.ts'

const GEO = GENERATORS.filter((g) => /^ma\.s(18|19|20)\.|^ma\.s17\.17/.test(g.id))
const some = (id: string, n = 150, from = 9000): Problem[] => ([1, 2, 3] as Tier[]).flatMap((t) => Array.from({ length: n }, (_, s) => makeMath(mathById.get(id)!, from + s, t)))
const value = (x: { n: bigint; s: number }) => Number(x.n) / 10 ** x.s

describe('sines, cosines and tangents', () => {
  it('are a computer’s own, to nine places in the table and three in a question', () => {
    for (let d = 0; d <= 90; d++) {
      const r = (d * Math.PI) / 180
      for (const [f, v] of [['sin', Math.sin(r)], ['cos', Math.cos(r)], ...(d < 90 ? [['tan', Math.tan(r)] as const] : [])] as const) {
        const got = trig(f, d)
        expect(Math.abs(Number(got.p) / Number(got.q) - v) / (1 + v), `${f} ${d}`).toBeLessThan(d > 85 ? 1e-6 : 1e-8)
        if (d < 86) expect(shown3(f, d)).toBe(v.toFixed(3))
      }
    }
  })
  it('come with every question that needs one, unless it’s about working back to an angle and says to use a calculator or the table', () => {
    for (const id of ['ma.s20.03', 'ma.s20.04', 'ma.s20.05', 'ma.s20.06']) for (const p of some(id)) expect(p.prompt).toMatch(/Use sin \d+° = |Use a calculator\.|Use the table\./)
    for (const p of [...some('ma.s20.03'), ...some('ma.s20.05')]) if (p.prompt.includes('Use sin')) expect(p.prompt).toMatch(/Use sin (\d+)° = [\d.]+, cos \1° = [\d.]+ and tan \1° = [\d.]+\./)
  })
})

describe('an answer to round', () => {
  const rounded = GEO.flatMap((g) => some(g.id, 60)).filter((p) => p.answer.kind === 'num' && p.answer.raw)
  it('says to what place, and comes out the same from the values given and from a calculator’s own', () => {
    expect(rounded.length).toBeGreaterThan(500)
    for (const p of rounded) {
      if (p.answer.kind !== 'num') continue
      expect(p.prompt).toMatch(p.answer.places === 1 ? /to the nearest tenth/ : /to the nearest (foot|meter|degree|gram|gallon|liter|pound|whole number)\?/)
      expect(Math.abs(value(p.answer.raw!) - value(p.answer.value))).toBeLessThanOrEqual(0.5 / 10 ** p.answer.places)
      // Not close to where the rounding turns.
      const part = (value(p.answer.raw!) * 10 ** p.answer.places) % 1
      expect(Math.abs(part - 0.5), p.prompt).toBeGreaterThan(0.05)
    }
  })
  it('isn’t marked wrong for being typed with places to spare, or a step off in the last one; a different length is', () => {
    for (const p of rounded.slice(0, 300)) {
      if (p.answer.kind !== 'num') continue
      const { value: v, raw, places } = p.answer, one = 10 ** -places, near = value(v)
      expect(check(p, S(v).replace(/,/g, ''))).toBe(true)
      if (raw!.s > places) expect(formToFix(p, value(raw!).toFixed(raw!.s)), `${p.prompt} ${value(raw!)}`).toBe(raw!.s === places || value(raw!) === near ? null : 'round')
      for (const far of [near + 3 * one, near - 3 * one, near * 2]) { expect(check(p, far.toFixed(places))).toBe(false); expect(formToFix(p, far.toFixed(places))).toBeNull() }
    }
  })
})

describe('what a geometry question says', () => {
  const all = GEO.flatMap((g) => some(g.id, 80))
  it('names the form: exact answers in simplest radical form or in terms of π, equations by their pattern', () => {
    for (const p of all) {
      if (p.answer.kind !== 'math') continue
      if (/√/.test(p.answer.text) || p.answer.form === 'radical') { expect(p.prompt).toMatch(/simplest radical form/); expect(p.answer.exact).toBe(true) }
      if (/π/.test(p.answer.text)) { expect(p.prompt).toMatch(/in terms of π/); expect(p.answer.exact).toBe(true) }
      if (p.answer.form === 'circle') expect(p.prompt).toMatch(/as \(x − h\)² \+ \(y − k\)² = r²\./)
    }
  })
  it('gives every turn its center, and which way round unless it’s a half turn', () => {
    for (const p of [...some('ma.s19.03'), ...some('ma.s19.05')]) for (const m of p.prompt.matchAll(/(?:turns?|turn of) (\d+)°( \w+)? about (the origin|\()/g)) { if (m[1] !== '180') expect(m[2], p.prompt).toMatch(/clockwise/) }
    for (const p of all) if (/\bturns? (of )?\d+°/.test(p.prompt) && !/regular polygon|fits/.test(p.prompt)) expect(p.prompt).toMatch(/about (the origin|\()/)
    for (const p of some('ma.s19.04')) expect(p.prompt).toMatch(/from (the origin|\()/i)
  })
  it('allows for none where there may be none', () => {
    for (const p of some('ma.s19.06')) if (/lines of symmetry/.test(p.prompt)) expect(p.prompt).toMatch(/If it has none, answer 0\.$/)
    for (const id of ['ma.s18.05', 'ma.s18.09', 'ma.s18.03']) for (const p of some(id)) if (p.answer.kind === 'choice' && /No|Not/.test(p.answer.text)) expect(p.prompt).toMatch(/if (one does|they make one)\?$/)
  })
  it('never holds its own answer: no picture or prompt for a side or an angle has a label on the part it asks for', () => {
    for (const p of all) {
      if (p.diagram?.kind !== 'figure') continue
      const side = /^(?:.*\. )?How long is ([A-Z]{2})\b/.exec(p.prompt)?.[1], on = side && p.diagram.sides.find(([s]) => [...s].sort().join() === [...side].sort().join())
      // "3x − 4" on the side asked for isn't its length: x has to be found first.
      if (on && !/\dx/.test(on[1] ?? '')) expect(on[1] || '?', p.prompt).toBe('?')
      const at = /How many degrees is angle ([A-Z]{1,3})\?/.exec(p.prompt)?.[1], mark = at && p.diagram.angles?.find(([s]) => (at.length === 3 ? [s, [...s].reverse().join('')].includes(at) : s[1] === at && !p.diagram!.kind.includes('x')))
      if (mark && at.length === 3) expect(mark[1] || '?', p.prompt).toBe('?')
    }
  })
})

it('a root is written with every square out of it', () => {
  expect([surd(1, 75), surd(4, 2), surd(1, 49), surd(1, 7), surd(3, 12)]).toEqual(['5√3', '4√2', '7', '√7', '6√3'])
  for (let n = 1; n < 400; n++) { const [k, j] = outOf(n); expect(k * k * j).toBe(n); for (let q = 2; q * q <= j; q++) expect(j % (q * q)).not.toBe(0) }
})
