// Puts letters together: the everyday hand side by side, and cursive joined by
// rule. Every cursive letter says how it's come to and how it's left, and a table
// says how far apart two of them stand. The line between them is then one curve,
// from the height the first leaves at to the height the next begins at.

import { cubics, knots, lean, shift, trail, type Cubic, type Knot } from './curve.ts'
import { CAPITALS, LOWER, type In, type Out } from './cursive.ts'
import { NUMERALS, PRINT, PRINT_CAPITALS, type Written } from './print.ts'

export type Hand = 'print' | 'cursive'
export type Kind = 'stroke' | 'dot' | 'cross'
export interface Stroke { kind: Kind; of: readonly Cubic[] }
/** What's written, on lines of its own: x starts near 0, and `width` is how far it goes. */
export interface Shape { strokes: readonly Stroke[]; width: number }

/** How far a line leans for each step up: about 5 degrees in print, and 19 in cursive. */
export const LEAN: Readonly<Record<Hand, number>> = { print: 0.09, cursive: 0.34 }

export function readStroke(s: string): { kind: Kind; at: Knot[] } {
  const m = /^(dot|cross) (.*)$/.exec(s)
  return { kind: (m?.[1] as Kind | undefined) ?? 'stroke', at: knots(m?.[2] ?? s) }
}
const draw = (kind: Kind, at: readonly Knot[], dx = 0): Stroke => {
  const moved = at.map((k) => ({ ...k, x: k.x + dx }))
  // A dot is a line that goes nowhere.
  if (moved.length === 1) { const p = { x: moved[0].x, y: moved[0].y }; return { kind, of: [[p, p, p, p]] } }
  return { kind, of: cubics(moved) }
}
/** How far right it reaches near the lines, once it's leaned. */
const edge = (strokes: readonly Stroke[]) => Math.max(...strokes.flatMap((s) => trail(s.of)).filter((p) => p.y <= 100).map((p) => p.x + LEAN.cursive * p.y))
/** Two tall lines this near each other run together. */
const CLEAR = 28
/** How much further along `next` has to stand so that nothing above the middle line touches what stands before it. */
function room(before: readonly Stroke[], next: readonly Stroke[]): number {
  const high = (strokes: readonly Stroke[]) => strokes.filter((s) => s.kind !== 'dot').flatMap((s) => trail(s.of)).filter((p) => p.y > 100), a = high(before), b = high(next)
  let more = 0
  for (const p of a) for (const q of b) { const up = Math.abs(p.y - q.y); if (up < CLEAR) more = Math.max(more, p.x + Math.sqrt(CLEAR ** 2 - up ** 2) - q.x) }
  return more
}
const xs = (strokes: readonly Stroke[], upto = Infinity) => strokes.flatMap((s) => trail(s.of)).filter((p) => p.y <= upto).map((p) => p.x)
/** Leaned, and moved so that its left edge is at 0. */
function settle(strokes: readonly Stroke[], by: number): Shape {
  const leaned = strokes.map((s) => ({ ...s, of: s.of.map((c) => lean(c, by)) })), all = xs(leaned), left = Math.min(...all)
  return { strokes: leaned.map((s) => ({ ...s, of: s.of.map((c) => shift(c, -left)) })), width: Math.max(...all) - left }
}

const PRINTED: Readonly<Record<string, Written>> = { ...PRINT, ...PRINT_CAPITALS, ...NUMERALS }
const MARKS: Readonly<Record<string, readonly string[]>> = { '.': ['dot 0,3'], ',': ['0,4 -8,-24'] }
/** Between two print letters, and between two words of either hand. */
const GAP = 27, SPACE = 78

/** Every way a print letter or a numeral is made, the model first. */
export const printed = (ch: string): Shape[] => { const w = PRINTED[ch]; return [w.strokes, ...(w.or ?? [])].map((way) => settle(way.map((s) => { const r = readStroke(s); return draw(r.kind, r.at) }), LEAN.print)) }

/** From where one is left to where the next is begun, along the line. */
const APART: Readonly<Record<Out, Readonly<Record<In, number>>>> = {
  base: { point: 46, hump: 64, oval: 77, loop: 72, eye: 62 },
  high: { point: 36, hump: 42, oval: 60, loop: 60, eye: 46 },
  tail: { point: 42, hump: 60, oval: 72, loop: 62, eye: 58 },
}
/** How a word, or a letter alone, is left: on up toward the letter that isn't there. */
const END: Readonly<Record<Out, readonly [number, number, number]>> = { base: [34, 50, 68], high: [24, 10, 40], tail: [28, 54, 66] }

