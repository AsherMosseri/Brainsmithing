# Java

A page of its own, opened from Lessons, on Today (`docs/lessons.md`). It's for someone who can recognize Java and can't yet write it, so nearly everything is typed: a word or a line at first, and whole methods from unit 12 on. 125 skills in 27 units, each with a lesson, five kinds of problem and spaced review. No Java from a course or a book is in it: every idea, example and problem was written for this app.

It never touches the day's session: no plan reads its cards, and no setting turns it on.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/java/lex.ts`, `parse.ts`, `lib.ts`, `typed.ts`, `flow.ts` | A reader for the part of Java the lessons use: words and signs, sentences, the library's methods, types, and which variables have a value where |
| `src/gen/java/run.ts`, `text.ts` | Runs what was read, one step at a time, and prints numbers as Java does |
| `src/gen/java/robot.ts` | A small made-up robot, written in Java |
| `src/gen/java/kit.ts`, `program.ts`, `judge.ts` | How a problem is written, how it becomes a whole program, and what's said about an answer |
| `src/gen/java/units/` | The lessons and problems, a file a unit; `long.ts` and `rig.ts` are what units 12 to 27 share |
| `src/subjects/java/` | What's next, what's due, what a try costs, and what the log keeps |
| `src/ui/lessons/Door.tsx`, `src/ui/java/` | The door in the main file, and the page's own parts |
| `src/subjects/lessons/`, `src/ui/lessons/` | What it shares with the other lesson pages (`docs/lessons.md`): standings, sittings, tries and grades, and the screens around a question |
| `src/ui/java/CodeBox.tsx` | The box for several lines |
| `src/gen/java/whole.ts`, `wide.ts`, `limits.ts`, `says.ts`, `ends.ts` | Whole programs, for the Small programs page (`docs/programs.md`): what they may use beside, how they're run and checked, and what's said about them |
| `scripts/java-truth.ts`, `scripts/java-check/` | The check against real Java |

The content, reader and page are one file of 889 KB (246 compressed), 105 of it (27) for units 25 to 27, with 23 KB (8 compressed) it shares with the Spanish page, fetched when the page first opens and kept with the rest of the app for offline use. The main file grew by 1.7 KB (0.3 compressed).

## A lesson

One idea in 80 words or fewer (60 from unit 12 on), one worked example with a note for each line that needs one, then five or six problems that climb: fill in a blank, put lines in order (one has a blank), write a line, find the line that's wrong and fix it, say what it prints (only where there's a trap), and write another. What's missed is asked again at the end, the same shape with other numbers. Where a shape has no other numbers, another shape or kind takes its place, so no question comes twice.

Nothing is used before the lesson that teaches it, or it's explained on the spot; every `if`, `else` and loop has its braces; and what a robot runs with nothing to stop it is a wheel, an intake or a roller, never a lift or an arm. One lesson moves a lift (`safe-lift`): its target is held between two limits, its power is half at most, and the move has a time limit. `src/gen/java/units.test.ts` holds the lessons to this. An answer that leaves a safeguard out (the question about stop, the time limit, the power of 0 at the end, a limit) never passes: `scripts/java-check/safety.test.ts` takes each one out of every key on the robot.

- **"I know this"** asks three typed questions of three shapes, without hints. All three right marks the skill known, on the day its lesson went badly too. A miss ends it there, with nothing held against the skill, and offers the lesson.
- **Known** means passed that way, or right in practice on a later day than its lesson. A shown answer puts it back to learning until it's right again.
- **Practice** is up to eight questions: what's due first, then what was shaky last time, then what's still being learned, then the rest, longest ago first. A due skill is graded. One that isn't due changes nothing when it's right, and comes back sooner when its answer had to be shown.
- **Go over a few,** from Today, asks due skills among other subjects' (`docs/lessons.md`). There it's only a blank, lines to order or what it prints: writing and fixing whole lines is for this page (decision 522).

## Units 17 to 24

