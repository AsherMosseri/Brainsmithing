// Each thing the judge once got wrong: right answers it called wrong, wrong ones
// it took, and messages that misled. One test each, so none comes back. Whole
// lists of answers are in scripts/java-check/answers.txt.

import { describe, expect, it } from 'vitest'
import { kindsOf, problem, SKILLS } from './index.ts'
import { judge, type Verdict, wanted } from './judge.ts'
import type { Draft, Kind, Skill } from './kit.ts'
import { keyAnswer, makeProblem, type Problem } from './program.ts'

const made = (kind: Kind, d: Draft): Problem => makeProblem({ id: 'cs.java.test', title: '', idea: '', hint: '', example: { code: '', notes: [] }, make: { [kind]: [() => d] } } as Skill, kind, 0)
const line = (d: Partial<Draft>) => made('write', { ask: '', code: '«»', ...d })
const told = (v: Verdict): string => (v.v === 'right' ? 'right' : `${v.v}: ${v.say.join(' / ')}`)
const say = (p: Problem, typed: string) => told(judge(p, p.kind === 'fix' ? { typed: [], edit: { line: p.bug!.line, text: typed } } : { typed: [typed] }))
/** A line that prints what it makes. */
const shows = (key: string, print: string, d: Partial<Draft> = {}) => line({ code: `«${key}»`, run: `System.out.println(${print});`, ...d })
/** Code inside runOpMode, with a motor and a servo already set up. */
const robot = (code: string, ms = 2000) => line({ level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nServo claw = hardwareMap.get(Servo.class, "claw");', '}\n}'], code, run: `Sim.motor("arm"); Sim.motor("lift"); Sim.servo("claw"); Sim.at(300, "a=1"); Sim.at(600, "a=0"); Sim.run(new Go(), ${ms});` })

/** The first problem of a skill and format, over the seeds, whose key matches. */
function find(skill: string, kind: Kind, like: RegExp): Problem {
  for (let i = 0; i < 40; i++) { const p = problem(`cs.java.${skill}`, kind, i); if (like.test(p.bug?.right ?? p.key.join('\n'))) return p }
  throw new Error(`no ${skill} ${kind} like ${like}`)
}

