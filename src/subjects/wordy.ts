// What Stats says of trivia and riddles: how many have come up, and how they
// went the first time. Nothing here is a score to raise.

import type { Derived } from '../engine/fold.ts'
import type { PlayedRow } from '../games/catalog.ts'
import { riddleStats } from './riddles/catalog.ts'
import { factStats } from './trivia/catalog.ts'

export function wordyRows(d: Derived): PlayedRow[] {
  const f = factStats(d), r = riddleStats(d)
  return [
    ...(f.seen ? [{ title: 'Trivia', detail: `${f.right} right the first time.`, count: f.seen === 1 ? '1 fact' : `${f.seen} facts` }] : []),
    ...(r.met ? [{ title: 'Riddles', detail: `${r.got} got.`, count: r.met === 1 ? '1 riddle' : `${r.met} riddles` }] : []),
  ]
}
