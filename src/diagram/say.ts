// A diagram in words: everything the picture shows and nothing it doesn't, for
// a screen reader. It's made from the same data as the drawing, so the two
// can't disagree. Where reading the picture is the point (how far along a line
// a point sits, how tall a bar is), the words count spaces instead of giving
// the number. The independent checkers answer from these words too, which shows
// they're enough.

import { dec, show } from '../gen/dec.ts'
import { frac, showFrac, toDec } from '../gen/frac.ts'
import { chanceKit, figures, netKit, plotKit, solidKit, turnKit } from './late.ts'
import { curveCrossings, meetings, pointsOn } from './plane.ts'
import type { At, Chart, Circle, Combined, Diagram, End, Grid, NumberLine, PlaneLine, Run, Solid, Tape } from './types.ts'

export const tickValue = (d: NumberLine, at: number) => frac(at * d.tick[0], d.tick[1])
/** The number written under a tick. */
export const tickText = (d: NumberLine, at: number): string => d.names?.[d.show.indexOf(at)] ?? (d.decimal ? show(toDec(tickValue(d, at))) : showFrac(tickValue(d, at)))
/** So many parts of π, `per` of them to one: "3π/2", "−π", "0". */
export const piText = (n: number, per: number): string => { const { p, q } = frac(n, per), k = p < 0n ? -p : p; return p === 0n ? '0' : `${p < 0n ? '−' : ''}${k === 1n ? '' : k}π${q === 1n ? '' : `/${q}`}` }
export const whole = (n: number): string => show(dec(n))

