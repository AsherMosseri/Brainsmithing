# The lesson pages

Twenty-two subjects have a page of their own: Spanish (`docs/spanish.md`), Spanish reading (`docs/lectura.md`), Italian (`docs/italian.md`), Spanish by ear and Italian by ear (`docs/listening.md`), Java (`docs/java.md`), How computers work (`docs/computers.md`), Money (`docs/money.md`), Business (`docs/business.md`), Everyday skills (`docs/skills.md`), Speaking and people (`docs/speaking.md`), Clear thinking (`docs/thinking.md`), Geography (`docs/geography.md`), Maps and flags (`docs/maps.md`), History (`docs/history.md`), Biology (`docs/biology.md`), Chemistry (`docs/chemistry.md`), Physics (`docs/physics.md`), Earth and space (`docs/earth.md`), Engineering (`docs/engineering.md`), SAT (`docs/sat.md`) and Sources and short answers (`docs/exam.md`). Each has short lessons, questions and spaced review. They're opened from one quiet list, **Lessons**, which is a row on Today from the first day, under the plan. Above it, once a subject has been started, "Go on with Java" opens what's next in the one used last (decision 438). The list has six headings (Languages with five, Computers with Java, Small programs (`docs/programs.md`) and How computers work, Everyday life with five, Out loud and Handwriting, The world with Geography, Maps and flags and History, Science and engineering with five, Tests with SAT and Sources and short answers), with a line on each subject and what's next in it. `/java` and `/spanish` open as they did. On each page, only the unit with the next lesson is unfolded (decision 419). Three rows aren't lessons, and nothing in them is next: Small programs has programs to write, Out loud has things to say (`docs/aloud.md`), and Handwriting has letters to write (`docs/hand.md`). Say it, in Spanish and Italian (`docs/say-it.md`), isn't on the list: a line under Practice on each language's page opens it.

None of them touches the day's session. What's learned comes back in a page's own Practice, and in **Go over a few**, a row on Today when something is due (below). No plan reads their cards, no setting turns them on, nothing is locked, and nothing counts days or points.

## Where things are

| Files | What they hold |
|---|---|
| `src/subjects/lessons/catalog.ts` | The rules every page shares: where a skill stands, what's next, what's due, what a lesson asks, what an answer leaves in the log |
| `src/subjects/lessons/sitting.ts` | A sitting: tries, hints, leaving and coming back |
| `src/ui/lessons/Lessons.tsx`, `Question.tsx` | The page and the screen around a question |
| `src/ui/lessons/Door.tsx`, `load.ts` | Fetches a page the first time it opens, or when one of its questions comes up in Go over a few |
| `src/subjects/lessons/over.ts`, `src/ui/lessons/Over.tsx` | Go over a few: what's picked, whose turn it is, and its screens |
| `src/ui/lessons/page.ts`, `keep.ts`, `askable.ts` | What a page lends to it, what an answer leaves in the log from either, and which subjects can be asked on this device |
| `src/ui/lessons/List.tsx`, `subjects.ts`, `titles.ts` | The Lessons page, its headings with a line for each subject, and every lesson's name |
| `src/ui/lessons/next.ts`, `src/ui/More.tsx` | "Go on with", and the rows on Today |
| `src/gen/plain/`, `src/subjects/plain/`, `src/ui/plain/` | What the eighteen plain subjects, all but Java, Spanish and the two by ear, share: how a question is written, made, judged and drawn |
| `src/ui/plain/lines.ts` | A tree, letters of DNA, equations and a map of districts, in words for a screen reader. A cliff's layers and a map of air pressure are in `src/gen/earth/said.ts` |
| `src/ui/plain/tongue.ts`, `src/ui/italian/tongue.ts`, `src/ui/lectura/tongue.ts` | Which words are Italian or Spanish, for a screen reader |
| `src/gen/plain/subjects.ts` | The little the main file knows of those eighteen: names, prefixes, versions |
| `src/gen/listening/`, `src/subjects/listening/`, `src/ui/listening/` | The two pages by ear: their own kinds of question, judge and screen |
| `data/lessons/*.json` | What each fact rests on, with the page it was read on. The app doesn't ship it |
| `scripts/lessons-blind.ts` | Packets for a reader who didn't write them, a key, and everything written with its source |

