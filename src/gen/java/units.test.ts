// Every lesson and thousands of its problems: the words are short enough, the
// key works, the bug doesn't, and no two problems are the same one.

import { describe, expect, it } from 'vitest'
import { CODE, hints, judge, wanted } from './judge.ts'
import { kindsOf, problem, shows, SKILLS, UNITS } from './index.ts'
import type { Skill } from './kit.ts'
import { filled, isLong, keyAnswer, programOf, textOf, whole, type Problem } from './program.ts'
import { read } from './read.ts'
import { run } from './run.ts'

const SEEDS = 24
/** Those on the page, and those written for it since. */
const made = new Map<string, Problem[]>()
const all = (s: Skill): Problem[] => { let ps = made.get(s.id); if (!ps) made.set(s.id, ps = kindsOf(s).flatMap((k) => Array.from({ length: SEEDS }, (_, i) => problem(s.id, k, i)))); return ps }
const wordsIn = (s: Skill): string[] => [s.title, s.idea, s.hint, ...s.example.notes]
/** The marks of a machine, a cheer, or a slip of the keyboard. */
const OFF = /—|(?<=\w)!(?=\s|$)|\bgreat (job|work)|\bawesome|\bwell done|\bdelve|\bsimply\b|\bjust remember\b| {2}|\p{Extended_Pictographic}/iu

describe('the units', () => {
  it('has 27 units and 125 skills, each under its own name', () => {
    expect(UNITS).toHaveLength(27)
    expect(SKILLS).toHaveLength(125)
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(125)
    expect(new Set(SKILLS.map((s) => s.title)).size).toBe(125)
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
  }, 60_000)
})

