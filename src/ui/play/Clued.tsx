// Logic grids and cryptarithms on screen. This file, their words and what makes
// them are fetched when one of the two first opens. How it starts, how it's
// kept and how it ends are the other puzzles' (Puzzle.tsx).

import type { CluedId } from '../../games/catalog.ts'
import { answerText, canRead, CLUED_V, isAgain, isDone, makingClued, traceOf, type Clued, type GridPlay, type SumPlay } from '../../games/logic/clued.ts'
import type { Grade } from '../../games/logic/grid.ts'
import { inSlices } from '../../games/logic/index.ts'
import type { Play } from '../../games/logic/play.ts'
import { GridPlaying } from './GridBoard.tsx'
import type { Kit } from './Puzzle.tsx'
import { SumPlaying } from './SumBoard.tsx'
import './clued.css'

const GRID_GRADES: Record<Grade, string> = {
  1: 'Clues that say yes or no.', 2: 'With clues that say it’s one thing or the other.', 3: 'With clues about what comes before or after.', 4: 'With clues about two people at once.',
}
const SUM_GRADES: Record<Grade, string> = { 1: 'A few letters come with their digits.', 2: 'Fewer digits to start from, and some to try.', 3: 'One digit to start from, or none.', 4: '' }

const kit = (id: CluedId, rest: Pick<Kit, 'rules' | 'sizes' | 'gradeNote' | 'Playing'>): Kit => ({
  v: CLUED_V, make: (size, grade, r) => inSlices(makingClued(id, size, grade, r)), canRead: (p) => canRead(p as Clued),
  isDone: (g) => isDone(g as Play<Clued>), answer: (p) => answerText(p as Clued), ...rest,
})

export const KITS: Record<CluedId, Kit> = {
  grids: kit('grids', {
    sizes: 'People by lists', gradeNote: (g) => GRID_GRADES[g],
    rules: <><ul className="bullets"><li>Each person goes with one thing from every list, and nobody shares.</li><li>Tap a square once for no, twice for yes.</li><li>What’s ruled out leads to what’s left.</li></ul><p>Say Ana, Bo and Cai each have a kite, a ball or a drum. If Ana has the ball and Bo doesn’t have the kite, Bo has the drum.</p></>,
    Playing: ({ g, ...rest }) => <GridPlaying g={g as GridPlay} {...rest} />,
  }),
  sums: { ...kit('sums', {
    sizes: 'How long', gradeNote: (g) => SUM_GRADES[g],
    rules: <><ul className="bullets"><li>Each letter stands for one digit, the same one everywhere.</li><li>No two letters share a digit, and no number starts with 0.</li><li>Find the digits that make the sum right.</li></ul><p>A + A = BC could be 6 + 6 = 12.</p></>,
    Playing: ({ g, ...rest }) => <SumPlaying g={g as SumPlay} {...rest} />,
  }), again: { trace: (p) => traceOf(p as Clued), is: (p, last) => isAgain(p as Clued, last) } },
}
