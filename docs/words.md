# Writing words and word parts

The word of the day, word reviews and word parts come from one bank. This page is what you need to add to it or fix it.

## The files

| File | What it holds |
|---|---|
| `src/gen/words/bank/w01.ts` to `w19.ts` | The 693 words, in the order they're met |
| `src/gen/words/bank/parts.ts`, `parts2.ts`, `parts3.ts` | The 150 word parts, in the order they're taught |
| `src/gen/words/bank/extra.ts` | Words that are only ever wrong choices, by part of speech |
| `src/gen/words/bank/typos.ts` | Real words one slip away from an answer, so typing one is a miss and not a typo |
| `src/gen/words/kit.ts` | The format, and a word's forms |
| `src/gen/words/words.ts` | Turns an entry into questions, judges a typed word, and holds each entry's version |
| `data/words/sources.json` | The page where each word's history and each fact was checked, from the 394th word and the 61st part on. The app doesn't ship it |
| `src/gen/words/check/` | The independent check. Test code: the app never imports it |
| `src/subjects/words/` | What's due, what's next, the plan's share, Stats |
| `scripts/words-blind.ts` | Every question with choices, mixed and without answers, for a blind reader, and the scoring of what comes back |

## A word

```
mitigate|v|MIT-uh-gayt|to make something harmful or unpleasant less severe
<mit:soft + ig:make + -ate:verb ending
+mitigate the damage, mitigate the risk
~A note on tone, or on a word it's mixed up with.
=lessen, reduce, ease
.An example with the word {mitigated} in it.
?A sentence with {mitigate} as its gap.|wrong,wrong,wrong
#lessen|celebrate,repeat,measure
```

The first line is the word, its part of speech (`v`, `n`, `nm` for a noun that isn't counted, `adj`), how it's said, and its meaning. Then come its parts (`<`) or, when they wouldn't help, its story (`>`), its partners (`+`), a note (`~`), near synonyms (`=`), two examples (`.`), four sentences with a gap (`?`), the closest meaning (`#`), and for a word with several senses, "which meaning here" (`@`).

## A word part

```
re|prefix|re-|back, again|Latin
*rebuild:build again;revise:look at again and change
?The lake began to [recede] after the storm.|move back;grow colder;fill up;turn over
!The {revision} took a week.|revise,revised,revisable
```

`*` lists its family, `~` is a note, `?` asks what an unfamiliar word most likely means (the right answer first), and `!` asks for the form a sentence needs.

A `?` works differently from a word's sentence. There the sentence picks the word. Here the part does:

- **The sentence doesn't say what the word means.** “The well is equidistant from the two farms”, and not “one mile from each”.
- **All four choices fit the sentence,** and one fits the part. A good wrong choice is what the look-alike would mean: “children's doctor” for “podiatrist”, “between states” for “intrastate”.
- **Shorter is usually the fix.** “The river bisects the town” asks about “bi” and “sect”. Add “with half the houses on each side” and nobody needs them. Cover the word: if the sentence still leaves one choice, cut it. That goes for the first question about a part too, since it follows a card that has just explained the part.
- **A suffix is the exception.** It says what kind of word this is and not which one, so when the rest of the word is a hard one (“desiccate”), its sentence may lean toward the answer. When the rest is plain (“favoritism”), it doesn't.
- **A piece of the word in the right choice goes in a wrong one too:** “crossing a continent” beside “joining two continents”. The check catches one that's only in the right choice.
- **The word is new to most readers,** isn't asked about under another part, and isn't one the bank teaches.
- **A look-alike gets a note** (“ped” is foot or child), a place some turns away, and a line in `TWINS` in `words.ts`. Then its meaning is always a wrong choice when the part's own is asked. Two parts that mean nearly the same go in `NEAR_PARTS`, so neither is ever a wrong choice for the other.

## Rules the tests hold you to

- **Before “of”, no “-ing” form is a wrong choice.** “The postponing of the match” is right too. The check catches it after “the” or an owner.
- **Only one choice can be defended.** The sentence itself has to rule the others out, not just make them unlikely. The check catches a listed near synonym, a wrong form, and a choice given away by "a" or "an" or by whether it can be counted; the rest takes a reader.
- **Near synonyms are listed.** They're never a wrong choice, and typing one isn't scored.
- **True parts only.** If a word's pieces don't explain it, tell its story or leave both out. Check either on a page and name the page in `data/words/sources.json`. A test looks for it.
- **Near goes both ways.** When a new word is near an older one, add each to the other's `=` line. It changes no question.
- **No sentence twice,** in words or parts, and no word asked about that its part's family already explains.
- **People are "they",** and sentences keep off bodies, dieting, illness, alcohol, gambling, weapons, religion and politics.
- **It fits.** A sentence is at most 130 characters, a meaning 100, a note 170.
- **Spread the wrong choices.** A taught word is a wrong choice in twelve sentences at most, and one from `extra.ts`, which is never right, in six. A meaning is wrong in three questions at most. The bank is close to those limits, so a new word needs its own share of new choices: give it words that few sentences use.
- **No two that mean the same.** If two of the three wrong ones are near each other, both can be crossed out. The check catches two that list each other or share two near words.
- **Grammar never settles it.** Before “the noise”, no wrong choice is a verb without an object (“procrastinate the noise”), and where a verb stands alone, none needs one. The check has both lists (`NO_OBJECT` and `EITHER_WAY`), so a new verb of either kind goes there. Where “that” follows, one wrong choice can take it too.
- **Length doesn't give it away.** In each kind of question the right choice is the longest less than one time in four.
- **A partner never says what the note warns against:** no “revert back” beside a note that it says “back” twice.
- **Keep the order.** Words are met in file order, so add new ones at the end, and change `WORD_COUNT` in `src/subjects/words/catalog.ts`. Someone who has met all the older ones goes straight on to them.
- **The widget has an order of its own** (`docs/widget.md`), and new words change it. Keep the days a phone has been given, as `wordOrder` in `src/widget/make.ts` does.
- **A verb that doubles its last letter** (omitted, dispelled) goes in `DOUBLES` in `kit.ts` and in `wellMade` in `check/verify.ts`. An odd past or plural goes in `PAST` or `PLURAL`, and in `isForm`.
- **Look-alikes** in `typos.ts` that aren't relatives in meaning (moral for morale, diver for divert) also go in `STRANGERS` in `words.ts`.
- **Adding parts** leaves the older ones' questions alone: a part's choices come from the parts there were when it was added. Put the new total at the end of `PART_SETS` in `words.ts`.
- **Bump the version** in `words.ts` when an entry's questions change after it has shipped. A test pins them. A word added now starts at 2. Which sentences someone has already met carries over from older versions, so change a sentence only when it's wrong.
- **Then have it read blind:** `node scripts/words-blind.ts folder`, and `--score` what comes back. `--parts 101 folder` writes the word parts from the 101st on, and nothing else.
