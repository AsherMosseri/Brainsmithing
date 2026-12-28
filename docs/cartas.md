# Longer reads and Write back, in Spanish

Two pages for Spanish that isn't a drill: sixteen texts to read, at `/spanish-reads`, and twelve emails and messages to answer, at `/write-back`. Each opens from a line under Practice on the Spanish page, beside Say it. No lesson waits on them, and they close in the evening when lessons do.

**Why under Practice, and not on the Spanish reading page:** the texts there are lessons, 110 words at most, each about one habit. These are for using what the whole Spanish page teaches, and they sit beside the other two things to do with it.

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/cartas/reads/` | The texts and their questions: `a.ts` in the present, `b.ts` in the past, `c.ts` with the subjunctive |
| `src/gen/cartas/letters.ts` | The letters, what each answer has to do, one answer, and three of its phrases |
| `src/gen/cartas/kit.ts` | How both are written, at its top, and what reads them |
| `src/gen/cartas/flags.ts` | The three things code says about an answer |
| `src/gen/cartas/cartas.ts` | The little that the rest of the app knows of them |
| `src/subjects/cartas/catalog.ts` | What's offered next, and what the log hears |
| `src/sync/cartas.ts` | Answers, on this device |
| `src/ui/cartas/` | The pages (`Reads.tsx`, `Letters.tsx`), one text (`One.tsx`), one letter (`Answer.tsx`), a text's shape (`Text.tsx`) |
| `data/lessons/cartas.json` | What the facts and the claims about usage rest on |
| `scripts/cartas-packets.ts` | All of it on paper for someone fluent, with the key apart |

The reads are a file of 60 KB (23 compressed), the letters one of 40 KB (15), and the two share 6 KB (3). Each is fetched whole when its page first opens, as Say it's lines are, and kept for offline use. The main file grew by 1 KB (0.4).

## A longer read

| | Texts | Words | Questions in |
|---|---|---|---|
| In the present | A pool's rules, a notice about a cat, a recipe, a group chat, a museum label, a review | 150 to 210 | English |
| With the past | A news story, a match report, an instruction sheet that went wrong, an interview, messages between strangers, a very short story | 164 to 215 | Spanish |
| With wishes and doubts | An advice column, notes in an elevator, a notice about the water, a very short story | 173 to 210 | Spanish |

- **It's shaped like what it is:** numbered rules, messages with names and times, notes by hand under each step.
- **A harder word tells its meaning when it's pressed,** right after itself, in its line. Nothing in the app did this inside a text. A test holds it to the first and to one meaning a text.
- **Four questions, three choices each.** What somebody wants, what a line implies, what came first, what a word means here. Each rests on one line, and each reason quotes the text. Two wrong choices that tempt beat a third that nobody would pick.
- **Reasons are always English,** as on the Spanish reading page.
- **The right choices are never three in one place** out of a text's four, whatever order they come in.
- **Left part-way, it opens again where it was,** answers and all, and its page says "Go on with". That lasts until the app is closed. Nothing about it is stored.
- **Just reading is a whole way through.** The button for it stands beside the one for the questions, and the text counts as read either way.
- **On a phone** the text and a question are a tap apart. On a wide screen they're side by side. The styles are "A longer read"'s.

## A letter

1. **The letter,** what's so on your side, and two or three things the answer has to do. "Pick the ‘you’ that fits" is all it says about `tú` and `usted`.
2. **A page to write on,** with the row of accents, the letter a press away, and on a computer a line that says a then ' makes á. A u and a colon make ü only after a g here, so "Hola, Manu:" keeps its colon. O'Neal comes out as it should once its e is typed. A single quotation mark that closes right after a vowel still makes an accent, since nothing tells 'mamá from 'mama'. Double ones have no such trouble. The row is there on a computer too, since most keyboards have no ¿. The device's own corrections are off, since a phone set to English would change Spanish words.
3. **Look it over.** A few things to look for in one's own words, the right "you" with why, and what code can see, if there's anything.
4. **One way to answer,** beside one's own, with three phrases worth keeping. Then Got it, Close or Missed, as in Say it. A missed one is offered again on another day, and opens on the page to write on. Any other that's done opens beside the model.

**Nothing is graded.** The page says so once: "You're the judge. The app gives no grade here."

## What code says about an answer

A right sentence is never called wrong. Each flag is narrow on purpose, it stands under "Worth a second look", and it says nothing when in doubt.

| Flag | When | What it leaves alone |
|---|---|---|
| A question with no ¿ | A ? with neither ¿ nor ¡ anywhere before it since the last one closed | A question that opened lines up, `(?)`, web addresses, `¡…?`, a shout inside a question |
| `tú` and `usted` together | A word that can only be `tú` and one that can only be `usted` | `Su`, `le` and verbs that could be someone else's; `ustedes`; "de tú", "de usted"; `te` where it could be tea; names (`Dame Judi`) |
| A missing accent | A word from a list: about 160, and as many again that end in -cion or -sion | Words that are also words without it (`numero`, `practico`, `esta`, `ingles`), two right spellings (`futbol`, `video`), names (`Vivian`, `Nina`), addresses, tags, `vos` forms (`avisame`), and a word that needs more than an accent (`televicion`) |

Nothing in quotation marks counts for any of the three. The first says that plenty of people leave the ¿ out in quick messages, and the second that both can stay if they're for two people. `flags.test.ts` has 125 right sentences, traps and all, that must come through with nothing said, and so must every letter, answer and text on the two pages.

**What it misses is left missed:** a wrong ending, `ser` for `estar`, a word that isn't Spanish. Finding those surely would take more than code has, and a wrong guess costs more.

## What's kept, and where

- **An answer stays on the device it was written on,** in a database of its own (`brainsmithing-cartas`), saved at every change, one to a letter. It isn't synced and isn't in a backup from Settings. It goes when "Clear what I wrote" is pressed and said yes to. If the browser's data is cleared, it goes too.
- **Why not synced:** Writing's drafts stay on the device as well, and only its finished pieces go to the learner's account. These aren't pieces to keep. They're a reply to a made-up letter, worth reading beside the model and little after, so there's nothing to gain by sending them anywhere.
- **The log hears** that a letter was answered or missed, and that a text was read, as a mark: `placed`, `rebuilt` or `setback`, as for Say it. A question's answer goes in as an attempt with no grade (`cartas.lee.gato.q2@1`), so a bad question can be found and reported. No card, review or session moves, and FOLD_VERSION stays 19. The words someone wrote are never in it.
- A test reads the two pages' files for any way out, and the whole app for anyone else who knows of the store.

## Writing more

- The format is at the top of `kit.ts`. **Never rename a key** once it's been live: it's in people's logs and on their devices.
- When a text's questions change after it has shipped, raise it in `VERSIONS` in `cartas.ts`.
- Give a text the latest lesson it needs. A test finds past tenses, futures and subjunctives that come before theirs. It doesn't find everything.
- Something has to turn, surprise or be of use. No textbook family.
- Latin American, neutral, with `ustedes`. A word that only some countries use gets its meaning (`alberca`, `cubeta`, `librero`). No `vosotros` and no `vos`.
- A full stop goes after the closing quotation mark, and also after “¿…?”. A greeting's colon ends its line. A test looks for both.
- A word that's new to the app fails a test until it's been read and put on the list there.
- In a letter, every thing to do has something to look for, and the answer does all of them.
- Add a word to the accents only if it's nothing else without its mark. A test asks the conjugator, but it doesn't know every verb: `ultimar` makes `ultimo`, and `musicar` makes `musica`.

## Usage that was looked up

`La buzo` and not `la buza` for a diver, a colon after the greeting, `invitar a`, `ir por`, `traer` beside `llevar`, `ayudarle`, `llave` for a tap, and which words have two spellings. The pages are in `data/lessons/cartas.json`, most of them the Real Academia's. `Le ayudo` and `la ayudo` are both right, so no reason says otherwise.

## What isn't known yet

- **One fluent reader who hadn't seen it has read all of it,** and answered all 64 questions as the key has them. What they found is put right. Nobody is known to have read it who grew up with Spanish.
- **The levels are a judgment.** No learner has tried them.
- **It hasn't been seen on a real device.** Most of the browser tests (`e2e/cartas.spec.ts`) failed in their last run, on presses that came too soon after a page opened. Those are fixed, and they haven't been run since. On a real phone, look at these first:
  - whether the keyboard comes up as "Write back" is pressed, and the row of letters sits right above it
  - whether an underlined word is easy to hit, and its line doesn't jump when the meaning comes up
  - whether a screen reader says the meaning after the word, in English, and goes on in Spanish
  - whether the keyboard leaves the words alone, with its corrections off
