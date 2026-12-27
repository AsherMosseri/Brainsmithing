// Geometry's figures: drawn to scale, with every mark true of the drawing, and
// the answer the same when it's measured off the picture.

import { describe, expect, it } from 'vitest'
import { CHECKERS } from '../gen/math/check/index.ts'
import { real } from '../gen/math/check/figure.ts'
import { valueOf } from '../gen/math/build.ts'
import { GENERATORS, makeMath } from '../gen/math/index.ts'
import '../gen/math/stories/load-now.ts'
import type { Problem, Tier } from '../gen/math/types.ts'
import { picture, smallWidth, TALL } from './draw.ts'
import { figures } from './late.ts'
import { say, wordsOf } from './say.ts'
import { heading, Sketch, textBox, type Mark, type XY } from './sketch.ts'
import type { At, Diagram, Figure, Grid } from './types.ts'

const far = ([a, b]: At, [c, d]: At) => Math.hypot(a - c, b - d)
const way = ([a, b]: At, [c, d]: At) => (Math.atan2(d - b, c - a) * 180) / Math.PI
const between = (d: Figure, on: string) => { const [p, v, q] = [...on].map((n) => d.at[n]), x = Math.abs(way(v, p) - way(v, q)) % 360; return Math.min(x, 360 - x) }
const long = (d: Figure, on: string) => far(d.at[on[0]], d.at[on[1]])
const same = (xs: readonly number[], by: number) => Math.max(...xs) - Math.min(...xs) <= by
/** What a label comes to: "12", "6√2", or with an x in it, once x is known. */
const worth = (label: string, x: number | null): number | null => { const s = label.replace(/°$/, '').replace(/^\((.+)\)$/, '$1'); if (/[?]/.test(s) || (/x/.test(s) && x === null)) return null; return s === 'x' ? x : real(s.replace(/x/g, `(${x})`)) }

const FIGURED: [Problem, Figure][] = GENERATORS.filter((g) => /^ma\.s(18|20)\./.test(g.id)).flatMap((g) => ([1, 2, 3] as Tier[]).flatMap((t) => Array.from({ length: 70 }, (_, s) => makeMath(g, 7000 + s, t)))).flatMap((p): [Problem, Figure][] => (p.diagram?.kind === 'figure' ? [[p, p.diagram]] : []))

