import { describe, expect, it } from 'vitest'
import sources from '../../../data/lessons/thinking.json'
import { checkBank } from '../plain/check/checks.ts'
import { bankOf, kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_TWO } from './check-two.ts'
import { CHECK_THINKING } from './check.ts'
import { PART_ONE, THINKING } from './index.ts'
import { PART_TWO } from './two.ts'

// Each part is as big as a subject, and is held to what a subject is.
const ONE = bankOf(PART_ONE), TWO = bankOf(PART_TWO), BOTH = THINKING
describe('part one', () => checkBank(ONE, 'logic.', CHECK_THINKING, { choose: 33 }))
describe('part two', () => checkBank(TWO, 'logic.', CHECK_TWO, { choose: 33 }))

describe('the two parts together', () => {
  it('have no name twice, and no question', () => {
    for (const all of [BOTH.skills.map((s) => s.id), BOTH.skills.map((s) => s.title), BOTH.units.map((u) => u.title)]) expect(new Set(all).size).toBe(all.length)
    const asked = BOTH.skills.flatMap((s) => kindsOf(s).flatMap((k) => s.bank[k]!.flatMap(([name], i) => (name in s.cites ? [BOTH.problem(s.id, k, i)] : [])))).map((p) => JSON.stringify([p.scene.text, p.scene.rows, p.ask]).toLowerCase())
    // "Put these in order." with nothing before it is the same words for other steps.
    const twice = asked.filter((x, i) => asked.indexOf(x) !== i && !/^\[null,null,"(\?? ?put these in order|which |put )/.test(x))
    expect(twice).toEqual([])
  })
  it('keep an idea of part two to 60 words', () => { for (const s of TWO.skills) expect(s.idea.split(/\s+/).filter((w) => w !== '-').length, s.id).toBeLessThanOrEqual(60) })
  it('are 46 lessons in twelve units, part one where it was', () => {
    expect([BOTH.units.length, BOTH.skills.length]).toEqual([12, 46]); expect(BOTH.skills.slice(0, 23).map((s) => s.id)).toEqual(ONE.skills.map((s) => s.id))
  })
  it('have a source for every fact they name, and none that nothing names', () => {
    const { facts } = sources as unknown as { facts: Record<string, { says: string; pages: string[] }> }, named = new Set<string>()
    for (const s of BOTH.skills) { for (const f of s.facts) named.add(f); for (const [q, cites] of Object.entries(s.cites)) for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}`).toContain(f) }
    named.delete('own'); expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
})

/** A few dozen of every question. */
const some: Problem[] = BOTH.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => BOTH.problem(s.id, k, i))))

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

describe('the right choice', () => {
  // With three or four to choose from, it's the longest about one time in four by chance. Made ones count as one question each, as often as it happens.
  const sizes = (parts: typeof PART_ONE) => {
    const bank = bankOf(parts)
    return bank.skills.flatMap((s) => (['choose', 'predict', 'wrong'] as const).flatMap((k) => (s.bank[k] ?? []).map(([name], i, all) => {
      const gaps = Array.from({ length: name in s.cites ? 1 : 60 }, (_, n) => { const p = bank.problem(s.id, k, i + n * all.length), of = (right: boolean) => p.options.filter((o) => o.right === right).map((o) => o.text.length); return of(true)[0] - Math.max(...of(false)) })
      return { where: `${s.id}/${name}`, written: name in s.cites, longest: gaps.filter((g) => g > 0).length / gaps.length, gap: Math.max(...gaps) }
    })))
  }
  it.each([['one', PART_ONE], ['two', PART_TWO]] as const)('is the longest a third of the time at most in part %s, and never by more than a word', (_, parts) => {
    const all = sizes(parts); expect(all.length).toBeGreaterThan(100)
    expect(all.reduce((n, x) => n + x.longest, 0) / all.length).toBeLessThanOrEqual(1 / 3)
    expect(all.filter((x) => x.written && x.gap > 8).map((x) => `${x.where}: ${x.gap} longer`)).toEqual([])
  })
})

describe('its English', () => {
  /** Words a reader here wouldn't use, that the shared check doesn't look for. "A short film" is fine. */
  const ABROAD = /\b(?:timetables?|parcels?|cupboards?|keen|cross with|someone’s cross|shall (?:we|I)|the heating|a film (?:you|for)|the film’s|fortnight|queues?|car park|half (?:six|seven|eight)|(?:one|a few) less (?!than)[a-z]+)\b/i
  it('is American', () => { expect([...new Set(some.flatMap((p) => [p.ask, p.why, p.then ?? '', p.look ?? '', ...(p.scene.text ?? []), ...(p.scene.rows ?? []).flat(), ...p.options.flatMap((o) => [o.text, o.why ?? '']), ...p.words]).concat(BOTH.skills.flatMap((s) => [s.idea, s.hint, ...s.example.notes])).flatMap((t) => (ABROAD.test(t) ? [t] : [])))]).toEqual([]) })
})

describe('a headline that picked its year', () => {
  const all = Array.from({ length: 300 }, (_, i) => THINKING.problem('logic.cherry', 'word', i))
  it('can have picked any of three', () => { expect(new Set(all.map((p) => p.words[0]))).toEqual(new Set(['2020', '2021', '2022'])) })
  it('fits one year alone, and that’s the lowest', () => {
    for (const p of all) {
      const [years, line] = p.scene.rows!, v = line.slice(1).map((x) => Number(x.replace(/,/g, ''))), up = Number(/(\d+)%/.exec(p.ask)![1])
      expect(v.slice(0, 4).flatMap((x, i) => (Math.round((v[4] - x) / x * 100) === up ? [years[i + 1]] : [])), p.ask).toEqual([p.words[0]])
      expect(years[v.indexOf(Math.min(...v)) + 1]).toBe(p.words[0]); expect(p.slips.length).toBe(3)
    }
  })
})
