// Strand 19, first part: moving shapes on a grid. Slides, reflections, turns,
// scaling from a point, one move after another, and the moves that leave a
// shape looking the same.

import {
  addOn, apart, choice, frac, gcd, grid, inField, lopsided, m, N, neg, over, pt, showFrac, signed, SMALL_FIELD, skill, str, sum, three, until,
  type At, type Ask, type FullMaker, type Grid, type Problem, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

const at = (v: Vals): At => [v.x, v.y]
const big = (p: At, most = 12): boolean => p.every((c) => Math.abs(c) <= most)
const same = (p: At, q: At): boolean => p[0] === q[0] && p[1] === q[1]
/** "3 right and 5 down"; one of them alone when the other is 0. */
const step = (dx: number, dy: number): string => [dx ? `${Math.abs(dx)} ${dx > 0 ? 'right' : 'left'}` : '', dy ? `${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}` : ''].filter(Boolean).join(' and ')
/** "−3 + 5 = 2", marked. */
const plus = (a: number, b: number): string => m(`${N(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(a + b)}`)
const pair = (text: string, form: 'pair' = 'pair') => ({ text, form, letters: 'xy' }) as const
/** Wrong points, without the ones that happen to be the right one. */
const points = (right: At, all: readonly (readonly [At, string])[]): Wrong[] => all.filter(([p]) => !same(p, right)).map(([p, note]) => [pt(...p), note])
/** The same for a point tapped on the grid. */
const taps = (right: At, all: readonly (readonly [At, string])[]): Wrong[] => all.filter(([p]) => !same(p, right)).map(([p, note]) => [p, note])
const dot = (x: number, y: number, name = 'P') => ({ x, y, name })

type Move = (p: At) => At
const slide = (dx: number, dy: number): Move => ([x, y]) => [x + dx, y + dy]
/** Reflections, by the line's name. */
const overX = (k: number): Move => ([x, y]) => [2 * k - x, y], overY = (k: number): Move => ([x, y]) => [x, 2 * k - y]
const swap: Move = ([x, y]) => [y, x], antiswap: Move = ([x, y]) => [0 - y, 0 - x]
/** A turn of so many quarters counterclockwise about a center. */
const turn = (quarters: number, [h, k]: At = [0, 0]): Move => ([x, y]) => { let [u, v] = [x - h, y - k]; for (let i = 0; i < ((quarters % 4) + 4) % 4; i++) [u, v] = [0 - v, u]; return [h + u, k + v] }
const scale = (n: number, d: number, [h, k]: At = [0, 0]): Move => ([x, y]) => [h + ((x - h) * n) / d, k + ((y - k) * n) / d]
/** Whether a point is a corner of a drawn shape. Asked about one that is, someone could read the answer off. */
const onCorner = (p: At, ...shapes: (readonly At[])[]): boolean => shapes.flat().some((c) => same(p, c))
const clean = (p: At): At => [p[0] + 0, p[1] + 0]
const go = (ps: readonly At[], f: Move): At[] => ps.map((p) => clean(f(p)))

/** A triangle dashed and where it went, solid; for one of four small graphs. */
const before = (from: readonly At[], to: readonly At[], more: Partial<Grid> = {}): Grid | null => (inField(to, SMALL_FIELD) ? grid({ shapes: [{ at: [...from], dash: true }, { at: [...to] }], ...more }, SMALL_FIELD) : null)
/** Four graphs of one triangle: the right move, and three that someone could take for it. */
function pickMove(r: R, q: string, v: Ask['v'], right: Move, wrong: readonly (readonly [Move, string])[], more: Partial<Grid> = {}, seen: (from: readonly At[], to: readonly At[]) => boolean = (f, t) => apart(f, t, 0)): Ask | null {
  const from = lopsided(r, 5, 3), to = go(from, right), good = before(from, to, more)
  if (!good || !seen(from, to)) return null
  const others = three(good, r.shuffle(wrong.map(([f, why]) => ({ graph: before(from, go(from, f), more), why }))))
  return others && { q, v: { ...v, from: from.map((p) => p.join(' ')) }, right: { graph: good, why: 'Every corner lands where the move sends it.' }, wrong: others }
}
const corner = (p: Problem): At => (p.params.from as string[])[0].split(' ').map(Number) as At
const picked = (p: Problem, how: string, to: At): string[] => [how, `Follow one corner. The dashed one at ${m(pt(...corner(p)))} goes to ${m(pt(...to))}.`, `The graph with a corner there, and the other two to match, is ${choice(p)}.`]

// ---------- 19.01 Translations ----------

const slid = (v: Vals): string[] => [`Right adds to x and left takes away. Up adds to y and down takes away.`, `${v.dx ? `The x: ${plus(v.x, v.dx)}` : `The x stays ${N(v.x)}`}. ${v.dy ? `The y: ${plus(v.y, v.dy)}` : `The y stays ${N(v.y)}`}.`]
const slideSlips = (v: Vals): [At, string][] => [[[v.x - v.dx, v.y - v.dy], 'That goes the opposite way. Right and up add; left and down take away.'], [[v.x + v.dy, v.y + v.dx], 'Those are swapped. Left and right change x, and up and down change y.'], [[v.x - v.dx, v.y + v.dy], 'Check the x: right adds, and left takes away.'], [[v.x + v.dx, v.y - v.dy], 'Check the y: up adds, and down takes away.']]
const S1901 = skill('ma.s19.01',
  'Sliding a shape without turning or changing it.',
  'A translation slides every point the same way and the same distance. Moving right adds to x, and left takes away. Moving up adds to y, and down takes away. So 3 left and 5 up sends (4, 1) to (4 − 3, 1 + 5), which is (1, 6). As a rule, that’s written: (x, y) goes to (x − 3, y + 5).',
  [
    {
      kind: 'move', at: [6, 0, 0],
      make(r) { const [x, y, dx, dy] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), signed(r, 1, 9), signed(r, 1, 9)]; return Math.abs(v[2]) !== Math.abs(v[3]) && big([v[0] + v[2], v[1] + v[3]]) ? v : null }); return { q: `The point ${m(pt(x, y))} slides ${step(dx, dy)}. What point does it land on?`, v: { x, y, dx, dy }, ...pair(pt(x + dx, y + dy)) } },
      steps: (v) => [...slid(v), `It lands on ${m(pt(v.x + v.dx, v.y + v.dy))}.`],
      slips: (v) => points([v.x + v.dx, v.y + v.dy], slideSlips(v)),
    },
    {
      kind: 'mark', at: [4, 0, 0], tight: true,
      make(r) { const [x, y, dx, dy] = until(() => { const v = [signed(r, 0, 5), signed(r, 0, 5), signed(r, 1, 8), signed(r, 1, 8)]; return Math.abs(v[2]) !== Math.abs(v[3]) && inField([[v[0] + v[2], v[1] + v[3]]]) ? v : null }); return { q: `Mark where point P lands when it slides ${step(dx, dy)}.`, v: { x, y, dx, dy }, fig: grid({ points: [dot(x, y)] }), spot: [x + dx, y + dy] } },
      steps: (v) => [`Start at P, ${m(pt(v.x, v.y))}, and count squares: ${step(v.dx, v.dy)}.`, `That’s ${m(pt(v.x + v.dx, v.y + v.dy))}.`],
      slips: (v) => taps([v.x + v.dx, v.y + v.dy], slideSlips(v)),
    },
    {
      kind: 'rule', at: [0, 4, 0],
      make(r) { const [x, y, dx, dy] = until(() => { const v = [signed(r, 1, 9), signed(r, 1, 9), signed(r, 1, 9), signed(r, 1, 9)]; return v[2] !== v[3] && big([v[0] + v[2], v[1] + v[3]], 15) ? v : null }); return { q: `A slide sends every ${m('(x, y)')} to ${m(`(${sum([[1, 'x'], [dx, '']])}, ${sum([[1, 'y'], [dy, '']])})`)}. What point does ${m(pt(x, y))} go to?`, v: { x, y, dx, dy }, ...pair(pt(x + dx, y + dy)) } },
      steps: (v) => ['Put the point’s own numbers in for x and y.', `The x: ${plus(v.x, v.dx)}. The y: ${plus(v.y, v.dy)}.`, `It goes to ${m(pt(v.x + v.dx, v.y + v.dy))}.`],
      slips: (v) => points([v.x + v.dx, v.y + v.dy], slideSlips(v).map(([p, n], i) => [p, i ? n : 'Check both signs: do what the rule says to each number.'])),
    },
    {
      kind: 'back', at: [0, 3, 0],
      make(r) { const [x, y, dx, dy] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), signed(r, 1, 9), signed(r, 1, 9)]; return Math.abs(v[2]) !== Math.abs(v[3]) && big([v[0] + v[2], v[1] + v[3]]) ? v : null }); return { q: `After sliding ${step(dx, dy)}, a point is at ${m(pt(x + dx, y + dy))}. What point did it start from?`, v: { x, y, dx, dy }, ...pair(pt(x, y)) } },
      steps: (v) => [`Undo the slide: go ${step(-v.dx, -v.dy)} from where it ended.`, `The x: ${plus(v.x + v.dx, -v.dx)}. The y: ${plus(v.y + v.dy, -v.dy)}.`, `It started from ${m(pt(v.x, v.y))}.`],
      slips: (v) => points([v.x, v.y], [[[v.x + 2 * v.dx, v.y + 2 * v.dy], 'That slides it again. Go back the opposite way.'], [[v.x + 2 * v.dx, v.y], 'The y is right. Undo the x the same way.'], [[v.x, v.y + 2 * v.dy], 'The x is right. Undo the y the same way.']]),
    },
    {
      kind: 'seen', at: [0, 4, 4], tight: true,
      make(r) { const [from, dx, dy] = until(() => { const f = lopsided(r, 6, 4), dx = signed(r, 0, 9), dy = signed(r, 0, 9), t = go(f, slide(dx, dy)); return dx && dy && inField(t) && apart(f, t) ? [f, dx, dy] : null }), [x, y] = until(() => { const p = [signed(r, 1, 9), signed(r, 1, 9)]; return big([p[0] + dx, p[1] + dy]) && !onCorner(p as At, from, go(from, slide(dx, dy))) ? p : null }); return { q: `One slide takes ABC to DEF, A to D. What point does it take ${m(pt(x, y))} to?`, v: { x, y, dx, dy, ax: from[0][0], ay: from[0][1] }, fig: grid({ shapes: [{ at: from, names: 'ABC', dash: true }, { at: go(from, slide(dx, dy)), names: 'DEF' }] }), ...pair(pt(x + dx, y + dy)) } },
      steps: (v) => [`Count from A, at ${m(pt(v.ax, v.ay))}, to D, at ${m(pt(v.ax + v.dx, v.ay + v.dy))}: ${step(v.dx, v.dy)}.`, 'Every point makes that same slide.', `The x: ${plus(v.x, v.dx)}. The y: ${plus(v.y, v.dy)}.`, `It goes to ${m(pt(v.x + v.dx, v.y + v.dy))}.`],
      slips: (v) => points([v.x + v.dx, v.y + v.dy], slideSlips(v).map(([p, n], i) => [p, i ? n : 'That slides from DEF back to ABC. It goes from A to D.'])),
    },
    {
      kind: 'graphs', at: [0, 0, 6],
      make: (r) => until(() => { const dx = signed(r, 1, 6), dy = signed(r, 1, 6); return Math.abs(dx) === Math.abs(dy) ? null : pickMove(r, `The dashed triangle slides ${step(dx, dy)}. Which graph shows where it lands?`, { dx, dy }, slide(dx, dy), [[slide(-dx, dy), `This one goes ${step(-dx, dy)}.`], [slide(dx, -dy), `This one goes ${step(dx, -dy)}.`], [slide(-dx, -dy), 'This one goes the opposite way.'], [slide(dy, dx), 'This one swaps the two distances.'], [slide(dx, 0), 'This one goes across and leaves out the up or down part.']].map(([f, w]) => [f, w] as [Move, string])) }),
      steps: (v, p) => picked(p, `Every corner goes ${step(v.dx, v.dy)}.`, slide(v.dx, v.dy)(corner(p))),
    },
  ])

