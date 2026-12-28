# Walls of text

`node scripts/walls.ts` reads every page of words the app has and lists the ones that would stop someone reading. It takes about fifteen seconds, needs no browser, and writes nothing.

For each page it gives the words before the first thing to press or answer, the words in all, the words behind a fold, the longest paragraph, the longest sentence, and how many sentences go past 20 words. The worst of each kind come first. A page with nothing to press goes by all its words.

| Option | What it does |
|---|---|
| `--over` | Only paragraphs past the limits, with their text |
| `--only=Coach` | One kind, or every kind that starts so |
| `--most=40` | More than the ten worst |
| `--text`, `--whole` | With the longest paragraph, or with everything on the page |

**The limits** are 45 words or three sentences to a paragraph, wherever it stands (`scripts/walls-measure.ts`). `scripts/walls.test.ts` holds the banks to them.

## What it reads

- **Screens**, drawn to markup the way the unit tests draw them: Today in three states, the bedtime question, Settings, Stats, Coach and its parts, About, Words, Writing, A longer read, every game with its rules, every subject's page, the SAT's mixed sets, the longer reads and letters in Spanish, Out loud, Handwriting and Small programs.
- **The banks**: the first page of every lesson, trick and math skill, and every idea, hint, question, reason and note.
- **As they're set.** A lesson's idea and a situation are read in the short paragraphs that `src/ui/format.ts` makes of them, and a math story apart from its question.

## What it doesn't

- **A text to read, and a writing task's source.** Their paragraphs are the text's own. A source's words are counted, and its paragraphs aren't held to the limits.
- **Spanish by ear and Italian by ear, the page,** which waits for the device's voice. Their lessons are read from the bank.
- **How it looks.** Forty short words in a narrow column can still be a wall. Only a look at a phone says so.

"A longer read" and "Write something" close in the evening, so run it by day to see them.
