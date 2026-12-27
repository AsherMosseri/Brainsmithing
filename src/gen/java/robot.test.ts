// The made-up robot's flywheel, battery, balls and presses, which units 25 to 27
// run on: real Java runs the same text (scripts/java-truth.ts), so this is about
// whether it behaves as docs/java.md says.

import { describe, expect, it } from 'vitest'
import { makeProblem, keyAnswer, programOf, textOf } from './program.ts'
import { problem, shows, UNITS, kindsOf } from './index.ts'
import { judge } from './judge.ts'
import type { Draft } from './kit.ts'
import { read } from './read.ts'
import { ROBOT } from './robot.ts'
import { run } from './run.ts'

const WHEEL = 'DcMotorEx wheel = hardwareMap.get(DcMotorEx.class, "flywheel");\n'
const FEEDER = 'DcMotor feeder = hardwareMap.get(DcMotor.class, "feeder");\n'
const op = (body: string) => `class Go extends LinearOpMode {\npublic void runOpMode() {\n${body}\n}\n}`
/** What a LinearOpMode prints, line by line. */
function ran(body: string, sim: string, ms = 3000): string[] {
  const r = run(read(`${op(body)}\nclass Main { static void case0() throws InterruptedException { ${sim} Sim.run(new Go(), ${ms}); } }`, true), 'Main', 'case0')
  expect([r.err, r.endless]).toEqual([undefined, undefined])
  return r.out.trim().split('\n')
}
const now = 'System.out.println(Math.round(wheel.getVelocity()));'

describe('a flywheel', () => {
  it('takes a second or so to get to its speed, holds it, and takes longer to lose it', () => {
    const at = ran(`${WHEEL}waitForStart();\nwheel.setVelocity(1500);\nsleep(500);\n${now}\nsleep(1500);\n${now}\nwheel.setVelocity(0);\nsleep(500);\n${now}`, 'Sim.wheel("flywheel");', 5000).filter((l) => /^\d+$/.test(l)).map(Number)
    expect(at).toEqual([500, 1500, 1300])
  })
  it('holds a speed on a weaker battery, which a power doesn’t, and never goes past what the battery can do', () => {
    const speed = (tell: string, battery: number, mode = 'RUN_WITHOUT_ENCODER') => Number(ran(`${WHEEL}wheel.setMode(DcMotor.RunMode.${mode});\nwaitForStart();\n${tell}\nsleep(2500);\n${now}`, `Sim.battery(${battery}); Sim.wheel("flywheel");`, 4000).find((l) => /^\d+$/.test(l)))
    expect(speed('wheel.setPower(0.6);', 1)).toBe(1200); expect(speed('wheel.setPower(0.6);', 0.8)).toBe(960)
    expect(speed('wheel.setVelocity(1200);', 1)).toBe(1200); expect(speed('wheel.setVelocity(1200);', 0.8)).toBe(1200); expect(speed('wheel.setVelocity(1200);', 0.5)).toBe(1000)
    // With the encoder in charge a power is a share of the full speed, battery or not.
    expect(speed('wheel.setPower(0.6);', 0.8, 'RUN_USING_ENCODER')).toBe(1200)
    // The count started over is a motor that’s off.
    expect(speed('wheel.setVelocity(1200);\nsleep(100);\nwheel.setMode(DcMotor.RunMode.STOP_AND_RESET_ENCODER);', 1)).toBe(0)
  })
  it('off is off, by a speed of 0 or a power of 0', () => {
    for (const off of ['wheel.setVelocity(0);', 'wheel.setPower(0);']) expect(ran(`${WHEEL}waitForStart();\nwheel.setVelocity(1500);\nsleep(1000);\n${off}`, 'Sim.wheel("flywheel");')).toEqual(['flywheel at 1500 ticks/s for 1.0 s', 'flywheel 0.0 at the end'])
  })
  it('loses a quarter of its speed to a ball, so one fed too soon leaves slower', () => {
    const balls = (rule: string) => ran(`${WHEEL}${FEEDER}waitForStart();\nwheel.setVelocity(1600);\nsleep(1700);\nwhile (opModeIsActive()) { ${rule} }\nfeeder.setPower(0);\nwheel.setVelocity(0);`, 'Sim.wheel("flywheel"); Sim.motor("feeder"); Sim.balls("feeder", 3);', 4000).at(-1)
    expect(balls('feeder.setPower(Math.abs(1600 - wheel.getVelocity()) < 40 ? 0.7 : 0);')).toBe('Balls left with the wheel near 1600, 1600, 1600')
    const [first, second, third] = /near (.*)/.exec(balls('feeder.setPower(0.7);')!)![1].split(', ').map(Number)
    expect(first).toBe(1600); expect(second).toBeLessThan(1500); expect(third).toBeLessThan(second)
    expect(ran(`${WHEEL}${FEEDER}waitForStart();\nfeeder.setPower(1);\nsleep(500);`, 'Sim.wheel("flywheel"); Sim.stuck("feeder"); Sim.balls("feeder", 3);').at(-1)).toBe('No ball left.')
  })
  it('a motor that isn’t heavy is at its speed at once, and a stuck one never', () => {
    const roller = 'DcMotorEx roller = hardwareMap.get(DcMotorEx.class, "roller");\nwaitForStart();\nroller.setVelocity(800);\nsleep(500);\nSystem.out.println(roller.getVelocity());'
    expect(ran(roller, 'Sim.motor("roller");')).toEqual(expect.arrayContaining(['800.0', 'roller at 800 ticks/s for 0.5 s']))
    expect(ran(roller, 'Sim.stuck("roller");')).toContain('0.0')
  })
})