// ---------- 19.02 Reflections ----------

/** A mirror line: x = k, y = k, y = x or y = −x. */
type Mirror = readonly ['x' | 'y' | 'swap' | 'anti', number]
const flip = ([w, k]: Mirror): Move => (w === 'x' ? overX(k) : w === 'y' ? overY(k) : w === 'swap' ? swap : antiswap)
const lineOf = ([w, k]: Mirror): string => (w === 'x' ? `x = ${N(k)}` : w === 'y' ? `y = ${N(k)}` : w === 'swap' ? 'y = x' : 'y = −x')
const called = (l: Mirror): string => (l[0] === 'x' && !l[1] ? 'the y-axis' : l[0] === 'y' && !l[1] ? 'the x-axis' : `the line ${m(lineOf(l))}`)
const mirrorIn = (v: Vals, p: Problem): Mirror => [str(p, 'w') as Mirror[0], v.k]
const flipped = (v: Vals, p: Problem): string[] => {
  const l = mirrorIn(v, p), [x, y] = at(v), [u, w] = clean(flip(l)([x, y]))
  if (l[0] === 'swap') return ['The line `y = x` swaps the two coordinates: what was across is now up.', `So ${m(pt(x, y))} goes to ${m(pt(u, w))}.`]
  if (l[0] === 'anti') return ['The line `y = −x` swaps the two coordinates and changes both signs.', `Swapped, ${m(pt(x, y))} is ${m(pt(y, x))}. With both signs changed, it’s ${m(pt(u, w))}.`]
  const up = l[0] === 'x', a = up ? x : y, d = l[1] - a
  if (!l[1]) return [`Reflecting over ${called(l)} goes straight ${up ? 'across' : 'up or down'}, so the ${up ? 'y' : 'x'} stays the same.`, `The ${up ? 'x' : 'y'} ends up as far on the other side of 0: ${N(a)} becomes ${N(-a + 0)}.`, `It lands on ${m(pt(u, w))}.`]
  return [`The mirror ${m(lineOf(l))} is ${up ? 'upright, so the y' : 'flat, so the x'} stays the same.`, `From ${N(a)} to ${N(l[1])} is ${Math.abs(d)}. The image is just as far past the mirror: ${plus(l[1], d)}.`, `It lands on ${m(pt(u, w))}.`]
}
const flipSlips = (v: Vals, p: Problem): [At, string][] => {
  const l = mirrorIn(v, p), [x, y] = at(v), k = l[1]
  if (l[0] === 'swap') return [[[-y, -x], 'That’s the line `y = −x`. Over `y = x`, the numbers swap and keep their signs.'], [[-x, y], 'That’s over the y-axis. The line `y = x` swaps the two numbers.'], [[x, -y], 'That’s over the x-axis. The line `y = x` swaps the two numbers.'], [[-x, -y], 'That’s a half turn. The line `y = x` swaps the two numbers.']]
  if (l[0] === 'anti') return [[[y, x], 'The swap is right. Over `y = −x`, both signs change too.'], [[-x, -y], 'That changes the signs only. The two numbers swap too.'], [[-y, x], 'Both signs change, not one.'], [[y, -x], 'Both signs change, not one.']]
  const up = l[0] === 'x'
  return k ? [[up ? [-x, y] : [x, -y], `That’s over ${up ? 'the y-axis' : 'the x-axis'}. This mirror is at ${N(k)}.`], [up ? [x, 2 * k - y] : [2 * k - x, y], `${up ? 'An upright mirror changes the x' : 'A flat mirror changes the y'}, not the ${up ? 'y' : 'x'}.`], [up ? [k, y] : [x, k], 'That stops on the mirror. Go just as far again on the other side.'], [up ? [x - 2 * (k - x), y] : [x, y - 2 * (k - y)], 'That goes away from the mirror. Cross it.']]
    : [[up ? [x, -y] : [-x, y], `That’s over ${up ? 'the x-axis' : 'the y-axis'}. Reflecting over ${called(l)} changes the ${up ? 'x' : 'y'}.`], [[-x, -y], 'That changes both signs. Only one coordinate crosses the mirror.'], [[y, x], 'That swaps the numbers. A reflection over an axis changes one sign.']]
}
const flipAsk = (r: R, l: Mirror, most = 9): Ask => { const [x, y] = until(() => { const p: At = [signed(r, 1, most), signed(r, 1, most)], q = flip(l)(p); return Math.abs(p[0]) !== Math.abs(p[1]) && !same(p, q) && big(q, 15) ? p : null }); return { q: `What point does ${m(pt(x, y))} land on when it’s reflected over ${called(l)}?`, v: { x, y, w: l[0], k: l[1] }, ...pair(pt(...clean(flip(l)([x, y])))) } }
const drawnMirror = (l: Mirror): Partial<Grid> => ({ lines: [{ a: l[0] === 'x' ? [l[1], 0] : l[0] === 'y' ? [0, l[1]] : [0, 0], b: l[0] === 'x' ? [l[1], 1] : l[0] === 'y' ? [1, l[1]] : l[0] === 'swap' ? [1, 1] : [1, -1], dash: true }] })
const mirrorSlips = (v: Vals, p: Problem): Wrong[] => (p.answer.kind === 'spot' ? taps(clean(flip(mirrorIn(v, p))(at(v))), flipSlips(v, p)) : points(clean(flip(mirrorIn(v, p))(at(v))), flipSlips(v, p)))
const S1902 = skill('ma.s19.02',
  'Flipping a shape over a line, as in a mirror.',
  'A reflection puts each point straight across the mirror line, as far on the other side. Over the x-axis, y changes sign: (3, 5) goes to (3, −5). Over the y-axis, x does: (−3, 5). Over y = x, the numbers swap: (5, 3). Over y = −x, they swap and both change sign: (−5, −3). For a mirror like x = 2, count squares.',
  [
    { kind: 'axis', at: [6, 0, 0], make: (r) => flipAsk(r, [r.pick(['x', 'y'] as const), 0]), steps: flipped, slips: mirrorSlips },
    {
      kind: 'mark', at: [4, 0, 0], tight: true,
      make(r) { const l: Mirror = [r.pick(['x', 'y'] as const), r.pick([0, 0, 1, -1, 2, -2])], [x, y] = until(() => { const p: At = [signed(r, 0, 6), signed(r, 0, 6)], q = clean(flip(l)(p)); return !same(p, q) && inField([q]) && p[0] !== 0 && p[1] !== 0 ? p : null }); return { q: `Mark where point P lands when it’s reflected over ${l[1] ? 'the dashed line' : called(l)}.`, v: { x, y, w: l[0], k: l[1] }, fig: grid({ points: [dot(x, y)], ...(l[1] ? drawnMirror(l) : {}) }), spot: clean(flip(l)([x, y])) } },
      steps(v, p) { const l = mirrorIn(v, p), up = l[0] === 'x', d = Math.abs(v.k - (up ? v.x : v.y)); return [`Go straight ${up ? 'across' : 'up or down'} from P to ${v.k ? 'the dashed line' : called(l)}: ${d} square${d === 1 ? '' : 's'}.`, 'Go the same number past it.', `That’s ${m(pt(...clean(flip(l)(at(v)))))}.`] },
      slips: mirrorSlips,
    },
    { kind: 'other lines', at: [0, 5, 0], make: (r) => flipAsk(r, [r.pick(['x', 'y'] as const), signed(r, 1, 5)]), steps: flipped, slips: mirrorSlips },
    { kind: 'slanted', at: [0, 4, 0], make: (r) => flipAsk(r, [r.pick(['swap', 'swap', 'anti'] as const), 0], 12), steps: flipped, slips: mirrorSlips },
    findMirror('find the mirror', ['x', 'y'], 3), findMirror('find a slanted mirror', ['swap', 'anti'], 3),
    {
      kind: 'graphs', at: [0, 0, 5],
      make: (r) => until(() => { const l: Mirror = r.pick([['x', 0], ['y', 0], ['x', 1], ['x', -1], ['y', 1], ['y', -1], ['swap', 0], ['anti', 0]] as Mirror[]), k = l[1], slant = l[0] === 'swap' || l[0] === 'anti'; const all: [Mirror | null, Move, string][] = [[['x', 0], overX(0), 'This one is reflected over the y-axis.'], [['y', 0], overY(0), 'This one is reflected over the x-axis.'], [['swap', 0], swap, 'This one is reflected over the line `y = x`.'], [['anti', 0], antiswap, 'This one is reflected over the line `y = −x`.'], [null, turn(2), 'This one is turned halfway around, not reflected.'], [null, turn(1), 'This one is turned, not reflected.'], ...(slant ? [] : [[null, l[0] === 'x' ? slide(2, 0) : slide(0, 2), 'This one has slid. A reflection turns the shape over.'] as [null, Move, string]])]; return pickMove(r, `Which graph shows the dashed triangle reflected over ${called(l)}?`, { w: l[0], k }, flip(l), all.filter(([q]) => !q || q[0] !== l[0] || q[1] !== k).map(([, f, why]) => [f, why] as const), {}, (f, t) => (slant ? sideOf(f, l) : apart(f, t, 0))) }),
      steps(v, p) { const l = mirrorIn(v, p), how = l[0] === 'swap' ? 'Over `y = x`, the two coordinates swap.' : l[0] === 'anti' ? 'Over `y = −x`, the two coordinates swap and both signs change.' : v.k ? `Each corner goes straight across ${called(l)}, to just as far on the other side.` : `Over ${called(l)}, the ${l[0]} changes sign and the ${l[0] === 'x' ? 'y' : 'x'} stays.`; return picked(p, how, clean(flip(l)(corner(p)))) },
    },
  ])