The main file grew by 2.3 KB (0.8 compressed) for the first three plain subjects, 1.2 (0.5) for the sciences, 1.5 (0.5) for Business, Everyday skills, and Speaking and people, 1.7 (0.6) for Geography, History and Engineering, and 2.0 (0.7) for SAT, Italian and Spanish reading. Maps and flags came in with 34 mental-math tricks, 1.9 (1.0) for all of it. Money is 103 KB (36 compressed), Clear thinking 287 (104), How computers work 98 (36), Biology 139 (50), Chemistry 122 (44), Physics 121 (41), Business 143 (53), Everyday skills 137 (51), Speaking and people 136 (48), Geography 126 (48), Maps and flags 120 (40), with 5 (2) to draw with, 35 (10) of flags and 21 maps of 5 to 14 each, History 115 (45), Engineering 134 (50), Earth and space 145 (55), SAT 146 (53), Italian 130 (47), and Spanish reading 141 (58), with 22 (9) they share, and the list is 24 (11). Sources and short answers is 183 (65), its longer questions in parts included. Spanish by ear is 95 (32) and Italian by ear 53 (18), with 32 (12) they share. Each subject is a file of its own, fetched when its page first opens and kept with the rest of the app for offline use.

## Go over a few

A row on Today, under "Go on with", when a finished lesson is due (decisions 520 to 523), unless that row already offers practice in the only subject with any. It asks eight questions, or as many as are due, from lessons that are done, mixed so that two from one subject don't come in a row where that can be helped.

- **What's due** is what each page's Practice would ask first. The subject that has waited longest has the first turn, then each of the others, then round again.
- **Each subject keeps a sitting of its own inside it** (`sitting.ts`), so tries, hints, "I was right" and the log are as on its page. `over.ts` only says whose turn it is.
- **Eleven questions at most.** The first three that are missed come back another way. `comesBack` in `over.ts` says whether one will, and the question's screen goes by that.
- **Lessons this version doesn't have are left out:** by their names (`hasLesson` in `next.ts`) once those are here, and again once the subjects are (`onlyKnown`).
- **It isn't kept on the device.** Each answer is in the log when it's gone on from, or when the sitting is left. The rest is still due.
- **After a miss,** "See the lesson" opens its idea and example over the question. The end lists the lessons that were missed, each a way to its own page, but none in wind-down or after bedtime, when the lessons are closed.
- **Java** asks a gap, lines to order or what it prints (`JAVA_SHORT`), and never a whole line to write or fix.
- **By ear** only where the device has a voice. "I can't listen now" goes on without those.

## The kinds of question in the plain subjects

| Kind | What it asks | Tries |
|---|---|---|
| `number` | A number to type | 2 |
| `word` | A word or a short code to type | 2 |
| `order` | Steps to put in order | 1 |
| `all` | Every one that holds, of four to six | 1 |
| `wrong` | The line that's off, in a slip, a receipt, an argument | 1 |
| `sure` | True or false, and how sure: 50 to 99% | 1 |
| `predict` | What will happen, then what does | 1 |
| `choose` | One of four | 1 |

Every answer says why in a line or two, right or not. A pick has one try, since the answer is on the screen. Something typed has two.

What counts as a miss is only a wrong answer, never its form (`src/gen/plain/judge.ts`):

- A number may have its sign, its commas, its own unit, or a `k` or `m` for thousands or millions. With any other unit, or anything else beside it, it's asked for again and not counted. So is one a cent off, one rounded too far, a percent typed as a decimal, and cents typed as dollars.
- A whole-number answer needs that whole number, unless the question says about, nearest or roughly. `27.54` for 28 sales is asked for again.
- Hex, binary and codes like `5W5B` are read letter by letter, never as numbers, and with no allowance for spelling. Spaces, commas and `0x` don't matter. Zeros in front matter only where the question says how many digits.
- "Show me" isn't an answer: how sure is logged only when it was checked.

With a choice picked and nothing left to pick, Enter checks, even with focus still on the choice, and Space takes it back. On any other choice Enter picks it.

A lesson asks six or so, each kind once before any comes twice. "I know this" asks three, never one of four.

## What a science lesson draws

Money, Clear thinking and How computers work show their lines of code as they are. In a skill whose id starts with `sci.`, `src/ui/plain/Scene.tsx` does more:

