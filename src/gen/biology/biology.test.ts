import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { checkBank, spoken } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_BIOLOGY } from './check.ts'
import { BIOLOGY } from './index.ts'
import { acid, CODONS, drawn, LIFE, partner, prune, STOPS, tips, toDna, toRna } from './kit.ts'

checkBank(BIOLOGY, 'sci.bio.', CHECK_BIOLOGY, { choose: 7 })

/** A few dozen of every question. */
const some: Problem[] = BIOLOGY.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => BIOLOGY.problem(s.id, k, i))))

describe('what’s said about an answer', () => {
  // Choices are shuffled, and only two notes are ever shown. So "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:choices?|options?|answers?|replies|reply|lines?|sentences?)\b|\bthe (?:former|latter)\b|\b(?:above|below)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b|this one too\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  it('never leans on where a choice is, or on another note', () => {
    const wrong = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') { for (const t of [p.why, p.then ?? '', p.look ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) wrong.add(`${p.skill}/${p.maker}: ${t}`); for (const o of p.options) if (LEANS.test(o.why ?? '')) wrong.add(`${p.skill}/${p.maker}: ${o.why}`) }
    expect([...wrong]).toEqual([])
  })
  it('never calls the right answer a slip', () => {
    for (const p of some) for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0])
  })
  it('has a note for whatever is ticked or missed, in every made list', () => {
    for (const p of some) if (p.kind === 'all' && !(p.maker in BIOLOGY.skillOf(p.skill)!.cites)) for (const o of p.options) expect(o.why, `${p.skill}/${p.maker}: ${o.text}`).toBeTruthy()
  })
  it('never says “1 minutes”', () => {
    const wrong = new Set<string>()
    for (const { where, text } of spoken(BIOLOGY)) { const m = /(?<![\d.,₀-₉] ?|[×+−÷=–-] )\b1 (?!is\b|as\b|goes\b|gives\b|has\b|less\b)[a-z]+s\b/.exec(text); if (m) wrong.add(`${where}: ${text}`) }
    for (const p of some) if (p.num?.value === 1 && /[^s]s$/.test(p.num.unit)) wrong.add(`${p.skill}/${p.maker}: 1 ${p.num.unit}`)
    expect([...wrong]).toEqual([])
  })
  it('has a number no one would laugh at', () => {
    for (const p of some) if (p.num) { expect(p.num.value, `${p.skill}/${p.maker} ${p.seed}`).toBeGreaterThanOrEqual(0); expect(p.num.value, `${p.skill}/${p.maker} ${p.seed}`).toBeLessThanOrEqual(100_000_000) }
  })
})

describe('the genetic code', () => {
  it('has 61 codons for 20 amino acids, and three that stop', () => {
    expect(CODONS).toHaveLength(64); expect([...STOPS].sort()).toEqual(['UAA', 'UAG', 'UGA']); expect(new Set(CODONS.map(acid)).size).toBe(21)
    expect(['AUG', 'UGG', 'GAG', 'GUG', 'CCA', 'AAG', 'CAU'].map(acid).join('')).toBe('MWEVPKH')
  })
  it('goes from DNA to RNA and back', () => { expect(toRna('TACGGT')).toBe('AUGCCA'); expect(toDna('AUGCCA')).toBe('TACGGT'); expect(partner('ATGC')).toBe('TACG') })
})

describe('the drawn tree', () => {
  it('has a line for each name, and none too wide for a phone', () => {
    expect(drawn(['Lizard', ['Crocodile', 'Chicken']])).toEqual(['┌───── Lizard', '┤', '│  ┌── Crocodile', '└──┤', '   └── Chicken'])
    for (const p of some) if (p.skill === 'sci.bio.tree' && p.scene.code) for (const l of p.scene.code) expect(l.length).toBeLessThanOrEqual(27)
    expect(tips(prune(LIFE, new Set(['Oak', 'Human', 'Whale']))!)).toEqual(['Oak', 'Whale', 'Human'])
  })
})

// The three older subjects have this in scripts/lesson-sources.test.ts. Whoever joins Biology to the app can add it there.
describe('its sources', () => {
  const { read, facts } = JSON.parse(readFileSync(new URL('../../../data/lessons/biology.json', import.meta.url), 'utf8')) as { read: string; facts: Record<string, { says: string; pages: string[] }> }
  it('cover every fact a lesson or a question names, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of BIOLOGY.skills) { for (const f of s.facts) named.add(f); for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) { named.add(f); if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) } } }
    named.delete('own'); expect(Object.keys(facts).sort()).toEqual([...named].sort())
  })
  it('say it in a line, with a whole address, and never OpenStax or CK-12', () => {
    expect(read).toMatch(/^20\d\d-\d\d-\d\d$/)
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0); for (const url of f.pages) { expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/); expect(url, id).not.toMatch(/openstax|ck12|libretexts|lumenlearning/i) } }
  })
})
