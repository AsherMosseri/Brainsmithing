import type { Rng } from '../../../engine/rng.ts'
import type { Code, Unit } from '../kit.ts'

// Two programs of about fifty lines. Each question shows one part of one of
// them to work on, and the rest below it.

interface Day { pen: number; laps: [number, number][] }
/** A race: laps with their time and the cones they knocked over, the race they're in, a scoreboard, and the day itself. */
const raceParts = ({ pen, laps }: Day) => ({
  Day: `class Day {\n  static void run() {\n    Race race = new Race();\n${laps.map(([t, c]) => `    race.add(${t}, ${c});`).join('\n')}\n    Board board = new Board(race);\n    System.out.println(board.line());\n  }\n}`,
  Board: 'class Board {\n  private final Race race;\n  Board(Race race) {\n    this.race = race;\n  }\n  String line() {\n    return race.best() + " best, " + race.clean() + " clean";\n  }\n}',
  Race: `class Race {\n  static final double PENALTY = ${pen};\n  private final ArrayList<Lap> laps = new ArrayList<>();\n  void add(double time, int cones) {\n    laps.add(new Lap(time, cones));\n  }\n  double best() {\n    double best = laps.get(0).total();\n    for (Lap lap : laps) {\n      best = Math.min(best, lap.total());\n    }\n    return best;\n  }\n  int clean() {\n    int count = 0;\n    for (Lap lap : laps) {\n      if (lap.clean()) { count++; }\n    }\n    return count;\n  }\n}`,
  Lap: 'class Lap {\n  private final double time;\n  private final int cones;\n  Lap(double time, int cones) {\n    this.time = time;\n    this.cones = cones;\n  }\n  double total() {\n    return time + cones * Race.PENALTY;\n  }\n  boolean clean() {\n    return cones == 0;\n  }\n}',
})
type RaceName = keyof ReturnType<typeof raceParts>
/** One part to work on, with a change made in it, and the others below. */
function race(day: Day, part: RaceName, from: string, to: string): Pick<Code, 'level' | 'code' | 'parts' | 'run'> {
  const all = raceParts(day)
  return { level: 'class', code: swap(all[part], from, to), parts: (Object.keys(all) as RaceName[]).filter((k) => k !== part).map((k) => ({ title: `${k}.java`, code: all[k] })), run: 'Day.run();' }
}
interface Match { slow: number; power: number; button: string }
/** A TeleOp with a class for its drive and one for its intake. */
const matchParts = ({ slow, power, button }: Match) => ({
  Match: `@TeleOp\npublic class Match extends LinearOpMode {\n  @Override\n  public void runOpMode() {\n    Drive drive = new Drive(hardwareMap);\n    Intake intake = new Intake(hardwareMap);\n    waitForStart();\n    while (opModeIsActive()) {\n      drive.slow(gamepad1.left_bumper);\n      drive.go(-gamepad1.left_stick_y, gamepad1.right_stick_x);\n      intake.button(gamepad1.${button});\n    }\n  }\n}`,
  Drive: `class Drive {\n  private final DcMotor left;\n  private final DcMotor right;\n  private double limit = 1;\n  Drive(HardwareMap map) {\n    left = map.get(DcMotor.class, "left_drive");\n    right = map.get(DcMotor.class, "right_drive");\n  }\n  void slow(boolean on) {\n    limit = on ? ${slow} : 1;\n  }\n  void go(double forward, double turn) {\n    left.setPower(hold(forward + turn));\n    right.setPower(hold(forward - turn));\n  }\n  private double hold(double power) {\n    return Range.clip(power, -limit, limit);\n  }\n}`,
  Intake: `class Intake {\n  private final DcMotor motor;\n  private boolean on;\n  private boolean before;\n  Intake(HardwareMap map) {\n    motor = map.get(DcMotor.class, "intake");\n  }\n  void button(boolean now) {\n    if (now && !before) { on = !on; }\n    before = now;\n    motor.setPower(on ? ${power} : 0);\n  }\n}`,
})
type MatchName = keyof ReturnType<typeof matchParts>
function match(m: Match, part: MatchName, from: string, to: string): Pick<Code, 'level' | 'robot' | 'code' | 'parts' | 'run' | 'given' | 'cases' | 'says'> {
  const all = matchParts(m), b = m.button
  return {
    level: 'class', robot: true, code: swap(all[part], from, to), parts: (Object.keys(all) as MatchName[]).filter((k) => k !== part).map((k) => ({ title: `${k}.java`, code: all[k] })),
    given: 'int bumper', cases: ['0', '1'], says: [`the stick up, a little turn, ${b} pressed twice, then the stick down`, `the same, with the left bumper held`],
    run: `Sim.at(0, "left_stick_y=-1"); Sim.at(0, "left_bumper=" + bumper); Sim.at(200, "${b}=1"); Sim.at(320, "${b}=0"); Sim.at(440, "right_stick_x=0.5"); Sim.at(700, "${b}=1"); Sim.at(900, "left_stick_y=1"); Sim.motor("left_drive"); Sim.motor("right_drive"); Sim.motor("intake"); Sim.run(new Match(), 1200);`,
  }
}
function swap(code: string, from: string, to: string): string {
  if (code.split(from).length !== 2) throw new Error(`not there once: ${from}`)
  return code.replace(from, () => to)
}
/** Two or three laps: the fastest by the clock has cones, and isn't always the best with them counted. */
function day(r: Rng): Day {
  const pen = r.pick([2, 3, 5]), a = r.int(30, 34), b = a - r.int(1, 7), c = r.int(1, 2)
  return { pen, laps: r.shuffle([[a, 0], [b, c], ...(r.bool() ? [[a + r.int(1, 5), r.int(0, 1)] as [number, number]] : [])] as [number, number][]) }
}
/** Three laps with the best in the middle, so neither the first nor the last passes for it. The last is the fastest by the clock. */
function between(r: Rng): Day {
  const pen = r.pick([2, 3, 5]), t = r.int(27, 31), c = r.int(0, 1)
  return { pen, laps: [[t + c * pen + r.int(1, 3), 0], [t, c], [t - 1, 2]] }
}
/** A lap's time with its cones counted, as Java prints it. */
const total = (d: Day, i: number): string => `${d.laps[i][0] + d.laps[i][1] * d.pen}.0`
const tele = (r: Rng): Match => ({ slow: r.pick([0.2, 0.25, 0.3, 0.4]), power: r.pick([0.6, 0.7, 0.8, 0.9]), button: r.pick(['a', 'b', 'x', 'y']) })
/** What the day prints, for a question's words. */
const best = (d: Day): string => `${Math.min(...d.laps.map(([t, c]) => t + c * d.pen))}.0`
const told = (d: Day): string => d.laps.map(([t, c]) => `${t} s with ${c === 0 ? 'no cones' : c === 1 ? '1 cone' : `${c} cones`}`).join(', ')

