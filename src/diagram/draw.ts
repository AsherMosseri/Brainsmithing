// Draws each kind of diagram from its data, to scale from the real numbers.
// The one exception is depth: a solid's edges going back are drawn at a slant
// and shortened, as solids usually are.

import { between, fit, FONT, heading, plus, Sketch, SMALL, textWidth, toward, WIDTH, type Picture, type XY } from './sketch.ts'
import { chanceKit, figures, netKit, plotKit, solidKit, turnKit } from './late.ts'
import { across, curved, runPath, shaded } from './plane.ts'
import { piText, TICKS_PER_LABEL, tickText, whole } from './say.ts'
import type { Angles, Chart, Circle, Combined, Diagram, Flat, Grid, NumberLine, Parallels, Protractor, Solid, Table, Tape, Triangle } from './types.ts'

const UP = 90, DOWN = -90, LEFT = 180, RIGHT = 0

function line(s: Sketch, d: NumberLine) {
  const ends = 12, step = (s.w - 2 * ends - 12) / (d.to - d.from), x = (t: number) => ends + 6 + (t - d.from) * step, y = 0
  s.line([0, y], [s.w, y])
  s.arrow([0, y], LEFT)
  s.arrow([s.w, y], RIGHT)
  for (let t = d.from; t <= d.to; t++) {
    const big = d.show.includes(t), k = big ? 9 : 6
    s.line([x(t), y - k], [x(t), y + k], big ? 'main' : 'thin')
    if (big) s.label(tickText(d, t), [x(t), y + 9], DOWN, { gap: 4, fixed: true })
  }
  const at = [...(d.points ?? []), ...(d.root === undefined ? [] : [{ at: (Math.sqrt(d.root) * d.tick[1]) / d.tick[0], name: undefined }])]
  for (const p of at) {
    s.dot([x(p.at), y], 6)
    if (p.name) s.label(p.name, [x(p.at), y], UP, { gap: 11, italic: true, fixed: true })
  }
  for (const { from, to, open = [] } of d.spans ?? []) {
    const a: XY = from === undefined ? [0, y] : [x(from), y], b: XY = to === undefined ? [s.w, y] : [x(to), y]
    s.path([a, b], { ink: 'span', close: false })
    if (from === undefined) s.arrow(a, LEFT, 'mark', 9); else s.dot(a, 6, open.includes('from'))
    if (to === undefined) s.arrow(b, RIGHT, 'mark', 9); else s.dot(b, 6, open.includes('to'))
  }
  s.place = { origin: [x(0), y], step: [step, 0], x: [d.from, d.to], y: [0, 0] }
}

