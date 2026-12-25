// The pictures of chance and data, measured: places, angles and sizes come from
// the data, and the words give everything but the answer.

import { describe, expect, it } from 'vitest'
import { GENERATORS, makeMath } from '../gen/math/index.ts'
import '../gen/math/stories/load-now.ts'
import { answerText } from '../subjects/items.ts'
import { picture } from './draw.ts'
import { say } from './say.ts'
import { heading, textWidth, type Mark, type XY } from './sketch.ts'
import type { Diagram } from './types.ts'

const of = <T extends Mark['t']>(d: Diagram, t: T) => picture(d).marks.filter((m): m is Extract<Mark, { t: T }> => m.t === t)
const long = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('pictures of chance are true to scale', () => {
  it('puts the dots of a scatter plot, and a line through them, where the numbers say', () => {
    const dots: [number, number][] = [[1, 2], [4, 5], [10, 9]], d: Diagram = { kind: 'scatter', across: 'Weeks', up: 'Inches', size: [10, 10], worth: [1, 2], dots, line: [[0, 1], [10, 9]] }
    const at = of(d, 'dot').map((m) => m.at), [kx, ky] = [(at[2][0] - at[0][0]) / 9, (at[0][1] - at[2][1]) / 7]
    expect((at[1][0] - at[0][0]) / kx).toBeCloseTo(3, 6)
    expect((at[0][1] - at[1][1]) / ky).toBeCloseTo(3, 6)
    const line = of(d, 'path').find((m) => m.ink === 'mark')!, last = line.pts.at(-1)!
    expect(long(last, at[2]), 'the line ends at its point').toBeLessThan(0.01)
    expect(long(line.pts[0], [at[0][0] - kx, at[0][1] + ky])).toBeLessThan(0.01)
  })
  it('gives each part of a spinner its own angle, clockwise from the top', () => {
    const parts: [number, string][] = [[80, '80°'], [160, '160°'], [120, '120°']], spokes = of({ kind: 'spinner', parts, shade: [1] }, 'path').filter((m) => m.pts.length === 2).map((m) => heading(m.pts[0], m.pts[1]))
    const turn = (x: number) => ((90 - x) % 360 + 360) % 360
    expect(spokes.map(turn).map((x) => Math.round(x)).sort((a, b) => a - b)).toEqual([0, 80, 240])
    const shaded = of({ kind: 'spinner', parts, shade: [1] }, 'arc').find((m) => m.fill === 'shade')!
    expect(Math.abs(shaded.from - shaded.to)).toBeCloseTo(160, 6)
  })
  it('draws one shape inside another in proportion', () => {
    const [outer, inner] = of({ kind: 'target', outer: ['rectangle', 16, 9], inner: ['rectangle', 8, 5], shade: 'outside', unit: 'cm' }, 'path')
    const wide = (p: { pts: XY[] }) => long(p.pts[0], p.pts[1]), high = (p: { pts: XY[] }) => long(p.pts[1], p.pts[2])
    expect(wide(outer) / wide(inner)).toBeCloseTo(2, 6)
    expect(high(outer) / high(inner)).toBeCloseTo(9 / 5, 6)
    expect(wide(outer) / high(outer)).toBeCloseTo(16 / 9, 6)
  })
  it('draws a bell curve highest over the mean, the same on both sides, and shades to the marks', () => {
    const marks = ['70', '80', '90', '100', '110', '120', '130'], d: Diagram = { kind: 'bell', marks, shade: [-1, 2] }
    const curve = of(d, 'path').find((m) => m.ink === 'mark')!.pts, top = curve.reduce((a, b) => (b[1] < a[1] ? b : a)), mid = (curve[0][0] + curve.at(-1)![0]) / 2
    expect(top[0]).toBeCloseTo(mid, 6)
    curve.forEach((p, i) => expect(p[1]).toBeCloseTo(curve[curve.length - 1 - i][1], 6))
    const shade = of(d, 'path').find((m) => m.fill === 'shade')!.pts, text = (t: string) => of(d, 'text').find((m) => m.text === t)!.at[0]
    expect(shade[0][0]).toBeCloseTo(text('90'), 0)
    expect(shade.at(-1)![0]).toBeCloseTo(text('120'), 0)
  })
})

