import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/physics.json'
import { picture } from '../../diagram/draw.ts'
import { checkBank, spoken } from '../plain/check/checks.ts'
import { kindsOf } from '../plain/problem.ts'
import { CHECK_PHYSICS } from './check.ts'
import { PHYSICS } from './index.ts'

checkBank(PHYSICS, 'sci.phys.', CHECK_PHYSICS, { choose: 10 })

/** A few dozen of every question. */
const some = PHYSICS.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 60 }, (_, i) => PHYSICS.problem(s.id, k, i))))

describe('a number to work out', () => {
  it('says how to round it, and what it’s in', () => {
    for (const p of some) if (p.num) { expect(p.ask, `${p.skill}/${p.maker}`).toMatch(/Round to (the nearest whole number|one decimal place|two decimal places)\.$/); expect(p.num.unit, `${p.skill}/${p.maker}`).toBeTruthy() }
  })
  it('says what g is wherever it’s used', () => {
    for (const p of some) if (p.num && /× 9\.8\b|\b9\.8 ×/.test(p.why)) expect([...(p.scene.text ?? []), ...(p.scene.rows ?? []).flat()].join(' '), `${p.skill}/${p.maker}`).toMatch(/g = 9\.8 m\/s²/)
  })
  it('is never zero, below zero, or a mile long', () => {
    for (const p of some) if (p.num) { expect(p.num.value, `${p.skill}/${p.maker} ${p.seed}`).toBeGreaterThan(0); expect(String(p.num.value).replace(/\D/g, '').length, `${p.skill}/${p.maker} ${p.num.value}`).toBeLessThanOrEqual(6) }
  })
  it('has a slip that isn’t the answer, in nearly every one', () => {
    for (const p of some) for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0])
    const with1 = some.filter((p) => p.num && p.slips.length > 0).length, all = some.filter((p) => p.num).length
    expect(with1 / all).toBeGreaterThan(0.95)
  })
})

describe('a graph', () => {
  it('can be drawn, with every point on a line across or halfway to one', () => {
    const charts = some.flatMap((p) => (p.scene.chart?.kind === 'chart' ? [p.scene.chart] : []))
    expect(charts.length).toBeGreaterThan(100)
    for (const c of charts) { expect(JSON.stringify(picture(c))).not.toMatch(/null,null|NaN/); for (const v of c.values) expect(Number.isInteger(2 * v / c.step!)).toBe(true) }
  })
})

describe('what’s said about an answer', () => {
  // Choices are shuffled, and steps lie mixed: "the last one" points at nothing.
  const PLACE = /\b(third|fourth|fifth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)(?! (?:meter|ball|wheel)s?\b)|choices?|options?|answers?|steps?|lines?|rows?)\b|\b(?:first|second) (?:choice|option|answer|step|line|row)s?\b|\b(?:for the rest|the (?:former|latter))\b/i
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length) for (const t of [p.why, p.then ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never says “1 meters”, or “a 80 kg”', () => {
    const off = new Set<string>()
    for (const { where, text } of spoken(PHYSICS)) { const m = /(?<![\d.,] ?|[×+−÷=–-] )\b1 (?!is\b|as\b|goes\b|gives\b|moves\b)[a-z]+s\b/.exec(text) ?? /\ba (?:8|1[18](?!\d))/i.exec(text) ?? /\ban (?!8|1[18](?!\d))\d/i.exec(text); if (m) off.add(`${where}: ${text}`) }
    expect([...off]).toEqual([])
  })
})

describe('its sources', () => {
  // Until the app knows of Physics, this stands in for scripts/lesson-sources.test.ts.
  const { read, facts } = sources as { read: string; facts: Record<string, { says: string; pages: string[] }> }
  it('hold every fact a question names, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of PHYSICS.skills) {
      for (const f of s.facts) named.add(f)
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) { named.add(f); if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) } }
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
  })
  it('say what a page says in a line, with its whole address, and never lean on OpenStax or CK-12', () => {
    expect(read).toMatch(/^20\d\d-\d\d-\d\d$/)
    for (const [id, f] of Object.entries(facts)) {
      expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0)
      for (const url of f.pages) { expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/); expect(url).not.toMatch(/openstax|ck12/i) }
    }
  })
})
