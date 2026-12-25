// Every lesson and thousands of its problems: the words are short enough, the
// key works, the bug doesn't, and no two problems are the same one.

import { describe, expect, it } from 'vitest'
import { hints, judge, wanted } from './judge.ts'
import { kindsOf, problem, shows, SKILLS, UNITS } from './index.ts'
import type { Skill } from './kit.ts'
import { keyAnswer, textOf, type Problem } from './program.ts'

const SEEDS = 24
const all = (s: Skill): Problem[] => kindsOf(s).flatMap((k) => Array.from({ length: SEEDS }, (_, i) => problem(s.id, k, i)))
const wordsIn = (s: Skill): string[] => [s.title, s.idea, s.hint, ...s.example.notes]
/** The marks of a machine, a cheer, or a slip of the keyboard. */
const OFF = /—|(?<=\w)!(?=\s|$)|\bgreat (job|work)|\bawesome|\bwell done|\bdelve|\bsimply\b|\bjust remember\b| {2}|\p{Extended_Pictographic}/iu

describe('the units', () => {
  it('has 11 units and 50 skills, each under its own name', () => {
    expect(UNITS).toHaveLength(11)
    expect(SKILLS).toHaveLength(50)
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(50)
    expect(new Set(SKILLS.map((s) => s.title)).size).toBe(50)
    for (const s of SKILLS) expect(s.id).toMatch(/^cs\.java\.[a-z-]+$/)
  })
})

for (const u of UNITS) {
  describe(u.title, () => {
    for (const s of u.skills) {
      it(`${s.id}: a short idea, and an example with a note for each line, that runs`, () => {
        expect(s.idea.split(/\s+/).length).toBeLessThanOrEqual(80)
        expect(s.hint.split(/\s+/).length).toBeLessThanOrEqual(30)
        expect(s.example.notes).toHaveLength(s.example.code.split('\n').length)
        expect(s.example.notes.filter(Boolean).length).toBeGreaterThan(0)
        expect(shows(s.example).some((r) => r.lines.length > 0)).toBe(true)
        for (const t of wordsIn(s)) expect(t).not.toMatch(OFF)
      })
      it(`${s.id}: 12 problems or more over three formats or more, whose keys work and whose bugs don't`, () => {
        const ps = all(s), kinds = kindsOf(s)
        expect(kinds.length).toBeGreaterThanOrEqual(3)
        // Something to write from nothing in every one, which the lesson and "I know this" count on.
        expect(kinds).toContain('write'); expect(kinds).toContain('fix')
        expect(new Set(ps.map((p) => JSON.stringify([p.draft.ask, p.lines, p.kind]))).size).toBeGreaterThanOrEqual(12)
        for (const p of ps) {
          const where = `${s.id} ${p.kind} ${p.seed}`
          expect(p.draft.ask, where).not.toMatch(OFF)
          for (const r of wanted(p)) { expect(r.endless, where).toBeUndefined(); expect(r.out !== '' || r.err !== undefined, where).toBe(true) }
          if (p.kind === 'says') {
            const w = wanted(p)[0]
            expect(judge(p, { typed: [w.err ? w.err.name : w.out.trim()] }).v, where).toBe('right')
            expect(judge(p, { typed: ['zzz'] }).v, where).toBe('miss')
            // One line to type.
            expect(w.out.trim(), where).not.toContain('\n')
          } else expect(judge(p, keyAnswer(p)), where).toMatchObject({ v: 'right' })
          if (p.kind === 'fix') { expect(p.bug, where).not.toBeNull(); expect(['miss', 'slip'], where).toContain(judge(p, { typed: [] }).v) }
          if (p.kind === 'order') {
            expect(p.key.length, where).toBeGreaterThan(0)
            expect(judge(p, { typed: p.key, order: p.start }).v, where).not.toBe('right')
          }
          if (p.kind === 'blank' || p.kind === 'write') expect(p.key.length, where).toBeGreaterThan(0)
          // Three hints at most, and none is the answer itself.
          const hs = hints(p, s.hint)
          expect(hs.length, where).toBeGreaterThanOrEqual(2); expect(hs.length, where).toBeLessThanOrEqual(3)
          if (p.kind === 'write') for (const h of [hs[0], hs.at(-1)!]) expect(h.join('\n'), where).not.toContain(p.key[0])
          if (p.kind === 'fix') expect(hs.at(-1)!.join('\n'), where).not.toContain(p.bug!.right.trim())
          for (const row of p.lines) expect(textOf(row).length, where).toBeLessThanOrEqual(90)
        }
      }, 60_000)
    }
  })
}
