# Writing trivia, riddles and spelling words

## The files

| File | What it holds |
|---|---|
| `src/gen/trivia/bank/*.ts` | The facts, one file a topic |
| `data/trivia/sources.json` | The page each fact was checked on. The app doesn't ship it |
| `src/gen/riddles/bank/riddles.ts` | The riddles |
| `src/gen/riddles/check/accepts.ts` | Other fair answers, for scoring a blind reader. Test data |
| `src/gen/spelling/bank/s01.ts` to `s03.ts` | The spelling words, by family |
| `src/gen/*/check/` and `*.test.ts` | The checks. Test code: the app never imports it |
| `src/subjects/trivia/`, `riddles/`, `spelling/` | What's next, what's due, what an answer leaves in the log |
| `src/app/speech.ts` | The device's voice |
| `scripts/daily-blind.ts` | The facts and riddles without answers, for a blind reader, and the scoring |

## A fact

```
venus-day|Which takes Venus longer?
=Turning around once|Going around the Sun once
>Venus takes 243 Earth days to turn once and about 225 to circle the Sun, so its day outlasts its year.
```

The right choice comes first; the app shuffles them. One to three wrong ones.

- **Read it on a page before writing it,** then add the page to `sources.json`. Write it in your own words. If the page hedges, hedge or drop it.
- **It has to stay true.** No records, counts that change, or "now".
- **One right choice,** and the others the same kind of thing and about the same length. A common myth makes the best wrong one, with the truth in the explanation.
- **Left out:** gossip, anything gruesome, health and diet, religion, politics, alcohol, gambling, weapons.
- At most 150 characters for the question, 60 for a choice, 230 for the explanation.

## A riddle

```
towel|What gets wetter the more it dries?
?You'd reach for it after a swim.
=A towel
>It dries you, and takes on the water.
```

A hint, the answer, and a word more where it helps. Nothing dark, rude or about bodies. If another answer is just as fair, say so after `>`, and add it to `accepts.ts` (`null` when only a person can judge).

## A spelling word

```
# double|Doubling before an ending|If the last beat is the strong one, ...
occurred|happened|The idea {occurred} to me on the bus.
```

A family is its key, its name and its idea. A word is the word, its meaning, a sentence with it in braces, and another standard spelling if there is one.

- **The idea shows none of the family's words,** since they're asked right after it.
- **The sentence and the meaning fit only that word,** and neither holds a relative of it: someone with no voice on their device has only those and the first letter.
- **A new family needs its pattern** in `check/verify.ts`, or each word's common mistake where no pattern covers them.

## For all three

- People are "they". Plain American English, no exclamation marks.
- Never rename an id: it's in the log. Bump the item's version in `trivia.ts`, `riddles.ts` or `spelling.ts` when its question changes after it has shipped. Tests pin them.
- Update `FACT_COUNT` and `SPELLING_COUNT` in the catalogs when the banks grow.
- Then have it read blind: `node scripts/daily-blind.ts folder`, and `--score` what comes back.