- **A tree** (lines with `┤`) is one picture. Its lines touch, and a screen reader is told it fork by fork: "Fork 1 leads to Lizard and to fork 2."
- **Lines whose places matter** (two spaces in a row, as in a piece of the periodic table) are never wrapped. They're 27 characters at most, which fits the narrowest phone, and they scroll in their box if the text is made bigger.
- **An equation** wraps between its parts and goes on under itself, and `6 CO₂` stays in one piece, here and in any sentence. Its arrow is read as "gives".
- **Letters of DNA or RNA** are read one at a time.
- **A table** has four columns at most, with smaller margins on a 320 px phone so no word is cut.
- **A chart's title** goes on two lines where one would be wider than the picture (`src/diagram/draw.ts`).

`src/ui/plain/scenes.test.tsx` looks at every scene for this. It's done from the markup and from measured lengths, not in a browser.

## What the three subjects about people draw

Business (`biz.`), Everyday skills (`life.do.`), and Speaking and people (`life.say.`) have words and tables only: a receipt, four lines of a contract, a timetable, what each person said. The same test looks at all of them:

- **A row of two** is a name and what goes with it, so a message is read with who said it. Long ones wrap in their own half.
- **A row of three or more** has a head on every column, and a column is never narrower than its longest word. Without that, a name like "Yuki" could be squeezed until it split.
- **A row of one** goes right across: "Nobody uses any water", between two readings of a meter.
- **Only a file's name** may break in the middle of a word, at 320 px.

A table of two columns whose first row is really a heading ("Food | Inside, on the thermometer") is drawn and read as any other row, as in Money. The kit has no way to say it's a heading.

## What Geography, History and Engineering draw

Geography (`geo.`), History (`hist.`) and Engineering (`eng.`) are words and tables too, drawn as in the three subjects about people: a table of countries, dated events with the year first, the parts of a frame in words. Three things are more than that:

- **A map of districts** (`geo.districts`) is lines of letters, a P or a Q for each voter. A screen reader is told each row by its number, "Row 1: P, P, Q", so a column can be found by counting. It says nothing about who wins.
- **A bar chart** of a country's ages (`geo.pyramid`), and **a line graph** of a year's temperatures (`geo.climate`) or of an arm that's told to turn (`eng.feedback`).
- **A table of two columns with nothing in its first cell** has heads, like a wider one.

Earth and space (`earth.`) is drawn as these are, with two kinds of lines of its own: a cliff in rows of letters (`earth.layers`), and a map of air pressure in rows of numbers (`earth.wind`). Their places matter, so they're never wrapped, and a screen reader is told each row in words (`src/gen/earth/said.ts`). It has a grid with stations on it too (`earth.quakes`), and line graphs.

A drawing with arrows for forces isn't in the kit. The lesson says it in words. A map to look at is: `docs/maps.md` says how.

## What SAT, Sources, Italian and Spanish reading draw

SAT (`sat.`), Sources and short answers (`src.`), Italian (`it.`) and Spanish reading (`es.r.`) are words, tables and a few lines of math, and the words of a table stay whole as in the three before. Sources has a line graph and two maps with a year on each place. SAT has bar charts in one lesson (`sat.numbers`), and a line in small print on whose trademark it is (`note` in `plainScreen`). Two things are new:

- **A text to read** (`es.r.`, where every row has one cell) isn't a table. It's paragraphs in the reading font, with a line down the side. One lesson has a row right across a table (`es.r.food`).
- **Words in another language.** On these two pages what's between backticks is a word, in italics, and not code. It's marked `lang="es"` or `lang="it"`, and so are whole cells, questions, choices and the box to type in, where that can be told.

| Marked | By what |
|---|---|
| Spanish reading: its texts and tables, and what's between backticks | They're always Spanish |
| Spanish reading: a question, its choices | `src/gen/lectura/tongue.ts` |
| Italian: a word between backticks | Italian, unless something says Spanish: a letter like ñ or á, "Spanish" just before it, its column, or the list in `src/ui/italian/tongue.ts` |
| Italian: a cell with no backticks | Only if it's sure: an article in front, a verb, a word off the menu |
| What's typed | What the question asks for |

A new Spanish word in an Italian lesson, with no letter or word near it that says so, goes on that list. What isn't marked: the names of the lessons and units, what's told as steps are put in order, a cell with two languages in it ("nono, ninth"), and syllables ("te-LE-fo-no").

