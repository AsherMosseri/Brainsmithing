# Spanish reading

24 skills in six units: where to start; words for every day; small words, big jobs; more words you'll meet; following a story; and what the writer thinks. What the lesson pages share is in `docs/lessons.md`. Verbs and making sentences are on the Spanish page (`docs/spanish.md`), and this one doesn't teach them again.

Fifteen skills are one reading habit each. Nine are everyday words, a little over 300 in all, each met in a sentence of its own.

## How it's put together

| File | What it holds |
|---|---|
| `src/gen/lectura/units/` | A unit a file: the texts at the top, then the skills |
| `src/gen/lectura/help.ts` | How a list of words is written, and the four questions each list makes |
| `src/gen/lectura/tongue.ts` | Which parts of a question are Spanish, for a screen reader or for reading aloud |
| `src/gen/lectura/check.ts` | Every made question, worked out again. The words are typed there a second time, the other way around, and the verbs come from the Spanish page's conjugator |
| `data/lessons/lectura.json` | What each fact rests on |

## Its two languages

- **A text is always in the rows of a scene**, one or two sentences to a row, so it's drawn as a card with a line between them and never as one block. It has 110 words at most, and most have under 70.
- **A scene's text is always English**: who's writing, or what a sentence with a gap says.
- **Reasons, hints and ideas are English** all the way through. Spanish inside them is between backticks.
- **Questions and choices are English in the first four units** and mostly Spanish in the last two. `tongue(problem)` says which. A choice that's a list of Spanish words counts as Spanish.
- A word that's asked about stands between backticks in its text, so take those out before reading one aloud.

The kit's check for pronouns nobody gave trips on one Spanish word, the first person of `haber`. The texts get by without it. Between backticks it's allowed.

## The texts

Written for this app: messages, signs, a recipe, a menu, ads, a letter from a landlady, a doctor's note, a forecast, timetables, a review, a diary, a scam, letters, a legend. The Spanish is Latin American, Mexico first: `boleto`, `alberca`, `cobija`, `jale`. There's no `vosotros` and no `vos`. People, shops and places like them are made up. The true ones are Uyuni, the Panama Canal, the monarchs, the potato and the axolotl, and the legend of the rabbit on the moon is retold in our own words. Their sources are in the fact file.

## The everyday words

A list is one word a line, with its sentence and what it means:

```
spoon | Necesito una [cuchara] para la sopa. | I need a spoon for the soup. | another way to say it
```

- **A dash starts a new group.** Wrong meanings come from the same group, so a fork stands beside a spoon and not beside a bridge.
- **A gap gives the first letter**, which settles most cases where two words would do. The rest are listed as other ways: `rayo` for `relámpago`, `bote` for `barco`, `jefe` for `jefa`. When you add a word, go through the others that start the same way.
- **Two words that are too near never stand against each other.** A `vaso` can be a cup, and `la cuenta` is the check or the bill. Those pairs are in `CLOSE` in `help.ts`.
- **A line that names another word gives it on its own**: "In Spanish, “new” is `nuevo`." So it never has to agree with the sentence. Where a dictionary has another form than the sentence, write both: `[nuevos=nuevo]`.
- **An accent or a ñ is never needed** to be right. The reason shows how the word is written.
- `sort-them` needs two groups that nobody could argue about: what you can eat, and what you cook with.

## Easy to get wrong

| It says | Because |
|---|---|
| `Asistir a` is "go to" | It can also be "to help," with a person. So the sentences all have an event |
| `Eventualmente` isn't in here | Dictionaries say "by chance." Many people in Latin America use it for "in the end" |
| `Un cuarto para las tres` beside `las tres menos cuarto` | Both are right. The first is usual in much of Latin America |
| `89,50` is eighty-nine and a half in Uruguay | Mexico writes 89.50. The Real Academia lists which country does what. A price in a text has to be one that could be paid there |
| `Todavía no decidimos` isn't a no | It means "not yet" |
| `No es mi hermano, ___ mi primo` | `Es` fits too, so the question asks for the word for "but" |
| A time can be typed as 5:45, 05:45, 5:45 pm or 17:45 | A clock with hands doesn't say which half of the day it is |
| Bus towns are made up | A real one has a real distance |
| `Vaso` and `florero` | A vase is also a `jarrón`, so the question gives the first letter |

## What it leaves out

Listening (`docs/listening.md` has that) and speaking, `vosotros` and `vos` even to recognize, the past subjunctive as a lesson, texts over 110 words (the longer reads in `docs/cartas.md` are those), poems and real newspapers.