const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`
const named = (name?: string) => (name ? `Point ${name}` : 'The point')

function line(d: NumberLine): string {
  const at = [...d.show].sort((a, b) => a - b), name = (t: number) => tickText(d, t)
  const gaps = at.slice(1).map((t, i) => t - at[i]), out = ['A number line.']
  if (gaps.every((g) => g === gaps[0])) out.push(`The numbers on it are ${list(at.map(name))}, with ${count(gaps[0], 'equal space')} from each to the next.`)
  else out.push(...gaps.map((g, i) => `From ${name(at[i])} to ${name(at[i + 1])} is ${count(g, 'equal space')}.`))
  const past = [at[0] - d.from, d.to - at.at(-1)!]
  if (past[0] || past[1]) out.push(`It goes on ${list([...(past[0] ? [`${count(past[0], 'space')} to the left of ${name(at[0])}`] : []), ...(past[1] ? [`${count(past[1], 'space')} to the right of ${name(at.at(-1)!)}`] : [])])}.`)
  const from = (x: number) => at.findLast((t) => t <= x) ?? at[0]
  for (const p of d.points ?? []) {
    const near = from(p.at), off = p.at - near
    out.push(`${named(p.name)} is ${off === 0 ? `on ${name(near)}` : `${count(Math.abs(off), 'space')} to the ${off > 0 ? 'right' : 'left'} of ${name(near)}`}.`)
  }
  if (d.root !== undefined) {
    const x = (Math.sqrt(d.root) * d.tick[1]) / d.tick[0], near = from(x), low = Math.floor(x) - near
    out.push(`The point is between ${low} and ${low + 1} spaces to the right of ${name(near)}, closer to ${x - Math.floor(x) < 0.5 ? low : low + 1}.`)
  }
  const end = (t: number, open: boolean) => { const near = from(t), off = t - near; return `${open ? 'an open' : 'a filled'} circle ${off === 0 ? `on ${name(near)}` : `${count(Math.abs(off), 'space')} to the ${off > 0 ? 'right' : 'left'} of ${name(near)}`}` }
  for (const [i, x] of (d.spans ?? []).entries()) {
    const open = x.open ?? [], lo = x.from === undefined ? null : end(x.from, open.includes('from')), hi = x.to === undefined ? null : end(x.to, open.includes('to'))
    out.push(`${i ? 'It is also' : 'The line is'} shaded ${lo && hi ? `from ${lo} to ${hi}` : lo ? `from ${lo} all the way to the right` : hi ? `from ${hi} all the way to the left` : 'from end to end'}.`)
  }
  return out.join(' ')
}

function where(x: number, y: number): string {
  const across = x === 0 ? '' : `${count(Math.abs(x), 'square')} ${x > 0 ? 'right' : 'left'} of the origin`
  const up = y === 0 ? '' : `${count(Math.abs(y), 'square')} ${y > 0 ? 'up' : 'down'}`
  return !across && !up ? 'at the origin' : !up ? `${across}, level with it` : !across ? `${up} from the origin, straight ${y > 0 ? 'above' : 'below'} it` : `${across} and ${up}`
}
function grid(d: Grid): string {
  const [wx, wy] = d.worth ?? [1, 1], out = [`A coordinate grid. Each square is ${d.pi ? piText(1, d.pi) : whole(wx)} across and ${whole(wy)} up.`], along = (x: number) => (d.pi ? piText(x, d.pi) : whole(x * wx))
  out.push(`It runs from ${along(d.x[0])} to ${along(d.x[1])} across and from ${whole(d.y[0] * wy)} to ${whole(d.y[1] * wy)} up.`)
  if (d.axes) out.push(`The axis across is named ${d.axes[0]} and the axis up is named ${d.axes[1]}.`)
  if (d.through) out.push('A straight line starts at the origin.')
  for (const p of d.points ?? []) out.push(`${!p.name && d.axes && d.points!.length > 1 ? 'A point' : named(p.name)} is ${d.through ? 'on the line, ' : ''}${where(p.x, p.y)}.`)
  return [...out, ...(d.shapes ? figures().shapeWords(d) : []), ...graphs(d), ...(d.plots ? plotKit().words(d, place) : []), ...(d.waves || d.conics || d.arrows ? turnKit().words(d, place) : [])].join(' ')
}

const place = ([x, y]: At) => where(x, y)
/** Grid points, each once, left to right. */
const through = (ps: readonly At[]): string => ps.filter((p, i) => !ps.slice(0, i).some((q) => q[0] === p[0] && q[1] === p[1])).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(place).join('; ')
/** A line by the grid points it goes through: two, and any it shares with another graph. The drawing doesn't mark them, any more than it marks the rest. */
function lineWords(l: PlaneLine, d: Grid, shared: readonly At[]): string {
  const kind = l.dash ? 'dashed' : d.shade || d.lines!.some((x) => x.dash) ? 'solid' : '', two: At[] = [l.a, l.b]
  // When a shared point is one of the two, one more keeps it from standing out.
  const more = shared.some((p) => two.some((q) => p[0] === q[0] && p[1] === q[1])) ? pointsOn(d, l).filter((p) => !shared.concat(two).some((q) => p[0] === q[0] && p[1] === q[1])).slice(0, 1) : []
  return `${l.name ? `Line ${l.name}${kind ? `, ${kind},` : ''}` : `A ${kind ? `${kind} ` : ''}straight line`} goes through these grid points: ${through([...two, ...shared, ...more])}.`
}
/** A straight piece in few words, its places in squares from the origin. */
function briefRun(r: Run, name: string): string {
  const at = ([x, y]: At) => `${x ? `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}` : '0 across'} and ${Math.abs(y)} ${y < 0 ? 'down' : 'up'}`, [first, last] = r.ends, circle = (e: End) => (e === 'open' ? 'an open circle' : 'a filled circle')
  return `${name} ${[first === 'on' ? `comes in past the edge through ${at(r.at[0])}` : `starts at ${circle(first)} at ${at(r.at[0])}`, ...r.at.slice(1, -1).map((p) => `turns at ${at(p)}`), last === 'on' ? `goes on past the edge through ${at(r.at.at(-1)!)}` : `ends at ${circle(last)} at ${at(r.at.at(-1)!)}`].join('; ')}.`
}
function runWords(r: Run, name: string): string {
  if (r.smooth) {
    const turns = (i: number) => (r.at[i][1] - r.at[i - 1][1]) * (r.at[i + 1][1] - r.at[i][1]) < 0, at = ([x, y]: At) => `${x ? `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}` : '0 across'} and ${Math.abs(y)} ${y < 0 ? 'down' : 'up'}`
    const end = (e: End, p: At, first: boolean) => (e === 'on' ? (first ? `comes in from past the edge, with an arrow, at ${at(p)}` : `goes on past the edge, with an arrow, at ${at(p)}`) : `${first ? 'starts' : 'ends'} at ${e === 'open' ? 'an open' : 'a filled'} circle, ${at(p)}`)
    return `A smooth curve, its places counted in squares from the origin: ${[end(r.ends[0], r.at[0], true), ...r.at.slice(1, -1).map((p, i) => `${turns(i + 1) ? 'turns at' : 'goes through'} ${at(p)}`), end(r.ends[1], r.at.at(-1)!, false)].join('; ')}.`
  }
  const circle = (e: 'dot' | 'open') => (e === 'open' ? 'an open circle' : 'a filled circle'), [first, last] = r.ends
  return `${name} ${[
    first === 'on' ? `comes in from past the edge, with an arrow, in a straight line through the grid point ${place(r.at[0])}` : `starts at ${circle(first)} ${place(r.at[0])}`,
    ...r.at.slice(1, -1).map((p) => `turns at the grid point ${place(p)}`),
    last === 'on' ? `goes on past the edge, with an arrow, in a straight line through the grid point ${place(r.at.at(-1)!)}` : `ends at ${circle(last)} ${place(r.at.at(-1)!)}`,
  ].join('; ')}.`
}
/** What's graphed on a grid. Where two graphs meet isn't said, since that's what a question asks: each one's list has the point in it, to be found. */
function graphs(d: Grid): string[] {
  const { lines = [], shade = [], runs = [], curve } = d, meet = shade.length || d.plots ? [] : meetings(d), out = lines.map((l) => lineWords(l, d, meet))
  if (shade.length) {
    const side = { above: 'above', below: 'below', left: 'to the left of', right: 'to the right of' } as const
    out.push(`The part ${shade.map(([i, s]) => `${side[s]} ${lines[i].name ? `line ${lines[i].name}` : 'the line'}`).join(' and ')} is shaded.`)
  }
  if (d.brief) out.push(`Straight lines, their places in squares from the origin.`)
  out.push(...runs.map((r, i) => (d.brief ? briefRun : runWords)(r, runs.length > 1 ? `Piece ${i + 1}` : 'The graph')))
  if (curve) {
    const up = curve.a > 0, turn: At = [curve.h, curve.k], more = curveCrossings(d, lines.length ? 1 : 2).concat(meet).filter((p) => p[0] !== turn[0])
    out.push(`A curve shaped like a U${up ? '' : ' turned upside down'} has its ${up ? 'lowest' : 'highest'} point ${place(turn)}. It also goes through these grid points: ${through(more)}. It goes on ${up ? 'up' : 'down'} past the edge on both sides, with arrows.`)
  }
  return out
}

function tape(d: Tape): string {
  if (d.rows.length === 1) {
    const r = d.rows[0]
    return [`A bar cut into ${count(r.boxes, 'equal box', 'equal boxes')}${r.shaded === undefined ? '' : `, ${r.shaded} of them shaded`}.`, ...(r.whole ? [`The whole bar is ${r.whole}.`] : []), ...(r.part ? [`The shaded part is ${r.part}.`] : [])].join(' ')
  }
  return ['Two bars made of boxes that are all the same size.', ...d.rows.map((r) => `${r.name}: ${count(r.boxes, 'box', 'boxes')}${r.whole ? `, ${r.whole} in all` : ''}.`),
    ...(d.total ? [`Both bars together: ${d.total}.`] : []), ...(d.more ? [`The longer bar has ${d.more} more.`] : [])].join(' ')
}

/** A label in words, where a missing one is what's asked for. */
export const mark = (t: string | null | undefined): string => (t === null || t === undefined ? 'not labeled' : t === '?' ? 'marked ?' : t)

function solid(d: Solid): string {
  const t = d.texts, parts = (xs: [string, string | undefined][]) => list(xs.filter(([, v]) => v !== undefined).map(([k, v]) => `${k} ${mark(v)}`))
  switch (d.form) {
    case 'box': return `A box. ${parts([['Its width is', t.w], ['its height is', t.h], ['its depth is', t.d]])}.`
    case 'wedge': return `A prism with a right triangle at each end. The triangle’s two short sides are ${mark(t.w)} and ${mark(t.h)}${t.slant ? `, and its long side is ${mark(t.slant)}` : ''}. The prism’s length is ${mark(t.d)}.`
    case 'pyramid': return `A pyramid with a rectangle for its base and its point over the middle. ${parts([['The base’s width is', t.w], ['its depth is', t.d], ['the pyramid’s height is', t.h], ['the slant height, up the middle of the front face, is', t.slant]])}.`
    case 'cylinder': return `A cylinder. ${parts([['Its radius is', t.r], ['its height is', t.h]])}.`
    case 'cone': return `A cone. ${parts([['Its radius is', t.r], ['its height is', t.h], ['its slant height, from the point down to the edge, is', t.slant]])}.`
    case 'sphere': return `A sphere. ${parts([['Its radius is', t.r]])}.`
    case 'hemisphere': return `A half sphere, flat side down. ${parts([['Its radius is', t.r]])}.`
  }
}

function combined(d: Combined): string {
  const u = (n: number) => `${whole(n)} ${d.unit}`, { w, h, a = 0, b = 0 } = d
  switch (d.form) {
    case 'L': return `An L shape, a rectangle with its top right corner cut away. All corners are square. The bottom is ${u(w)}, the left side is ${u(h)}, the top is ${u(w - a)} and the right side is ${u(h - b)}. The two sides at the cut are not labeled.`
    case 'roof': return `A rectangle with a triangle on top of it. The rectangle is ${u(w)} wide and ${u(h)} tall. The triangle is as wide as the rectangle, and its height is ${u(b)}.`
    case 'hole': return `A shaded rectangle with a smaller rectangle cut out of it. The big one is ${u(w)} wide and ${u(h)} tall. The one cut out is ${u(a)} wide and ${u(b)} tall.`
    case 'cap': return `A rectangle with a half circle on its right side. The rectangle is ${u(w)} wide and ${u(h)} tall. The half circle is as wide as the rectangle is tall.`
  }
}

function circle(d: Circle): string {
  return ['A circle.', ...(d.radius ? [`Its radius is ${mark(d.radius)}.`] : []), ...(d.diameter ? [`Its diameter is ${mark(d.diameter)}.`] : []),
    ...(d.slice !== undefined ? [`A slice of it is shaded. The slice’s angle is ${mark(d.angle)}${d.arc ? ` and its curved edge is ${mark(d.arc)}` : ''}.`] : [])].join(' ')
}

/** "3 spaces", "4 and a half spaces", for a height on a scale. */
const height = (v: number, step: number): string => {
  const n = v / step, full = Math.floor(n)
  return n === full ? count(full, 'space') : full === 0 ? 'half a space' : `${full} and a half spaces`
}
/** Where a value sits on a scale of labeled numbers, a tick at a time. */
export const TICKS_PER_LABEL = 5
export function onScale(d: Chart, v: number): string {
  const marks = d.along.map(Number), each = (marks[1] - marks[0]) / TICKS_PER_LABEL, near = marks.findLast((m) => m <= v)!
  return v === near ? `on ${whole(near)}` : `${count((v - near) / each, 'tick')} past ${whole(near)}`
}

function chart(d: Chart): string {
  const base = d.base ?? 0, up = d.step ? `The lines across it are ${whole(d.step)} apart, starting from ${whole(base)}.` : ''
  switch (d.form) {
    case 'bars': return `A bar chart: ${d.title}. ${up} The bars reach up: ${d.along.map((n, i) => `${n}, ${height(d.values[i] - base, d.step!)}`).join('; ')}.`
    case 'trend': return `A line graph: ${d.title}. ${up} The points are up: ${d.along.map((n, i) => `${n}, ${height(d.values[i] - base, d.step!)}`).join('; ')}.`
    case 'dots': return `A dot plot: ${d.title}. The dots stacked over each number: ${d.along.map((n, i) => `${n} has ${d.values[i] || 'none'}`).join('; ')}.`
    case 'histogram': return `A histogram: ${d.title}. ${up} The bars reach up: ${d.values.map((v, i) => `${d.along[i]} to ${d.along[i + 1]}, ${height(v, d.step!)}`).join('; ')}.`
    case 'box': {
      const [min, q1, mid, q3, max] = d.values.map((v) => onScale(d, v))
      return `A box plot: ${d.title}. The scale has ${list(d.along)} on it, with ${TICKS_PER_LABEL} equal spaces from each to the next. The left whisker ends ${min}. The box starts ${q1} and ends ${q3}, with a line inside it ${mid}. The right whisker ends ${max}.`
    }
  }
}

export function say(d: Diagram): string {
  switch (d.kind) {
    case 'line': return line(d)
    case 'grid': return grid(d)
    case 'tape': return tape(d)
    case 'angles': {
      const each = d.texts.map(mark)
      if (d.make === 'open') return `Two rays from one point. The angle between them is ${each[0]}.`
      if (d.make === 'cross') return `Two straight lines cross. The four angles, counterclockwise around the crossing: ${each.join('; ')}.`
      if (d.make === 'around') return `${d.sizes.length} rays from one point, going all the way around it. The angles between them, counterclockwise: ${each.join('; ')}.`
      return `${d.make === 'right' ? 'A right angle, marked with a square corner,' : 'A straight line'} split into ${d.sizes.length} angles by ${d.sizes.length === 2 ? 'a ray' : `${d.sizes.length - 1} rays`} from ${d.make === 'right' ? 'its corner' : 'a point on it'}. The angles, counterclockwise: ${each.join('; ')}.`
    }
    case 'protractor': return `An angle on a protractor. Its scale runs from 0 to 180, with a tick every 5 and a number every 30. ${d.sides.map((v, i) => `${i ? 'The other' : 'One side'} crosses the scale ${v % 30 ? `${count((v % 30) / 5, 'tick')} past ${v - (v % 30)}` : `on ${v}`}.`).join(' ')} The angle between them is marked ?.`
    case 'parallels': return `Two parallel lines, one above the other, both crossed by a third line that ${d.slant < 90 ? 'rises' : 'falls'} to the right. ${d.marks.map((m) => `At the ${m.line} crossing, the angle ${m.corner} is ${mark(m.text)}.`).join(' ')}`
    case 'triangle': {
      const [a, b, c] = d.texts.map(mark)
      return `A triangle. The angle at the left is ${a}, the one at the right is ${b} and the one at the top is ${c}.${d.outside ? ` The bottom side carries on past the right corner, and the angle outside the triangle there is ${mark(d.outside)}.` : ''}`
    }
    case 'flat': {
      const t = d.texts
      if (d.shape === 'rectangle') return `A rectangle. Its width is ${mark(t.base)} and its height is ${mark(t.height)}.`
      const side = t.side ? `, and its slanted side is ${mark(t.side)}` : ''
      if (d.shape === 'trapezoid') return `A trapezoid. Its two parallel sides are ${mark(t.top)} and ${mark(t.base)}, and its height is ${mark(t.height)}${side}.`
      return `A ${d.shape}. Its base is ${mark(t.base)} and its height, a dashed line square to the base, is ${mark(t.height)}${side}.`
    }
    case 'combined': return combined(d)
    case 'circle': return circle(d)
    case 'solid': return solid(d)
    case 'chart': return chart(d)
    case 'table': return `A table. ${d.rows.map((r) => `The ${r.name} row: ${r.cells.join(', ')}.`).join(' ')}`
    case 'figure': return figures().figureWords(d)
    case 'synthetic': return plotKit().layoutWords(d)
    case 'turn': case 'polar': return turnKit().turnWords(d)
    case 'net': return netKit().words(d)
    case 'unfold': case 'cut': case 'spin': return solidKit().words(d)
    default: return chanceKit().words(d)
  }
}

interface Pictured { prompt: string; diagram?: Diagram; answer?: { kind: string; options?: readonly { text: string; graph?: Diagram }[] } }
/** Everything a question's pictures say: its own, or each of the ones to choose from by name. */
export const wordsOf = (p: Omit<Pictured, 'prompt'>): string => [
  ...(p.diagram ? [say(p.diagram)] : []), ...(p.answer?.options ?? []).flatMap((o) => (o.graph ? [`${o.text}: ${say(o.graph)}`] : [])),
].join(' ')
/** What tells one question from another: its words, and its picture's. */
export const askedAs = (p: Pictured): string => { const seen = wordsOf(p); return seen ? `${p.prompt} ${seen}` : p.prompt }