/** Whether a grid has graphs on it. Then its numbers go along its left and bottom edges, where no graph runs through them. */
const graphed = (d: Grid) => !!(d.frame || d.lines || d.runs || d.curve || d.shapes || d.plots || d.waves || d.conics || d.arrows)
/** A grid with graphs: axes through the origin, numbers along the edges, and everything clipped to it. */
function plane(s: Sketch, d: Grid) {
  const [x0, x1] = d.x, [y0, y1] = d.y, small = s.full < WIDTH, k = Math.min(s.w / (x1 - x0), s.h / (y1 - y0)), at = (x: number, y: number): XY => [(x - x0) * k, (y1 - y) * k]
  const to = (p: readonly [number, number]) => at(p[0], p[1]), [wx, wy] = d.worth ?? [1, 1], [ex, ey] = small ? [4, 4] : d.every ?? [2, 2]
  if (d.shade) s.path(shaded(d).map(to), { ink: null, fill: 'shade' })
  if (d.bars || d.fill) plotKit().under(s, d, to)
  for (let x = x0; x <= x1; x++) s.line(at(x, y0), at(x, y1), 'soft')
  for (let y = y0; y <= y1; y++) s.line(at(x0, y), at(x1, y), 'soft')
  s.line(at(x0, 0), at(x1, 0), small ? 'thin' : 'main')
  s.line(at(0, y0), at(0, y1), small ? 'thin' : 'main')
  for (let x = Math.ceil(x0 / ex) * ex; x <= x1; x += ex) s.label(d.pi ? piText(x, d.pi) : whole(x * wx), at(x, y0), DOWN, { gap: 4, size: SMALL, fixed: true })
  // Where both edges would number the corner, the bottom one does.
  for (let y = Math.ceil(y0 / ey) * ey; y <= y1; y += ey) if (y > y0 || x0 % ex) s.label(whole(y * wy), at(x0, y), LEFT, { gap: 4, size: SMALL, fixed: true })
  if (!small) {
    s.label(d.axes?.[0] ?? 'x', at(x1, 0), RIGHT, { gap: 6, italic: !d.axes, fixed: true })
    s.label(d.axes?.[1] ?? 'y', at(0, y1), UP, { gap: 5, italic: !d.axes, fixed: true })
  }
  if (d.shapes) figures().shapes(s, d, to, small)
  for (const l of d.lines ?? []) {
    const [a, b] = across(d, l.a, l.b).map(to)
    s.line(a, b, l.dash ? 'markdash' : 'mark')
    if (l.name && !small) { const turn = heading(a, b); s.label(l.name, [0.85, 0.15, 0.75, 0.25, 0.65, 0.35, 0.9, 0.1].map((t) => between(a, b, t)), [turn + 90, turn - 90], { gap: 6, italic: true, reach: 12 }) }
  }
  if (d.curve) {
    const path = curved(d).map(to)
    s.path(path, { ink: 'mark', close: false })
    // It goes on past the edge both ways, as a graph in pieces does with an arrow.
    for (const [tip, back] of [[path[0], path[1]], [path.at(-1)!, path.at(-2)!]]) s.arrow(tip, heading(back, tip), 'mark')
  }
  for (const r of d.runs ?? []) {
    const path = runPath(d, r).map(to)
    s.path(path, { ink: 'mark', close: false })
    r.ends.forEach((e, i) => {
      const [tip, back] = i ? [path.at(-1)!, path.at(-2)!] : [path[0], path[1]]
      if (e === 'on') s.arrow(tip, heading(back, tip), 'mark'); else s.dot(tip, small ? 4 : 5, e === 'open')
    })
  }
  if (d.plots) plotKit().draw(s, d, to, small)
  if (d.waves || d.conics || d.arrows) turnKit().draw(s, d, to, small)
  for (const p of d.points ?? []) {
    s.dot(at(p.x, p.y))
    if (p.name) s.label(p.name, at(p.x, p.y), [45, 135, -45, -135, 90, 0, 180, -90], { gap: 6, italic: true, reach: 18 })
  }
  s.place = { origin: at(0, 0), step: [k, -k], x: d.x, y: d.y }
}

function table(s: Sketch, d: Table) {
  const head = 30, tall = 34, cells = Math.max(...d.rows.map((r) => r.cells.length)), wide = Math.min(48, (s.w - head) / cells), full = head + wide * cells
  const put = (text: string, x: number, y: number, italic = false) => s.label(text, [x, y - (FONT * 0.86) / 2], DOWN, { gap: 0, fixed: true, italic })
  d.rows.forEach((r, i) => {
    if (i) s.line([0, i * tall], [full, i * tall], 'thin')
    put(r.name, head / 2, (i + 0.5) * tall, true)
    r.cells.forEach((c, j) => put(c, head + (j + 0.5) * wide, (i + 0.5) * tall))
  })
  s.line([head, 0], [head, d.rows.length * tall], 'thin')
}