Grids; looking things up (`HashMap`, `HashSet`); sorting and searching; methods that call themselves; when things go wrong (`try`, `throw`, checking what comes in); code you can hand over (lambdas, `Runnable`, sorting by a rule, waiting until something's true); how slow it is; and testing your own method.

- **A grid breaks between its rows on a phone, never inside one,** in code, in what's printed and in words (`src/ui/java/Code.tsx`). At 320 px a line of code has room for 25 characters and a printed one for 27, and a grid of three rows is up to 45. A row is 22 at most. A printed map is 26 at most, so it fits on a line.
- **Counting is by steps, never by time.** A question about speed says what one step is, and the answer is a number the program prints. `halves` and `nested-cost` count the looks or the calls, so a slow answer that gets the right result is still told apart.
- **A method that has to call itself** is asked for as "with no loop", and a loop that works gets "it works, and here's what was asked for", which costs nothing.
- **In the testing unit the answer is a case,** and what's checked is whether it tells the right method from the broken one. Any case that does is right.
- **`wait-until` is a method of the page's own.** The lesson says so, since `LinearOpMode` has none like it. Its loop ends for stop, for a yes, or when time is up, and `scripts/java-check/safety.test.ts` takes out stop, the limit, the timer's start and the power of 0 at the end, one at a time.

## Units 25 to 27

What a robot that throws things needs, in the order a program needs it: one press for one action, a flywheel that holds its speed and a feeder that waits for it; a table from distance to speed, the line between two rows, past its ends, and a camera that sees nothing; then a launch that never blocks, every way out of it, how long is left, whether another one fits, and turning to face a tag.

- **A flywheel is dangerous, and its first lesson says so first:** goggles on, hands and hair clear, never pointed at anyone, off at stop. After that every program just does it. `units.test.ts` runs every key and every example with a wheel, and each has to end with it off, wherever stop comes. It's told a speed and never a power, 1700 ticks a second at most of the made-up motor's 2000. `scripts/java-check/unsafe.ts` leaves out the 0 that turns it off, the call that turns everything off, and the question about speed, and none of those may pass.
- **No number here is from a season's game.** The tables, speeds and times are made up, and the lessons say so. The one number of a real match is that autonomous is 30 seconds, and the lesson says to look up the other part's length each season. It's tried out on a period of 5 seconds.
- **A launch asks about its button on every trip, above the `switch`.** Asked only in `REST`, a press during a launch is kept until then and starts another one by itself. A test looks for that in every program of these units, shown or out of sight.
- **Stop ends the loop of launches too,** so parking comes after its own question: `if (opModeIsActive()) { park(); }`.
- **There's no camera.** `look()` is a method of the page's own that hands over a `Tag` with a range and a bearing, or `null`. The lesson says that the SDK gives a list of detections, each with an `ftcPose`, that a tag outside the library has null for its metadata and no pose, and that the range is in the unit that was asked for. A range is in cm here. `timeLeft()`, `atSpeed()`, `next()` and `rest()` are the page's own as well, each written out in a lesson.
- **A plain `DcMotor` asked for `setVelocity`** is told that the method is `DcMotorEx`'s own. It's a miss only where the program names `DcMotorEx`. Someone in the lesson on motor power who has read about it elsewhere loses nothing.
- **The shortest way round** was taught by hand in unit 14. Here it's the SDK's `normalizeDegrees`, for a heading that's kept when the tag is out of view.

## Several lines at once

From unit 12 on, "write" can mean everything inside a method: two to ten lines in one box, with the method's first line above it and its last `}` below.

- **Enter** starts a new line as far in as the one above, two further after a `{`, and a `}` typed at a line's start steps back out, from the keyboard or the row of signs. Tab leaves the box as it leaves any other. The button checks, and so does ⌘ Enter or Ctrl Enter. How far in a line starts never matters.
- **The box takes the page's whole width,** wraps, and grows with what's in it, so it holds up at 320 px. When it's taller than the room above a phone's keyboard, the line with the cursor is what's kept in view.
- **What's said names the line by its number and its own words** ("Line 4, “n++”"), since lines in a box have no numbers beside them. A `{` or `}` without its partner, or the method's first line typed again, is said for what it is and let go the first time: Java's own complaint lands somewhere else.
- **Stuck?** The first hint is the way through, a step to a line (`plan`). The second is one run. Each one after that hands over one more line, all but the last.

It's judged by what it does, like everything else. On a robot, two runs that differ only by a tenth of a second here or there are the same, as long as every number in the key was typed: a loop that asks in another order goes round once more. If that has it look at a motor’s count where the key never did, the line about that count is left out. Nor do brakes nobody asked for count against an answer, or the mode a motor is left in once it's at 0, or a line on the screen before start.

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

In reviews: right the first time is Good, right on the second try or with a hint is Hard, and an answer shown is Again. A program is stopped after 200,000 steps, where making or copying something long counts as many, and said to go on and on. One that makes something bigger than 20,000 characters or items is stopped too, and not counted. So no answer holds the page up: the slowest of 4,780 typed by hand for the first 16 units took about a tenth of a second.

"I was right" gives that answer back. On the last question of a lesson that still went badly it fixes that question and not the lesson's grade.

`src/gen/java/faults.test.ts` has a test for each thing the judge once got wrong.

## How to add a skill

1. Pick an id, `cs.java.` and a short name. It goes in the log, so it's never renamed.
2. In its unit's file, write the `idea` (80 words), the `hint` (one sentence), the `example` with one note a line ("" for none), and makers under `make`. Its title goes in `src/ui/lessons/titles.ts` too, in the same place.
3. Give `write` and `fix` at least one maker each, and at least three kinds in all. Two or more makers a kind keep a lesson from asking the same thing twice. Give each maker a name or a number that changes: after a miss the page looks through dozens of seeds for one that reads otherwise, and on the robot running each key takes a while, so it compares them unrun (`drawn` in `index.ts`).
4. Say every number, name and unit the answer needs in the question, not only in a hint, and where a fix could go two ways, say which is wanted. The same goes for each thing the cases can tell apart: what’s printed and on which line, what two equal ones do, whether one that’s there twice counts twice, and what a number below zero stands for.
5. Put code words in `idea` and `ask` between backticks (`\`` inside a template). They show in the code font; the judge, the log and the word count never see the marks. Mark the answer in the code: `«score * 2»` is a place to fill in, and `«right¦wrong»` is a line to fix. `given` names what's already there, `cases` gives its values, and `run` is code out of sight that prints what came of it.
6. Choose cases that tell the likely wrong answers apart: a comparison needs its own cutoff and the numbers on both sides of it (`around(18)` makes them), a list needs several lengths, and a loop needs zero rounds or one. On a robot, a loop to write needs a run where stop comes in the middle, one where it's jammed or nothing's in sight, and a second or so gone by before a timer that has to be started over. `scripts/java-edges.test.ts` turns every sign in every key, `<` for `<=` and so on, and fails where the judge takes one that isn't the same.
7. Run `npx vitest run src/gen/java` and `npm run check:java`.
8. When a skill's problems change after it has shipped, raise its version in `src/gen/java/java.ts`.
9. If the answers in `scripts/java-check/answers.txt` no longer fit its questions, `scripts/java-answers.test.ts` names each one. Change them to suit.

Where taking the line out is a fair fix, say "or delete it" in the question and set `drop: true`, so an empty line can be checked. A mark over several lines makes one box for them, and needs a `plan`; `method()` in `units/long.ts` writes that kind. `told` is what Java said about the code, or with `toldBy` what a program printed, and `parts` is the rest of a bigger program, each part under its name. `form` asks for signs that have to be there (a list of signs: any one of them), or that can’t be, and `types` for a variable's type; neither ever counts as a miss when the line works.

```ts
write: [
  (r) => { const n = r.int(2, 9); return {
    ask: `Write one line that adds ${n} to laps, whatever it holds.`,
    given: 'int laps', cases: ['4', '0'], code: `«laps += ${n};»`, run: out('laps'),
  } },
],
```

`node scripts/java-blind.ts <packets folder> <keys folder> [seed] [first unit]` writes every lesson from that unit on with three problems each, and the key apart, for someone who didn't write them to work through. A keys path that ends in `.json` makes the key one file.

## The check against real Java

`npm run check:java` puts every program of the Small programs page after each step, with its checks and its likely mistakes, every worked example, every kind of problem over 24 seeds, small programs from Java's corners (`corpus.ts`, `later.txt` for what came with units 17 to 24, and `wide.txt` for what only whole programs may use), thousands of answers typed by hand, every key with a sign turned, and thousands of made slips through both the app's reader and a real JDK, compiled by Java 8's rules. The two have to agree on what's accepted, on each line printed, and on the error that stops a program. Any difference fails. So does a compiler's message or a trace that a question quotes, where the broken program gets another, or gets it on another line (`scripts/java-check/told.ts`). It needs a JDK, 19 or later, and runs in CI's build job on one the machine already has. The unit tests do a small sample, and skip it with a message where there's no JDK.

`scripts/java-check/answers.txt` keeps the answers a person might type, right and wrong, each with the verdict it should get: 5,102 of them at 696 questions. `⏎` stands for a new line. A unit test holds the judge to them, and this check runs the same programs in real Java.

The last long runs of the first 16 units are in decisions 256 and 265. With all 24, one run put 18,448 programs through both, with 6,000 slips among them, and one with another seed 13,608: 0 differences. With whole programs, one run put 20,775 through both, 666 of them whole and 7,500 with a slip: 0 differences. With units 25 to 27, one run put 22,230 through both: 0 differences.

### What the reader doesn't know

It says so, and doesn't count the try: `byte` and `short`, method references, `String.split`, labels, classes with type parameters of their own, classes inside methods and classes without a name, `StringBuilder`, `Random`, `Scanner`, `Objects`, `System.exit`, a class written with its whole name, `Direction.inverted()`, `hardwareMap.get` with a name alone, and most of the rest of the library and the FTC SDK past what the lessons use. Those names are listed in `lib.ts`, and looked up before the nearest name is suggested, so real Java is never said not to exist.

Of what came with units 17 to 24 it knows `HashMap`, `HashSet`, `Map`, `Set`, `Collection`, `Collections`, `Comparator`, the interfaces of `java.util.function` the lessons use and some beside them, lambdas, `try` with `catch` and `finally`, and `throw` for the errors in `EXCEPTIONS`. Not `entrySet`, `merge` or `compute`, `TreeMap`, streams, `clone()`, a `try` that opens something in ( ), errors of your own, or a class with its own `hashCode` as a key.

### What whole programs may use beside

The Small programs page (`docs/programs.md`) reads with the same reader, told to read wide: `read(src, robot, true)`. Then it knows more. A lesson still doesn't, so every answer there is judged as it was.

- **Text:** `StringBuilder`; `split`, `replaceAll`, `replaceFirst` and `matches` with the patterns Java and the browser read alike: signs, sets, `.`, groups, `|`, `{2,3}`, `\\d` and its like, `\\p{Punct}` and its like, and for `matches` also `^`, `$`, `(?=` and `(?!`; `compareToIgnoreCase`; `String.join`; `new String` from chars. `Locale.US`, `ENGLISH`, `ROOT` and `UK` in `printf`, `String.format` and the two that change capitals.
- **Numbers and letters:** `Integer.parseInt` in a base, `toBinaryString`, `toHexString`, `toOctalString`, `bitCount`, `signum`; `isWhitespace` and `isAlphabetic`.
- **Collections:** `entrySet` and `Map.Entry`, `forEach`, `merge` and `putAll` on a map; `swap`, `frequency`, `nCopies`, and `shuffle` with a `Random`; `TreeMap` by its keys' own order, with `firstKey`, `floorKey` and the others like them, for keys that are text, numbers or enums; `clone()` on an array.
- **Method references,** wherever a lambda can go: `Task::getDay`, `Main::show`, `this::show`, `System.out::println`, `ArrayList::new`, `int[]::new`. The checker finds the method as Java does, in two looks, and puts the lambda it stands for in its place.
- **Whole names** of classes in `java.util`, `java.util.function` and `java.lang`, which need no import: `java.util.List`.
- **`Random`, only with a number to start from.** It's Java's own arithmetic, so the numbers are the very same. Without one it couldn't be checked, and the page says so. `Math.random` the same.
- **Enums that carry something:** a constructor, fields, and arguments after each name.
- **`import` and `package` as real Java wants them.** A lesson leaves imports out. Here a list with no import is an error with its line, as it is for `javac`.

It still doesn't know `Scanner` (there's nothing to type into), streams, classes with type parameters of their own, classes without a name, errors of your own, `byte` and `short`, labels, `...` parameters, `TreeSet`, `LinkedList`, `ArrayDeque`, iterators, streams, `subList`, `computeIfAbsent`, `System.exit`, `System.err`, clocks, or `%x` in a format. Each is said to be the app's lack, on its line, with what does the same (`says.ts`): `subList` would have to change with its list, so a loop takes its place. What came after Java 8 (`repeat`, `List.of`, `addFirst` on a list, `var`, a `switch` that gives a value, records, text between `"""`) is said to be that, and what to use.

