// A small network: named places with lines between some of them, and maybe a
// number on each line. Where a place sits means nothing, so the picture keeps
// its lines from crossing and from passing close to a place they don't join.
// This file loads with the problems about discrete math (late.ts).

import { whole } from './say.ts'
import type { NetKit } from './late.ts'
import { between, fit, FONT, heading, SMALL, toward, type Sketch, type XY } from './sketch.ts'
import type { Net } from './types.ts'

const R = 13
const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

function draw(s: Sketch, d: Net): void {
  const names = Object.keys(d.at), { at } = fit(names.map((n) => d.at[n]), s.w - 2 * R - 8, s.h - 2 * R - 8), spot = (n: string): XY => at(...d.at[n])
  for (const [on, text, bold] of d.lines) {
    const [a, b] = [spot(on[0]), spot(on[1])], turn = heading(a, b), from: XY = [a[0] + toward(turn, R)[0], a[1] + toward(turn, R)[1]], to: XY = [b[0] - toward(turn, R)[0], b[1] - toward(turn, R)[1]]
    s.line(from, to, bold ? 'span' : 'main')
    if (text) s.label(text, [0.5, 0.42, 0.58, 0.34, 0.66].map((t) => between(from, to, t)), [turn + 90, turn - 90], { gap: 4, reach: 6, size: SMALL, owner: { line: [from, to] } })
  }
  for (const n of names) {
    const c = spot(n)
    s.arc(c, R, 0, 360, { fill: 'paper' })
    s.label(n, [c[0], c[1] - (FONT * 0.86) / 2], -90, { gap: 0, fixed: true })
  }
}

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
/** Lines are listed by their ends in alphabetical order, so nothing about the drawing is left out that matters. */
function words(d: Net): string {
  const names = Object.keys(d.at).sort(), each = [...d.lines].map(([on, text, bold]) => [[...on].sort().join(' to '), text, bold] as const).sort((a, b) => (a[0] < b[0] ? -1 : 1))
  return `A network of ${COUNT[names.length] ?? whole(names.length)} places: ${list(names)}. Its lines${each.some(([, t]) => t) ? ', each with its number' : ''}: ${each.map(([on, t, bold]) => `${on}${t ? `, ${t}` : ''}${bold ? ', drawn thick' : ''}`).join('; ')}.`
}

export const NET_PICTURES: NetKit = { draw, words }