/** The mirror between a triangle and its image: flat or upright, or one of the two slanted ones. */
function findMirror(kind: string, ways: readonly Mirror[0][], often: number): Way {
  return {
    kind, at: [0, 0, often], tight: true,
    make(r) { const l: Mirror = [r.pick(ways), r.int(-2, 2)], line: Mirror = l[0] === 'swap' || l[0] === 'anti' ? [l[0], 0] : l, from = until(() => { const f = lopsided(r, 6, 4), t = go(f, flip(line)); return inField(t) && !f.some((p, i) => same(p, t[i])) && (l[0] === 'x' || l[0] === 'y' ? apart(f, t) : !f.some((p) => t.some((q) => same(p, q))) && sideOf(f, line)) ? f : null }); return { q: 'ABC is reflected onto DEF, A onto D. What is the equation of the mirror line?', v: { w: line[0], k: line[1], x: from[0][0], y: from[0][1] }, fig: grid({ shapes: [{ at: from, names: 'ABC', dash: true }, { at: go(from, flip(line)), names: 'DEF' }] }), text: lineOf(line), form: 'line', letters: 'xy' } },
    steps(v, p) {
      const l = mirrorIn(v, p), to = clean(flip(l)(at(v))), a = m(pt(v.x, v.y)), d = m(pt(...to))
      if (l[0] === 'swap' || l[0] === 'anti') return [`A, at ${a}, goes to D, at ${d}. ${l[0] === 'swap' ? 'The two numbers swapped and kept their signs' : 'The two numbers swapped, and both signs changed'}.`, 'The same happens at the other corners.', `That’s what this line does: ${m(lineOf(l))}`]
      const up = l[0] === 'x'; return [`A is ${a} and D is ${d}. They’re ${up ? 'level, so the mirror is upright' : 'one above the other, so the mirror is flat'}.`, `It’s halfway between them: ${m(`(${N(up ? v.x : v.y)} + ${neg(up ? to[0] : to[1])})/2 = ${N(v.k)}`)}.`, `The line is ${m(lineOf(l))}.`]
    },
    slips(v, p) { const l = mirrorIn(v, p); return l[0] === 'swap' || l[0] === 'anti' ? [[l[0] === 'swap' ? 'y = −x' : 'y = x', 'It’s slanted the other way. Find a point halfway between A and D.'], ['x = 0', 'Reflecting over the y-axis keeps every y. Here both numbers change.'], ['y = 0', 'Reflecting over the x-axis keeps every x. Here both numbers change.']] : [[l[0] === 'x' ? `y = ${N(v.k)}` : `x = ${N(v.k)}`, l[0] === 'x' ? 'The number is right, but that line is flat. On an upright line, every point has the same x, so its equation starts with x.' : 'The number is right, but that line is upright. On a flat line, every point has the same y, so its equation starts with y.'], ...(v.k ? [[l[0] === 'x' ? 'x = 0' : 'y = 0', 'An axis is a common mirror, but here A and D aren’t the same distance from it.'] as Wrong] : [])] },
  }
}
/** Whether a shape is all on one side of a slanted mirror, touching it at most. */
function sideOf(ps: readonly At[], [w]: Mirror): boolean { const d = ps.map(([x, y]) => (w === 'swap' ? y - x : y + x)); return d.every((v) => v >= 0) || d.every((v) => v <= 0) }

