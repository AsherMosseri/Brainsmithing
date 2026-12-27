# Spanish by ear and Italian by ear

Two pages under Languages, at `/spanish-by-ear` and `/italian-by-ear`. The device's own voice says something, and the learner writes it down, picks it out or says what it meant. What the lesson pages share is in `docs/lessons.md`.

| | Skills | Units | Sentences | Talks | Questions |
|---|---|---|---|---|---|
| Spanish | 30 | 6 | 240 | 15 | 898 |
| Italian | 18 | 4 | 144 | 9 | 541 |

**Spanish:** words that run together; small words you miss; endings that change who or when; numbers, prices, times, dates and phone numbers; whole sentences; short talks and messages. **Italian:** sounds and how they're spelled; small words and endings; numbers, times and prices; sentences and short talks.

They're pages of their own, and not parts of the Spanish and Italian pages. Those have 56 and 24 lessons already, and their questions are read. These need a voice, and a device with none has to be told so before a lesson opens, not in the middle of one.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/listening/es/`, `it/` | The lessons, a unit a file |
| `src/gen/listening/kit.ts` | How a line is written, and the questions it makes |
| `src/gen/listening/tongues.ts` | For each language: which spellings sound the same, small words, how numbers and times are read, words that an accent or a double letter turns into another |
| `src/gen/listening/judge.ts` | What's said about something typed |
| `src/gen/listening/listening.ts` | The little the main file knows: names, prefixes (`hear.es.`, `hear.it.`), versions |
| `src/subjects/listening/course.ts` | What a lesson asks, in which order, and what each kind is worth |
| `src/ui/listening/` | The page, a question, the voice, and how to add one |
| `src/app/speech.ts` | The talking, shared with spelling and the Spanish page |
| `scripts/listening-blind.ts` | Packets for a reader who didn't write them, and a key apart |

Each page is a file of its own, fetched when it first opens: Spanish 95 KB (32 compressed), Italian 53 (18), and 32 (12) they share. The main file grew by 1.2 KB (0.4 compressed).

## A question

| Kind | What it asks | Tries |
|---|---|---|
| `which` | Which of three sentences it said | 1 |
| `means` | What it meant, in English, from three or four | 1 |
| `gap` | The missing words of a sentence, one or more of them | 2 |
| `type` | All of it, written down | 2 |
| `point` | What a talk is about, or why someone called | 1 |
| `first`, `second` | Two details of the same talk | 1 |

A lesson on sentences asks six: which, a gap, a meaning, a gap, and two to write down, each about another sentence. A lesson on talks asks a gap, then two talks, three questions each, the point before the details. "I know this" asks three to type, or one talk.

**The words are never on the page before the answer:** not on the screen, not in a label, not in what a screen reader is given. A test looks through the markup of all 1,439. A choice shows the sentence among two others, and a gap shows what's around it. After the answer come the sentence, its English, why it's hard to hear, and "Hear it again" beside the words. A talk's words show after the last question about it.

**A first miss** marks the words that are off in what was typed and says what kind of slip it was, without the word. Then it's heard again. After the second, both lines are there with what differs marked, and each slip has a name: words that run together, a small word, an ending, a number, a word that wasn't caught.

## Hearing

- Only a voice on the device, and only when asked. Nothing plays by itself. Spanish is Mexico's first, then the United States', then any. Italian is Italy's, then any.
- The first time is always at the voice's own speed (rate 1). Then there's "Hear it again" and "Slower" (0.7), as often as wanted.
- **Slower counts the same.** A device's voice at rate 1 isn't anyone's ordinary speech, so the number wouldn't mean much. And someone who's told that a button costs them something won't press it when they need it. The question still can't be answered before the first time, and that one is at full speed.
- Nothing can be checked, shown or hinted at until it's been heard once.
- By the keyboard: Enter hears it, and hears it again while the box is empty. A letter goes to the box, a number picks, Enter checks and goes on. With choices, H hears it again and S is slower.
- "I can't listen now" goes back to the page. Nothing is logged, and the lesson is kept where it was.

**With no voice** in the language the page says so and opens no lesson. It gives the steps for an iPhone or iPad, a Mac and Windows, and the pages to read instead. Some browsers list their voices late, so it waits a second and a half first. **A voice that makes no sound** within four seconds, or fails, takes the question off the screen: nothing is counted, and it can be tried again.

The steps were read on the makers' own pages on December 26, 2026: Apple's iPad guide ("Hear iPad speak the screen, selected text, and typing feedback") and Mac guide ("Change the voice your Mac uses to speak text"), Apple's page on Live Speech for the download button, and Microsoft's list of Narrator voices. Apple's iPhone guide couldn't be read whole that day. Its steps are taken to be the iPad's, since the settings have the same names. Read them again when a new version comes out.

