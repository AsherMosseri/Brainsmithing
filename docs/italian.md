# Italian

24 skills in six units: how it sounds; from Spanish to Italian; people and things; verbs for every day; out and about; telling and reading. What the lesson pages share is in `docs/lessons.md`.

It starts from zero and leans on Spanish wherever that's a bridge. Every Spanish word has its English beside it or in the question, so someone with a little Spanish can follow. What Spanish has already is said in a line, and the time goes to what's different.

## What it's made of

- **Written questions**, 130 of them: a sign, a short talk to put in order, four lines with one off, a sentence to build from its English.
- **Made questions**, 47: predict the Italian word, the article, a plural, a verb form, a time, a bill, a street corner. `check.ts` works each out again from what's printed. Where there's a rule it builds the answer by the rule (the lessons keep their forms by hand). Where there's none, as with false friends and odd verbs, it has its own list, typed a second time.
- **An idea is 60 words at most,** in sentences of 20 or fewer. A test holds that. Tables have three columns at most.
- **Everyone is made up.** Who's a man or a woman is only ever told by a word like «sorella», never guessed from a name.

## Writing Italian in the files

In `src/gen/italian/units/`, Italian and Spanish stand between « and ». `lesson()` in `kit.ts` turns them into the backticks that the plain lessons use, and takes them off where the page shows text as it stands: the first cell of a row, and the heads of columns.

## A typed answer

| Typed | What happens |
|---|---|
| With its accent, with none, with the other one (`perchè`), or with an apostrophe for it (`citta'`) | Right. The reason always shows the word with its accent, and a test holds that |
| `l'acqua`, `l acqua` | Right |
| With `io`, `tu` or whoever it's about in front | Right |
| A gap filled in along with the words around it: `ho mangiato`, `dell'acqua`, the whole line | Right. `filled()` in `kit.ts` does it for every question with one `___` |
| A thing with its right "the" or "a" in front: `la nazione` | Right. `named()` lists them |
| A time as `4:05`, `04:05` or `4 05`, with am or pm, or on the other clock | Right where the question leaves it open. `timed()` lists them. The train at «le sedici» is pm, so am is a miss |
| Another right way to say it: `che`, `cosa` or `che cosa`; `vengo`, `arrivo` or `eccomi`; `ci sono` or `vi sono`; `la mia casa`, `casa mia` or `la casa mia`; `devo` or `debbo` | Right. Each is listed |
| A likely wrong one: another person of the verb, the Spanish word, the wrong article | A miss, with what's wrong said |
| One letter off, in a word of five letters or more | "Check the spelling", not counted the first time |

The plain judge knows nothing of accents, so `ways()` in `kit.ts` lists every spelling. It can't say "right, and watch the accent" as Spanish does. That's why accents are never the point of a typed answer: the lesson on them uses choices and counting.

Two limits of the plain judge to know when adding a question:

- It drops an "a" at the front, as English does. So «a me» can't be told from «me». A test keeps short answers from starting with one.
- It drops apostrophes. So «un’» can't be told from «un», and that's asked as a choice.

## Easy to get wrong

| It says | Because |
|---|---|
| Two consonants after ue or ie, one vowel in Italian. "Usually" | It's how Latin's short vowels went. «Nove» is one that didn't |
| "How does most of Italy say “my brother”?" | In Tuscany «il mio fratello» is common. «Mia mamma» and «la mia mamma» are both fine everywhere, so they're not asked |
| «Sto a casa» is heard in the South for “I'm at home” | It's regional, not a mistake |
| «A me mi piace» belongs to speech | The Accademia della Crusca says the same. It's never called wrong |
| A quarter to one has two names | «Un quarto all’una» is right too, in Tuscany and much of the north |
| Half past is «e mezza» or «e mezzo» | Both are used |
| In Italian you come toward the person you talk to: «vengo», where Spanish has «voy» | It's one of the few places where English is the better bridge |
| The weather isn't asked with a past helper | «È piovuto» and «ha piovuto» are both right |
| «Voglio un caffè» is good grammar, and blunt | Nobody should think that «volere» is wrong |
| «Il gatto mio» is taken for “my cat” | It's said for stress, and any time in the center and South (Treccani). With one relative, «fratello mio» is mostly for speaking to them, so it's a miss that says so |
| «Educazione» isn't in the list of «-ción» words | It's more often manners and upbringing than school |
| «Conosco questa canzone» isn't asked | «So questa canzone» is fine too, for knowing it by heart |
| «Ieri ho dormito male» isn't used for last night | That's «stanotte» |
| «Llegar» and «piegare» are cousins | Both are from Latin plicare. So that question asks which pair differs in meaning |
| The «coperto» isn't everywhere | Around Rome a law of 2006 bans it as a separate charge |
| Prices in the bar are made up | Each thing has its own range, so a coffee is never dearer than a sandwich |

## Where the facts are from

`data/lessons/italian.json`: Treccani's encyclopedia of Italian, its grammar and its dictionary, the Accademia della Crusca, the Real Academia Española, Altroconsumo on the «coperto», and pages from universities (Lancaster, Newcastle, Cassino, Salamanca, Massachusetts, Vermont, Texas, Ferrara) for grammar and how Spanish and Italian compare. Everyday words and forms rest on `own`: nobody but the writer has checked those yet. Someone who grew up with Italian should read the page.

## What it leaves out

Hearing it, which has a page of its own (`docs/listening.md`), and saying it. There's no sound here, so doubles and the beat are told in letters. The past with «mangiavo», the future, «ci» and «ne», pronouns together, the subjunctive, and «Loro» as a polite you.

Speaking has a page of its own, opened from a line under Practice (`docs/say-it.md`).
