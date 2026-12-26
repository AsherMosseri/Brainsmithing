import { describe, expect, it } from 'vitest'
import raw from '../../../data/lessons/history.json?raw'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import type { Kind } from '../plain/kit.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_HISTORY } from './check.ts'
import { HISTORY } from './index.ts'

checkBank(HISTORY, 'hist.', CHECK_HISTORY, { choose: 26 })

/** A few dozen of every question. */
const some: Problem[] = HISTORY.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => HISTORY.problem(s.id, k, i))))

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
    const PREACH = /\b(?:should|shouldn’t|remember to|make sure|never forget|the moral|lesson here|primitive|savages?|civilized)\b/i
    const off = new Set(spoken(HISTORY).filter(({ where, text }) => PREACH.test(text) && !/asked: should women|thing that shouldn’t be there|It should double/.test(text) && where).map(({ where, text }) => `${where}: ${PREACH.exec(text)![0]} in “${text}”`))
    expect([...off]).toEqual([])
  })
  it('says “1 hour” and “an 8”', () => {
    const off = spoken(HISTORY).filter(({ text }) => /(?<![\d.,$:/] ?)\b1 (?!less|minus|plus|in|is|out|of|to|people)[a-z]{2,}s\b/.test(text) || /\ba \$?(?:8\d*|11|18)\b(?![:,]\d)/i.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect([...new Set(off)]).toEqual([])
  })
  it('calls people enslaved, not slaves, and never turns the Holocaust into a question', () => {
    for (const { where, text } of spoken(HISTORY)) expect(/\bslaves\b/i.test(text), `${where}: ${text}`).toBe(false)
    const asked = some.flatMap((p) => [p.ask, ...(p.scene.text ?? []), ...(p.scene.rows ?? []).flat(), ...p.options.flatMap((o) => [o.text, o.why ?? '']), p.why, p.then ?? ''])
    expect(asked.filter((t) => /holocaust|six million/i.test(t))).toEqual([])
    expect(HISTORY.skills.filter((s) => /Holocaust/.test(s.idea)).map((s) => s.id)).toEqual(['hist.wars'])
  })
  it('says nothing about the years after 2010', () => {
    const off = spoken(HISTORY).filter(({ text }) => (text.match(/\b(?:201[1-9]|202\d)\b/g) ?? []).length && !/2015/.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect(off).toEqual([])
  })
})

describe('its made questions', () => {
  const all = (id: string, kind: Kind, maker: string) => { const list = HISTORY.skillOf(id)!.bank[kind]!, i = list.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => HISTORY.problem(id, kind, i + k * list.length)) }
  it('go either way: yes and no', () => {
    for (const [id, maker] of [['hist.source', 'could-see'], ['hist.roads', 'worth-it'], ['hist.printing', 'cheaper'], ['hist.constitution', 'becomes-law'], ['hist.factories', 'pays-here'], ['hist.cold-war', 'arms-race']] as const) {
      const right = all(id, 'predict', maker).map((p) => p.options.find((o) => o.right)!.text.replace(/\d+/g, '')), n = right.filter((t) => t === right[0]).length
      expect(new Set(right).size, `${id}/${maker}`).toBe(2); expect(Math.max(n, 300 - n) / 300, `${id}/${maker}`).toBeLessThan(0.7)
    }
  })
  it('reach every way there is to count, and one, two and three right foods', () => {
    expect(new Set(all('hist.revolutions', 'predict', 'two-counts').map((p) => p.options.find((o) => o.right)!.text)).size).toBe(4)
    expect(new Set(all('hist.oceans', 'all', 'before').map((p) => p.options.filter((o) => o.right).length)).size).toBe(3)
    expect(new Set(all('hist.wars', 'number', 'pulled-in').map((p) => p.num!.value)).size).toBe(4)
    expect(new Set(all('hist.causes', 'choose', 'every-time').map((p) => p.options.find((o) => o.right)!.text)).size).toBe(12)
  })
  it('have a wrong answer to tell apart from the right one: a second reporter, a year 0, half in place of two-thirds', () => {
    for (const [id, maker, n] of [['hist.time', 'across', 2], ['hist.constitution', 'override', 2], ['hist.abolition', 'year-end', 2], ['hist.railways', 'real-trip', 1]] as const) for (const p of all(id, 'number', maker)) expect(p.slips.length, `${id}/${maker} ${p.seed}`).toBeGreaterThanOrEqual(n)
  })
})

describe('what a phone can show', () => {
  // The limits in src/ui/plain/scenes.test.tsx for words and tables: 286 px across, about 7.5 px a letter, 20 px of padding a column.
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.split(/[\s-]+/)).map((w) => w.length))
  it('splits no word of a table, and draws nothing but words and tables', () => {
    const scenes = [...HISTORY.skills.map((s) => ({ of: s.id, scene: s.example.scene })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, scene: p.scene }))]
    const off = new Set<string>()
    for (const { of, scene } of scenes) {
      if (scene.code || scene.chart) off.add(`${of}: draws`)
      const rows = scene.rows
      if (!rows) continue
      const wide = rows[0].length
      if (wide > 4 || rows.some((r) => r.length !== wide)) off.add(`${of}: uneven`)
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
    for (const s of HISTORY.skills) {
      for (const f of s.facts) named.add(f)
      const used = new Set(Object.values(s.cites).flat())
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) }
      // A lesson or a made question may stand on a few facts that no written one turns on.
      expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, `${s.id}: ${s.facts.filter((f) => !used.has(f)).join()}`).toBeLessThanOrEqual(3)
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
  it('are about 110 written questions and 40 made ones, or more', () => {
    expect(written(HISTORY).length).toBeGreaterThanOrEqual(110); expect(Object.keys(CHECK_HISTORY).length).toBeGreaterThanOrEqual(40)
  })
})
