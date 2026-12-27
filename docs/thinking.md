# Clear thinking

Part one, which is on the page: 23 skills in six units: claims and reasons, numbers about groups, causes and picked numbers, arguments that slip, checking a source, and deciding. What the lesson pages share is in `docs/lessons.md`.

## What it's made of

Most of it is written, not made: two short people talking, a poster, a post, a plan with one bad step. The questions with numbers are the ones where a count settles it: base rates, averages, samples, a chart whose side starts at 90.

- **An example comes before a name.** A slip in an argument is shown first and named after, and only two questions turn on knowing the name.
- **No party politics, religion, race or health scares, and no real living person.** The examples are dogs, bikes, robots, lunch lines and school trips.
- **Studies, sites and writers are made up, and look it.** The few real ones are named in `data/lessons/thinking.json`: the kidney stone figures, the storks, the 2-4-6 rule, the flight teacher, and the fact checkers.
- **The planes with holes are told as far as the sources go.** Abraham Wald did work out where planes were weakest from the ones that got home. The scene where Wald corrects the military is a later story, so it isn't in here, and the table beside it says it's made simple.
- **A right answer isn't always "it's wrong".** Some arguments hold, some links are causes, and some choices really have two sides.
- **An order has one good answer.** Where two steps could change places, they're joined, or the second one says what it leans on.
- **A note stands alone.** Choices are shuffled and only two notes are shown, so none says "the last one" or "same here". A test looks for such words.

## Part two

23 more skills in six more units. **They're written and tested, and not on the page yet.**

| Unit | Its skills |
|---|---|
| Does it follow? | True isn't enough; "if" run backward; all, some and none; one word, two jobs |
| Explaining it | The better explanation; what a clue is worth; moving by the right amount |
| What a study can say | Small groups swing; could luck do that; one study, or many; "twice as likely" as what; who paid |
| Rough numbers and plans | Could that number be right; rare things; why plans run late; looking back from a failure |
| What you're shown | Rules people get around; feeds; chatbots; right picture, wrong place |
| Settling it | The one thing you disagree on; good enough, and stop; knowing it, and having heard of it |

203 written questions and 40 made ones. Each unit is a file, `units/f.ts` to `k.ts`, joined in `two.ts`, with checkers in `check-two.ts`.

- **An idea has 60 words at most.** A test counts them.
- **What's next door stays there.** Math has truth tables, Bayes with symbols and Fermi estimates. Everyday skills has going by how long it took last time, and Business has the tricks of a checkout. Here it's the everyday case: what has to be so, which clue helps, whether a claim's size can be right.
- **"Good enough, and stop" means stop.** Only a new fact opens a choice again. No question says that going over a decision once more, or doubting yourself, is wise. Finding a gap in what you know is one thing to look up, and changing your mind takes three words.
- **Looking back from a failure ends after two fixes.** The list isn't for making a plan perfect.
- **A study that's told as real is told as far as its page goes.** Picturing a failure brought about 30% more reasons, and nobody checked how good they were, so it says so. The cobras of Delhi aren't in here, since nobody has found a record of them. The rats of Hanoi are.
- **Made questions don't always come out the same way.** In "which fix saves more", the small cut in the common thing wins most times, and not each time. The same goes for which hospital, which clue, and which chain of jobs.
- **The checkers don't use the makers' sums.** They try every world that fits the words, count a hundred cases one by one, run the jobs a day at a time, or add up the odds of a coin for each number of heads.

To turn it on:

1. In `index.ts`, `THINKING = bankOf([...PART_ONE, ...PART_TWO])`, with `PART_TWO` from `two.ts`.
2. In `data/lessons/thinking.json`, move what's under `two` into `facts`, and take `two` and `two-about` out.
3. In `src/ui/lessons/titles.ts`, add the 23 names after `sure`. `docs/lessons.md` has the sizes to bring up to date.

The page's own tests (scenes, list, sources, course) were run on a copy with those three done, and passed.

## Checking a source

The moves are SIFT, by Mike Caulfield, CC BY 4.0, told in our own words and credited in About: stop, find out who's behind it, look for better reporting, trace it back.

## How sure

One kind of question asks whether something is true and how sure you are, from 50% to 99%. The answer goes in the log as any other does. How sure it was is kept as its step: 11 for 50%, up to 16 for 99%. So the log needed nothing new.

Under Practice, the page says how often answers were right, for 50 or 60%, for 70 or 80%, and for 90 or 99%: "When you said 90% or 99%, you were right 17 times out of 22." It says nothing about a group until that has 20 answers, since fewer say more about luck. There's no score, no graph and no praise.
