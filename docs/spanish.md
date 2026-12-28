# Spanish

A page of its own, opened from Lessons, on Today (`docs/lessons.md`), and a sister of the Java page (`docs/java.md`). It's for someone who has studied Spanish for years and has let it fade, so it goes for making sentences rather than recognizing them. 56 skills in 12 units, each with a short lesson, at least four kinds of question and spaced review. Every idea, sentence and question was written for this app.

The Spanish is Latin American, Mexico and the United States first: `ustedes` for a group, `tú` for a friend, `usted` where a stranger or a teacher calls for it. There's no `vosotros` and no `vos`. Someone who types either is told what it is, and it isn't counted.

It never touches the day's session: no plan reads its cards, and no setting turns it on.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/spanish/conjugate.ts` | The conjugator: present, preterite, imperfect, future, conditional, present subjunctive, commands, -ndo and -do forms, and pronouns joined on with their accents |
| `src/gen/spanish/pattern.ts` | How one line holds every natural way to say a sentence |
| `src/gen/spanish/kit.ts`, `make.ts` | How a skill is written, and how its lines turn into questions |
| `src/gen/spanish/judge.ts` | What's said about an answer |
| `src/gen/spanish/ways.ts` | The orders a sentence can be said in |
| `src/gen/spanish/faults.ts` | The mistakes the page can name for sure, and what's said about each |
| `src/gen/spanish/words.ts`, `lexicon.ts` | What counts as the same word, and the words the page knows with what they mean in a sentence |
| `src/gen/spanish/units/` | The lessons, three units a file |
| `src/subjects/spanish/course.ts` | What makes this page's sittings its own: one try, ten in a practice |
| `src/subjects/lessons/`, `src/ui/lessons/` | What it shares with the other lesson pages (`docs/lessons.md`): standings, sittings, tries, grades, saving, and the screens around a question |
| `src/ui/spanish/` | The page's own parts: questions, Spanish marked as Spanish, reading aloud, accents from a plain keyboard |
| `scripts/spanish-check/` | Forms and answers written by hand, which the tests hold the code to |

The content, judge and page are a file of 259 KB (97 compressed), fetched when the page first opens and kept with the rest of the app for offline use. The main file grew by 1.1 KB (0.4 compressed).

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

**Good Spanish is never called wrong.** No list of right answers is ever whole, so the page says "wrong" only when it can name the one mistake and the rest is a right answer. Everything else it doesn't know may well be right, and it asks.

A question holds every natural way its writer could think of, 3,100 or so for the 996 sentences to say, and another 220 that are right and not what the lesson is after. An answer is compared with each after both are put in the same shape:

- No capitals, marks, dashes, emoji or invisible letters, and numbers as words.
- A subject pronoun the verb already says is left out, and so is `a mí` beside `me`.
- Words that mean the same turn into one: `carro`, `coche`, `auto`; `todo el mundo`, `todos`; `todavía`, `aún`; `ver`, `mirar` for a game or a movie.
- Pronouns in front of the first verb or joined to the last are the same.
- What English doesn't say is free: `amigas` for friends, `cansada` for tired, `las` for them.
- A time, a place or a clause can come first or last, and a subject can follow its verb. The pieces are worked out in `ways.ts`.

| What happened | What's said | What it costs |
|---|---|---|
| It's one of the ways, in any order that's said | Right, and how the page would say it, if that's different | Nothing |
| An accent or a ñ is off, or it's spelled as it sounds (`vuena`, `caye`), and it isn't another word | Right, with how it's written | Nothing |
| It's said to `usted` where a friend would do | Right, and that it's `usted` | Nothing |
| It's `vosotros` or `vos`, or right and not the form the lesson is after | That it is, and what's asked for | Nothing, ever |
| A request is made another way (`¿me traerías…?`, `¿me puedes traer…?`), and that isn't what the lesson is on | Right. In a gap, or where the lesson is on the form it asks with, that it's right and isn't counted | Nothing |
| It asks `¿puedo tener…?` for “can I have” | That it's understood and copies English | Nothing |
| A word is a letter or so from the right one, isn't Spanish, and isn't what the line is about; or one word is typed as two | Which word to check | Nothing the first time |
| One mistake the page can name, and the rest is a right answer | Both sentences, what differs marked in each, and why | The question |
| Anything else | One way to say it, what differs marked in both, and "Did you say the same thing?" with "Yes, mine works" and "No, I missed it" | Yes counts as right with help. No is a miss. The page never counts it by itself, the second time as well as the first |

