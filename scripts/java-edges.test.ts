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
    // A clock is never read at the very moment, so < and <= are one question to it.
    const wrong = taken.filter((f) => !/\.(milli)?seconds\(\)/.test(f.text) && !same(f))
    expect(wrong.map((f) => `${f.name}: ${f.text}`)).toEqual([])
    // And the ones let through are few, and known: a loop halving down to 1, a counter that reaches its number one at a time, a power set to what it is.
    expect([...new Set(taken.map((f) => `${f.name.replace(/ \d+$/, '')}`))].sort()).toEqual(['cs.java.array-loop write', 'cs.java.break write', 'cs.java.if write', 'cs.java.logic fix', 'cs.java.timer blank', 'cs.java.timer fix', 'cs.java.timer write', 'cs.java.while write'])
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
