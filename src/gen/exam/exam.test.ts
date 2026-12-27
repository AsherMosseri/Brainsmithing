import { describe, expect, it } from 'vitest'
import raw from '../../../data/lessons/exam.json?raw'
import SIZES from '../../../data/maps/sizes.json'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import type { Kind } from '../plain/kit.ts'
import { kindsOf, rightPicks, type Problem } from '../plain/problem.ts'
import { UN_MAP, UN_YEARS, VOTE_MAP, VOTE_YEARS } from './atlas.ts'
import { CHECK_EXAM } from './check.ts'
import { EXAM } from './index.ts'

checkBank(EXAM, 'src.', CHECK_EXAM, { choose: 40 })

/** A few dozen of every question. */
const some: Problem[] = EXAM.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => EXAM.problem(s.id, k, i))))
const count = (s: string): number => s.split(/\s+/).filter(Boolean).length

describe('its lessons', () => {
  it('say their idea in 62 words or fewer', () => {
    expect(EXAM.skills.filter((s) => count(s.idea) > 62).map((s) => `${s.id}: ${count(s.idea)}`)).toEqual([])
  })
  it('don’t say true with “can” and false without it, or the other way around', () => {
    const lines = written(EXAM).filter((p) => p.kind === 'sure'), share = (truth: boolean) => { const of = lines.filter((p) => p.options[0].right === truth); return of.filter((p) => /\bcan\b/.test(p.ask)).length / of.length }
    expect(Math.abs(share(true) - share(false))).toBeLessThan(0.2)
  })
  it('say “every one that fits” only where more than one does', () => {
    expect(some.filter((p) => p.kind === 'all' && rightPicks(p).length < 2).map((p) => `${p.skill}/${p.maker}`)).toEqual([])
  })
  it('are 24, four to a unit', () => { expect(EXAM.units.map((u) => u.skills.length)).toEqual([4, 4, 4, 4, 4, 4]) })
  it('name no board and no exam, promise no score, and press nobody', () => {
    const off = spoken(EXAM).filter(({ text }) => /\b(?:AP|SAT|ACT|IB|FRQs?|DBQ|College Board|Advanced Placement|free.response|exam|raise your score|guarantee|top score|perfect score|behind the others|sample question|practice test)\b/.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect(off).toEqual([])
  })
})

describe('what’s said about an answer', () => {
  // Choices are shuffled on the screen, and only two notes are ever shown. So "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:choices?|options?|answers?|replies|reply|lines?)\b|\bthe (?:former|latter)\b|\b(?:above|below) (?:one|choice|line)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  const notes = (p: Problem): string[] => p.options.map((o) => o.why ?? '')
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') for (const t of notes(p)) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never needs another note to make sense', () => {
    const off = new Set<string>()
    for (const p of some) for (const t of notes(p)) if (LEANS.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never calls the right answer a slip, and has a slip for every number', () => {
    for (const p of some) { for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0]); if (p.num) expect(p.slips.length, `${p.skill}/${p.maker} ${p.seed}`).toBeGreaterThan(0) }
  })
})

describe('its made questions', () => {
  const all = (id: string, kind: Kind, maker: string) => { const list = EXAM.skillOf(id)!.bank[kind]!, i = list.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => EXAM.problem(id, kind, i + k * list.length)) }
  it('come out every way there is', () => {
    for (const [id, kind, maker, ways] of [['src.describe', 'sure', 'says-why', 2], ['src.share', 'predict', 'fair', 6], ['src.map-cant', 'predict', 'pale-dark', 2], ['src.disagree', 'predict', 'which-can', 2], ['src.map-kinds', 'choose', 'fits', 4], ['src.near', 'choose', 'what-lacks', 4]] as const) {
      const tally = new Map<string, number>()
      for (const p of all(id, kind, maker)) { const t = p.options.find((o) => o.right)!.text; tally.set(t, (tally.get(t) ?? 0) + 1) }
      expect(tally.size, `${id}/${maker}`).toBeGreaterThanOrEqual(ways); expect(Math.max(...tally.values()) / 300, `${id}/${maker}`).toBeLessThan(0.75)
    }
    // Neither the big town nor the small one is always the answer.
    const small = all('src.share', 'predict', 'fair').filter((p) => p.scene.rows![2][0] === p.options.find((o) => o.right)!.text).length
    expect(small / 300).toBeGreaterThan(0.3); expect(small / 300).toBeLessThan(0.75)
  })
  it('put the line that’s off, and the number of true ones, in more than one place', () => {
    expect(new Set(all('src.evidence', 'wrong', 'numbers-back').map((p) => rightPicks(p)[0])).size).toBe(3)
    expect(new Set(all('src.sides', 'all', 'compares').map((p) => rightPicks(p).length)).size).toBe(2); expect(new Set(all('src.cant', 'all', 'can-say').map((p) => rightPicks(p).length)).size).toBe(3)
  })
  it('don’t name the right kind of choice by its length', () => {
    for (const s of EXAM.skills) for (const [i, [name]] of (s.bank.choose ?? []).entries()) if (!(name in s.cites) && name !== 'vote-pattern') {
      const n = s.bank.choose!.length, list = Array.from({ length: 300 }, (_, k) => EXAM.problem(s.id, 'choose', i + k * n)), longest = list.filter((p) => { const r = p.options.find((o) => o.right)!.text.length; return p.options.every((o) => o.right || o.text.length < r) }).length
      expect(longest / 300, `${s.id}/${name}`).toBeLessThan(0.6)
    }
  })
})

