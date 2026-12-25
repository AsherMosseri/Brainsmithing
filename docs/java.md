# Java

A page of its own, opened from Lessons, on Today under "If you'd like more" (`docs/lessons.md`). It's for someone who can recognize Java and can't yet write it, so nearly everything is typed. 50 skills in 11 units, each with a lesson, five kinds of problem and spaced review. No Java from a course or a book is in it: every idea, example and problem was written for this app.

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
| `src/ui/lessons/Door.tsx`, `src/ui/java/` | The door in the main file, and the page's own parts |
| `src/subjects/lessons/`, `src/ui/lessons/` | What it shares with the other lesson pages (`docs/lessons.md`): standings, sittings, tries and grades, and the screens around a question |
| `scripts/java-truth.ts`, `scripts/java-check/` | The check against real Java |

The content, reader and page are one file of 345 KB (100 compressed), with 23 KB (8 compressed) it shares with the Spanish page, fetched when the page first opens and kept with the rest of the app for offline use. The main file grew by 1.7 KB (0.3 compressed).

## A lesson

One idea in 80 words or fewer, one worked example with a note for each line that needs one, then five or six problems that climb: fill in a blank, put lines in order (one has a blank), write a line, find the line that's wrong and fix it, say what it prints (only where there's a trap), and write another. What's missed is asked again at the end, the same shape with other numbers. Where a shape has no other numbers, another shape or kind takes its place, so no question comes twice.

Nothing is used before the lesson that teaches it, or it's explained on the spot; every `if`, `else` and loop has its braces; and what a robot runs with nothing to stop it is a wheel, an intake or a roller, never a lift or an arm. `src/gen/java/units.test.ts` holds the lessons to this.

- **"I know this"** asks three typed questions of three shapes, without hints. All three right marks the skill known, on the day its lesson went badly too. A miss ends it there, with nothing held against the skill, and offers the lesson.
- **Known** means passed that way, or right in practice on a later day than its lesson. A shown answer puts it back to learning until it's right again.
- **Practice** is up to eight questions: what's due first, then what was shaky last time, then what's still being learned, then the rest, longest ago first. A due skill is graded. One that isn't due changes nothing when it's right, and comes back sooner when its answer had to be shown.

## How an answer is judged

The typed line goes into a whole program, the device reads and runs it on each of the problem's inputs, and what it does is compared with what the key does. So `total += 5`, `total = total + 5` and `total = 5 + total` are all right. Nothing typed is ever run as JavaScript. Two doubles that differ only in their last digits, because a sum was put another way, are the same.

| What happened | What's said | What it costs |
|---|---|---|
| A semicolon, bracket, name or capital is off, or the `{` at a line's end is left out | The line, and what's off | Nothing the first time in a question |
| It works, and not the way that was asked ("use the shortest form"), or with another type, or `print` for `println`, or `private` where code out of sight has to see it | That it works, and what's asked for | Nothing, ever |
| It uses Java the reader doesn't know | That it may be fine, and to try another way | Nothing, ever |
| It won't compile, or does something else | The line and why, or the input, what was wanted and what it did | A try |
| The same answer is checked again: a double tap, or Enter twice | Nothing new | Nothing |
| A second miss, or "Show me" | One answer that works | The question; another like it comes at the end |

In reviews: right the first time is Good, right on the second try or with a hint is Hard, and an answer shown is Again. A program is stopped after 200,000 steps, where making or copying something long counts as many, and said to go on and on. One that makes something bigger than 20,000 characters or items is stopped too, and not counted. So no answer holds the page up: the slowest of 4,780 typed by hand took about a tenth of a second.

"I was right" gives that answer back. On the last question of a lesson that still went badly it fixes that question and not the lesson's grade.

`src/gen/java/faults.test.ts` has a test for each thing the judge once got wrong.

## How to add a skill

