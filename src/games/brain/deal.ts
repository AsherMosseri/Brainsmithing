// Deals a round of any game at a step of difficulty, with the words the log
// keeps for it. Find the rule deals its own cards as it goes (rule.ts).

import type { Rng } from '../../engine/rng.ts'
import type { GameId, Track } from '../catalog.ts'
import { ASKED, BACK_LEVELS, letters } from './back.ts'
import { sayFigure } from './figure.ts'
import { makeSpot, placeOf, plain, type Spot } from './line.ts'
import { makeBoard, makeSequence, type Board, type Sequence } from './missing.ts'
import { digits, path, wanted } from './recall.ts'
import { deal, type Deal } from './trios.ts'
import { makeTurned, sayShape, type Turned } from './turned.ts'

/** What a round asked, in words, for the log. */
export interface Told { prompt: string; ans: string }

export type Dealt =
  | { id: 'recall'; seq: number[]; backward: boolean }
  | { id: 'path'; seq: number[]; backward: boolean }
  | { id: 'back'; letters: string[]; back: number }
  | { id: 'shapes'; board: Board }
  | { id: 'numbers'; seq: Sequence }
  | { id: 'trios'; deal: Deal }
  | { id: 'turned'; t: Turned }
  | { id: 'line'; spot: Spot }

/** A round of a game at a step of difficulty, and its words for the log. */
export function dealRound(id: Exclude<GameId, 'rule'>, t: Track, step: number, r: Rng): Dealt & { told: Told } {
  const backward = t.skill.endsWith('.b')
  switch (id) {
    case 'recall': case 'path': {
      const n = Number(/\d+/.exec(t.steps[step])![0]), seq = id === 'recall' ? digits(r, n) : path(r, n)
      const say = (xs: readonly number[]) => (id === 'recall' ? xs.join(' ') : xs.map((x) => x + 1).join(' '))
      return { id, seq, backward, told: { prompt: `${say(seq)}${backward ? ', backward' : ''}`, ans: say(wanted(seq, backward)) } }
    }
    case 'back': {
      const { back } = BACK_LEVELS[step], xs = letters(r, BACK_LEVELS[step])
      return { id, letters: xs, back, told: { prompt: `${xs.join(' ')}, ${back} back`, ans: `${ASKED} of ${ASKED}` } }
    }
    case 'missing': {
      if (t.skill.endsWith('.n')) { const seq = makeSequence(r, step); return { id: 'numbers', seq, told: { prompt: `${seq.shown.join(', ')}, ?`, ans: String(seq.next) } } }
      const board = makeBoard(r, step)
      return { id: 'shapes', board, told: { prompt: board.cells.slice(0, 8).map(sayFigure).join(', '), ans: sayFigure(board.cells[8]) } }
    }
    case 'trios': { const d = deal(r, step); return { id, deal: d, told: { prompt: d.cards.map(sayFigure).join(', '), ans: d.trio.map((i) => i + 1).join(' ') } } }
    case 'turned': { const x = makeTurned(r, step); return { id, t: x, told: { prompt: `${sayShape(x.shape)}. ${x.options.map(sayShape).join(' | ')}`, ans: String(x.right + 1) } } }
    case 'line': { const s = makeSpot(r, step); return { id, spot: s, told: { prompt: `${plain(s.n)} from ${plain(s.lo)} to ${plain(s.hi)}`, ans: `${Math.round(placeOf(s))}%` } } }
  }
}