describe('right answers', () => {
  it('on a robot, what makes no difference to it: brakes, the mode it’s left in, the power given in the waiting loop, a line on the screen before start', () => {
    const p = problem('cs.java.run-to-position', 'write', 2), key = p.key[0], power = /roller\.setPower\(0\.\d\);/.exec(key)![0]
    for (const x of [`roller.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.BRAKE);\n${key}`, `${key}\nroller.setMode(DcMotor.RunMode.RUN_USING_ENCODER);`, key.replace(`${power}\n`, '').replace('idle();', power)]) expect(say(p, x), x).toBe('right')
    // Sent somewhere else at the end, or a power that isn't 0, is another matter.
    expect(say(p, `${key}\nroller.setTargetPosition(0);`)).toMatch(/^miss/); expect(say(p, key.replace(/roller\.setPower\(0\);$/, 'roller.setPower(0.1);'))).toMatch(/^miss/)
    const s = problem('cs.java.follow-null', 'fix', 0)
    expect(say(s, 'telemetry.addData("Status", "ready"); setUp();')).toBe('right')
  })
  it('Arrays.copyOf, and the SDK’s way of wrapping an angle', () => {
    const p = find('whole-list', 'write', /int sum/), n = /int\[\] out = new int\[(\w+)\.length\]/.exec(p.key[0])![1]
    expect(say(p, `int[] out = Arrays.copyOf(${n}, ${n}.length);\nfor (int i = 1; i < out.length; i++) {\n  out[i] += out[i - 1];\n}\nreturn out;`)).toBe('right')
    expect(say(find('heading', 'write', /return error/), 'return AngleUnit.normalizeDegrees(goal - yaw);')).toBe('right')
    expect(say(shows('int[] a = Arrays.copyOf(new int[] {4, 5}, 3);', 'Arrays.toString(a)'), 'int[] a = {4, 5, 0};')).toBe('right')
  })
  it('a final field of a class inside another, filled in its constructor', () => {
    const p = line({ level: 'class', code: 'interface Arm {\n  static class Limits {\n    final int top;\n    Limits(int top) {\n      «this.top = top;»\n    }\n  }\n}', run: 'System.out.println(new Arm.Limits(7).top);' })
    expect(say(p, 'this.top = top;')).toBe('right'); expect(say(p, 'this.top = 5;')).toMatch(/^miss/)
  })
  it('Range is there wherever robot code is', () => {
    let tried = 0
    for (let i = 0; i < 12; i++) {
      const q = problem('cs.java.clamp', 'fix', i)
      const m = /Math\.max\((\S+), Math\.min\((\S+), power\)\)/.exec(q.bug!.right)
      if (!m) continue
      tried++; expect(say(q, `double out = Range.clip(power, ${m[1]}, ${m[2]});`)).toBe('right')
    }
    expect(tried).toBeGreaterThan(0)
    const c = line({ robot: true, given: 'double want', cases: ['-0.4', '0.3', '1.8'], code: 'double power = «Range.clip(want, 0.0, 1.0)»;', run: 'System.out.println(power);' })
    expect(say(c, 'Range.clip(want, 0, 1)')).toBe('right'); expect(say(c, 'Math.max(0, Math.min(1, want))')).toBe('right')
  })
  it('a final variable set once down each path', () => {
    const p = line({ given: 'int n', cases: ['1', '9'], code: '«String label;»\nif (n > 5) {\n  label = "big";\n} else {\n  label = "small";\n}\nSystem.out.println(label);' })
    expect(say(p, 'final String label;')).toBe('right')
    expect(say(shows('int x = 1;', 'x'), 'final int x; if (true) { x = 1; } else { x = 2; }')).toBe('right')
    expect(say(shows('int x = 1;', 'x'), 'final int x = 0; x = 1;')).toMatch(/^miss: .*final/)
  })
  it('a wrong line taken out, where the question says it can be', () => {
    for (const s of ['timer', 'linear-opmode']) {
      const p = Array.from({ length: 12 }, (_, i) => problem(`cs.java.${s}`, 'fix', i)).find((x) => x.draft.drop)!
      expect(p.draft.ask, s).toContain('or delete it'); expect(say(p, ''), s).toBe('right')
    }
  })
  it('a sum put another way, whatever its last digits', () => {
    const p = shows('double x = 0.3 * 4;', 'x')
    for (const x of ['double x = 0.1 * 12;', 'double x = 1.2;', 'double x = 12 / 10.0;']) expect(say(p, x), x).toBe('right')
    expect(say(p, 'double x = 1.21;')).toBe('miss: Wanted: 1.2 / Yours: 1.21')
    expect(say(shows('int x = 12;', 'x'), 'int x = 13;')).toMatch(/^miss/)
  })
  it('real Java this page can’t read is never said not to exist', () => {
    const p = shows('boolean same = a.equals(b);', 'same', { given: 'String a, String b', cases: ['"go", "go"', '"go", "stop"'] })
    for (const x of ['boolean same = Objects.equals(a, b);', 'boolean same = a.contentEquals(b);', 'boolean same = a.matches(b);', 'boolean same = a.intern() == b.intern();', 'boolean same = java.util.Objects.equals(a, b);', 'System.exit(0); boolean same = true;']) expect(say(p, x), x).toMatch(/^beyond: .*isn’t counted/)
    expect(say(p, 'boolean same = a.equls(b);')).toMatch(/^slip: .*equals/)
    const q = robot('  «arm.setDirection(DcMotor.Direction.REVERSE);»\n  waitForStart();\n  arm.setPower(1);')
    expect(say(q, 'arm.setDirection(DcMotor.Direction.FORWARD.inverted());')).toMatch(/^beyond/)
    expect(say(robot('  DcMotor lift = «hardwareMap.get(DcMotor.class, "lift")»;\n  waitForStart();\n  lift.setPower(1);'), 'hardwareMap.get("lift")')).toMatch(/^beyond/)
  })
  it('a button pressed since the last look, as newer SDKs have it', () => {
    const p = Array.from({ length: 12 }, (_, i) => problem('cs.java.toggle', 'blank', i)).find((x) => x.key[0] === 'now && !before')!
    const button = /gamepad1\.(\w+)/.exec(JSON.stringify(p.lines))![1].replace(/_(\w)/g, (_, c: string) => c.toUpperCase())
    expect(say(p, `gamepad1.${button}WasPressed()`)).toBe('right')
  })
  it('the good answers a reader thought might be refused', () => {
    const take = (skill: string, kind: Kind, like: RegExp, to: (key: string) => string) => { const p = find(skill, kind, like), key = p.bug?.right ?? p.key.join('\n'); expect(to(key), skill).not.toBe(key); expect(say(p, to(key)), `${skill}: ${to(key)}`).toBe('right') }
    take('null', 'fix', /\.equals\(/, (k) => k.replace(/(\w+) != null && \1\.equals\(("\w+")\)/, '$2.equals($1)'))
    const abs = made('blank', { ask: '', level: 'class', code: 'abstract class Toy {\n  «abstract int parts()»;\n}\nclass Kite extends Toy {\n  @Override\n  int parts() { return 3; }\n}', run: 'Toy t = new Kite(); System.out.println(t.parts());' })
    expect(say(abs, 'abstract int parts()')).toBe('right'); expect(say(abs, 'abstract int parts();')).toBe('right')
  })
  it('a line that puts it right another way', () => {
    const at = (skill: string, seed: number, line: number, text: string) => told(judge(problem(`cs.java.${skill}`, 'fix', seed), { typed: [], edit: { line, text } }))
    expect(at('if', 1, 2, '} else if (!full) {')).toBe('right')
    expect(at('update', 0, 1, 'batteries = 15;')).toBe('right')
    expect(at('extends', 1, 7, 'Vehicle x = new Vehicle();')).toBe('right')
  })
  it('a wait whose three questions come in any order, though a count that’s looked at once more is one more line in the report', () => {
    const p = find('wait-until', 'write', /^timer\.reset/), asks = ['opModeIsActive()', '!done.getAsBoolean()', 'timer.seconds() < limit'], wait = (...qs: string[]) => `while (${qs.join(' && ')}) {\n  idle();\n}`
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) expect(say(p, `timer.reset();\n${wait(asks[i], asks[j], asks[k])}`)).toBe('right')
    // One of them left out, or the timer not started over, is still wrong in any order.
    for (const i of [0, 1, 2]) for (const [x, y] of [[(i + 1) % 3, (i + 2) % 3], [(i + 2) % 3, (i + 1) % 3]]) expect(say(p, `timer.reset();\n${wait(asks[x], asks[y])}`), asks[i]).toMatch(/^miss/)
    expect(say(p, wait(asks[1], asks[0], asks[2]))).toMatch(/^miss/)
  })
  it('a variable that shares its name with a method the question rules out', () => {
    for (const [like, name, call] of [[/a % b/, 'old', 'return old(a, b);'], [/a % b/, 'gcd', 'return b == 0 ? a : gcd(b, a % b);']] as const) {
      const p = find('recursion-or-loop', 'write', like)
      expect(say(p, `while (b != 0) {\n  int ${name} = a;\n  a = b;\n  b = ${name} % b;\n}\nreturn a;`)).toBe('right'); expect(say(p, call)).toMatch(/^form/)
    }
  })
  it('halving with / or with >>, where a search one place at a time isn’t what was asked', () => {
    const p = find('halves', 'write', /high = mid;/)
    for (const mid of ['(low + high) / 2', 'low + (high - low) / 2', '(low + high) >> 1', '(low + high) >>> 1']) expect(say(p, p.key[0].replace('(low + high) / 2', mid)), mid).toBe('right')
    expect(say(p, 'int i = 0;\nwhile (i < xs.length && xs[i] < k) { i++; }\nreturn i;')).toMatch(/^form: That works/)
  })
  it('any order that comes to the same', () => {
    for (const x of ['toggle', 'states'] as const) {
      const p = problem(`cs.java.${x}`, 'order', 1), key = keyAnswer(p), n = p.lines.length
      expect(judge(p, key).v).toBe('right')
      // Two neighbors swapped: right only where the same is done.
      const v = Array.from({ length: n - 1 }, (_, i) => { const order = p.lines.map((_, k) => k); [order[i], order[i + 1]] = [order[i + 1], order[i]]; return judge(p, { ...key, order }).v })
      expect(v.filter((y) => y === 'right').length, x).toBe(1)
    }
    const p = made('order', { ask: '', given: 'int n', cases: ['1', '2'], code: 'int a = n;\nint b = n;\nSystem.out.println(a + b);' })
    expect(judge(p, { typed: [], order: [1, 0, 2] }).v).toBe('right')
  })
})

