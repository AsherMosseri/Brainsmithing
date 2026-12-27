// The bank of small programs, held to what docs/programs.md says of it.

import { describe, expect, it } from 'vitest'
import { check, start } from '../java/whole.ts'
import { GROUPS, PROGRAMS, programOf } from './bank.ts'
import { CLOCK, faults, slipped, snippet } from './check.ts'
import { logName, partsAt, programAt, stepCode, type Program } from './kit.ts'

/** Everything said to a learner, without its code. */
const said = (p: Program): string[] => [p.title, p.does, ...p.yours, ...p.steps.flatMap((s) => [s.title, s.add, s.like[0], s.idea, ...s.trace, s.other[0]])].map((x) => x.replace(/`[^`]*`/g, 'x'))
const code = (p: Program): string[] => [programAt(p, p.steps.length), ...p.steps.flatMap((s) => [s.like[1], s.other[1]])]

describe('the programs', () => {
  it('are 24, six of them on robots, each with a name of its own in the log', () => {
    expect(PROGRAMS).toHaveLength(24); expect(GROUPS.at(-1)!.title).toBe('Robots'); expect(GROUPS.at(-1)!.of).toHaveLength(6)
    for (const of of [PROGRAMS.map((p) => p.id), PROGRAMS.map((p) => p.name), PROGRAMS.map((p) => p.title), PROGRAMS.map(logName)]) expect(new Set(of).size).toBe(24)
    for (const p of PROGRAMS) { expect(p.id).toMatch(/^[a-z]+$/); expect(p.name).toMatch(/^[A-Z][A-Za-z]+$/); expect(programOf(p.id)).toBe(p) }
    expect(programOf('constructor')).toBeUndefined()
  })
  // Each step's own answer passes its checks and the steps' before it, what was there before fails them, and so does every
  // likely mistake. Every example is Java by itself, no answer stands in a hint, and lengths are what they may be.
  it.each(PROGRAMS.map((p) => [p.id, p] as const))('%s: every step holds together', (_, p) => { expect(faults(p)).toEqual([]) })
  it('can be written on a phone: up to 90 lines, none over 110 signs, and none of the examples over 82', () => {
    for (const p of PROGRAMS) {
      const all = programAt(p, p.steps.length).trimEnd().split('\n')
      expect(all.length, p.id).toBeLessThanOrEqual(90)
      for (const l of all) expect(l.length, `${p.id}: ${l}`).toBeLessThanOrEqual(110)
      for (const s of p.steps) for (const l of [...s.like[1].split('\n'), ...s.other[1].split('\n')]) expect(l.length, `${p.id}: ${l}`).toBeLessThanOrEqual(82)
      for (const l of p.prints.split('\n')) expect(l.length, `${p.id}: ${l}`).toBeLessThanOrEqual(48)
    }
  })
  it('say it in short, plain words: nothing that cheers, scolds or shrugs, and every sentence 32 words at most', () => {
    for (const p of PROGRAMS) for (const s of said(p)) {
      expect(s, p.id).not.toMatch(/great job|well done|awesome|\bobviously\b|\bsimply\b|\beasy\b|of course|\bwrong\b|\bshould\b|—/i)
      expect(s.replace(/!(?==)|"[^"]*"/g, ''), p.id).not.toMatch(/[a-z]!/)
      for (const x of s.split(/(?<=[.?:])\s+/)) expect(x.split(/\s+/).length, `${p.id}: ${x}`).toBeLessThanOrEqual(32)
      expect(s.split('`').length % 2, s).toBe(1)
    }
  })
  it('use no robot code of anyone’s: no SDK, no season, no team', () => {
    const all = PROGRAMS.flatMap((p) => [...said(p), ...code(p)]).join('\n')
    expect(all).not.toMatch(/OpMode|hardwareMap|DcMotor|telemetry|gamepad|\bFTC\b|\bFIRST\b|TeleOp|Autonomous|AprilTag|Limelight|\b\d{4,5} \w+ (team|bots)\b/)
  })
  it('import what they use, and nothing they don’t', () => {
    for (const p of PROGRAMS) for (const i of p.imports ?? []) expect(partsAtText(p), `${p.id}: ${i}`).toMatch(new RegExp(`\\b${i.split('.').at(-1)}\\b`))
  })
  const partsAtText = (p: Program) => Object.values(partsAt(p, p.steps.length)).join('\n')
  it('ask for nothing at run time, and take a moment', () => {
    for (const p of PROGRAMS) {
      expect(code(p).join('\n'), p.id).not.toMatch(/Scanner|System\.in|Math\.random|nanoTime|currentTimeMillis/)
      const t = performance.now(); start(programAt(p, p.steps.length), CLOCK); expect(performance.now() - t, p.id).toBeLessThan(1000)
    }
  })
})
describe('a program, put together', () => {
  const p = programOf('todo')!
  it('starts as a class with a main, and grows by its parts: fields, methods, main, then other classes', () => {
    expect(programAt(programOf('stars')!, 0)).toBe('public class StarChart {\n  public static void main(String[] args) {\n    String[] days = {"Mon", "Tue", "Wed", "Thu", "Fri"};\n    int[] steps = {4200, 8100, 6050, 10000, 3900};\n  }\n}\n')
    const all = programAt(p, 4), at = ['import java.util.ArrayList;', 'public class ToDo {', 'static void sort', 'static boolean finish', 'public static void main', 'class Task {'].map((x) => all.indexOf(x))
    expect(at.every((x, i) => x >= 0 && (i === 0 || x > at[i - 1])), at.join()).toBe(true)
    expect(all).not.toMatch(/\t| +\n|\n\n\n/)
  })
  it('a step’s own part is what it added or changed, by a name to find it by', () => {
    expect(stepCode(p.steps[2]).map((x) => x.name)).toEqual(['The class Task', 'finish'])
    expect(stepCode(p.steps[3]).map((x) => x.name)).toEqual(['Inside main'])
  })
})
it('the tests would notice: a step that asks nothing new, a mistake that passes, an answer in a hint', () => {
  const tip = programOf('tip')!, [one, ...rest] = tip.steps, with1 = (x: Partial<typeof one>): Program => ({ ...tip, steps: [{ ...one, ...x }, ...rest] })
  expect(faults(with1({ checks: [{ call: '1 + 1', gives: '2' }] })).join()).toMatch(/passes already.*a mistake that passes/s)
  expect(faults(with1({ checks: [{ call: 'tip(50.0, 20)', gives: '11.0' }] })).join()).toMatch(/its own answer fails/)
  expect(faults(with1({ idea: 'Write return bill * percent / 100; and you’re there.' })).join()).toMatch(/given away: return bill/)
  expect(faults(with1({ like: ['Half.', 'int x = "a";'] })).join()).toMatch(/isn’t Java/)
  expect(faults({ ...tip, prints: 'nothing' }).join()).toMatch(/prints something else/)
  expect(slipped(tip, 0, ['not in there', 'x'])).toBeNull(); expect(snippet('int x = 1;')).toBeNull()
  expect(check(programAt(tip, 1), one.checks, CLOCK).checks.every((c) => c.ok)).toBe(true)
})
