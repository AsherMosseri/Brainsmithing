# Writing English items

English has 150 skills of grammar, usage and mechanics in 12 strands, and all of them are on. `data/english/skills.json` lists them, and the app ships the ones marked `enabled`. This page is what you need to change a skill or add one.

## The files

| File | What it holds |
|---|---|
| `data/english/skills.json` | The whole map: title, strand, kind, school level, cluster, direct prerequisites, what each skill also practices, Common Core codes where sure |
| `src/gen/english/skills.gen.json` | The enabled skills as the app loads them. Written by `node scripts/english-map.ts`, never by hand |
| `src/gen/english/frames/` | The sentences, lessons and choices, one file a strand, in a chunk of their own that loads when a session opens. `kit.ts` has the shared pieces and the table of mistakes, and `hand.ts` reads the frames whose every choice and reason is written by hand |
| `src/gen/english/frames/written.ts` | Every skill that has frames, enabled or not. `index.ts` gives the app only the enabled ones |
| `data/english/live-edges.json` | The edges among the first 56 skills, which stay as they shipped so old answers count for what they did |
| `src/gen/english/english.ts` | Turns a frame into a question from a seed |
| `src/gen/english/map.ts` | The enabled skills alone, and each one's version and usual time, for code that needs no sentences |
| `src/gen/english/check/` | The independent check. Test code: the app never imports it |
| `src/gen/english/seeds/` | The runs over 3,000 seeds a tier, split by strand so they run side by side |
| `scripts/english-blind.ts` | Writes a packet of questions with no answers, for a blind solver, and scores what comes back |

Kinds: **G** is made by code from written frames, **GH** is written frames with coded variants, **H** is written by hand. An H skill asks for the choice that's clearly best for a purpose or a reader the question names. A prerequisite that isn't enabled is skipped over to the skills under it, as in math. No skill has a prerequisite in strand a, the parts of a sentence, but another of strand a's: a lesson that needs to know what a clause is says so itself.

## A question

Every question shows a sentence with a gap (or two or three short sentences to combine), asks one thing, and offers four choices. The seed mixes the choices. A choice carries why it's right or wrong, and a wrong one names the skill it belongs to when that's a different one.

A frame is one line of text with bars between its parts, and the skill's `make` turns it into the right choice and three wrong ones:

```ts
{ id: 'en.g.b06', lesson: { idea, pair }, all: ['s|The fog lifted around |noon|the| ferry finally left the dock.|so', …], make: (parts, tier, r) => Made }
```

`all` serves every tier. `low` serves tiers 1 and 2 and `high` tiers 2 and 3, for skills whose harder sentences are different ones.

## Rules the tests hold you to

- **At least 20 frames a skill, and 10 at every tier.** A sentence isn't asked twice in a session, whatever its choices.
- **One right choice.** The check reads the printed words, shares no code or data with the frames, and works out which choices follow the rule. It has to find exactly the right one, and find each wrong one wrong for the reason it's marked with. Some skills (`g07`, `k01`, `k02` and most H skills) turn on meaning, so a second, separately written key in `second-key.ts` and `second-2.ts` names the right choice, and a reader has to confirm the reasons.
- **Nothing disputed decides a question.** "None is" or "none are", split infinitives, a preposition at the end, a sentence that opens with "and", "but" or "because", "they" for one person, and "who" where some would want "whom" are never marked wrong and never the difference between two choices.
- **No clue in the choices.** The right one isn't always the longest or the shortest, and it's in each of the four places about as often. It isn't the odd one out either: a verb that has to agree comes with one other in its number.
- **It fits.** A sentence is at most 170 characters, a choice 120, a reason 130, and all of them use characters the fonts have. No exclamation marks.
- **American style:** the serial comma, American spelling, and periods and commas inside closing quotation marks.
- **Bump the version** in `map.ts` when a fixed seed's question changes after the skill has shipped. A test pins them.
- **Where good writers differ, the question doesn't.** `l07` never offers "further" for a distance, `l08` never rests a wrong choice on "insure" or "assure" for "ensure" alone (its other blank settles it), and `e02` never offers both "I" and "me" after "it's". `l09` asks for the words every reader takes the same way, so the disputed word isn't called wrong, only risky. `k15` turns the question around: one of four sentences has a slip nobody defends, and the other three hold usages good writers differ on, each with a reason that says it's fine.

## Rules only you can hold to

- **Real content.** A claim about the world has to be true and easy to check, or plainly made up ("the potter has one rule").
- **Read it aloud with every choice in the gap.** If a second one could be defended by a careful editor, change the sentence, not the reason. "But" and "although" are the usual trap: most pairs of facts can be read as a surprise by someone.
- **The lesson is a choice a writer makes,** not a rule: 80 words at most with its two examples, 60 of them for the idea. The examples differ in that one choice.
- **People are "they"** or a name, unless they're real people from history.
- **Leave out** health, dieting, alcohol, gambling, weapons, religion and politics.
- **Then have it solved blind.** `node scripts/english-blind.ts packet.txt key.txt 6 1` writes six questions a skill, and `--only`, `--files` and `--lessons` narrow it, split it and add the lessons. Someone who hasn't seen the frames answers from the packet alone, naming both choices when two could be defended, and `--score` lists every question to fix.
