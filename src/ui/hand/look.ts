// Looking at what's on the paper: which letter of several is meant, what there is
// to say of it and where, how many rows are in use, and what comes after it.

import type { InkPad, InkStroke } from '../../app/ink.ts'
import { PAIRS, SENTENCES, SETS, SHEETS, ways, WORDS, type Letter, type Sheet } from '../../gen/hand/bank.ts'
import type { Hand } from '../../gen/hand/write.ts'
import { trail } from '../../gen/hand/curve.ts'
import { even, judge } from '../../subjects/hand/judge.ts'
import { judgeLine, type LineVerdict } from '../../subjects/hand/line.ts'
import { baseOf, byRow, groups, points, rowOf, type Group } from './paper.ts'
import { lineSays, says } from './words.ts'

/** What was found when it was looked at: which one of those on the paper, and what there is to say. */
export interface Looked { group: Group; /** Where the model's left edge goes, to lie over it. */ x: number; says: string[]; at: { x: number; y: number } | null }

/** Moved along the line only, to where it lies closest: not up or down, since that's one of the things to see. */
export function laidOver(group: Group, letter: Letter): number {
  const [way] = ways(letter), ink = group.strokes.flatMap((s) => even(points(s), 9)), of = way.strokes.flatMap((s) => trail(s.of.slice(s.soft[0], s.of.length - s.soft[1]), 9)), mid = (group.l + group.r - way.width) / 2
  let best = mid, least = Infinity
  for (let dx = -60; dx <= 60; dx += 4) {
    const cost = of.reduce((n, p) => n + Math.min(...ink.map((q) => Math.hypot(p.x + mid + dx - q.x, p.y - q.y))), 0)
    if (cost < least) { least = cost; best = mid + dx }
  }
  return best
}

/** The last one written, over the model. */
export function lookAt(pad: Pick<InkPad, 'strokes'>, letter: Letter): Looked | null {
  const group = groups(pad.strokes).at(-1)
  if (!group) return null
  const v = judge(group.strokes.map(points), letter), at = v?.look?.at
  return { group, x: laidOver(group, letter), says: says(v, letter), at: at ? { x: at.x, y: at.y + baseOf(group.row) } : null }
}

/** The most rows a sheet grows to. */
const MOST = 16
export const usedRows = (strokes: readonly InkStroke[]) => strokes.reduce((n, s) => Math.max(n, rowOf(s) + 1), 0)
/** One free row under what's written, and never fewer than it began with. */
export const rowsFor = (strokes: readonly InkStroke[], start: number): number => Math.min(MOST, Math.max(start, usedRows(strokes) + 1))

/** What there is to say of a sheet: the first row with something to try, or the first that can be told. */
export interface Over { says: string[]; at: { x: number; y: number } | null }
export function lookOver(strokes: readonly InkStroke[], hand: Hand, text = 'a'): Over {
  const small = /[acegijm-suvwxyz]/.test(text)
  let first: { v: LineVerdict; row: number } | null = null
  for (const [row, s] of [...byRow(strokes)].sort((a, b) => a[0] - b[0])) {
    const v = judgeLine(s.map(points), hand, small)
    if (v && (!first || (v.look && !first.v.look))) first = { v, row }
  }
  // Too little on any one row to go by, as a pair on a phone is: all of them at once, set end to end.
  if (!first) return endToEnd(strokes, hand, small)
  return { says: lineSays(first.v), at: first.v.look ? { x: first.v.look.at.x, y: first.v.look.at.y + baseOf(first.row) } : null }
}

function endToEnd(strokes: readonly InkStroke[], hand: Hand, small: boolean): Over {
  let right = 0
  const rows = [...byRow(strokes)].sort((a, b) => a[0] - b[0]).map(([row, s]) => {
    const xs = s.flatMap((d) => d.map(([x]) => x)), by = right - Math.min(...xs)
    right += Math.max(...xs) - Math.min(...xs) + 60
    return { row, by, upto: right, lines: s.map((d) => points(d).map((p) => ({ x: p.x + by, y: p.y }))) }
  })
  const v = judgeLine(rows.flatMap((r) => r.lines), hand, small), at = v?.look?.at, on = at && rows.find((r) => at.x < r.upto)
  return { says: lineSays(v), at: at && on ? { x: at.x - on.by, y: at.y + baseOf(on.row) } : null }
}

/** The one after it in its own set, and around to the first again: a sitting stays with letters that start alike. */
export function afterLetter(l: Letter): Letter { const all = SETS.find((s) => s.groups.some((g) => g.of.includes(l)))!.groups.flatMap((g) => g.of); return all[(all.indexOf(l) + 1) % all.length] }
export function afterSheet(s: Sheet): Sheet { const all = [PAIRS, WORDS, SENTENCES].find((x) => x.includes(s)) ?? SHEETS; return all[(all.indexOf(s) + 1) % all.length] }

