// Strand 17, solids and nets (17.11): flat patterns of squares folded into a
// cube by rolling it over them, patterns of other solids, the lengths that
// have to match, and counting faces, edges and corners.

import { handmade, type Diagram, type FullMaker, type Item, type Said } from './kit.ts'
import type { At, Unfold } from '../../../../diagram/types.ts'

// ---------- rolling a cube over its pattern ----------

type Way = 'top' | 'right' | 'bottom' | 'left'
const STEP: Readonly<Record<Way, At>> = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] }
const BACK: Readonly<Record<Way, Way>> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const WAYS = Object.keys(STEP) as Way[]
/** Which side of the cube is down, and which are toward each edge of the square it stands on. Sides 0 and 5, 1 and 3, 2 and 4 are across from each other. */
interface Stand { down: number; up: number; top: number; right: number; bottom: number; left: number }
const rolled = (s: Stand, w: Way): Stand => ({ ...s, down: s[w], [w]: s.up, up: s[BACK[w]], [BACK[w]]: s.down })
/** How the cube stands on each square when it's rolled there from the first one. */
function roll(squares: readonly At[]): Stand[] {
  const out: (Stand | undefined)[] = squares.map(() => undefined)
  out[0] = { down: 0, up: 5, top: 1, right: 2, bottom: 3, left: 4 }
  for (let k = 0; k < squares.length; k++) for (const [i, [x, y]] of squares.entries()) for (const w of WAYS) {
    const j = squares.findIndex(([a, b]) => a === x + STEP[w][0] && b === y + STEP[w][1])
    if (out[i] && j >= 0 && !out[j]) out[j] = rolled(out[i], w)
  }
  return out as Stand[]
}
const folds = (squares: readonly At[]): boolean => new Set(roll(squares).map((s) => s.down)).size === 6
const block = (sq: readonly At[]): boolean => sq.some(([x, y]) => [[1, 0], [0, 1], [1, 1]].every(([a, b]) => sq.some(([p, q]) => p === x + a && q === y + b)))
const place = ([x, y]: At): string => `row ${y + 1}, column ${x + 1}`
/** Why a pattern doesn't close up. */
function trouble(sq: readonly At[]): string {
  if (block(sq)) return 'Four of its squares share a corner. That lies flat, and a corner of a cube has only three.'
  const down = roll(sq).map((s) => s.down), [i, j] = down.flatMap((d, a) => { const b = down.indexOf(d); return b < a ? [[b, a]] : [] })[0]
  return `The squares in ${place(sq[i])} and ${place(sq[j])} land on the same side, so another side stays open.`
}