describe('nothing is used before it’s taught', () => {
  /** All the code a skill shows, its answers filled in. */
  const code = new Map(SKILLS.map((s) => [s.id.slice(8), [`${s.example.code}\n${s.example.beside ?? ''}`, ...all(s).map((p) => `${filled(p, keyAnswer(p)).join('\n')}\n${p.draft.beside ?? ''}\n${(p.draft.parts ?? []).map((x) => x.code).join('\n')}`)]]))
  const order = SKILLS.map((s) => s.id.slice(8))
  // Each thing, the lesson that brings it in, and any earlier one that explains it on the spot.
  const FIRST: [string, RegExp, string, string[]?][] = [
    ['if', /\bif \(/, 'if'], ['else', /\belse\b/, 'if'], ['while', /\bwhile \(/, 'while'], ['for', /\bfor \(/, 'for'], ['&&, || and !', /&&|\|\||!\w/, 'logic', ['equals']], ['== and !=', /[=!]=/, 'compare', ['remainder', 'equals']],
    ['a cast', /\((int|double)\) /, 'cast'], ['++ and +=', /\+\+|\+=/, 'shorthand'], ['equals', /\.equals\(/, 'equals'], ['new String', /new String\(/, 'equals'], ['a method', /\breturn\b|\bvoid\b/, 'method'], ['an array', /\[\d*\]/, 'array'], ['a list', /ArrayList/, 'list'], ['null', /\bnull\b/, 'null'],
    ['private', /\bprivate\b/, 'private'], ['static on a field', /\bstatic \w+ \w+ =/, 'static'], ['final', /\bfinal\b/, 'final'], ['an enum', /\benum\b/, 'enum'], ['switch', /\bswitch\b/, 'switch'], ['extends', /\bextends\b/, 'extends'], ['@Override', /@Override/, 'override'], ['a gamepad', /gamepad1/, 'sticks'], ['telemetry', /telemetry/, 'telemetry'], ['a timer', /ElapsedTime/, 'timer'], ['Range', /\bRange\b/, 'clamp'], ['? :', / \? .* : /, 'toggle'],
    ['a grid', /\]\[|\[\]\[\]/, 'grid'], ['a map', /\bHashMap\b/, 'map'], ['getOrDefault', /getOrDefault/, 'map-missing'], ['keySet', /keySet/, 'map-count'], ['a set', /\bHashSet\b/, 'set'], ['a sort', /\.sort\(/, 'sort'], ['try', /\btry\b/, 'try'], ['throw', /\bthrow\b/, 'throw'], ['finally', /\bfinally\b/, 'catch-which'],
    ['a lambda', /->/, 'lambda'], ['Runnable', /\bRunnable\b/, 'runnable'], ['a rule to sort by', /\bComparator\b|\.sort\([^)]*->/, 'sort-by'], ['BooleanSupplier', /BooleanSupplier/, 'wait-until'],
    ['a press that counts once', /Was(Pressed|Released)\(/, 'one-press'], ['a motor with a speed', /DcMotorEx|[sg]etVelocity/, 'velocity'], ['atSpeed()', /atSpeed\(/, 'at-speed'], ['a table in arrays', /\bSPEED\b/, 'pick-row'], ['a tag', /\bTag\b/, 'nothing-seen'], ['normalizeDegrees', /normalizeDegrees/, 'short-way'],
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
    let lifts = 0
    for (const u of UNITS.slice(10)) for (const s of u.skills) for (const c of [s.example, ...all(s).map((p) => ({ ...p.draft, code: filled(p, keyAnswer(p)).join('\n') }))]) {
      const seen = `${c.code}\n${c.beside ?? ''}`, whole = [...(c.inside ?? []), seen, c.run].join('\n')
      if (!/\b(lift|arm)\w*\.(setPower|setTarget)/.test(whole)) continue
      // The one lesson with a lift: it goes to a place inside its limits, and has a time limit.
      lifts++
      expect(s.id).toBe('cs.java.safe-lift')
      expect(whole).toMatch(/Range\.clip\(ticks, 0, /); expect(whole).toMatch(/RUN_TO_POSITION/); expect(whole).toMatch(/lift\.isBusy\(\) && timer\.seconds\(\) < \d/); expect(whole).toMatch(/lift\.setPower\(0\)/)
      for (const [, p] of whole.matchAll(/lift\.setPower\(([\d.]+)\)/g)) expect(Number(p)).toBeLessThanOrEqual(0.5)
    }
    expect(lifts).toBeGreaterThan(80)
  }, 60_000)
  it('a flywheel is off when each program ends, wherever stop comes, and the first lesson with one says how to stay safe', () => {
    const first = SKILLS.find((s) => s.id === 'cs.java.velocity')!
    for (const w of [/hurt/, /[Gg]oggles/, /hair/, /never pointed at anyone/, /off at stop/]) expect(first.idea).toMatch(w)
    let wheels = 0
    for (const u of UNITS.slice(24)) for (const s of u.skills) {
      const outs = [...shows(s.example).map((x) => x.lines), ...all(s).flatMap((p) => wanted(p).map((r) => r.out.split('\n')))]
      for (const lines of outs) {
        const wheel = lines.filter((l) => /\bflywheel (at )?[\d.]/.test(l))
        if (!wheel.length) continue
        wheels++
        expect(wheel.at(-1), `${s.id}: ${lines.join(' | ')}`).toMatch(/\bflywheel 0\.0/)
        // Nor is it ever told to turn faster than a low battery can manage, or by a share of the battery.
        for (const l of wheel) { expect(l, s.id).not.toMatch(/flywheel (?!0\.0)[\d.]/); expect(Number(/flywheel at ([\d.]+)/.exec(l)?.[1] ?? 0), s.id).toBeLessThanOrEqual(1700) }
      }
    }
    expect(wheels).toBeGreaterThan(500)
  }, 60_000)
  it('says what the first printing line does, where it first shows', () => {
    expect(wordsIn(SKILLS[0]).join(' ')).toMatch(/println/)
  })
})

for (const u of UNITS) {
  describe(u.title, () => {
    for (const s of u.skills) {
      it(`${s.id}: a short idea, and an example with a note for each line, that runs`, () => {
        // Sixty words is as much as one look takes in. The first eleven units came before that was settled.
        expect(s.idea.split(/\s+/).filter((w) => w !== '-').length).toBeLessThanOrEqual(UNITS.indexOf(u) < 11 ? 80 : 60)
        expect(s.hint.split(/\s+/).length).toBeLessThanOrEqual(30)
        expect(s.example.notes).toHaveLength(s.example.code.split('\n').length)
        expect(s.example.notes.filter(Boolean).length).toBeGreaterThan(0)
        expect(shows(s.example).some((r) => r.lines.length > 0)).toBe(true)
        // Nor is one cut off halfway, for taking too long: what's shown under it is all of it.
        for (const [x, robot] of [[whole(s.example, s.example.code), s.example.robot], ...all(s).filter((p) => p.kind !== 'says').map((p) => [programOf(p, keyAnswer(p)), p.draft.robot] as const)] as const) {
          const t = read(x.src, robot)
          for (let i = 0; i < x.cases; i++) { const r = run(t, 'Main', `case${i}`); expect([r.endless, r.big]).toEqual([undefined, undefined]) }
        }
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
          if (isLong(p)) {
            // Several lines: the way through, one run, and then the lines one by one, all but the last that says something.
            const lines = p.key[0].split('\n').filter((l) => l.trim() !== '}')
            expect(p.key, where).toHaveLength(1); expect(lines.length, where).toBeGreaterThanOrEqual(2); expect(p.key[0].split('\n').length, where).toBeLessThanOrEqual(10)
            expect(p.draft.plan?.length ?? 0, where).toBeGreaterThanOrEqual(2)
            for (const x of p.draft.plan!) { expect(x, where).not.toMatch(OFF); expect(x, where).not.toContain('`') }
            expect(hs.filter((h) => h[0].startsWith(CODE)), where).toHaveLength(lines.length - 1)
            expect(hs.slice(-lines.length + 1).join('\n'), where).not.toContain(p.key[0])
            // The last line may be one that's there twice, as a return of 0 can be.
            expect(hs.at(-1)!.join('\n').trim(), where).not.toBe(lines.at(-1)!.trim())
          } else { expect(hs.length, where).toBeGreaterThanOrEqual(2); expect(hs.length, where).toBeLessThanOrEqual(3) }
          if (p.kind === 'write') for (const h of [hs[0], hs.at(-1)!]) expect(h.join('\n'), where).not.toContain(p.key[0])
          if (p.kind === 'fix') expect(hs.at(-1)!.join('\n'), where).not.toContain(p.bug!.right.trim())
          for (const row of p.lines) expect(textOf(row).length, where).toBeLessThanOrEqual(90)
        }
      }, 60_000)
    }
  })
}
