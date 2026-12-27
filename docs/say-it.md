# Say it, in Spanish and Italian

Two pages, at `/say-spanish` and `/say-italian`, each opened from a line under Practice on its language's page. You hear a line in the device's own voice, say it, hear yourself beside it, and say how it went. It's practice: nothing is scored, no lesson waits on it, and it closes in the evening when lessons do.

**It only records.** There's no speech recognition and no score for pronunciation, because the app has no honest way to give one: a browser's recognition can send what it hears to a server, it goes deaf on an iPhone after the first time (`PLAN.md`, "Speaking is built record-first"), and a transcript doesn't say how something sounded. The page says so once, in a line.

| | Lines to say back | Questions | Errands | Lines in all |
|---|---|---|---|---|
| Spanish | 65 | 30 | 10 | 239 |
| Italian | 59 | 30 | 10 | 232 |

## Where things are

| Files | What they hold |
|---|---|
| `src/gen/sayit/es.ts`, `it.ts` | Every line, with its English and its note |
| `src/gen/sayit/kit.ts` | How a line is written, and what it turns into |
| `src/subjects/sayit/catalog.ts` | What's in a sitting, and what the log hears |
| `src/ui/sayit/` | The page, a thing to say (`Say.tsx`), a sitting's own rules (`sitting.ts`), the words about it (`words.ts`), the line on the language pages (`Way.tsx`) |
| `src/app/recorder.ts`, `src/ui/aloud/Bar.tsx`, `take.ts`, `Player.tsx` | One take and its bar, shared with Out loud (`docs/aloud.md`) |
| `src/ui/listening/voice.ts` | The voice, shared with listening (`docs/listening.md`) |

Each language's lines are a file of their own (Spanish 31 KB, 11 compressed; Italian 26 KB, 9), beside a page of 15 KB (6) that the two share and the recorder that Out loud has too. They're fetched when a page first opens and kept for offline use. The main file grew by 1 KB (0.3).

## The three kinds

- **Say it back.** Six lines, from three words up to ten. The words stay hidden until they're asked for, so that the ear does the work, and show after with their English.
- **Answer it.** Six questions. You answer in your own words, and then two or three answers that someone might really give are there to hear.
- **Get what you need.** Two errands of two or three turns. The ten are the same in both languages: order, get a wrong order put right, buy a ticket, find a bigger size, ask the way, say that it went by too fast, ask after a lost backpack, catch up on a day you missed, make a plan, and turn one down. The other person's lines are spoken. What to get said is in English, and "Words to use" shows a few in the language.

After each come the line and one thing to listen for in it. Then it's Got it, Close or Missed, in your own judgment. An errand asks once, at its end.

**What's picked.** Up to three that were missed on another day, then what hasn't been said yet, from lessons that are done before any others, then what was said longest ago. Lines to say back go from short to long. With no lesson done, it starts with the first ones in the course, which are the shortest. Nothing is locked. Errands go two at a time, so all ten have been said after five sittings with none missed, and the sixth starts over with the ones said longest ago. With two or more missed on another day, a sitting of errands is all ones that came back.

**A missed one comes back on another day,** and goes on coming back until it's Got it or Close. Never the same day, so nobody goes round and round one line.

## What's kept, and where

- **A recording is in the page's memory and nowhere else.** There's one at a time. It goes when you say it again, go on, or leave. That's less than Out loud keeps, which is the newest six on the device: a line of five words is no use a day later. A test reads the files for any way out and any store.
- **The log hears that a thing was said,** as it does for Out loud's tasks: a mark on `sayit.es.back.vivo`, `placed` the first time and `rebuilt` after that, or `setback` when it's missed. These marks were there already, and FOLD_VERSION stays 19. Got it and Close are the same to the log. If you're signed in it syncs, like the rest of the log.
- They move no skill, no card and no stat, and a session that's waiting isn't changed by them.

## The voice and the microphone

- **The voice is quiet before the microphone is asked for,** and there's nothing to press that makes a sound while it's on (WebKit 218815). Playing your take stops the voice, and the voice stops your take.
- **The microphone is asked for on the first press of Record,** afresh for each take, and given back as it ends.
- **By the keyboard:** Enter hears it, then records, then stops. H hears it again, S is slower (0.7, as in listening), and 1, 2 and 3 say how it went. Esc ends a take first, and leaves on a second press.
- **With no microphone,** say it to the room and go on: "I've said it, no recording".
- **With no voice** the page says so in one line, with how to add one folded under it, and every line is there to read.
- **"I can't talk now"** goes to the listening page of the language. It isn't there in the evening, when that page is shut too.
- **A voice that made no sound** is tried afresh on the next line. The place where that's said is on the screen from the start, empty, so a screen reader hears it.
- **A double tap is one tap.** For a moment after the screen changes (`src/ui/tap.ts`), a press does nothing, so its second half can't land on whatever has come up in the same place. Keys aren't held back.

## Writing a line

```
@ es.g.stems Quiero, puedo, pido
[quiero] Quiero más arroz. = I want more rice. # roll: The rr of ‹arroz› is rolled: …
```

`@` names the lesson, the latest one that anything in the line takes. `[key]` starts an item: a line to say back, a question, or an errand's `name | where you are`. Under a question, `a` is an answer. In an errand, `>` is what the other person says (with two in a row, the first is their answer to the turn before, and shows once that turn is over), `? what to get said | words | to use` is the turn, and `a` a way to say it. The line, its English and its note are written as in the listening lessons.

