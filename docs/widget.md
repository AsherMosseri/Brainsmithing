# The file a phone's widget reads

`/widget.json` is a small public file: what the app teaches, what's new in it, and a word and a question for each day. Every `npm run build` writes it from the app's own content, so a widget that reads it keeps up by itself. There's no sign-in, and nothing in it is about anyone or their progress.

## What's in it

| Name | What it holds |
|---|---|
| `v` | 1. It changes only if the shape does |
| `app`, `url` | The app's name and address |
| `built` | When the file was written, in UTC |
| `note` | How the days repeat, for whoever reads the file |
| `subjects` | Each subject's `name`, `count` and `unit` ("24", "skills"), a `line` on it, and the page it opens (`url`) |
| `news` | Up to 8 items, newest first: `date`, `title`, `detail`, `url` |
| `days` | 60 days in a row, each with its `date`, a `word` and a `question` |

A `word` is as the app shows it when it's met: `word`, `pos` ("verb", "noun", "adjective"), `say`, `meaning` (its first sense) and `example` (its first). A `question` is a trivia fact: `subject` ("Trivia"), `prompt`, 2 to 4 `choices`, `answer` (the right one's place, from 0) and `why`.

It's about 40 KB (12 compressed), and never over 48.

## Its trivia

`/widget-trivia.json` has every trivia question in the app, for the widget's Next button: `v`, `subject`, `url` and `questions`, each with its `id`, `prompt`, 2 to 4 `choices`, `answer` and `why`. They're in one mixed order, the same at every build. It's about 120 KB, so the widget keeps 40 at a time, notes which ids it has shown, and comes back for more. A day's question in `/widget.json` is still one of the 200 or so short facts, for a widget that only reads that file.

## How the days go

- **They start the day before the build,** in UTC, so there's one for wherever the reader is. The reader looks up its own date.
- **After the last day they start over:** `days[(whole days since days[0].date) mod days.length]`. A new build comes sooner than that, most of the time.
- **A date keeps its word and question** from one build to the next. Its place comes from the date alone, in one mixed order of the bank. When facts are added, the order changes, and so can today's. The words added in December 2026 left the days already given out alone, up to February 24, 2027, and are mixed in from then on (`wordOrder` in `make.ts`).
- **Nothing comes twice** until the whole bank has: the 580 or so words and 200 or so facts that are short enough.
- **It isn't the order the app teaches in,** so the word on the widget is only now and then the one the learner would meet next.

## Adding to it

- **News is by hand.** Add a line on top of `src/widget/news.ts`: the day it went live (US Eastern time), a title of at most 24 characters and a line of at most 60, the screen it opens, and the subjects it's about. A test fails while a subject has no line.
- **A new lesson subject comes by itself,** from the Lessons page's list. If its line there is over 60 characters, the build says so: put a shorter one in `SHORTER` in `src/widget/subjects.ts`.
- **Any other new subject** needs a line in `src/widget/subjects.ts`. A test names the folder that has none.
- **Counts and days need nothing.** They're read from the subjects' own lists.

The 24 game, the sprint and word parts aren't subjects of their own here.

## Where things are

| File | What it holds |
|---|---|
| `src/widget/shape.ts` | The file's shape, its limits, and what's checked before it's written |
| `src/widget/make.ts` | The file, from the banks and a date |
| `src/widget/subjects.ts`, `news.ts` | Each subject's line and count; the news |
| `src/widget/trivia.ts` | The trivia file, its limits and its checks |
| `src/widget/index.ts` | Loads the banks. Only the build runs it: the app never imports it |
| `scripts/vite-widget.ts` | Writes both files at build, and serves fresh ones in `vite dev` |

If a bank is empty, or something is missing or too long, the build stops and says what. The service worker neither keeps the files nor answers for them, so they're always the ones on the server.