`run` takes limits: steps, printed lines, and a time to be done by, which it looks at every few thousand steps.

### Where it's known to differ

- **The last digit of `Math.sin`, `cos`, `tan`, `atan2`, `hypot`, `pow` and `exp`** can differ, since Java and the browser have their own. No problem prints one unrounded.
- **An object's address,** as in `Drive@1b6d3586`, shows as `Drive@…`. Java's changes from run to run.
- **A few doubles print with a digit too many** in Java before 19: `2e23` came out as `1.9999999999999998E23`. The app prints what newer Java does.

- **A message that isn't the same in every Java,** like the one for a null that's used, isn't printed. The reader says so and doesn't count the try. Nor does it print a map or a set whose order comes from addresses, which changes from run to run. With text and numbers as keys the order is Java's own.
- **Calls inside calls** go 300 deep at most, less in a crowded method, where Java has room for thousands: the browser's own stack is in the way. No question needs more than about 30, so an answer that gets there has no end to it. Keep it that way in a new one.

## The robot

The FTC lessons run on a made-up robot that prints what each motor and servo did, and for how long. Its clock moves a little whenever it's asked something, so a loop that waits for a timer or for stop comes to an end. A device fetched after start is said, and so is a servo sent anywhere before it. Its motors count 2000 ticks a second at full power, and can be told to go to a place, or be jammed. A flywheel (`Sim.wheel`) is heavy: it gains 1000 ticks a second in a second, loses 400 when it's off, and a ball takes a quarter of its speed (`Sim.balls`). `setVelocity` holds a speed as far as the battery can (`Sim.battery`), and a power in `RUN_WITHOUT_ENCODER` is a share of what the battery has. `aWasPressed()` and its like are true once for a press, for whoever asks first, and a press waits until it's asked about. With `left_drive` and `right_drive` it turns, for its IMU, and moves nearer to a wall, for its distance sensor. Where it ended is printed to the nearest 100 ticks, 5 degrees or 5 cm. A robot that steers itself is said in brief (`Sim.brief`): the most power each side got, with its sign, and where it ended. Its names and signatures follow the FTC SDK. The facts came from these, and no code was copied:

- The SDK's Javadoc, `ftctechnh.github.io/ftc_app`: `OpMode`, `HardwareMap`, `DcMotor`, `DcMotorSimple`, `Servo`, `Gamepad`, `ElapsedTime`, `Range`.
- The samples in `FIRST-Tech-Challenge/FtcRobotController`: `BasicOpMode_Linear`, `BasicOpMode_Iterative`, `RobotTeleopPOV_Linear`, `RobotTeleopTank_Iterative`, `RobotAutoDriveByTime_Linear`, `ConceptScanServo`, `ConceptGamepadEdgeDetection`.
- The RobotCore 12 Javadoc, for `aWasPressed()` and the others like it.
- The Javadoc of `DcMotor.RunMode` and `DistanceSensor`, and the samples `RobotAutoDriveByEncoder_Linear`, `RobotAutoDriveByGyro_Linear`, `BasicOmniOpMode_Linear`, `ConceptMotorBulkRead`, `SensorREV2mDistance`, `SensorIMUOrthogonal` and `RobotHardware`, for units 14 and 15.
- The Javadoc of `LinearOpMode` for what it has to wait with (`idle`, `sleep`, `opModeIsActive`), the SDK's `build.common.gradle` for Java 8, and Java's own for `BooleanSupplier`, for `wait-until`.
- For units 25 to 27, read in December 2026:
  - The RobotCore 12.0.0 Javadoc on `javadoc.io`: `DcMotorEx` (`setVelocity(double)` and `getVelocity()`, in ticks a second) and `Gamepad` (`aWasPressed()`: whether it was pressed since the last call of the method).
  - The SDK's Javadoc for `AngleUnit`: `normalizeDegrees(double)` is static, and gives -180 up to, and not, 180.
  - The FTC docs: “Motor Modes and Encoders” (`RUN_WITHOUT_ENCODER` is a share of the battery's power), “Understanding AprilTag Detection Values” (range, and a bearing in degrees, counterclockwise above 0), “AprilTag Pose” (`ftcPose.range` and `ftcPose.bearing`, each a double, and that a tag outside the library may have no pose, so its metadata is checked for null first).
  - REV's docs, `docs.revrobotics.com`: “Encoder Basics” (`RUN_USING_ENCODER` makes up for a low battery, so pick a speed that a low one can reach), “Setting Velocity” (rpm to ticks a second), and “Programming Intake and Flywheel” (feed only when the wheel is near its speed).
  - The sample `RobotAutoDriveToAprilTagTank`: a bearing above 0 turns the robot counterclockwise.
  - The competition manual's section 10, version TU14: autonomous is 30 seconds. FIRST's safety manual: goggles, and hair and loose clothing kept away.
- The FTC docs, `ftc-docs.firstinspires.org`, on OpModes and configuration, motor modes, and the IMU.

What the lessons rely on: a stick pushed up reads -1; a button is true for as long as it's held; motor power runs from -1 to 1 and holds until it's changed; a servo's position runs from 0 to 1; `init()` runs once and `loop()` over and over; an unknown device name stops the OpMode; and a `LinearOpMode` has to call `telemetry.update()` itself. From unit 14 on: a target has to be set before `RUN_TO_POSITION`, or the OpMode stops; `isBusy()` is true while the motor is on its way; after `STOP_AND_RESET_ENCODER` a motor stays off until it's given a mode that runs; yaw runs from -180 to 180 and goes up to the left; a REV 2m distance sensor with nothing in reach reads about 819 cm, and never `distanceOutOfRange`, as the SDK's own source has it; the yaw is kept from one OpMode to the next until `resetYaw()`; and on `MANUAL` a hub gives the same numbers until its cache is cleared.