describe('nothing in them is hard to make out', () => {
  it('rests a spinner’s pointer on the line at its top, in no part', () => {
    for (const parts of [[[60, '60°'], [180, '180°'], [120, '120°']], Array.from({ length: 10 }, () => [36, 'A'])] as [number, string][][]) {
      const d: Diagram = { kind: 'spinner', parts }, hub = of(d, 'dot')[0].at, pointer = of(d, 'path').find((m) => m.ink === 'mark')!.pts, tip = pointer.reduce((a, b) => (b[1] < a[1] ? b : a))
      expect(tip[0]).toBeCloseTo(hub[0], 6)
      expect(of(d, 'path').some((m) => m.pts.length === 2 && Math.abs(heading(m.pts[0], m.pts[1]) - 90) < 0.01)).toBe(true)
      expect(picture(d).crowded).toEqual([])
    }
  })
  it('keeps the small circle’s radius off its middle: over the line, or at its end', () => {
    for (const [big, small] of [[4, 2], [15, 5], [12, 4], [10, 7], [14, 10]] as const) {
      const d: Diagram = { kind: 'target', outer: ['circle', big], inner: ['circle', small], shade: 'inside', unit: 'cm' }, line = of(d, 'path').find((m) => m.ink === 'mark')!.pts, label = of(d, 'text').find((m) => m.text === `${small} cm`)!, half = textWidth(label.text, label.size) / 2
      expect(label.at[0] - half, `${small} in ${big}`).toBeGreaterThan(line[0][0] + 4)
      expect(picture(d).crowded, `${small} in ${big}`).toEqual([])
    }
  })
  it('draws every guide line of a bell curve in the ink of the text', () => {
    const lines = of({ kind: 'bell', marks: ['1', '2', '3', '4', '5', '6', '7'], shade: [-1, 1] }, 'path').filter((m) => m.pts.length === 2)
    expect(lines.length).toBeGreaterThan(13)
    expect(lines.filter((m) => m.ink === 'soft')).toEqual([])
  })
})

describe('their words', () => {
  it('give the data and never the answer', () => {
    expect(say({ kind: 'venn', names: ['Tent', 'Kayak'], parts: ['4', '8', '18', '3'] })).toBe('Two overlapping circles in a box, Tent and Kayak. Only in Tent: 4. In both: 8. Only in Kayak: 18. Outside both: 3.')
    expect(say({ kind: 'tree', of: [['Red', '1/3', [['Red', '1/2'], ['Blue', '1/2']]], ['Blue', '?', [['Red', '1/4'], ['Blue', '3/4']]]] })).toBe('A tree diagram, with a probability on each branch. First: Red 1/3 and Blue marked ?. After Red: Red 1/2 and Blue 1/2. After Blue: Red 1/4 and Blue 3/4.')
    let seen = 0
    for (const g of GENERATORS.filter((x) => /s2[23]/.test(x.id))) for (const tier of [1, 2, 3] as const) for (let seed = 0; seed < 100; seed++) {
      const p = makeMath(g, seed, tier)
      if (!p.diagram || p.answer.kind !== 'choice') continue
      seen++
      if (/[a-z]{3}/i.test(answerText(p))) expect(say(p.diagram).toLowerCase(), p.prompt).not.toContain(answerText(p).toLowerCase())
      expect(say(p.diagram)).not.toMatch(/\b(skew\w*|symmetric|association|correlation|outlier|positive|negative)\b/i)
    }
    expect(seen).toBeGreaterThan(250)
  })
})
