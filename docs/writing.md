# Writing tasks

## The files

| File | What it holds |
|---|---|
| `src/gen/writing/bank/size1.ts`, `size2.ts` | A sentence or two, and a short paragraph: what sessions use |
| `src/gen/writing/bank/size3.ts` to `size5.ts` | The longer ones, which only "Write something" opens |
| `src/gen/writing/kit.ts` | The format, and what reads it |
| `src/gen/writing/look.ts` | What code can say about a piece, as hints |
| `src/gen/writing/writing.ts` | Fetching the bank, and versions |
| `src/gen/writing/check/verify.ts` | The checks on the bank. Test code: the app never imports it |
| `data/writing/sources.json` | The pages each task's facts were checked on. The app doesn't ship it |
| `src/subjects/writing/` | What's next, how long, English's share, what the log hears |
| `src/sync/pieces.ts`, `draft-keeper.ts` | Finished pieces and drafts on the device, and the pieces' way to the server |
| `src/ui/Write.tsx`, `WriteSomething.tsx`, `MyWriting.tsx` | The screens |
| `scripts/writing-packets.ts` | Every task in full, in packets for an editor |

## A task

```
@ last-ferry|1|join|8-24|The last ferry
! s:1
to: A visitor who doesn’t know the island.
ask: Turn these three sentences into one.
src: lines|Combine these
| The ferry leaves at six.
+ All three facts
~ When you combine sentences, one idea becomes the main one.
< The museum is free. It is on Oak Street.
> The museum on Oak Street is free.
? Is it one sentence?
= The time comes first
. The last ferry leaves at six, and it’s often full.
^ often full :: Why this note is here, in a sentence.
```

The first line has a key, the length (1 to 5), the kind, the range in words and the title. `!` lists what a check can look for. Then the reader (`to:`), what's asked, anything supplied (`src:` and its `|` lines), what to include (`+`), the one idea (`~`) with a before and an after (`<`, `>`), the questions (`?`), and two examples: a heading (`=`), its paragraphs (`.`) and the notes on its lines (`^`). The top of `kit.ts` has all of it.

| Length | Words, all tasks | Tasks |
|---|---|---|
| 1, a sentence or two | 7 to 55 | 15 |
| 2, a short paragraph | 38 to 110 | 18 |
| 3, a paragraph or two | 80 to 160 | 15 |
| 4, about half a page | 130 to 225 | 8 |
| 5, about a page | 200 to 300 | 5 |

- **A reader and a reason.** Someone in particular reads it, and something depends on it. "Write about your summer" goes back.
- **Give every fact it needs.** Check each true one on a page first and add the page to `sources.json`. Made-up places and people go under `own`.
- **One idea in the note,** shown on a sentence that isn't the task's own.
- **Questions with a yes or no a writer can see on their own page:** "Does the first sentence say what you want?", not "Is it clear?"
- **Two examples, good in different ways,** each inside the range. Read them aloud. If they could have come from a brochure, or a machine, write them again.
- **Left out:** religion, politics, illness, bodies, dieting, alcohol, gambling, weapons and romance; anything that asks for private feelings or a real person's name. Tasks like a real message are marked, and the page says that made-up names are fine.
- **Never take away a task, or change its key, length or kind,** once it's been live. A draft is kept under all three, and without its task nothing can open it.
- **After a change** to a task, bump its version in `writing.ts` and update the snapshot.

## What code says about a piece

Only what it can see: how long it is beside what was asked, a greeting or sign-off that isn't there where the task wants one, a question or a number that seems to be missing, a very long sentence, sentences that keep opening the same way, a word twice in a row, wordy phrases, a long run copied from what was supplied, and an end with no punctuation. Each is said as a hint with the words it's about, and with a way to be wrong ("worth a look"). Nothing counts them and nothing keeps them.

A false alarm costs more than a miss, so when in doubt a rule says nothing. The tests hold it to silence on all 122 examples and on tricky good writing: lists, dialogue, a word repeated on purpose, a greeting that's only names.

It can't tell whether a piece is any good, and the page says so. That part is the writer's, with the questions and the two examples.

## What isn't known yet

- **How long a piece takes** is a guess: three and a half minutes for a sentence or two, eight for a paragraph. That's about 15 words a minute, thinking and looking it over included. A session plans with those numbers.
- **Whether the examples come too soon or too late.** They come after a first version, so that version is the writer's own.
