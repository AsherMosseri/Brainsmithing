# Sources and short answers

How to read a source and answer on paper, for any class: 24 skills in six units, and 16 longer questions in lettered parts. The page is at `/sources`, under Tests. What the lesson pages share is in `docs/lessons.md`.

The units: what the question asks for; tables and graphs; maps; a text or a picture; claim, evidence, reasoning; and time and marks. The files are called `exam` and the page isn't, since no exam is what it's about.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/exam/units/` | The lessons, written as the other plain subjects are |
| `src/gen/exam/atlas.ts` | Two maps with a year on each place, and what a screen reader is told of them |
| `src/gen/exam/check.ts` | The second working of every made question. Test code |
| `src/gen/exam/tasks/` | The 16 longer questions, and how one is written (`kit.ts`) |
| `src/subjects/exam/catalog.ts` | Which is offered next, and what the log hears |
| `src/sync/answers.ts`, `kept.ts` | The answers on this device. `kept.ts` is what Small programs' store was, made to hold either |
| `src/ui/exam/` | The page, the page of longer questions, writing and marking |
| `data/lessons/exam.json` | What each fact rests on, for both |

## The lessons

- **Sources are ours or real, and plainly one or the other.** Made-up towns (Teval, Orland, Marden) can't be looked up. Real ones, such as the reindeer of St. Matthew Island or the Factory Act of 1833, name their fact. Most were in the bank already, under Geography, History and Biology, with the same pages.
- **No exam, board or course is named,** so there's no trademark line. A test looks for the names.
- **Nothing claims to know how a certain teacher marks.** "Teachers differ a little. If yours says what a verb means, go by that."
- **A second key for what's made.** The checker tells an answer's verb by its own words, adds where the maker multiplies, reads the line graph from the words that stand in for it, and counts the numbers on the map.
- **A question rests on its lesson.** What the idea and the example don't say isn't asked, or gets one line in the example: "account for", 1 to 25,000, where a graph's side starts, what would fit in a hall.
- **A lesson has two or three ideas, and its questions use each one.** "What a map hides" had five. Where a color's cut-off goes, and how flat maps bend the Earth, are out.
- **A graph's lesson shows a graph.** `chart` beside `example` draws one there (`src/gen/plain/kit.ts`).
- **"Every one that fits" always has two or more.** One that fits is a pick out of four, or the odd line out.
- **No sitting asks the same question twice.** The shared rules see to it (`subjects/lessons/catalog.ts`), and a test plays lessons, checks and practice to the end, all right and all missed. The reading packets don't repeat one either.

## A longer question

```
text: `
Two countries in 2022:
| | Niger | Japan
| Under 15 | 47% | 12%
from: World Bank figures for 2022, rounded.
? Identify the country with the larger share of people under 15.
= The country’s name: Niger.
. Niger.
~ 47%. :: That’s the share. The part asks which country it belongs to.
```

`?` is a part, `=` what earns its point, `.` one answer that would, and `~` a near miss with what it lacks. `|` is a row, `from:` is where a real source is from, and a map is given beside the text. What's written after the table, or after the first line where there's a map, is shown under it. Four to seven parts, a point each. Two have no source: they work with whatever someone knows.

The learner writes, then sees all that for each part next to their own words, and marks it: "It's there" or "Not yet". A part that's marked "Not yet" has a box to write it again. When every part has a mark, it says "5 of 7 parts", and nothing else: no percent, no grade, no comparison with last time.

**To write a good one:**

- Each part can be marked by itself. A part never needs the answer to the one before. Where it would, it says what it stands on: on the two islands, which one makes the baskets, and the price.
- What earns the point is something a finger can be put on.
- A near miss is what someone who nearly knows it would write. What's said of it is the next step, never only "wrong".
- A number in an answer is worked out again in `tasks.test.ts` from the table it's read off.
- No two parts want the same idea.
- What earns a point isn't printed in a lesson. Gold in Cairo and Snow's map are only here, and the reindeer and Kadesh questions ask what no lesson says. Two still come close: part D on Egypt, to the example under "What a map hides", and part E on Kadesh, which tells who kept the town, as the lesson on two that disagree does.
- An id never changes once it's live: it's in logs and on devices.

## What's kept, and where

The answers are saved on this device at every letter, in a database of their own (`brainsmithing-answers`), each time through a question an entry of its own, with the questions beside the answers. They aren't synced and aren't in a backup, and the page says so. They can be copied and deleted. One that's opened and closed with nothing in it isn't kept.

The log hears that a question was finished (`part.ages`, with the marks a piece of writing has), and neither the words nor how they were marked.

## Easy to get wrong

| It says | Because |
|---|---|
| Women won the vote "for good" in Utah in 1896 and Washington in 1910 | Both had it before, and lost it in 1887. The Park Service's page |
| Wyoming is "the place" that came first, and not the state | It was a territory in 1869, and a state from 1890. The Park Service and the Senate say so |
| About 97% of Egypt's people live along the Nile | NASA, and the UN's food agency: 97%, on about 4% of the land. |
| New Mexico, 1920 | The only one on that map where women waited for the amendment |
| The year on that map doesn't mean every woman could vote | Laws aimed at people by race, and Native people not counted as citizens |
| "There are at least two versions" of Fenton's valley, and it "looks as if" the cannonballs were moved | The Royal Collection says so. Which came first was argued over for years |
| About 3,600 and 2,100 people for each km² of farmland | Worked out from the World Bank's rounded percents, so to the nearest hundred |
| "One thing Snow could look for", and nothing on what stopped the outbreak | Deaths may have been falling before the handle came off |
| Snow marked the map after the handle came off | It came off on September 8, 1854, and the map was first shown in December. The London Museum tells it the other way around |
| "Many loads of gold", and no weight | One museum says a ton, and others up to 18. The writer in Cairo gives only loads |
| The 1965 law "stopped the tests in places like these two states" | It covered places by a rule. The ban was nationwide from 1970, and permanent from 1975 |
| "Hittite records say that Egypt's king left in defeat" | They're from the Hittite capital. The pages don't say that the king at Kadesh wrote them |
| Ages 9 to 12, and 13 to 17 | The Act says "under thirteen" and "under eighteen" |
| Food may have killed the reindeer, and so may the weather | A later study says the winter did most of it |
| About 4 people on each square meter in a packed crowd | Full Fact. Two is only a dense one |
| A dot on a dot map doesn't stand exactly on a place | It's put somewhere in its area |

## What it leaves out

Essays, and questions on several documents at once. A graph to draw. Scatter plots and age pyramids. Pictures to look at: a photo is told in words here, since the app has none. Whether an answer is any good: the app can't tell, and says that the marks are the learner's own.

## What only a real device can show

Its browser tests were written without being run, and nobody has used it on a phone or with a screen reader. Try these on an iPhone, in Safari and from the Home Screen:

- That the box being typed in stays above the keyboard and the button bar, and grows without the page jumping.
- "Look at the source again" with the keyboard up, and the way back to the part.
- The two maps at 320 px: whether two-digit numbers in their circles can be read, and whether Senegal, The Gambia and Guinea-Bissau can be told apart.
- What VoiceOver says for a box (its part, then the question) and for the two buttons to mark with.
- On an iPad or a Mac, the source in a column of its own beside the parts, and whether a long one scrolls there.
- That what was typed is there after the app is closed from the app switcher in the middle of a word.