function grid(s: Sketch, d: Grid) {
  const [x0, x1] = d.x, [y0, y1] = d.y, k = Math.min(s.w / (x1 - x0), s.h / (y1 - y0)), at = (x: number, y: number): XY => [(x - x0) * k, (y1 - y) * k]
  const [wx, wy] = d.worth ?? [1, 1], [ex, ey] = d.every ?? [2, 2]
  for (let x = x0; x <= x1; x++) s.line(at(x, y0), at(x, y1), 'soft')
  for (let y = y0; y <= y1; y++) s.line(at(x0, y), at(x1, y), 'soft')
  s.line(at(x0, 0), at(x1, 0))
  s.line(at(0, y0), at(0, y1))
  if (d.through) {
    const [px, py] = d.through, far = Math.min(x1 / px, y1 / py)
    s.path([at(0, 0), at(px * far, py * far)], { ink: 'mark', close: false })
  }
  for (let x = Math.ceil(x0 / ex) * ex; x <= x1; x += ex) if (x) s.label(whole(x * wx), at(x, 0), [DOWN, UP], { gap: 4, size: SMALL, fixed: true })
  for (let y = Math.ceil(y0 / ey) * ey; y <= y1; y += ey) if (y) s.label(whole(y * wy), at(0, y), [LEFT, RIGHT], { gap: 4, size: SMALL, fixed: true })
  s.label(d.axes?.[0] ?? 'x', at(x1, 0), RIGHT, { gap: 6, italic: !d.axes, fixed: true })
  s.label(d.axes?.[1] ?? 'y', at(0, y1), UP, { gap: 5, italic: !d.axes, fixed: true })
  for (const p of d.points ?? []) {
    s.dot(at(p.x, p.y))
    if (p.name) s.label(p.name, at(p.x, p.y), [45, 135, -45, -135, 90, 0, 180, -90], { gap: 6, italic: true, reach: 18 })
  }
  s.place = { origin: at(0, 0), step: [k, -k], x: d.x, y: d.y }
}

function tape(s: Sketch, d: Tape) {
  const most = Math.max(...d.rows.map((r) => r.boxes)), side = d.total || d.more ? 26 : 0, box = Math.min((s.w - side) / most, 60), tall = 32
  let y = 0
  const ends: XY[] = []
  for (const r of d.rows) {
    const wide = r.boxes * box
    if (r.name) {
      s.label(r.whole ? `${r.name}: ${r.whole}` : r.name, [0, y], RIGHT, { gap: 0, fixed: true, start: true })
      y += 13
    } else if (r.whole) s.bracket(r.whole, [0, y], [wide, y], UP)
    if (r.shaded) s.path([[0, y], [r.shaded * box, y], [r.shaded * box, y + tall], [0, y + tall]], { ink: null, fill: 'shade' })
    s.path([[0, y], [wide, y], [wide, y + tall], [0, y + tall]])
    for (let i = 1; i < r.boxes; i++) s.line([i * box, y], [i * box, y + tall], 'thin')
    ends.push([wide, y], [wide, y + tall])
    y += tall
    if (r.part) s.bracket(r.part, [0, y], [(r.shaded ?? r.boxes) * box, y], DOWN)
    y += 20
  }
  const right = most * box
  if (d.total) s.bracket(d.total, [right, ends[0][1]], [right, ends.at(-1)![1]], RIGHT)
  if (d.more) {
    // From where the shorter bar ends to where the longer one does, under them.
    const less = Math.min(...d.rows.map((r) => r.boxes)) * box
    s.bracket(`${d.more} more`, [less, ends.at(-1)![1]], [right, ends.at(-1)![1]], DOWN)
  }
}

function angles(s: Sketch, d: Angles) {
  const v: XY = [0, 0], long = Math.min(s.w * 0.45, d.make === 'cross' || d.make === 'around' ? s.h * 0.56 : s.h * 0.9), sum = d.sizes.reduce((a, b) => a + b, 0)
  const at = [d.start]
  for (const x of d.sizes) at.push(at.at(-1)! + x)
  for (const a of d.make === 'cross' || d.make === 'around' ? at.slice(0, -1) : at) s.line(v, toward(a, long))
  if (d.make === 'right') s.angle(v, d.start, d.start + sum, null, { square: true })
  // Curves of neighbors at slightly different sizes, so each reads as its own.
  d.sizes.forEach((x, i) => { if (d.texts[i] !== null) s.angle(v, at[i], at[i + 1], d.texts[i], { r: (x < 40 ? 34 : x < 70 ? 27 : 20) + (d.make === 'right' ? 4 : 0) + (i % 2) * 5 }) })
  s.dot(v, 2.5)
}