/** Rows of a pattern, with # for a square. */
const from = (...rows: string[]): At[] => rows.flatMap((r, y) => [...r].flatMap((c, x): At[] => (c === '#' ? [[x, y]] : [])))
/** The eleven patterns that fold into a cube, and ten that don't. */
const NETS: readonly At[][] = [
  from('.#..', '####', '.#..'), from('#...', '####', '#...'), from('#...', '####', '.#..'), from('#...', '####', '..#.'), from('#...', '####', '...#'), from('.#..', '####', '..#.'),
  from('##..', '.###', '.#..'), from('##..', '.###', '..#.'), from('##..', '.###', '...#'), from('###..', '..###'), from('##..', '.##.', '..##'),
]
const DUDS: readonly At[][] = [
  from('######'), from('#....', '#####'), from('..#..', '#####'), from('##..', '####'), from('.##.', '####'), from('###', '###'), from('###', '#..', '##.'), from('#..#', '####'), from('##.', '.#.', '###'), from('###.', '..##', '..#.'), from('##.', '###', '.#.'),
]
const LAST = 'Six squares for six sides, with nothing doubled.'
/** How each pattern folds up: the four in a row make a tube, or it's told from one square on the table. */
const UP: readonly (readonly string[])[] = [
  ...[[2, 2], [1, 1], [1, 2], [1, 3], [1, 4], [2, 3]].map(([a, b]) => ['The four squares in row 2 wrap around into a tube.', `Row 1, column ${a} closes one end of it, and row 3, column ${b} the other.`]),
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, row 2, column 3 at the right, and row 3, column 2 at the front.', 'Row 1, column 1 wraps around to the left, and row 2, column 4 folds over the top.'],
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 2, column 3 at the right.', 'Row 1, column 1 wraps around to the left, row 3, column 3 to the front, and row 2, column 4 folds over the top.'],
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 2, column 3 at the right.', 'Row 1, column 1 wraps around to the left, row 2, column 4 folds over the top, and row 3, column 4 hangs down the front.'],
  ['Put row 1, column 2 on the table. Row 1, column 1 stands up at the left, and row 1, column 3 at the right.', 'Row 2, column 3 wraps around to the front, row 2, column 4 folds over the top, and row 2, column 5 hangs down the back.'],
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 2, column 3 at the right.', 'Row 1, column 1 wraps around to the left, row 3, column 3 to the front, and row 3, column 4 folds over the top.'],
]
/** The same for the two where nothing in a straight row gives it away. */
const NOT_UP: Readonly<Record<number, readonly string[]>> = {
  7: ['The four squares in row 2 wrap around into a tube.', 'Row 1, column 1 and row 1, column 4 both fold over the same end of it, so the other end stays open.'],
  8: ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 3, column 2 at the front.', 'Row 1, column 1 and row 3, column 1 both wrap around to the left, so another side stays open.'],
}
/** Two squares with one between them, in a straight row that's all there. */
const apart = (sq: readonly At[], i: number, j: number): boolean => { const [a, b] = [sq[i], sq[j]]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 2 && (a[0] === b[0] || a[1] === b[1]) && sq.some(([x, y]) => 2 * x === a[0] + b[0] && 2 * y === a[1] + b[1]) }
/** Why a pattern doesn't close up, shown: four around a corner, or two squares that are both across from a third. */
function shown(sq: readonly At[], own?: readonly string[]): readonly string[] {
  if (own) return own
  const at = sq.find(([x, y]) => block([[x, y], ...sq.filter(([a, b]) => a >= x && a <= x + 1 && b >= y && b <= y + 1)]) && [[1, 0], [0, 1], [1, 1]].every(([a, b]) => sq.some(([p, q]) => p === x + a && q === y + b)))
  if (at) return [`The squares in rows ${at[1] + 1} and ${at[1] + 2}, columns ${at[0] + 1} and ${at[0] + 2}, all share one corner.`, 'Four around a corner lie flat, and a corner of a cube has only three.']
  for (const [m, q] of sq.entries()) { const far = sq.flatMap((_, i) => (apart(sq, m, i) ? [i] : [])); if (far.length > 1) { const [one, two] = far.map((i) => `${place(q)} and ${place(sq[i])}`); return [`R${one.slice(1)} have one square between them in a straight row, so they face each other. So do ${two}.`, 'That puts two squares on one side, so another side stays open.'] } }
  throw new Error('nothing shows why it stays open')
}
const squares = (sq: readonly At[], more: Partial<Unfold> = {}): Unfold => ({ kind: 'unfold', squares: [...sq], ...more })
const CLOSE: Item[] = [...NETS, ...DUDS].map((sq, i) => ({
  id: `close-${i}`, at: 1, kind: 'does it close up', fixed: true, fig: squares(sq), tell: 'These squares are one flat piece. Fold along every line.', ask: 'Does it make a closed cube?', yes: folds(sq),
  how: folds(sq) ? [...UP[i], LAST] : shown(sq, NOT_UP[i - NETS.length]), ...(sq.every(([, y]) => y === 0) ? { plain: true as const } : {}),
}))

/** A pattern, its numbers by square, and the one asked about. */
const ACROSS: readonly (readonly [net: number, names: string, ask: number])[] = [[0, '612345', 2], [1, '412356', 3], [2, '361245', 1], [3, '523416', 5], [4, '265314', 2], [5, '143265', 1], [6, '625134', 6], [7, '354216', 4], [8, '416523', 6], [9, '123456', 3], [10, '531642', 5], [9, '624153', 6], [10, '214365', 1]]
/** Which way one square is from the next one to it. */
const wayTo = (a: At, b: At): Way | undefined => WAYS.find((w) => b[0] === a[0] + STEP[w][0] && b[1] === a[1] + STEP[w][1])
const SIDE: Readonly<Record<Way, string>> = { top: 'at the back', right: 'at the right', bottom: 'at the front', left: 'at the left' }
/** The working when the square across from this one isn't in a straight row with it: the other four pair off, or it's folded around two corners. */
function left(sq: readonly At[], names: string, i: number, j: number): string[] {
  const others = [0, 1, 2, 3, 4, 5].filter((k) => k !== i && k !== j), pairs = others.flatMap((a) => others.filter((b) => b > a && apart(sq, a, b)).map((b) => [names[a], names[b]]))
  if (pairs.length === 2) return [`${pairs[0].join(' and ')} are in a straight row with one square between them, so they face each other. So do ${pairs[1].join(' and ')}.`, `That leaves ${names[j]} for ${names[i]}.`]
  for (const [b, q] of sq.entries()) for (const [c, r] of sq.entries()) {
    const back = wayTo(q, sq[i]), side = wayTo(q, r), on = wayTo(r, sq[j])
    if (back && side && on && on === BACK[back] && side !== on && side !== back) return [`Put ${names[b]} on the table. ${names[i]} stands up ${SIDE[back]}, and ${names[c]} ${SIDE[side]}.`, `${names[j]} is joined to ${names[c]}’s ${on} edge, so it wraps around ${SIDE[on].replace('at', 'to')}, facing ${names[i]}.`]
  }
  throw new Error(`nothing shows what's across from ${names[i]}`)
}
const OPPOSITE: Item[] = ACROSS.map(([n, names, ask], k) => {
  const sq = NETS[n], st = roll(sq), i = names.indexOf(String(ask)), j = st.findIndex((s) => s.down === st[i].up), num = Number(names[j]), [a, b] = [sq[i], sq[j]]
  const near = [...names].filter((_, m) => m !== i && m !== j).sort(), line = (a[0] === b[0] && Math.abs(a[1] - b[1]) === 2) || (a[1] === b[1] && Math.abs(a[0] - b[0]) === 2)
  const next = sq.findIndex((q) => Math.abs(q[0] - a[0]) + Math.abs(q[1] - a[1]) === 1)
  return {
    id: `across-${k}`, at: 2, kind: 'across from it', fixed: true, fig: squares(sq, { names: [...names] }), tell: 'This folds into a cube with the numbers on the outside.', ask: `Which number is on the side across from ${ask}?`, num,
    how: line ? [`Look along a straight row from ${ask}. The next square folds up beside it, and the one after that ends up facing it.`, `Two along from ${ask} is ${num}.`] : left(sq, names, i, j),
    off: near.map((x) => [Number(x), x === names[next] ? `That one shares an edge with ${ask}, so it ends up beside it.` : `Folded up, ${x} touches ${ask} along an edge.`] as const),
  }
})

