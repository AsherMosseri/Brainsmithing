// Several lines typed at once: where they go in the program, what's said when a
// brace is off, how the hints hand them over, and what counts as the same on a
// robot whose loop went round once more.

import { describe, expect, it } from 'vitest'
import { problem, SKILLS } from './index.ts'
import { CODE, hints, judge, type Verdict } from './judge.ts'
import type { Draft, Skill } from './kit.ts'
import { filled, inputs, isLong, keyAnswer, makeProblem, programOf, type Problem } from './program.ts'

const made = (d: Partial<Draft>): Problem => makeProblem({ id: 'cs.java.test', title: '', idea: '', hint: '', example: { code: '', notes: [] }, make: { write: [() => ({ ask: '', code: '', ...d })] } } as Skill, 'write', 0)
const told = (v: Verdict): string => (v.v === 'right' ? 'right' : `${v.v}: ${v.say.join(' / ')}`)
const say = (p: Problem, ...lines: string[]) => told(judge(p, { typed: [lines.join('\n')] }))
const count = made({ level: 'method', given: 'int[] xs', cases: ['new int[] {3, 8, 9}', 'new int[] {}'], code: 'static int over(int[] xs) {\n  «int n = 0;\n  for (int x : xs) {\n    if (x > 5) { n++; }\n  }\n  return n;»\n}', run: 'System.out.println(over(xs));', plan: ['Count.', 'Give it back.'] })

describe('several lines in one box', () => {
  it('are one place to fill in, which starts at its own edge, and stand as far in as the first line when they’re shown', () => {
    expect(isLong(count)).toBe(true); expect(count.lines).toHaveLength(3); expect(count.key).toEqual(['int n = 0;\nfor (int x : xs) {\n  if (x > 5) { n++; }\n}\nreturn n;'])
    expect(filled(count, keyAnswer(count)).join('\n')).toBe('static int over(int[] xs) {\n  int n = 0;\n  for (int x : xs) {\n    if (x > 5) { n++; }\n  }\n  return n;\n}')
    const w = programOf(count, keyAnswer(count))
    expect(w.src.slice(w.from, w.to)).toBe(filled(count, keyAnswer(count)).join('\n'))
    // One line, or none of several, isn't one of these.
    expect(isLong(problem('cs.java.variable', 'write', 0))).toBe(false)
  })
  it('are right however far in they start, with blank lines and notes between them, or all on one line', () => {
    expect(say(count, 'int n=0;', '', '   for (int x : xs) {', '// the big ones', 'if (x > 5) { n++; }', '}', 'return n;', '')).toBe('right')
    expect(say(count, 'int n = 0; for (int x : xs) { if (x > 5) { n++; } } return n;')).toBe('right')
    expect(say(count, 'int n = 0;\r', 'for (int x : xs) {\r', 'if (x > 5) { n++; }\r', '}\r', 'return n;\r')).toBe('right')
  })
  it('and a line that’s off is named by its number and its own words', () => {
    expect(say(count, 'int n = 0;', 'for (int x : xs) {', '  if (x > 5) { n++ }', '}', 'return n;')).toBe('slip: Line 4, “if (x > 5) { n++ }”: There’s no semicolon at the end.')
    expect(say(count, 'int n = 0;', 'for (int x : xs) {', '  if (x > 5) { m = m + 1; }', '}', 'return n;')).toBe('miss: Line 4, “if (x > 5) { m = m + 1; }”: Nothing here is named m.')
    // The } under the box moves down with the lines above it.
    expect(say(count, 'int n = 0;', 'n++;')).toMatch(/^miss: Line 4: over has to give back an int every way through/)
  })
  it('a brace without its partner is said for what it is, once, and not counted at first', () => {
    expect(say(count, 'int n = 0;', 'for (int x : xs) {', '  if (x > 5) { n++; }', 'return n;')).toBe('slip: The { on “for (int x : xs) {” never closes. One } is missing.')
    expect(say(count, 'int n = 0;', 'for (int x : xs) {', '  if (x > 5) { n++;', 'return n;')).toMatch(/never closes\. 2 are missing\.$/)
    expect(say(count, 'int n = 0;', 'for (int x : xs) {', '  if (x > 5) { n++; }', '}', 'return n;', '}')).toMatch(/^slip: There’s one } too many\./)
    // A brace in quotes is only text.
    expect(say(count, 'String s = "{";', 'int n = 0;', 'for (int x : xs) {', '  if (x > 5) { n++; }', '}', 'return n;')).toBe('right')
  })
  it('the method’s own first line typed again is said, and isn’t taken for a mistake in Java', () => {
    expect(say(count, 'static int over(int[] xs) {', '  int n = 0;', '  for (int x : xs) {', '    if (x > 5) { n++; }', '  }', '  return n;', '}')).toMatch(/^slip: The first line of over is there already/)
  })
  it('hints give the way through, one run, and then the lines one at a time, all but the last', () => {
    const hs = hints(count, 'the idea')
    expect(hs[0]).toEqual(['Count.', 'Give it back.'])
    expect(hs[1][0]).toBe('Say xs = {3, 8, 9}.'); expect(hs[1].join(' ')).not.toMatch(/Line \d/)
    expect(hs.slice(2)).toEqual([[`${CODE}int n = 0;`], [`${CODE}for (int x : xs) {`], [`${CODE}  if (x > 5) { n++; }\n}`]])
  })
  it('every one in the lessons has a step in its way through for nearly every line, and no more than ten lines', () => {
    let many = 0
    for (const s of SKILLS) for (let i = 0; i < (s.make.write?.length ?? 0); i++) {
      const p = problem(s.id, 'write', i)
      if (!isLong(p)) continue
      many++
      const lines = p.key[0].split('\n').filter((l) => l.trim() !== '}').length
      expect(p.draft.plan!.length, `${s.id} ${i}`).toBeGreaterThanOrEqual(Math.min(3, Math.ceil(lines / 2)))
      expect(p.key[0].split('\n').every((l) => l.length <= 86), `${s.id} ${i}`).toBe(true)
    }
    expect(many).toBeGreaterThan(30)
  })
})

