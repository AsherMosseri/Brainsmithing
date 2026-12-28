# SAT

24 skills in six units: the test and how to work; what a text says; what a text shows; sentences that hold together; lines and curves; and ratios, data and shapes. What the lesson pages share is in `docs/lessons.md`.

**To show on the page:** SAT is a trademark of the College Board, which isn’t connected with this page.

## What it's made of

- **One lesson on the test itself** (`sat.test`), with only what its makers' own pages say, as read in December 2026. **One on how to work** (`sat.work`): the pace, skipping and coming back, guessing, and putting an answer back in.
- **Thirteen on reading and writing.** Every text is ours, about 15 to 60 words. The true ones, from hermit crabs to the Erie Canal, name their source in `data/lessons/sat.json`. The rest are plainly made up: a neighbor's drums, a clock that ran slow for nine years.
- **Nine on math,** mostly made by code. Each asks in the test's two forms, four choices and a typed answer, and in others too: which line of someone's work doesn't follow, which statements are true, how sure.
- **Every wrong number has a mistake behind it,** and says which: the percent taken of the new price, the diameter for the radius, the step read as if x went up by 1.

## What it isn't

- **No question is from a real test, a book or a site,** and none is made to look like one. The questions are asked in our own words, not in the test's.
- **It says nothing about a score.** Our questions have never been tried on thousands of people, so a percent here isn't an SAT score. The makers' free practice tests are for that.
- **No clock, and no hurry.** It's years of time, and one skill at a time. A mixed set can show the time, if it's asked to.

## Mixed sets

"Mixed sets", under Practice (`/sat-sets`): ten questions of one half, mixed the way the test mixes them. Working out what each one wants is part of it, so nothing on the screen says which lesson a question is from.

**How it goes**
- Questions can be answered in any order. "Come back to this" marks one, and "See all ten" lists them. Any answer can be changed until "See how it went".
- After that: "7 of 10", which lessons to go over, and each question with what was answered, what that mistake was, and why the right one is right. No percent, and nothing about the test's own score.
- **No clock.** "Show the time" counts up, and at the end the test's own pace is said once: about 12 minutes for ten in reading and writing, 16 in math. Time with the page out of sight isn't counted.
- The math half has the scratch pad. Each question keeps its own page until the set is done. It's in the page's memory alone, so a reload loses it.

**Which ten.** The makers publish what share of the test each part has (`specs` in `data/lessons/sat.json`), and `SHARE` in `src/gen/sat/sets/kit.ts` has the same numbers.

| Half | Of ten questions, on average | In what order |
|---|---|---|
| Reading and writing | 2.8 on words, purpose and two texts; 2.6 on main points and evidence; 2.6 on the rules of writing; 2 on links and notes | In that order, like with like, easy to hard |
| Math | 3.5 algebra, 3.5 curves and growth, 1.5 data, 1.5 shapes. Two or three are typed | Easy to hard, whatever they're about |

**How hard.** Each question has a level from 1 to 3. Even the first set has one easy question, five in the middle and four hard ones. Eight right or more moves the next set up a step, and four or fewer moves it down, unless more than two were left blank. There are four steps for each half, and the page never mentions them.

**The hardest math.** Seventeen kinds turn on an idea, not on longer arithmetic: a system asked for a + b, a letter in two places and one solution, a root that lets in a false answer, a circle to complete, the percent that undoes two others. The first step has none of the ten, then one, three and seven. They come at the end of the set, and each has an idea of its own.

**Past those.** Twenty-nine more kinds keep a letter in to the end, or join two ideas or three: x + y in terms of a, a parabola's a + h + k, the slope of a line that touches a circle, the area of a slice from its angle in radians and the way around it, a tank that's part drained and filled again. The top step has five of these among its seven, and the step below has one. They're last. Eleven are answered in letters, and eighteen with a number, typed or picked. After the set, each has its idea in a line and then its steps, one thing to a line.

| Where they belong | Kinds |
|---|---|
| Lines and systems | A letter that makes both sides match, or never; a right angle with letters in the points; a system in a; two speeds on one road; drained and filled again; a price that starts to count late; one line through three places, two of them with a k |
| Curves, powers and functions | a + h + k; the number at the end, in a; the sum and product of solutions, in k; two clues about a polynomial; a division with something left over; roots as powers; p% every so often; f(f(x)); a line that meets a parabola once, asked for x + y; two solutions that are so far apart, asked for the constant; two sides that are the same for every x, asked for a product; growth from two times that aren't the start |
| Data | A survey and its margin of error; a percent of a percent, back to the whole; an average that one number pulls; a rate in letters |
| Shapes | A line that touches a circle; how far a line runs inside one; a circle that touches an axis; the way around a slice; a sine that's a cosine; the height in a right triangle |

Each goes with one of the page's lessons, the nearest where none teaches it. Radians, remainders and roots as powers are taught in math, and math has no page of its own for a skill, so there's nothing to link to.

**Choices that don't give themselves away.** A test holds each of these for every seed.
- An answer in terms of k has a k in all four choices.
- No sine or cosine to choose from is over 1.
- Two angles that add up to 90 come with another two that do. The right one is at an end about half of the time.
- No height is over a parabola's top, and two or more are between that and a straight line up to it.
- One line of fit is what counting squares gives, on a plot where a square isn't 1 each way.
- A survey's margin goes with how many were asked, about 1 over the root of it.
- In a table that asks "what if the share were the same?", the two rows have different totals, and so do the two columns.

