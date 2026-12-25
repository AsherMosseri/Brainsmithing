// The pictures of chance and data: a scatter plot, counts in a two-way table, a
// tree, a bell curve, two overlapping circles, a spinner, one shape inside
// another, and rows of Pascal's triangle. Each is drawn from its data and put
// into words from the same data. This file loads with the problems about chance
// (late.ts).

import { mark, whole } from './say.ts'
import type { ChanceKit } from './late.ts'
import { across } from './plane.ts'
import { arcPoints, between, FONT, heading, SMALL, textWidth, toward, type Sketch, type XY } from './sketch.ts'
import type { At, Bell, Branch, ChanceDiagram, Counts, Pascal, Scatter, Shape, Spinner, Target, Tree, Venn } from './types.ts'

const UP = 90, DOWN = -90, LEFT = 180, RIGHT = 0
const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
/** A label with its middle right at a place. */
const put = (s: Sketch, text: string, [x, y]: XY, o: { size?: number; italic?: boolean } = {}) => s.label(text, [x, y - ((o.size ?? FONT) * 0.86) / 2], DOWN, { gap: 0, fixed: true, ...o })

// ---------- a scatter plot ----------

function scatter(s: Sketch, d: Scatter) {
  const [nx, ny] = d.size, kx = (s.w - 40) / nx, ky = (s.h - 58) / ny, at = ([x, y]: At): XY => [x * kx, -y * ky], full = nx * kx
  for (let x = 0; x <= nx; x++) s.line(at([x, 0]), at([x, ny]), x ? 'soft' : 'main')
  for (let y = 0; y <= ny; y++) s.line(at([0, y]), at([nx, y]), y ? 'soft' : 'main')
  for (let x = 0; x <= nx; x += 2) s.label(whole(x * d.worth[0]), at([x, 0]), DOWN, { gap: 5, size: SMALL, fixed: true })
  for (let y = 2; y <= ny; y += 2) s.label(whole(y * d.worth[1]), at([0, y]), LEFT, { gap: 5, size: SMALL, fixed: true })
  if (d.line) { const [a, b] = across({ x: [0, nx], y: [0, ny] }, ...d.line).map(at); s.line(a, b, 'mark') }
  for (const p of d.dots) s.dot(at(p), 4)
  s.label(d.up, [-32, -ny * ky - 17], RIGHT, { gap: 0, size: SMALL, fixed: true, start: true })
  s.label(d.across, [full / 2, 20], DOWN, { gap: 5, size: SMALL, fixed: true })
}
const pair = ([x, y]: At) => `${x} across and ${y} up`
const scatterWords = (d: Scatter): string => [
  `A scatter plot: ${d.across} across, and ${d.up} up. Each square is ${whole(d.worth[0])} across and ${whole(d.worth[1])} up, starting from 0.`,
  `The dots, counted in squares: ${[...d.dots].sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(pair).join('; ')}.`,
  ...(d.line ? [`A straight line goes through ${pair(d.line[0])}, and ${pair(d.line[1])}.`] : []),
].join(' ')

// ---------- counts in a two-way table ----------

function counts(s: Sketch, d: Counts) {
  const tall = 30, first = Math.max(...d.rows.map((r) => textWidth(r[0], SMALL))) + 14, wide = Math.min(74, (s.w - first) / d.cols.length), full = first + wide * d.cols.length, n = d.rows.length
  d.cols.forEach((c, j) => put(s, c, [first + (j + 0.5) * wide, tall / 2], { size: SMALL }))
  d.rows.forEach(([name, ...cells], i) => {
    const y = (i + 1.5) * tall
    put(s, name, [first / 2, y], { size: SMALL })
    cells.forEach((c, j) => put(s, c, [first + (j + 0.5) * wide, y]))
    s.line([0, (i + 1) * tall], [full, (i + 1) * tall], i ? 'soft' : 'thin')
  })
  s.line([first, 0], [first, (n + 1) * tall], 'thin')
  if (d.cols.at(-1) === 'Total') s.line([full - wide, 0], [full - wide, (n + 1) * tall], 'soft')
}
const countsWords = (d: Counts): string => `A table. Its columns are ${list(d.cols)}. ${d.rows.map(([name, ...cells]) => `${name}: ${cells.map(mark).join(', ')}.`).join(' ')}`

