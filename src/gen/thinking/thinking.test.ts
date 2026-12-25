import { describe, expect, it } from 'vitest'
import { checkBank } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_THINKING } from './check.ts'
import { THINKING } from './index.ts'

checkBank(THINKING, 'logic.', CHECK_THINKING, { choose: 33 })

/** A few dozen of every question. */
const some: Problem[] = THINKING.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => THINKING.problem(s.id, k, i))))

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
