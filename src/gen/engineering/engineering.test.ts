import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/engineering.json'
import { picture } from '../../diagram/draw.ts'
import { overlap, textBox, WIDTH } from '../../diagram/sketch.ts'
import { checkBank, spoken } from '../plain/check/checks.ts'
import { kindsOf } from '../plain/problem.ts'
import { CHECK_ENGINEERING } from './check.ts'
import { ENGINEERING } from './index.ts'

checkBank(ENGINEERING, 'eng.', CHECK_ENGINEERING, { choose: 18 })

/** A few dozen of every question. */
const some = ENGINEERING.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 60 }, (_, i) => ENGINEERING.problem(s.id, k, i))))

describe('a number to work out', () => {
  it('says how to round it, or that it’s whole, and what it’s in', () => {
    for (const p of some) if (p.num) { expect(p.ask, `${p.skill}/${p.maker}`).toMatch(/(Round to (the nearest whole number|one decimal place|two decimal places|three decimal places)|It comes out as a whole number)\.$/); expect(p.num.unit, `${p.skill}/${p.maker}`).toBeTruthy() }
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

describe('a limit in a sum', () => {
  // The answer is put back in, next to what's printed: it has to hold, not just come close.
  const all = (skill: string, maker: string) => { const s = ENGINEERING.skills.find((x) => x.id === skill)!, got = Array.from({ length: 6000 }, (_, i) => ENGINEERING.problem(skill, 'number', i)).filter((p) => p.maker === maker); expect(s && got.length, `${skill}/${maker}`).toBeGreaterThan(400); return got.map((p) => ({ v: p.num!.value, text: [...(p.scene.text ?? []), ...(p.scene.rows ?? []).map((r) => r.join(' '))].join('\n') })) }
  const find = (text: string, re: RegExp) => { const m = re.exec(text); if (!m) throw new Error(`${re} in ${text}`); return Number(m[1].replace(/,/g, '')) }
  it('is never passed by rounding', () => {
    for (const { v, text } of all('eng.load', 'allowed')) expect(v * find(text, /factor of (\d+)/), text).toBeLessThanOrEqual(find(text, /breaks at ([\d,]+) kg/))
    for (const { v, text } of all('eng.wear', 'rust-years')) expect(find(text, /is (\d+) mm thick/) - v * find(text, /loses ([\d.]+) mm/), text).toBeGreaterThanOrEqual(find(text, /as long as (\d+) mm/) - 1e-9)
    for (const { v, text } of all('eng.join', 'glue-area')) expect(v * find(text, /about (\d+) newtons for each/), text).toBeGreaterThanOrEqual(find(text, /with ([\d,]+) newtons/) * find(text, /factor of (\d+)/) - 1e-6)
    for (const { v, text } of all('eng.drive', 'ratio')) expect(v * find(text, /motor gives ([\d.]+)/) * (1 - find(text, /lose (\d+)%/) / 100), text).toBeGreaterThanOrEqual(find(text, /arm needs ([\d.]+)/) - 1e-9)
  })
  it('is never passed by a wire’s amps, and is under the FAA’s and FIRST’s', () => {
    const most: Record<string, number> = { 0.0052: 30, 0.0083: 20, 0.0132: 15, 0.0209: 10, 0.0332: 7.5, 0.0527: 5 }
    for (const maker of ['lost', 'motor-gets']) for (const { text } of all('eng.wire', maker)) {
      const amps = find(text, /(?:draws|Current) (\d+) amps/), safe = find(text, /safe up to (\d+) amps/), ohms = find(text, /([\d.]+) ohms/)
      expect(amps, text).toBeLessThanOrEqual(safe); expect(safe, text).toBeLessThanOrEqual(most[ohms])
    }
  })
})

describe('a graph', () => {
  it('has every word inside it at a phone’s width, none on another, and every point on a line across or halfway to one', () => {
    const charts = some.flatMap((p) => (p.scene.chart?.kind === 'chart' ? [p.scene.chart] : []))
    expect(charts.length).toBeGreaterThan(20)
    for (const c of charts) {
      const p = picture(c), boxes = p.marks.flatMap((m) => (m.t === 'text' ? [{ ...textBox(m), text: m.text }] : []))
      expect(p.w).toBeLessThanOrEqual(WIDTH)
      for (const v of c.values) expect(Number.isInteger(2 * v / c.step!)).toBe(true)
      for (const [i, b] of boxes.entries()) { expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= p.w && b.y1 <= p.h, `“${b.text}” is outside`).toBe(true); for (const a of boxes.slice(0, i)) expect(overlap(a, b), `“${a.text}” and “${b.text}” touch`).toBe(false) }
    }
  })
})

describe('a table', () => {
  // The limits of src/ui/plain/scenes.test.tsx: 286 px across, about 7.5 px a letter, 20 px of padding a column.
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.split(/[\s-]+/)).map((w) => w.length))
  it('has four columns at most, a cell for each head, and splits no word on the narrowest phone', () => {
    const off = new Set<string>(), tables = [...ENGINEERING.skills.map((s) => ({ of: s.id, scene: s.example.scene })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, scene: p.scene }))]
    for (const { of, scene: { rows, text = [] } } of tables) {
      if (longest(['', ...text]) > 24) off.add(`${of}: a long word`)
      if (!rows) continue
      const wide = rows[0].length
      if (wide > 4 || rows.some((r) => r.length !== wide)) off.add(`${of}: ${rows[0].join()}`)
      if (wide > 2 && rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.map((r) => r[c])), 0) > 286) off.add(`${of}: too wide, ${rows[0].join()}`)
      if (wide === 2 && (20 + 7.5 * longest(rows.map((r) => r[0])) > 286 * 0.42 || 20 + 7.5 * longest(rows.map((r) => r[1])) > 286 * 0.58)) off.add(`${of}: a word too long, ${rows[0].join()}`)
    }
    expect([...off]).toEqual([])
  })
})

describe('what’s said about an answer', () => {
  // Choices are shuffled, and steps lie mixed: "the last one" points at nothing.
  const PLACE = /\b(third|fourth|fifth|last|top|bottom|other|next|previous) (?:choices?|options?|answers?|steps?|lines?|rows?)\b|\b(?:first|second) (?:choice|option|answer|step|line|row)s?\b|\b(?:for the rest|same here|the (?:former|latter))\b/i
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') for (const t of [p.why, p.then ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never says “1 meters”, or “a 80 kg”', () => {
    const off = new Set<string>()
    for (const { where, text } of spoken(ENGINEERING)) { const m = /(?<![\d.,:] ?|[×+−÷=–-] )\b1 (?!is\b|as\b|goes\b|gives\b|moves\b|times\b)[a-z]+s\b/.exec(text) ?? /\ba (?:8|1[18](?!\d))/i.exec(text) ?? /\ban (?!8|1[18](?!\d))\d/i.exec(text); if (m) off.add(`${where}: ${text}`) }
    expect([...off]).toEqual([])
  })
})

describe('its sources', () => {
  // Until the app knows of Engineering, this stands in for scripts/lesson-sources.test.ts.
  const { read, facts } = sources as { read: string; facts: Record<string, { says: string; pages: string[] }> }
  it('hold every fact a question names, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of ENGINEERING.skills) {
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
  it('give each real failure two pages or more', () => {
    for (const id of ['hubble', 'ariane', 'comet', 'liberty', 'plane', 'vasa', 'hyatt', 'tacoma', 'orbiter', 'challenger']) expect(facts[id].pages.length, id).toBeGreaterThanOrEqual(2)
  })
})