describe('wrong answers', () => {
  it('the last lap for the best one, a power from the last trip’s number, and a cutoff a little too low', () => {
    for (let i = 2; i < 24; i += 3) expect(say(problem('cs.java.where-from', 'write', i), 'best = lap.total();'), String(i)).toMatch(/^miss/)
    for (let i = 0; i < 24; i++) {
      const p = problem('cs.java.bulk-read', 'order', i), at = p.lines.map((_, n) => n), late = [at[0], at[3], at[4], at[1], at[2], at[5]]
      expect(judge(p, { typed: p.key, order: late }).v, String(i)).toBe('miss')
    }
    for (const n of [1, 3, 5, 7]) { const p = problem('cs.java.match-telemetry', 'blank', n), k = Number(/[\d.]+/.exec(p.key[0])![0]); expect(say(p, `volts < ${(k - 0.1).toFixed(1)}`)).toMatch(/^miss/) }
  })
  it('a loop that waits for opModeIsActive in place of waitForStart, which a stop before start would never end', () => {
    expect(say(problem('cs.java.linear-opmode', 'blank', 0), 'while (!opModeIsActive()) {}')).toMatch(/^miss/)
  })
  it('== on text, with text that’s equal and not one object', () => {
    for (const [s, k, like] of [['equals', 'fix', /\.equals\(/], ['else-if', 'write', /\.equals\(/], ['null', 'fix', /\.equals\(/]] as const) {
      const p = find(s, k, like), key = p.bug?.right ?? p.key[0], to = key.replace(/(!?)(\w+)\.equals\(("[^"]*"|\w+)\)/, (_, not: string, a: string, b: string) => `${a} ${not ? '!=' : '=='} ${b}`)
      expect(to).not.toBe(key); expect(say(p, to), `${s}: ${to}`).toMatch(/^miss/)
    }
    const p = shows('boolean same = a.equals(b);', 'same', { given: 'String a, String b', cases: ['"go", "go"', '"go", "stop"'] })
    expect(say(p, 'boolean same = a == b;')).toMatch(/^miss: With a = "go", b = "go"/)
  })
  it('a format real Java would stop at', () => {
    const p = shows('String s = String.format("%.2f", x);', 's', { given: 'double x', cases: ['1.5'] })
    expect(say(p, 'String s = String.format("%.2f", x);')).toBe('right')
    expect(say(p, 'String s = String.format("%0.2f", x);')).toMatch(/^miss: .*stops with MissingFormatWidthException/)
    expect(say(p, 'String s = String.format("%.2d", 1);')).toMatch(/^miss: .*stops with IllegalFormatPrecisionException/)
    expect(say(p, 'String s = String.format("50%");')).toMatch(/^miss: .*stops with UnknownFormatConversionException/)
    expect(say(p, 'String s = String.format("%d", x);')).toMatch(/^miss: .*%d is for whole numbers/)
  })
  it('a servo moved before start, and a device fetched after it', () => {
    const p = robot('  «waitForStart();»\n  claw.setPosition(0.7);')
    expect(say(p, 'waitForStart();')).toBe('right')
    expect(say(p, 'claw.setPosition(0.2); waitForStart();')).toMatch(/^miss/)
    let tried = 0
    for (const s of SKILLS) {
      if (!kindsOf(s).includes('order')) continue
      for (let i = 0; i < 4; i++) {
        const q = problem(s.id, 'order', i), rows = q.lines.map((r) => r.map((x) => (typeof x === 'string' ? x : q.key[x.hole])).join(''))
        const get = rows.findIndex((r) => /hardwareMap\.get/.test(r)), start = rows.findIndex((r) => /waitForStart\(\)/.test(r))
        if (get < 0 || start < 0 || get > start) continue
        const order = rows.map((_, k) => k).filter((k) => k !== get); order.splice(order.indexOf(start) + 1, 0, get)
        tried++; expect(judge(q, { ...keyAnswer(q), order }).v, `${s.id} ${i}`).not.toBe('right')
      }
    }
    expect(tried).toBeGreaterThan(0)
  })
  it('a name in brackets after case, and a type called constructor', () => {
    const p = line({ given: 'int n', cases: ['1', '2'], code: 'switch (n) {\n  «case 1:»\n    System.out.println("one");\n    break;\n  default:\n    System.out.println("more");\n}' })
    expect(say(p, 'case 1:')).toBe('right')
    for (const x of ['constructor x = null;', 'toString x = null;', '__proto__ x = null;', 'hasOwnProperty x = null;']) expect(say(shows('int x = 1;', '1'), x), x).toMatch(/^miss: Line 1: Java doesn’t know a type named/)
    const e = find('states', 'blank', /case/)
    expect(say(e, e.key[0].replace(/case (\w+)/, 'case ($1)'))).toMatch(/^(miss|slip)/)
  })
  it('the last of a list, by a number that’s last in only one', () => {
    for (let i = 0; i < 24; i++) {
      const p = problem('cs.java.list', 'write', i)
      if (!/size\(\) - 1/.test(p.key[0])) continue
      for (const n of [0, 1, 2, 3, 4]) expect(say(p, p.key[0].replace(/\w+\.size\(\) - 1/, String(n))), `${i}: ${n}`).toMatch(/^miss/)
    }
  })
})

describe('messages', () => {
  it('a robot’s waiting loops come to an end, as its clock moves', () => {
    const p = robot('  waitForStart();\n  ElapsedTime timer = new ElapsedTime();\n  arm.setPower(0.5);\n  «while (opModeIsActive() && timer.seconds() < 1) { }»\n  arm.setPower(0);')
    for (const x of ['while (timer.seconds() < 1) { }', 'while (timer.milliseconds() < 1000 && !isStopRequested()) { }', 'sleep(1000);']) expect(say(p, x), x).not.toMatch(/on and on|never/)
    expect(say(p, 'while (arm != null) { }')).toMatch(/goes on and on, so it was stopped/)
  })
  it('print for println, said as that', () => {
    const p = line({ code: '«System.out.println("go");»' })
    expect(say(p, 'System.out.print("go");')).toBe('form: That prints the right text. / print leaves the line open, and println ends it. This one asks for println.')
    expect(say(p, 'System.out.println("no");')).toBe('miss: Wanted: go / Yours: no')
  })
  it('the thing that doesn’t belong is named, not a semicolon', () => {
    const p = shows('int wheels = 391;', 'wheels')
    expect(say(p, 'int wheels == 391;')).toMatch(/^slip: .*To store a value, use one =/)
    expect(say(shows('int e = 2 * (a + b);', 'e', { given: 'int a, int b', cases: ['1, 2'] }), 'int e = 2(a + b);')).toMatch(/^slip: .*Multiplying needs its \*/)
    expect(say(shows('int e = 5 * side;', 'e', { given: 'int side', cases: ['2'] }), 'int e = 5 side;')).toMatch(/^slip: .*Multiplying needs its \*/)
    for (const x of ['int wheels == 391;', 'int wheels = 2(4);', 'int wheels = 5 side;']) expect(say(p, x), x).not.toContain('semicolon')
    expect(say(p, 'int wheels = 391')).toBe('slip: Line 1: There’s no semicolon at the end.')
  })
  it('continue without its semicolon, and a cast with brackets of its own', () => {
    const p = line({ code: 'for (int i = 0; i < 4; i++) {\n  «if (i == 2) continue;»\n  System.out.println(i);\n}' })
    expect(say(p, 'if (i == 2) continue')).toMatch(/^slip: Line 2: There’s no semicolon/)
    expect(say(shows('int n = (int) angle;', 'n', { given: 'double angle', cases: ['2.7'] }), 'int n = (int) (angle);')).toBe('right')
  })
  it('the { at the end left out, let go once', () => {
    const p = line({ given: 'int n', cases: ['1', '9'], code: '«if (n > 5) {»\n  System.out.println("big");\n}' })
    expect(say(p, 'if (n > 5)')).toBe('slip: The line needs its { at the end, to open the block below it.')
    expect(say(p, 'if (n > 6 - 10)')).toMatch(/^miss: .*needs its \{ at the end, too/)
  })
  it('an enum’s name in quotation marks', () => {
    const e = find('states', 'blank', /case/)
    expect(say(e, e.key[0].replace(/case (\w+)/, 'case "$1"'))).toMatch(/quot/)
  })
  it('capitals, let go once and never turned into another name', () => {
    const p = shows('final int x = 1;', 'x')
    expect(say(p, 'Final int x = 1;')).toBe('slip: Java writes final in small letters.')
    expect(say(p, 'final Int x = 1;')).toBe('slip: Java writes int in small letters.')
    expect(say(p, 'final integer x = 1;')).toMatch(/^slip: .*whole number is shorter/)
    expect(say(line({ given: 'int n', cases: ['1', '2'], code: '«for (int i = 0; i < n; i++) {»\n  System.out.println(i);\n}' }), 'For (int i = 0; i < n; i++) {')).toBe('slip: Java writes for in small letters.')
    const q = robot('  waitForStart();\n  arm.setPower(«-gamepad1.left_stick_y»);')
    expect(say(q, '-gamepad1.left_stick_Y')).toMatch(/^slip: .*left_stick_y/); expect(say(q, '-gamepad1.left_stick_Y')).not.toContain('left_stick_x')
  })
  it('a list of int, without handing over the answer', () => {
    const v = say(shows('ArrayList<Integer> xs = new ArrayList<>();', 'xs.size()'), 'ArrayList<int> xs = new ArrayList<>();')
    expect(v).toMatch(/^(miss|slip): /); expect(v).not.toContain('Integer')
  })
  it('private where code out of sight reads it: said, and not counted', () => {
    const p = line({ level: 'class', code: 'class Tank {\n  «int level = 4;»\n}', run: 'Tank t = new Tank(); System.out.println(t.level);' })
    expect(say(p, 'private int level = 4;')).toMatch(/^form: .*private/)
  })
  it('never take over: what grows or runs on is stopped soon', () => {
    const p = shows('String s = "a";', 's.length()')
    for (const x of ['String s = "a"; while (true) { s += s; }', 'String s = "a"; for (int i = 0; i < 2000000000; i++) { s = "b"; }', 'ArrayList<String> xs = new ArrayList<>(); while (true) { xs.add("abc"); }', 'int[] big = new int[2000000000]; String s = "a";', 'String s = String.format("%2000000000d", 1);']) {
      const t = performance.now()
      expect(judge(p, { typed: [x] }).v, x).not.toBe('right')
      // About 0.1 s here, with room for a busy machine.
      expect(performance.now() - t, x).toBeLessThan(1000)
    }
  })
})

describe('what a question holds an answer to', () => {
  // Each was judged by something the question didn't say: what to print, where, or what to do with two that are equal.
  const SAID: [string, Kind, RegExp, RegExp][] = [
    ['try', 'write', /left out/, /prints a line with left out: and the part, like left out: x/],
    ['catch-which', 'write', /finally/, /on a line of its own/], ['catch-which', 'write', /nobody there/, /the way ints do.*gives back the text not a number.*gives back the text nobody there/],
    ['pick-structure', 'write', /all\.contains/, /twice counts twice/], ['map-missing', 'write', /count\+\+/, /twice counts twice/],
    ['sort-by', 'write', /^list\.sort/, /Leave equal ones in the order they’re in/], ['sort-by', 'fix', /^\s*list\.sort/, /equal ones stay in the order they’re in/],
    ['whole-best', 'blank', /xs\[at\]/, /the first one if there are several/], ['whole-best', 'fix', /xs\[at\]/, /the first one if there are several/],
    ['whole-decide', 'write', /days <= 0/, /below 0 when the book isn’t due yet/], ['sort-by-hand', 'blank', /^i \+ 1$/, /no value is compared with itself/], ['sort-by-hand', 'write', /^int keep/, /can be the same place/],
  ]
  it('is in its words, every time', () => {
    for (const [skill, kind, key, ask] of SAID) {
      const ps = Array.from({ length: 40 }, (_, i) => problem(`cs.java.${skill}`, kind, i)).filter((p) => key.test(p.bug?.right ?? p.key.join('\n')))
      expect(ps.length, skill).toBeGreaterThan(0)
      for (const p of ps) expect(p.draft.ask, `${skill} ${kind} ${p.seed}`).toMatch(ask)
    }
  })
  it('turns on two that are equal only where the question says what becomes of them: sorting by a letter', () => {
    for (let i = 3; i < 40; i += 4) for (const c of problem('cs.java.sort-by', 'write', i).draft.cases!) {
      const words = [...c.matchAll(/"(\w+)"/g)].map((m) => m[1]), at = /second/.test(problem('cs.java.sort-by', 'write', i).draft.ask) ? (w: string) => w[1] : (w: string) => w.at(-1)
      if (!/Equal ones stay in the order/.test(problem('cs.java.sort-by', 'write', i).draft.ask)) expect(new Set(words.map(at)).size, c).toBe(words.length)
    }
  })
  it('a check handed its two numbers the wrong way around works, and is told so', () => {
    const p = find('own-tests', 'write', /^check\(/), [, at, want] = /fare\((\d+)\), (\d+)/.exec(p.key[0])!
    expect(say(p, `check("x", Bus.fare(${at}), ${want});`)).toBe('right'); expect(say(p, `check("x", ${want}, Bus.fare(${at}));`)).toMatch(/^form: .*says it backward/)
  })
  it('the four cases around two limits are the two sides of each', () => {
    for (let i = 0; i < 24; i++) { const p = problem('cs.java.catching-case', 'says', i); const low = /n > /.test(p.draft.code); expect(wanted(p)[0].out.trim()).toBe(low ? 'false false true false' : 'false true false false'); expect(p.draft.why).toContain(low ? 'The second' : 'The third') }
  })
})

describe('every question', () => {
  it('has a key that ends, stops where it says, and prints something to tell it by', () => {
    for (const s of SKILLS) for (const k of kindsOf(s)) for (const r of wanted(problem(s.id, k, 5))) { expect(r.endless, `${s.id} ${k}`).toBeUndefined(); expect(r.big, `${s.id} ${k}`).toBeUndefined() }
  })
})