// ---------- 19.03 Rotations ----------

/** The step from a center to a point. */
const fromCenter = (v: Vals): string => { const a = v.x - v.h, b = v.y - v.k, way = (n: number, one: string, other: string) => (n ? ` (${Math.abs(n)} ${n > 0 ? one : other})` : ''); return `Measure from the center. From ${m(pt(v.h, v.k))} to ${m(pt(v.x, v.y))}, x changes by ${m(`${N(v.x)} − ${neg(v.h)} = ${N(a)}`)}${way(a, 'right', 'left')} and y by ${m(`${N(v.y)} − ${neg(v.k)} = ${N(b)}`)}${way(b, 'up', 'down')}.` }
const TURNS: Readonly<Record<number, string>> = { 1: '90° counterclockwise', 2: '180°', 3: '270° counterclockwise', [-1]: '90° clockwise', [-3]: '270° clockwise' }
const quarters = (q: number): number => ((q % 4) + 4) % 4
/** What each quarter turn does to a point, one at a time. */
const turned = (q: number, [x, y]: At): string[] => {
  const k = quarters(q)
  if (k === 2) return ['Halfway around, each point ends up straight through the center, just as far on the other side. So both signs change.', `${m(pt(x, y))} goes to ${m(pt(0 - x, 0 - y))}.`]
  const way = k === 1 ? 'swap the two numbers, then change the sign of the new first one' : 'swap the two numbers, then change the sign of the new second one', to = clean(turn(k)([x, y]))
  return [`${q === 1 ? 'A quarter turn counterclockwise' : q === -1 ? 'A quarter turn clockwise' : q === 3 ? '270° counterclockwise is three quarters around, the same as 90° clockwise. For that' : '270° clockwise is three quarters around, the same as 90° counterclockwise. For that'}: ${way}.`, `Swapped, ${m(pt(x, y))} is ${m(pt(y, x))}.`, `With the sign changed, it’s ${m(pt(...to))}.`]
}
const turnSlips = (q: number, [x, y]: At): [At, string][] => { const k = quarters(q); return k === 2 ? [[[-x, y], 'Only one sign changed. Halfway around, both do.'], [[x, -y], 'Only one sign changed. Halfway around, both do.'], [[y, x], 'That swaps the numbers. A half turn changes both signs and swaps nothing.'], [[-y, x], 'That’s a quarter turn. 180° is two of them.'], [[y, -x], 'That’s a quarter turn. 180° is two of them.']] : [[clean(turn(-k)([x, y])), 'That turns the other way. Counterclockwise goes from the right side up to the top.'], [[y, x], 'The swap is right. One sign changes too.'], [[-y, -x], 'The swap is right, but only one sign changes.'], [[-x, -y], 'That’s 180°, halfway around.'], [[-x, y], 'A quarter turn swaps the two numbers as well.'], [[x, -y], 'A quarter turn swaps the two numbers as well.']] }
const turnAsk = (r: R, q: number): Ask => { const [x, y] = until(() => { const p = [signed(r, q === 2 ? 0 : 1, 9), signed(r, 1, 9)]; return Math.abs(p[0]) !== Math.abs(p[1]) ? p : null }); return { q: `What point does ${m(pt(x, y))} land on after a turn of ${TURNS[q]} about the origin?`, v: { x, y, q }, ...pair(pt(...clean(turn(q)([x, y])))) } }
const S1903 = skill('ma.s19.03',
  'Turning a shape around a fixed point.',
  'A rotation turns everything around a center. About the origin, 180° changes both signs: (3, 1) goes to (−3, −1). 90° swaps the two numbers and changes one sign: counterclockwise the new first one, (−1, 3), and clockwise the new second one, (1, −3). To check, picture which quarter of the graph it lands in. 270° one way is 90° the other way.',
  [
    { kind: 'half', at: [4, 0, 0], make: (r) => turnAsk(r, 2), steps: (v) => turned(v.q, at(v)), slips: (v) => points(clean(turn(v.q)(at(v))), turnSlips(v.q, at(v))) },
    { kind: 'quarter', at: [6, 0, 0], make: (r) => turnAsk(r, 1), steps: (v) => turned(v.q, at(v)), slips: (v) => points(clean(turn(v.q)(at(v))), turnSlips(v.q, at(v))) },
    { kind: 'other way', at: [0, 3, 0], make: (r) => turnAsk(r, -1), steps: (v) => turned(v.q, at(v)), slips: (v) => points(clean(turn(v.q)(at(v))), turnSlips(v.q, at(v))) },
    { kind: 'three quarters', at: [0, 3, 0], make: (r) => turnAsk(r, r.pick([3, -3])), steps: (v) => turned(v.q, at(v)), slips: (v) => points(clean(turn(v.q)(at(v))), turnSlips(v.q, at(v))) },
    {
      kind: 'seen', at: [0, 5, 0], tight: true,
      make(r) { const q = r.pick([1, 2, 3]), from = until(() => { const f = lopsided(r, 6, 4), t = go(f, turn(q)); return inField(t) && apart(f, t, 0) && f[0][0] && f[0][1] && Math.abs(f[0][0]) !== Math.abs(f[0][1]) ? f : null }), [x, y] = until(() => { const p = [signed(r, 1, 9), signed(r, 1, 9)]; return Math.abs(p[0]) !== Math.abs(p[1]) && !onCorner(p as At, from, go(from, turn(q))) ? p : null }); return { q: `A turn about the origin takes ABC to DEF, A to D. What point does it take ${m(pt(x, y))} to?`, v: { x, y, q, ax: from[0][0], ay: from[0][1] }, fig: grid({ shapes: [{ at: from, names: 'ABC', dash: true }, { at: go(from, turn(q)), names: 'DEF' }] }), ...pair(pt(...clean(turn(q)([x, y])))) } },
      steps: (v) => [`Compare A, at ${m(pt(v.ax, v.ay))}, with D, at ${m(pt(...clean(turn(v.q)([v.ax, v.ay]))))}. ${v.q === 2 ? 'Both signs changed, so it’s a half turn.' : `The numbers swapped, and the sign of the new ${v.q === 1 ? 'first' : 'second'} one changed.`}`, `Do the same to ${m(pt(v.x, v.y))}. ${v.q === 2 ? `Change both signs: ${m(pt(0 - v.x, 0 - v.y))}` : `Swapped, it’s ${m(pt(v.y, v.x))}. With the sign changed: ${m(pt(...clean(turn(v.q)(at(v)))))}`}`],
      slips: (v) => points(clean(turn(v.q)(at(v))), [[clean(turn(-v.q)(at(v))), 'That turns from DEF back to ABC. It goes from A to D.'], ...turnSlips(v.q, at(v)).slice(1).map(([p]) => [p, 'That’s a different move. Check it on A: it should land on D.'] as [At, string])]),
    },
    {
      kind: 'other centers', at: [0, 0, 5],
      make(r) { const q = r.pick([1, 2, -1]), [x, y, h, k] = until(() => { const c: At = [signed(r, 0, 5), signed(r, 0, 5)], d = [signed(r, 0, 7), signed(r, 0, 7)]; return (c[0] || c[1]) && Math.abs(d[0]) !== Math.abs(d[1]) && big([c[0] + d[0], c[1] + d[1]]) ? [c[0] + d[0], c[1] + d[1], ...c] : null }); return { q: `What point does ${m(pt(x, y))} land on after a turn of ${TURNS[q]} about ${m(pt(h, k))}?`, v: { x, y, h, k, q }, ...pair(pt(...clean(turn(q, [h, k])([x, y])))) } },
      steps(v) { const d: At = [v.x - v.h, v.y - v.k], e = clean(turn(v.q)(d)); return [fromCenter(v), `Turn that step ${TURNS[v.q]}. ${quarters(v.q) === 2 ? 'Both signs change' : `The two numbers swap, and the new ${quarters(v.q) === 1 ? 'first' : 'second'} one changes sign`}: ${N(e[0])} and ${N(e[1])}, which is ${step(e[0], e[1])}.`, `Start at the center and add the new step: ${addOn(v.h, e[0])} and ${addOn(v.k, e[1])}.`, `It lands on ${m(pt(v.h + e[0], v.k + e[1]))}.`] },
      slips: (v) => points(clean(turn(v.q, [v.h, v.k])(at(v))), [[clean(turn(v.q)(at(v))), 'That turns about the origin. Measure from the center it names.'], [clean(turn(v.q)([v.x - v.h, v.y - v.k])), 'That’s the turned step. Add it to the center.'], [clean(turn(-v.q, [v.h, v.k])(at(v))), 'That turns the other way.']]),
    },
    {
      kind: 'graphs', at: [0, 0, 5],
      make: (r) => until(() => { const q = r.pick([1, 2, -1]); return pickMove(r, `Which graph shows the dashed triangle after a turn of ${TURNS[q]} about the origin?`, { q }, turn(q), ([[1, 'This one is turned 90° counterclockwise.'], [2, 'This one is turned 180°.'], [-1, 'This one is turned 90° clockwise.']] as const).filter(([k]) => k !== q).map(([k, w]) => [turn(k), w] as [Move, string]).concat([[overX(0), 'This one is reflected over the y-axis. A turn never flips the shape over.'], [overY(0), 'This one is reflected over the x-axis. A turn never flips the shape over.'], [swap, 'This one is reflected over the line `y = x`. A turn never flips the shape over.']])) }),
      steps: (v, p) => picked(p, quarters(v.q) === 2 ? 'Halfway around, both signs change.' : `A quarter turn ${v.q === 1 ? 'counterclockwise' : 'clockwise'} swaps the two coordinates and changes the sign of the new ${v.q === 1 ? 'first' : 'second'} one.`, clean(turn(v.q)(corner(p)))),
    },
  ])

