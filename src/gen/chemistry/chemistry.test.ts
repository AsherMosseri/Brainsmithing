import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/chemistry.json'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import { judge } from '../plain/judge.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_CHEMISTRY } from './check.ts'
import { atomsOf, low, shown, weigh } from './formula.ts'
import { CHEMISTRY } from './index.ts'
import { REACTIONS } from './units/c.ts'

checkBank(CHEMISTRY, 'sci.chem.', CHECK_CHEMISTRY, { choose: 3 })

/** A few dozen of every question. */
const some: Problem[] = CHEMISTRY.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => CHEMISTRY.problem(s.id, k, i))))

describe('what’s said about an answer', () => {
  // Choices are shuffled, and only two notes are ever shown: "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)s?|choices?|options?|answers?|lines?|rows?)\b|\bthe (?:former|latter)\b|\b(?:above|below) (?:one|choice|option|answer)s?\b/i, LEANS = /^(?:same (?:thing|here|as)\b|so (?:is|are|do|does|did) (?:this|that)\b|ditto\b|also\b)/i
  const notes = (p: Problem): string[] => p.options.map((o) => o.why ?? '')
  it('never leans on where a choice is, or on another note', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') { for (const t of [p.why, p.then ?? '', p.look ?? '', ...notes(p)]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`); for (const t of notes(p)) if (LEANS.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`) }
    expect([...off]).toEqual([])
  })
  it('never calls the right answer a slip, in any way it can be typed', () => {
    for (const p of some) { for (const [x] of p.slips) if (p.words.length) expect(p.words, `${p.skill}/${p.maker} ${p.seed}`).not.toContain(x); else expect(x).not.toBe(p.num!.value); for (const w of p.words) expect(judge(p, { typed: w, picks: [] }).v, `${p.skill}/${p.maker}: ${w}`).toBe('right') }
  })
  it('never says “1 moles” or “a 8”', () => {
    const off = new Set<string>()
    for (const { where, text } of [...spoken(CHEMISTRY), ...some.map((p) => ({ where: `${p.skill}/${p.maker}`, text: [...(p.scene.text ?? []), p.ask, p.why].join(' ') }))]) { const m = /(?<![\d.,] ?|[×+−÷=–-] ?)\b1 (?!is\b|as\b|makes\b|gives\b|minus\b|phosphorus\b)[a-z]{2,}s\b|\ba (?:8\d*|11|18)(?![\d,.])/.exec(text); if (m) off.add(`${where}: ${m[0]} in ${text.slice(0, 90)}`) }
    for (const p of some) if (p.num?.value === 1 && /s$/.test(p.num.unit)) { /* numText takes the s off */ expect(p.num.unit).toMatch(/[a-z]{2}s$/) }
    expect([...off]).toEqual([])
  })
})

describe('its formulas', () => {
  it('are counted right', () => {
    expect(atomsOf('Al2(SO4)3')).toEqual({ Al: 2, S: 3, O: 12 }); expect(atomsOf('(NH4)2CO3')).toEqual({ N: 2, H: 8, C: 1, O: 3 }); expect(atomsOf('CH3COOH')).toEqual({ C: 2, H: 4, O: 2 })
    expect(low('2 Ca(OH)2')).toBe('2 Ca(OH)₂'); expect(low('C12H22O11')).toBe('C₁₂H₂₂O₁₁'); expect(weigh('C6H12O6')).toBe(180)
  })
  it('take a wrong number as wrong, however close', () => {
    for (const p of some) if (p.maker === 'formula' || p.maker === 'group' || p.maker === 'roman') for (const [x] of p.slips) expect(judge(p, { typed: String(x), picks: [] }).v, `${p.ask} ${x}`).toBe('miss')
  })
  it('are in equations with whole numbers that can’t be made smaller', () => {
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
    for (const x of REACTIONS) expect([...x[0], ...x[1]].map(([n]) => n).reduce(gcd), shown(x)).toBe(1)
  })
})

// The shared test of sources reads the subjects the app has. Until this one is among them, it's held to the same here.
describe('its facts', () => {
  const facts: Readonly<Record<string, { says: string; pages: string[] }>> = sources.facts
  it('each have a page, and none is left over', () => {
    const named = new Set<string>()
    for (const s of CHEMISTRY.skills) { for (const f of s.facts) named.add(f); for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) } }
    named.delete('own'); expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); for (const url of f.pages) { expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/); expect(url).not.toMatch(/openstax|ck12|libretexts/i) } }
  })
})

describe('its danger', () => {
  // Said as understanding only: nothing here names what to mix, or how.
  it('has no recipe for harm', () => {
    const off = spoken(CHEMISTRY).filter(({ text }) => /\b(chloramine|cyanide|thermite|nitroglycerin|gunpowder|explosives?|napalm|mustard gas|ammonium nitrate|black powder)\b/i.test(text) || (/bleach/i.test(text) && /ammonia|vinegar/i.test(text))).map(({ where, text }) => `${where}: ${text}`)
    expect(off).toEqual([]); expect(written(CHEMISTRY).length).toBeGreaterThan(100)
  })
})