/** A pattern, the edge marked x, and the numbered ones. */
type Edge = readonly [square: number, side: Way]
const MEET: readonly (readonly [net: number, x: Edge, all: readonly Edge[]])[] = [
  [0, [0, 'right'], [[3, 'top'], [4, 'top'], [4, 'right'], [1, 'top'], [5, 'right']]], [0, [0, 'top'], [[4, 'top'], [3, 'top'], [1, 'left'], [5, 'bottom'], [1, 'top']]], [1, [1, 'left'], [[4, 'right'], [0, 'top'], [3, 'top'], [5, 'bottom'], [2, 'top']]], [2, [5, 'right'], [[3, 'bottom'], [4, 'bottom'], [0, 'right'], [4, 'right'], [1, 'bottom']]],
  [6, [0, 'top'], [[4, 'top'], [3, 'top'], [4, 'right'], [5, 'bottom'], [5, 'left']]], [9, [0, 'top'], [[5, 'right'], [5, 'bottom'], [3, 'left'], [4, 'bottom'], [1, 'bottom']]], [10, [0, 'top'], [[3, 'top'], [5, 'right'], [5, 'bottom'], [4, 'left'], [2, 'left']]], [7, [5, 'bottom'], [[0, 'left'], [0, 'top'], [4, 'right'], [2, 'bottom'], [1, 'top']]], [4, [0, 'left'], [[5, 'right'], [4, 'right'], [4, 'top'], [3, 'top'], [1, 'left']]],
]
/** How each one folds up, as far as the two marked edges. */
const FOLDED: readonly (readonly string[])[] = [
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 2, column 3 at the right.', 'Both marked edges are upright now, at the corner where the back meets the right.'],
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, so its marked edge is at its top.', 'Row 2, column 3 goes up the right side, and row 2, column 4 folds over the top.', 'So both marked edges are where the back meets the top.'],
  ['Put row 2, column 1 on the table. Row 2, column 2 goes up the right side, row 2, column 3 over the top, and row 2, column 4 down the left.', 'So both marked edges are at the bottom, where the left meets the table.'],
  ['Put row 2, column 2 on the table. Row 3, column 2 stands up at the front, and row 2, column 3 at the right.', 'Both marked edges are upright now, at the corner where the front meets the right.'],
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 1, column 1 wraps around from it to the left.', 'Row 2, column 3 goes up the right side, and row 2, column 4 folds over the top, as far as the left side.', 'So both marked edges are where the left meets the top.'],
  ['Put row 1, column 3 on the table. Row 1, column 2 stands up at the left, and row 1, column 1 folds over the top.', 'Row 2, column 3 stands up at the front, row 2, column 4 wraps around to the right, and row 2, column 5 to the back.', 'So both marked edges are where the top meets the back.'],
  ['Put row 2, column 2 on the table. Row 1, column 2 stands up at the back, and row 1, column 1 wraps around from it to the left.', 'Row 2, column 3 stands up at the right, row 3, column 3 wraps around to the front, and row 3, column 4 folds over the top.', 'So both marked edges are where the left meets the top.'],
  ['Put row 2, column 2 on the table. Row 1, column 1 wraps around to the left, and row 3, column 3 to the front.', 'Each one’s marked edge is the one away from its fold. Both are upright, at the corner where the left meets the front.'],
  ['Put row 2, column 1 on the table. Row 1, column 1 stands up at the back.', 'Row 2, column 2 goes up the right side, row 2, column 3 over the top, and row 2, column 4 down the left.', 'Both marked edges are upright now, at the corner where the back meets the left.'],
]
const pairAt = (st: readonly Stand[], [i, w]: Edge): string => [st[i].down, st[i][w]].sort().join()
const EDGES: Item[] = MEET.map(([n, x, all], k) => {
  const sq = NETS[n], st = roll(sq), hits = all.flatMap((e, i) => (pairAt(st, e) === pairAt(st, x) ? [i + 1] : []))
  if (hits.length !== 1) throw new Error(`edge item ${k} has ${hits.length} answers`)
  return {
    id: `edge-${k}`, at: 3, kind: 'edges that meet', fixed: true, fig: squares(sq, { edges: [[x[0], x[1], 'x'], ...all.map(([i, w], j): [number, Way, string] => [i, w, String(j + 1)])] }), tell: 'This folds into a cube.', ask: 'Which numbered edge meets the edge marked x?', num: hits[0],
    how: FOLDED[k],
    off: all.flatMap((e, j) => (j + 1 === hits[0] ? [] : [[j + 1, `Fold it up: that edge meets ${st[e[0]][e[1]] === st[x[0]].down ? 'a different edge of the square marked x' : 'another square, not the one marked x'}.`] as const])),
  }
})

