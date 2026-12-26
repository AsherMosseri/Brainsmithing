import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/geography.json'
import { picture } from '../../diagram/draw.ts'
import { overlap, textBox, WIDTH } from '../../diagram/sketch.ts'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import type { Draft, Kind } from '../plain/kit.ts'
import { kindsOf, rightPicks } from '../plain/problem.ts'
import { CHECK_GEOGRAPHY } from './check.ts'
import { ROUND, WHOLE } from './help.ts'
import { GEOGRAPHY } from './index.ts'

checkBank(GEOGRAPHY, 'geo.', CHECK_GEOGRAPHY, { choose: 12 })

/** A few dozen of every question. */
const some = GEOGRAPHY.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 60 }, (_, i) => GEOGRAPHY.problem(s.id, k, i))))
const made = (id: string, kind: Kind, maker: string) => { const list = GEOGRAPHY.skillOf(id)!.bank[kind]!, i = list.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => GEOGRAPHY.problem(id, kind, i + k * list.length)) }

/** Every draw of a maker, by counting through the choices it's given, the last one fastest. The order a shuffle leaves isn't counted. */
function* every(id: string, kind: Kind, maker: string): Generator<Draft> {
  const make = GEOGRAPHY.skillOf(id)!.bank[kind]!.find(([n]) => n === maker)![1], at: number[] = [], of: number[] = []
  do {
    let i = 0
    const next = (n: number) => { of[i] = n; at[i] ??= 0; return at[i++] }
    yield make({ next: () => 0, int: (lo, hi) => lo + next(hi - lo + 1), pick: (xs) => xs[next(xs.length)], bool: () => next(2) === 1, shuffle: (xs) => [...xs], state: () => [] })
    at.length = of.length = i
    while (at.length && at[at.length - 1] + 1 >= of[at.length - 1]) at.pop()
    if (at.length) at[at.length - 1]++
  } while (at.length)
}

describe('a number to work out', () => {
  it('says how to round it, and what it’s in', () => {
    for (const p of some) if (p.num) { expect([...ROUND, WHOLE].some((r) => p.ask.endsWith(r)), `${p.skill}/${p.maker}: ${p.ask}`).toBe(true); expect(p.num.unit, `${p.skill}/${p.maker}`).toBeTruthy() }
  })
  it('is never below zero, or a mile long, and is zero only for districts won', () => {
    for (const p of some) if (p.num) { if (p.maker !== 'rows-win') expect(p.num.value, `${p.skill}/${p.maker} ${p.seed}`).toBeGreaterThan(0); expect(String(p.num.value).replace(/\D/g, '').length, `${p.skill}/${p.maker} ${p.num.value}`).toBeLessThanOrEqual(7) }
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
    for (const { of, rows } of [...GEOGRAPHY.skills.map((s) => ({ of: s.id, rows: s.example.scene.rows })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, rows: p.scene.rows }))]) if (rows) {
      const wide = rows[0].length, where = `${of}: ${rows[0].join()}`
      expect(wide, where).toBeLessThanOrEqual(4); for (const r of rows) expect(r, where).toHaveLength(wide)
      // 286 px across, about 7.5 px a letter, and 20 px of padding a column. A table of two with no heads gives the first 42%.
      if (wide > 2) expect(rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.map((r) => r[c])), 0), where).toBeLessThanOrEqual(286)
      else if (rows[0][0]) { expect(20 + 7.5 * longest(rows.map((r) => r[0])), where).toBeLessThanOrEqual(286 * 0.42); expect(20 + 7.5 * longest(rows.map((r) => r[1])), where).toBeLessThanOrEqual(286 * 0.58) }
      rows.forEach((r, i) => r.forEach((c, n) => { if (i || n) expect(c, where).not.toBe('') }))
    }
  })
  it('is a chart that can be drawn, with every word inside it and none on another', () => {
    const charts = some.flatMap((p) => (p.scene.chart?.kind === 'chart' ? [p.scene.chart] : []))
    expect(new Set(charts.map((c) => c.form))).toEqual(new Set(['bars', 'trend']))
    for (const c of charts) {
      const p = picture(c), boxes = p.marks.flatMap((m) => (m.t === 'text' ? [{ ...textBox(m), text: m.text }] : []))
      expect(p.w).toBeLessThanOrEqual(WIDTH); expect(JSON.stringify(p)).not.toMatch(/null,null|NaN/)
      for (const v of c.values) { expect(Number.isInteger(2 * v / c.step!)).toBe(true); expect(v).toBeGreaterThanOrEqual(0) }
      if (c.form === 'bars') expect(c.values.reduce((a, b) => a + b, 0)).toBe(100)
      for (const [i, b] of boxes.entries()) { expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= p.w && b.y1 <= p.h, `“${b.text}” is outside`).toBe(true); for (const a of boxes.slice(0, i)) expect(overlap(a, b), `“${a.text}” and “${b.text}” touch`).toBe(false) }
    }
  })
  it('is a town of 25 voters, five by five', () => {
    const towns = some.filter((p) => p.scene.code)
    expect(towns.length).toBeGreaterThan(50)
    for (const p of towns) { expect(p.skill).toBe('geo.districts'); expect(p.scene.code!.join('\n')).toMatch(/^([PQ] [PQ] [PQ] [PQ] [PQ]\n?){5}$/) }
  })
})