export const U16: Unit = {
  title: 'Reading a bigger program',
  skills: [
    {
      id: 'cs.java.who-calls', title: 'What calls what',
      idea: 'Don’t read a bigger program from top to bottom. Begin where it begins: `runOpMode`, or the line that sets it all off. At each call:\n- Ask which object it’s on.\n- Go to that method in that object’s class, and read it.\n- Come back to the line after the call.\nA method’s name says what it should do. The lines inside are what happens.',
      hint: 'Which object is it called on? Go to that class, find the method, and come back.',
      example: { ...race({ pen: 2, laps: [[31, 0], [28, 2]] }, 'Day', 'class Day', 'class Day'), notes: ['', 'It begins here.', 'An empty race.', 'Into Race.add, which makes a Lap and puts it in the list.', 'And again: 28 seconds, with 2 cones knocked over.', 'The board is handed the same race.', 'Into Board.line. That calls race.best, which calls lap.total for each lap: 31, and 28 + 2 * 2.', '', ''] },
      make: {
        blank: [
          (r) => { const m = tele(r); return { ask: `Each press of \`${m.button}\` should turn the intake on or off. Fill in the blank with the call.`, ...match(m, 'Match', `intake.button(gamepad1.${m.button});`, `intake.«button(gamepad1.${m.button})»;`), look: 'Intake has one method besides its constructor. See what it’s handed.' } },
          (r) => { const d = day(r); return { ask: `For laps of ${told(d)}, the board should start with ${best(d)}. Fill in the blank with the call.`, ...race(d, 'Board', 'race.best()', 'race.«best()»'), look: 'race is a Race, so the method is in Race.java.' } },
        ],
        order: [
          (r) => { const d = day(r); return { ask: 'Put the lines of `Day` in order: a race, its laps in the order they’re in here, a board for it, and what the board says. Fill in the blank.', ...orderDay(d), look: 'The board needs a race, and the race needs its laps before anyone asks for the best.' } },
        ],
        write: [
          (r) => { const m = tele(r); return { ask: 'The robot should go slowly while the left bumper is held on the first gamepad. Write the missing line. One of `drive`’s methods does the rest.', ...match(m, 'Match', 'drive.slow(gamepad1.left_bumper);', '«drive.slow(gamepad1.left_bumper);»') } },
          (r) => { const d = day(r), [t, c] = d.laps.reduce((x, y) => (y[0] + y[1] * d.pen < x[0] + x[1] * d.pen ? y : x)); return { ask: `Write the missing line: the race gets a lap of ${t} seconds with ${c === 1 ? '1 cone' : `${c || 'no'} cones`}.`, ...race(d, 'Day', `race.add(${t}, ${c});`, `«race.add(${t}, ${c});»`), look: 'Race has a method for it. Its first line says what it’s handed, and in which order.' } },
          (r) => { const d = day(r); return { ask: `For laps of ${told(d)}, the board should say ${best(d)} best and how many were clean. Write the line inside \`line\`, with the text as in ${best(d)} best, 1 clean.`, ...race(d, 'Board', 'return race.best() + " best, " + race.clean() + " clean";', '«return race.best() + " best, " + race.clean() + " clean";»'), look: 'Two calls on race, with text between them and after them.' } },
        ],
        fix: [
          (r) => { const m = tele(r); return { ask: 'Pushing the stick up makes the robot spin. Fix the line that’s wrong.', ...match(m, 'Match', 'drive.go(-gamepad1.left_stick_y, gamepad1.right_stick_x);', '«drive.go(-gamepad1.left_stick_y, gamepad1.right_stick_x);¦drive.go(gamepad1.right_stick_x, -gamepad1.left_stick_y);»'), why: 'Drive.go takes forward first and turn second. The call had them the other way round, and both are doubles, so Java said nothing.' } },
          (r) => { const d = day(r); return { ask: `It should say how many laps were clean, and it says ${d.laps.length} for ${told(d)}. Fix the line that’s wrong.`, ...race(d, 'Race', 'if (lap.clean()) { count++; }', '«if (lap.clean()) { count++; }¦if (lap.total() > 0) { count++; }»'), why: 'Every lap’s total is above 0, so all of them counted. Lap has a method that asks the right question.' } },
        ],
        says: [
          (r) => { const d = day(r); return { ask: 'What does this print when `Day.run` is called?', ...race(d, 'Day', 'class Day', 'class Day'), why: `Each cone adds ${d.pen}. The best is the smallest total, not the smallest time.` } },
        ],
      },
    },
    {
      id: 'cs.java.where-from', title: 'Where a value comes from',
      idea: 'To find out why a number is what it is, go backward. From the line that uses it, find the last line that set it, then what that line was made from. A field can be set in several places, so look for each one. You’re done when you reach a number that someone typed, a sensor, or a stick.',
      hint: 'Go backward: who set it last, and from what?',
      example: { ...match({ slow: 0.3, power: 0.8, button: 'a' }, 'Drive', 'class Drive', 'class Drive'), notes: ['', '', '', 'limit is set here, once,', '', '', '', '', '', 'and here, on every trip round the loop. on is the left bumper, from Match.', '', '', 'Why is this 0.3? hold gave it back.', '', '', '', 'And hold got it from limit. So the 0.3 is the bumper’s doing, not the stick’s.', '', ''] },
      make: {
        blank: [
          (r) => { const pen = r.pick([4, 6, 7, 8]), t = r.int(30, 38), n: Day = { pen, laps: [[t, 0], [t - 9, 1]] }; return { ask: `A cone now costs ${pen} seconds. Fill in the blank in the one place that has to change.`, ...race(n, 'Race', `PENALTY = ${pen}`, `PENALTY = «${pen}»`), look: 'Lap.total uses the name, so it needs nothing.' } },
          (r) => { const m = tele(r); return { ask: `With the left bumper held, both wheels should run at ${m.slow} at most. Fill in the blank.`, ...match(m, 'Drive', `on ? ${m.slow} : 1`, `on ? «${m.slow}» : 1`), look: 'hold uses limit for both wheels, and this line sets it: first when on is true.' } },
        ],
        write: [
          (r) => { const d = day(r); return { ask: `For laps of ${told(d)}, the best comes to ${best(d)}. Write the line in \`total\`: the time, and \`Race.PENALTY\` for each cone.`, ...race(d, 'Lap', 'return time + cones * Race.PENALTY;', '«return time + cones * Race.PENALTY;»') } },
          (r) => { const m = tele(r); return { ask: `Write the line in \`hold\`: it gives back \`power\`, held between minus \`limit\` and \`limit\`. In slow mode that’s ${m.slow}.`, ...match(m, 'Drive', 'return Range.clip(power, -limit, limit);', '«return Range.clip(power, -limit, limit);»') } },
          (r) => { const d = between(r); return { ask: `The best for ${told(d)} should be ${best(d)}. Write the line in \`best\`’s loop that keeps the smaller of \`best\` and this lap’s total.`, ...race(d, 'Race', 'best = Math.min(best, lap.total());', '«best = Math.min(best, lap.total());»'), look: 'Math has a method for the smaller of two. What it gives back has to be stored.' } },
        ],
        fix: [
          (r) => { const d = day(r), t = Math.min(...d.laps.map((x) => x[0])), all = d.laps.length; return { ask: `For ${told(d)}, it says ${t}.0 best, ${all} clean. The cones got lost on the way. Fix the line that’s wrong.`, ...race(d, 'Race', 'laps.add(new Lap(time, cones));', '«laps.add(new Lap(time, cones));¦laps.add(new Lap(time, 0));»'), why: 'Lap.total was right about what it had: 0 cones. Going back, Lap got the 0 from its constructor, and that got it from here.' } },
          (r) => { const m = tele(r); return { ask: `Turning does nothing: both wheels always get the same power. In slow mode that’s ${m.slow}. Fix the line that’s wrong.`, ...match(m, 'Drive', 'right.setPower(hold(forward - turn));', '«right.setPower(hold(forward - turn));¦right.setPower(hold(forward + turn));»'), why: 'hold and limit treat both wheels alike. The two only part here, where turn is added on one side and taken off on the other.' } },
          (r) => { const m = tele(r); return { ask: `The intake should run at ${m.power}, and it crawls at ${(m.power / 10).toFixed(2)}. Fix the line that’s wrong.`, ...match(m, 'Intake', `on ? ${m.power} : 0`, `«on ? ${m.power} : 0¦on ? ${(m.power / 10).toFixed(2)} : 0»`), why: 'Nothing between this line and the motor changes the number, so it was typed wrong here.' } },
        ],
        says: [
          (r) => { const d = day(r), was = d.laps.map(([t, c]) => [t, c ? c + 1 : 0] as [number, number]); return { ask: `PENALTY is ${d.pen} here. What does this print when \`Day.run\` is called?`, ...race({ ...d, laps: was }, 'Day', 'class Day', 'class Day'), why: 'Go back from best: it’s the smallest total, a total is the time and the cones’ seconds, and those come from here.' } },
        ],
      },
    },
    {
      id: 'cs.java.what-if', title: 'If this line went',
      idea: 'To see what a line is for, take it out in your head. What does it change: a variable, a field, a motor, the screen? Then find who reads that afterward, and follow it to something you’d notice. If nobody reads it, it does nothing. It works the other way too: from what you notice to the line that’s missing.',
      hint: 'What does it change, who reads that later, and what would you see?',
      example: { ...match({ slow: 0.3, power: 0.8, button: 'a' }, 'Intake', 'class Intake', 'class Intake'), notes: ['', '', '', '', '', 'Without this Java won’t compile it: a final field has to be filled in the constructor.', '', '', 'Without this on never changes, so the intake never starts.', 'Without this before stays false. Every trip looks like a fresh press while the button is down, and the intake stutters.', 'Without this on changes and nobody hears of it: the motor stays still.', '', ''] },
      make: {
        blank: [
          (r) => { const m = tele(r); return { ask: `Holding \`${m.button}\` makes the intake stutter, because \`before\` never changes. Fill in the blank with what it should become.`, ...match(m, 'Intake', 'before = now;', 'before = «now»;'), look: 'On the next trip round, before should say what the button was on this one.' } },
          (r) => { const d = day(r); return { ask: `With nothing in these braces, the board shows ${best(d)} and 0 clean for ${told(d)}. Fill in the blank to bring the count back.`, ...race(d, 'Race', 'if (lap.clean()) { count++; }', 'if (lap.clean()) { «count++;» }'), look: 'What’s given back at the end is count, and it began at 0.' } },
        ],
        order: [
          (r) => { const m = tele(r); return { ask: `Put the lines of \`button\` in order. In the wrong order, \`${m.button}\` never does anything. The intake runs at ${m.power}. Fill in the blank.`, ...orderButton(m), look: 'before may only be written over after the if has asked about it. The motor comes last, once on is settled.' } },
        ],
        write: [
          (r) => { const m = tele(r); return { ask: `A line is missing. While \`${m.button}\` is held, the intake stutters on and off. Write the line.`, ...match(m, 'Intake', 'before = now;', '«before = now;»'), look: 'Which field is asked about, and never given a value?' } },
          (r) => { const d = day(r); return { ask: `A line is missing. With laps of ${told(d)}, it stops with an IndexOutOfBoundsException. Write the line.`, ...race(d, 'Race', 'laps.add(new Lap(time, cones));', '«laps.add(new Lap(time, cones));»'), look: 'best starts with the first lap in the list, and there isn’t one. Who should have put it there?' } },
          (r) => { const m = tele(r); return { ask: `A line is missing. The robot drives, slows down and turns as it should, and \`${m.button}\` does nothing. Write the line.`, ...match(m, 'Match', `intake.button(gamepad1.${m.button});`, `«intake.button(gamepad1.${m.button});»`), look: 'The intake is made and never used.' } },
        ],
        fix: [
          (r) => { const m = tele(r); return { ask: `Someone turned a line into a comment, and now the left bumper does nothing. It should hold the wheels to ${m.slow}. Fix the line.`, ...match(m, 'Match', 'drive.slow(gamepad1.left_bumper);', '«drive.slow(gamepad1.left_bumper);¦// drive.slow(gamepad1.left_bumper);»'), why: 'It was the only line that told the drive about the bumper, so limit stayed at 1.' } },
          (r) => { const m = tele(r); return { ask: `\`${m.button}\` turns the intake on, and the motor never hears of it. It should get ${m.power}. Fix the line that’s wrong.`, ...match(m, 'Intake', `motor.setPower(on ? ${m.power} : 0);`, `«motor.setPower(on ? ${m.power} : 0);¦double power = on ? ${m.power} : 0;»`), why: 'It worked out the number and put it in a variable that nobody reads.' } },
          (r) => { const d = between(r); return { ask: `For ${told(d)}, the best should be ${best(d)}, and it comes out as ${total(d, 0)}. Fix the line that’s wrong.`, ...race(d, 'Race', 'best = Math.min(best, lap.total());', '«best = Math.min(best, lap.total());¦Math.min(best, lap.total());»'), why: 'It worked out the smaller one, and nothing stored it. The line might as well not have been there.' } },
        ],
        says: [
          (r) => { const d = day(r), out = r.int(0, d.laps.length - 1), [t, c] = d.laps[out]; return { ask: 'One line has been turned into a comment, so Java skips it. What does this print when `Day.run` is called?', ...race(d, 'Day', `race.add(${t}, ${c});`, `// race.add(${t}, ${c});`), why: `The lap of ${t} seconds never got into the list, so neither number knows of it.` } },
        ],
      },
    },
  ],
}

/** The lines of Day.run to put in order, with the class around them out of sight. */
function orderDay(d: Day): Pick<Code, 'level' | 'code' | 'parts' | 'run' | 'inside'> {
  const x = race(d, 'Day', 'class Day', 'class Day'), body = x.code.split('\n').slice(2, -2).map((l) => l.trim())
  return { ...x, inside: ['class Day {\nstatic void run() {', '}\n}'], code: body.join('\n').replace('new Board(race)', 'new Board(«race»)') }
}
/** The lines of Intake.button to put in order. */
function orderButton(m: Match): Pick<Code, 'level' | 'robot' | 'code' | 'parts' | 'run' | 'inside' | 'given' | 'cases' | 'says'> {
  const x = match(m, 'Intake', 'class Intake', 'class Intake'), all = x.code.split('\n')
  return { ...x, inside: [all.slice(0, 7).join('\n'), '}'], code: all.slice(7, -1).map((l) => l.trim()).join('\n').replace(`${m.power}`, `«${m.power}»`) }
}