describe('a geometry figure', () => {
  it('is there to look at, in every skill about triangles and circles that has one', () => { expect(FIGURED.length).toBeGreaterThan(2000); expect(new Set(FIGURED.map(([p]) => p.tech)).size).toBeGreaterThan(13) })

  it('is drawn to scale: every length, angle and arc is what its label says, and so is the answer', () => {
    let measured = 0
    for (const [p, d] of FIGURED) {
      const at = `${p.tech} "${p.prompt}" ${say(d)}`, v = valueOf(p), ans = v ? Number(v.p) / Number(v.q) : p.answer.kind === 'math' && !/[a-z,(]/.test(p.answer.text) ? real(p.answer.text) : null, x = /What is x\?|Find x|marked x/.test(p.prompt) ? ans : null
      // A length asked for and marked with a "?" is the answer; a square's, or a number of degrees to round, isn't measured this way.
      const asked = /square root|scale factor|area/.test(p.prompt) ? null : ans
      const sides = d.sides.filter(([, t, m]) => t && !m?.includes('n')).map(([on, t]) => [on, t === '?' ? (/^How long|How long is/.test(p.prompt) ? asked : null) : worth(t!, x)] as const).filter(([, w]) => w !== null)
      const scales = sides.map(([on, w]) => long(d, on) / w!)
      if (scales.length > 1) expect(Math.max(...scales) / Math.min(...scales), at).toBeLessThan(1.02)
      for (const [on, t, m] of d.angles ?? []) {
        if (m?.includes('#')) { expect(Math.abs(between(d, on) - 90), at).toBeLessThan(0.6); continue }
        if (!t || m?.includes('n')) continue
        const w = t === '?' ? asked : worth(t, x)
        if (w !== null) { expect(Math.abs(between(d, on) - w), at).toBeLessThan(1.2); if (t === '?') measured++ }
      }
      for (const [a, b, t] of d.arcs ?? []) { const o = d.at[d.circle![0]], size = (((way(o, d.at[b]) - way(o, d.at[a])) % 360) + 360) % 360, w = t === '?' ? asked : worth(t, x); if (w !== null) expect(Math.abs(size - w), at).toBeLessThan(0.5) }
      if (d.sides.some(([, t]) => t === '?') && sides.length > 1) measured++
    }
    expect(measured).toBeGreaterThan(700)
  })

  it('has marks that are true: equal sides and angles, parallel lines, and places on their circle', () => {
    for (const [p, d] of FIGURED) {
      const at = `${p.tech} "${p.prompt}" ${say(d)}`, size = Math.max(...d.sides.map(([on]) => long(d, on))), marked = (c: string, xs: readonly (readonly [string, string?, string?])[]) => { const by = new Map<number, string[]>(); for (const [on, , m] of xs) { const k = [...(m ?? '')].filter((q) => q === c).length; if (k) by.set(k, [...(by.get(k) ?? []), on]) } return [...by.values()] }
      for (const g of marked('|', d.sides)) { expect(g.length, at).toBeGreaterThan(1); expect(same(g.map((on) => long(d, on)), size * 0.02), at).toBe(true) }
      for (const g of marked('(', d.angles ?? [])) { expect(g.length, at).toBeGreaterThan(1); expect(same(g.map((on) => between(d, on)), 1), at).toBe(true) }
      for (const g of marked('>', d.sides)) { expect(g.length, at).toBeGreaterThan(1); expect(same(g.map((on) => (((way(d.at[on[0]], d.at[on[1]]) % 180) + 180) % 180)).map((w) => (w > 179 ? w - 180 : w)), 0.8), at).toBe(true) }
      if (!d.circle) continue
      const [o, r] = d.circle
      for (const n of new Set((d.arcs ?? []).flatMap(([a, b]) => [a, b]))) expect(Math.abs(far(d.at[o], d.at[n]) - r) / r, at).toBeLessThan(0.01)
      for (const m of d.of.matchAll(/touching it at ([A-Z])(?: and ([A-Z]))?/g)) for (const n of m.slice(1).filter(Boolean)) { expect(Math.abs(far(d.at[o], d.at[n]) - r) / r, at).toBeLessThan(0.01); expect(Math.abs(Math.abs((way(d.at[o], d.at[n]) - way(d.at.P, d.at[n])) % 180) - 90), at).toBeLessThan(0.6) }
    }
  })

  it('keeps the label of an angle or a chord inside its circle, and no two lines from a place so close that they look like one', () => {
    for (const [p, d] of FIGURED) {
      if (!d.circle) continue
      const pic = picture(d, TALL), ring = pic.marks.find((m): m is Extract<Mark, { t: 'arc' }> => m.t === 'arc' && m.ink !== 'thin')!, at = `${p.tech} "${p.prompt}" ${say(d)}`, o = d.at[d.circle[0]]
      for (const [on, t] of [...d.sides, ...(d.angles ?? [])]) {
        if (!t || [...on].some((n) => far(d.at[n], o) > d.circle![1] * 1.01)) continue
        expect(pic.marks.some((m) => m.t === 'text' && m.text === t && Math.hypot(m.at[0] - ring.c[0], m.at[1] - ring.c[1]) < ring.rx), at).toBe(true)
      }
      for (const n of Object.keys(d.at)) {
        const ways = d.sides.filter(([on]) => on.includes(n)).map(([on]) => way(d.at[n], d.at[on.replace(n, '')]))
        for (const [i, a] of ways.entries()) for (const b of ways.slice(i + 1)) { const x = Math.abs(a - b) % 360; expect(Math.min(x, 360 - x), at).toBeGreaterThan(7) }
      }
    }
  })

  it('says in words what it shows, enough to answer from, and never the answer', { timeout: 60_000 }, () => {
    for (const [p, d] of FIGURED) {
      const words = say(d), truth = CHECKERS[p.tech](p.prompt, words, p.answer.kind === 'choice' ? p.answer.options.map((o) => o.text) : undefined)
      expect(truth, words).toBeDefined()
      for (const [on, t, m] of d.sides) if (t) expect(words).toContain(`${on} is ${m?.includes('n') ? 'numbered ' : /\d/.test(t) ? '' : 'marked '}${t}`)
      // Every place with a name is spoken of.
      for (const n of Object.keys(d.at)) if (/[A-Z]/.test(n)) expect(words, `${n} isn’t in "${words}"`).toMatch(new RegExp(`[A-Z]*${n}`))
      expect(words).not.toMatch(/\b[a-z]{2}\b is |undefined|NaN|\bo\b/)
    }
  })

  it('names an arc by the places it does or doesn’t go through, since two arcs join any two places', () => {
    const ring = (k: number): At => [Math.cos((k * Math.PI) / 180), Math.sin((k * Math.PI) / 180)]
    const d: Figure = { kind: 'figure', of: 'A, B and C are on a circle.', at: { o: [0, 0], A: ring(0), B: ring(80), C: ring(200) }, sides: [['AC'], ['BC']], circle: ['o', 1], arcs: [['A', 'B', '80°']] }
    expect(say(d)).toContain('The arc from A to B, not through C, is 80°.')
    expect(say({ ...d, arcs: [['B', 'A', '280°']] })).toContain('The arc from B to A, through C, is 280°.')
  })
})

describe('what a label belongs to', () => {
  type Text = Extract<Mark, { t: 'text' }>
  const boxFar = (m: Text, [x, y]: XY) => { const b = textBox(m); return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) }
  /** Where each named place of a figure is on the screen, from the ends of its lines. */
  const placed = (d: Figure, marks: readonly Mark[]) => { const paths = marks.filter((m): m is Extract<Mark, { t: 'path' }> => m.t === 'path'), at: Record<string, XY> = {}; d.sides.forEach(([on], i) => { at[on[0]] = paths[i].pts[0]; at[on[1]] = paths[i].pts[1] }); return at }

  it('is the corner it’s nearest: an angle’s size and a corner’s name are never by another corner', () => {
    let sizes = 0, letters = 0
    for (const [p, d] of FIGURED) {
      const pic = picture(d, TALL), at = placed(d, pic.marks), texts = pic.marks.filter((m): m is Text => m.t === 'text'), corners = Object.keys(at).filter((n) => /[A-Z]/.test(n)), where = `${p.tech} "${p.prompt}" ${say(d)}`
      expect(pic.crowded, where).toEqual([])
      for (const n of corners) for (const m of texts.filter((x) => x.text === n)) { letters++; for (const o of corners) if (o !== n) expect(boxFar(m, at[o]), `${n} by ${o}: ${where}`).toBeGreaterThan(boxFar(m, at[n])) }
      for (const [on, t, mark] of d.angles ?? []) {
        const mine = texts.filter((x) => x.text === t)
        if (!t || mark?.includes('#') || mine.length !== 1 || !at[on[1]]) continue
        sizes++
        for (const o of corners) if (o !== on[1]) expect(boxFar(mine[0], at[o]), `${t} of ${on} by ${o}: ${where}`).toBeGreaterThan(boxFar(mine[0], at[on[1]]) * 0.5)
      }
    }
    expect(sizes).toBeGreaterThan(500)
    expect(letters).toBeGreaterThan(5000)
  })
  it('counts as crowded when it can only go nearer another corner or another line than its own', () => {
    const made = (owner: object) => { const s = new Sketch(200, 200); s.line([0, 0], [100, 0]); s.line([0, 30], [100, 30]); s.label('7', [50, 0], 90, { gap: 5, reach: 0, owner }); return s.finish().crowded }
    expect(made({})).toEqual([])
    expect(made({ line: [[0, 0], [100, 0]] })).toEqual([])
    expect(made({ line: [[0, 30], [100, 30]] })).toEqual(['7'])
    expect(made({ place: [[50, 0], [[50, 60]], 1, 1] })).toEqual([])
    expect(made({ place: [[50, 60], [[50, 0]], 1, 1] })).toEqual(['7'])
  })
  it('has no corner X on a picture with a length or an angle in x, since x would be the side across from it', () => {
    for (const [p, d] of FIGURED) if ([...d.sides, ...(d.angles ?? []), ...(d.arcs ?? []).map((a) => [a[0], a[2]])].some(([, t]) => /x/.test(t ?? ''))) expect(Object.keys(d.at), `${p.tech} "${p.prompt}"`).not.toContain('X')
  })
})