// ---------- a tree ----------

interface Node { name: string; chance: string; y: number; next: Node[] }
const deep = (bs: readonly Node[]): number => (bs.length ? 1 + Math.max(...bs.map((b) => deep(b.next))) : 0)
const leaves = (b: Branch): number => (b[2] ? b[2].reduce((n, x) => n + leaves(x), 0) : 1)
function tree(s: Sketch, d: Tree) {
  const step = Math.min(46, (s.h - 16) / (d.of.reduce((n, b) => n + leaves(b), 0) - 1)), middle = (ns: readonly Node[]) => (ns[0].y + ns.at(-1)!.y) / 2
  // Ends are evenly spaced down the right side, and every branch point is level with the middle of its own.
  let row = 0
  const place = ([name, chance, on = []]: Branch): Node => { const next = on.map(place); return { name, chance, next, y: next.length ? middle(next) : row++ * step } }
  const all = d.of.map(place), names: number[] = []
  const measure = (ns: readonly Node[], i: number) => { for (const n of ns) { names[i] = Math.max(names[i] ?? 0, textWidth(n.name)); measure(n.next, i + 1) } }
  measure(all, 0)
  const run = (s.w - 4 - names.reduce((x, w) => x + w, 0) - deep(all) * 10) / deep(all)
  const grow = (from: XY, ns: readonly Node[], i: number) => {
    for (const n of ns) {
      const to: XY = [from[0] + run, n.y], turn = heading(from, to)
      s.line(from, to)
      s.label(n.name, to, RIGHT, { gap: 5, fixed: true, start: true })
      if (n.chance) s.label(n.chance, [0.55, 0.62, 0.7, 0.78, 0.84, 0.48, 0.4].map((t) => between(from, to, t)), turn >= 0 ? turn + 90 : turn - 90, { gap: 4, reach: 9, size: SMALL, owner: { line: [from, to] } })
      if (n.next.length) grow([to[0] + names[i] + 10, n.y], n.next, i + 1)
    }
  }
  s.dot([0, middle(all)], 3)
  grow([0, middle(all)], all, 0)
}
function treeWords(d: Tree): string {
  const one = ([name, chance]: Branch) => `${name}${chance ? ` ${mark(chance)}` : ''}`, out = [`First: ${list(d.of.map(one))}.`]
  const walk = (bs: readonly Branch[], path: string) => { for (const b of bs) if (b[2]) { const at = path ? `${path}, then ${b[0]}` : b[0]; out.push(`After ${at}: ${list(b[2].map(one))}.`); walk(b[2], at) } }
  walk(d.of, '')
  return `A tree diagram${d.of[0][1] ? ', with a probability on each branch' : ''}. ${out.join(' ')}`
}

// ---------- a bell curve ----------

function bell(s: Sketch, d: Bell) {
  const k = (s.w - 30) / 6.6, high = Math.min(s.h - 34, 130), at = (x: number, y = Math.exp(-(x * x) / 2)): XY => [x * k, -y * high], ends = 3.3
  const curve = (from: number, to: number) => Array.from({ length: Math.round((to - from) * 10) + 1 }, (_, i) => at(from + i / 10))
  if (d.shade) { const [a, b] = [d.shade[0] ?? -ends, d.shade[1] ?? ends]; s.path([at(a, 0), ...curve(a, b), at(b, 0)], { ink: null, fill: 'shade' }) }
  s.line(at(-ends, 0), at(ends, 0))
  d.marks.forEach((m, i) => {
    const x = i - (d.marks.length - 1) / 2
    // In the ink of the text, so they show in the dark and on the shading; the mean's is the one that isn't dashed.
    s.line(at(x, 0), at(x), x ? 'dash' : 'thin')
    s.line([x * k, 0], [x * k, 5], 'thin')
    s.label(m, [x * k, 5], DOWN, { gap: 4, size: SMALL, fixed: true })
  })
  s.path(curve(-ends, ends), { ink: 'mark', close: false })
}
function bellWords(d: Bell): string {
  const mid = (d.marks.length - 1) / 2, name = (x: number) => d.marks[x + mid], [a, b] = d.shade ?? [0, 0]
  return `A bell curve, highest in the middle. The marks along the bottom are one standard deviation apart: ${list(d.marks)}. The curve’s middle is over ${name(0)}.${d.shade ? ` The part under it ${a === null ? `to the left of ${name(b!)}` : b === null ? `to the right of ${name(a)}` : `from ${name(a)} to ${name(b)}`} is shaded.` : ''}`
}

