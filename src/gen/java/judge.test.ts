// What counts as right, what's a slip, and what each message says. Real Java's
// say in the same things is scripts/java-truth.test.ts.

import { describe, expect, it } from 'vitest'
import { problem } from './index.ts'
import { judge, type Verdict } from './judge.ts'
import type { Draft, Kind, Skill } from './kit.ts'
import { keyAnswer, makeProblem, type Problem } from './program.ts'

const made = (kind: Kind, d: Draft): Problem => makeProblem({ id: 'cs.java.test', title: '', idea: '', hint: '', example: { code: '', notes: [] }, make: { [kind]: [() => d] } } as Skill, kind, 0)
const line = (d: Partial<Draft>) => made('write', { ask: '', code: '«»', ...d })
/** One line to write: total goes up by 5. */
const adding = line({ given: 'int total', cases: ['1', '40'], code: '«total += 5;»', run: 'System.out.println("total = " + total);' })
const told = (v: Verdict): string => (v.v === 'right' ? 'right' : `${v.v}: ${v.say.join(' / ')}`)
const say = (p: Problem, typed: string) => told(judge(p, { typed: [typed] }))

describe('judging', () => {
  it('takes any line that does the job, however it’s spaced or put', () => {
    for (const x of ['total += 5;', 'total = total + 5;', 'total=5+total ;', '  total   +=   5 ; ', 'total -= -5;', 'total += 2; total += 3;', 'total += 5; // up five', '{ total += 5; }', 'total = (int) (total + 5.0);']) expect(say(adding, x), x).toBe('right')
  })
  it('reads what a phone types: curly quotes and a long dash', () => {
    const p = line({ code: '«String s = "go";»', run: 'System.out.println(s);' })
    expect(say(p, 'String s = “go”;')).toBe('right')
    expect(say(line({ code: "«char c = 'x';»", run: 'System.out.println(c);' }), 'char c = ‘x’;')).toBe('right')
  })
  it('lets a slip go: a semicolon, a name, a capital, a bracket', () => {
    expect(say(adding, 'total += 5')).toBe('slip: Line 1: There’s no semicolon at the end.')
    expect(say(adding, 'totl += 5;')).toMatch(/^slip: .*totl.*total/)
    expect(say(adding, 'Total += 5;')).toMatch(/^slip: .*Total.*total/)
    expect(say(adding, 'total += (5;')).toMatch(/^slip: /)
    expect(say(line({ code: '«String s = "go";»', run: 'System.out.println(s);' }), 'string s = "go";')).toMatch(/^slip: .*String/)
  })
  it('says what a wrong line did, with the input it was tried on', () => {
    const v = judge(adding, { typed: ['total = 5;'] })
    expect(v).toEqual({ v: 'miss', say: ['With total = 1:', 'Wanted: total = 6', 'Yours: total = 5'] })
    // Right for one input isn't right.
    expect(say(adding, 'total = 6;')).toBe('miss: With total = 40: / Wanted: total = 45 / Yours: total = 6')
  })
  it('says what Java would: two types that don’t fit, and where', () => {
    expect(say(adding, 'total = "5";')).toMatch(/^miss: Line 1: .*String.*int|^miss: Line 1: .*int.*String/)
    expect(say(adding, 'total + 5;')).toMatch(/^(miss|slip): Line 1: /)
    expect(say(adding, 'int total = 5;')).toMatch(/^miss: Line 1: .*total/)
  })
  it('stops a loop that never ends, and names what stops a program', () => {
    expect(say(adding, 'while (true) total += 5;')).toMatch(/^miss: /)
    expect(say(adding, 'while (total > 0) { }')).toBe('miss: With total = 1: it goes on and on, so it was stopped. / Wanted: total = 6')
    expect(say(adding, 'total += 5 / (total - 1);')).toMatch(/^miss: With total = 1: it stops with ArithmeticException \(\/ by zero\)\. \/ Line 1: A whole number was divided by zero\./)
  })
  it('never counts what it can’t read', () => {
    for (const x of ['try { total += 5; } catch (Exception e) { }', 'total += new int[]{5}.clone()[0];', 'Runnable r = () -> { };']) expect(judge(adding, { typed: [x] }).v, x).toBe('beyond')
  })
  it('asks for a form only where the question did, and then without a miss', () => {
    const p = line({ given: 'int n', cases: ['3', '8'], code: '«n++;»', run: 'System.out.println(n);', form: { has: ['++'], say: 'The question asks for the shortest form.' } })
    expect(say(p, 'n = n + 1;')).toBe('form: That works. / The question asks for the shortest form.')
    expect(say(p, 'n++;')).toBe('right'); expect(say(p, '++n;')).toBe('right')
  })
  it('holds a variable to the type it was asked for', () => {
    const p = line({ given: 'int a', cases: ['4'], code: '«double half = a / 2.0;»', run: 'System.out.println("half = " + half);', types: { half: 'double' } })
    expect(say(p, 'double half = a * 0.5;')).toBe('right')
    expect(say(p, 'float half = a / 2.0f;')).toBe('form: That works, with another type. / half is a float here, and it should be a double.')
    expect(say(p, 'int half = a / 2 + 1;')).toBe('miss: half is an int here, and it should be a double.')
  })
  it('takes a semicolon typed twice at the end of a line', () => {
    const p = made('blank', { ask: '', given: 'int n', cases: ['2', '3'], code: 'int m = «n * 2»;', run: 'System.out.println(m);' })
    expect(say(p, 'n * 2;')).toBe('right'); expect(say(p, '2 * n')).toBe('right'); expect(say(p, 'n + 2')).toMatch(/^miss: With n = 3/)
  })
  it('takes any order that works', () => {
    const p = made('order', { ask: '', code: 'int a = 1;\nint b = «2»;\nSystem.out.println(a + b);' })
    expect(judge(p, { typed: ['2'], order: [1, 0, 2] }).v).toBe('right')
    expect(judge(p, { typed: ['2'], order: [2, 0, 1] }).v).not.toBe('right')
  })
  it('takes the printed line, and is easy on quotation marks, spaces and capitals once', () => {
    const p = made('says', { ask: '', code: 'System.out.println("Go " + 1 + 2);' })
    expect(say(p, ' Go 12 ')).toBe('right')
    expect(say(p, '"Go 12"')).toMatch(/^slip/); expect(say(p, 'Go12')).toMatch(/^slip/); expect(say(p, 'go 12')).toMatch(/^slip/)
    expect(say(p, 'Go 3')).toBe('miss: It doesn’t print Go 3.')
  })
  it('gives the same problem for the same seed, and never runs what was typed as JavaScript', () => {
    expect(problem('cs.java.while', 'fix', 7)).toEqual(problem('cs.java.while', 'fix', 7))
    const before = JSON.stringify(Object.keys(globalThis))
    for (const x of ['globalThis.oops = 1;', 'constructor.constructor("return 1")();', '__proto__.x = 1;', 'total.constructor;']) expect(judge(adding, { typed: [x] }).v, x).not.toBe('right')
    expect(JSON.stringify(Object.keys(globalThis))).toBe(before)
  })
  it('has nothing to say against the key of any kind', () => {
    for (const k of ['blank', 'order', 'write', 'fix'] as const) { const p = problem('cs.java.toggle', k, 3); expect(judge(p, keyAnswer(p)).v).toBe('right') }
  })
})
