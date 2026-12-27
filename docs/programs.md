# Small programs

24 whole programs to write in Java, and a blank page for any other, at `/programs`. It's on the Lessons page right after Java, and the Java page leads to it. You add one thing at a time, run it whenever you like, and check each step. When it's done, it's yours to change. The app never writes a line of it for you. It isn't part of a session, nothing is scored, and it closes in the evening when lessons do.

## The files

| File | What it holds |
|---|---|
| `src/gen/programs/bank/`, `kit.ts` | The programs in five groups, what one is made of, and how it's put together after any step |
| `src/gen/programs/check.ts` | What the tests hold every program to |
| `src/gen/java/whole.ts`, `wide.ts`, `limits.ts` | A whole program read, run and checked; what only whole programs may use; how far one may go |
| `src/gen/java/says.ts`, `ends.ts` | What's said of Java the app doesn't know, with what does the same; and a loop that can never end, or two chars added where text was meant, found in the program itself |
| `src/app/java-worker.ts`, `java-runner.ts` | The worker a program runs in, and what the page does with it: run, stop, give up on it |
| `src/sync/programs.ts`, `kept.ts` | The programs on this device |
| `src/subjects/programs/catalog.ts` | Which one is offered next, and what the log hears |
| `src/ui/programs/` | The page and its screens, the editor (`Editor.tsx`, with its keys worked out in `edit.ts`), and the words (`words.ts`) |

The page is a file of 212 KB (64 compressed) with 3 KB of styles, fetched when it first opens. The worker is another, 201 KB (66 compressed), fetched right after it, and it's the only place the Java reader is in. Both are kept for offline use. The main file grew by 0.7 KB (0.2 compressed), and the Java page by 23 KB (8), for what the reader learned, with 4 KB of that in a file the two pages share.

## A program

What it does in a sentence or two, and what it prints when it's done. Then three to six steps, and in each:

1. **What to add,** in a few sentences, with the lines it has to print where there are any.
2. **The idea on something else:** a line and a few lines of code, never the answer.
3. **Run** shows what it printed. **Check** tries the step's checks. The ones that pass get a line each. The first that doesn't says what went in, what came out and what was expected.
4. **Hints,** when they're asked for, in order: the idea; one run, looked at closely; another problem of the same shape.
5. **One way to write it,** to hold beside yours, once the step has passed, or after all three hints and three different tries that didn't. The same text checked twice is one try, and so is one that didn't compile.

At the end is **Make it yours**: three changes to try, which nothing checks. A step that's been open can be gone back to. "Start this program over" asks first, and undo in the box takes it back.

**There's nothing to type in while a program runs.** Lists of guesses, moves or commands stand in the program, and the page says so once.

The six robots are plain classes with made-up numbers: no season's rules, no team, no SDK, and nothing from a course. All 24 were written for the app.

## The editor

- **Enter** keeps the indent, goes two further in after a `{`, and puts its `}` below when it has none. A `}` typed on a line of its own steps back out, or goes past the one that's just below when every `{` has one.
- **Tab** steps in and **Shift Tab** out, for a line or for all that's selected. So there's another way out of the box: **Esc, then Tab.** It's said under the box, and it's the box's description for a screen reader.
- **Undo** is the page's own, so the row of keys has it too, and "Start over" can be taken back. ⌘ or Ctrl with Enter runs.
- **On a touch screen** a row above the keyboard has the signs that are hard to reach, step in, step out, undo and redo. Autocorrect and capitals are off, and the letters are 16 px or more, since an iPhone zooms in on less.
- **A long line scrolls sideways in the box,** never the page, and doesn't wrap: a line's number has to stay beside it.
- The code has no colors. Colored code in a box that can be typed in is a second copy laid under the first, and on a phone the two drift apart.

## Where the code goes