// ---------- two overlapping circles ----------

function venn(s: Sketch, d: Venn) {
  const r = Math.min(62, (s.h - 34) / 2), off = r * 0.62, box: XY = [Math.min(s.w / 2 - 2, r * 2.15), r + 8]
  s.path([[-box[0], -box[1]], [box[0], -box[1]], [box[0], box[1]], [-box[0], box[1]]], { ink: 'thin' })
  s.arc([-off, 0], r, 0, 360, { ink: null, fill: 'shade' })
  s.arc([off, 0], r, 0, 360, { ink: null, fill: 'shade' })
  s.arc([-off, 0], r, 0, 360)
  s.arc([off, 0], r, 0, 360)
  const [one, both, two, none] = d.parts
  put(s, one, [-off - r * 0.42, 0])
  put(s, both, [0, 0])
  put(s, two, [off + r * 0.42, 0])
  if (none) put(s, none, [box[0] - textWidth(none) / 2 - 8, box[1] - 13])
  s.label(d.names[0], [-off - r * 0.3, -box[1]], UP, { gap: 5, size: SMALL, fixed: true })
  s.label(d.names[1], [off + r * 0.3, -box[1]], UP, { gap: 5, size: SMALL, fixed: true })
}
const vennWords = ({ names: [a, b], parts: [one, both, two, none] }: Venn): string => `Two overlapping circles in a box, ${a} and ${b}. Only in ${a}: ${one}. In both: ${both}. Only in ${b}: ${two}.${none ? ` Outside both: ${none}.` : ''}`

// ---------- a spinner ----------

function spinner(s: Sketch, d: Spinner) {
  const r = Math.min(s.w, s.h) / 2, c: XY = [0, 0]
  let from = 90
  const parts = d.parts.map(([size, text], i) => { const to = from; from -= size; return { from, to, text, shaded: d.shade?.includes(i) } })
  for (const p of parts) if (p.shaded) s.arc(c, r, p.from, p.to, { ink: null, fill: 'shade', pie: true })
  s.arc(c, r, 0, 360)
  for (const p of parts) s.line(c, toward(p.to, r), 'thin')
  // Its pointer, resting on the line at the top, so that it's in no part. Every spinner starts with that line.
  s.path([[0, -r * 0.54], [5.5, 0], [0, r * 0.17], [-5.5, 0]], { ink: 'mark', fill: 'paper' })
  s.dot(c, 3)
  for (const p of parts) if (p.text) { const u = toward((p.from + p.to) / 2, r * (p.to - p.from < 60 ? 0.72 : 0.6)); put(s, p.text, u) }
}
function spinnerWords(d: Spinner): string {
  const n = d.parts.length, even = d.parts.every(([x]) => x === d.parts[0][0]), names = d.parts.map(([size, text], i) => (even ? text : `${text}${text.endsWith('°') ? '' : `, ${size}°`}`) + (d.shade?.includes(i) ? ', shaded' : ''))
  return `A spinner with ${n} ${even ? 'equal parts' : 'parts, each given by its angle at the center'}. Clockwise from the top: ${names.join(even && !d.shade ? ', ' : '; ')}.`
}

// ---------- one shape inside another ----------

