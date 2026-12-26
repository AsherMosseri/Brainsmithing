import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/earth.json'
import { picture } from '../../diagram/draw.ts'
import { overlap, textBox, WIDTH } from '../../diagram/sketch.ts'
import { checkBank, spoken } from '../plain/check/checks.ts'
import { kindsOf, rightPicks, type Problem } from '../plain/problem.ts'
import type { Kind } from '../plain/kit.ts'
import { CHECK_EARTH } from './check.ts'
import { cliff, WIDE } from './cliff.ts'
import { ROUND, WHOLE } from './help.ts'
import { EARTH_SPACE } from './index.ts'
import { earthSaid } from './said.ts'
import { rng } from '../../engine/rng.ts'

checkBank(EARTH_SPACE, 'earth.', CHECK_EARTH, { choose: 12 })

/** A few dozen of every question. */
const some: Problem[] = EARTH_SPACE.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 60 }, (_, i) => EARTH_SPACE.problem(s.id, k, i))))
const made = (id: string, kind: Kind, maker: string, n = 300) => { const list = EARTH_SPACE.skillOf(id)!.bank[kind]!, i = list.findIndex(([x]) => x === maker); expect(i, `${id}/${maker}`).toBeGreaterThanOrEqual(0); return Array.from({ length: n }, (_, k) => EARTH_SPACE.problem(id, kind, i + k * list.length)) }

describe('a lesson', () => {
  it('has an idea of 60 words at most', () => {
    for (const s of EARTH_SPACE.skills) expect(s.idea.split(/\s+/).length, s.id).toBeLessThanOrEqual(60)
  })
})

describe('a number to work out', () => {
  it('says how to round it, and what it’s in', () => {
    for (const p of some) if (p.num) { expect([...ROUND, WHOLE].some((r) => p.ask.endsWith(r)), `${p.skill}/${p.maker}: ${p.ask}`).toBe(true); expect(p.num.unit, `${p.skill}/${p.maker}`).toBeTruthy() }
  })
  it('comes out whole where it asks for a whole number, before any rounding', () => {
    for (const p of some) if (p.num && p.ask.endsWith(WHOLE)) { expect(p.num.places).toBe(0); expect(p.why, `${p.skill}/${p.maker} ${p.seed}: ${p.why}`).not.toMatch(/\babout \d[\d,]*\.$/) }
  })
  it('is above zero and not a mile long', () => {
    for (const p of some) if (p.num) { const where = `${p.skill}/${p.maker} ${p.num.value}`; if (!(p.maker === 'dew-point')) expect(p.num.value, where).toBeGreaterThan(0); expect(String(p.num.value).replace(/\D/g, '').length, where).toBeLessThanOrEqual(7) }
  })
  it('has a slip that isn’t the answer, in nearly every one', () => {
    for (const p of some) for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0])
    const nums = some.filter((p) => p.num)
    expect(nums.filter((p) => p.slips.length > 0).length / nums.length).toBeGreaterThan(0.95)
  })
})