// ---------- 19.04 Dilations ----------

const times = (n: number, d: number): string => showFrac(frac(n, d))
const S1904 = skill('ma.s19.04',
  'Growing or shrinking a shape from a fixed point.',
  'A dilation multiplies every distance from its center by the scale factor. A factor over 1 makes the shape bigger, and one between 0 and 1 smaller. From the origin, multiply both coordinates: with factor 3, (2, −1) goes to (6, −3). From another center, find the step from the center to the point, multiply it, then add the new step to the center.',
  [
    {
      kind: 'grow', at: [1, 0, 0],
      make(r) { const [x, y, n] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), r.int(2, 6)]; return (v[0] || v[1]) && Math.abs(v[0]) !== Math.abs(v[1]) && big([v[0] * v[2], v[1] * v[2]], 40) ? v : null }); return { q: `What point does ${m(pt(x, y))} go to in a dilation from the origin with scale factor ${n}?`, v: { x, y, n, d: 1 }, ...pair(pt(x * n, y * n)) } },
      steps: (v) => ['From the origin, multiply both coordinates by the scale factor.', `The x: ${m(`${v.n} × ${neg(v.x)} = ${N(v.x * v.n)}`)}. The y: ${m(`${v.n} × ${neg(v.y)} = ${N(v.y * v.n)}`)}.`, `It goes to ${m(pt(v.x * v.n, v.y * v.n))}.`],
      slips: (v) => points([v.x * v.n, v.y * v.n], [[[v.x + v.n, v.y + v.n], 'That adds. A scale factor multiplies.'], [[v.x * v.n, v.y], 'Multiply the y as well.'], [[v.x, v.y * v.n], 'Multiply the x as well.']]),
    },
    {
      kind: 'shrink', at: [0, 5, 0],
      make(r) { const [x, y, n, d] = until(() => { const [n, d] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [3, 2], [4, 3], [5, 2], [2, 5], [3, 5]] as const), a = signed(r, 0, 6), b = signed(r, 0, 6); return Math.abs(a) !== Math.abs(b) && big([a * d, b * d], 24) && big([a * n, b * n], 24) ? [a * d, b * d, n, d] : null }); return { q: `What point does ${m(pt(x, y))} go to in a dilation from the origin with scale factor ${m(times(n, d))}?`, v: { x, y, n, d }, ...pair(pt((x * n) / d, (y * n) / d)) } },
      steps: (v) => ['From the origin, multiply both coordinates by the scale factor.', `The x: ${m(`${times(v.n, v.d)} × ${neg(v.x)} = ${N((v.x * v.n) / v.d)}`)}. The y: ${m(`${times(v.n, v.d)} × ${neg(v.y)} = ${N((v.y * v.n) / v.d)}`)}.`, `It goes to ${m(pt((v.x * v.n) / v.d, (v.y * v.n) / v.d))}.`],
      slips: (v): Wrong[] => [[pt(frac(v.x * v.d, v.n), frac(v.y * v.d, v.n)), 'That divides by the scale factor. Multiply.'], [pt((v.x * v.n) / v.d, v.y), 'Multiply the y as well.'], [pt(v.x, (v.y * v.n) / v.d), 'Multiply the x as well.'], [pt(v.x * v.n, v.y * v.n), `That multiplies by the top number. Divide by ${v.d} too.`]],
    },
    {
      kind: 'factor', at: [0, 5, 0],
      make(r) { const [x, y, n, d] = until(() => { const [n, d] = r.pick([[2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3], [3, 2], [3, 4], [4, 3], [5, 2], [5, 3], [2, 5]] as const), a = signed(r, 1, 6), b = signed(r, 1, 6); return Math.abs(a) !== Math.abs(b) && big([a * d, b * d], 18) && big([a * n, b * n], 18) ? [a * d, b * d, n, d] : null }), v = { x, y, n, d }, q = `Dilated from the origin, ${m(pt(x, y))} goes to ${m(pt((x * n) / d, (y * n) / d))}. What’s the scale factor`; return d === 1 ? { q: `${q}?`, v, num: n } : { q: `${q}, in lowest terms?`, v, frac: frac(n, d) } },
      steps: (v) => { const a = Math.abs((v.x * v.n) / v.d), b = Math.abs(v.x), c = Math.abs((v.y * v.n) / v.d), e = Math.abs(v.y); return ['Each coordinate is multiplied by the factor. So divide: the new one over the old one.', `From the x’s it’s ${over(a, b)}.`, `The y’s agree: ${over(c, e)}.`] },
      slips: (v) => [[frac(v.d, v.n), 'That’s upside down. Put the new coordinate over the old one.'], [(v.x * v.n) / v.d - v.x, 'That subtracts. A dilation multiplies.']],
    },
    {
      kind: 'other centers', at: [0, 0, 5],
      make(r) { const [x, y, h, k, n, d] = until(() => { const [n, d] = r.pick([[2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [1, 3]] as const), a = signed(r, 0, 4) * d, b = signed(r, 0, 4) * d, c: At = [signed(r, 0, 5), signed(r, 0, 5)]; return (c[0] || c[1]) && (a || b) && Math.abs(a) !== Math.abs(b) && big([c[0] + a, c[1] + b]) && big([c[0] + (a * n) / d, c[1] + (b * n) / d], 16) ? [c[0] + a, c[1] + b, ...c, n, d] : null }); return { q: `What point does ${m(pt(x, y))} go to in a dilation from ${m(pt(h, k))} with scale factor ${d === 1 ? n : m(times(n, d))}?`, v: { x, y, h, k, n, d }, ...pair(pt(...clean(scale(n, d, [h, k])([x, y])))) } },
      steps(v) { const a = v.x - v.h, b = v.y - v.k, c = (a * v.n) / v.d, e = (b * v.n) / v.d, f = times(v.n, v.d); return [fromCenter(v), `Multiply that step by the scale factor: ${m(`${f} × ${neg(a)} = ${N(c)}`)} and ${m(`${f} × ${neg(b)} = ${N(e)}`)}.`, `Start at the center and add the new step: ${addOn(v.h, c)} and ${addOn(v.k, e)}.`, `It goes to ${m(pt(v.h + c, v.k + e))}.`] },
      slips: (v): Wrong[] => [[pt(frac(v.x * v.n, v.d), frac(v.y * v.n, v.d)), 'That scales from the origin. Measure from the center it names.'], [pt(((v.x - v.h) * v.n) / v.d, ((v.y - v.k) * v.n) / v.d), 'That’s the new step. Add it to the center.'], [pt(v.x + ((v.x - v.h) * v.n) / v.d, v.y + ((v.y - v.k) * v.n) / v.d), 'That adds the new step to the point. Add it to the center.']],
    },
    {
      kind: 'graphs', at: [0, 0, 5],
      make: (r) => until(() => {
        const [n, d] = r.pick([[2, 1], [1, 2]] as const), f = scale(n, d), less = lopsided(r, 2, 3, 3), from = d === 1 ? less : go(less, scale(2, 1)), to = go(from, f), good = before(from, to), c = from[0]
        const wrong = good && three(good, r.shuffle([{ graph: before(from, go(from, scale(n, d, c))), why: 'This one grows or shrinks from one of the triangle’s own corners, not from the origin.' }, { graph: before(from, go(from, slide(n, n))), why: 'This one has only slid. A dilation changes the size.' }, { graph: before(from, go(from, ([x, y]) => [(x * n) / d, y])), why: 'This one changes x only, so its shape is stretched.' }, { graph: before(from, go(from, ([x, y]) => [x, (y * n) / d])), why: 'This one changes y only, so its shape is stretched.' }, { graph: before(from, go(from, scale(-n, d))), why: 'This one has the right size but came out on the far side of the origin.' }]))
        return good && wrong ? { q: `Which graph shows the dashed triangle after a dilation from the origin with scale factor ${d === 1 ? n : m(times(n, d))}?`, v: { n, d, from: from.map((p) => p.join(' ')) }, right: { graph: good, why: 'Every corner lands where the move sends it.' }, wrong } : null
      }),
      steps: (v, p) => picked(p, `From the origin, both coordinates are multiplied by ${v.d === 1 ? v.n : m(times(v.n, v.d))}.`, clean(scale(v.n, v.d)(corner(p)))),
    },
  ])