describe('a press', () => {
  it('counts once however long it’s held, and asking uses it up', () => {
    expect(ran('waitForStart();\nint n = 0, m = 0;\nwhile (opModeIsActive()) {\nif (gamepad1.aWasPressed()) { n++; }\nif (gamepad1.aWasPressed()) { m++; }\n}\nSystem.out.println(n + " " + m);', 'Sim.at(100, "a=1"); Sim.at(900, "a=0"); Sim.at(1000, "a=1");')).toContain('2 0')
  })
  it('waits until somebody asks, and so does a release', () => {
    expect(ran('waitForStart();\nsleep(1000);\nSystem.out.println(gamepad1.a + " " + gamepad1.aWasPressed() + " " + gamepad1.aWasReleased() + " " + gamepad1.aWasReleased());', 'Sim.at(100, "a=1"); Sim.at(200, "a=0");')).toContain('false true true false')
  })
})

describe('a launch', () => {
  it('asks about its button on every trip, never inside a step, where a press would wait and start another one', () => {
    let asked = 0
    for (const s of UNITS.slice(24).flatMap((u) => u.skills)) for (const c of [s.example, ...kindsOf(s).flatMap((k) => Array.from({ length: 24 }, (_, i) => problem(s.id, k, i))).map((p) => ({ ...p.draft, code: programOf(p, keyAnswer(p)).src }))]) {
      const all = `${c.inside?.[0] ?? ''}\n${c.code}\n${c.inside?.[1] ?? ''}`
      if (!/\bStep\.REST\b/.test(all) || !all.includes('WasPressed()')) continue
      asked++
      expect(all, s.id).not.toMatch(/case \w+:(?:(?!break;)[^])*WasPressed\(\)|&& gamepad1\.\w+WasPressed\(\)/)
    }
    expect(asked).toBeGreaterThan(100)
  }, 60_000)
  it('starts once in the example, though the button is pressed again on the way', () => {
    const [{ given, lines }] = shows(UNITS[26].skills[0].example)
    expect(given).toContain('again at 0.9 s'); expect(lines.filter((l) => l.includes('feeder 0.6'))).toHaveLength(1); expect(lines.at(-1)).toBe('Balls left with the wheel near 1300')
  })
  it('that asks only at rest, or by the field, starts a second one, and that’s a miss', () => {
    let tried = 0
    for (let i = 0; i < 24; i++) {
      const p = problem('cs.java.launch-steps', 'write', i), m = /^(boolean \w+ = )(gamepad1\.\w+)WasPressed\(\);$/.exec(p.key[0])
      if (!m) continue
      tried++
      expect(judge(p, { typed: [`${m[1]}step == Step.REST && ${m[2]}WasPressed();`] }).v).toBe('miss')
      expect(judge(p, { typed: [`${m[1]}${m[2].replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)};`] }).v).toBe('miss')
    }
    expect(tried).toBeGreaterThan(3)
  })
})