describe('its two maps', () => {
  it('are as tall as their files say, and tell every number they show', () => {
    for (const [map, years] of [[UN_MAP, UN_YEARS], [VOTE_MAP, VOTE_YEARS]] as const) {
      if (map.t !== 'map') throw new Error('a map')
      expect(map.tall).toBe((SIZES as unknown as Record<string, { tall: number }>)[map.region].tall)
      expect(map.tags!.length).toBe(years.length)
      for (const [id, name, y] of years) { expect(map.said).toContain(`${name}, ${y}`); expect(map.tags!.find(([k]) => k === id)![1]).toBe(String(y).slice(2)) }
    }
  })
  it('have a place for each number on the map that’s drawn', async () => {
    const files = import.meta.glob<{ default: { shapes: Record<string, { tag?: unknown }> } }>(['../../../data/maps/west-africa.json', '../../../data/maps/us-west.json'])
    for (const map of [UN_MAP, VOTE_MAP]) if (map.t === 'map') { const { shapes } = (await files[`../../../data/maps/${map.region}.json`]()).default; for (const [id] of map.tags!) expect(shapes[id]?.tag, id).toBeTruthy() }
  })
})

describe('what a phone can show', () => {
  // The limits in src/ui/plain/scenes.test.tsx for words and tables: 286 px across, about 7.5 px a letter, 20 px of padding a column.
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.split(/[\s-]+/)).map((w) => w.length))
  it('splits no word of a table, and keeps to three columns', () => {
    const off = new Set<string>()
    for (const { of, scene } of [...EXAM.skills.map((s) => ({ of: s.id, scene: s.example.scene })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, scene: p.scene }))]) {
      const rows = scene.rows
      if (scene.code) off.add(`${of}: lines of code`)
      if (!rows) continue
      const wide = rows[0].length
      if (wide > 3 || rows.some((r) => r.length !== wide)) off.add(`${of}: uneven or over three columns`)
      if (wide > 2 && rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.map((r) => r[c])), 0) > 286) off.add(`${of}: ${rows[0].join()} is too wide`)
      if (wide === 2 && (20 + 7.5 * longest(rows.map((r) => r[0])) > 286 * 0.42 || 20 + 7.5 * longest(rows.map((r) => r[1])) > 286 * 0.58)) off.add(`${of}: ${rows.map((r) => r.join('|')).join(' / ')} is too wide`)
    }
    expect([...off]).toEqual([])
  })
})

describe('its facts', () => {
  const { facts } = JSON.parse(raw) as { facts: Record<string, { says: string; pages: string[] }> }
  it('are each named by the question that rests on them', () => {
    for (const s of EXAM.skills) { const used = new Set(Object.values(s.cites).flat()); expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, `${s.id}: ${s.facts.filter((f) => !used.has(f)).join()}`).toBeLessThanOrEqual(1); for (const f of s.facts) if (f !== 'own') expect(facts[f], f).toBeTruthy() }
  })
  it('are about 200 written questions and 29 made ones, or more', () => {
    expect(written(EXAM).length).toBeGreaterThanOrEqual(200); expect(Object.keys(CHECK_EXAM).length).toBeGreaterThanOrEqual(29)
  })
})