// ---------- 19.05 One transformation after another ----------

/** A move with its words: what's done in a question, and how it changes the coordinates. */
interface Told { say: string; f: Move; how: string }
const slideTold = (dx: number, dy: number): Told => ({ say: `slides ${step(dx, dy)}`, f: slide(dx, dy), how: `Slide ${step(dx, dy)}` })
const flipTold = (l: Mirror): Told => ({ say: `is reflected over ${called(l).replace('the line ', '')}`, f: flip(l), how: l[0] === 'swap' ? 'Over `y = x` the numbers swap' : l[1] ? `Over ${called(l)}, count to the mirror and just as far past it` : `Over ${called(l)}, ${l[0]} changes sign` })
const turnTold = (q: number): Told => ({ say: `turns ${TURNS[q]} about the origin`, f: turn(q), how: q === 2 ? 'Halfway around, both signs change' : `A quarter turn ${q === 1 ? 'counterclockwise' : 'clockwise'} swaps the numbers and changes the sign of the new ${q === 1 ? 'first' : 'second'} one` })
/** A move kept in a problem's numbers: "s 3 −5", "x 2", "t 1". */
const told = (code: string): Told => { const [k, a, b] = code.split(' '); return k === 's' ? slideTold(Number(a), Number(b)) : k === 't' ? turnTold(Number(a)) : flipTold([k as Mirror[0], Number(a)]) }
const both = (one: (r: R) => string, two: (r: R) => string) => (r: R): Ask => until(() => {
  const codes = [one(r), two(r)], [f, g] = codes.map(told), p: At = [signed(r, 1, 8), signed(r, 1, 8)], mid = clean(f.f(p)), end = clean(g.f(mid)), other = clean(f.f(g.f(p)))
  if (Math.abs(p[0]) === Math.abs(p[1]) || !big(mid, 14) || !big(end, 14) || same(p, end) || (codes[0][0] !== 's' && same(other, end))) return null
  const q = `${m(pt(...p))} ${f.say}, then ${g.say}. What point is it at?`
  return { q, v: { x: p[0], y: p[1], codes }, ...pair(pt(...end)) }
})
const twoSteps = (v: Vals, p: Problem): string[] => { const [f, g] = (p.params.codes as string[]).map(told), mid = clean(f.f(at(v))), end = clean(g.f(mid)); return ['Do them one at a time, in the order given.', `${f.how}: ${m(pt(...at(v)))} goes to ${m(pt(...mid))}.`, `${g.how}: ${m(pt(...mid))} goes to ${m(pt(...end))}.`] }
const twoSlips = (v: Vals, p: Problem): Wrong[] => { const [f, g] = (p.params.codes as string[]).map(told), a = at(v), end = clean(g.f(f.f(a))); return points(end, [[clean(f.f(a)), 'That’s after the first move. Do the second one to it.'], [clean(f.f(g.f(a))), 'That does the second move first. The order matters here.'], [clean(g.f(a)), 'That’s the second move alone. Start with the first one.']]) }
const slideCode = (r: R): string => { const [a, b] = until(() => { const v = [signed(r, 1, 8), signed(r, 1, 8)]; return Math.abs(v[0]) !== Math.abs(v[1]) ? v : null }); return `s ${a} ${b}` }
const axisCode = (r: R): string => `${r.pick(['x', 'y'])} 0`
const turnCode = (r: R): string => `t ${r.pick([1, 2, -1])}`
/** Two moves that come to one, and what someone might take it for. */
function asOne(r: R, parallel: boolean): Ask {
  const k = parallel ? r.int(8, 9) : r.int(0, 7), d = r.int(2, 6), a = r.int(-4, 3)
  const T = (q: number) => (q === 2 ? 'A 180° turn about the origin' : `A ${TURNS[q]} turn about the origin`), F = (l: Mirror) => `A reflection over ${called(l)}`, S = (dx: number, dy: number) => `A slide ${step(dx, dy)}`
  const cases: [string, string, string[], string][] = [
    ['is reflected over the x-axis, then over the y-axis', T(2), [F(['swap', 0]), T(1), F(['anti', 0])], 'First y changes sign and then x does, so both signs have changed.'],
    ['is reflected over the y-axis, then over the x-axis', T(2), [F(['swap', 0]), T(-1), F(['anti', 0])], 'First x changes sign and then y does, so both signs have changed.'],
    ['is reflected over the line `y = x`, then over the x-axis', T(-1), [T(1), T(2), F(['anti', 0])], 'The numbers swap, and then the new second one changes sign.'],
    ['is reflected over the line `y = x`, then over the y-axis', T(1), [T(-1), T(2), F(['anti', 0])], 'The numbers swap, and then the new first one changes sign.'],
    ['is reflected over the x-axis, then over `y = x`', T(1), [T(-1), T(2), F(['anti', 0])], 'First y changes sign, and then the numbers swap. So the new first one has the changed sign.'],
    ['is reflected over the y-axis, then over `y = x`', T(-1), [T(1), T(2), F(['anti', 0])], 'First x changes sign, and then the numbers swap. So the new second one has the changed sign.'],
    ['is reflected over the line `y = x`, then over `y = −x`', T(2), [T(1), T(-1), F(['y', 0])], 'The numbers swap twice, so they end up in order again. The second line changes both signs as well.'],
    ['is reflected over the line `y = −x`, then over `y = x`', T(2), [T(1), T(-1), F(['x', 0])], 'The numbers swap twice, so they end up in order again. The first line changes both signs as well.'],
    [`is reflected over the line ${m(`x = ${N(a)}`)}, then over ${m(`x = ${N(a + d)}`)}`, S(2 * d, 0), [S(d, 0), S(-2 * d, 0), F(['x', a + 2 * d])], `Two flips over upright lines ${d} apart leave it facing the way it did, twice that far along.`],
    [`is reflected over the line ${m(`y = ${N(a)}`)}, then over ${m(`y = ${N(a + d)}`)}`, S(0, 2 * d), [S(0, d), S(0, -2 * d), F(['y', a + 2 * d])], `Two flips over flat lines ${d} apart leave it facing the way it did, twice that far along.`],
  ]
  const [what, right, wrong, why] = cases[k]
  return { q: `A shape ${what}. What one move does the same?`, v: { k, a, d, why }, right: { text: right, why }, wrong: wrong.map((w) => ({ text: w, why: /reflection/.test(w) ? 'One reflection leaves a shape facing backward. Two turn it back again, so together they’re a turn or a slide.' : 'Try it on two points, doing both moves in order. One point can fit two different answers.' })) }
}
/** The two mirrors of each case, in order. */
const MIRRORS = (v: Vals): [Mirror, Mirror] => ([[['y', 0], ['x', 0]], [['x', 0], ['y', 0]], [['swap', 0], ['y', 0]], [['swap', 0], ['x', 0]], [['y', 0], ['swap', 0]], [['x', 0], ['swap', 0]], [['swap', 0], ['anti', 0]], [['anti', 0], ['swap', 0]], [['x', v.a], ['x', v.a + v.d]], [['y', v.a], ['y', v.a + v.d]]] as [Mirror, Mirror][])[v.k]
const oneSteps = (v: Vals, p: Problem): string[] => {
  const [f, g] = MIRRORS(v).map(flip), follow = (q: At) => `${m(pt(...q))} goes to ${m(pt(...clean(f(q))))}, and then to ${m(pt(...clean(g(f(q)))))}`
  return ['Try two points, because one point can fit two different answers.', `${follow([3, 1])}. ${follow([1, 4])}.`, str(p, 'why'), `So it’s the same as: ${choice(p)}.`]
}
const S1905 = skill('ma.s19.05',
  'Doing one move and then another, and seeing what they come to.',
  'Take the moves in the order given. The first one’s answer is where the second one starts. The order can matter: sliding and then reflecting usually ends somewhere else than reflecting and then sliding. Two moves can come to a single one. Reflecting over both axes, for example, is the same as a half turn about the origin.',
  [
    { kind: 'two slides', at: [4, 0, 0], make: both(slideCode, slideCode), steps: twoSteps, slips: twoSlips },
    { kind: 'flip and slide', at: [6, 0, 0], make: (r) => (r.bool(0.65) ? both(axisCode, slideCode) : both(slideCode, axisCode))(r), steps: twoSteps, slips: twoSlips },
    { kind: 'with a turn', at: [0, 5, 3], make: (r) => (r.bool() ? both(turnCode, slideCode) : both(slideCode, turnCode))(r), steps: twoSteps, slips: twoSlips },
    { kind: 'flip and turn', at: [0, 5, 0], make: (r) => (r.bool() ? both((q) => q.pick(['x 0', 'y 0', 'swap 0']), turnCode) : both(turnCode, (q) => q.pick(['x 0', 'y 0', 'swap 0'])))(r), steps: twoSteps, slips: twoSlips },
    { kind: 'moved mirror', at: [0, 0, 4], make: (r) => both((q) => `${q.pick(['x', 'y'])} ${signed(q, 1, 4)}`, r.bool() ? slideCode : turnCode)(r), steps: twoSteps, slips: twoSlips },
    { kind: 'one move', at: [0, 0, 3], make: (r) => asOne(r, false), same: (v) => ['one', v.k], steps: oneSteps },
    { kind: 'two parallel mirrors', at: [0, 0, 3], make: (r) => asOne(r, true), same: (v) => ['one', v.k, v.d], steps: oneSteps },
  ])