describe('shapes on a grid', () => {
  it('never ask where a point goes that is already a corner of the picture', () => {
    let asked = 0
    for (const g of GENERATORS.filter((x) => /^ma\.s19\.0[1-4]/.test(x.id))) for (const tier of [1, 2, 3] as Tier[]) for (let s = 0; s < 400; s++) {
      const p = makeMath(g, s, tier), m = /take \((−?\d+), (−?\d+)\)/.exec(p.prompt.replaceAll('`', ''))
      if (!m || p.diagram?.kind !== 'grid') continue
      asked++
      const [x, y] = m.slice(1).map((t) => Number(t.replace('−', '-')))
      for (const q of p.diagram.shapes!.flatMap((k) => k.at)) expect(q[0] === x && q[1] === y, `${g.id} ${s}: ${p.prompt}`).toBe(false)
    }
    expect(asked).toBeGreaterThan(200)
  })
  const PICKS = GENERATORS.filter((g) => /^ma\.s19\.0[1-4]/.test(g.id)).flatMap((g) => Array.from({ length: 120 }, (_, s) => makeMath(g, 7000 + s, 3))).filter((p) => p.answer.kind === 'choice')
  const drawn = (d: Diagram, small = false) => picture(d, TALL, small ? smallWidth(d) : undefined)
  const isPath = (m: Mark): m is Extract<Mark, { t: 'path' }> => m.t === 'path'

  it('are drawn where their corners are, the dashed one over the shaded one', () => {
    const grid: Grid = { kind: 'grid', x: [-5, 5], y: [-5, 5], shapes: [{ at: [[0, 1], [3, 1], [0, 4]], dash: true }, { at: [[-1, 0], [4, 0], [0, 5]] }] }, p = drawn(grid), { origin, step } = p.place!
    const to = ([x, y]: At): XY => [origin[0] + x * step[0], origin[1] + y * step[1]], paths = p.marks.filter(isPath).filter((m) => m.close), [shade, dash] = paths.slice(-2)
    expect(shade.fill).toBe('shade')
    expect(dash.ink).toBe('markdash')
    grid.shapes![0].at.forEach((q, i) => to(q).forEach((c, k) => expect(dash.pts[i][k]).toBeCloseTo(c, 6)))
  })
  it('come in four that all start from the same dashed shape, on the same grid, with no two alike', () => {
    expect(PICKS.length).toBeGreaterThan(150)
    for (const p of PICKS) {
      if (p.answer.kind !== 'choice') continue
      const words = p.answer.options.map((o) => say(o.graph!)), dashed = words.map((w) => /A dashed triangle .+?\./.exec(w)![0])
      expect(new Set(dashed).size, p.prompt).toBe(1)
      expect(new Set(words).size, p.prompt).toBe(4)
      for (const o of p.answer.options) expect(drawn(o.graph!, true).crowded, p.prompt).toEqual([])
    }
  })
  it('are told by their corners, with left and right, up and down', () => {
    const d: Grid = { kind: 'grid', x: [-6, 6], y: [-6, 6], shapes: [{ at: [[0, 0], [3, 0], [-1, -2]], names: 'ABC', dash: true }, { at: [[1, 1], [4, 1], [0, -1]] }] }
    expect(say(d)).toContain('Triangle ABC, dashed, has these corners, counted in squares from the origin: A, the origin itself; B, 3 right; C, 1 left and 2 down.')
    expect(say(d)).toContain('A shaded triangle has these corners, in order, counted in squares from the origin: 1 right and 1 up; 4 right and 1 up; 1 down.')
  })
})

describe('the file the figures are in', () => {
  it('draws arrows on parallel lines the same way round, whichever end each line is given from', () => {
    const d: Figure = { kind: 'figure', of: 'x', at: { A: [0, 0], B: [10, 0], C: [2, 5], D: [8, 5] }, sides: [['AB', '', '>'], ['DC', '', '>']] }, heads = picture(d).marks.filter((m): m is Extract<Mark, { t: 'path' }> => m.t === 'path' && m.pts.length === 3)
    expect(heads).toHaveLength(2)
    const [a, b] = heads.map((m) => Math.round(heading(m.pts[0], m.pts[1])))
    expect(a).toBe(b)
    expect(figures().figureWords(d)).toContain('AB and DC are marked parallel.')
  })
  it('gives the words of a whole problem, or of four graphs', () => { const p = FIGURED[0][0]; expect(wordsOf(p)).toBe(say(p.diagram!)) })
})