function protractor(s: Sketch, d: Protractor) {
  const c: XY = [0, 0], r = Math.min(s.w * 0.4, s.h * 0.72)
  s.arc(c, r, 0, 180, { ink: 'thin' })
  s.line([-r, 0], [r, 0], 'thin')
  for (let a = 0; a <= 180; a += 5) {
    const k = a % 30 === 0 ? 12 : a % 10 === 0 ? 9 : 5
    s.line(toward(a, r - k), toward(a, r), 'thin')
    if (a % 30 === 0) s.label(String(a), toward(a, r), a, { gap: 5, size: SMALL, fixed: true })
  }
  for (const a of d.sides) s.path([c, toward(a, r)], { ink: 'mark', close: false })
  const [lo, hi] = [...d.sides].sort((a, b) => a - b)
  s.angle(c, lo, hi, '?', { r: Math.min(34, r * 0.4) })
  s.dot(c, 3)
}

function parallels(s: Sketch, d: Parallels) {
  const gap = Math.min(76, s.h * 0.45), run = gap / Math.tan((d.slant * Math.PI) / 180), half = s.w * 0.36
  const at = { top: [run / 2, 0] as XY, bottom: [-run / 2, gap] as XY }
  for (const p of [at.top, at.bottom]) {
    s.line([-half, p[1]], [half, p[1]])
    s.arrow([half - 8, p[1]], RIGHT)
  }
  const u = toward(d.slant, 44)
  s.line(plus(at.bottom, [-u[0], -u[1]]), plus(at.top, u))
  const turn = { 'above right': [0, d.slant], 'above left': [d.slant, 180], 'below left': [180, 180 + d.slant], 'below right': [180 + d.slant, 360] } as const
  for (const m of d.marks) s.angle(at[m.line], turn[m.corner][0], turn[m.corner][1], m.text)
}

function triangle(s: Sketch, d: Triangle) {
  const [A, B] = d.angles.map((x) => (x * Math.PI) / 180), top = Math.sin(A) / Math.sin(A + B)
  const pts: XY[] = [[0, 0], [1, 0], [Math.cos(B) * -top + 1, Math.sin(B) * top]]
  const f = fit(d.outside ? [...pts, [1.42, 0]] : pts, s.w, s.h), [a, b, c] = pts.map((p) => f.at(p[0], p[1]))
  s.path([a, b, c])
  s.angle(a, 0, d.angles[0], d.texts[0], { square: d.angles[0] === 90 })
  s.angle(b, 180 - d.angles[1], 180, d.texts[1], { square: d.angles[1] === 90 })
  s.angle(c, 180 + d.angles[0], 360 - d.angles[1], d.texts[2], { square: d.angles[2] === 90 })
  if (d.outside) {
    s.line(b, f.at(1.42, 0))
    s.angle(b, 0, 180 - d.angles[1], d.outside, { r: 26 })
  }
}

function flat(s: Sketch, d: Flat) {
  const { base, height, lean, top = d.shape === 'triangle' ? 0 : base } = d
  const corners: XY[] = [[0, 0], [base, 0], [lean + top, height], ...(d.shape === 'triangle' ? [] : [[lean, height] as XY])]
  const f = fit(corners, s.w, s.h), pts = corners.map((p) => f.at(p[0], p[1])), t = d.texts, tip = pts.at(-1)!
  s.path(pts)
  s.edge(t.base, pts[0], pts[1])
  if (t.top) s.edge(t.top, pts[2], pts[3])
  if (d.shape === 'rectangle') {
    s.edge(t.height, pts[1], pts[2])
    pts.forEach((p, i) => s.angle(p, i * 90, i * 90 + 90, null, { square: true }))
    return
  }
  // The height: down from the top corner to the base's line, carried on when the corner hangs past its end.
  const foot = f.at(lean, 0), over = lean < 0 || lean > base, k = 10
  if (over) s.line(lean < 0 ? pts[0] : pts[1], foot, 'dash')
  if (lean !== 0) s.line(tip, foot, 'dash')
  const inward = lean < 0 || (lean <= base / 2) ? 1 : -1
  s.path([plus(foot, [inward * k, 0]), plus(foot, [inward * k, -k]), plus(foot, [0, -k])], { ink: 'thin', close: false })
  s.beside(t.height, tip, foot, over ? (lean < 0 ? [LEFT, RIGHT] : [RIGHT, LEFT]) : lean === 0 ? [LEFT] : inward > 0 ? [RIGHT, LEFT] : [LEFT, RIGHT])
  if (t.side) s.edge(t.side, pts[1], pts[2])
}

