# Spanish

A page of its own, opened from Today under "If you'd like more", and a sister of the Java page (`docs/java.md`). It's for someone who has studied Spanish for years and has let it fade, so it goes for making sentences rather than recognizing them. 56 skills in 12 units, each with a short lesson, at least four kinds of question and spaced review. Every idea, sentence and question was written for this app.

The Spanish is Latin American, Mexico and the United States first: `ustedes` for a group, `tú` for a friend, `usted` where a stranger or a teacher calls for it. There's no `vosotros` and no `vos`. Someone who types either is told what it is, and it isn't counted.

It never touches the day's session: no plan reads its cards, and no setting turns it on.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/spanish/conjugate.ts` | The conjugator: present, preterite, imperfect, future, conditional, present subjunctive, commands, -ndo and -do forms, and pronouns joined on with their accents |
| `src/gen/spanish/pattern.ts` | How one line holds every natural way to say a sentence |
| `src/gen/spanish/kit.ts`, `make.ts` | How a skill is written, and how its lines turn into questions |
| `src/gen/spanish/judge.ts`, `words.ts`, `lexicon.ts` | What's said about an answer, what counts as the same word, and the words the page knows with their meanings |
| `src/gen/spanish/units/` | The lessons, three units a file |
| `src/subjects/spanish/course.ts` | What makes this page's sittings its own: one try, ten in a practice |
| `src/subjects/lessons/`, `src/ui/lessons/` | What it shares with the Java page: standings, sittings, tries, grades, saving, and the screens around a question |
| `src/ui/spanish/` | The page's own parts: questions, Spanish marked as Spanish, reading aloud, accents from a plain keyboard |
| `scripts/spanish-check/` | Forms and answers written by hand, which the tests hold the code to |

The content, judge and page are a file of 190 KB (71 compressed), fetched when the page first opens and kept with the rest of the app for offline use. The main file grew by 1.1 KB (0.4 compressed).

## A question

| Kind | What it asks |
|---|---|
| means | What a form comes to, from two or three choices. Only where two forms are easy to mix up |
| form | The verb, or the small word, in its sentence |
| order | The words of a sentence, put in order by pressing them |
| change | The same sentence for someone else, or for yesterday, or the other way around |
| fix | A sentence with one thing off, put right |
| say | A whole sentence, from the English |

A lesson has five or six, and always ends with two whole sentences. "I know this" asks three to type. Practice asks up to ten: what's due first, then what was shaky, then the rest. No sentence comes twice in a lesson.

## How an answer is judged

A question holds every natural way its writer could think of, 2,500 or so in all for the 994 sentences to say. An answer is compared with each after both are put in the same shape: no capitals or marks, numbers as words, a subject pronoun that adds nothing left out, and words that mean the same in this page's Spanish turned into one (`carro`, `coche`, `auto`; `celular`, `móvil`). Extra politeness is never wrong.

| What happened | What's said | What it costs |
|---|---|---|
| It's one of the ways | Right, and how the page would say it, if that's different | Nothing |
| An accent is off, and what's typed isn't another word | Right, with the accent to watch | Nothing |
| An accent is off, and it is another word: `hablo` for `habló`, `que` for `qué` | What each one means | The question |
| It's `vosotros` or `vos`, or right and not the form the lesson is after | That it is, and what's asked for | Nothing, ever |
| A word is a letter or so from the right one, isn't Spanish, and isn't what the line is about; or one word is typed as two | Which word to check | Nothing the first time |
| It's made of other words altogether | One way to say it, and "If yours says the same thing, it may well be right", with an "I was right" button | Nothing the first time. Right after that counts as helped |
| Something is wrong | Both sentences, what differs marked in each, and why | The question |

An accent always counts in the lesson about accents and in a sentence to fix. `ñ` always counts: `ano` isn't `año`.

There's one try, unlike Java's two. A second try at a sentence with its mistake marked is copying, so the right form shows at once, with the reason, and another question like it comes at the end.