describe('its made questions', () => {
  it('can each have any of their answers, and none nearly always', () => {
    for (const [id, kind, maker, ways] of [['geo.scale', 'predict', 'which-map', 0], ['geo.density', 'predict', 'harder', 2], ['geo.pyramid', 'predict', 'shape', 3], ['geo.transition', 'choose', 'where', 4], ['geo.spread', 'predict', 'pattern', 2], ['geo.language', 'choose', 'odd-one', 5], ['geo.districts', 'predict', 'which-cut', 3], ['geo.farm', 'predict', 'which-crop', 0], ['geo.city-size', 'predict', 'which-kind', 2], ['geo.supply-chain', 'predict', 'plant', 0], ['geo.trade', 'predict', 'who-makes', 2], ['geo.climate', 'predict', 'which-half', 3]] as const) {
      const right = made(id, kind, maker).map((p) => p.options[rightPicks(p)[0]].text), by = new Map<string, number>()
      for (const t of right) by.set(t, (by.get(t) ?? 0) + 1)
      if (ways) expect(by.size, `${id}/${maker}`).toBe(ways); else expect(by.size, `${id}/${maker}`).toBeGreaterThan(1)
      expect(Math.max(...by.values()) / 300, `${id}/${maker}`).toBeLessThan(0.7)
    }
  })
  it('are fair for every draw there is, not only the ones a seed happens to make', () => {
    const cells = (d: Draft) => d.scene!.rows!.slice(1).map((r) => r.slice(1).map((c) => Number(c.replace(/,| million/g, '')))), right = (d: Draft) => d.options!.find((o) => o.right)!.text
    // The other country really does have more people for its size, as the note on it says.
    let n = 0
    for (const d of every('geo.density', 'predict', 'harder')) { const [t, o] = cells(d), size = [t[0] / t[1], o[0] / o[1]], farms = [t[0] / t[2], o[0] / o[2]]; n++; expect(size[0] > size[1], JSON.stringify(d.scene)).toBe(farms[0] < farms[1]); expect(right(d)).toBe(farms[0] > farms[1] ? 'Teval' : 'Orland') }
    expect(n).toBeGreaterThan(10_000)
    // Births that are said to hold steady fall by 2 at most, the ones said to drop by 15 or more, and no country shrinks.
    for (const d of every('geo.transition', 'choose', 'where')) { const [[b0, b1], [d0, d1]] = cells(d), fell = b0 - b1; expect(b1).toBeGreaterThanOrEqual(d1); if (/^Births are/.test(right(d))) expect(fell).toBeGreaterThanOrEqual(15); else { expect(fell).toBeGreaterThanOrEqual(0); expect(fell).toBeLessThanOrEqual(2) } if (/still high/.test(right(d))) expect(d0 - d1).toBeLessThan(4) }
    for (const d of every('geo.longitude', 'choose', 'call')) for (const t of [d.why, ...d.options!.map((o) => o.why ?? '')]) expect(t).not.toMatch(/\b1 hours\b/)
  }, 60_000)
  it('make a country as rich as countries are', () => {
    for (const p of made('geo.development', 'number', 'per-person')) { expect(p.num!.value).toBeGreaterThanOrEqual(1000); expect(p.num!.value).toBeLessThanOrEqual(90_000) }
  })
  it('say the year and the source’s count for a real place, or name a made-up one', () => {
    // A count that changes goes with its year, in the same question.
    const off = written(GEOGRAPHY).filter((p) => { const all = [...(p.scene.text ?? []), ...(p.scene.rows ?? []).flat(), p.ask].join(' '); return /\b(?:Egypt|Bangladesh|Netherlands|Costa Rica|U\.S\.) (?:had|has|have) about \d/.test(all) && !/\b(?:19|20)\d\d\b/.test(all) })
    expect(off.map((p) => p.maker)).toEqual([])
  })
})

