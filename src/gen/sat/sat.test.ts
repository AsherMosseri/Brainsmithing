import { describe, expect, it } from 'vitest'
import raw from '../../../data/lessons/sat.json?raw'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import type { Kind } from '../plain/kit.ts'
import { kindsOf, rightPicks, type Problem } from '../plain/problem.ts'
import { CHECK_SAT, value } from './check.ts'
import { SAT } from './index.ts'

// The test itself is mostly one of four, so this page has more of them than the others. A lesson still asks only one.
checkBank(SAT, 'sat.', CHECK_SAT, { choose: 66 })

/** A few dozen of every question. */
const some: Problem[] = SAT.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => SAT.problem(s.id, k, i))))
const MATH = ['sat.linear', 'sat.systems', 'sat.functions', 'sat.quadratics', 'sat.growth', 'sat.ratios', 'sat.percents', 'sat.data', 'sat.shapes']
const count = (s: string): number => s.split(/\s+/).filter((w) => w && w !== '-').length

describe('its lessons', () => {
  it('say their idea in 60 words or fewer', () => {
    expect(SAT.skills.filter((s) => count(s.idea) > 60).map((s) => `${s.id}: ${count(s.idea)}`)).toEqual([])
  })
  it('ask math both ways the test does: four choices, and an answer to type', () => {
    for (const id of MATH) { const kinds = kindsOf(SAT.skillOf(id)!); expect(kinds, id).toContain('choose'); expect(kinds, id).toContain('number') }
  })
  it('promise no score, press nobody, and take no page from the test’s makers', () => {
    const off = spoken(SAT).filter(({ text }) => /\b(?:you should have|need to hurry|boost|raise your score|guarantee|points? higher|top score|perfect score|behind the others|sample question|practice test)\b/i.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect(off).toEqual([])
  })
})

describe('what’s said about an answer', () => {
  // Choices are shuffled on the screen, and only two notes are ever shown. So "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)s?|choices?|options?|answers?|replies|reply|lines?)\b|\bthe (?:former|latter)\b|\b(?:above|below) (?:one|choice|line)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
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
  it('says “1 step”, and “an 8”', () => {
    const off = spoken(SAT).filter(({ text }) => /(?<![\d.,$:/−-] ?|Text )\b1 (?!less|minus|plus|in|is|out|of|to|people|isn’t|and|above|or|as)[a-z]{2,}s\b/.test(text) || /\ba \$?(?:8\d*|11|18)\b(?![:,]\d)/i.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect([...new Set(off)]).toEqual([])
  })
})

describe('its made questions', () => {
  const all = (id: string, kind: Kind, maker: string) => { const list = SAT.skillOf(id)!.bank[kind]!, i = list.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => SAT.problem(id, kind, i + k * list.length)) }
  it('come out every way there is', () => {
    for (const [id, kind, maker, ways] of [['sat.systems', 'predict', 'how-many', 3], ['sat.growth', 'predict', 'overtakes', 2], ['sat.data', 'predict', 'one-changes', 2], ['sat.linear', 'sure', 'steps', 2], ['sat.verbs', 'word', 'owner', 2], ['sat.pronouns', 'word', 'points', 2], ['sat.transitions', 'choose', 'link', 4]] as const) {
      const right = all(id, kind, maker).map((p) => (p.words.length ? String(p.options.length) + p.scene.text![0].split(' ')[1].endsWith('s') : maker === 'link' ? p.why.slice(0, 4) : p.options.find((o) => o.right)!.text)), tally = new Map<string, number>()
      for (const t of right) tally.set(t, (tally.get(t) ?? 0) + 1)
      expect(tally.size, `${id}/${maker}`).toBeGreaterThanOrEqual(ways); expect(Math.max(...tally.values()) / 300, `${id}/${maker}`).toBeLessThan(0.75)
    }
  })
  it('put the line that’s off, and the number of true ones, in more than one place', () => {
    for (const [id, maker] of [['sat.ends', 'weak-join'], ['sat.linear', 'follows'], ['sat.functions', 'odd-row']] as const) expect(new Set(all(id, 'wrong', maker).map((p) => rightPicks(p)[0])).size, id).toBeGreaterThanOrEqual(3)
    for (const [id, maker] of [['sat.numbers', 'true-of'], ['sat.quadratics', 'true-of']] as const) expect(new Set(all(id, 'all', maker).map((p) => rightPicks(p).length)).size, id).toBe(3)
  })
  it('have a mistake ready to be named, nearly always', () => {
    const none = new Map<string, number>()
    for (const p of some) if (p.kind === 'number' && p.slips.length === 0) none.set(`${p.skill}/${p.maker}`, (none.get(`${p.skill}/${p.maker}`) ?? 0) + 1)
    expect([...none]).toEqual([])
  })
  it('don’t name the right kind of choice by its length', () => {
    for (const s of SAT.skills) for (const [i, [name]] of (s.bank.choose ?? []).entries()) if (!(name in s.cites)) {
      const n = s.bank.choose!.length, list = Array.from({ length: 300 }, (_, k) => SAT.problem(s.id, 'choose', i + k * n)), longest = list.filter((p) => { const r = p.options.find((o) => o.right)!.text.length; return p.options.every((o) => o.right || o.text.length < r) }).length
      expect(longest / 300, `${s.id}/${name}`).toBeLessThan(0.55)
    }
  })
  it('tell a story that could be so: nobody pedals past 20 miles an hour, and a slide leans back', () => {
    for (const p of all('sat.ratios', 'choose', 'set-up')) { const m = /rides (\d+) miles in (\d+) minutes/.exec(p.scene.text![0]); if (m) expect(Number(m[1]) / Number(m[2]) * 60, p.scene.text![0]).toBeLessThanOrEqual(20) }
    for (const p of all('sat.shapes', 'number', 'leg')) if (!/rope/.test(p.scene.text![0])) expect(p.num!.value, p.scene.text![0]).toBeLessThan(Math.min(...p.scene.text![0].match(/\d+/g)!.map(Number)))
  })
  it('say to leave the minus sign off wherever something shrinks', () => {
    for (const [id, maker] of [['sat.growth', 'read-off'], ['sat.percents', 'one-after-another'], ['sat.percents', 'change']] as const) for (const p of all(id, 'number', maker)) expect(/minus sign/.test(p.ask), p.ask).toBe(/shrink|lower/.test(p.ask))
  })
  it('are checked by a reader of expressions that knows its order', () => {
    expect(value('−3(x − 4)² + 7', { x: 6 })).toBe(-5); expect(value('2x² − 5x', { x: 3 })).toBe(3); expect(value('800 × 0.50ˣ', { x: 2 })).toBe(200); expect(value('12/4 ÷ 3', {})).toBe(1); expect(value('−x² − 2', { x: 3 })).toBe(-11)
  })
})

describe('what a phone can show', () => {
  // The limits in src/ui/plain/scenes.test.tsx for words and tables: 286 px across, about 7.5 px a letter, 20 px of padding a column.
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.split(/[\s-]+/)).map((w) => w.length))
  it('splits no word of a table, keeps to three columns, and wraps no line of work', () => {
    const scenes = [...SAT.skills.map((s) => ({ of: s.id, scene: s.example.scene })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, scene: p.scene }))]
    const off = new Set<string>()
    for (const { of, scene } of scenes) {
      for (const l of scene.code ?? []) if ([...l].length > 27) off.add(`${of}: “${l}” is ${[...l].length} long`)
      for (const t of scene.text ?? []) if (longest([t.replace(/_+/g, '')]) > 24) off.add(`${of}: ${t}`)
      const rows = scene.rows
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
  it('each have a source, and none is left over', () => {
    const named = new Set<string>()
    for (const s of SAT.skills) {
      for (const f of s.facts) named.add(f)
      const used = new Set(Object.values(s.cites).flat())
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) }
      expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, `${s.id}: ${s.facts.filter((f) => !used.has(f)).join()}`).toBeLessThanOrEqual(1)
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
  it('are about 175 written questions and 55 made ones, or more', () => {
    expect(written(SAT).length).toBeGreaterThanOrEqual(175); expect(Object.keys(CHECK_SAT).length).toBeGreaterThanOrEqual(55)
  })
})