describe('lists and text handed over', () => {
  it('read as Java prints them, and are never the same object as text in the code', () => {
    const p = made({ level: 'method', given: 'ArrayList<String> words, int n', cases: ['new ArrayList<>(Arrays.asList("red", "b")), 2', 'new ArrayList<>(), 0'], code: 'static boolean first(ArrayList<String> words) {\n  «for (String s : words) {\n    if (s.equals("red")) { return true; }\n  }\n  return false;»\n}', run: 'System.out.println(first(words));', plan: ['', ''] })
    expect([inputs(p.draft, 0), inputs(p.draft, 1)]).toEqual(['words = ["red", "b"], n = 2', 'words = [], n = 0'])
    expect(say(p, 'for (String s : words) {', '  if (s == "red") { return true; }', '}', 'return false;')).toMatch(/^miss/)
  })
})

describe('a tenth of a second on a robot', () => {
  const run = (body: string, key: string): Problem => made({ level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor roller = hardwareMap.get(DcMotor.class, "roller");\nwaitForStart();', '}\n}'], code: `«${key}»${body}`, run: 'Sim.motor("roller"); Sim.run(new Go(), 3000);' })
  it('here or there is the same, where the loop only went round once more', () => {
    const p = run('', 'while (opModeIsActive() && roller.getCurrentPosition() < 500) {\n  roller.setPower(0.5);\n}\nroller.setPower(0);')
    expect(say(p, 'int at = 0;', 'while (opModeIsActive() && at < 500) {', '  at = roller.getCurrentPosition();', '  roller.setPower(0.5);', '}', 'roller.setPower(0);')).toBe('right')
  })
  it('isn’t, where a number was typed wrong', () => {
    const p = run('\nroller.setPower(0);', 'roller.setPower(0.5);\nsleep(500);')
    expect(say(p, 'roller.setPower(0.5);', 'sleep(500);')).toBe('right')
    expect(say(p, 'roller.setPower(0.5);', 'sleep(600);')).toMatch(/^miss: Wanted: roller 0\.5 for 0\.5 s/)
  })
})

describe('the robot’s sensors', () => {
  const go = (code: string, sim: string): string => {
    const p = made({ level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `«${code}»`, run: `${sim} Sim.run(new Go(), 3000);` }), v = judge(p, keyAnswer(p))
    return v.v === 'right' ? v.printed[0] : told(v)
  }
  const MOTORS = 'DcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nDcMotor right = hardwareMap.get(DcMotor.class, "right_drive");\n'
  it('a mode before its target stops the OpMode, as the SDK does', () => {
    const p = made({ level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nwaitForStart();', '}\n}'], code: '«left.setTargetPosition(400);\nleft.setMode(DcMotor.RunMode.RUN_TO_POSITION);\nleft.setPower(0.5);\nsleep(1000);»', run: 'Sim.motor("left_drive"); Sim.run(new Go(), 3000);' })
    expect(say(p, 'left.setMode(DcMotor.RunMode.RUN_TO_POSITION);', 'left.setTargetPosition(400);', 'left.setPower(0.5);', 'sleep(1000);')).toMatch(/stops with TargetPositionNotSetException.*setTargetPosition goes before the mode/)
  })
  it('turning left raises the yaw, driving forward brings the wall nearer, and nothing in reach is about 819 cm, as on a REV 2m sensor, and never distanceOutOfRange', () => {
    expect(go(`${MOTORS}waitForStart();\nleft.setPower(-0.5);\nright.setPower(0.5);\nsleep(500);`, 'Sim.motor("left_drive"); Sim.motor("right_drive"); Sim.imu(0);')).toContain('Heading at the end: about 45')
    expect(go(`${MOTORS}waitForStart();\nleft.setPower(0.5);\nright.setPower(0.5);\nsleep(1000);`, 'Sim.motor("left_drive"); Sim.motor("right_drive"); Sim.eye("front", 90);')).toContain('Distance at the end: about 40')
    expect(go('DistanceSensor front = hardwareMap.get(DistanceSensor.class, "front");\nwaitForStart();\nSystem.out.println(front.getDistance(DistanceUnit.CM) + " " + (front.getDistance(DistanceUnit.CM) == DistanceSensor.distanceOutOfRange));', 'Sim.eye("front", 250);')).toContain('819.0 false')
  })
})
