import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { frac } from '../gen/frac.ts'
import { GENERATORS, makeMath, PICTURED } from '../gen/math/index.ts'
import '../gen/math/stories/load-now.ts'
import { answerText } from '../subjects/items.ts'
import { DiagramView, MarkView } from './Diagram.tsx'
import { picture, smallWidth, TALL, TALLEST } from './draw.ts'
import { moved, nearest, parseSpot, spotAt, spotText, spotWords } from './mark.ts'
import { say } from './say.ts'
import { crosses, heading, overlap, textBox, WIDTH, type Mark, type XY } from './sketch.ts'
import type { Diagram, Grid, NumberLine } from './types.ts'

const LINE: NumberLine = { kind: 'line', from: 0, to: 8, tick: [1, 4], show: [0, 4, 8] }
const GRID: Grid = { kind: 'grid', x: [-5, 5], y: [-5, 5] }
const paths = (d: Diagram) => picture(d).marks.filter((m): m is Extract<Mark, { t: 'path' }> => m.t === 'path')
const long = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** The size of the corner at b, in degrees. */
const corner = (a: XY, b: XY, c: XY) => { const d = Math.abs(heading(b, a) - heading(b, c)) % 360; return Math.min(d, 360 - d) }

describe('diagrams are true to scale', () => {
  it('draws a triangle with the angles it’s given', () => {
    for (const angles of [[50, 60, 70], [30, 110, 40], [90, 35, 55]] as [number, number, number][]) {
      const [a, b, c] = paths({ kind: 'triangle', angles, texts: ['50°', null, '?'] })[0].pts
      expect(corner(b, a, c)).toBeCloseTo(angles[0], 3)
      expect(corner(a, b, c)).toBeCloseTo(angles[1], 3)
      expect(corner(a, c, b)).toBeCloseTo(angles[2], 3)
    }
  })
  it('draws lengths in proportion', () => {
    const [a, b, c, d] = paths({ kind: 'flat', shape: 'parallelogram', base: 12, height: 8, lean: 6, texts: { base: '12 cm', height: '8 cm', side: '10 cm' } })[0].pts
    expect(long(b, c) / long(a, b)).toBeCloseTo(10 / 12, 6)
    expect(long(c, d)).toBeCloseTo(long(a, b), 6)
    expect((a[1] - d[1]) / long(a, b)).toBeCloseTo(8 / 12, 6)
  })
  it('draws rays, parallel lines and a slice at their real angles', () => {
    const rays = paths({ kind: 'angles', make: 'open', start: 30, sizes: [75], texts: ['75°'] })
    expect(corner(rays[0].pts[1], rays[0].pts[0], rays[1].pts[1])).toBeCloseTo(75, 6)
    const [top, , low, , across] = paths({ kind: 'parallels', slant: 62, marks: [{ line: 'top', corner: 'above right', text: '62°' }, { line: 'bottom', corner: 'above right', text: '?' }] })
    expect(heading(top.pts[0], top.pts[1])).toBeCloseTo(heading(low.pts[0], low.pts[1]), 6)
    expect(heading(across.pts[0], across.pts[1])).toBeCloseTo(62, 6)
  })
  it('puts a point at a square root where it really is', () => {
    const p = picture({ kind: 'line', from: 50, to: 60, tick: [1, 10], show: [50, 60], root: 30 }), dot = p.marks.find((m) => m.t === 'dot')!
    expect((dot.at[0] - p.place!.origin[0]) / p.place!.step[0]).toBeCloseTo(Math.sqrt(30) * 10, 6)
  })
})