describe('lines whose order makes no difference', () => {
  // Each lesson's lines to put in order, and which of them can trade places.
  const FREE: [string, RegExp[]][] = [
    ['at-speed', [/^wheel\.setVelocity\([1-9]/, /^timer\.reset/]],
    ['launch-steps', [/^feeder\.setPower\(0\)/, /^wheel\.setVelocity\(/, /^next\(/]],
    ['time-left', [/^roller\.setPower/, /^next\(/]],
    ['face-it', [/^left\.setPower/, /^right\.setPower/]],
  ]
  const ways = (xs: number[]): number[][] => (xs.length < 2 ? [xs] : xs.flatMap((x) => ways(xs.filter((y) => y !== x)).map((r) => [x, ...r])))
  for (const [id, free] of FREE) it(`${id}: any order of those is right`, () => {
    for (let i = 0; i < 24; i++) {
      const p = problem(`cs.java.${id}`, 'order', i), at = free.map((re) => p.lines.findIndex((row) => re.test(textOf(row).trim())))
      expect(at).not.toContain(-1)
      for (const w of ways(at)) {
        const order = p.lines.map((_, k) => (at.includes(k) ? w[at.indexOf(k)] : k))
        expect(judge(p, { typed: p.key, order }).v, `${i}: ${order}`).toBe('right')
      }
    }
  })
})

describe('a robot that steers itself', () => {
  it('is said with the sign of the most each side got', () => {
    const drive = (l: number, r: number) => ran(`DcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nDcMotor right = hardwareMap.get(DcMotor.class, "right_drive");\nwaitForStart();\nleft.setPower(${l});\nright.setPower(${r});\nsleep(100);\nleft.setPower(0.1);\nright.setPower(0);`, 'Sim.motor("left_drive"); Sim.motor("right_drive"); Sim.brief();').slice(0, 2)
    expect(drive(-0.3, 0.2)).toEqual(['left_drive had up to -0.3', 'right_drive had up to 0.2'])
  })
})

describe('what’s said', () => {
  const line = (code: string): Draft => ({ ask: '', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code, run: 'Sim.motor("flywheel"); Sim.run(new Go(), 500);' })
  const say = (code: string, typed: string) => { const p = makeProblem({ id: 'x', title: '', idea: '', hint: '', example: { code: '', notes: [] }, make: { blank: [() => line(code)] } }, 'blank', 0), v = judge(p, { typed: [typed] }); return `${v.v}: ${v.v === 'right' ? '' : v.say.join(' ')}` }
  it('of a plain DcMotor asked to hold a speed: whose method that is, and a miss only where DcMotorEx has come up', () => {
    expect(say('«DcMotorEx» wheel = hardwareMap.get(DcMotorEx.class, "flywheel");\nwaitForStart();\nwheel.setVelocity(900);', 'DcMotor')).toMatch(/^miss: Line 3: A DcMotor has no method named setVelocity\. That one is DcMotorEx’s own\.$/)
    expect(say('DcMotor wheel = hardwareMap.get(DcMotor.class, "flywheel");\nwaitForStart();\nwheel.«setPower(0.4)»;', 'setVelocity(900)')).toMatch(/^beyond: Line 3: .*DcMotorEx’s own\. It isn’t counted\.$/)
  })
  it('the key itself runs', () => {
    const p = makeProblem({ id: 'x', title: '', idea: '', hint: '', example: { code: '', notes: [] }, make: { blank: [() => line('«DcMotorEx» wheel = hardwareMap.get(DcMotorEx.class, "flywheel");\nwaitForStart();\nwheel.setVelocity(900);\nsleep(100);\nwheel.setVelocity(0);')] } }, 'blank', 0)
    expect(programOf(p, keyAnswer(p)).cases).toBe(1); expect(judge(p, keyAnswer(p)).v).toBe('right')
  })
})

it('signatures are the SDK’s: a double in, nothing back, and a double for how fast', () => {
  const ex = ROBOT.find((s) => s.startsWith('public interface DcMotorEx'))!
  expect(ex).toContain('void setVelocity(double angularRate);'); expect(ex).toContain('double getVelocity();')
})
