# Mental math strand E: estimates, the calendar and checks

Eighteen were planned. Sixteen are tricks with cards (`src/gen/mental/strandE.ts`, ids E1 to E14, E16 and E17). The other two aren't skills a card could honestly bring back:

- **E15, rough guesses,** is a written bank (`content/mental/guesses.json`, read through `guesses.ts`) with a screen of its own (`src/ui/Guess.tsx`), at `/guesses`, opened from Games and puzzles. Once a question has been answered its figure is remembered, so a review would test memory. A sensible guess can also be 4 times out, so a miss says little, and a lesson that needs five right out of six would stop people for bad luck. Nothing is scheduled or kept.
- **E18, two ways,** is what the session shows under an answered product in a mixed round: "Two other ways", closed until it's opened, from tricks the learner has already (`ways.ts`). It covers whole-number products, up to three digits by two.

E14 and E17 are optional: `when` begins "Optional.", and nothing needs them.

## Three kinds of answer

| Kind | What's asked | Typed | Stored in `ans` and `resp` |
|---|---|---|---|
| `near` | a number close enough | keypad | the real value, and what was typed: "8169", "8000" |
| `day` | a day of the week | seven buttons, a letter, or 0 to 6 from Sunday | "Saturday" |
| `span` | a length of time | keypad with a colon | "4:35" |

- The event format and `firestore.rules` haven't changed, and a log from before reads the same. The scheduler sees right or wrong; anywhere in range is right.
- `close` on a `near` answer is the sentence shown before answering ("Within 10% counts, …"). `verify.ts` works the range out again from those words. The ends are rounded outward, so nothing the words allow is turned away.
- The steps of a `near` item end at the trick's own estimate, which `verify.ts` checks is inside the stated range. Beside it, the screen gives the real value, right or wrong.
- A length of time with 60 minutes or more after the colon (3:95) isn't scored: the screen asks for the hour to be carried.
- A clock time isn't an answer kind. E11 only asks how long, which needs no am or pm key.
- Math's own `Answer` type is unchanged; mental math's is `MentalAnswer`.

## This year

No generator asks the clock. E12's question gives the year and its anchor day ("The anchor day for 2027 is Sunday"), which is just what the learner would know, so the same seed makes the same item for ever. Years run from 2025 to 2036. The page starts with the even months and folds the rest, a part at a time. It names the anchor days for 2026 to 2028, and says which years are leap years until 2099, since tier 3 asks about January and February.

## What counts as close

The trick as taught always lands inside its range, and the range is said before the answer. Fahrenheit to Celsius is never more than 0.4 out, so 1 degree is allowed. With 2 degrees, a third of the answers with the tenth left out would count.

## Powers

`expr.ts` reads powers written small (2¹⁰, 10⁻³) and `log10(…)` of a power of ten. `MathText` draws them raised and says "to the 10"; a line with only squares and cubes is left as it was.

## Where the facts are from

Opened on December 26, 2026:

- Exact inch, mile and pound: NIST Handbook 44, 2027, Appendix C.
- 2,080 hours in 52 weeks of 40: the U.S. Office of Personnel Management's fact sheet on the 2,087-hour divisor.
- Rule of 72, Luca Pacioli, 1494: MacTutor, University of St Andrews.
- Conway, 1973: Scientific American, "What Day Is Doomsday?" Century days: the American Statistical Association's Mathematics Awareness Month page.
- "Odd + 11", Chamberlain Fong and Michael K. Walters, 2010: arXiv 1010.0765.
- Russia's change of calendar, 1918: webexhibits.org.
- The number code, and Aimé Paris: Wikipedia, "Mnemonic major system", and Art of Memory, "The History and Evolution of the Major System".
- The space station’s 17,500 miles an hour: NASA’s station lithograph, May 2023. The rough guess is 24 hours of that.
- Each rough guess has its page beside it in the bank and on the screen.

## Checks

`strandE.test.ts` runs 10,000 seeds a tier, decoys included, through `verify.ts`, and works each answer out a third way from the words of the question alone. Every weekday from 1800 to 2199 is compared with `Date.UTC`. Every product `ways.ts` covers is checked by every way it offers. The general tests in `gen.test.ts` read prompts too, but not strand E's; `strandE.test.ts` does that.
