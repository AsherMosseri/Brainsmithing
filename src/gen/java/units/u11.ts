import type { Rng } from '../../../engine/rng.ts'
import { some, type Code, type Draft, type Unit } from '../kit.ts'

/** The robot in these problems: its devices, by the names in its configuration. */
const setUp = (...names: string[]) => names.map((n) => `Sim.${/claw|wrist|gate/.test(n) ? 'servo' : 'motor'}("${n}");`).join(' ')
const runs = (cls: string, ms: number, ...names: string[]) => `${setUp(...names)} Sim.run(new ${cls}(), ${ms});`

const DEVICE: Record<string, string> = { left: 'left_drive', right: 'right_drive', arm: 'arm', claw: 'claw', intake: 'intake', lift: 'lift' }
/** Code that goes inside the loop of a LinearOpMode whose devices are already set up. `fields` are lines above runOpMode; `before`, lines just before the loop. */
function inLoop(vars: readonly string[], o: { fields?: string; before?: string; ms?: number } = {}): Pick<Code, 'level' | 'inside' | 'robot'> & { run: string } {
  const type = (v: string) => (v === 'claw' ? 'Servo' : 'DcMotor')
  return {
    level: 'class', robot: true,
    inside: [`@TeleOp class Drive extends LinearOpMode {\n${o.fields ?? ''}\npublic void runOpMode() {\n${vars.map((v) => `${type(v)} ${v} = hardwareMap.get(${type(v)}.class, "${DEVICE[v]}");`).join('\n')}\nwaitForStart();\n${o.before ?? ''}\nwhile (opModeIsActive()) {`, '}\n}\n}'],
    run: runs('Drive', o.ms ?? 1000, ...vars.map((v) => DEVICE[v])),
  }
}
const at = (ms: number, press: string) => `Sim.at(${ms}, ${press});`
const pow = (r: Rng) => r.pick([0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8])
const BUTTONS = ['a', 'b', 'x', 'y', 'left_bumper', 'right_bumper', 'dpad_up', 'dpad_down'] as const

