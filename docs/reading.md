# Writing reading passages

## The files

| File | What it holds |
|---|---|
| `src/gen/reading/bank/short1.ts` to `medium3.ts` | Short and medium passages, by band: what sessions use |
| `src/gen/reading/bank/long.ts`, `extra.ts` | The long ones, which only "A longer read" opens |
| `src/gen/reading/kit.ts` | The format, and what reads it |
| `src/gen/reading/reading.ts` | Fetching the bank, versions, and asking a question |
| `src/gen/reading/check/` | The checks and the reading score. Test code: the app never imports it |
| `data/reading/sources.json` | The pages each true passage was checked on. The app doesn't ship it |
| `src/subjects/reading/` | What's next, how long and how hard, what an answer leaves in the log |
| `scripts/reading-blind.ts` | Packets for a blind reader, with and without the passages, and the scoring |

## A passage

```
@ prime-years|m3|nature|Seventeen years, more or less exactly
A paragraph.

Another. *Stars* make italics.

? word:sandwich|The writer calls a cicada “a sandwich” in order to
= make it clear how easily a bird can eat one
> It’s slow and noisy and “has almost no defenses,” so it’s a ready meal.
* It is slow, it is noisy, and to a bird it is a sandwich.
- describe how the insect’s body is made in layers ~sense: The comparison is about lunch, not how it’s built.
```

The first line has a key, the length and band, the form and the title. `% ` starts a heading, for two texts by two writers, and `| ` a table's row. After `?` comes the kind of question, and for a word question, the word to mark.

| | Words | Questions |
|---|---|---|
| Short (`s`) | 60 to 150 | 1 or 2 |
| Medium (`m`) | 300 to 650 | 4 or 5 |
| Long (`l`) | 850 to 1,400 | 6 or 7 |
| Extra long (`x`) | 1,600 to 2,300 | 7 or 8 |

- **Worth reading for its own sake.** Something turns, or surprises, or is well said. A passage that's only there to be asked about goes back.
- **Read each claim on a page first,** then add the page to `sources.json`. Your own words, always. If the page hedges, hedge or drop it. Stories, letters and class projects are made up and read that way; list them under `own`.
- **Left out:** religion, politics, gore, illness, diets, bodies, alcohol, gambling, weapons. A test looks for their words.
- **After a change** to a passage's words or questions, bump its version in `reading.ts` and update the snapshot.

## A question

Kinds: `central`, `detail`, `infer`, `evidence`, `word`, `structure`, `compare`, `data`.

- **One right choice, from the passage and not without it.** The `*` line is copied exactly from one paragraph and shows why.
- **Each wrong choice is wrong for a reason you can name:** `broad`, `detail` (true, and not the point), `absent`, `reversed`, `half`, `sense` (another meaning of the word), `line` (a real line about something else). The reason is what's shown to someone who picks it.
- **Nothing gives it away by its looks:** all four begin the same way and are about as long. Over the whole bank the right one is the longest 22% of the time and the shortest 27%.
- **Quotation marks mean the passage's own words.** A test checks every quotation in a question or a reason against the passage.

- **Wrong choices are what a sensible person would expect the passage to say:** the usual story, a fair moral this writer doesn't draw, a true thing said nowhere in the text. All four in one tone. Ask with a pointer ("In paragraph 3, ..."), not with the line that answers.

**How they were tested.** Readers who hadn't seen the bank solved the questions from the passages, and others guessed them from the questions alone. The first set was solved perfectly and also guessed almost perfectly, so every question was rewritten or given new choices. The second set was solved with 1 miss and 2 pairs in 360 (the pairs were then fixed). It was still guessed about 96% right, though mostly at 50 to 70% confidence. The guesser was a language model, which knows most of these topics and has a writer's instincts, so this is a ceiling and not a measure of what a person could guess. How often real answers are right is the thing to watch.

## The reading score

`check/score.ts` gives each passage a number: Flesch-Kincaid's grade, moved up or down by its share of rare words. The band says how hard the passage is overall, and the score has to sit in that band's range.

| Band | Score allowed | Short, average | Medium, average |
|---|---|---|---|
| 1 | up to 6.2 | 4.2 | 4.3 |
| 2 | 4.4 to 7.5 | 5.0 | 5.2 |
| 3 | 4.9 and up | 6.2 | 6.4 |

Stories, letters, pairs and tables are held only to the upper edge, since talk and figures make them score as easier than they are.

**What was calibrated:** the syllable counter. Against the CMU Pronouncing Dictionary it was right on 99.4% of the running words in the bank and 96.9% of the different ones, and its misses cancel out. The dictionary was used once for this and isn't in the repo.

**What wasn't:**

- **The bands' edges** were set by eye. They aren't matched to school grades or the Common Core bands, as the plan wants.
- **"Rare" means rare in this bank,** not in English, because the repo has no word-frequency list.
- **How hard each question is** starts as a guess from its band and kind. Nobody has answered any yet.
- **The sentences are plain throughout.** Even the third band averages about a sixth-grade score, since its difficulty is in the ideas and the questions. Text with the long sentences of high-school reading would be a fourth band.
