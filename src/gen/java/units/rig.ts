// The robot from unit 14 on: its devices by the names in its configuration,
// and the class around the lines a question shows.

import type { Rng } from '../../../engine/rng.ts'
import { some, type Code } from '../kit.ts'

/** Each variable, its type, and its device's name. */
const DEVICES: Record<string, readonly [string, string]> = {
  left: ['DcMotor', 'left_drive'], right: ['DcMotor', 'right_drive'], roller: ['DcMotor', 'roller'], intake: ['DcMotor', 'intake'], lift: ['DcMotor', 'lift'],
  wheel: ['DcMotorEx', 'flywheel'], feeder: ['DcMotor', 'feeder'],
  claw: ['Servo', 'claw'], gate: ['Servo', 'gate'], front: ['DistanceSensor', 'front'], imu: ['IMU', 'imu'],
}
type Rigged = Pick<Code, 'level' | 'robot' | 'inside'>
/** Around lines of runOpMode, with the devices found already. `after` is right after start; `loop` puts the lines in the main loop. */
export function rig(vars: readonly string[], o: { fields?: string; before?: string; after?: string; loop?: boolean; end?: string } = {}): Rigged {
  const get = vars.map((v) => `${DEVICES[v][0]} ${v} = hardwareMap.get(${DEVICES[v][0]}.class, "${DEVICES[v][1]}");`).join('\n')
  return {
    level: 'class', robot: true,
    inside: [`@Autonomous class Go extends LinearOpMode {\n${o.fields ?? ''}\npublic void runOpMode() {\n${get}\nElapsedTime timer = new ElapsedTime();\n${o.before ?? ''}\nwaitForStart();\ntimer.reset();\n${o.after ?? ''}\n${o.loop ? 'while (opModeIsActive()) {' : ''}`, `${o.loop ? '}\n' : ''}${o.end ?? ''}\n}\n}`],
  }
}
/** Around a method of its own: the devices are fields, and `calls` is what runOpMode does after start. */
export function rigMethod(vars: readonly string[], calls: string, fields = ''): Rigged {
  return {
    level: 'class', robot: true,
    inside: [`@Autonomous class Go extends LinearOpMode {\n${vars.map((v) => `${DEVICES[v][0]} ${v};`).join('\n')}\nElapsedTime timer = new ElapsedTime();\n${fields}\npublic void runOpMode() {\n${vars.map((v) => `${v} = hardwareMap.get(${DEVICES[v][0]}.class, "${DEVICES[v][1]}");`).join('\n')}\nwaitForStart();\ntimer.reset();\n${calls}\n}`, '}'],
  }
}
/** The devices themselves. A motor named in `jam` can't turn when `jam` is true. */
export const plug = (vars: readonly string[], jam?: string): string => vars.map((v) => {
  const [type, name] = DEVICES[v]
  if (type === 'Servo') return `Sim.servo("${name}");`
  if (type === 'DcMotorEx') return `Sim.wheel("${name}");`
  if (type === 'IMU' || type === 'DistanceSensor') return ''
  return v === jam ? `if (jam) { Sim.stuck("${name}"); } else { Sim.motor("${name}"); }` : `Sim.motor("${name}");`
}).filter(Boolean).join(' ')
export const go = (ms: number | string, op = 'Go'): string => `Sim.run(new ${op}(), ${ms});`

/** A run to the end, and one that's stopped early: a loop has to end for either. */
export const STOP = { given: 'int stop', cases: ['4000', '300'], says: ['stop pressed after 4 seconds', 'stop pressed after 0.3 seconds'] } as const
/** The same, and a wheel that's jammed. */
export const JAM = { given: 'boolean jam, int stop', cases: ['false, 5000', 'true, 5000', 'false, 300'], says: ['nothing in the way', 'a wheel that’s jammed', 'stop pressed after 0.3 seconds'] } as const
export const pow = (r: Rng): number => r.pick([0.3, 0.4, 0.5, 0.6])

/** What a driver presses: each button's field, and the start of its two methods, as in aWasPressed(). */
export const PRESSES = [['a', 'a'], ['b', 'b'], ['x', 'x'], ['y', 'y'], ['left_bumper', 'leftBumper'], ['right_bumper', 'rightBumper'], ['dpad_up', 'dpadUp'], ['dpad_down', 'dpadDown']] as const
/** Two different ones. */
export const twoPresses = (r: Rng): (typeof PRESSES)[number][] => { const [a, b] = some(r, 2, 0, PRESSES.length - 1); return [PRESSES[a], PRESSES[b]] }
/** Buttons held from one time to another, in milliseconds: as the program runs them, and as it's said. */
export function holding(...spans: readonly (readonly [string, number, number])[]): { sim: string; says: string } {
  const all = spans.flatMap(([b, from, to]) => [[from, `${b}=1`], [to, `${b}=0`]] as [number, string][]).sort((x, y) => x[0] - y[0])
  return { sim: all.map(([t, p]) => `Sim.at(${t}, "${p}");`).join(' '), says: spans.map(([b, from, to]) => `${b} held from ${from / 1000} s to ${to / 1000} s`).join(', ') }
}
/** Every motor off, as each program with a flywheel ends. */
const offs = (vars: readonly string[]): string => vars.filter((v) => /^DcMotor/.test(DEVICES[v][0])).map((v) => (v === 'wheel' ? 'wheel.setVelocity(0);' : `${v}.setPower(0);`)).join('\n')
/** Around lines of the main loop, with the devices as fields so that methods beside it can use them. After the loop every motor is turned off. */
export function trips(vars: readonly string[], o: { fields?: string; start?: string; around?: readonly [string, string] } = {}): Rigged {
  const [a, b] = o.around ?? ['', '']
  return {
    level: 'class', robot: true,
    inside: [`@TeleOp class Go extends LinearOpMode {\n${vars.map((v) => `${DEVICES[v][0]} ${v};`).join('\n')}\nElapsedTime timer = new ElapsedTime();\n${o.fields ?? ''}\npublic void runOpMode() {\n${vars.map((v) => `${v} = hardwareMap.get(${DEVICES[v][0]}.class, "${DEVICES[v][1]}");`).join('\n')}\nwaitForStart();\ntimer.reset();\n${o.start ?? ''}\nwhile (opModeIsActive()) {\n${a}`, `${b}\n}\n${offs(vars)}\n}\n}`],
  }
}