## What counts as heard

| Typed | What happens |
|---|---|
| No capitals, marks or spaces that matter | Right |
| `q` or `k` alone for `que`, `1` for `un` | Right, and how it's written |
| An accent or a ñ left off: `manana`, `que` for `qué` | Right, and how it's written |
| Another spelling of the same sound: b and v, ll and y, s, z and a soft c, no h, g and j before e and i | Right, and how it's written |
| `mezza ora` for `mezz'ora` | Right |
| In Italian also: k for ch, ñ for gn, one letter for a double one, `lacqua` for `l'acqua` | Right, and how it's written |
| A number as digits or in words; 8:30 or `las ocho y media`; 5:45 or `un cuarto para las seis`; 22.50 or `veintidós con cincuenta`; `$85`, `4 pm`; a phone number in any groups | Right |
| A number in pieces, or in one word that's mostly written as three: `tres cientos cincuenta`, `diez y seis`, `ochentainueve`, `venti otto`, `nove mila` | Right, and how it's written |
| `999` for `nueve con noventa y nueve`: the coins have to stand apart | A miss |
| `sei e quarantacinque` for `sette meno un quarto`, `el uno` for `el primero`: only digits may say it another way | A miss |
| A gap with the words around it, up to the whole line | Right |
| `hablo` where it said `habló`: another word, and the accent is what's heard | Asked about, never counted |
| `nono` where it said `nonno`, `sette` where it said `sete` | Asked about, never counted: the sentence settles it, not the ear |
| All the sounds, with a word cut elsewhere or a small one swallowed: `lo sotros`, `va ir`, `alla una`, `meno quarto` | Let go once |
| `ahí` for `hay`, or the other way | Let go once |
| One letter off in a word that isn't one | Let go once, unless it makes a hard c or g soft in Italian, or a soft one hard: `giaccio` for `ghiaccio` is a miss |
| Anything else | A miss |

The list of words that are asked about is by hand (`pairs` in `tongues.ts`). A test finds every Spanish verb here that needs to be on it.

## Writing a line

```
«Los otros» ya se fueron a casa. = The others have already gone home. # Why it's hard to hear
w Nosotros ya nos fuimos a casa. | El otro ya se fue a casa.
m We've already gone home. | The other one has gone home.
& another way to write what's in the gap
```

`«…»` is the gap. `w` is what it could have said, `m` what it could have meant, and a line needs at least one of them. In reasons and ideas a word of the language stands between ‹ and ›. A talk is `@ what it is`, a sentence a line, and three questions: `? asked | right | wrong | wrong | wrong # why`.

- **Two choices have to sound different.** `No sabe nada` and `no saben nada` can't be told apart, since the two n's meet. Nor can `somos tres en` and `somos trece en`. The test catches those, and an n before an m: `hable más` and `hablen más`.
- **The right one mustn't be the one most like the other two.** Two wrong choices made by changing one thing each in the right one point straight at it. So in about half the lines that can, the second wrong choice keeps the first one's change and adds its own (`Lo hizo en cinco minutos`, `Los hizo en cinco minutos`), and in others all three differ in the same place. Taking the choice most like the others, or least like them, has to be right 25% to 45% of the time in each language, and never more than half the time in one lesson.
- **A Spanish verb that ends in n is also all of you,** so "You…" is never a wrong meaning for it.
- **A hint holds for every sentence of its lesson,** and not only for the first few.
- **Numbers are written as words,** so every voice reads them alike.
- Phone numbers are 555-01 and two more digits, which belong to nobody.
- An idea has 60 words at most, and a talk 40 to 90 (Italian 30 to 70).
- No name says whether someone is a man or a woman. A word like `vecina` does.
- An Italian pair like `caro` and `carro` only comes in a sentence where one of them makes sense.

## What it's checked against

Every Spanish verb comes out of the conjugator (`docs/spanish.md`), and every other word is on the Spanish page or on a list in the test. No sentence is in the app twice. Every key is judged right as it's written, in capitals, without accents and by its sound. Every wrong choice typed as an answer is a miss, or is asked about.

**Nobody has heard these yet.** Which sounds a real voice makes plain, how fast rate 1 is, and whether 0.7 is still speech are different on each device. Someone who grew up with each language should read the packets, and someone should listen on an iPhone.

## Left out

Real people's voices, Spain's Spanish, songs and noise, two people talking (one voice can't be two), and the speed ladder and placement in `PLAN.md`. Speaking has pages of its own (`docs/say-it.md`), and their "I can't talk now" comes here.
