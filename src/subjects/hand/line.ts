// Pairs, words and sentences. Nobody's letters are looked at one by one here:
// it's only whether the writing keeps to the line, keeps its size and keeps its
// lean, from where it turns at the bottom and the top. With too few turns to
// tell, or none that stand out, it says nothing.

import type { Pt } from '../../gen/hand/curve.ts'
import type { Hand } from '../../gen/hand/write.ts'
import { even, type Ink } from './judge.ts'

export type LineTry = 'climbs' | 'drops' | 'floats' | 'sinks' | 'small' | 'tall' | 'shrinks' | 'grows' | 'lean'
export type LineGood = 'line' | 'height' | 'lean'
export interface LineVerdict { good: LineGood | null; look: { what: LineTry; at: Pt } | null }

const median = (xs: readonly number[]) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 }
/** The usual distance from the middle, which one odd letter doesn't move. */
const spread = (xs: readonly number[]) => { const m = median(xs); return 1.48 * median(xs.map((x) => Math.abs(x - m))) }
/** The line through them that half are above and half below: the middle of every pair's slope. */
function slope(ps: readonly Pt[]): number {
  const all: number[] = []
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const dx = ps[j].x - ps[i].x; if (Math.abs(dx) > 40) all.push((ps[j].y - ps[i].y) / dx) }
  return all.length ? median(all) : 0
}

/** Where a line turns, at the top and at the bottom, once it has gone at least `by` the other way. Its ends count too. */
export function turns(ps: readonly Pt[], by = 30): { tops: Pt[]; feet: Pt[] } {
  const tops: Pt[] = [], feet: Pt[] = []
  let hi = ps[0], lo = ps[0], way = 0
  for (const p of ps) {
    if (p.y > hi.y) hi = p
    if (p.y < lo.y) lo = p
    if (way >= 0 && hi.y - p.y > by) { tops.push(hi); way = -1; lo = p } else if (way <= 0 && p.y - lo.y > by) { feet.push(lo); way = 1; hi = p }
  }
  if (way === 1) tops.push(hi)
  if (way === -1) feet.push(lo)
  return { tops, feet }
}

/** One row of writing, its line at 0 and its middle line at 100. `small` is whether the text has letters that stop at the middle line: "tt" has none to be too big. */
export function judgeLine(drawn: readonly Ink[], hand: Hand, small = true): LineVerdict | null {
  const lines = drawn.map((s) => even(s)).filter((s) => s.length > 6), all = lines.map((s) => turns(s))
  const feet = all.flatMap((t) => t.feet).filter((p) => p.y > -72 && p.y < 72), base = feet.length ? median(feet.map((p) => p.y)) : 0
  const tops = all.flatMap((t) => t.tops).filter((p) => p.y - base > 45 && p.y - base < 150)
  if (feet.length < 4) return null
  const left = Math.min(...feet.map((p) => p.x)), right = Math.max(...feet.map((p) => p.x)), wide = right - left
  const last = feet.reduce((a, b) => (b.x > a.x ? b : a)), up = wide > 250 ? slope(feet) * wide : 0
  const high = small && tops.length >= 4 ? median(tops.map((p) => p.y)) - base : null
  const grow = small && tops.length >= 6 && wide > 450 ? (slope(tops) - slope(feet)) * wide : 0

  // Straight ways down, and how each leans.
  const downs: { lean: number; at: Pt }[] = []
  for (const ps of lines) for (let i = 0; i < ps.length; i++) {
    let j = i
    while (j + 1 < ps.length && ps[j + 1].y < ps[j].y - 2.5) j++
    if (ps[i].y - ps[j].y > 55) { const a = ps[i + Math.round((j - i) * 0.25)], b = ps[i + Math.round((j - i) * 0.75)]; downs.push({ lean: (a.x - b.x) / (a.y - b.y), at: ps[Math.round((i + j) / 2)] }) }
    i = Math.max(i, j)
  }
  const usual = downs.length >= 5 ? median(downs.map((d) => d.lean)) : null, odd = usual === null ? 0 : spread(downs.map((d) => d.lean))

  let look: LineVerdict['look'] = null
  if (Math.abs(up) > 32 && Math.abs(last.y) > 14) look = { what: up > 0 ? 'climbs' : 'drops', at: last }
  else if (base > 22) look = { what: 'floats', at: feet[0] }
  else if (base < -22) look = { what: 'sinks', at: feet[0] }
  else if (high !== null && high < 68) look = { what: 'small', at: tops[0] }
  else if (high !== null && high > 138) look = { what: 'tall', at: tops[0] }
  else if (Math.abs(grow) > 38) look = { what: grow < 0 ? 'shrinks' : 'grows', at: tops.reduce((a, b) => (b.x > a.x ? b : a)) }
  // A mix of leans is any print's own, so only cursive hears of it.
  else if (hand === 'cursive' && usual !== null && odd > 0.26) look = { what: 'lean', at: downs.reduce((a, b) => (Math.abs(b.lean - usual) > Math.abs(a.lean - usual) ? b : a)).at }

  const good: LineGood | null = Math.abs(base) < 13 && Math.abs(up) < 24 && spread(feet.map((p) => p.y)) < 13 ? 'line'
    : high !== null && high > 80 && high < 122 && Math.abs(grow) < 25 ? 'height'
    : hand === 'cursive' && usual !== null && odd < 0.15 ? 'lean' : null
  return good || look ? { good, look } : null
}