function combined(s: Sketch, d: Combined) {
  const { w, h, a = 0, b = 0 } = d, u = (n: number) => `${whole(n)} ${d.unit}`
  if (d.form === 'L') {
    const c: XY[] = [[0, 0], [w, 0], [w, h - b], [w - a, h - b], [w - a, h], [0, h]], f = fit(c, s.w, s.h), p = c.map((x) => f.at(x[0], x[1]))
    s.path(p, { fill: 'shade' })
    s.edge(u(w), p[0], p[1])
    s.edge(u(h - b), p[1], p[2])
    s.edge(u(w - a), p[4], p[5])
    s.edge(u(h), p[5], p[0])
  } else if (d.form === 'roof') {
    const c: XY[] = [[0, 0], [w, 0], [w, h], [w / 2, h + b], [0, h]], f = fit(c, s.w, s.h), p = c.map((x) => f.at(x[0], x[1])), foot = f.at(w / 2, h)
    s.path(p, { fill: 'shade' })
    s.line(p[4], p[2], 'dash')
    s.line(p[3], foot, 'dash')
    s.edge(u(w), p[0], p[1])
    s.edge(u(h), p[1], p[2])
    s.bracket(u(b), [p[2][0], p[3][1]], [p[2][0], foot[1]], RIGHT, 8)
  } else if (d.form === 'hole') {
    const x = (w - a) / 2, y = (h - b) / 2, c: XY[] = [[0, 0], [w, 0], [w, h], [0, h]], f = fit(c, s.w, s.h), p = c.map((q) => f.at(q[0], q[1]))
    const q = [f.at(x, y), f.at(x + a, y), f.at(x + a, y + b), f.at(x, y + b)]
    s.path(p, { fill: 'shade' })
    s.path(q, { fill: 'paper' })
    s.edge(u(w), p[0], p[1])
    s.edge(u(h), p[1], p[2])
    s.beside(u(a), q[2], q[3], [DOWN, UP])
    s.beside(u(b), q[3], q[0], [RIGHT, LEFT])
  } else {
    const f = fit([[0, 0], [w + h / 2, h]], s.w, s.h), p = [f.at(0, 0), f.at(w, 0), f.at(w, h), f.at(0, h)], c = f.at(w, h / 2), r = (h / 2) * f.k
    s.path(p, { ink: null, fill: 'shade' })
    s.arc(c, r, -90, 90, { fill: 'shade' })
    s.path([p[2], p[3], p[0], p[1]], { close: false })
    s.line(p[1], p[2], 'dash')
    s.edge(u(w), p[0], p[1])
    s.edge(u(h), p[3], p[0])
  }
}

function circle(s: Sketch, d: Circle) {
  const c: XY = [0, 0], r = Math.min(s.w, s.h) / 2
  if (d.slice !== undefined) s.arc(c, r, 0, d.slice, { ink: null, fill: 'shade', pie: true })
  s.arc(c, r, 0, 360)
  s.dot(c, 2.5)
  if (d.slice !== undefined) {
    const end = toward(d.slice, r)
    s.line(c, toward(0, r))
    s.line(c, end)
    if (d.angle) s.angle(c, 0, d.slice, d.angle, { square: d.slice === 90 && d.angle === '90°' })
    if (d.arc) s.label(d.arc, toward(d.slice / 2, r), d.slice / 2, { gap: 5 })
    // The radius goes on the lower side, clear of the slice.
    if (d.radius) s.label(d.radius, [r / 2, 0], [DOWN], { gap: 5 })
    return
  }
  if (d.diameter) { s.line([-r, 0], [r, 0]); s.label(d.diameter, c, UP, { gap: 6 }) }
  if (d.radius) { s.line(c, [r, 0]); s.label(d.radius, [r / 2, 0], UP, { gap: 5 }) }
}

// A height inside a solid is measured off to its left, where the label can't be taken for an edge's.

