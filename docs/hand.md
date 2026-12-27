# Handwriting

Letters to watch, trace and write, at `/hand`, on the Lessons page right after Out loud. There are two hands: print, unjoined and quick, and cursive, slanted, looped and joined, the kind most US schools teach. Nothing is scored, due or compared with anyone. It isn't part of a session, and it closes in the evening when lessons do.

- **Letters:** 26 small and 26 capital in each hand, and ten numerals. Watch it drawn, trace it, copy it beside the model, write it with the model gone, and see yours over the model. Any step can be passed over, and from any of them there's a way back to watching it, and on again to the same step.
- **Joins, words and sentences,** in cursive: 24 pairs where the line between is the hard part, each written twice, 20 words and 8 sentences of our own.
- **Neat, then fast:** the same lines copied twice, about a minute each, then both side by side. It says about how many letters a minute each was, and nothing about which is better.

## The files

| File | What it holds |
|---|---|
| `src/gen/hand/print.ts`, `cursive.ts` | Every letter: its strokes, its steps in words, other usual ways to make it |
| `src/gen/hand/curve.ts` | How a stroke is written down, and the curve it makes |
| `src/gen/hand/write.ts` | Leaning, and joining cursive by rule |
| `src/gen/hand/guide.ts` | Where the small numbers and arrows stand |
| `src/gen/hand/bank.ts` | The sets, pairs, words and sentences |
| `src/subjects/hand/judge.ts`, `line.ts` | What it can tell about a letter, and about a row |
| `src/subjects/hand/hands.ts` | Made-up hands, neat and clumsy, for the tests |
| `src/app/ink.ts` | Who draws, what a stroke holds, undo, and how ink looks |
| `src/sync/ink.ts` | What's kept on this device |
| `src/ui/hand/` | The page, the paper, a letter, a sheet, and the words |
| `src/ui/pen/` | The ink on its canvas, shared with the scratch pad (`docs/scratch.md`) |
| `scripts/hand-sheet.ts` | Draws letters to a PNG, to look at |

It's a file of its own, 83 KB (26 compressed) with 4 KB of styles, and the 9 KB of ink that the scratch pad uses too, fetched when the page first opens and kept for offline use. The main file grew by 0.5 KB.

## How to change a letter

The strokes are our own: no font, and nothing traced from one. Each is a line of points, and which way the pen is going at each:

```
'34,100:180 0,48:270 29,0:0 62,96:88/270 62,32:270 85,0:0'
```

| | |
|---|---|
| `34,100` | Where. The base line is 0, the middle line 100, the top line 200, the line below -100 |
| `:180` | Which way: 0 right, 90 up, 180 left, 270 down |
| `:88/270` | A corner: comes in going up, leaves going down |
| no direction | A corner with straight pieces, as in `v` and `z` |
| `^1.2` | Holds the next piece tighter. `^0.8` lets it go looser |
| `dot`, `cross` in front | It may be made at any time, and a cross either way |

1. Change it in `print.ts` or `cursive.ts`. It's drawn upright there; `write.ts` leans it (5 degrees for print, 19 for cursive).
2. Look at it, alone and in words, small and big: `node scripts/hand-sheet.ts cursive /tmp/a.png 0.8 "a" "banana rain oar"`. `--guide` adds the numbers and arrows. It needs ImageMagick.
3. Run the tests in `src/gen/hand`, `src/subjects/hand` and `src/ui/hand`. They hold every letter inside its lines, smooth but for its corners, and passing its own judge, and no sentence against its steps.
4. If the way it's made has changed, change its steps too. They're what a screen reader has, and what's said of a letter goes by them: "Go left first" is said only where they say "left" and "around".

A cursive small letter leaves out the lines that lead in and out. It says how it's come to (`in`) and how it's left (`out`), and a table in `write.ts` says how far apart two stand. `b`, `o`, `v` and `w` are left high, and have a `dip` for an `e` that follows.

After a capital, a tall letter moves along until nothing above the middle line touches (`room` in `write.ts`). A stop or a comma stands clear of the last letter's tail as it leans.

**Never rename an id** (`hand.c.a`) once it's been live: it's in people's logs.

## What it can say

One thing that's right, then at most one to try, in a short sentence, with a ring where it is. It lays your writing over each usual way to make the letter, letting it be wider, taller, leaned or moved, and goes by what that took.

