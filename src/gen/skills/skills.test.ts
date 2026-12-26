import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/skills.json'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_SKILLS } from './check.ts'
import { SKILLS } from './index.ts'

checkBank(SKILLS, 'life.do.', CHECK_SKILLS, { choose: 60 })

/** A few dozen of every question. */
const some: Problem[] = SKILLS.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => SKILLS.problem(s.id, k, i))))
const FACTS = sources.facts as Record<string, { says: string; pages: string[] }>
const AID = SKILLS.units.filter((u) => u.title.startsWith('First aid')).flatMap((u) => u.skills)

describe('what it rests on', () => {
  it('has a source for every fact named, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of SKILLS.skills) { for (const f of s.facts) named.add(f); for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}`).toContain(f) } }
    named.delete('own'); expect(Object.keys(FACTS).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(FACTS)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
  // DailyMed (a drug's own label) and MedlinePlus are the National Library of
  // Medicine's. Each backs one detail, beside a page of the first list, never alone.
  it('rests first aid on the Heart Association, the Red Cross, 911 and Poison Control, with two details from the National Library of Medicine', () => {
    const FIRST = /^https:\/\/([a-z0-9-]+\.)*(heart\.org|stroke\.org|redcross\.org|911\.gov|poison\.org|hrsa\.gov)\//, BESIDE = /^https:\/\/(dailymed\.nlm\.nih\.gov|medlineplus\.gov)\//, beside = new Set<string>()
    expect(AID).toHaveLength(7)
    for (const s of AID) for (const f of s.facts) if (f !== 'own') {
      expect(FACTS[f].pages.some((url) => FIRST.test(url)), `${s.id} ${f}`).toBe(true)
      for (const url of FACTS[f].pages) if (!FIRST.test(url)) { expect(url, `${s.id} ${f}`).toMatch(BESIDE); beside.add(f) }
    }
    expect([...beside].sort()).toEqual(['choke-chest', 'pen-hold'])
  })
  it('names a source for every first aid question but the ones about sense alone', () => {
    for (const s of AID) for (const [q, cites] of Object.entries(s.cites)) expect(cites.some((c) => c !== 'own'), `${s.id}/${q}`).toBe(true)
  })
})

describe('the numbers that matter most', () => {
  const said = (ids: readonly string[]): string => spoken(SKILLS).filter((x) => ids.some((id) => x.where.startsWith(id))).map((x) => x.text).join('\n')
  it('are the same wherever they’re said', () => {
    const cpr = said(['life.do.cpr']), choke = said(['life.do.choking']), all = said(AID.map((s) => s.id))
    expect(cpr).toMatch(/100 to 120/); expect(cpr).toMatch(/at least 2 inches/i); expect(cpr).toMatch(/about 2 for a child, 1½ for a baby/); expect(cpr).not.toMatch(/\b(?:80|90|130|140) to\b/)
    expect(choke).toMatch(/5 firm blows between the shoulder blades, then 5 thrusts/)
    expect([...all.matchAll(/1-800-\d{3}-\d{4}/g)].map((m) => m[0]).every((x) => x === '1-800-222-1222')).toBe(true)
    const food = said(['life.do.food-safe'])
    expect([...new Set([...food.matchAll(/\b(1[0-9]{2})°F/g)].map((m) => m[1]))].sort()).toEqual(['140', '145', '160', '165'])
  })
  it('has no word on what anyone eats, weighs or needs to eat', () => {
    expect(spoken(SKILLS).filter(({ text }) => /\b(calories?|diet|dieting|weigh(?:s|ed)?|body weight|weight loss|protein intake|carbs|healthy eating|21 days|streaks?)\b/i.test(text)).map((x) => `${x.where}: ${x.text}`)).toEqual([])
  })
})

describe('its notes', () => {
  // Choices are shuffled, and only two notes are ever shown.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:choices?|options?|answers?|replies|reply|lines? here)\b|\bthe (?:former|latter)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  it('never lean on a place, or on another note', () => {
    const off = new Set<string>()
    for (const p of some) { if (p.kind !== 'order') for (const t of [p.why, p.then ?? '', p.look ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`); for (const o of p.options) if (o.why && LEANS.test(o.why)) off.add(`${p.skill}/${p.maker}: ${o.why}`) }
    expect([...off]).toEqual([])
  })
  it('never call the right answer a slip, or ask for less than nothing', () => {
    for (const p of some) { for (const [x] of p.slips) expect(x, `${p.skill}/${p.maker} ${p.seed}`).not.toBe(p.num ? p.num.value : p.words[0]); if (p.num) expect(p.num.value, `${p.skill}/${p.maker} ${p.seed}`).toBeGreaterThan(0) }
  })
  it('never preach', () => {
    expect(spoken(SKILLS).filter(({ text }) => /\b(should|shouldn’t|ought to|inappropriate|remember to|make sure|be sure to|don’t forget)\b/i.test(text)).map((x) => `${x.where}: ${x.text}`)).toEqual([])
  })
  it('say “1 hour”, not “1 hours”', () => {
    const off = spoken(SKILLS).filter(({ text }) => /(?<![\d.,:$+−-])1 (?!less|minus|plus|adds|is|or|in|and)[a-z]{2,}s\b/.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect([...new Set(off)]).toEqual([])
  })
})

describe('its tables', () => {
  it('fit a phone: three columns at most, and short cells', () => {
    const rows = [...SKILLS.skills.map((s) => ({ at: s.id, rows: s.example.scene.rows ?? [] })), ...some.map((p) => ({ at: `${p.skill}/${p.maker}`, rows: p.scene.rows ?? [] }))]
    for (const { at, rows: r } of rows) for (const cells of r) { expect(cells.length, at).toBeLessThanOrEqual(3); for (const c of cells) expect(c.length, `${at}: ${c}`).toBeLessThanOrEqual(60) }
  })
  it('that ask which row is off offer the rows as they stand', () => {
    for (const p of written(SKILLS)) if (p.kind === 'wrong' && p.scene.rows) for (const o of p.options) expect(p.scene.rows.flat().some((c) => c === o.text), `${p.skill}/${p.maker}: ${o.text}`).toBe(true)
  })
})
