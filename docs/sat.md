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
- **No clock, and no hurry.** It's years of time, and one skill at a time.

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

The test takes a fraction as a typed answer. Here a typed answer is always a whole number, since the kit reads no fractions. Not covered either: poems and old novels, a scatter plot drawn as a picture, radians, angles between parallel lines, and inequalities. Apostrophes come up in lines to choose from, never to type, since the page's judge doesn't look at them.