**What comes up again.** A text that's been read waits until every other in its part of the test has been, whatever their level. Two questions on one passage count as one text, and so do four goals for one table of notes. After that, the ones read least go first. Notes wait only for other notes, since there are ten of them. A kind of math takes its turn with new numbers. One that either of the last two sets had doesn't come back while another at its level is waiting, in its part of the test and with the same way to answer.

**Never two of one idea in a set.** f(g(4)) and f(g(x)) are one thing to know, and so are two tangent lines. `IDEAS` in `src/subjects/sat/sets.ts` has the kinds that go together, a line each.

**A set that was left** can be gone on with. "Ten new ones instead" asks once if there are answers in it.

**Where the questions come from** (`src/gen/sat/sets`)

| File | What's in it |
|---|---|
| `borrow.ts` | The lessons' own questions, 38 places in grammar, the short reading passages, and 36 places in math. Their keys and reasons are the ones they have at home |
| `made.ts` | Math made for the sets: inequalities in words and as a pair, fractions and decimals to type, a scatter plot and its line, percents one after another, angles between parallel lines |
| `hard.ts` | The seventeen kinds that turn on an idea, typed and with choices |
| `top.ts` | The twenty-nine past those |
| `notes.ts` | Notes in a table, four true sentences, and one goal |
| `texts.ts` | 11 texts of 60 to 120 words with a question each. Three are true and name their source, and eight are plainly made up |
| `typed.ts` | Reads 3.5, 7/2 and 14/4 as the same number. 2/3 wants three decimals, or the fraction |

**What's kept**

| What | Where |
|---|---|
| The set that's going, and the last one that's done, for each half; whether the time shows; which questions the last two sets begun here had | `sat.sets` on this device |
| How many of a finished set's answers are in the log, until all are: the rest go in when the page is next opened | `sat.sets.owed` on this device |
| Ten answers, once the set is done | The log, as `at` events with `blk: 'set'` and no grade, so no review moves |
| The step, when it changes | The log, as the settings `sat.step.words` and `sat.step.math` |

**Checked by:** `sets/check.ts`, which works every made question out again from the words on the screen, 200 seeds of each. For an answer in letters, `check-top.ts` puts numbers in for the letters, works the story through with those, and only one choice may agree each time. Math's borrowed questions go through math's own checker, every wrong choice too. A written question's key can't be worked out by code: `scripts/satsets-packets.ts` writes twelve sets out for a reader who hasn't seen the answers, six at the hardest step with `top` at the end, four of math alone with `math`, or two that have the kinds named after `with`.

**What only a real device can show.** Nobody has used this on a phone, and its browser tests were written without being run.
- Whether a text and four choices are comfortable on a small phone, and whether "Next" is where a thumb expects it.
- Whether the keyboard leaves room for a scatter plot and the box under it, and whether "/" and "−" are quick enough to find.
- What VoiceOver says on going from one question to the next, and at "Come back to this".
- Whether 70 words and four choices fit without a long scroll, and whether a root over a square reads well in a choice.
- Whether a question at the top step fits with its choices, and whether a root and a power in a power are big enough to read.
- Whether a set is still there after the phone has thrown the page out in the middle of it.

## Easy to get wrong

| It says | Because |
|---|---|
| "For most people a guess beats a blank", and never that a wrong guess can't matter | The makers' page says most students should guess. It also says that scoring looks at how likely a set of answers is to be guesses |
| A text is 60 words at most, though the test's go up to 150 | A longer one is a wall on a phone, and the shared checks hold every scene to 62 words |
| 86 signs in Sequoyah's system | The Park Service's page. Others say 85 |
| The first book wagon went out in 1905 | The county’s own history pages: April 1905, two horses. Two others give 1904 for buying it, or for its coming to be |
| 0.667 will do for 2/3, and 0.67 won’t | The makers’ directions. A decimal has to fill the space |
| Sine, cosine and the equation of a circle aren’t on the formula sheet | The makers’ directions, which print the sheet |
| “One spin”, not “one day”, for a planet | NASA’s hours are for one full turn. On Venus, one sunrise to the next is another number |
| “Leave off any minus sign”, where something shrinks | −20% would be fair to type for “by what percent did it shrink?”, and the box counts only 20 |
| "The benefits", for street trees | The page counts more than money, such as cleaner air |
| "Is", "was" and "looks" for a team | American English. British English often has "are" |

## The checkers

`check.ts` works every made question out again from what's printed. It has a small reader of expressions of its own, and puts numbers in until one fits. The story ones are followed a step at a time: the bill grows month by month, the cells double. The words for the grammar questions (which clauses, which links) are typed a second time.

## What it leaves out

In a lesson a typed answer is always a whole number, since the kit reads no fractions. The mixed sets take fractions and decimals, and have inequalities, a scatter plot and angles between parallel lines. No lesson teaches those yet. Radians come up in one kind, and no lesson here teaches them. Not covered at all: poems and old novels. Apostrophes come up in lines to choose from, never to type, since the page's judge doesn't look at them.