/** How far back edges go for each unit of depth: right and up, shortened. */
const BACK = 0.55, SLANT = 35
function solid(s: Sketch, d: Solid) {
  const { w, h, texts: t } = d, deep = d.d ?? 0
  const back = [Math.cos((SLANT * Math.PI) / 180) * BACK, Math.sin((SLANT * Math.PI) / 180) * BACK]
  const p3 = (x: number, y: number, z: number): XY => [x + z * back[0], y + z * back[1]]
  if (d.form === 'box') {
    const raw = [p3(0, 0, 0), p3(w, 0, 0), p3(w, h, 0), p3(0, h, 0), p3(0, 0, deep), p3(w, 0, deep), p3(w, h, deep), p3(0, h, deep)]
    const f = fit(raw, s.w, s.h), p = raw.map((q) => f.at(q[0], q[1]))
    for (const [i, j] of [[0, 4], [4, 5], [4, 7]]) s.line(p[i], p[j], 'dash')
    s.path([p[0], p[1], p[2], p[3]])
    s.path([p[1], p[5], p[6], p[7], p[3]], { close: false })
    s.line(p[2], p[6])
    if (t.w) s.edge(t.w, p[0], p[1])
    if (t.d) s.edge(t.d, p[1], p[5])
    if (t.h) s.edge(t.h, p[3], p[0])
  } else if (d.form === 'wedge') {
    const raw = [p3(0, 0, 0), p3(w, 0, 0), p3(0, h, 0), p3(0, 0, deep), p3(w, 0, deep), p3(0, h, deep)]
    const f = fit(raw, s.w, s.h), p = raw.map((q) => f.at(q[0], q[1])), k = 10
    for (const [i, j] of [[0, 3], [3, 4], [3, 5]]) s.line(p[i], p[j], 'dash')
    s.path([p[0], p[1], p[2]])
    s.path([p[1], p[4], p[5], p[2]], { close: false })
    s.path([plus(p[0], [k, 0]), plus(p[0], [k, -k]), plus(p[0], [0, -k])], { ink: 'thin', close: false })
    if (t.w) s.edge(t.w, p[0], p[1])
    if (t.h) s.edge(t.h, p[2], p[0])
    if (t.d) s.edge(t.d, p[1], p[4])
    if (t.slant) s.beside(t.slant, p[1], p[2], [heading(p[1], p[2]) + 90, heading(p[1], p[2]) - 90])
  } else if (d.form === 'pyramid') {
    const raw = [p3(0, 0, 0), p3(w, 0, 0), p3(w, 0, deep), p3(0, 0, deep), p3(w / 2, h, deep / 2), p3(w / 2, 0, deep / 2), p3(w / 2, 0, 0)]
    const f = fit(raw, s.w, s.h), [a, b, c, e, top, mid, front] = raw.map((q) => f.at(q[0], q[1]))
    for (const [i, j] of [[a, e], [e, c], [e, top]]) s.line(i, j, 'dash')
    s.path([a, b, top])
    s.path([b, c, top], { close: false })
    if (t.h) { s.line(top, mid, 'dash'); s.bracket(t.h, [a[0], top[1]], [a[0], mid[1]], LEFT, 8) }
    if (t.slant) { s.line(top, front, 'mark'); s.beside(t.slant, top, front, [RIGHT, LEFT]) }
    if (t.w) s.edge(t.w, a, b)
    if (t.d) s.edge(t.d, b, c)
  } else if (d.form === 'cylinder') {
    const ry = 0.3, f = fit([[-w, -w * ry], [w, h + w * ry]], s.w, s.h), k = f.k, low = f.at(0, 0), high = f.at(0, h), r = w * k
    s.arc(low, [r, r * ry], 0, 180, { ink: 'dash' })
    s.arc(low, [r, r * ry], 180, 360)
    s.arc(high, [r, r * ry], 0, 360)
    s.line(f.at(-w, 0), f.at(-w, h))
    s.line(f.at(w, 0), f.at(w, h))
    s.dot(high, 2)
    s.line(high, f.at(w, h), 'mark')
    if (t.r) s.label(t.r, plus(high, [r / 2, -r * ry]), UP, { gap: 5 })
    if (t.h) s.label(t.h, f.at(w, h / 2), RIGHT, { gap: 6 })
  } else if (d.form === 'cone') {
    const ry = 0.3, f = fit([[-w, -w * ry], [w, h]], s.w, s.h), k = f.k, low = f.at(0, 0), tip = f.at(0, h), r = w * k
    // Where the sides touch the base's curve.
    const a = Math.asin(Math.min(0.9, (r * ry) / (h * k))), touch = (sign: number): XY => [low[0] + sign * r * Math.cos(a), low[1] - r * ry * Math.sin(a)], deg = (a * 180) / Math.PI
    s.arc(low, [r, r * ry], deg, 180 - deg, { ink: 'dash' })
    s.arc(low, [r, r * ry], 180 - deg, 360 + deg)
    s.line(touch(-1), tip)
    s.line(touch(1), tip)
    s.dot(low, 2)
    s.line(low, f.at(w, 0), t.h ? 'dash' : 'mark')
    if (t.h) { s.line(tip, low, 'dash'); s.bracket(t.h, [low[0] - r, tip[1]], [low[0] - r, low[1]], LEFT, 8) }
    if (t.slant) s.label(t.slant, between(touch(1), tip), [heading(touch(1), tip) - 90, RIGHT], { gap: 5 })
    if (t.r) s.label(t.r, plus(low, [r / 2, 0]), DOWN, { gap: 4, reach: 60 })
  } else {
    const half = d.form === 'hemisphere', r = Math.min(s.w / 2, half ? s.h / 1.3 : s.h / 2), c: XY = [0, 0], ry = 0.3
    s.arc(c, r, 0, half ? 180 : 360)
    s.arc(c, [r, r * ry], 0, 180, { ink: 'dash' })
    s.arc(c, [r, r * ry], 180, 360, { ink: half ? 'main' : 'thin' })
    s.dot(c, 2.5)
    s.line(c, [r, 0], 'mark')
    if (t.r) s.label(t.r, [r / 2, 0], [UP, 110], { gap: 5, reach: r })
  }
}