const spread = (x: Shape): [number, number] => (x[0] === 'circle' ? [2 * x[1], 2 * x[1]] : [x[1], x[2]])
const outlineOf = (x: Shape, k: number): XY[] => {
  const [w, h] = spread(x).map((n) => (n * k) / 2)
  return x[0] === 'circle' ? arcPoints([0, 0], w, h, 0, 360, 4).slice(0, -1) : [[-w, h], [w, h], [w, -h], [-w, -h]]
}
function target(s: Sketch, d: Target) {
  const [w, h] = spread(d.outer), k = Math.min((s.w - 90) / w, (s.h - 24) / h), outer = outlineOf(d.outer, k), inner = outlineOf(d.inner, k), size = (n: number) => `${whole(n)} ${d.unit}`
  s.path(outer, d.shade === 'outside' ? { fill: 'shade' } : {})
  s.path(inner, { fill: d.shade === 'outside' ? 'paper' : 'shade' })
  const [iw, ih] = spread(d.inner).map((n) => n * k)
  if (d.outer[0] === 'circle') { const r = d.outer[1] * k; s.dot([0, 0], 2.5); s.line([0, 0], toward(130, r), 'thin'); s.label(size(d.outer[1]), toward(130, r), [130, 150, 110], { gap: 5, reach: 9 }) }
  else { s.edge(size(d.outer[1]), outer[0], outer[1]); s.edge(size(d.outer[2]), outer[1], outer[2]) }
  if (d.inner[0] === 'circle') {
    const r = iw / 2, text = size(d.inner[1]), w = textWidth(text, SMALL)
    s.line([0, 0], [r, 0], 'mark')
    s.dot([0, 0], 2.5)
    // Over the line, past the dot and inside the circle; where there's no room for that, at the line's end, outside.
    const from = w / 2 + 4.5, to = Math.sqrt(Math.max(0, r * r - 16.6 ** 2)) - w / 2 - 2.05
    if (from <= to) s.label(text, [Math.min(to, Math.max(from, r / 2)), 0], UP, { gap: 3, reach: 0, size: SMALL })
    else s.label(text, [r, 0], RIGHT, { gap: 4, reach: 0, size: SMALL })
  }
  else { s.label(size(d.inner[1]), [0, ih / 2], [UP, DOWN], { gap: 4, reach: 3 }); s.label(size(d.inner[2]), [-iw / 2, 0], [LEFT, RIGHT], { gap: 4, reach: 3 }) }
}
const shapeName = (x: Shape, unit: string): string => (x[0] === 'circle' ? `circle with a radius of ${whole(x[1])} ${unit}` : x[1] === x[2] ? `square with sides of ${whole(x[1])} ${unit}` : `${x[0]} ${whole(x[1])} ${unit} wide and ${whole(x[2])} ${unit} tall`)
const targetWords = (d: Target): string => {
  return `A ${shapeName(d.outer, d.unit)}. Inside it is a ${shapeName(d.inner, d.unit)}. The part ${d.shade === 'inside' ? `inside the ${d.inner[0] === d.outer[0] ? 'smaller one' : d.inner[0] === 'rectangle' && d.inner[1] === d.inner[2] ? 'square' : d.inner[0]}` : 'between the two'} is shaded.`
}

// ---------- Pascal's triangle ----------

function pascal(s: Sketch, d: Pascal) {
  const most = Math.max(...d.rows.map((r) => r.length)), head = 46, wide = Math.min(38, (s.w - head) / most), tall = Math.min(28, s.h / d.rows.length), mid = head + (most * wide) / 2
  d.rows.forEach((r, i) => {
    const y = (i + 0.5) * tall
    put(s, `Row ${d.from + i}`, [head / 2 - 3, y], { size: SMALL, italic: true })
    r.forEach((x, j) => put(s, x, [mid + (j - (r.length - 1) / 2) * wide, y]))
  })
}
const pascalWords = (d: Pascal): string => `Rows of Pascal’s triangle. ${d.rows.map((r, i) => `Row ${d.from + i}: ${r.map(mark).join(', ')}.`).join(' ')}`

function draw(s: Sketch, d: ChanceDiagram): void {
  switch (d.kind) {
    case 'scatter': return scatter(s, d)
    case 'counts': return counts(s, d)
    case 'tree': return tree(s, d)
    case 'bell': return bell(s, d)
    case 'venn': return venn(s, d)
    case 'spinner': return spinner(s, d)
    case 'target': return target(s, d)
    case 'pascal': return pascal(s, d)
  }
}
function words(d: ChanceDiagram): string {
  switch (d.kind) {
    case 'scatter': return scatterWords(d)
    case 'counts': return countsWords(d)
    case 'tree': return treeWords(d)
    case 'bell': return bellWords(d)
    case 'venn': return vennWords(d)
    case 'spinner': return spinnerWords(d)
    case 'target': return targetWords(d)
    case 'pascal': return pascalWords(d)
  }
}
export const CHANCE_PICTURES: ChanceKit = { draw, words }
