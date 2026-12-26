// What's shaded under a curve and between two graphs, and graphs of straight
// pieces said in few words: the picture and its words agree, and the words
// don't add anything up.

import { beforeAll, describe, expect, it } from 'vitest'
import { picture } from './draw.ts'
import { bringPlots } from './late.ts'
import { PLOTS } from './plots.ts'
import { say } from './say.ts'
import type { Grid } from './types.ts'

beforeAll(() => bringPlots(PLOTS))
const on = (more: Partial<Grid>): Grid => ({ kind: 'grid', x: [-1, 7], y: [-1, 10], ...more })
/** The shaded shapes, by their marks. */
const shades = (d: Grid) => JSON.stringify(picture(d).marks).match(/"fill":"shade"/g)?.length ?? 0

describe('shading under a curve', () => {
  const curve = { f: 'poly' as const, top: [1, 0, 4], over: 4 }
  it('draws one bar for each height, and says how wide and tall they are', () => {
    const d = on({ plots: [curve], bars: { from: 0, wide: 2, tall: [1, 2, 5] } })
    expect(shades(d)).toBe(3)
    expect(picture(d).crowded).toEqual([])
    expect(say(d)).toContain('3 shaded bars stand on the horizontal axis, side by side from the origin. Each is 2 wide. How tall they are, in squares: 1, 2, 5.')
    expect(say(d)).not.toMatch(/area|\b8\b|\b16\b/)
  })
  it('shades between a curve and the axis, a line or another curve', () => {
    expect(say(on({ plots: [curve], fill: [1, 4] }))).toContain('The part between the graph and the horizontal axis is shaded, from 1 square right of the origin to 4 squares right of the origin.')
    const line = on({ plots: [curve], lines: [{ a: [0, 1], b: [4, 5] }], fill: [0, 4] })
    expect(say(line)).toContain('The part between the two graphs is shaded, from the origin to 4 squares right of the origin.')
    const two = on({ plots: [curve, { f: 'poly', top: [1, 1] }], fill: [0, 4] })
    expect(say(two)).toContain('Line 2')
    for (const d of [line, two]) { expect(shades(d)).toBe(1); expect(picture(d).crowded).toEqual([]) }
    // The straight side is the same whichever way the line is given.
    const path = (d: Grid) => JSON.stringify(picture(d).marks.find((m) => JSON.stringify(m).includes('"fill":"shade"')))
    expect(path(line)).toBe(path(two))
  })
})

describe('straight pieces in few words', () => {
  it('say each place once, with its circle', () => {
    const d: Grid = { kind: 'grid', x: [-5, 5], y: [-5, 5], brief: true, runs: [{ at: [[-3, 1], [0, 2]], ends: ['on', 'open'] }, { at: [[0, -1], [2, 3], [4, 3]], ends: ['dot', 'dot'] }] }
    expect(say(d)).toContain('Piece 1 comes in past the edge through 3 left and 1 up; ends at an open circle at 0 across and 2 up.')
    expect(say(d)).toContain('Piece 2 starts at a filled circle at 0 across and 1 down; turns at 2 right and 3 up; ends at a filled circle at 4 right and 3 up.')
    expect(say(d).length).toBeLessThan(say({ ...d, brief: undefined }).length)
  })
})