A mistake it can name is the wrong person or tense of a verb it knows, a word another accent makes (`hablo` for `habló`, `ano`), `ser` for `estar`, `por` for `para` where that's the lesson, a match in gender or number, a pronoun in the wrong place, an English word, or a word the sentence can't do without. Each is checked against every right answer, and the nearest is the one that's said. An accent always counts in the lesson about accents and in a sentence to fix that's about one.

In "I know this" a model would give the rest away, and a yes would be a way past. So one that may be right is set aside with nothing shown and nothing logged, and another question is asked in its place. After three of those, the next one ends it, with nothing marked against the skill.

There's one try, unlike Java's two. A second try at a sentence with its mistake marked is copying, so the right form shows at once, with the reason, and another question like it comes at the end.

In reviews: right alone is Good. A hint, a yes beside a model, or a miss that had the point of the line right and something else wrong is Hard. A miss on the point, or "Show me", is Again. "I was right" gives an answer back, as everywhere.

English has one word where Spanish has several. The page says so on the screen: "you" is one friend unless a note in parentheses says a teacher or a group.

## Typing

- **On a phone,** ñ á é í ó ú ü ¿ ¡ sit in a row above the keyboard. The ñ is first, so it's there on the narrowest.
- **On any keyboard,** a then ' makes á, n then ~ makes ñ, u then : makes ü. Undo takes it back.
- Opening marks and capitals are never asked for. A box takes 200 letters.

## Hearing it

"Hear it" uses a Spanish voice that's on the device, Mexico's first, then the United States', then any. A voice that needs the network is never used, and with none the button isn't there. It shows on a lesson's examples and once a question is over, never before, since it would give the answer away.

## How to add a skill

1. Pick an id, `es.g.` and a short name. It goes in the log, so it's never renamed.
2. In its unit's file, write the `idea` (80 words, Spanish between backticks), the `hint` (one sentence) and two or three `examples`, as "Spanish = English".
3. Write eight or more `lines`: "English = pattern # why". Mark what the line is about, and each line can be said, put in order, filled in and fixed.
4. Add `change` lines, "What to do | the sentence | pattern # why", and `means` lines where two forms are easy to mix up.
5. Where the point is a verb's endings, add a `drill`: verbs with the rest of their sentence, in one tense. Each goes with every person, so only write ones that make sense for all of them. `___` is where the verb goes when a word stands before it: `ser | siempre ___ puntual`.
6. Run `npx vitest run src/gen/spanish scripts/spanish-answers.test.ts`. A word the page doesn't know fails: add it to `lexicon.ts` with its meaning, and a `*` if it's past the everyday thousand, which shows its meaning beside the question.
7. Read every way each pattern allows. `expand()` lists them, and a pattern with two choices in it often allows a pair nobody says: `el comida`, `a lo mejor llueva`. The tests catch an article with the wrong noun, and a subjunctive after `a lo mejor`. The rest is for your eye.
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

- **The verbs.** `scripts/spanish-check/forms.txt` has 90 verbs by hand, 2,969 forms, with 20 commands that carry pronouns and 10 joined infinitives and -ndo forms. The first 78 were written and committed before the conjugator, and not from it, and the two agreed on every form the first time they met. The other 12 came after a reader found `preves` for `prevés`. A verb that could be irregular and isn't known stops the build now: it's never guessed at. As a third source, the conjugation models the Real Academia Española publishes at rae.es were looked at for 48 verbs, 14 forms each: 672 forms, and no difference.
- **The questions.** Every line's target that is a verb has to be a form the conjugator makes. Every key has to be judged right, every mistake to fix judged wrong, and every word known.
- **The answers.** `scripts/spanish-check/answers.txt` has 1,005 answers a person might type, right and wrong, each with the verdict it should get. `scripts/spanish-check/solved.txt` has 2,230 more from a reader who solved three questions of each skill and marked every answer they could think of before seeing the judge. None they called good is ever a miss, and none they called wrong is ever right without a word.
- **The orders.** Every sentence to put in order is shuffled, and what's said about a shuffle has to be true of it.

Five readers have gone over the page: the sentences three times, the judge with those answers, and the code. What they found is fixed. No test can say whether a sentence is what people say, so someone who grew up with the language should still read it: `scripts/spanish-blind.ts` makes the packets.

## Left out for now

`vosotros` and `vos`, the past subjunctive (`si tuviera`), `había hecho`, the passive, and a vocabulary deck. The plan for those is in `PLAN.md` under Languages. Speaking (`docs/say-it.md`) and longer texts and letters to answer (`docs/cartas.md`), all opened from under Practice, reading (`docs/lectura.md`), listening (`docs/listening.md`) and Italian (`docs/italian.md`) have pages of their own.