describe('its words', () => {
  it('never lean on where a choice is', () => {
    // Choices are shuffled, and steps lie mixed: "the last one" points at nothing.
    const PLACE = /\b(third|fourth|fifth|last|top|bottom|next|previous) (?:one|choices?|options?|answers?|steps?|lines?|rows?)\b|\b(?:first|second) (?:choice|option|answer|step|line|row)s?\b|\b(?:for the rest|the (?:former|latter)|same here|as above)\b/i, off = new Set<string>()
    for (const p of some) if (p.options.length) for (const t of [p.why, p.then ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('have “1 district”, “an 80”, and one sign for dollars', () => {
    const off = new Set<string>()
    for (const { where, text } of spoken(GEOGRAPHY)) { const m = /(?<![\d.,:] ?|[×+−÷=–-] )\b1 (?!is\b|as\b|goes\b|gives\b)[a-z]+s\b/.exec(text) ?? /\ba (?:8|1[18](?!\d))/i.exec(text) ?? /\ban (?!8|1[18](?!\d))\d/i.exec(text) ?? /\$\$|\$about|about about/.exec(text); if (m) off.add(`${where}: ${text}`) }
    expect([...off]).toEqual([])
  })
  it('rank no faith, blame no people, and tell nobody what they should think', () => {
    const off = spoken(GEOGRAPHY).filter(({ text }) => /\bshould (?:think|believe|vote|feel)\b|\b(?:primitive|backward (?:people|countr)|third world|uncivilized|true faith|best religion|biggest religion)\b/i.test(text))
    expect(off).toEqual([])
  })
})

describe('its sources', () => {
  // Until the app knows of Geography, this stands in for scripts/lesson-sources.test.ts.
  const { read, facts } = sources as { read: string; facts: Record<string, { says: string; pages: string[] }> }
  it('hold every fact a question names, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of GEOGRAPHY.skills) {
      const used = new Set(Object.values(s.cites).flat())
      for (const f of s.facts) named.add(f)
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) { named.add(f); if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) } }
      // A lesson may stand on facts that no written question turns on, but not on many.
      expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, s.id).toBeLessThanOrEqual(2)
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
  })
  it('say what a page says in a line, with its whole address, and never lean on OpenStax or CK-12', () => {
    expect(read).toMatch(/^20\d\d-\d\d-\d\d$/)
    for (const [id, f] of Object.entries(facts)) {
      expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0)
      for (const url of f.pages) { expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/); expect(url).not.toMatch(/openstax|ck12|wikipedia/i) }
    }
  })
})
