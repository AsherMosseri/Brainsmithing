// No key on the robot passes with one of its safeguards left out
// (scripts/java-check/unsafe.ts): someone might run it on a real one.

import { describe, expect, it } from 'vitest'
import { judge } from '../../src/gen/java/judge.ts'
import { unsafe } from './unsafe.ts'

describe('an answer that could hurt a robot, or a hand', () => {
  const all = unsafe(24)
  it('never passes: no stop, no time limit, a motor left on, a limit gone or twice as high', () => {
    const of = (w: string) => all.filter((u) => u.without === w).length
    expect(all.length).toBeGreaterThan(900)
    for (const w of ['stop', 'the time limit', 'the time limit, ten times as long', 'starting the timer over', 'power 0', 'the clip', 'the lowest', 'the highest', 'the limit, twice as high', 'the power, twice as high']) expect(of(w), w).toBeGreaterThan(10)
    // Taking out a line that sets 0 before start is what one question asks for.
    const passed = all.filter((u) => ['right', 'form'].includes(judge(u.p, u.a).v) && !(u.name.startsWith('linear-opmode fix') && u.p.draft.drop))
    expect(passed.map((u) => `${u.name}, without ${u.without}: ${u.text}`)).toEqual([])
  }, 60_000)
  it('and every loop for the lift is tried with stop in the middle', () => {
    let lifts = 0
    for (const u of all) if (u.name.startsWith('safe-lift') && u.without === 'stop') { lifts++; expect(u.p.draft.says?.some((x) => x.startsWith('stop pressed')), u.name).toBe(true) }
    expect(lifts).toBeGreaterThan(20)
  })
})