describe('labels', () => {
  /** The same check as the generators' tests make, done again from the finished picture instead of the drawing's own word for it. */
  it('stay inside the picture, off the lines and apart, in every kind of picture', { timeout: 180_000 }, () => {
    const kinds = new Set<string>()
    const clear = (d: Diagram, p: ReturnType<typeof picture>, at: string) => {
      kinds.add(d.kind)
      const texts = p.marks.filter((m) => m.t === 'text'), boxes = texts.map(textBox)
      boxes.forEach((b, i) => {
        expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= p.w && b.y1 <= p.h, `${at}: "${texts[i].text}" is outside`).toBe(true)
        for (let j = 0; j < i; j++) expect(overlap(b, boxes[j]), `${at}: "${texts[i].text}" and "${texts[j].text}" touch`).toBe(false)
        for (const m of p.marks) if (m.t === 'path' && m.ink && m.ink !== 'soft') for (let k = 1; k < m.pts.length; k++) expect(crosses(m.pts[k - 1], m.pts[k], b), `${at}: a line runs through "${texts[i].text}"`).toBe(false)
      })
    }
    const pictured = new Set<string>()
    for (const g of GENERATORS) for (const tier of [1, 2, 3] as const) for (let seed = 5000; seed < 5120; seed++) {
      const { diagram: d, answer } = makeMath(g, seed, tier), small = answer.kind === 'choice' ? answer.options.flatMap((o) => (o.graph ? [o.graph] : [])) : [], at = `${g.id} T${tier} ${seed}`
      if (d || small.length) pictured.add(g.id)
      else if (!PICTURED.has(g.id)) break
      if (d) clear(d, picture(d, answer.kind === 'spot' ? TALLEST : TALL), at)
      for (const x of small) clear(x, picture(x, TALL, smallWidth(x)), at)
    }
    expect([...pictured].filter((id) => !PICTURED.has(id))).toEqual([])
    expect([...kinds].sort()).toEqual(['angles', 'bell', 'chart', 'circle', 'combined', 'counts', 'cut', 'figure', 'flat', 'grid', 'line', 'net', 'parallels', 'pascal', 'polar', 'protractor', 'scatter', 'solid', 'spin', 'spinner', 'synthetic', 'table', 'tape', 'target', 'tree', 'triangle', 'turn', 'unfold', 'venn'])
  })
  it('are at least 14 pixels tall on a 320px phone, where the picture is drawn at its own size', () => {
    expect(WIDTH).toBe(320 - 2 * 16)
    const html = renderToStaticMarkup(createElement(DiagramView, { diagram: GRID }))
    expect(html).toContain(`viewBox="0 0 ${WIDTH} `)
    const sizes = [...html.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]))
    expect(sizes.length).toBeGreaterThan(8)
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(14)
  })
})

describe('a picture’s words', () => {
  it('say where a point is without saying its number', () => {
    expect(say({ ...LINE, points: [{ at: 7 }] })).toBe('A number line. The numbers on it are 0, 1 and 2, with 4 equal spaces from each to the next. The point is 3 spaces to the right of 1.')
    expect(say({ ...GRID, points: [{ x: -3, y: 2, name: 'P' }] })).toContain('Point P is 3 squares left of the origin and 2 squares up.')
    expect(say({ kind: 'line', from: -8, to: 8, tick: [5, 1], show: [-4, 0, 4], points: [{ at: -7, name: 'A' }] })).toContain('Point A is 3 spaces to the left of −20.')
  })
  it('give away the answer of no reading question', () => {
    for (const id of ['ma.s2.01', 'ma.s4.01', 'ma.s4.06', 'ma.s4.09', 'ma.s17.02', 'ma.s22.01', 'ma.s22.03']) {
      const g = GENERATORS.find((x) => x.id === id)!
      let told = 0, all = 0
      for (let seed = 0; seed < 300; seed++) {
        const p = makeMath(g, seed, 2)
        all++
        // By chance some other number in the words is the same; it's never the one said about the thing asked.
        if (new RegExp(`(?:is|at|:) ${answerText(p).replace('-', '−')}(?![\\d/.])(?! (?:space|square|tick|equal))`).test(say(p.diagram!).replace(/Each square is [^.]*\./, ''))) told++
      }
      expect(told / all, id).toBeLessThan(0.05)
    }
  })
  it('name the axes when they aren’t x and y', () => {
    const d: Diagram = { kind: 'grid', x: [-5, 5], y: [-5, 5], frame: true, axes: ['Re', 'Im'], points: [{ x: 3, y: -2 }, { x: 0, y: 4 }] }
    expect(say(d)).toContain('The axis across is named Re and the axis up is named Im.')
    expect(say(d).match(/A point is/g)).toHaveLength(2)
    expect(picture(d).marks.flatMap((m) => (m.t === 'text' && /[A-Za-z]/.test(m.text) ? [m.text] : [])).sort()).toEqual(['Im', 'Re'])
    expect(picture(d).crowded).toEqual([])
  })
  it('go with the drawing as its label', () => {
    const html = renderToStaticMarkup(createElement(DiagramView, { diagram: LINE, id: 'picture' }))
    expect(html).toMatch(/^<svg id="picture"[^>]*role="img"/)
    expect(html).toContain(`aria-label="${say(LINE)}"`)
    expect(html).toContain('vector-effect="non-scaling-stroke"')
    expect(html).not.toMatch(/NaN|undefined|Infinity/)
  })
})

