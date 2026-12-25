// Every lesson and thousands of its problems: the words are short enough, the
// key works, the bug doesn't, and no two problems are the same one.

import { describe, expect, it } from 'vitest'
import { hints, judge, wanted } from './judge.ts'
import { kindsOf, problem, shows, SKILLS, UNITS } from './index.ts'
import type { Skill } from './kit.ts'
import { filled, keyAnswer, textOf, type Problem } from './program.ts'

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

describe('code words in a sentence', () => {
  it('are between backticks where it’s shown, and plain where it’s judged, logged and counted', () => {
    let marked = 0
    for (const s of SKILLS) {
      expect(s.idea.split('`').length % 2, s.id).toBe(1)
      for (const p of all(s)) { expect(p.asks.split('`').length % 2, s.id).toBe(1); expect(p.asks.replaceAll('`', ''), s.id).toBe(p.draft.ask); if (p.asks !== p.draft.ask) marked++ }
    }
    expect(marked).toBeGreaterThan(3000)
    expect(problem('cs.java.variable', 'write', 0).asks).toMatch(/^Write one line that makes an `int` named `\w+`, for /)
  })
})

describe('nothing is used before it’s taught', () => {
  /** All the code a skill shows, its answers filled in. */
  const code = new Map(SKILLS.map((s) => [s.id.slice(8), [`${s.example.code}\n${s.example.beside ?? ''}`, ...all(s).map((p) => `${filled(p, keyAnswer(p)).join('\n')}\n${p.draft.beside ?? ''}`)]]))
  const order = SKILLS.map((s) => s.id.slice(8))
  // Each thing, the lesson that brings it in, and any earlier one that explains it on the spot.
  const FIRST: [string, RegExp, string, string[]?][] = [
    ['if', /\bif \(/, 'if'], ['else', /\belse\b/, 'if'], ['while', /\bwhile \(/, 'while'], ['for', /\bfor \(/, 'for'], ['&&, || and !', /&&|\|\||!\w/, 'logic', ['equals']], ['== and !=', /[=!]=/, 'compare', ['remainder', 'equals']],
    ['a cast', /\((int|double)\) /, 'cast'], ['++ and +=', /\+\+|\+=/, 'shorthand'], ['equals', /\.equals\(/, 'equals'], ['new String', /new String\(/, 'equals'], ['a method', /\breturn\b|\bvoid\b/, 'method'], ['an array', /\[\d*\]/, 'array'], ['a list', /ArrayList/, 'list'], ['null', /\bnull\b/, 'null'],
    ['private', /\bprivate\b/, 'private'], ['static on a field', /\bstatic \w+ \w+ =/, 'static'], ['final', /\bfinal\b/, 'final'], ['an enum', /\benum\b/, 'enum'], ['switch', /\bswitch\b/, 'switch'], ['extends', /\bextends\b/, 'extends'], ['@Override', /@Override/, 'override'], ['a gamepad', /gamepad1/, 'sticks'], ['telemetry', /telemetry/, 'telemetry'], ['a timer', /ElapsedTime/, 'timer'], ['Range', /\bRange\b/, 'clamp'], ['? :', / \? .* : /, 'toggle'],
  ]
  for (const [what, like, by, also = []] of FIRST) it(`${what}: not before “${by}”`, () => {
    expect(order).toContain(by)
    expect(order.slice(0, order.indexOf(by)).filter((id) => !also.includes(id) && code.get(id)!.some((c) => like.test(c)))).toEqual([])
    expect(code.get(by)!.some((c) => like.test(c))).toBe(true)
  })
  it('every if, else and loop has its braces, as the lessons teach them', () => {
    for (const [id, all] of code) for (const c of all) for (const l of c.split('\n')) if (/^\s*(\} )?(if|else|for|while)\b/.test(l)) expect(l, id).toMatch(/\{|^\s*\} while/)
  })
  it('no robot lift or arm is run with nothing to stop it: the motors turn wheels, an intake or a roller', () => {
    for (const s of UNITS.at(-1)!.skills) for (const c of code.get(s.id.slice(8))!) expect(c, s.id).not.toMatch(/\b(lift|arm)\w*\.setPower/)
  })
  it('says what the first printing line does, where it first shows', () => {
    expect(wordsIn(SKILLS[0]).join(' ')).toMatch(/println/)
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