**It stays on the device,** in a database of its own (`brainsmithing-programs`), saved at every change, so there's nothing to lose in a crash or a new version. It isn't synced and isn't in a backup from Settings, and the page says so. "Copy the code" on the blank page takes a program elsewhere. If the device won't save, everything still works, the page says that it isn't saving, and it tries again every few seconds. With two tabs open, the later change stays.

The log hears that a program was finished (`prog.tip`, "placed", or "rebuilt" after that) and nothing else: no tries, no hints, no code. A session that's waiting isn't changed by it, and FOLD_VERSION is the same.

## Running

The program runs in a Web Worker of its own, so the page never freezes.

- **It's stopped after 2 seconds,** or 200 million steps, or 400 printed lines, whichever comes first: "Stopped after 2 seconds. Is there a loop that never ends?", with the line it was on. Where nothing in the loop can change what it asks about, and nothing in it leaves, it says that instead, on the loop's own line: "This loop never ends. Does anything in it change `i`?" Two seconds is 10 to 20 million steps on a computer, so time is what ends a loop. Calls nested too deep, and text or lists too big to hold, are stopped as well.
- **Stop** shows up once a run has gone on for a third of a second. It ends the worker at once and starts another for the next run. If the worker doesn't stop by itself 1.5 seconds after it should have, the page does the same.
- **What it printed is read out once,** as a whole, by a screen reader.
- **What's typed is walked through by the app's own reader** and never run as JavaScript.

What went wrong is said with its line: "Line 6: There's no semicolon at the end." What the reader doesn't know is said as the app's lack, under "This app can't run that", and never as a mistake, with what does the same here: "This app's Java doesn't know stream. A loop does the same." What's newer than Java 8 is said to be that, all in the same words. Code words in a message stand between backticks: they show in the code font, and are read out without the marks. `docs/java.md` lists what it knows.

## Is it right?

Every program after every step, each check, and 289 likely mistakes run in real Java too (`npm run check:java`), and have to print the same there.

`src/gen/programs/programs.test.ts` holds each step to this: its own answer passes, the step before's doesn't, each likely mistake fails a check, no example or hint holds a line of the answer worth having, and no program is longer than 90 lines.

## Adding one

A program is a `Program` in one of the bank's files (`kit.ts` says what each part is). Its steps are kept as parts of the class, so each writes down only what it adds or changes.

- **`checks`:** `call('tip(50.0, 20)', '10.0')` for a value, `runs(lines, prints, about)` for lines to run, and `lines(…)` for what the whole program has to print, in that order, whatever stands between. `given({ moves: '"RRUR"' }, about, lines, never)` runs it again with another value where `main` makes a variable, so an answer that always prints the same, or leaves out the other way it can go, is found out. `never` is what can't be printed then. A method's `private` is no trouble: the checks see it.
- **`slips`:** two to four likely mistakes, each a piece of the answer and what might be there in its place. Every one has to compile and fail. Think of both sides of every limit, the first and the last of a list, two things that share a row, and text made while it runs (`new String("rock")`), which == gets wrong.
- **An example that's the answer with other words in it gives it away.** Show the one new thing by itself.
- **`like` and `other`** are on something else. The test finds lines that are the same as the answer's.
- **What it prints has straight apostrophes, and few.** A phone types curly ones, so the reader straightens them all.
- **An id never changes** once it's live: it's in logs and on devices.

## What only a real device can show

Its browser tests were written without being run, and nobody has used it on a phone or with a screen reader. Try these on an iPhone, in Safari and from the Home Screen:

- That the line being typed stays above the keyboard, on a new line at the end of a long program too, and that nothing jumps.
- That the numbers stay beside their lines, with larger text as well.
- The row of keys: whether a tap leaves the keyboard up, and whether undo there and shaking the phone get in each other's way.
- That the letters, a paste, and Enter's own `}` go in right with predictive text on.
- How long the first run takes, and whether Stop is quick when a loop has the processor.
- That what was typed is there after the app is closed from the app switcher in the middle of a line.
- What VoiceOver says for the box, for a run, and for Esc and then Tab with a keyboard attached.