/** A chart's title under it, in two lines where one would be wider than the picture. */
function titled(s: Sketch, title: string, [x, y]: XY) {
  const words = title.split(' '), wide = (t: string) => textWidth(t, SMALL)
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]), longer = (c: readonly string[]) => Math.max(...c.map(wide))
  const lines = wide(title) > s.full && cuts.length ? cuts.reduce((a, b) => (longer(b) < longer(a) ? b : a)) : [title]
  lines.forEach((t, i) => s.label(t, [x, y + i * 17], DOWN, { gap: 6, size: SMALL, fixed: true }))
}
function chart(s: Sketch, d: Chart) {
  const right = s.w - 34
  if (d.form === 'dots') {
    const n = d.along.length, gap = Math.min(40, (s.w - 16) / n), most = Math.max(...d.values), up = Math.min(15, (s.h - 20) / most)
    s.line([0, 0], [gap * n, 0])
    d.along.forEach((x, i) => {
      const at = gap * (i + 0.5)
      s.line([at, 0], [at, 5], 'thin')
      s.label(x, [at, 5], DOWN, { gap: 4, fixed: true })
      for (let k = 0; k < d.values[i]; k++) s.dot([at, -up * (k + 0.65)], Math.min(5, up * 0.42))
    })
    titled(s, d.title, [(gap * n) / 2, 22])
    return
  }
  if (d.form === 'box') {
    const marks = d.along.map(Number), lo = marks[0], hi = marks.at(-1)!, x = (v: number) => 10 + ((v - lo) / (hi - lo)) * (s.w - 24)
    const [min, q1, mid, q3, max] = d.values.map(x), y = -44, k = 15
    s.line([0, 0], [s.w, 0])
    for (let i = 0; i <= (marks.length - 1) * TICKS_PER_LABEL; i++) {
      const at = x(lo + (i * (marks[1] - marks[0])) / TICKS_PER_LABEL), big = i % TICKS_PER_LABEL === 0
      s.line([at, big ? -8 : -5], [at, big ? 8 : 5], big ? 'main' : 'thin')
      if (big) s.label(d.along[i / TICKS_PER_LABEL], [at, 8], DOWN, { gap: 4, fixed: true })
    }
    // Faint lines down to the scale, so each of the five numbers can be read off it.
    for (const v of [min, q1, mid, q3, max]) s.line([v, y + k], [v, 0], 'soft')
    s.path([[q1, y - k], [q3, y - k], [q3, y + k], [q1, y + k]], { fill: 'shade' })
    s.line([mid, y - k], [mid, y + k])
    s.line([min, y], [q1, y])
    s.line([q3, y], [max, y])
    for (const v of [min, max]) s.line([v, y - 8], [v, y + 8])
    titled(s, d.title, [s.w / 2, 24])
    return
  }
  const step = d.step!, base = d.base ?? 0, lines = Math.ceil((Math.max(...d.values) - base) / step), up = (s.h - 40) / lines, y = (v: number) => -((v - base) / step) * up, n = d.values.length, wide = right / n
  for (let i = 0; i <= lines; i++) {
    s.line([0, -i * up], [right, -i * up], i ? 'soft' : 'main')
    if ((i || d.form !== 'histogram') && (lines <= 6 || i % 2 === 0)) s.label(whole(base + i * step), [0, -i * up], LEFT, { gap: 6, size: SMALL, fixed: true })
  }
  const mid = (i: number) => wide * (i + 0.5)
  if (d.form === 'trend') {
    s.path(d.values.map((v, i): XY => [mid(i), y(v)]), { ink: 'mark', close: false })
    d.values.forEach((v, i) => s.dot([mid(i), y(v)], 4.5))
  } else {
    const k = d.form === 'histogram' ? wide / 2 : wide * 0.32
    d.values.forEach((v, i) => { if (v - base) s.path([[mid(i) - k, 0], [mid(i) + k, 0], [mid(i) + k, y(v)], [mid(i) - k, y(v)]], { fill: 'shade' }) })
  }
  d.along.forEach((x, i) => s.label(x, [d.form === 'histogram' ? wide * i : mid(i), 0], DOWN, { gap: 5, size: SMALL, fixed: true }))
  titled(s, d.title, [right / 2, 20])
}