In reviews: right alone is Good. A hint, a model, or a miss that had the point of the line right and something else wrong is Hard. A miss on the point, or "Show me", is Again. "I was right" gives an answer back, as everywhere.

English has one word where Spanish has several. The page says so on the screen: "you" is one friend unless a note in parentheses says a teacher or a group.

## Typing

- **On a phone,** á é í ó ú ü ñ ¿ ¡ sit in a row above the keyboard.
- **On any keyboard,** a then ' makes á, n then ~ makes ñ, u then : makes ü. Undo takes it back.
- Opening marks and capitals are never asked for.

## Hearing it

"Hear it" uses a Spanish voice that's on the device, Mexico's first, then the United States', then any. A voice that needs the network is never used, and with none the button isn't there. It shows on a lesson's examples and once a question is over, never before, since it would give the answer away.

## How to add a skill

1. Pick an id, `es.g.` and a short name. It goes in the log, so it's never renamed.
2. In its unit's file, write the `idea` (80 words, Spanish between backticks), the `hint` (one sentence) and two or three `examples`, as "Spanish = English".
3. Write eight or more `lines`: "English = pattern # why". Mark what the line is about, and each line can be said, put in order, filled in and fixed.
4. Add `change` lines, "What to do | the sentence | pattern # why", and `means` lines where two forms are easy to mix up.
5. Where the point is a verb's endings, add a `drill`: verbs with the rest of their sentence, in one tense. Each goes with every person, so only write ones that make sense for all of them.
6. Run `npx vitest run src/gen/spanish scripts/spanish-answers.test.ts`. A word the page doesn't know fails: add it to `lexicon.ts` with its meaning, and a `*` if it's past the everyday thousand, which shows its meaning beside the question.
7. Read every way each pattern allows. `expand()` lists them, and a pattern with two choices in it often allows a pair nobody says.
8. When a skill's questions change after it has shipped, raise its version in `src/gen/spanish/spanish.ts`.

| In a pattern | Means |
|---|---|
| `[carro nuevo\|nuevo carro]` | Either. The first is the one that's shown |
| `(ella)` | There or not. Shown without it |
| `{ayer}` | Here, at the front, or at the end |
| `<me lo\|va a\|dar>` | The pronouns in front, or joined on: `va a dármelo`. `<\|va a\|dar\|me lo>` shows it joined |
| `«tengo¦tener¦tieno»` | What the line is about, the cue beside its blank (`—` for none), and a likely mistake to fix |
| `~ pattern`, after the first | Right, and not what this lesson is after: said, never counted |

`node scripts/spanish-blind.ts <packets folder> <keys folder> [seed]` writes every lesson with three problems each, and the key apart, for someone who didn't write them to work through.

## The checks

- **The verbs.** `scripts/spanish-check/forms.txt` has 78 verbs by hand, 2,573 forms, with 20 commands that carry pronouns and 10 joined infinitives and -ndo forms. It was written and committed before the conjugator, and not from it. The two agreed on every form the first time they met, so nothing had to be settled. As a third source, the conjugation models the Real Academia Española publishes at rae.es were looked at for 48 verbs, 14 forms each: 672 forms, and no difference.
- **The questions.** Every line's target that is a verb has to be a form the conjugator makes. Every key has to be judged right, every mistake to fix judged wrong, and every word known.
- **The answers.** `scripts/spanish-check/answers.txt` has about 250 answers a person might type, right and wrong, at 64 questions, each with the verdict it should get.

What no test can say is whether a sentence is what people say. **So far only its writer has read the Spanish.** The packets are for someone else to do that.

## Left out for now

`vosotros` and `vos`, the past subjunctive (`si tuviera`), `había hecho`, the passive, a vocabulary deck, reading, listening and speaking practice, and Italian. The plan for those is in `PLAN.md` under Languages.