describe('what’s on the screen', () => {
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.split(/[\s-]+/)).map((w) => w.length))
  it('is a table with a head on every column, and room for its longest words on the narrowest phone', () => {
    const off = new Set<string>()
    for (const { of, rows } of [...EARTH_SPACE.skills.map((s) => ({ of: s.id, rows: s.example.scene.rows })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, rows: p.scene.rows }))]) if (rows) {
      const wide = rows[0].length, where = `${of}: ${rows[0].join(' | ')}`
      expect(wide, where).toBeLessThanOrEqual(4); for (const r of rows) expect(r, where).toHaveLength(wide)
      // 286 px across, about 7.5 px a letter, and 20 px of padding a column. A table of two gives the first 42%.
      if (wide > 2) { if (rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.map((r) => r[c])), 0) > 286) off.add(where) }
      else if (20 + 7.5 * longest(rows.map((r) => r[0])) > 286 * 0.42 || 20 + 7.5 * longest(rows.map((r) => r[1])) > 286 * 0.58) off.add(where)
      rows.forEach((r, i) => r.forEach((c, n) => { if (i || n) expect(c, where).not.toBe('') }))
    }
    expect([...off]).toEqual([])
  })
  it('is a drawing that can be drawn, with every word inside it and none on another', () => {
    const charts = some.flatMap((p) => (p.scene.chart ? [{ c: p.scene.chart, of: p.maker }] : []))
    expect(new Set(charts.map((x) => x.of))).toEqual(new Set(['center', 'whole-line', 'read-dips']))
    for (const { c, of } of charts) {
      const p = picture(c), boxes = p.marks.flatMap((m) => (m.t === 'text' ? [{ ...textBox(m), text: m.text }] : []))
      expect(p.w).toBeLessThanOrEqual(WIDTH); expect(p.h).toBeGreaterThan(140); expect(JSON.stringify(p)).not.toMatch(/null,null|NaN/)
      if (c.kind === 'chart') for (const v of c.values) { expect(Number.isInteger(2 * v / c.step!)).toBe(true); expect(v).toBeGreaterThanOrEqual(c.base!) }
      for (const [i, b] of boxes.entries()) { expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= p.w && b.y1 <= p.h, `${of}: “${b.text}” is outside`).toBe(true); for (const a of boxes.slice(0, i)) expect(overlap(a, b), `${of}: “${a.text}” and “${b.text}” touch`).toBe(false) }
    }
  })
  it('is a cliff or a map of pressure that fits the narrowest phone, and is told row by row', () => {
    const seen = new Set<string>()
    for (const p of some) if (p.scene.code) {
      const code = p.scene.code, said = earthSaid(code)
      seen.add(p.skill); expect(said).toHaveLength(code.length)
      // 15.2 px letters, 0.62 of that wide, in 262 px.
      for (const l of code) expect(l.length, l).toBeLessThanOrEqual(27)
      if (p.skill === 'earth.wind') code.forEach((l, i) => expect(said[i].replace(/^Row \d(?:, at the top)?: /, '').replace(/\.$/, '').split(', ')).toEqual(l.trim().split(/ +/)))
      else code.forEach((l, i) => {
        // The row, built again from its words.
        const words = said[i].replace(/^Row \d(?:, at the top)?: /, '').replace(/\.$/, ''), NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
        const back = / all the way across$/.test(words) ? Array.from({ length: WIDE }, () => words[0]) : words.split('; ').flatMap((x) => (x === 'the break' ? ['|'] : Array.from({ length: NUMBER.indexOf(/, (\w+) wide$/.exec(x)![1]) }, () => x[0])))
        expect(back.join(' ')).toBe(l)
      })
    }
    expect(seen).toEqual(new Set(['earth.layers', 'earth.wind']))
  })
  it('draws every kind of cliff, and says only what the rows can show', () => {
    const kinds = new Map<string, number>()
    for (let i = 0; i < 600; i++) { const c = cliff(rng(`cliff ${i}`)); kinds.set(c.kind, (kinds.get(c.kind) ?? 0) + 1); expect(c.rows.length).toBeGreaterThanOrEqual(4); expect(c.rows.length).toBeLessThanOrEqual(6); for (const r of c.rows) expect(r.split(' ')).toHaveLength(WIDE); expect(c.steps.length).toBeGreaterThanOrEqual(4); expect(c.steps.length).toBeLessThanOrEqual(6) }
    for (const n of kinds.values()) expect(n).toBeGreaterThan(120)
  })
})

describe('its made questions', () => {
  it('can each have any of their answers, and none nearly always', () => {
    for (const [id, kind, maker, ways] of [['earth.edges', 'predict', 'which-edge', 3], ['earth.quakes', 'predict', 'center', 3], ['earth.volcanoes', 'predict', 'which-bursts', 2], ['earth.wind', 'predict', 'wind-from', 4], ['earth.wind', 'predict', 'which-front', 3], ['earth.tides', 'predict', 'which-day', 3], ['earth.trend', 'predict', 'whole-line', 3], ['earth.sure', 'predict', 'push-or-hold', 2], ['earth.seasons', 'predict', 'which-days', 3], ['earth.moon', 'predict', 'where-now', 4], ['earth.days', 'predict', 'is-leap', 2], ['earth.planets', 'predict', 'rock-or-gas', 2], ['earth.orbits', 'predict', 'burn', 2], ['earth.stars', 'predict', 'goes-first', 3]] as const) {
      const right = made(id, kind, maker).map((p) => p.options[rightPicks(p)[0]].text), by = new Map<string, number>()
      for (const t of right) by.set(t, (by.get(t) ?? 0) + 1)
      expect(by.size, `${id}/${maker}`).toBe(ways); expect(Math.max(...by.values()) / 300, `${id}/${maker}`).toBeLessThan(0.7)
    }
  })
  it('make twelve different ones or more, all but the few that draw from a short list', () => {
    const few: string[] = []
    for (const s of EARTH_SPACE.skills) for (const k of kindsOf(s)) s.bank[k]!.forEach(([name]) => { if (!(name in s.cites)) { const n = new Set(made(s.id, k, name).map((p) => JSON.stringify([p.scene, p.ask]))).size; if (n < 12) few.push(`${name} ${n}`) } })
    expect(few).toEqual(['push-or-hold 8'])
  })
  it('never put the wrong claim about a lake in the same place each time', () => {
    const at = [0, 0, 0, 0]; for (const p of made('earth.trend', 'wrong', 'picker')) at[rightPicks(p)[0]]++
    for (const n of at) expect(n).toBeGreaterThan(40)
  })
})