/** One word in cursive: a line that doesn't stop, then its crosses and dots. */
function joined(word: string): Stroke[] {
  const before: Stroke[] = [], line: Knot[] = [], after: Stroke[] = []
  /** Where the pen is, or null when the next letter starts afresh. */
  let pen: { x: number; y: number; out: Out } | null = null, right = 0, from = 0
  const finish = () => { if (pen) { const [dx, dy, d] = END[pen.out]; line.push({ x: pen.x + dx, y: pen.out === 'high' ? pen.y + dy : dy, in: d, out: d, tight: 1 }) } if (line.length) before.push(draw('stroke', line.splice(0))); pen = null }
  const chars = [...word]
  chars.forEach((ch, i) => {
    if (MARKS[ch]) { finish(); const ink = MARKS[ch].map((s) => { const r = readStroke(s); return draw(r.kind, r.at, edge([...before, ...after]) + (ch === ',' ? 20 : 14)) }); (ch === '.' ? after : before).push(...ink); return }
    const cap = CAPITALS[ch]
    if (cap) {
      from = 0
      const parts = cap.strokes.map(readStroke), last = parts.findLastIndex((p) => p.kind === 'stroke')
      parts.forEach((p, n) => { if (n === last && cap.out) line.push(...p.at); else (p.kind === 'stroke' || !cap.out ? before : after).push(draw(p.kind, p.at)) })
      const end = parts[last].at.at(-1)!
      if (cap.out) pen = { x: end.x, y: end.y, out: cap.out }
      else right = Math.max(...xs([...before, ...after], 90))
      return
    }
    const l = LOWER[ch], ks = knots(l.body)
    if (!pen) {
      // The first letter of a word, or one after a capital that isn't joined.
      const start = i === 0 ? 0 : right + 8, d = l.in === 'hump' || l.in === 'oval' ? 30 : 12
      line.push({ x: start, y: 0, in: d, out: d, tight: 1 })
      pen = { x: start, y: 0, out: 'base' }
    } else if (l.in === 'eye' && pen.out === 'high') {
      // An e's eye opens low, so from a letter that's left high the line dips to it first.
      const [dip] = knots((LOWER[chars[i - 1]] ?? CAPITALS[chars[i - 1]]).dip!)
      line[line.length - 1] = { ...dip, x: dip.x + from }
      ks[0] = { ...ks[0], y: 81, in: 95, out: 95 }
      pen = { ...pen, x: dip.x + from }
    }
    from = pen.x + APART[pen.out][l.in] + (l.room ?? 0) - ks[0].x
    // A tall letter stands clear of the top of its capital.
    if (i === 1 && CAPITALS[chars[0]]) from += room([...before, ...after, ...(line.length > 1 ? [draw('stroke', line)] : [])], [draw('stroke', ks, from), ...(l.after ?? []).map((a) => { const r = readStroke(a); return draw(r.kind, r.at, from) })])
    for (const k of ks) line.push({ ...k, x: k.x + from })
    for (const a of l.after ?? []) { const r = readStroke(a); after.push(draw(r.kind, r.at, from)) }
    const end = ks.at(-1)!
    pen = { x: end.x + from, y: end.y, out: l.out }
  })
  finish()
  return [...before, ...after]
}

/** A letter alone, a pair, a word or a sentence. */
export function write(text: string, hand: Hand): Shape {
  const all: Stroke[] = []
  let x = 0
  for (const word of text.split(' ')) {
    if (hand === 'cursive') {
      const w = joined(word), at = xs(w)
      all.push(...w.map((s) => ({ ...s, of: s.of.map((c) => shift(c, x - Math.min(...at))) }))); x += Math.max(...at) - Math.min(...at) + SPACE - 34
    } else {
      for (const ch of word) {
        const w = (MARKS[ch] ?? PRINTED[ch].strokes).map((s) => { const r = readStroke(s); return draw(r.kind, r.at) }), at = xs(w)
        all.push(...w.map((s) => ({ ...s, of: s.of.map((c) => shift(c, x - Math.min(...at))) }))); x += Math.max(...at) - Math.min(...at) + GAP
      }
      x += SPACE - GAP
    }
  }
  return settle(all, LEAN[hand])
}