## How a question is written

In a unit's file, one after another, as lines:

```
@wrong rent own
| Rent | $900
| Food | $300
| Total | $1,300
? Which line is off?
- Rent ~ Nothing here says so.
- Food ~ Nothing here says so.
= Total
> $900 + $300 is $1,200.
```

| A line starting | Is |
|---|---|
| `@kind name fact fact` | A new question, its name in its skill, and the facts it stands on. `own` is one made up here that rests on nothing but itself |
| nothing | The situation, in words |
| `\|` | A row of a slip, a receipt or a source card |
| `` ` `` and a space | A line of code |
| `?` | What's asked. For `sure`, the claim |
| `=` | Right. For `sure`, true or false. For `number`, the number and its unit |
| `&` | Another way to type the word |
| `-` … `~` | A wrong one, and what's said to someone who took it |
| `+` | A step, in its right place |
| `<` | What happens, for `predict` |
| `^` | A second hint |
| `>` | Why |

Questions with numbers are made by code: a name and a function of the random numbers, in the skill's `make`. Each one needs a checker of the same name in the subject's `check.ts`, which sees only what's printed and gets the answer another way.

## How to add a subject

1. Write its units in `src/gen/<subject>/units/`, with `skill()` from `src/gen/plain/kit.ts`. 20 to 24 skills in five or six units. One that grows past that is checked in parts, as Clear thinking is. An id goes in the log, so it's never renamed.
2. Join them in `index.ts` with `bankOf`, write `check.ts`, and test both with `checkBank` from `src/gen/plain/check/checks.ts`.
3. Put each fact in `data/lessons/<subject>.json`, in your own words, with the page you read it on.
4. Add the subject to `src/gen/plain/subjects.ts`, its page to `src/ui/<subject>/`, a line in `src/ui/lessons/load.ts` and a door in `Door.tsx`, a path in `src/app/router.ts`, a case and a title in `src/ui/App.tsx`, and a line of 60 characters or fewer under a heading in `src/ui/lessons/subjects.ts`, with its titles in `titles.ts`. Add its news to `src/widget/news.ts`, and its bank to `scripts/lesson-sources.test.ts`, `scripts/lessons-blind.ts`, `e2e/lessons-answers.ts` and the lists at the top of the tests in `src/ui/plain`, `src/ui/lessons`, `src/subjects/plain` and `src/widget`.
5. When a skill's questions change after it has shipped, raise its version in `src/gen/plain/subjects.ts`.

A subject whose questions need a judge of their own, as Java's, Spanish's and those by ear do, writes its own `Course` (`catalog.ts`) and hands `LessonsPage` its question, and `pageOf` (`page.ts`) what Go over a few needs.

## What the tests hold every written question to

- Three kinds or more a skill, and twelve different questions or more.
- An idea of 80 words at most. Short sentences, American spelling, and no pronoun for someone who gave none.
- It's set in paragraphs of about 28 words, three sentences at most. Three or more things in a row go in a list: a line that starts with `- ` is an item, in an idea, a situation or a step (`src/ui/format.ts`).
- A reason, a note and a hint are three sentences at most. `scripts/walls.test.ts` looks at them all (`docs/walls.md`).
- An example with numbers of its own, not the idea's again, and one that takes the idea to do.
- One of four has exactly four, a reason for each wrong one, and never "all of the above".
- The right one isn't given away: it isn't much longer than the others, it isn't the only careful one, it doesn't repeat a word of the question that the others lack, and "always" and "never" aren't only in wrong ones.
- A listed wrong answer is a number someone could type, and it's listed once. Its unit is the same for 1 as for 20, so it never tells.
- What's said about a wrong choice is its own, not the reason everyone gets, and no note leans on where a choice stands.
- The line that's off can be anywhere. "Every one that holds" can be one, two, three or more.
- Every made question comes out the same when it's worked out again from what's printed, 400 times over.
- Every fact a question names has a source, and no source is left over.

They can't tell whether a wrong answer is one someone would really give, or whether a second one is right too. That takes a reader: `node scripts/lessons-blind.ts <packets> <keys> [everything] [seed] [one subject]`.

Notes never lean on where a choice stands ("the first three"), since the choices are shuffled. The shared test looks for such words, and each subject's own for more of them.