| It can tell | It doesn't say |
|---|---|
| Which way an oval or a stem goes | How good it is |
| An oval left open, an `e` with no room in its eye | How far off it is, in any number |
| A cross or a dot that isn't there | That a letter is wrong because it's made another way |
| A stem made after what hangs on it | Which letter it thinks yours is |
| Off the line, much too small or too tall, leaning back or, in cursive, too far | Anything, when it can't match the two: it shows both |
| A letter that faces the other way | |

- **It's generous.** 15% bigger or smaller, a little lean, a shaky line and a small gap all pass, and so do three made-up clumsy hands, for every letter. A cross may come first and from either side. A `k` in one line or two, a `1` with a flag, a `7` with a bar are all fine.
- **What it says fits the letter.** Which line it reaches, whether it has a tail and where a stroke starts are read off the model (`words.ts`). `says.test.ts` writes every letter turned over, leaned both ways, too high, too low, too tall, too short and backward, and no sentence may go against its steps or its lines.
- **Backward** is told by going along your line and the model's together, from start to end, so an `n` begun at its end is seen, though most of an `n` goes over itself.
- **With several on the paper,** it looks at the last one.
- **For words and sentences** it looks only at the line, the size and, in cursive, the lean. It says nothing of a word with too few turns to go by. A pair is written twice so that there are enough, on one row or on two.
- **A fast copy isn't judged.** Letters a minute goes by the word you say you ended on, and by the time from the first stroke to the last.

## The pen

- **Once a pen has been seen, only the pen draws,** so a resting hand doesn't. "Draw with a finger" beside the paper lets a finger in too. Without a pen, one finger or a mouse draws.
- **Only the paper keeps touches to itself.** The page scrolls everywhere else.
- **Every point the browser has is used** (coalesced events). In Safari those can lack a pointer's id, so the event they came in is what's looked up. None that's only predicted is drawn or kept.
- **A line that's cut off** by a call or a gesture stays as far as it got, if a pen or a mouse drew it. A finger's goes, since it was likely a palm or a pinch.
- **The middle line is 5.5 mm up on an iPad,** or 4 mm if you pick Small under Your paper. Those two are real sizes. Big isn't: for a letter by itself the paper grows with the page, up to a tall letter of 300 px and a row half the window high, with room for three. For joins, words and lines it's 8.8 mm. A phone starts on Big.
- **To watch, a letter is drawn as large as the page allows,** about 180 to 300 px tall on a tablet, on lines that run right across. Its picture is only as high as the letter goes (`Large` in `Model.tsx`).
- **A line is laid on the canvas once.** Finished lines are kept on a canvas out of sight, and what shows is a copy with the live one on top. Laid twice, a line's edges are darker, and it would look thinner after an Undo.
- **A narrower window makes the writing smaller,** and it comes back when there's room.

**With no pointer** each letter can still be looked at and its steps read, and the page says so in a line. The drawing itself can't be done from a keyboard.

## Where it's kept

**What you write stays on the device:** the newest try of each letter, and the newest neat and fast copy, in a database of their own (`brainsmithing-hand`). It isn't synced, isn't in the log and isn't in the backups Settings saves. A test reads the files for any way out.

- **A letter's last try** is on its first screen, with Delete beside it. "Delete all your writing" is at the end of the page, and asks first.
- **Pairs, words and sentences aren't kept** at all.
- **The log hears that a letter or a sheet was done,** and nothing else. That's what lets the page offer another next time.
- **The size, the hand and the finger switch** are remembered on the device alone.

## What only a real device can show

Nobody has written with this on a real iPad. Try these with a Pencil, in Safari and from the Home Screen:

- Whether ink keeps up with the tip, and whether fast curves are round. That says if the coalesced points really come.
- Whether the ink changes at all as the pen lifts, when the line is laid afresh. It should only sharpen a little at its edges.
- Resting a hand on the glass before the pen, with it and after it. Nothing should be drawn, and no line should break.
- That nothing scrolls, zooms, selects, or opens the magnifier or Scribble on the paper, and that a finger beside it scrolls the page.
- Double tapping the paper with a finger, and double tapping the Pencil's side.
- A ruler on the lines: 5 to 6 mm from the base line to the middle on an iPad. An iPad mini will be smaller.
- Whether width by pressure looks like ink, and how it looks on a Pencil with no pressure (USB-C).
- Turning the iPad, and Split View, with a letter half written.
- Whether the one thing it says fits what you see, over twenty letters or so, above all "Close the oval" and the lean. The numbers to change are at the top of the judge in `judge.ts` (`LOOSE`, `FLOAT`, `STRAY`).
- A left hand: whether the model beside the paper is covered.