describe('its words', () => {
  it('never lean on where a choice is', () => {
    const PLACE = /\b(third|fourth|fifth|last|top|bottom|next|previous) (?:one|choices?|options?|answers?|steps?|lines?|rows?)\b|\b(?:first|second) (?:choice|option|answer|step|line|row)s?\b|\b(?:for the rest|the (?:former|latter)|same here|as above)\b/i, off = new Set<string>()
    for (const p of some) if (p.options.length) for (const t of [p.why, p.then ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('have “1 day”, “an 80”, and nothing said twice', () => {
    const off = new Set<string>()
    for (const { where, text } of spoken(EARTH_SPACE)) { const m = /(?<![\d.,:] ?|[×+−÷=–-] |\bin )\b1 (?!is\b|as\b|goes\b|gives\b|in\b)[a-z]+s\b/.exec(text) ?? /\ba (?:8|1[18](?!\d))/i.exec(text) ?? /\ban (?!8|1[18](?!\d))\d/i.exec(text) ?? /about about|\bis is\b|\.\./.exec(text); if (m) off.add(`${where}: “${m[0]}” in ${text}`) }
    expect([...off]).toEqual([])
  })
  it('say what to do in danger only where an official page does, and never frighten or preach', () => {
    const off = spoken(EARTH_SPACE).filter(({ text }) => /\b(?:catastroph|doom|terrif|alarmis|denier|hoax|left-wing|right-wing|politic|wake up|save the planet|we must|you should (?:vote|care|believe))/i.test(text))
    expect(off).toEqual([])
    const FROM: Readonly<Record<string, readonly string[]>> = { 'earth.quakes/when-it-shakes': ['drop'], 'earth.storms/tornado-now': ['watch', 'tornado'], 'earth.storms/lightning-lines': ['rumble'], 'earth.storms/flooded-road': ['flood'], 'earth.tides/rip-current': ['rip'], 'earth.moon/safe-look': ['eyes'] }
    for (const [at, facts] of Object.entries(FROM)) { const [id, q] = at.split('/'); expect(EARTH_SPACE.skillOf(id)!.cites[q], at).toEqual(facts); for (const f of facts) for (const url of (sources.facts as Record<string, { pages: string[] }>)[f].pages) expect(new URL(url).hostname, at).toMatch(/\.gov$/) }
  })
})

describe('its sources', () => {
  // Until the app knows of Earth and space, this stands in for scripts/lesson-sources.test.ts.
  const { read, facts } = sources as { read: string; facts: Record<string, { says: string; pages: string[] }> }
  it('hold every fact a question names, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of EARTH_SPACE.skills) {
      const used = new Set(Object.values(s.cites).flat())
      for (const f of s.facts) named.add(f)
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) { named.add(f); if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) } }
      // A lesson may stand on facts that no written question turns on, but not on many.
      expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, s.id).toBeLessThanOrEqual(2)
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
  })
  it('say what a page says in a line, with its whole address, and never lean on an encyclopedia, OpenStax or CK-12', () => {
    expect(read).toMatch(/^20\d\d-\d\d-\d\d$/)
    for (const [id, f] of Object.entries(facts)) {
      expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0)
      for (const url of f.pages) { expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/); expect(url).not.toMatch(/openstax|ck12|wikipedia|britannica/i) }
    }
  })
})