describe('marking an answer', () => {
  it('goes to the nearest tick or crossing, and never past the edge', () => {
    for (const [d, spots] of [[LINE, [0, 3, 8].map((x) => ({ x, y: 0 }))], [GRID, [{ x: 0, y: 0 }, { x: -5, y: 4 }, { x: 3, y: -2 }]]] as const) {
      const { origin, step } = picture(d, TALLEST).place!
      for (const s of spots) {
        const at: XY = [origin[0] + s.x * step[0], origin[1] + s.y * step[1]]
        expect(nearest(picture(d, TALLEST).place!, at)).toEqual(s)
        expect(nearest(picture(d, TALLEST).place!, [at[0] + step[0] * 0.4, at[1] - 3])).toEqual(s.x === 8 ? { x: 8, y: 0 } : s)
      }
      expect(nearest(picture(d, TALLEST).place!, [9999, -9999])).toEqual(d === LINE ? { x: 8, y: 0 } : { x: 5, y: 5 })
    }
  })
  it('moves one place at a time from 0 or the origin', () => {
    expect(moved(LINE, null, 1, 0)).toEqual({ x: 1, y: 0 })
    expect(moved(LINE, null, -1, 0)).toEqual({ x: 0, y: 0 })
    expect(moved({ ...LINE, from: 8, to: 16, show: [8, 12, 16] }, null, 1, 0)).toEqual({ x: 9, y: 0 })
    expect(moved(GRID, null, 0, -1)).toEqual({ x: 0, y: -1 })
    expect(moved(GRID, { x: 5, y: 5 }, 1, 0)).toEqual({ x: 5, y: 5 })
  })
  it('is kept as plain text that leads back to the same place', () => {
    expect(spotText(LINE, { x: 7, y: 0 })).toBe('7/4')
    expect(spotText(LINE, { x: 4, y: 0 })).toBe('1')
    expect(spotText(GRID, { x: 3, y: -2 })).toBe('(3, -2)')
    for (const [d, s] of [[LINE, { x: 7, y: 0 }], [LINE, { x: 0, y: 0 }], [GRID, { x: 3, y: -2 }], [{ ...GRID, worth: [2, 10] }, { x: -4, y: 1 }]] as [NumberLine | Grid, { x: number; y: number }][]) expect(spotAt(d, spotText(d, s))).toEqual(s)
    expect(spotAt(LINE, '1/3')).toBeNull()
    expect(spotAt(LINE, '9')).toBeNull()
    expect(spotAt(LINE, '(1, 1)')).toBeNull()
    expect(spotAt(GRID, '3')).toBeNull()
    expect(parseSpot('(3, −2)')).toEqual({ value: frac(3), up: frac(-2) })
    expect(parseSpot('(3, )')).toBeNull()
    expect(parseSpot('')).toBeNull()
  })
  it('is read out by its place, never as the number', () => {
    expect(spotWords(LINE, { x: 7, y: 0 })).toBe('3 spaces right of 1.')
    expect(spotWords(LINE, { x: 5, y: 0 })).toBe('1 space right of 1.')
    expect(spotWords(LINE, { x: 4, y: 0 })).toBe('On 1.')
    expect(spotWords(GRID, { x: 3, y: -2 })).toBe('3 right, 2 down from the origin.')
    expect(spotWords(GRID, { x: 0, y: 2 })).toBe('2 up from the origin.')
    expect(spotWords(GRID, { x: 0, y: 0 })).toBe('At the origin.')
  })
  it('shows the learner’s mark, then where it belongs', () => {
    const show = (mark: { x: number; y: number } | null, right?: { x: number; y: number }) => renderToStaticMarkup(createElement(MarkView, { diagram: GRID, mark, ...(right ? { right } : { onMark: () => undefined }) }))
    expect(show(null)).toContain('class="markable"')
    expect(show(null)).not.toContain('dg-yours')
    expect(show({ x: 1, y: 1 })).toContain('dg-yours')
    expect(show({ x: 1, y: 1 }, { x: 2, y: 2 })).toContain('dg-right')
    expect(show({ x: 1, y: 1 }, { x: 2, y: 2 })).not.toContain('markable')
  })
})