function draw(s: Sketch, d: Diagram) {
  switch (d.kind) {
    case 'line': return line(s, d)
    case 'grid': return graphed(d) ? plane(s, d) : grid(s, d)
    case 'tape': return tape(s, d)
    case 'angles': return angles(s, d)
    case 'protractor': return protractor(s, d)
    case 'parallels': return parallels(s, d)
    case 'triangle': return triangle(s, d)
    case 'flat': return flat(s, d)
    case 'combined': return combined(s, d)
    case 'circle': return circle(s, d)
    case 'solid': return solid(s, d)
    case 'chart': return chart(s, d)
    case 'table': return table(s, d)
    case 'figure': return figures().figure(s, d)
    case 'synthetic': return plotKit().layout(s, d)
    case 'turn': case 'polar': return turnKit().turn(s, d)
    case 'net': return netKit().draw(s, d)
    case 'unfold': case 'cut': case 'spin': return solidKit().draw(s, d)
    default: return chanceKit().draw(s, d)
  }
}

/** The tallest a picture gets above the keypad, and with nothing to type under it. */
export const TALL = 190, TALLEST = 290

/** The pictures in a choice of four: two to a row, or a number line each. */
export const SMALL_GRID = 124, SMALL_LINE = 224
export const smallWidth = (d: Diagram): number => (d.kind === 'line' ? SMALL_LINE : SMALL_GRID)

/** The finished picture: drawn as big as fits with its labels, in pixels for the narrowest phone. */
export function picture(d: Diagram, tall = TALL, full = WIDTH): Picture {
  for (let k = 1; ; k -= 0.05) {
    const s = new Sketch((full - 8) * k, (tall - 8) * k, full)
    draw(s, d)
    const p = s.finish()
    if ((p.w <= full && p.h <= tall) || k < 0.35) return p.w > full ? { ...p, crowded: [...p.crowded, 'too wide'] } : p
    // Labels keep their size, so it's too big by at least this many steps more: they needn't be drawn.
    if (d.kind === 'figure' || d.kind === 'grid') for (let over = Math.max((p.w - full) / (full - 8), (p.h - tall) / (tall - 8)) - 0.05; over > 0 && k > 0.4; over -= 0.05) k -= 0.05
  }
}
export { FONT }
