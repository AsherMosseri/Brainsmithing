// A sample of scripts/java-truth.ts, for every run of the tests: the app's Java
// reader and real Java have to agree. The whole check, thousands of programs,
// is a step of its own in the build (docs/java.md).

import { describe, expect, it } from 'vitest'
import { hasJava, truth } from './java-check/truth.ts'
import { untrue } from './java-check/told.ts'
import { programs, summary, tell } from './java-truth.ts'

const java = hasJava()
if (!java) console.warn('No JDK 19 or later on this machine, so the Java reader isn’t checked against real Java here. The build does it on every push. To do it here, install a JDK, 19 or later.')

describe.skipIf(!java)('the Java reader beside real Java (needs a JDK, 19 or later)', () => {
  it('accepts, prints and stops the same on a sample of everything', () => {
    const { progs, asked } = programs(400, '7', 2), t = truth(progs)
    expect(t.differences.length, `${summary(t, asked)}\n${tell(t, 5)}`).toBe(0)
    expect(t.programs).toBeGreaterThan(700); expect(t.accepted).toBeGreaterThan(300); expect(t.rejected).toBeGreaterThan(150); expect(t.runs).toBeGreaterThan(500)
  }, 120_000)
  it('says what a question quotes: the compiler’s messages, word for word and on their lines, and the traces', () => {
    const { checked, wrong } = untrue(6, true)
    expect(wrong).toEqual([]); expect(checked).toBeGreaterThan(25)
  }, 60_000)
  it('would notice a difference', () => {
    const prog = (from: string, body: string) => ({ src: `class Main {\nstatic void case0() { ${body} }\n}`, cases: 1, robot: false, from })
    const ok = prog('adds', 'System.out.println(1 + 1);')
    expect(truth([ok]).differences).toEqual([])
    expect(truth([ok], () => ({ ok: true, ran: [{ out: '3\n', err: '-' }] })).differences).toHaveLength(1)
    expect(truth([ok], () => ({ ok: true, ran: [{ out: '2\n', err: 'ArithmeticException' }] })).differences).toHaveLength(1)
    expect(truth([ok], () => ({ ok: false, why: 'no' })).differences).toHaveLength(1)
  }, 60_000)
})