/** Five squares, and places to try for the sixth. */
const FIVE: readonly (readonly [five: At[], spare: At[]])[] = [
  [from('####', '.#..'), [[0, 1], [4, 0], [2, -1], [3, 1], [1, 2]]], [from('.#..', '####'), [[0, 0], [3, 2], [0, 2], [4, 1], [2, 0]]], [from('###.', '..##'), [[4, 1], [3, 0], [3, 2], [1, 1], [0, -1]]], [from('##.', '.##', '..#'), [[3, 2], [0, 1], [2, 3], [2, 0], [3, 1]]],
  [from('.#.', '###', '.#.'), [[3, 1], [0, 0], [1, 3], [2, 2]]], [from('#..', '###', '..#'), [[3, 1], [1, 0], [3, 2], [0, 2], [2, 0]]], [from('##.', '.##', '.#.'), [[3, 1], [1, 3], [2, 2], [0, 1], [2, 0]]], [from('#..', '###', '.#.'), [[3, 1], [1, 0], [0, 2], [2, 0], [-1, 1]]],
].map(([five, spare]) => { const lift = Math.max(0, ...spare.map(([, y]) => -y)), over = Math.max(0, ...spare.map(([x]) => -x)), up = ([x, y]: number[]): At => [x + over, y + lift]; return [five.map(up), spare.map(up)] })
/** The sides by number, as roll() has them from the square on the table. */
const OPEN = ['the table', 'the back', 'the right', 'the front', 'the left', 'the top']
const SIXTH: Item[] = FIVE.map(([five, spare], k) => {
  const ok = spare.flatMap((q, i) => (folds([...five, q]) ? [i + 1] : [])), gap = [0, 1, 2, 3, 4, 5].filter((s) => !roll(five).some((x) => x.down === s))
  if (gap.length !== 1 || !ok.length) throw new Error(`the five squares ${k} aren't a cube with one side open`)
  const base = five.map((q, i) => [five.filter((p) => wayTo(q, p)).length, -i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0][1] * -1, open = [0, 1, 2, 3, 4, 5].find((s) => !roll([five[base], ...five.filter((_, i) => i !== base)]).some((x) => x.down === s))!
  return {
    id: `sixth-${k}`, at: 3, kind: 'where the sixth goes', fixed: true, fig: squares(five, { spare }), tell: 'The five solid squares fold into a cube with one side open. Each dashed place is somewhere to join a sixth.', ask: 'Which places close the cube?', set: ok,
    how: [`Put ${place(five[base])} on the table and fold up the other four. They cover every side but ${OPEN[open]}.`, `A sixth square works wherever it folds over onto that side: ${ok.length === 1 ? `only at ${ok[0]}` : `at ${ok.slice(0, -1).join(', ')} and ${ok.at(-1)}`}.`, 'Anywhere else, it lands on a side that’s covered.'],
    off: [[spare.map((_, i) => i + 1).join(', '), 'Some of those fold onto a side that has a square already.'], ...(ok.length > 1 ? ok.map((x) => [ok.filter((y) => y !== x).join(', '), `Place ${x} folds onto the open side too.`] as const) : spare.flatMap((_, i) => (ok.includes(i + 1) ? [] : [[String(i + 1), 'That one folds onto a side that has a square already.'] as const])))],
  }
})
const PICKS: readonly (readonly [net: number, a: number, b: number, c: number])[] = [[9, 2, 4, 7], [10, 1, 5, 6], [6, 2, 3, 8], [4, 6, 9, 3], [3, 7, 5, 1], [8, 2, 6, 4]]
const WHICH: Item[] = PICKS.map(([n, ...bad], k) => ({
  id: `which-${k}`, at: 3, kind: 'which one closes up', fixed: true, tell: 'Each picture is six squares in one piece.', ask: 'Which picture folds into a closed cube?', graphs: [squares(NETS[n]), ...bad.map((b) => squares(DUDS[b]))] as Diagram[],
  four: [['', `Every square lands on a side of its own. ${LAST}`], ...bad.map((b): Said => ['', trouble(DUDS[b])])] as unknown as [Said, Said, Said, Said], how: ['Throw out any with five in a row or with four around one corner. Neither can fold up.', 'Then keep one square still and fold the rest around it. No side may be covered twice.'],
}))

// ---------- other solids ----------

const box = (x: number, y: number, w: number, h: number): At[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
const poly = (n: number, cx: number, cy: number, r: number, turn: number): At[] => Array.from({ length: n }, (_, i): At => { const a = ((turn + (360 * i) / n) * Math.PI) / 180; return [Math.round((cx + r * Math.cos(a)) * 100) / 100, Math.round((cy + r * Math.sin(a)) * 100) / 100] })
const flat = (of: string, more: Partial<Unfold>): Unfold => ({ kind: 'unfold', of, ...more })
const PRISM = flat('Three rectangles side by side. A triangle sits on the top edge of the middle one, and another hangs from its bottom edge.', { row: [5, 3, 3, 3], pieces: [[[3, 5], [6, 5], [4.5, 7.6]], [[3, 0], [6, 0], [4.5, -2.6]]] })
const PYRAMID = flat('A square with a triangle on each of its four edges.', { pieces: [box(0, 0, 4, 4), [[0, 4], [4, 4], [2, 8]], [[4, 4], [4, 0], [8, 2]], [[4, 0], [0, 0], [2, -4]], [[0, 0], [0, 4], [-4, 2]]] })
const TETRA = flat('One triangle with equal sides, folded along lines that split it into four equal triangles.', { pieces: [[[0, 0], [4, 0], [2, 3.46]], [[4, 0], [8, 0], [6, 3.46]], [[2, 3.46], [6, 3.46], [4, 6.93]], [[4, 0], [6, 3.46], [2, 3.46]]] })
const CAN = flat('A rectangle. A circle touches its top edge, and another the same size touches its bottom edge.', { pieces: [box(0, 0, 9.42, 4)], rounds: [[4.7, 5.5, 1.5], [4.7, -1.5, 1.5]] })
const CONE = flat('A slice of a big circle, with a smaller whole circle touching its curved edge.', { fan: [0, 0, 4, 200, 335], rounds: [[-0.24, -5.5, 1.5]] })
const HEX = flat('Six rectangles side by side. A shape with six equal sides sits on the top edge of the third, and another hangs from its bottom edge.', { row: [4, 2, 2, 2, 2, 2, 2], pieces: [poly(6, 5, 5.73, 2, 0), poly(6, 5, -1.73, 2, 0)] })
const PENTA = flat('A shape with five equal sides, with a triangle on each of them.', { pieces: [poly(5, 0, 0, 2, 90), ...Array.from({ length: 5 }, (_, i): At[] => { const p = poly(5, 0, 0, 2, 90), tip = poly(5, 0, 0, 5, 126)[i]; return [p[i], tip, p[(i + 1) % 5]] })] })
const TRAY = flat('A rectangle with one more rectangle on each of its four edges, five in all.', { pieces: [box(0, 0, 6, 4), box(0, 4, 6, 2), box(0, -2, 6, 2), box(-2, 0, 2, 4), box(6, 0, 2, 4)] })
const LONGBOX = flat('Four rectangles side by side. A fifth sits on the top edge of the first, and a sixth hangs from its bottom edge.', { row: [5, 4, 2, 4, 2], pieces: [box(0, 5, 4, 2), box(0, -2, 4, 2)] })
const NAMED: Item[] = ([
  ['prism', PRISM, ['A prism with triangle ends', 'The three rectangles wrap around, and the triangles close the ends.'], [['A pyramid with a triangle base', 'That has four triangles and no rectangles.'], ['A pyramid with a square base', 'That has one square and four triangles.'], ['A box', 'That has six rectangles and no triangles.']], 'Three rectangles make a tube with three sides.'],
  ['pyramid', PYRAMID, ['A pyramid with a square base', 'The four triangles fold up and meet at one point.'], [['A prism with triangle ends', 'That has two triangles and three rectangles.'], ['A pyramid with a triangle base', 'That has no square in it.'], ['A cone', 'That has a circle for its base.']], 'The square stays down, and the triangles lean in until their tips meet.'],
  ['tetra', TETRA, ['A pyramid with a triangle base', 'The three outer triangles fold up over the middle one.'], [['A prism with triangle ends', 'That needs three rectangles as well.'], ['A pyramid with a square base', 'That needs a square.'], ['A flat triangle, twice as thick', 'The three corners meet above the middle, not on it.']], 'The middle triangle stays down, and the three corners of the big one come together.'],
  ['can', CAN, ['A cylinder', 'The rectangle rolls into a tube, and the circles close it.'], [['A cone', 'That rolls up from a slice of a circle, and has one circle.'], ['A ball', 'No flat pattern makes a ball without stretching.'], ['A tube open at both ends', 'The two circles close the ends.']], 'A rectangle rolls up so that two of its edges join.'],
  ['cone', CONE, ['A cone', 'The slice rolls up to a point, and the circle closes it.'], [['A cylinder', 'That rolls up from a rectangle, and has two circles.'], ['Half a ball', 'A ball’s surface can’t be flattened without stretching it.'], ['A pyramid with a square base', 'That has flat sides and no circle.']], 'The two straight edges of the slice join, and its curved edge becomes a circle.'],
  ['hex', HEX, ['A prism with six-sided ends', 'The six rectangles wrap around, and the ends close it.'], [['A pyramid with a six-sided base', 'That has one six-sided piece and six triangles.'], ['A box', 'That has six rectangles, but nothing with six sides.'], ['A cylinder', 'It’s close to one, but its sides are flat and its ends have corners.']], 'Six rectangles make a tube with six sides.'],
  ['penta', PENTA, ['A pyramid with a five-sided base', 'The five triangles fold up and meet at one point.'], [['A prism with five-sided ends', 'That has two ends and five rectangles.'], ['A flat five-pointed star', 'That’s the pattern before it’s folded.'], ['A pyramid with a triangle base', 'That has four faces. This has six.']], 'The middle piece stays down, and the triangles lean in until their tips meet.'],
  ['tray', TRAY, ['A box with no lid', 'Count the pieces: five, and a closed box has six sides.'], [['A closed box', 'That takes six rectangles, and there are five.'], ['A prism with triangle ends', 'There are no triangles here.'], ['A box with no lid and no bottom', 'The rectangle in the middle is its bottom.']], 'The four outer rectangles fold up around the middle one.'],
  ['longbox', LONGBOX, ['A closed box', 'Four rectangles wrap around, and the last two close the ends.'], [['A box with no lid', 'Six pieces cover all six sides.'], ['A prism with six-sided ends', 'It has six rectangles, but nothing with six sides.'], ['A cylinder', 'It folds along straight lines, and there are no circles.']], 'Four rectangles make a tube with four sides, and two are left for its ends.'],
] as readonly (readonly [string, Unfold, Said, readonly Said[], string])[]).map(([id, fig, right, wrong, how]) => ({ id: `name-${id}`, at: 1, kind: 'what it folds into', fixed: true, fig, tell: 'This is one flat piece. Fold or roll it up.', ask: 'What does it make?', how: ['Count the pieces and what shape each one is.', how], four: [right, wrong[0], wrong[1], wrong[2]] }))

const LENGTHS: Item[] = ([
  ['tray', flat('A rectangle 5 wide and 3 tall. A rectangle 5 wide and 2 tall is on its top edge. On its right edge is one 3 tall and ? wide. The other two sides have rectangles that match these.', { row: [3, 2, 5, 2], pieces: [box(2, 3, 5, 2), box(2, -2, 5, 2)], sizes: [[[2, 5], [7, 5], '5'], [[0, 0], [0, 3], '3'], [[7, 5], [7, 3], '2'], [[7, 3], [9, 3], '?']] }), 'This folds up into a box with no lid.', 'What number belongs where the question mark is?', 2, ['Folded up, the top flap and the right flap stand next to each other and share an upright edge.', 'So both are as tall as the box is: 2.'], [[3, 'That’s the side this flap is joined along. The question is how far it sticks out.'], [5, 'That’s how long the bottom is.']]],
  ['wrap', flat('Four rectangles side by side, all 6 tall. They’re 4, 3, 4 and ? wide. On the first one’s top edge is a rectangle 4 wide and 3 tall, with one like it below.', { row: [6, 4, 3, 4, 3], pieces: [box(0, 6, 4, 3), box(0, -3, 4, 3)], sizes: [[[4, 6], [7, 6], '3'], [[7, 6], [11, 6], '4'], [[11, 6], [14, 6], '?'], [[14, 6], [14, 0], '6'], [[0, 9], [4, 9], '4']] }), 'This folds up into a closed box.', 'What number belongs where the question mark is?', 3, ['The four rectangles wrap once around the box.', 'The second and the fourth end up across from each other, so they match: 3.'], [[4, 'That’s the third one, and it faces the first.'], [6, 'That’s how tall it is.']]],
  ['prism', flat('Three rectangles side by side, all 10 tall. They’re 5, 6 and ? wide. On the middle one’s top edge is a triangle with sides 5, 6 and 7, the 5 on the left, with one like it below.', { row: [10, 5, 6, 7], pieces: [[[5, 10], [11, 10], [6, 14.9]], [[5, 0], [11, 0], [6, -4.9]]], sizes: [[[5, 10], [6, 14.9], '5'], [[6, 14.9], [11, 10], '7'], [[11, 10], [18, 10], '?'], [[0, 10], [5, 10], '5']] }), 'This folds up into a prism.', 'What number belongs where the question mark is?', 7, ['Each side of the triangle meets the end of one rectangle.', 'The sides of 5 and 6 have theirs. The last rectangle goes with the last side, 7.'], [[5, 'The first rectangle takes that side.'], [6, 'The middle rectangle takes that side.'], [10, 'That’s how long the prism is.']]],
  ['can', flat('A rectangle 7 inches tall. A circle with a radius of 3 inches touches its top edge, and one like it touches its bottom edge.', { pieces: [box(0, 0, 18.85, 7)], rounds: [[9.4, 10, 3], [9.4, -3, 3]], sizes: [[[0, 0], [0, 7], '7']] }), 'This rolls up into a cylinder. Its circles have a radius of 3 inches.', 'What number, times π, is the length of the rectangle’s long edge, in inches?', 6, ['The long edge wraps once around the circle.', 'The distance around is 2 × π × 3 inches, which is 6 × π.'], [[3, 'That’s the radius. Once around is 2 × π × the radius.'], [9, 'That’s the circle’s area. The edge goes around it.'], [7, 'That’s how tall the cylinder is.']]],
  ['roll', undefined, 'A sheet 10π inches wide and 4 inches tall rolls up into a tube 4 inches tall, with no overlap.', 'What is the radius of the tube, in inches?', 5, ['The width becomes the distance around: 2 × π × the radius.', 'That’s 10 × π, so the radius is 10 ÷ 2 = 5.'], [[10, 'That’s the diameter. The distance around is π × the diameter.'], [20, 'Divide by 2. The distance around is twice the radius times π.']]],
  ['tent', undefined, 'A pattern has a square with sides of 8 cm and a triangle on each side. Each triangle is 5 cm from its base to its tip. It folds up into a pyramid.', 'How many centimeters tall is the pyramid?', 3, ['Folded up, each triangle leans in. Its 5 cm is the longest side of a right triangle inside.', 'From the middle of the square to its edge is 4 cm.', 'The height is `√(5^2 − 4^2) = 3`.'], [[5, 'That’s along the leaning face. The height goes straight up.'], [4, 'That’s from the middle of the base to its edge.']]],
  ['cone-tall', undefined, 'A slice of a circle with a radius of 10 cm rolls up into a cone. The circle that closes it has a radius of 6 cm.', 'How many centimeters tall is the cone?', 8, ['The slice’s radius becomes the slanted side of the cone, 10 cm.', 'Inside is a right triangle: 6 across, 10 on the slant.', 'The height is `√(10^2 − 6^2) = 8`.'], [[10, 'That’s along the slant. The height goes straight up.'], [4, 'Lengths around a right angle don’t subtract like that. Use their squares.']]],
  ['cone-round', undefined, 'A quarter of a circle, with a radius of 12 inches, rolls up into a cone.', 'What is the radius of the circle that closes it, in inches?', 3, ['The quarter’s curved edge is a quarter of 2 × π × 12, which is 6 × π.', 'That edge goes once around the small circle, so 2 × π × its radius is 6 × π.', 'Its radius is 3.'], [[12, 'That becomes the slanted side of the cone.'], [6, 'The curved edge is 6 × π, and that’s 2 × π × the radius.'], [4, 'It’s a quarter of the circle, so a quarter of its radius.']]],
] as readonly (readonly [string, Unfold | undefined, string, string, number, readonly string[], readonly (readonly [number, string])[]])[]).map(([id, fig, tell, ask, num, how, off]) => ({ id: `length-${id}`, at: 2, kind: 'lengths that match', fixed: true, ...(fig ? { fig } : {}), tell, ask, num, how, off }))

const COUNTS: Item[] = ([
  ['pyr6', 'A pyramid stands on a base with six sides.', 'How many edges does it have?', 12, ['Six edges go around the base.', 'Six more go up from its corners to the tip: 6 + 6 = 12.'], [[18, 'A prism with that base has 18. A pyramid has no edges around the top.'], [6, 'Those go around the base. More go up to the tip.'], [7, 'That’s its faces, or its corners.']]],
  ['prism18', 'A prism has 18 edges in all.', 'How many sides does each end have?', 6, ['A prism has the edges of one end, the edges of the other, and one from each corner to the next end.', 'That’s three equal groups: 18 ÷ 3 = 6.'], [[9, 'That shares them between the two ends. Some edges run from one end to the other.'], [18, 'Each end has only a third of the edges.'], [8, 'That’s how many faces it has.']]],
  ['prism-faces', 'A prism has ends with eight sides.', 'How many faces does it have?', 10, ['One rectangle goes with each side of an end, so 8.', 'The two ends are faces too: 8 + 2 = 10.'], [[8, 'The two ends are faces too.'], [9, 'There are two ends.'], [24, 'That’s its edges.']]],
  ['snip', 'A small piece is cut off one corner of a cube. The cut leaves a triangle.', 'How many edges does the solid have now?', 15, ['A cube has 12 edges, and all of them are still there, three a bit shorter.', 'The triangle adds 3 new ones: 12 + 3 = 15.'], [[12, 'The triangle has three edges of its own.'], [9, 'The three edges at that corner are shorter, but still there.'], [14, 'That adds only two. Count the triangle’s edges.']]],
  ['snip-corners', 'A small piece is cut off every corner of a cube. Each cut leaves a triangle, and none of them touch.', 'How many corners does the solid have now?', 24, ['Each cut takes one corner away and leaves the three corners of a triangle.', 'A cube has 8 corners: 8 × 3 = 24.'], [[32, 'The old corners are gone.'], [16, 'Each cut leaves three corners, not two.'], [8, 'Each of the old corners is now three.']]],
  ['eight', 'A closed solid has 8 faces, and all of them are triangles.', 'How many edges does it have?', 12, ['Eight triangles have 8 × 3 = 24 sides.', 'Two sides join at every edge: 24 ÷ 2 = 12.'], [[24, 'Each edge belongs to two faces, so that counts them all twice.'], [6, 'That’s how many corners it has.']]],
  ['ball', 'The usual soccer ball is sewn from 12 pieces with five sides and 20 pieces with six sides.', 'How many seams join two pieces?', 90, ['The pieces have 12 × 5 = 60 and 20 × 6 = 120 sides, 180 in all.', 'Each seam uses two of them: 180 ÷ 2 = 90.'], [[180, 'Each seam joins two sides, so that counts them all twice.'], [32, 'That’s the number of pieces.'], [60, 'That’s its corners.']]],
  ['euler', 'A solid with flat faces, and no holes, dents or bumps, has 9 faces and 9 corners.', 'How many edges does it have?', 16, ['A cube has 6 faces and 8 corners, 14 in all, and 12 edges: 2 fewer. That’s so for every solid with flat faces and no holes, dents or bumps.', 'So there are 9 + 9 − 2 = 16.'], [[18, 'Take 2 away. A cube shows it: 6 + 8 = 14, and it has 12 edges.'], [20, 'The 2 is taken away, not added. A cube shows it: 6 + 8 = 14, and it has 12 edges.']]],
  ['pyr-corners', 'A pyramid has 10 faces, counting its base.', 'How many corners does it have?', 10, ['One face is the base, so 9 are triangles, and the base has 9 sides.', 'Its corners are 9 around the base and the tip: 9 + 1 = 10.'], [[9, 'The tip is a corner too.'], [11, 'The base is one of the 10 faces.'], [18, 'That’s its edges.']]],
  ['glue', 'A pyramid with a square base is glued onto a cube, so that the squares match exactly.', 'How many faces does the new solid have?', 9, ['The cube has 6 faces and the pyramid has 5, so 11 in all.', 'The two that are glued together are inside now: 11 − 2 = 9.'], [[11, 'The two glued faces are hidden inside.'], [10, 'Both of the glued faces are gone, not just one.']]],
] as readonly (readonly [string, string, string, number, readonly string[], readonly (readonly [number, string])[]])[]).map(([id, tell, ask, num, how, off]) => ({ id: `count-${id}`, at: 2, kind: 'faces, edges and corners', fixed: true, tell, ask, num, how, off }))

/** For the tests: every pattern of six squares here. */
export const PATTERNS = { folding: NETS, others: DUDS, meeting: MEET }
export const NET_MAKER: FullMaker = handmade('ma.s17.11',
  'Seeing what a flat piece folds into, and what ends up touching what.',
  'Keep one piece still and fold the rest. In a straight row of squares, two with one between them end up across from each other. Where three squares share a corner, the two loose edges there close up. Edges that meet are always the same length. With no holes, dents or bumps, faces plus corners is 2 more than edges.',
  [...CLOSE, ...NAMED, ...OPPOSITE, ...LENGTHS, ...COUNTS, ...EDGES, ...SIXTH, ...WHICH])