- **Never rename a key** once it's been live: it's in people's logs.
- **Each turn has one note,** on one word of its own lines, between ‹ and ›. The word before the colon says what it's about.
- **Lines are short enough to hold in your head:** ten words at most to say back, and twelve anywhere.
- **A word written out by its beats** goes by English sounds all through, in both languages: ah, eh, ee, oh, oo, and ow as in "cow". An e or an o goes without its h only before a consonant in the same beat, and an e before an r keeps it. Otherwise "to", "do", "me" and "per" would be read as the English words. It's k and never a hard c, s and never a soft one, h for a Spanish j, b for a Spanish v, and nothing for a silent h. The one j is Italian's soft g, which is what an English j is. The strong beat is in capitals, and the first one in a sitting says so.
- **No line says whether the speaker is a man or a woman.**
- **Spanish** is Latin American, Mexico and the United States first: `tú` for a friend, `usted` for a stranger. **Italian** is standard, with `tu` and `Lei`.
- Don't ask where someone lives, how old they are or anything else that's private. Where a question touches home, an answer can be made up.

## The notes, and what each kind rests on

Each kind was read in at least two places on December 27, 2026. A test holds every note to the spelling of the word it names. Another reads each word written in beats ("peh-LEE-koo-lah") the way English does, and holds what it hears to the word's own sounds, and in Spanish to the rule for where its weight falls.

| Spanish | What it says | Read in |
|---|---|---|
| `roll`, `tap` | rr, and an r that starts a word, take several quick taps, and any other r between vowels one, like the t in an American "water" | Hualde, *The Sounds of Spanish* (Cambridge); Open University, OpenLearn; SpanishDict |
| `soft` | b, d and g after a vowel don't quite shut. The d is close to the th of "this" | Mackenzie, Newcastle University; Wikipedia, "Spanish phonology" |
| `vowel` | A vowel is one sound, and doesn't fade when it's not the loud one | Univ. of Washington, *Jorge's textbook* (Pressbooks); OpenLearn |
| `puff` | p, t and k have no puff of air, and the t is on the teeth | Univ. of Washington; SpanishDict |
| `beat` | Where the weight falls | Univ. of Kansas, *Acceso*; Mackenzie |
| `glide` | i or u beside another vowel shares its beat | *Acceso*; Univ. of Delaware |
| `link` | Two vowels that are the same run together across words | OpenLearn; Indiana Univ. (Pressbooks) |
| `h`, `s`, `y`, `b`, `ny` | h is silent; z and soft c are s; ll is y; v is b; ñ is one sound | Hualde; italki's guide |
| `j`, `mute` | j is an h from farther back; the u of que, qui, gue and gui is silent | Hualde; SpanishDict |

| Italian | What it says | Read in |
|---|---|---|
| `double` | A double letter is held, and a cch or cq is a long k | *Italian*, Journal of the IPA; Wikipedia, "Italian orthography"; Univ. of Wisconsin (Pressbooks) |
| `roll`, `tap` | rr, and an r that starts a word, are rolled. One between vowels is a tap. The books allow two, and one is what to aim for | Journal of the IPA; Wikipedia, "Italian phonology"; Stanford's guide |
| `vowel` | A vowel is one sound, and the last one is said in full | Stanford; Kansas State (Pressbooks) |
| `puff` | p, t and k have no puff of air | Journal of the IPA; Daily Italian Words |
| `beat` | Where the weight falls: on the end where there's an accent, and early in *prendono* | Jakub Marian; Wisconsin; for verbs, Dummies and elon.io |
| `hard`, `ch`, `sh`, `mute` | c, g and sc, hard and soft, and an i that's only there to soften | Stanford; Wikipedia, "Italian orthography" |
| `ny`, `ly`, `h`, `kw`, `link`, `z` | gn, gli, a silent h, qu, words joined by an apostrophe, and an s that buzzes before b, d, g, l, m, n, r and v | Wisconsin; Jakub Marian; Wikipedia |

**Left out on purpose,** because the device's voice may not show it or the books don't agree: the tune of a question, a consonant that doubles across words in Italian (*a casa*), open and closed e and o, an s between vowels (it changes from north to south), and which words have the z of *pizza* and which the z of *mezzo*.

## What it's checked against

`src/gen/sayit/sayit.test.ts`: no line is here twice or anywhere else in the app; every word is in the app's own Spanish or Italian, or on a list there; marks and accents; and no line shows grammar from a lesson after its own, by the forms the app's conjugator makes in Spanish and by a list of forms in Italian. Those last two find what they know how to look for, and not everything there is.

`node scripts/sayit-packets.ts <folder>` writes every line with its English and its note, for someone who grew up with the language to read. Two fresh readers, one a language, went over every line, and what they found is fixed. **Nobody who grew up with either language has yet.**

## What only a real device can show

Its browser tests were written without being run, and nobody has used it on a phone. Try these on an iPhone, in Safari and from the Home Screen:

- Whether the device's voice is as loud after a recording as before it. A phone can move sound to the small speaker once a microphone has been on.
- Whether the voice has gone quiet by the time the recording begins, and that the first word isn't cut off.
- How often it asks for the microphone in a sitting of six.
- Whether each note is true of what that voice really does: the soft d, the held double letters, the r.
- Whether 0.7 is still speech.