1. Pick an id, `cs.java.` and a short name. It goes in the log, so it's never renamed.
2. In its unit's file, write the `idea` (80 words), the `hint` (one sentence), the `example` with one note a line ("" for none), and makers under `make`.
3. Give `write` and `fix` at least one maker each, and at least three kinds in all. Two or more makers a kind keep a lesson from asking the same thing twice.
4. Put code words in `idea` and `ask` between backticks (`\`` inside a template). They show in the code font; the judge, the log and the word count never see the marks. Mark the answer in the code: `«score * 2»` is a place to fill in, and `«right¦wrong»` is a line to fix. `given` names what's already there, `cases` gives its values, and `run` is code out of sight that prints what came of it.
5. Choose cases that tell the likely wrong answers apart: a comparison needs its own cutoff and the numbers on both sides of it (`around(18)` makes them), a list needs several lengths, and a loop needs zero rounds or one. `scripts/java-edges.test.ts` turns every sign in every key, `<` for `<=` and so on, and fails where the judge takes one that isn't the same.
6. Run `npx vitest run src/gen/java` and `npm run check:java`.
7. When a skill's problems change after it has shipped, raise its version in `src/gen/java/java.ts`.
8. If the answers in `scripts/java-check/answers.txt` no longer fit its questions, `scripts/java-answers.test.ts` names each one. Change them to suit.

Where taking the line out is a fair fix, say "or delete it" in the question and set `drop: true`, so an empty line can be checked. `form` asks for signs that have to be there, and `types` for a variable's type; neither ever counts as a miss when the line works.

```ts
write: [
  (r) => { const n = r.int(2, 9); return {
    ask: `Write one line that adds ${n} to laps, whatever it holds.`,
    given: 'int laps', cases: ['4', '0'], code: `«laps += ${n};»`, run: out('laps'),
  } },
],
```

`node scripts/java-blind.ts <packets folder> <keys folder> [seed]` writes every lesson with three problems each, and the key apart, for someone who didn't write them to work through.

## The check against real Java

`npm run check:java` puts every worked example, every kind of problem over 24 seeds, small programs from Java's corners, thousands of answers typed by hand, every key with a sign turned, and thousands of made slips through both the app's reader and a real JDK, compiled by Java 8's rules. The two have to agree on what's accepted, on each line printed, and on the error that stops a program. Any difference fails. It needs a JDK, 19 or later, and runs in CI's build job on one the machine already has. The unit tests do a small sample, and skip it with a message where there's no JDK.

`scripts/java-check/answers.txt` keeps 2,859 answers a person might type at 315 questions, right and wrong, each with the verdict it should get. A unit test holds the judge to them, and this check runs the same programs in real Java.

The last long runs are in decisions 256 and 265.

### What the reader doesn't know

It says so, and doesn't count the try: `byte` and `short`, `try` and `catch`, lambdas and method references, labels, classes with type parameters of their own, classes inside methods, `StringBuilder`, `HashMap`, `Random`, `Scanner`, `Objects`, `System.exit`, a class written with its whole name, `Direction.inverted()`, `hardwareMap.get` with a name alone, and most of the rest of the library and the FTC SDK past what the lessons use. Those names are listed in `lib.ts`, and looked up before the nearest name is suggested, so real Java is never said not to exist.

### Where it's known to differ

- **The last digit of `Math.sin`, `cos`, `tan`, `atan2`, `hypot`, `pow` and `exp`** can differ, since Java and the browser have their own. No problem prints one unrounded.
- **An object's address,** as in `Drive@1b6d3586`, shows as `Drive@…`. Java's changes from run to run.
- **A few doubles print with a digit too many** in Java before 19: `2e23` came out as `1.9999999999999998E23`. The app prints what newer Java does.

## The robot

The FTC lessons run on a made-up robot that prints what each motor and servo did, and for how long. Its clock moves a little whenever it's asked something, so a loop that waits for a timer or for stop comes to an end. A device fetched after start is said, and so is a servo sent anywhere before it. Its names and signatures follow the FTC SDK. The facts came from these, and no code was copied:

- The SDK's Javadoc, `ftctechnh.github.io/ftc_app`: `OpMode`, `HardwareMap`, `DcMotor`, `DcMotorSimple`, `Servo`, `Gamepad`, `ElapsedTime`, `Range`.
- The samples in `FIRST-Tech-Challenge/FtcRobotController`: `BasicOpMode_Linear`, `BasicOpMode_Iterative`, `RobotTeleopPOV_Linear`, `RobotTeleopTank_Iterative`, `RobotAutoDriveByTime_Linear`, `ConceptScanServo`, `ConceptGamepadEdgeDetection`.
- The RobotCore 12 Javadoc, for `aWasPressed()` and the others like it.
- The FTC docs, `ftc-docs.firstinspires.org`, on OpModes and configuration.

What the lessons rely on: a stick pushed up reads -1; a button is true for as long as it's held; motor power runs from -1 to 1 and holds until it's changed; a servo's position runs from 0 to 1; `init()` runs once and `loop()` over and over; an unknown device name stops the OpMode; and a `LinearOpMode` has to call `telemetry.update()` itself.
