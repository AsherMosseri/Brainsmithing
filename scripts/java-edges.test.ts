// No problem on the Java page takes a sign turned the wrong way: every key is
// tried with each of its signs turned, and either it's said to be wrong, or it
// comes to the same as the key on every input there could be.

import { describe, expect, it } from 'vitest'
import { kindsOf, problem, SKILLS } from '../src/gen/java/index.ts'
import { judge } from '../src/gen/java/judge.ts'
import { keyAnswer } from '../src/gen/java/program.ts'
import { read } from '../src/gen/java/read.ts'
import { run } from '../src/gen/java/run.ts'
import { flips, wider, type Flip } from './java-check/flips.ts'

/** Whether two answers do the same on many more inputs, where the key itself comes to an end. */
function same({ p, a }: Flip): boolean {
  const x = wider(p, keyAnswer(p)), y = wider(p, a)
  if (!x || !y) return false
  const s = read(x.src, p.draft.robot), t = read(y.src, p.draft.robot)
  for (let i = 0; i < x.cases; i++) {
    const want = run(s, 'Main', `case${i}`)
    if (want.endless !== undefined || want.big !== undefined || want.err) continue
    const got = run(t, 'Main', `case${i}`)
    if (got.out !== want.out || got.err || got.endless !== undefined) return false
  }
  return true
}

describe('a sign turned the wrong way', () => {
  it('is never right, unless it comes to the same', () => {
    const all = flips(24), taken = all.filter((f) => judge(f.p, f.a).v === 'right')
    expect(all.length).toBeGreaterThan(1200)
    // A clock is never read at the very moment, so < and <= are one question to it, and to what’s left on one (timeLeft).
    // Nor are there fewer people, or shots, than none: <= 0 is as good a guard as == 0. And half a turn is as far one way as the other.
    const wrong = taken.filter((f) => !/\.(milli)?seconds\(\)|\btimeLeft\(\) [<>]|\((people|shots) <= 0\)|if \(error (>=|<=) -?180\)/.test(f.text) && !same(f))
    expect(wrong.map((f) => `${f.name}: ${f.text}`)).toEqual([])
    // And the ones let through are few, and known: a loop halving down to 1, a counter that reaches its number one at a time, a power set to what it is, a clock or a count of ticks read once a loop, a tie in a sort or a best-so-far, a case that two steps both cover, a distance right on a row of a table, where both sides of it give the same speed.
    expect([...new Set(taken.map((f) => `${f.name.replace(/ \d+$/, '')}`))].sort()).toEqual(['cs.java.array-loop write', 'cs.java.at-speed fix', 'cs.java.at-speed write', 'cs.java.auto-states fix', 'cs.java.auto-states write', 'cs.java.between-rows write', 'cs.java.break write', 'cs.java.check-input write', 'cs.java.distance fix', 'cs.java.distance write', 'cs.java.encoder fix', 'cs.java.encoder write', 'cs.java.grid-lines write', 'cs.java.grid-loop write', 'cs.java.grid-neighbors blank', 'cs.java.grid-neighbors fix', 'cs.java.grid-neighbors write', 'cs.java.halves fix', 'cs.java.halves write', 'cs.java.heading fix', 'cs.java.heading write', 'cs.java.if write', 'cs.java.lambda write', 'cs.java.launch-steps blank', 'cs.java.launch-steps fix', 'cs.java.launch-steps write', 'cs.java.launch-stops blank', 'cs.java.launch-stops fix', 'cs.java.launch-stops write', 'cs.java.logic fix', 'cs.java.nested-cost write', 'cs.java.nothing-seen write', 'cs.java.proportional write', 'cs.java.quiet-wrong write', 'cs.java.recursion blank', 'cs.java.recursion fix', 'cs.java.recursion write', 'cs.java.recursion-or-loop write', 'cs.java.recursion-trace write', 'cs.java.run-to-position fix', 'cs.java.run-to-position write', 'cs.java.safe-lift blank', 'cs.java.safe-lift fix', 'cs.java.safe-lift write', 'cs.java.scale-powers blank', 'cs.java.scale-powers fix', 'cs.java.scale-powers write', 'cs.java.set fix', 'cs.java.short-way write', 'cs.java.sort write', 'cs.java.sort-by-hand fix', 'cs.java.sort-by-hand write', 'cs.java.throw write', 'cs.java.time-left fix', 'cs.java.time-left write', 'cs.java.timer blank', 'cs.java.timer fix', 'cs.java.timer write', 'cs.java.trace blank', 'cs.java.trace fix', 'cs.java.trace write', 'cs.java.velocity write', 'cs.java.wait-until blank', 'cs.java.wait-until fix', 'cs.java.wait-until write', 'cs.java.while write', 'cs.java.whole-best write', 'cs.java.whole-count write', 'cs.java.whole-decide write', 'cs.java.whole-text write', 'cs.java.will-it-fit blank', 'cs.java.will-it-fit fix', 'cs.java.will-it-fit write'])
  }, 120_000)
  it('and == in place of equals is never right either', () => {
    let tried = 0
    for (const s of SKILLS) for (const kind of kindsOf(s)) for (let i = 0; i < 24; i++) {
      if (kind === 'says') continue
      const p = problem(s.id, kind, i), swap = (x: string) => x.replace(/(!?)(\w+)\.equals\(("[^"]*"|\w+)\)/, (_, not: string, a: string, b: string) => `${a} ${not ? '!=' : '=='} ${b}`)
      const key = keyAnswer(p), a = p.bug ? { typed: [], edit: { line: p.bug.line, text: swap(p.bug.right) } } : { ...key, typed: p.key.map(swap) }
      if ((p.bug ? a.edit!.text === p.bug.right : a.typed.join() === p.key.join())) continue
      tried++
      expect(judge(p, a).v, `${s.id} ${kind} ${i}`).toBe('miss')
    }
    expect(tried).toBeGreaterThan(60)
  }, 60_000)
})
