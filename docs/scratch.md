# The scratch pad

Paper to work a problem out on, by finger, Pencil or mouse. It opens from "Scratch pad" at the top right of a question, and it's closed until then. Nothing on it is graded or read.

**Where it is:** math questions, mental math's, and SAT's math half (also in its mixed sets, and when one of those comes up in "Go over a few"). Not while a countdown shows, not in the first check, and not in Sprint or a game. The longer questions in lettered parts (`/sources`) are another component and don't have it.

## The files

| File | What it holds |
|---|---|
| `src/app/ink.ts` | Who draws, undo, the eraser, and which touches may scroll. Shared with Handwriting |
| `src/ui/pen/` | The canvas, and how pointers get to the ink. Shared with Handwriting |
| `src/ui/scratch/desk.ts` | Open or closed, and whose page it is |
| `src/ui/scratch/Scratch.tsx` | The button, and the pad's place on a question. In the main file |
| `src/ui/scratch/Pad.tsx`, `paper.ts`, `scratch.css` | The paper and its tools. Fetched when it's first opened |

The main file grew by 3.8 KB (1.5 compressed). The pad is 3.8 KB (1.7), its styles 2.4 (0.9), and the ink that Handwriting uses too 8.8 (3.5). All of it is saved for offline use with the rest of the app.

## How it works

- **A phone and an upright tablet** have the paper under the question. The keypad stays at the bottom of the screen while the pad is open, over the page if it has to, and typing brings the answer line back into view. So does the verdict, when Check is pressed from down at the paper. On a screen under 540 px tall, as with a phone on its side, the keypad is under the paper instead.
- **From 900 px across** the question is on the left, and on the right the paper stands over the keys. That column stays put, and long paper scrolls inside it.
- **More room** adds a strip of paper, six times at most. On a touch screen there's a strip about 44 px wide beside the paper to scroll by.
- **Erase** takes a whole line at a tap, and everything it goes over in a rub. One rub is one Undo, and so is Clear.
- **Once a pen has drawn, only the pen draws,** here on later visits too. Then a finger on the paper scrolls. A wide touch, or one while the pen is down or has just lifted, does neither: that's the hand that holds it. "Draw with a finger" lets a finger draw.
- **A double tap** on the button that opens or closes it counts once. Its second half, in the same place, is dropped, since a key or Next may have come up there.
- **Its buttons never keep the focus from a press,** so Enter still checks. Digits go to the answer wherever the focus is, which is why its switches are buttons and not checkboxes.

## What's kept

| What | Where | Until |
|---|---|---|
| What's drawn | This page's memory, one question at a time (all of a mixed set's) | The question is gone on from (or the mixed set is done), or the app is closed |
| Open, grid, a pen seen, a finger let in | `brainsmithing.scratch` on this device | It's changed |

Nothing is synced, logged or in a backup. A test reads the files for any way out. A paused question, and one left for a moment to look at its lesson or at a subject with no pad, still has its work. Another math question takes its place. In a mixed set each question keeps its own page, so it's there after going back to it, until the set is done or another one is begun.

## What only a real device can show

Nobody has used this on a real phone or iPad, or with a real screen reader, and its browser tests were written without being run.

- **With a Pencil:** whether a resting hand draws nothing and moves nothing, before the first line, during one and after. Whether a fingertip on the paper scrolls. The numbers to change are `PALM_PX` and `PALM_MS` in `ink.ts`.
- **The first line ever drawn with it,** since until then a finger draws too.
- **With a finger:** whether the paper holds still, and whether the strip beside it is easy to find.
- **On a phone:** whether the question, the paper and the keys are near enough each other, and whether 14 px is a good reach for the eraser.
- **In a SAT question that's typed:** whether the keyboard goes as the pad opens or a line begins, and comes back with a tap on the box.
- **On an iPad on its side,** in Safari and from the Home Screen: whether the column of paper and keys ends at the bottom of the screen, above all under algebra's taller keys.
- **Turning it** with something drawn.
- **VoiceOver:** what it says at the button, the paper and Clear.
