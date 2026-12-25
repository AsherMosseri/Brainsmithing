# Java

A page of its own, opened from Today under "If you'd like more". It's for someone who can recognize Java and can't yet write it, so nearly everything is typed. 50 skills in 11 units, each with a lesson, five kinds of problem and spaced review. No Java from a course or a book is in it: every idea, example and problem was written for this app.

It never touches the day's session: no plan reads its cards, and no setting turns it on.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/java/lex.ts`, `parse.ts`, `lib.ts`, `typed.ts`, `flow.ts` | A reader for the part of Java the lessons use: words and signs, sentences, the library's methods, types, and which variables have a value where |
| `src/gen/java/run.ts`, `text.ts` | Runs what was read, one step at a time, and prints numbers as Java does |
| `src/gen/java/robot.ts` | A small made-up robot, written in Java |
| `src/gen/java/kit.ts`, `program.ts`, `judge.ts` | How a problem is written, how it becomes a whole program, and what's said about an answer |
| `src/gen/java/units/` | The lessons and problems, a file a unit |
| `src/subjects/java/` | What's next, what's due, what a try costs, and what the log keeps |
| `src/ui/JavaScreen.tsx`, `src/ui/java/` | The door in the main file, and the page |
| `scripts/java-truth.ts`, `scripts/java-check/` | The check against real Java |

The content, reader and page are one file of 343 KB (98 compressed), fetched when the page first opens and kept with the rest of the app for offline use. The main file grew by 1.4 KB (0.2 compressed).

## A lesson

One idea in 80 words or fewer, one worked example with a note for each line that needs one, then five or six problems that climb: fill in a blank, put lines in order (one has a blank), write a line, find the line that's wrong and fix it, say what it prints (only where there's a trap), and write another. What's missed is asked again at the end with other numbers.

- **"I know this"** asks three typed questions. All three right marks the skill known. A miss ends it there, with nothing held against the skill, and offers the lesson.
- **Known** means passed that way, or right in practice on a later day than its lesson. A shown answer puts it back to learning until it's right again.
- **Practice** is up to eight questions: what's due first, then what was shaky last time, then what's still being learned, then the rest, longest ago first. Only a due skill is graded.

## How an answer is judged

The typed line goes into a whole program, the device reads and runs it on each of the problem's inputs, and what it does is compared with what the key does. So `total += 5`, `total = total + 5` and `total = 5 + total` are all right. Nothing typed is ever run as JavaScript. A form counts only where the question asks for one ("use the shortest form"), and then it's said, not counted.

| What happened | What's said | What it costs |
|---|---|---|
| A semicolon, bracket, name or capital is off | The line, and what's off | Nothing the first time in a question |
| It uses Java the reader doesn't know | That it may be fine, and to try another way | Nothing, ever |
| It won't compile, or does something else | The line and why, or the input, what was wanted and what it did | A try |
| A second miss, or "Show me" | One answer that works | The question; another like it comes at the end |

In reviews: right the first time is Good, right on the second try or with a hint is Hard, and an answer shown is Again. A program that goes on for 200,000 steps is stopped and said never to end.

## How to add a skill

1. Pick an id, `cs.java.` and a short name. It goes in the log, so it's never renamed.
2. In its unit's file, write the `idea` (80 words), the `hint` (one sentence), the `example` with one note a line ("" for none), and makers under `make`.
3. Give `write` and `fix` at least one maker each, and at least three kinds in all. Two or more makers a kind keep a lesson from asking the same thing twice.
4. Mark the answer in the code: `«score * 2»` is a place to fill in, and `«right¦wrong»` is a line to fix. `given` names what's already there, `cases` gives its values, and `run` is code out of sight that prints what came of it.
5. Choose cases that tell the likely wrong answers apart: a comparison needs its own cutoff, and a loop needs zero rounds or one.
6. Run `npx vitest run src/gen/java` and `npm run check:java`.
7. When a skill's problems change after it has shipped, raise its version in `src/gen/java/java.ts`.

```ts
write: [
  (r) => { const n = r.int(2, 9); return {
    ask: `Write one line that adds ${n} to laps, whatever it holds.`,
    given: 'int laps', cases: ['4', '0'], code: `«laps += ${n};»`, run: out('laps'),
  } },
],
```

`node scripts/java-blind.ts <packets folder> <keys folder>` writes every lesson with three problems each, and the key apart, for someone who didn't write them to work through.

## The check against real Java

`npm run check:java` puts every worked example, every kind of problem over 24 seeds, small programs from Java's corners and thousands of made slips through both the app's reader and a real JDK, compiled by Java 8's rules. The two have to agree on what's accepted, on each line printed, and on the error that stops a program. Any difference fails. It needs a JDK, 19 or later, and runs in CI's build job on one the machine already has. The unit tests do a small sample, and skip it with a message where there's no JDK.

The last long runs, four seeds with 25,000 slips each, are in decision 256.

### What the reader doesn't know

It says so, and doesn't count the try: `byte` and `short`, `try` and `catch`, lambdas and method references, labels, classes with type parameters of their own, classes inside methods, `StringBuilder`, `HashMap`, `Random`, `Scanner`, and most of the FTC SDK past what the lessons use.

### Where it's known to differ

- **The last digit of `Math.sin`, `cos`, `tan`, `atan2`, `pow` and `exp`** can differ, since Java and the browser have their own. No problem prints one unrounded.
- **An object's address,** as in `Drive@1b6d3586`, shows as `Drive@…`. Java's changes from run to run.
- **A few doubles print with a digit too many** in Java before 19: `2e23` came out as `1.9999999999999998E23`. The app prints what newer Java does.

## The robot

The FTC lessons run on a made-up robot that prints what each motor and servo did, and for how long. Its names and signatures follow the FTC SDK. The facts came from these, and no code was copied:

- The SDK's Javadoc, `ftctechnh.github.io/ftc_app`: `OpMode`, `HardwareMap`, `DcMotor`, `DcMotorSimple`, `Servo`, `Gamepad`, `ElapsedTime`, `Range`.
- The samples in `FIRST-Tech-Challenge/FtcRobotController`: `BasicOpMode_Linear`, `BasicOpMode_Iterative`, `RobotTeleopPOV_Linear`, `RobotTeleopTank_Iterative`, `RobotAutoDriveByTime_Linear`, `ConceptScanServo`, `ConceptGamepadEdgeDetection`.
- The FTC docs, `ftc-docs.firstinspires.org`, on OpModes and configuration.

What the lessons rely on: a stick pushed up reads -1; a button is true for as long as it's held; motor power runs from -1 to 1 and holds until it's changed; a servo's position runs from 0 to 1; `init()` runs once and `loop()` over and over; an unknown device name stops the OpMode; and a `LinearOpMode` has to call `telemetry.update()` itself.
