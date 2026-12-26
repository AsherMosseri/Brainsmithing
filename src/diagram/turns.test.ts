// The pictures of trigonometry: every label clear, what a curve is worth where
// the words say it goes, and words that count places without giving the answer.

import { beforeAll, describe, expect, it } from 'vitest'
import { picture } from './draw.ts'
import { bringTurns } from './late.ts'
import { say } from './say.ts'
import { breaks, farOut, TURNS, waveAt } from './turns.ts'
import type { Diagram, Grid, Wave } from './types.ts'

beforeAll(() => bringTurns(TURNS))
const on = (w: Wave, more: Partial<Grid> = {}): Grid => ({ kind: 'grid', x: [-1, 8], y: [-4, 4], pi: 4, waves: [w], ...more })
const clear = (d: Diagram) => expect(picture(d).crowded, say(d)).toEqual([])

describe('waves', () => {
  it('turn where they should, on a grid counted in π', () => {
    const w: Wave = { f: 'sin', a: 2, turn: 8, h: 0, k: 1 }
    expect([0, 2, 4, 6, 8].map((x) => Math.round(waveAt(w, x) * 1e6) / 1e6)).toEqual([1, 3, 1, -1, 1])
    const words = say(on(w))
    expect(words).toContain('Each square is π/4 across and 1 up. It runs from −π/4 to 2π across')
    expect(words).toContain('Highest: 2 squares right of the origin and 3 squares up.')
    expect(words).toContain('Lowest: 6 squares right of the origin and 1 square down.')
    clear(on(w))
    expect(picture(on(w)).marks.flatMap((m) => (m.t === 'text' ? [m.text] : []))).toContain('3π/2')
  })
  it('of a tangent and the reciprocals come in pieces, with dashed lines between', () => {
    expect(breaks({ x: [-1, 8] }, { f: 'tan', a: 1, turn: 8, h: 0, k: 0 })).toEqual([2, 6])
    expect(breaks({ x: [-1, 8] }, { f: 'csc', a: 1, turn: 8, h: 0, k: 0 })).toEqual([0, 4, 8])
    expect(breaks({ x: [-1, 8] }, { f: 'sin', a: 1, turn: 8, h: 0, k: 0 })).toEqual([])
    for (const f of ['tan', 'cot', 'sec', 'csc'] as const) { const d = on({ f, a: 1, turn: 8, h: 0, k: 0 }); clear(d); expect(say(d)).toContain('dashed line between') }
    // Nothing drawn crosses a break.
    const p = picture(on({ f: 'tan', a: 1, turn: 8, h: 0, k: 0 })), walls = p.marks.flatMap((m) => (m.t === 'path' && m.ink === 'markdash' ? [m.pts[0][0]] : []))
    for (const m of p.marks) if (m.t === 'path' && m.ink === 'mark' && m.pts.length > 4) for (const x of walls) expect(m.pts[0][0] < x - 0.01 && m.pts.at(-1)![0] > x + 0.01).toBe(false)
  })
})

describe('an angle in a circle', () => {
  it('has room for its labels all the way around', () => {
    for (const deg of [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, -45, -120, -240, 405, 480, 690]) clear({ kind: 'turn', deg, text: `${deg < 0 ? '−' : ''}${Math.abs(deg)}°`, point: 'P' })
  })
  it('says which part it ends in, and not its size', () => {
    expect(say({ kind: 'turn', deg: 210, text: 'x' })).toBe('A circle with radius 1, its center at the origin. An angle starts from the right side of the x-axis and turns counterclockwise. It is marked x. It ends in the lower left part.')
    expect(say({ kind: 'turn', deg: -90 })).toContain('turns clockwise. It ends at the bottom of the circle.')
    expect(say({ kind: 'turn', deg: 405 })).toContain('once all the way around and then on. It ends in the upper right part.')
  })
})

describe('a polar grid', () => {
  it('counts rings and spokes', () => {
    const d: Diagram = { kind: 'polar', rings: 5, points: [[3, 4, 'A']] }
    clear(d)
    expect(say(d)).toContain('Point A is 3 rings out on spoke 4.')
    expect(farOut({ a: 0, b: 4, f: 'sin', n: 3 }, 30)).toBeCloseTo(4)
    // A distance below 0 is on the spoke straight across.
    expect(say({ kind: 'polar', rings: 4, curve: { a: 0, b: 4, f: 'sin', n: 1 } })).not.toContain('spoke 18.')
  })
})

describe('arrows, ovals and hyperbolas', () => {
  it('are drawn clear of their names, and put into words by where they go', () => {
    const arrows: Grid = { kind: 'grid', x: [-5, 5], y: [-4, 4], arrows: [[[-3, -2], [2, 1], 'u'], [[0, 0], [-4, 3], 'v']] }
    clear(arrows)
    expect(say(arrows)).toContain('Arrow u starts 3 squares left of the origin and 2 squares down, and its tip is 2 squares right of the origin and 1 square up.')
    const oval: Grid = { kind: 'grid', x: [-6, 6], y: [-5, 5], conics: [{ h: 1, k: 0, a: 4, b: 3 }] }, pieces: Grid = { ...oval, conics: [{ h: 0, k: 0, a: 3, b: 2, open: 'across' }] }
    for (const d of [oval, pieces]) { clear(d); expect(say(d).length).toBeLessThanOrEqual(540) }
    expect(say(oval)).not.toMatch(/center|middle/)
    expect(say(pieces)).toContain('They turn 3 squares left of the origin, level with it and 3 squares right of the origin, level with it.')
  })
})