// ---------- 19.06 Symmetry ----------

/** Shapes on grid points, by family, with how many mirror lines each has. Where there's one, its words come after the line itself. */
const FAMILIES: readonly { lines: number; make: (r: R) => At[] | null; why: string }[] = [
  { lines: 1, why: ', from a corner to the middle of the side across from it, and no other way.', make: (r) => { const w = r.int(1, 4), h = signed(r, 2, 6); return w * w * 4 !== w * w + h * h ? [[-w, 0], [w, 0], [0, h]] : null } },
  { lines: 1, why: ', through the middles of its two parallel sides, and no other way.', make: (r) => { const a = r.int(2, 4), b = r.int(1, a - 1), h = signed(r, 2, 5); return [[-a, 0], [a, 0], [b, h], [-b, h]] } },
  { lines: 1, why: ', which joins the two corners where equal sides meet, and no other way.', make: (r) => { const w = r.int(2, 4), up = r.int(1, 3), down = r.int(up + 1, 6); return w !== up || w !== down ? [[0, up], [-w, 0], [0, -down], [w, 0]] : null } },
  { lines: 1, why: ', and no other way.', make: (r) => { const a = r.int(1, 3), b = r.int(a + 1, 4), h = r.int(1, 2), k = r.int(2, 4); return [[-b, 0], [-b, h], [-a, h], [-a, h + k], [a, h + k], [a, h], [b, h], [b, 0]] } },
  { lines: 2, why: 'It folds along the two lines through the middles of its sides. Folding corner to corner doesn’t work, because its sides are different lengths.', make: (r) => { const a = r.int(1, 5), b = r.int(1, 5); return a !== b ? [[-a, -b], [a, -b], [a, b], [-a, b]] : null } },
  { lines: 2, why: 'It folds along the two lines that join its corners.', make: (r) => { const a = r.int(1, 5), b = r.int(1, 5); return a !== b ? [[-a, 0], [0, -b], [a, 0], [0, b]] : null } },
  { lines: 4, why: 'It folds along both lines from corner to corner, and along both lines through the middles of its sides.', make: (r) => { const a = r.int(1, 5); return r.bool() ? [[-a, -a], [a, -a], [a, a], [-a, a]] : [[-a, 0], [0, -a], [a, 0], [0, a]] } },
  { lines: 4, why: 'It folds down, across, and along both slanted lines through its middle.', make: (r) => { const a = r.int(1, 2), b = r.int(a + 1, 4); return [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]] } },
  { lines: 0, why: 'No fold makes its halves match. It only fits onto itself when it’s turned halfway around.', make: (r) => { const a = r.int(2, 4), s = signed(r, 1, 3), h = r.int(1, 4); return s * s + 4 * h * h !== a * a * 4 && s * 2 !== a * 2 ? [[-a, -h], [a, -h], [a + s, h], [-a + s, h]] : null } },
  { lines: 0, why: 'All its sides are different, so no fold makes the halves match.', make: (r) => lopsided(r, 5, 6) },
]
const foldsOf = (ps: readonly At[]): number => {
  // Reflect in every line through the middle at the angles grid shapes can fold along.
  const c: At = [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length], on = new Set(ps.map((p) => p.map((v) => Math.round(v * 1e6)).join()))
  const dirs = new Map<string, At>(), add = (x: number, y: number) => { const g = Math.hypot(x, y); if (g > 1e-9) { const [u, v] = x < -1e-9 || (Math.abs(x) < 1e-9 && y < 0) ? [-x / g, -y / g] : [x / g, y / g]; dirs.set(`${Math.round(u * 1e6)} ${Math.round(v * 1e6)}`, [u, v]) } }
  ps.forEach((p, i) => ps.forEach((q, j) => { if (j >= i) add((p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]); if (j > i) add(q[1] - p[1], p[0] - q[0]) }))
  return [...dirs.values()].filter(([u, v]) => ps.every(([x, y]) => { const [a, b] = [x - c[0], y - c[1]], t = 2 * (a * u + b * v); return on.has([c[0] + t * u - a, c[1] + t * v - b].map((n) => Math.round(n * 1e6)).join()) })).length
}
/** The upright or flat line a shape folds along, if it has one: through the middle of its box. */
const axisOf = (ps: readonly At[]): { up: number; k: number } => { const mid = (i: 0 | 1) => (Math.min(...ps.map((p) => p[i])) + Math.max(...ps.map((p) => p[i]))) / 2, up = go(ps, overX(mid(0))).every((p) => onCorner(p, ps)); return { up: up ? 1 : 0, k: mid(up ? 0 : 1) } }
const foldAsk = (r: R, only: readonly number[]): Ask => until(() => {
  const i = r.pick(only), f = FAMILIES[i], raw = f.make(r)
  if (!raw) return null
  const spun = go(raw, turn(r.int(0, 3))), to = slide(signed(r, 0, 3), signed(r, 0, 3)), ps = go(spun, to)
  return inField(ps) && foldsOf(ps) === f.lines ? { q: 'How many lines of symmetry does this shape have? If it has none, answer 0.', v: { i, n: f.lines, corners: ps.length, ...axisOf(ps) }, fig: grid({ shapes: [{ at: ps }] }), num: f.lines } : null
})
const foldSteps = (v: Vals): string[] => ['A line of symmetry is a fold that makes the two halves match exactly.', v.n === 1 ? `It folds onto itself along the line ${m(`${v.up ? 'x' : 'y'} = ${N(v.k)}`)}${FAMILIES[v.i].why}` : FAMILIES[v.i].why, `That’s ${v.n === 1 ? 'one line' : v.n ? `${v.n} lines` : 'no lines'}: ${m(`${v.n}`)}`]
const foldSlips = (v: Vals): Wrong[] => [...(v.n === 2 ? [[4, 'Folds from corner to corner count only when the halves land on each other. Here they don’t.'], [1, 'There’s another one, square to it.']] : v.n === 0 ? [[2, 'Cutting it in half isn’t enough. Folded along that line, the halves don’t land on each other.'], [1, 'Cutting it in half isn’t enough. Folded along that line, the halves have to match.']] : v.n === 1 ? [[2, 'Only one of those folds makes the halves match.'], [0, 'There is one: look for a fold where the corners land on each other.']] : [[2, 'There are slanted ones too.'], [8, 'Each line goes all the way through, so count it once, not at both ends.']]) as Wrong[], [v.corners, 'That’s how many corners it has. Count the folds that make the halves match.']]
const POLY: Readonly<Record<number, string>> = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' }
const many = (k: number) => (POLY[k] && k !== 4 ? `regular ${POLY[k]}` : k === 4 ? 'square' : `regular polygon with ${k} sides`)
const EVEN = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]
const S1906 = skill('ma.s19.06',
  'Finding the folds and turns that leave a shape looking the same.',
  'A line of symmetry is a fold that makes the two halves match. A regular shape (all its sides equal, and all its angles equal) with n sides has n of them. It also fits onto itself after every turn of 360° ÷ n. A slanted parallelogram whose sides aren’t all equal has no fold that works, but it fits after a half turn.',
  [
    { kind: 'folds', at: [6, 0, 0], make: (r) => foldAsk(r, [0, 1, 2, 3, 4, 5, 6, 9]), same: (v) => ['shape', v.i], steps: foldSteps, slips: foldSlips },
    {
      kind: 'partner', at: [4, 0, 0],
      make(r) { const l: Mirror = [r.pick(['x', 'y'] as const), r.pick([0, 0, 1, -1, 2, -2, 3, 4])], [x, y] = until(() => { const p: At = [signed(r, 0, 9), signed(r, 0, 9)]; return !same(p, flip(l)(p)) && big(flip(l)(p), 14) && p[0] && p[1] ? p : null }); return { q: `A shape is symmetric over ${called(l)}. One corner is ${m(pt(x, y))}. What point is its matching corner?`, v: { x, y, w: l[0], k: l[1] }, ...pair(pt(...clean(flip(l)([x, y])))) } },
      steps: (v, p) => ['Folding along the line puts each corner on its match. So reflect the corner over it.', ...flipped(v, p).slice(1).map((s) => s.replace('It lands on', 'The matching corner is'))],
      slips: mirrorSlips,
    },
    {
      kind: 'turns', at: [0, 6, 0],
      make(r) { const n = r.pick(EVEN), back = r.bool(0.35); return back ? { q: `A regular polygon fits onto itself after a turn of ${360 / n}°, and nothing less. How many sides does it have?`, v: { n, back: 1 }, num: n } : { q: `What is the smallest turn, in degrees, that fits a ${many(n)} onto itself?`, v: { n, back: 0 }, num: 360 / n } },
      same: (v) => ['regular', v.n],
      steps: (v) => (v.back ? ['Each side takes the place of the next one, so there are as many turns in a full circle as there are sides.', `Count how many fit in 360°: ${m(`360/${360 / v.n} = ${v.n}`)}`] : [`Each corner has to land where the next one was. There are ${v.n} equal steps in a full turn.`, `So divide 360° by ${v.n}: ${m(`360/${v.n} = ${360 / v.n}`)}`]),
      slips: (v) => (v.back ? [[frac(180 * v.n, 360), 'That divides 180. A full turn is 360°.'], [360 / v.n, 'That’s the size of the turn. The question asks how many sides.']] : [[frac(180, v.n), 'That divides 180. A full turn is 360°.'], [180 - 360 / v.n, 'That’s the shape’s inside angle. The turn goes from one corner to the next, around the center.'], [360, 'A full turn always works. There’s a smaller one.']]),
    },
    { kind: 'harder folds', at: [0, 5, 0], make: (r) => foldAsk(r, [2, 3, 4, 5, 7, 7, 8, 8]), same: (v) => ['shape', v.i], steps: foldSteps, slips: foldSlips },
    {
      kind: 'half turn', at: [0, 0, 5],
      make(r) { const [h, k, x, y] = until(() => { const c: At = [signed(r, 0, 5), signed(r, 0, 5)], p: At = [signed(r, 0, 9), signed(r, 0, 9)]; return (c[0] || c[1]) && p[0] !== c[0] && p[1] !== c[1] && big(turn(2, c)(p), 15) ? [...c, ...p] : null }); return { q: `A shape fits onto itself after a half turn about ${m(pt(h, k))}. ${m(pt(x, y))} is a corner. What other point must be one?`, v: { h, k, x, y }, ...pair(pt(2 * h - x, 2 * k - y)) } },
      steps(v) { const dx = v.h - v.x, dy = v.k - v.y; return ['Halfway around, a corner lands straight through the center, just as far on the other side.', `From the corner to the center: ${step(dx, dy)}.`, `The same again from the center: ${plus(v.h, dx)} and ${plus(v.k, dy)}.`, `So it’s ${m(pt(2 * v.h - v.x, 2 * v.k - v.y))}.`] },
      slips: (v) => points([2 * v.h - v.x, 2 * v.k - v.y], [[[-v.x, -v.y], 'That turns about the origin. Go through the center it names.'], [[2 * v.h - v.x, v.y], 'That reflects it over an upright line. A half turn changes both.'], [[v.x, 2 * v.k - v.y], 'That reflects it over a flat line. A half turn changes both.'], [[2 * v.x - v.h, 2 * v.y - v.k], 'That goes away from the center. Go through it.']]),
    },
    {
      kind: 'how many ways', at: [0, 0, 3],
      make(r) { const n = r.pick(EVEN.filter((k) => k > 3)); return { q: `How many turns, each more than 0° and less than 360°, fit a ${many(n)} onto itself?`, v: { n }, num: n - 1 } },
      same: (v) => ['regular', v.n],
      steps: (v) => [`Its smallest turn is ${m(`360/${v.n} = ${360 / v.n}`)} degrees, and every multiple of that works too.`, `There are ${v.n} of them in a full turn, but the last one is the full turn itself.`, `So take 1 away: ${m(`${v.n} − 1 = ${v.n - 1}`)}`],
      slips: (v) => [[v.n, 'The last of those is a full turn, back where it started.'], [360 / v.n, 'That’s the size of the smallest turn. The question asks how many turns work.'], [v.n - 2, 'Count every multiple of the smallest turn below 360°.']],
    },
    {
      kind: 'smallest turns', at: [0, 0, 3],
      make(r) { const n = r.pick(EVEN.filter((k) => k > 6 || k === 5)), k = until(() => { const j = r.int(2, n - 1); return gcd(j, n) === 1 ? j : null }); return { q: `A regular polygon with ${n} sides fits onto itself after a ${(k * 360) / n}° turn. How many of its smallest turns make ${(k * 360) / n}°?`, v: { n, k }, num: k } },
      steps: (v) => [`Find its smallest turn first: ${m(`360/${v.n} = ${360 / v.n}`)} degrees.`, `Then divide, to count how many of those make ${(v.k * 360) / v.n}°: ${m(`${(v.k * 360) / v.n}/${360 / v.n} = ${v.k}`)}`],
      slips: (v) => [[360 / v.n, 'That’s the size of the smallest turn. The question asks how many of them.'], [v.n, 'That’s how many make a full turn.']],
    },
  ])

export const MOVE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s19.01': S1901, 'ma.s19.02': S1902, 'ma.s19.03': S1903, 'ma.s19.04': S1904, 'ma.s19.05': S1905, 'ma.s19.06': S1906 }
