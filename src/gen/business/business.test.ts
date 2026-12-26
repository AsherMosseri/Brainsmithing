import { describe, expect, it } from 'vitest'
import raw from '../../../data/lessons/business.json?raw'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_BUSINESS } from './check.ts'
import { BUSINESS } from './index.ts'

checkBank(BUSINESS, 'biz.', CHECK_BUSINESS, { choose: 42 })

/** A few dozen of every question. */
const some: Problem[] = BUSINESS.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => BUSINESS.problem(s.id, k, i))))

describe('what’s said about an answer', () => {
  // Choices are shuffled on the screen, and only two notes are ever shown. So "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)s?|choices?|options?|answers?|replies|reply|lines?|sentences?)\b|\bthe (?:former|latter)\b|\b(?:above|below)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  const notes = (p: Problem): string[] => p.options.map((o) => o.why ?? '')
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') for (const t of [p.why, p.then ?? '', p.look ?? '', ...notes(p)]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never needs another note to make sense', () => {
    const off = new Set<string>()
    for (const p of some) for (const t of notes(p)) if (LEANS.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never calls the right answer a slip', () => {
    for (const p of some) for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0])
  })
})

describe('its voice', () => {
  it('never preaches', () => {
    const PREACH = /\b(?:should|shouldn’t|inappropriate|remember to|make sure|be sure to|always be|never forget|respectful|unprofessional|the moral|lesson here)\b/i
    const off = new Set(spoken(BUSINESS).filter(({ text }) => PREACH.test(text)).map(({ where, text }) => `${where}: ${PREACH.exec(text)![0]} in “${text}”`))
    expect([...off]).toEqual([])
  })
  it('says “1 hour” and “an $8 fee”', () => {
    const off = spoken(BUSINESS).filter(({ text }) => /(?<![\d.,$:])1 (?!less|minus|plus|in|is|out|of)[a-z]{2,}s\b/.test(text) || /\ba \$?(?:8\d*|11|18)\b(?![:,]\d)/i.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect([...new Set(off)]).toEqual([])
  })
  it('has nothing on investing, trading, crypto or betting', () => {
    const off = written(BUSINESS).flatMap((p) => [p.ask, p.why, ...(p.scene.text ?? []), ...p.options.map((o) => o.text)]).filter((t) => /\b(?:invest\w*|stocks?|shares of|crypto|gambl\w*|casino)\b/i.test(t) && !/stock\b/i.test(t))
    expect(off).toEqual([])
  })
})

describe('its made questions', () => {
  const all = (id: string, kind: 'number' | 'predict' | 'choose' | 'sure', maker: string) => { const list = BUSINESS.skillOf(id)!.bank[kind]!, i = list.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => BUSINESS.problem(id, kind, i + k * list.length)) }
  it('go either way: yes and no, true and false', () => {
    for (const [id, kind, maker] of [['biz.problem', 'predict', 'small-often'], ['biz.past', 'sure', 'chairs'], ['biz.test', 'predict', 'pass'], ['biz.customer', 'predict', 'grow'], ['biz.cash', 'predict', 'can-pay'], ['biz.walk-away', 'predict', 'deal'], ['biz.reasons', 'sure', 'back-up']] as const) {
      const right = all(id, kind, maker).map((p) => p.options.find((o) => o.right)!.text), n = right.filter((t) => t === right[0]).length
      expect(new Set(right).size, `${id}/${maker}`).toBe(2); expect(Math.max(n, 300 - n) / 300, `${id}/${maker}`).toBeLessThan(0.8)
    }
  })
  it('the best trade can be anything on the list, and the fair price any place on it', () => {
    const trade = all('biz.trade', 'choose', 'give-which'), fair = all('biz.worth', 'choose', 'fair-range')
    expect(new Set(trade.map((p) => p.options.find((o) => o.right)!.text)).size).toBe(4); expect(new Set(fair.map((p) => p.options.findIndex((o) => o.right))).size).toBeGreaterThan(1)
  })
})

describe('its facts', () => {
  const { facts } = JSON.parse(raw) as { facts: Record<string, { says: string; pages: string[] }> }
  it('each have a source, and none is left over', () => {
    const named = new Set<string>()
    for (const s of BUSINESS.skills) {
      for (const f of s.facts) named.add(f)
      const used = new Set(Object.values(s.cites).flat())
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) }
      // A lesson may stand on a fact that no question of its own turns on, but not on many.
      expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, s.id).toBeLessThanOrEqual(1)
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
})