const UNIT: Unit = {
  title: 'FTC robot code',
  skills: [
    {
      id: 'cs.java.linear-opmode', title: 'The shape of a LinearOpMode',
      idea: 'A LinearOpMode is one method that runs top to bottom. @TeleOp or @Autonomous above the class puts it on the Driver Station’s list. In runOpMode(), first get the hardware ready, then call waitForStart(), which holds everything until the driver presses start. After that, while (opModeIsActive()) repeats until stop is pressed. Nothing should move before waitForStart().',
      hint: 'Set up, waitForStart(), then while (opModeIsActive()).',
      example: { level: 'class', robot: true, code: '@TeleOp(name = "Spin")\npublic class Spin extends LinearOpMode {\n  @Override\n  public void runOpMode() {\n    DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n    waitForStart();\n    while (opModeIsActive()) {\n      arm.setPower(0.4);\n    }\n  }\n}', notes: ['Lists it under TeleOp, with this name.', 'Builds on the SDK’s own class.', 'runOpMode is one the SDK asks for.', 'Everything happens in here.', 'Setting up comes first.', 'Holds here until start is pressed.', 'Round and round until stop.', '', '', '', ''], run: runs('Spin', 1000, 'arm') },
      make: {
        blank: [
          (r) => { const p = pow(r); return { ask: 'The motor should not turn until the driver presses start. Fill in the blank.', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends LinearOpMode {\n  public void runOpMode() {\n    DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n    «waitForStart()»;\n    while (opModeIsActive()) {\n      arm.setPower(${p});\n    }\n  }\n}`, run: runs('Go', 1000, 'arm'), look: 'The method’s name says just what it does.' } },
          (r) => { const p = pow(r); return { ask: 'Keep going until stop is pressed. Fill in the blank with the loop’s question.', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends LinearOpMode {\n  public void runOpMode() {\n    DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n    waitForStart();\n    while («opModeIsActive()») {\n      arm.setPower(${p});\n    }\n    arm.setPower(0);\n  }\n}`, run: runs('Go', 1000, 'arm'), look: 'It asks whether the OpMode is active. It’s a method, so it ends in ( ).' } },
        ],
        order: [
          (r) => { const p = pow(r); return { ask: 'Put these lines of runOpMode in order: get the motor, wait, then run it until stop. Fill in the blank.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n«waitForStart()»;\nwhile (opModeIsActive()) {\narm.setPower(${p});\n}`, run: runs('Go', 1000, 'arm'), look: 'Setting up goes before the wait, and moving goes after it.' } },
        ],
        write: [
          (r) => { const n = r.pick(['Drive', 'Practice', 'ArmTest', 'Scoring']); return { ask: `Write the first line of a public class named ${n} that builds on LinearOpMode. End it with the {.`, level: 'class', robot: true, code: `@TeleOp\n«public class ${n} extends LinearOpMode {»\n  @Override\n  public void runOpMode() {\n    DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n    waitForStart();\n    arm.setPower(0.5);\n    sleep(500);\n  }\n}`, run: runs(n, 1000, 'arm') } },
          (r) => { const p = pow(r); return { ask: 'Write the first line of the loop: go round until the driver presses stop. End it with the {.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nwaitForStart();\n«while (opModeIsActive()) {»\n  arm.setPower(${p});\n}\narm.setPower(-0.1);`, run: runs('Go', 1000, 'arm') } },
        ],
        fix: [
          (r) => { const p = pow(r); return { ask: 'This arm moves before the match starts. Fix the line that’s wrong.', level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n«arm.setPower(0);¦arm.setPower(${p});»\nwaitForStart();\narm.setPower(${p});\nsleep(1000);`, run: runs('Go', 1000, 'arm'), why: 'Everything above waitForStart() runs as soon as init is pressed.' } },
          (r) => { const p = pow(r); return { ask: 'The stick is read once, and then never again. Fix the line that’s wrong.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nwaitForStart();\n«while (opModeIsActive()) {¦if (opModeIsActive()) {»\n  arm.setPower(gamepad1.right_stick_x);\n  sleep(20);\n}`, given: 'double x', cases: [`${p}`], says: [`the right stick pushed to ${p} after half a second`], run: `${at(500, '"right_stick_x=" + x')} ${runs('Go', 1000, 'arm')}`, why: 'An if asks once. Driving needs the sticks read over and over.' } },
        ],
      },
    },
    {
      id: 'cs.java.iterative-opmode', title: 'The shape of an OpMode',
      idea: 'A plain OpMode has no loop of its own. The SDK calls your methods: init() once when init is pressed, and loop() again and again after start, many times a second. So never write a while loop or a sleep inside loop(): it has to finish quickly. Anything that must last from one call to the next is a field, not a variable inside loop().',
      hint: 'init() once, loop() again and again. What has to last is a field.',
      example: { level: 'class', robot: true, code: '@TeleOp\npublic class Tick extends OpMode {\n  DcMotor arm;\n  int rounds = 0;\n  @Override\n  public void init() {\n    arm = hardwareMap.get(DcMotor.class, "arm");\n  }\n  @Override\n  public void loop() {\n    rounds++;\n    arm.setPower(rounds > 25 ? 0.5 : 0);\n  }\n}', notes: ['', 'OpMode, not LinearOpMode.', 'Fields, so both methods can reach them.', 'Keeps its value between calls.', '', 'Once, when init is pressed.', 'Fills the field. No type in front, or it would be a new variable.', '', '', 'Called over and over after start.', 'One more call has happened.', 'Starts after 25 calls.', '', ''], run: runs('Tick', 1000, 'arm') },
      make: {
        blank: [
          (r) => { const p = pow(r); return { ask: 'This method runs once, before start. Fill in the blank with its name and ( ).', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends OpMode {\n  DcMotor lift;\n  @Override\n  public void «init()» {\n    lift = hardwareMap.get(DcMotor.class, "lift");\n  }\n  @Override\n  public void loop() {\n    lift.setPower(${p});\n  }\n}`, run: runs('Go', 1000, 'lift'), look: 'It’s named after the button on the Driver Station that’s pressed first.' } },
          (r) => { const k = r.int(10, 30); return { ask: 'count has to go up by one on every call and keep its value. Fill in the blank with the line that makes it.', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends OpMode {\n  DcMotor lift;\n  «int count = 0;»\n  public void init() {\n    lift = hardwareMap.get(DcMotor.class, "lift");\n  }\n  public void loop() {\n    count++;\n    lift.setPower(count > ${k} ? 0.5 : 0.1);\n  }\n}`, run: runs('Go', 1000, 'lift'), look: 'An int that starts at 0. Being up here is what makes it last.' } },
        ],
        order: [
          (r) => { const p = pow(r); return { ask: 'Put these in order: the field, then init, then loop. Fill in the blank.', level: 'class', robot: true, inside: ['@TeleOp class Go extends OpMode {', '}'], code: `DcMotor lift;\npublic void init() {\nlift = «hardwareMap.get(DcMotor.class, "lift")»;\n}\npublic void loop() {\nlift.setPower(${p});\n}`, run: runs('Go', 1000, 'lift'), look: 'The blank gets the motor by its name, lift.' } },
        ],
        write: [
          (r) => { const p = pow(r); return { ask: 'Write the first line of the method the SDK calls over and over after start. End it with the {.', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends OpMode {\n  DcMotor lift;\n  public void init() {\n    lift = hardwareMap.get(DcMotor.class, "lift");\n  }\n  @Override\n  «public void loop() {»\n    lift.setPower(${p});\n  }\n}`, run: runs('Go', 1000, 'lift') } },
          (r) => { const n = r.pick(['Drive', 'Practice', 'ArmTest', 'Scoring']); return { ask: `Write the first line of a public class named ${n} that builds on OpMode. End it with the {.`, level: 'class', robot: true, code: `@TeleOp\n«public class ${n} extends OpMode {»\n  DcMotor lift;\n  public void init() {\n    lift = hardwareMap.get(DcMotor.class, "lift");\n  }\n  public void loop() {\n    lift.setPower(0.5);\n  }\n}`, run: runs(n, 1000, 'lift') } },
        ],
        fix: [
          (r) => { const p = pow(r); return { ask: 'This stops with an error once loop runs. Fix the line that’s wrong.', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends OpMode {\n  DcMotor lift;\n  public void init() {\n    «lift = hardwareMap.get(DcMotor.class, "lift");¦DcMotor lift = hardwareMap.get(DcMotor.class, "lift");»\n  }\n  public void loop() {\n    lift.setPower(${p});\n  }\n}`, run: runs('Go', 1000, 'lift'), why: 'With DcMotor in front it made a second variable, gone at the end of init. The field was still null.' } },
          (r) => { const p = pow(r); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'class', robot: true, code: `@TeleOp\npublic class Go extends OpMode {\n  DcMotor lift;\n  public void init() {\n    lift = hardwareMap.get(DcMotor.class, "lift");\n  }\n  @Override\n  «public void loop() {¦void loop() {»\n    lift.setPower(${p});\n  }\n}`, run: runs('Go', 1000, 'lift'), why: 'loop is public in OpMode, so your version has to be public as well.' } },
        ],
      },
    },
    {
      id: 'cs.java.hardware-map', title: 'Getting a device',
      idea: 'hardwareMap.get(DcMotor.class, "left_drive") finds a device by the name it was given in the robot’s configuration. First comes the kind of device with .class, then the name in quotes. The name has to match exactly, capitals and all, or the OpMode stops with an error. Do it once, while setting up, and keep the result in a variable.',
      hint: 'hardwareMap.get(Kind.class, "name exactly as in the configuration").',
      example: { level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', 'waitForStart();\narm.setPower(0.2);\nclaw.setPosition(0.6);\nsleep(500);\n}\n}'], code: 'DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nServo claw = hardwareMap.get(Servo.class, "claw");', notes: ['A motor, by the name arm.', 'A servo, by the name claw. Both sides say what kind it is.'], run: runs('Go', 500, 'arm', 'claw') },
      make: {
        blank: [
          (r) => { const [v, n] = r.pick([['left', 'left_drive'], ['lift', 'lift_motor'], ['arm', 'armMotor'], ['spinner', 'intake']]); return { ask: `In the configuration this motor is named ${n}. Fill in the blank.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `DcMotor ${v} = hardwareMap.get(DcMotor.class, «"${n}"»);\nwaitForStart();\n${v}.setPower(0.5);\nsleep(400);`, run: `Sim.motor("${n}"); Sim.run(new Go(), 1000);`, look: 'It’s text, exactly as in the configuration.' } },
          (r) => { const n = r.pick(['claw', 'wrist', 'gate']), p = r.pick([0.2, 0.7, 0.9]); return { ask: `${n} is a servo. Fill in the blank with what get is handed first.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `Servo ${n} = hardwareMap.get(«Servo.class», "${n}");\nwaitForStart();\n${n}.setPosition(${p});\nsleep(400);`, run: runs('Go', 1000, n), look: 'The kind of device, then a dot and a word.' } },
        ],
        order: [
          (r) => { const n = r.pick(['claw', 'wrist', 'gate']), p = r.pick([0.2, 0.7, 0.9]); return { ask: `Put these in order: get the servo, wait for start, move it. Fill in the blank.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `Servo ${n} = hardwareMap.«get(Servo.class, "${n}")»;\nwaitForStart();\n${n}.setPosition(${p});\nsleep(400);`, run: runs('Go', 1000, n), look: 'The device has to be found before it can be told anything.' } },
        ],
        write: [
          (r) => { const [v, n] = r.pick([['left', 'left_drive'], ['right', 'right_drive'], ['lift', 'lift'], ['arm', 'arm']]); return { ask: `Write one line that makes a DcMotor named ${v}, for the motor whose name in the configuration is ${n}.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `«DcMotor ${v} = hardwareMap.get(DcMotor.class, "${n}");»\nwaitForStart();\n${v}.setPower(0.3);\nsleep(400);`, run: `Sim.motor("${n}"); Sim.run(new Go(), 1000);` } },
          (r) => { const n = r.pick(['claw', 'wrist', 'gate']); return { ask: `The field ${n} is a Servo. Write the line in init that fills it. Its name in the configuration is ${n} too.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends OpMode {', '}'], code: `Servo ${n};\npublic void init() {\n  «${n} = hardwareMap.get(Servo.class, "${n}");»\n}\npublic void loop() {\n  ${n}.setPosition(0.4);\n}`, run: runs('Go', 1000, n) } },
        ],
        fix: [
          (r) => { const [v, n, bad] = r.pick([['left', 'left_drive', 'leftDrive'], ['lift', 'lift', 'Lift'], ['arm', 'arm_motor', 'arm motor']]); return { ask: `In the configuration it’s ${n}, and this stops with an error. Fix the line that’s wrong.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `«DcMotor ${v} = hardwareMap.get(DcMotor.class, "${n}");¦DcMotor ${v} = hardwareMap.get(DcMotor.class, "${bad}");»\nwaitForStart();\n${v}.setPower(0.3);\nsleep(400);`, run: `Sim.motor("${n}"); Sim.run(new Go(), 1000);`, why: 'The name is only text to Java, so it can’t warn you. The robot finds out when the line runs.' } },
          (r) => { const p = pow(r); return { ask: 'This stops with an error as soon as the OpMode is made. The motor should be found in init. Fix the field’s line.', level: 'class', robot: true, inside: ['@TeleOp class Go extends OpMode {', '}'], code: `«DcMotor arm;¦DcMotor arm = hardwareMap.get(DcMotor.class, "arm");»\npublic void init() {\n  arm = hardwareMap.get(DcMotor.class, "arm");\n}\npublic void loop() {\n  arm.setPower(${p});\n}`, run: runs('Go', 1000, 'arm'), why: 'Fields are filled while the object is being made. The SDK hands over hardwareMap only after that, so it was still null.' } },
        ],
      },
    },
    {
      id: 'cs.java.motor', title: 'Motor power and direction',
      idea: 'setPower takes a double from -1.0 to 1.0: 1 is full speed one way, -1 full speed the other, and 0 stops. A motor keeps its last power until it’s told something else. On most drivetrains the two sides face opposite ways, so one side gets setDirection(DcMotor.Direction.REVERSE) while setting up. After that, the same power drives both sides the same way.',
      hint: 'setPower from -1.0 to 1.0, and setDirection(DcMotor.Direction.REVERSE) once for the side that faces the other way.',
      example: { level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nDcMotor right = hardwareMap.get(DcMotor.class, "right_drive");', '}\n}'], code: 'left.setDirection(DcMotor.Direction.REVERSE);\nwaitForStart();\nleft.setPower(0.5);\nright.setPower(0.5);\nsleep(1000);\nleft.setPower(0);\nright.setPower(0);', notes: ['Turns this side’s idea of forward around.', '', 'Half power, both sides.', '', 'Waits a second. The motors keep turning.', 'Stops one side,', 'and the other.'], run: runs('Go', 2000, 'left_drive', 'right_drive') },
      make: {
        blank: [
          (r) => { const p = pow(r); return { ask: `Run arm backward at ${p * 100 | 0}% power. Fill in the blank.`.replace('% power', ' percent power'), ...inLoop(['arm']), code: `arm.«setPower(-${p})»;`, look: 'Backward is below zero, and all the way is 1.' } },
          () => ({ ask: 'The left side faces the other way. Fill in the blank.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nDcMotor right = hardwareMap.get(DcMotor.class, "right_drive");', '}\n}'], code: 'left.setDirection(DcMotor.Direction.«REVERSE»);\nwaitForStart();\nleft.setPower(0.4);\nright.setPower(0.4);\nsleep(500);', run: runs('Go', 1000, 'left_drive', 'right_drive'), look: 'It’s an enum’s value, so it’s in capitals. The other one is FORWARD.' }),
        ],
        order: [
          (r) => { const p = pow(r), t = r.pick([500, 800, 1000, 1500]); return { ask: `Put these in order: after start, run arm at ${p} for ${t} ms, then stop it. Fill in the blank.`, level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");', '}\n}'], code: `waitForStart();\narm.setPower(${p});\nsleep(${t});\narm.setPower(«0»);`, run: runs('Go', 3000, 'arm'), look: 'sleep lets time pass while the motor keeps doing what it was last told.' } },
        ],
        write: [
          (r) => { const v = r.pick(['arm', 'lift', 'intake']), p = pow(r); return { ask: `Write one line that runs the motor ${v} forward at ${p} power.`, ...inLoop([v]), code: `«${v}.setPower(${p});»` } },
          (r) => { const v = r.pick(['left', 'right']); return { ask: `Write one line that turns the direction of the motor ${v} around.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nDcMotor right = hardwareMap.get(DcMotor.class, "right_drive");', '}\n}'], code: `«${v}.setDirection(DcMotor.Direction.REVERSE);»\nwaitForStart();\nleft.setPower(0.4);\nright.setPower(0.4);\nsleep(500);`, run: runs('Go', 1000, 'left_drive', 'right_drive') } },
        ],
        fix: [
          (r) => { const p = pow(r), n = Math.round(p * 100); return { ask: `Someone wanted ${n} percent power, and the arm runs flat out. Fix the line that’s wrong.`, ...inLoop(['arm']), code: `double power = 0;\n«power = ${p};¦power = ${n};»\narm.setPower(power);`, why: 'Full power is 1. Anything past that is treated as 1.' } },
          (r) => { const p = pow(r); return { ask: 'The robot should drive straight for a second and stop. One side never stops. Fix the line that’s wrong.', level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor left = hardwareMap.get(DcMotor.class, "left_drive");\nDcMotor right = hardwareMap.get(DcMotor.class, "right_drive");\nwaitForStart();', 'sleep(500);\n}\n}'], code: `left.setPower(${p});\nright.setPower(${p});\nsleep(1000);\nleft.setPower(0);\n«right.setPower(0);¦left.setPower(0);»`, run: runs('Go', 2000, 'left_drive', 'right_drive'), why: 'A motor keeps its last power until it hears otherwise.' } },
        ],
      },
    },
    {
      id: 'cs.java.sticks', title: 'Reading the sticks',
      idea: 'gamepad1.left_stick_y and the others are numbers from -1 to 1, read fresh on every trip round the loop. Up is negative: a stick pushed all the way up gives -1. So for "push up to go forward", put a minus sign in front: double drive = -gamepad1.left_stick_y;. Side to side is the way you’d expect, with right positive. They’re names of fields, so no ( ).',
      hint: 'A stick pushed up gives a negative y, so forward needs a minus sign.',
      example: { ...inLoop(['left', 'right']), given: 'double y, double x', cases: ['-0.5, 0.0', '-0.5, 0.25'], says: ['the left stick halfway up', 'the left stick halfway up, and the right one a little to the right'], code: 'double drive = -gamepad1.left_stick_y;\ndouble turn = gamepad1.right_stick_x;\nleft.setPower(drive + turn);\nright.setPower(drive - turn);', notes: ['Turns it around, so up is positive.', 'Right is already positive.', 'Turning right speeds this side up,', 'and slows this one down.'], run: `${at(0, '"left_stick_y=" + y')} ${at(0, '"right_stick_x=" + x')} ${runs('Drive', 1000, 'left_drive', 'right_drive')}` },
      make: {
        blank: [
          (r) => { const s = r.pick(['left', 'right']); return { ask: `Pushing the ${s} stick up should run the arm forward. Fill in the blank.`, ...inLoop(['arm']), given: 'double y', cases: ['-0.5', '1.0'], says: [`the ${s} stick halfway up`, `the ${s} stick all the way down`], code: `double power = «-gamepad1.${s}_stick_y»;\narm.setPower(power);`, run: `${at(0, `"${s}_stick_y=" + y`)} ${runs('Drive', 1000, 'arm')}`, look: 'Up reads as a negative number.' } },
          () => ({ ask: 'Mix driving and turning. Pushing right should speed the left side up and slow the right side down. Fill in the blank.', ...inLoop(['left', 'right']), given: 'double y, double x', cases: ['-0.5, 0.25', '0.0, -0.5'], says: ['drive at 0.5 and turn at 0.25', 'drive at 0 and turn at -0.5'], code: 'double drive = -gamepad1.left_stick_y;\ndouble turn = gamepad1.right_stick_x;\nleft.setPower(drive + turn);\nright.setPower(«drive - turn»);', run: `${at(0, '"left_stick_y=" + y')} ${at(0, '"right_stick_x=" + x')} ${runs('Drive', 1000, 'left_drive', 'right_drive')}`, look: 'It’s the same two numbers as the line above, with one sign changed.' }),
        ],
        order: [
          (r) => { const k = r.pick([2, 4]); return { ask: `Put these in order: read the left stick so up is positive, cut it to one part in ${k}, then give it to the arm. Fill in the blank.`, ...inLoop(['arm']), given: 'double y', cases: ['-1.0', '0.5'], says: ['the left stick all the way up', 'the left stick halfway down'], code: `double power = «-»gamepad1.left_stick_y;\npower = power / ${k};\narm.setPower(power);`, run: `${at(0, '"left_stick_y=" + y')} ${runs('Drive', 1000, 'arm')}`, look: 'One sign goes in the blank.' } },
        ],
        write: [
          (r) => { const s = r.pick(['left', 'right']); return { ask: `Write one line that makes a double named drive from the ${s} stick, positive when it’s pushed up.`, ...inLoop(['arm']), given: 'double y', cases: ['-0.5', '0.25'], says: [`the ${s} stick halfway up`, `the ${s} stick a little down`], code: `«double drive = -gamepad1.${s}_stick_y;»\narm.setPower(drive);`, run: `${at(0, `"${s}_stick_y=" + y`)} ${runs('Drive', 1000, 'arm')}` } },
          (r) => { const k = r.pick(['0.5', '0.25']); return { ask: `Write one line that runs the arm from the second driver’s right stick, side to side, at ${k} of what it says.`, ...inLoop(['arm']), given: 'double x', cases: ['1.0', '-0.5'], says: ['the second gamepad’s right stick all the way right', 'the second gamepad’s right stick halfway left'], code: `«arm.setPower(gamepad2.right_stick_x * ${k});»`, run: `${at(0, '"2.right_stick_x=" + x')} ${runs('Drive', 1000, 'arm')}`, look: 'The second driver holds gamepad2.' } },
        ],
        fix: [
          (r) => { const s = r.pick(['left', 'right']); return { ask: 'Pushing the stick up drives the robot backward. Fix the line that’s wrong.', ...inLoop(['left', 'right']), given: 'double y', cases: ['-0.75', '0.5'], says: ['the stick pushed up to -0.75', 'the stick pulled down to 0.5'], code: `«double drive = -gamepad1.${s}_stick_y;¦double drive = gamepad1.${s}_stick_y;»\nleft.setPower(drive);\nright.setPower(drive);`, run: `${at(0, `"${s}_stick_y=" + y`)} ${runs('Drive', 1000, 'left_drive', 'right_drive')}`, why: 'The gamepad counts up as negative.' } },
          () => ({ ask: 'Java won’t compile this. Fix the line that’s wrong.', ...inLoop(['arm']), given: 'double x', cases: ['0.5', '-1.0'], says: ['the stick halfway right', 'the stick all the way left'], code: '«double turn = gamepad1.right_stick_x;¦int turn = gamepad1.right_stick_x;»\narm.setPower(turn);', run: `${at(0, '"right_stick_x=" + x')} ${runs('Drive', 1000, 'arm')}`, why: 'A stick’s value has a fraction, and an int has no room for it.' }),
        ],
      },
    },
    {
      id: 'cs.java.buttons', title: 'Reading the buttons',
      idea: 'A button such as gamepad1.a or gamepad1.right_bumper is a boolean: true for as long as it’s held down. It’s a whole question by itself: if (gamepad1.a). Remember the else. A motor keeps its last power, so without a line that says 0, the arm goes on after the button is let go. A servo goes to a place instead: setPosition takes 0.0 to 1.0.',
      hint: 'A button is true while it’s held. Say what happens when it isn’t.',
      example: { ...inLoop(['arm', 'claw']), code: 'if (gamepad1.y) {\n  arm.setPower(0.6);\n} else if (gamepad1.a) {\n  arm.setPower(-0.3);\n} else {\n  arm.setPower(0);\n}\nif (gamepad1.left_bumper) claw.setPosition(0.8);', notes: ['While Y is held,', 'up.', 'While A is held,', 'down, slower.', 'With neither,', 'stop.', '', 'One press is enough: a servo stays where it’s sent.'], run: `${at(0, '"y=1"')} ${at(400, '"y=0"')} ${at(600, '"left_bumper=1"')} ${at(700, '"left_bumper=0"')} ${runs('Drive', 1000, 'arm', 'claw')}` },
      make: {
        blank: [
          (r) => { const b = r.pick(BUTTONS), p = pow(r); return { ask: `Run the arm while ${b} is held on the first gamepad. Fill in the blank with the question.`, ...inLoop(['arm']), code: `if («gamepad1.${b}») {\n  arm.setPower(${p});\n} else {\n  arm.setPower(0);\n}`, run: `${at(300, `"${b}=1"`)} ${at(700, `"${b}=0"`)} ${runs('Drive', 1000, 'arm')}`, look: 'It’s already true or false, so it needs nothing after it.' } },
          (r) => { const [a, b] = some(r, 2, 1, 9).map((x) => x / 10), k = r.pick(['x', 'b']); return { ask: `Holding ${k} should move the claw to ${a}, and letting go to ${b}. Fill in the blank.`, ...inLoop(['claw']), code: `if (gamepad1.${k}) {\n  claw.«setPosition(${a})»;\n} else {\n  claw.setPosition(${b});\n}`, run: `${at(300, `"${k}=1"`)} ${at(700, `"${k}=0"`)} ${runs('Drive', 1000, 'claw')}`, look: 'A servo is sent to a place, not given a power.' } },
        ],
        order: [
          (r) => { const b = r.pick(BUTTONS), p = pow(r); return { ask: `Put these in order: the intake runs at ${p} while ${b} is held, and stops otherwise. Fill in the blank.`, ...inLoop(['intake']), code: `if (gamepad1.«${b}») {\nintake.setPower(${p});\n} else {\nintake.setPower(0);\n}`, run: `${at(300, `"${b}=1"`)} ${at(700, `"${b}=0"`)} ${runs('Drive', 1000, 'intake')}`, look: 'Stopping belongs to the else.' } },
        ],
        write: [
          (r) => { const b = r.pick(BUTTONS), p = r.pick([0.1, 0.3, 0.9]); return { ask: `Write one line, an if with no braces, that sends the claw to ${p} when ${b} is held on the first gamepad.`, ...inLoop(['claw']), code: `«if (gamepad1.${b}) { claw.setPosition(${p}); }»`, run: `${at(400, `"${b}=1"`)} ${at(600, `"${b}=0"`)} ${runs('Drive', 1000, 'claw')}` } },
          (r) => { const [a, b] = r.shuffle(BUTTONS), p = pow(r); return { ask: `Write the first line: the block should run while both ${a} and ${b} are held on the first gamepad. End it with the {.`, ...inLoop(['arm']), code: `«if (gamepad1.${a} && gamepad1.${b}) {»\n  arm.setPower(${p});\n} else {\n  arm.setPower(0);\n}`, run: `${at(200, `"${a}=1"`)} ${at(400, `"${b}=1"`)} ${at(600, `"${a}=0"`)} ${runs('Drive', 1000, 'arm')}` } },
        ],
        fix: [
          (r) => { const b = r.pick(BUTTONS), p = pow(r); return { ask: `The arm keeps going after ${b} is let go. Fix the line that’s wrong.`, ...inLoop(['arm']), code: `double power = arm.getPower();\n«power = gamepad1.${b} ? ${p} : 0;¦if (gamepad1.${b}) { power = ${p}; }»\narm.setPower(power);`, run: `${at(300, `"${b}=1"`)} ${at(600, `"${b}=0"`)} ${runs('Drive', 1000, 'arm')}`, why: 'Nothing said what the power is when the button is up, so it stayed what it had been.' } },
          (r) => { const b = r.pick(BUTTONS), p = pow(r); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', ...inLoop(['arm']), code: `«if (gamepad1.${b}) {¦if (gamepad1.${b}()) {»\n  arm.setPower(${p});\n} else {\n  arm.setPower(0);\n}`, run: `${at(300, `"${b}=1"`)} ${at(600, `"${b}=0"`)} ${runs('Drive', 1000, 'arm')}`, why: 'A button is a field of the gamepad, not a method.' } },
        ],
      },
    },
    {
      id: 'cs.java.telemetry', title: 'Telemetry',
      idea: 'telemetry shows text on the Driver Station. addData("Arm", power) lines up a caption with a value, and nothing appears until telemetry.update() sends it. In a LinearOpMode you have to call update() yourself; in a plain OpMode it’s sent after each loop. For fewer decimals, put a format in the middle: addData("Arm", "%.2f", power). %d is for ints.',
      hint: 'addData lines it up, and update() sends it.',
      example: { level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: 'double volts = 12.6789;\ntelemetry.addData("Status", "ready");\ntelemetry.addData("Battery", "%.1f", volts);\ntelemetry.update();\nwaitForStart();', notes: ['', 'A caption and a value.', 'One digit after the point: 12.7.', 'Sends both lines at once.', ''], run: 'Sim.run(new Go(), 200);' },
      make: {
        blank: [
          (r) => { const [c, v] = r.pick([['Status', 'ready'], ['Mode', 'slow'], ['Side', 'red']]); return { ask: 'The Driver Station stays blank. Fill in the blank with the call that’s missing.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `telemetry.addData("${c}", "${v}");\ntelemetry.«update()»;\nwaitForStart();`, run: 'Sim.run(new Go(), 200);', look: 'The word for bringing something up to date.' } },
          (r) => { const c = r.pick(['Drive', 'Arm', 'Lift']), n = r.pick([1, 2]); return { ask: `Show power with ${n} digit${n === 1 ? '' : 's'} after the point. Fill in the blank with the format.`, ...inLoop([], { ms: 100 }), given: 'double y', cases: ['0.375', '-0.625'], says: ['the stick at 0.375', 'the stick at -0.625'], code: `double power = gamepad1.left_stick_y;\ntelemetry.addData("${c}", «"%.${n}f"», power);\ntelemetry.update();`, run: `${at(0, '"left_stick_y=" + y')} Sim.run(new Drive(), 100);`, look: 'In quotes: a percent sign, a point, how many digits, and f.' } },
        ],
        order: [
          (r) => { const n = r.int(3, 9); return { ask: 'Put these in order so the Driver Station shows the number of balls before the match starts. Fill in the blank.', level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `int balls = ${n};\ntelemetry.«addData»("Balls", balls);\ntelemetry.update();\nwaitForStart();`, run: 'Sim.run(new Go(), 200);', look: 'It has to be lined up before it’s sent, and sent before the wait.' } },
        ],
        write: [
          (r) => { const [c, v, k] = r.pick([['Laps', 'laps', 4], ['Balls', 'balls', 7], ['Step', 'step', 2]] as const); return { ask: `Write one line that lines up what ${v} holds, with the caption ${c}.`, level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `int ${v} = ${k};\n«telemetry.addData("${c}", ${v});»\ntelemetry.update();\nwaitForStart();`, run: 'Sim.run(new Go(), 200);' } },
          () => ({ ask: 'Write the line that sends everything to the Driver Station.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: 'telemetry.addData("Arm", "up");\ntelemetry.addData("Claw", "shut");\n«telemetry.update();»\nwaitForStart();', run: 'Sim.run(new Go(), 200);' }),
        ],
        fix: [
          (r) => { const c = r.pick(['Laps', 'Balls', 'Turns']), k = r.int(3, 20); return { ask: 'This stops with an error when it runs. Fix the line that’s wrong.', level: 'class', robot: true, inside: ['@TeleOp class Go extends LinearOpMode {\npublic void runOpMode() {', '}\n}'], code: `int n = ${k};\n«telemetry.addData("${c}", "%d", n);¦telemetry.addData("${c}", "%.1f", n);»\ntelemetry.update();\nwaitForStart();`, run: 'Sim.run(new Go(), 200);', why: '%f is for doubles, and n is an int. Leaving the format out works too.' } },
          (r) => { const c = r.pick(['Drive', 'Arm', 'Lift']); return { ask: 'The Driver Station shows the word power, not its value. Fix the line that’s wrong.', ...inLoop([], { ms: 100 }), given: 'double y', cases: ['0.5', '-0.25'], says: ['the stick at 0.5', 'the stick at -0.25'], code: `double power = gamepad1.left_stick_y;\n«telemetry.addData("${c}", power);¦telemetry.addData("${c}", "power");»\ntelemetry.update();`, run: `${at(0, '"left_stick_y=" + y')} Sim.run(new Drive(), 100);`, why: 'In quotes it’s only a word.' } },
        ],
      },
    },
    {
      id: 'cs.java.timer', title: 'Timing with ElapsedTime',
      idea: 'An ElapsedTime counts up from the moment it’s made, or from its last reset(). seconds() and milliseconds() say how long that’s been. Reset it right after waitForStart(), or the wait counts too. A timed loop needs both questions, while (opModeIsActive() && timer.seconds() < 2), so that pressing stop still works. Unlike sleep(), it lets the rest of the loop go on.',
      hint: 'reset() to start over, seconds() to read it, and opModeIsActive() in every loop.',
      example: { level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");', '}\n}'], code: 'ElapsedTime timer = new ElapsedTime();\nwaitForStart();\ntimer.reset();\nwhile (opModeIsActive() && timer.seconds() < 1.5) {\n  arm.setPower(0.5);\n}\narm.setPower(0);', notes: ['Starts counting at once.', '', 'Starts over, now that the match is on.', 'Until 1.5 seconds have gone by, or stop is pressed.', '', '', 'Out of the loop, so the time is up.'], run: runs('Go', 3000, 'arm') },
      make: {
        blank: [
          (r) => { const t = r.pick([0.5, 1, 1.5, 2]); return { ask: `Run the arm for ${t} second${t === 1 ? '' : 's'}. Fill in the blank with the second question.`, level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nElapsedTime timer = new ElapsedTime();\nwaitForStart();\ntimer.reset();', '}\n}'], code: `while (opModeIsActive() && «timer.seconds() < ${t}») {\n  arm.setPower(0.5);\n}\narm.setPower(0);`, run: runs('Go', 3000, 'arm'), look: 'The question says when to go on: while not enough time has passed.' } },
          () => ({ ask: 'timer has been counting since it was made. Fill in the blank so it starts over once the match begins.', level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nElapsedTime timer = new ElapsedTime();\nwaitForStart();\nsleep(400);', '}\n}'], code: 'timer.«reset()»;\nwhile (opModeIsActive() && timer.seconds() < 1) {\n  arm.setPower(0.5);\n}\narm.setPower(0);', run: runs('Go', 3000, 'arm'), look: 'The word for setting something back to the beginning.' }),
        ],
        order: [
          (r) => { const t = r.pick([300, 500, 800]); return { ask: `Put these in order: start the timer over, run the arm for ${t} ms, then stop it. Fill in the blank.`, level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nElapsedTime timer = new ElapsedTime();\nwaitForStart();\nsleep(200);', '}\n}'], code: `timer.reset();\nwhile (opModeIsActive() && timer.«milliseconds()» < ${t}) {\narm.setPower(0.6);\n}\narm.setPower(0);`, run: runs('Go', 3000, 'arm'), look: 'The number is in thousandths of a second.' } },
        ],
        write: [
          (r) => { const n = r.pick(['timer', 'clock', 'runtime']); return { ask: `Write the field: a new ElapsedTime named ${n}.`, level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {', '}'], code: `«ElapsedTime ${n} = new ElapsedTime();»\npublic void runOpMode() {\n  DcMotor arm = hardwareMap.get(DcMotor.class, "arm");\n  waitForStart();\n  ${n}.reset();\n  while (opModeIsActive()) {\n    arm.setPower(${n}.seconds() > 1 ? 0.2 : 0.8);\n  }\n}`, run: runs('Go', 2000, 'arm') } },
          (r) => { const t = r.pick([0.4, 0.6, 1.2]); return { ask: `timer was started over when the match began. Write one line, an if with no braces, that opens the claw to 0.9 once more than ${t} seconds have passed.`, ...inLoop(['claw'], { before: 'ElapsedTime timer = new ElapsedTime();\nclaw.setPosition(0.1);', ms: 2000 }), code: `«if (timer.seconds() > ${t}) { claw.setPosition(0.9); }»` } },
        ],
        fix: [
          (r) => { const t = r.pick([1, 2]); return { ask: `This should run for ${t} second${t === 1 ? '' : 's'}, and it runs until stop. Fix the line that’s wrong.`, level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nElapsedTime timer = new ElapsedTime();\nwaitForStart();\ntimer.reset();', '}\n}'], code: `while (opModeIsActive() && timer.seconds() < ${t}) {\n  arm.setPower(0.5);\n  «telemetry.addData("Time", "on");¦timer.reset();»\n}\narm.setPower(0);`, run: runs('Go', 3000, 'arm'), why: 'The timer went back to 0 on every trip round, so it never got anywhere. Any line that leaves the timer alone will do.' } },
          () => ({ ask: 'The arm should run for half a second, and it never starts. Fix the line that’s wrong.', level: 'class', robot: true, inside: ['@Autonomous class Go extends LinearOpMode {\npublic void runOpMode() {\nDcMotor arm = hardwareMap.get(DcMotor.class, "arm");\nElapsedTime timer = new ElapsedTime();\nwaitForStart();\ntimer.reset();', '}\n}'], code: '«while (opModeIsActive() && timer.seconds() < 0.5) {¦while (opModeIsActive() && timer.seconds() > 0.5) {»\n  arm.setPower(0.5);\n}\narm.setPower(0);', run: runs('Go', 2000, 'arm'), why: 'The loop asks when to go on. At the start no time has passed, so the answer was false at once.' }),
        ],
      },
    },
    {
      id: 'cs.java.clamp', title: 'Keeping a value in range',
      idea: 'Clamping holds a number between two limits: too low becomes the lowest, too high becomes the highest, and anything between is left alone. Range.clip(x, -1.0, 1.0) does it, and so does Math.max(-1.0, Math.min(1.0, x)). It matters when a value keeps adding up, like a servo position that a held button changes: without a clamp it runs far past 1 and takes just as long to come back.',
      hint: 'Range.clip(value, lowest, highest), and store what it gives back.',
      example: { given: 'double x', cases: ['0.4', '1.7', '-3.0'], robot: true, code: 'double a = Range.clip(x, -1.0, 1.0);\ndouble b = Math.max(-1.0, Math.min(1.0, x));', notes: ['The SDK’s own way: value, lowest, highest.', 'The same with plain Java: min holds the top, max holds the bottom.'], run: 'System.out.println("a = " + a);\nSystem.out.println("b = " + b);' },
      make: {
        blank: [
          (r) => { const [lo, hi] = r.pick([['-1.0', '1.0'], ['-0.5', '0.5'], ['0.0', '0.8']]); return { ask: `Hold power between ${lo} and ${hi}. Fill in the blank with what clip is handed.`, robot: true, given: 'double power', cases: ['0.3', '1.9', '-2.0'], code: `power = Range.clip(«power, ${lo}, ${hi}»);`, run: 'System.out.println("power = " + power);', look: 'The value first, then the lowest, then the highest.' } },
          (r) => { const hi = r.pick(['0.6', '0.8', '0.9']); return { ask: `Hold power to at most ${hi}, with plain Java. Fill in the blank with one word.`, given: 'double power', cases: ['0.3', '1.0'], code: `power = Math.«min»(power, ${hi});`, run: 'System.out.println("power = " + power);', look: `Of power and ${hi}, which one should win when power is too big?` } },
        ],
        order: [
          (r) => { const hi = r.pick(['0.9', '0.8']); return { ask: `Put these in order: add change to position, hold it between 0.1 and ${hi}, then print it. Fill in the blank.`, robot: true, given: 'double position, double change', cases: ['0.5, 0.25', '0.75, 0.5', '0.25, -0.5'], code: `position += change;\nposition = Range.«clip»(position, 0.1, ${hi});\nSystem.out.println(position);`, look: 'It has to be held after it changes and before it’s used.' } },
        ],
        write: [
          (r) => { const v = r.pick(['power', 'speed', 'turn']); return { ask: `Write one line that holds ${v} between -1.0 and 1.0 and puts the result back in ${v}.`, robot: true, given: `double ${v}`, cases: ['0.5', '1.25', '-4.0'], code: `«${v} = Range.clip(${v}, -1.0, 1.0);»`, run: `System.out.println("${v} = " + ${v});` } },
          (r) => { const top = r.pick([100, 250, 300]); return { ask: `Write one line that makes an int named safe: height, but never under 0 and never over ${top}.`, robot: true, given: 'int height', cases: ['40', `${top + 35}`, '-12'], code: `«int safe = Range.clip(height, 0, ${top});»`, run: 'System.out.println("safe = " + safe);', types: { safe: 'int' } } },
        ],
        fix: [
          () => ({ ask: 'This leaves power as it was. Fix the line that’s wrong.', robot: true, given: 'double power', cases: ['1.5', '-2.0', '0.5'], code: '«power = Range.clip(power, -1.0, 1.0);¦Range.clip(power, -1.0, 1.0);»\nSystem.out.println(power);', why: 'clip gives the held value back and changes nothing by itself. Something has to store it.' }),
          (r) => { const hi = r.pick(['1.0', '0.7']); return { ask: 'Every value comes out the same. Fix the line that’s wrong.', given: 'double power', cases: ['0.5', '1.5', '-0.25'], code: `«double out = Math.max(0.0, Math.min(${hi}, power));¦double out = Math.min(0.0, Math.max(${hi}, power));»\nSystem.out.println(out);`, why: 'min holds a value down to the highest allowed. max holds it up to the lowest. They were the wrong way round.' } },
        ],
        says: [
          (r) => { const x = r.pick(['1.4', '-0.3', '2.5', '-7.0']); return { ask: 'What does this print?', code: `double x = ${x};\ndouble y = Math.max(0.0, Math.min(1.0, x));\nSystem.out.println(y);`, why: 'It’s held between 0.0 and 1.0.' } },
        ],
      },
    },
    {
      id: 'cs.java.toggle', title: 'A toggle button',
      idea: 'A toggle flips something once for each press. The loop goes round many times during one press, so if (gamepad1.a) on = !on; flips it over and over. Remember what the button was on the last trip: flip only when it’s down now and wasn’t before, and then store what it is now for the next trip. The two variables are made before the loop, so they last.',
      hint: 'Flip when the button is down now and wasn’t last time, then remember it.',
      example: { ...inLoop(['intake'], { before: 'boolean on = false;\nboolean before = false;' }), code: 'boolean now = gamepad1.a;\nif (now && !before) {\n  on = !on;\n}\nbefore = now;\nintake.setPower(on ? 0.8 : 0);', notes: ['Reads the button once.', 'Down now, and up last time: a fresh press.', 'Turns true into false and back.', '', 'For the next trip round.', 'Uses the result.'], run: `${at(200, '"a=1"')} ${at(500, '"a=0"')} ${at(800, '"a=1"')} ${runs('Drive', 1000, 'intake')}` },
      make: {
        blank: [
          (r) => { const b = r.pick(BUTTONS); return { ask: 'on and before were made before the loop, both false. Flip on once for each press. Fill in the blank.', ...inLoop(['intake'], { before: 'boolean on = false;\nboolean before = false;' }), code: `boolean now = gamepad1.${b};\nif («now && !before») on = !on;\nbefore = now;\nintake.setPower(on ? 0.8 : 0);`, run: `${at(200, `"${b}=1"`)} ${at(420, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'intake')}`, look: 'Two things at once: it’s down now, and it wasn’t before.' } },
          (r) => { const b = r.pick(BUTTONS); return { ask: 'slow and before were made before the loop. Fill in the blank so slow turns into its opposite.', ...inLoop(['arm'], { before: 'boolean slow = false;\nboolean before = false;' }), code: `boolean now = gamepad1.${b};\nif (now && !before) slow = «!slow»;\nbefore = now;\narm.setPower(slow ? 0.25 : 1);`, run: `${at(200, `"${b}=1"`)} ${at(420, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'arm')}`, look: 'The sign that turns true into false goes in front of the old value.' } },
        ],
        order: [
          (r) => { const b = r.pick(BUTTONS); return { ask: 'open and before were made before the loop. Put these in order so each press opens or shuts the claw once. Fill in the blank.', ...inLoop(['claw'], { before: 'boolean open = false;\nboolean before = false;' }), code: `boolean now = gamepad1.${b};\nif (now && !before) open = !open;\nbefore = «now»;\nclaw.setPosition(open ? 0.9 : 0.1);`, run: `${at(200, `"${b}=1"`)} ${at(420, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'claw')}`, look: 'before may only be written over once the question that needs it has been asked.' } },
        ],
        write: [
          (r) => { const b = r.pick(BUTTONS); return { ask: 'Write the missing line: remember the button for the next trip round. on and before were made before the loop.', ...inLoop(['intake'], { before: 'boolean on = false;\nboolean before = false;' }), code: `boolean now = gamepad1.${b};\nif (now && !before) on = !on;\n«before = now;»\nintake.setPower(on ? 0.8 : 0);`, run: `${at(200, `"${b}=1"`)} ${at(420, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'intake')}` } },
          (r) => { const b = r.pick(BUTTONS), v = r.pick(['fast', 'on', 'field']); return { ask: `Write the missing line, an if with no braces: on a fresh press, turn ${v} into its opposite. now is the button on this trip, and before is what it was on the last one.`, ...inLoop(['arm'], { before: `boolean ${v} = false;\nboolean before = false;` }), code: `boolean now = gamepad1.${b};\n«if (now && !before) { ${v} = !${v}; }»\nbefore = now;\narm.setPower(${v} ? 1 : 0.4);`, run: `${at(200, `"${b}=1"`)} ${at(420, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'arm')}` } },
        ],
        fix: [
          (r) => { const b = r.pick(BUTTONS); return { ask: 'Holding the button makes the intake stutter on and off. Fix the line that’s wrong.', ...inLoop(['intake'], { before: 'boolean on = false;\nboolean before = false;' }), code: `boolean now = gamepad1.${b};\n«if (now && !before) { on = !on; }¦if (now) { on = !on; }»\nbefore = now;\nintake.setPower(on ? 0.8 : 0);`, run: `${at(200, `"${b}=1"`)} ${at(300, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'intake')}`, why: 'It flipped on every trip round while the button was down, dozens of times a second.' } },
          (r) => { const b = r.pick(BUTTONS); return { ask: 'It works for the first press and never again. Fix the line that’s wrong.', ...inLoop(['intake'], { before: 'boolean on = false;\nboolean before = false;' }), code: `boolean now = gamepad1.${b};\nif (now && !before) on = !on;\n«before = now;¦if (now) { before = true; }»\nintake.setPower(on ? 0.8 : 0);`, run: `${at(200, `"${b}=1"`)} ${at(420, `"${b}=0"`)} ${at(700, `"${b}=1"`)} ${runs('Drive', 1000, 'intake')}`, why: 'before never went back to false when the button came up, so no later press looked fresh.' } },
        ],
      },
    },
    {
      id: 'cs.java.states', title: 'A small state machine',
      idea: 'A state machine does one thing at a time and knows when to move on. An enum names the steps, a variable holds the current one, and a switch in the loop does that step’s work. When a step is done, set the variable to the next one and start the timer over. Because the loop never stops to sleep, the driver can still steer while the arm goes through its steps.',
      hint: 'An enum for the steps, a switch in the loop, and a line that moves to the next step.',
      example: { level: 'class', robot: true, inside: ['@TeleOp class Go extends OpMode {\nenum Step { RAISE, DROP, DONE }\nStep step = Step.RAISE;\nElapsedTime timer = new ElapsedTime();\nDcMotor arm;\nServo claw;\npublic void init() {\narm = hardwareMap.get(DcMotor.class, "arm");\nclaw = hardwareMap.get(Servo.class, "claw");\nclaw.setPosition(0.1);\n}\npublic void start() { timer.reset(); }\npublic void loop() {', '}\n}'], code: 'switch (step) {\n  case RAISE:\n    arm.setPower(0.7);\n    if (timer.seconds() > 0.8) {\n      arm.setPower(0);\n      step = Step.DROP;\n    }\n    break;\n  case DROP:\n    claw.setPosition(0.9);\n    step = Step.DONE;\n    break;\n}', notes: ['Looks at which step it’s on.', 'step starts at RAISE.', 'This step’s work, on every trip.', 'Has it gone on long enough?', '', 'The next trip round does DROP.', '', '', '', 'Opens the claw,', 'and it’s over: DONE has no case, so nothing more happens.', '', ''], run: runs('Go', 1500, 'arm', 'claw') },
      make: {
        blank: [
          (r) => { const t = r.pick([0.3, 0.5, 0.8]); return { ask: 'After UP comes HOLD. Fill in the blank with the line that moves on.', ...states('arm'), code: `switch (step) {\n  case UP:\n    arm.setPower(0.6);\n    if (timer.seconds() > ${t}) { «step = Step.HOLD; }»\n    break;\n  case HOLD:\n    arm.setPower(0.1);\n    break;\n}`, look: 'Store the next step in the variable the switch looks at.' } },
          (r) => { const b = r.pick(BUTTONS); return { ask: `From HOLD, pressing ${b} goes to DOWN. Fill in the blank with the case.`, ...states('arm', 'HOLD'), code: `switch (step) {\n  «case HOLD:»\n    arm.setPower(0.1);\n    if (gamepad1.${b}) { step = Step.DOWN; }\n    break;\n  case DOWN:\n    arm.setPower(-0.3);\n    break;\n}`, run: `${at(400, `"${b}=1"`)} ${at(500, `"${b}=0"`)} ${runs('Go', 1000, 'arm')}`, look: 'The bare name of the step, as in the case below it.' } },
        ],
        order: [
          (r) => { const t = r.pick([0.3, 0.5]); return { ask: `Put the lines for one step in order: run the arm, and once ${t} seconds have passed, start the timer over and move on to HOLD. Fill in the blank.`, ...states('arm', 'UP', ['switch (step) {\ncase UP:', 'break;\ncase HOLD: arm.setPower(timer.seconds() > 0.2 ? 0 : 0.1); break;\n}']), code: `arm.setPower(0.6);\nif («timer.seconds()» > ${t}) {\ntimer.reset();\nstep = Step.HOLD;\n}`, look: 'The work comes first, then the question, and what happens on yes goes in its braces.' } },
        ],
        write: [
          () => ({ ask: 'Write one line that makes an enum named Step with UP, HOLD and DOWN, in that order.', level: 'class', robot: true, inside: ['@TeleOp class Go extends OpMode {', '}'], code: '«enum Step { UP, HOLD, DOWN }»\nStep step = Step.UP;\nDcMotor arm;\npublic void init() {\n  arm = hardwareMap.get(DcMotor.class, "arm");\n}\npublic void loop() {\n  arm.setPower(step == Step.UP ? 0.5 : 0);\n  if (gamepad1.a) { step = Step.values()[2]; }\n  telemetry.addData("Step", step);\n}', run: `${at(400, '"a=1"')} ${runs('Go', 800, 'arm')}` }),
          (r) => { const b = r.pick(BUTTONS); return { ask: `Write the missing line, an if with no braces: in HOLD, when ${b} is pressed on the first gamepad, go to DOWN.`, ...states('arm', 'HOLD'), code: `switch (step) {\n  case HOLD:\n    arm.setPower(0.1);\n    «if (gamepad1.${b}) { step = Step.DOWN; }»\n    break;\n  case DOWN:\n    arm.setPower(-0.3);\n    break;\n}`, run: `${at(400, `"${b}=1"`)} ${at(500, `"${b}=0"`)} ${runs('Go', 1000, 'arm')}` } },
          () => ({ ask: 'Write the first line: a switch that looks at the variable step. End it with the {.', ...states('arm'), code: '«switch (step) {»\n  case UP:\n    arm.setPower(0.6);\n    if (timer.seconds() > 0.4) { step = Step.DOWN; }\n    break;\n  case DOWN:\n    arm.setPower(-0.2);\n    break;\n}' }),
        ],
        fix: [
          (r) => { const t = r.pick([0.3, 0.5]); return { ask: 'The arm never goes up: it’s sent down from the first moment. Fix the line that’s wrong.', ...states('arm'), code: `switch (step) {\n  case UP:\n    arm.setPower(0.6);\n    if (timer.seconds() > ${t}) { step = Step.DOWN; }\n    «break;¦// next step»\n  case DOWN:\n    arm.setPower(-0.2);\n    break;\n}`, why: 'Without a break, UP ran on into DOWN on every trip, and the last power is the one that counts.' } },
          (r) => { const t = r.pick([0.3, 0.5]); return { ask: 'UP lasts as it should, and HOLD is skipped at once. Fix the line that’s wrong.', ...states('arm'), code: `switch (step) {\n  case UP:\n    arm.setPower(0.6);\n    if (timer.seconds() > ${t}) {\n      «timer.reset();¦timer.seconds();»\n      step = Step.HOLD;\n    }\n    break;\n  case HOLD:\n    arm.setPower(0.1);\n    if (timer.seconds() > ${t}) { step = Step.DOWN; }\n    break;\n  case DOWN:\n    arm.setPower(-0.2);\n    break;\n}`, why: 'The timer was still past the limit from UP. Each step has to start it over.' } },
        ],
      },
    },
  ],
}

/** Code inside loop() of an OpMode with a Step, a timer and an arm. */
function states(motor: string, first = 'UP', around: readonly [string, string] = ['', '']): Pick<Code, 'level' | 'inside' | 'robot'> & { run: string } {
  return {
    level: 'class', robot: true,
    inside: [`@TeleOp class Go extends OpMode {\nenum Step { UP, HOLD, DOWN }\nStep step = Step.${first};\nElapsedTime timer = new ElapsedTime();\nDcMotor ${motor};\npublic void init() { ${motor} = hardwareMap.get(DcMotor.class, "${motor}"); }\npublic void start() { timer.reset(); }\npublic void loop() {\n${around[0]}`, `${around[1]}\n}\n}`],
    run: runs('Go', 1500, motor),
  }
}

/** The same problem on a lift about half the time, so no answer is learned by its motor's name. */
const swap = <T,>(x: T): T => (typeof x === 'string' ? x.replace(/\barm\b/g, 'lift') as T : Array.isArray(x) ? x.map(swap) as T : x !== null && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, swap(v)])) as T : x)
const vary = (d: Draft, r: Rng): Draft => (/\blift\b/.test(JSON.stringify(d).replace(/\\n/g, ' ')) || r.bool() ? d : swap(d))
export const U11: Unit = {
  ...UNIT,
  skills: UNIT.skills.map((s) => ({ ...s, make: Object.fromEntries(Object.entries(s.make).map(([k, ms]) => [k, ms.map((m) => (r: Rng) => vary(m(r), r))])) })),
}
