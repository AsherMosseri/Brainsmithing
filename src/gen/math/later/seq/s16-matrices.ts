// Strand 16, second half: matrices. A matrix is written by its rows,
// [1, 2; 3, 4], and typed box by box.

import { apart, D, frac, grid, inField, keep, lopsided, m, N, neg, pt, range, signed, skill, sum, total, until, word, type At, type Frac, type FullMaker, type R, type Vals, type Wrong } from './kit.ts'

type M = readonly (readonly number[])[]
type Num = number | Frac
const FORM = { form: 'matrix', letters: 'x' } as const
/** "[1, −2; 0, 3]" */
const mat = (rows: readonly (readonly (Num | string)[])[]): string => `[${rows.map((r) => r.map((x) => (typeof x === 'string' ? x : N(x))).join(', ')).join('; ')}]`
const each = (a: M, f: (x: number, i: number, j: number) => number): number[][] => a.map((r, i) => r.map((x, j) => f(x, i, j) + 0))
const add = (a: M, b: M, s = 1): number[][] => each(a, (x, i, j) => x + s * b[i][j])
const scale = (a: M, k: number): number[][] => each(a, (x) => k * x)
const mul = (a: M, b: M): number[][] => a.map((r) => b[0].map((_, j) => total(r.map((x, k) => x * b[k][j]))))
const det = ([[a, b], [c, d]]: M): number => a * d - b * c
const same = (a: M, b: M): boolean => a.length === b.length && a.every((r, i) => r.length === b[i].length && r.every((x, j) => x === b[i][j]))
/** Divided by the determinant: d and a swapped, b and c with their signs turned. */
const inverse = (a: M): Frac[][] => { const q = det(a), [[x, y], [z, w]] = a; return [[w, -y], [-z, x]].map((r) => r.map((t) => frac(t, q))) }
/** A matrix of numbers up to so much in size, with at most one 0. */
const some = (r: R, rows: number, cols: number, most: number): number[][] => until(() => { const a = range(rows).map(() => range(cols).map(() => signed(r, 0, most, 0.35) + 0)); return a.flat().filter((x) => x === 0).length > 1 ? null : a })
/** Kept with a problem as text, a row at a time. */
const saved = (a: M): string => a.map((r) => r.join(' ')).join('/')
const load = (v: Vals, k: string): number[][] => word(v, k).split('/').map((r) => r.split(' ').map(Number))
/** "3 × 4 + 2 × (−1)": a row along, a column down. */
const across = (row: readonly number[], col: readonly number[]): string => row.map((x, i) => `${i ? neg(x) : N(x)} × ${neg(col[i])}`).join(' + ')
const column = (a: M, j: number): number[] => a.map((r) => r[j])
const spot = (i: number, j: number): string => `row ${i + 1}, column ${j + 1}`
const ONE = [[1, 0], [0, 1]] as const

// ---------- 16.06 Adding and scaling matrices ----------

const GOODS = [['shops', 'pens', 'pads', 'has'], ['schools', 'balls', 'nets', 'has'], ['libraries', 'novels', 'comics', 'has'], ['kitchens', 'plates', 'cups', 'has']] as const
const S1606 = skill('ma.s16.06',
  'Working with whole boxes of numbers at once.',
  'A matrix is numbers in rows and columns. To add two, add the numbers that sit in the same place. So they have to be the same shape. To multiply a matrix by a number, multiply every number in it. With those two moves, you can solve for a matrix the way you solve for `x`.',
  [
    {
      kind: 'add or take away', at: [6, 0, 0],
      make(r) { const wide = r.bool(0.3), a = some(r, 2, wide ? 3 : 2, 9), b = some(r, 2, wide ? 3 : 2, 9), minus = r.bool(); return { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix is ${m(minus ? 'A − B' : 'A + B')}?`, v: keep({ s: minus ? -1 : 1 }, { a: saved(a), b: saved(b) }), text: mat(add(a, b, minus ? -1 : 1)), ...FORM } },
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'), o = v.s < 0 ? '−' : '+', c = add(a, b, v.s); return [`Go place by place. ${v.s < 0 ? 'Take' : 'Add'} the numbers that sit in the same place.`, ...a.map((r, i) => `Row ${i + 1}: ${r.map((x, j) => `${N(x)} ${o} ${neg(b[i][j])} = ${N(c[i][j])}`).join(', ')}.`), `So it’s ${m(mat(c))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'); return [[mat(add(a, b, -v.s)), v.s < 0 ? 'That adds them.' : 'That takes one from the other.'], ...(v.s < 0 ? [[mat(add(b, a, -1)), `That’s ${m('B − A')}.`] as Wrong] : [[mat(each(a, (x, i, j) => x * b[i][j])), 'That multiplies the numbers in each place.'] as Wrong])] },
    },
    {
      kind: 'times a number', at: [5, 0, 0],
      make: (r) => until(() => { const wide = r.bool(0.3), a = some(r, 2, wide ? 3 : 2, 9), k = signed(r, 2, 6, 0.35); return same(a, scale(a, k)) ? null : { q: `What matrix is ${m(`${N(k)}${mat(a)}`)}?`, v: keep({ k }, { a: saved(a) }), text: mat(scale(a, k)), ...FORM } }),
      steps(v) { const a = load(v, 'a'), c = scale(a, v.k); return [`The ${N(v.k)} multiplies every number, not only the first.`, ...a.map((r, i) => `Row ${i + 1}: ${r.map((x, j) => `${N(v.k)} × ${neg(x)} = ${N(c[i][j])}`).join(', ')}.`), `So it’s ${m(mat(c))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'); return [[mat(each(a, (x, i) => (i ? x : v.k * x))), 'The number multiplies both rows.'], [mat(each(a, (x) => x + v.k)), 'That adds the number to each place. Multiply.'], [mat(each(a, (x, i, j) => (i || j ? x : v.k * x))), 'The number multiplies every place.']] },
    },
    {
      kind: 'both at once', at: [0, 6, 0],
      make: (r) => until(() => { const a = some(r, 2, 2, 6), b = some(r, 2, 2, 6), j = r.int(2, 5), k = signed(r, 1, 4, 0.65); return k === 1 ? null : { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix is ${m(sum([[j, 'A'], [k, 'B']]))}?`, v: keep({ j, k }, { a: saved(a), b: saved(b) }), text: mat(add(scale(a, j), b, k)), ...FORM } }),
      steps(v) { const a = scale(load(v, 'a'), v.j), b = scale(load(v, 'b'), Math.abs(v.k)); return [`First ${m(`${v.j}A = ${mat(a)}`)}.`, ...(Math.abs(v.k) > 1 ? [`Then ${m(`${Math.abs(v.k)}B = ${mat(b)}`)}.`] : []), `${v.k < 0 ? 'Take the second from the first' : 'Add them'}, place by place. In row 1, column 1: ${N(a[0][0])} ${v.k < 0 ? '−' : '+'} ${neg(b[0][0])} = ${N(a[0][0] + Math.sign(v.k) * b[0][0])}.`, `So it’s ${m(mat(add(a, b, Math.sign(v.k))))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'); return [[mat(add(scale(a, v.j), b, -v.k)), 'Check whether the second one is added or taken away.'], ...(Math.abs(v.k) > 1 ? [[mat(add(scale(a, v.j), b, Math.sign(v.k))), `${m('B')} is multiplied too.`] as Wrong] : []), [mat(add(a, b, v.k)), `${m('A')} is multiplied by ${v.j}.`]] },
    },
    {
      kind: 'a missing number', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const a = some(r, 2, 2, 7), b = some(r, 2, 2, 7), i = r.int(0, 1), j = r.int(0, 1), k = r.int(2, 5), s = r.bool() ? 1 : -1, x = a[i][j], c = k * x + s * b[i][j], shown = a.map((row, p) => row.map((y, q) => (p === i && q === j ? 'x' : y))); return { q: `Say that ${m(`A = ${mat(shown)}`)} and ${m(`B = ${mat(b)}`)}. In ${spot(i, j)}, ${m(`${k}A ${s < 0 ? '−' : '+'} B`)} has ${N(c)}. What is ${m('x')}?`, v: { k, s, x, y: b[i][j], c, i, j }, num: x } }),
      steps: ({ k, s, x, y, c }) => [`Only that place matters. There, ${m('A')} has ${m('x')} and ${m('B')} has ${N(y)}.`, `So ${k} times ${m('x')}, ${s < 0 ? 'less' : 'plus'} ${N(y)}, is ${N(c)}.`, `Undo the ${N(y)}: ${N(c)} ${s < 0 ? '+' : '−'} ${neg(y)} = ${N(k * x)}.`, `${N(k * x)} ÷ ${k} = ${N(x)}`],
      slips: ({ k, s, x, y, c }): Wrong[] => [[k * x, `Now divide by ${k}.`], [frac(c + s * y, k), `${s < 0 ? 'Taking away is undone by adding' : 'Adding is undone by taking away'}.`], [frac(c, k), `Deal with the ${N(y)} from ${m('B')} first.`]],
    },
    {
      kind: 'solve for a matrix', at: [0, 0, 6],
      make: (r) => until(() => { const a = some(r, 2, 2, 7), x = some(r, 2, 2, 6), k = r.int(2, 4), s = r.bool(0.6) ? 1 : -1, b = add(scale(x, k), a, s); return Math.max(...b.flat().map(Math.abs)) > 30 ? null : { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix ${m('X')} makes ${m(`${k}X ${s < 0 ? '−' : '+'} A = B`)} true?`, v: keep({ k, s }, { a: saved(a), b: saved(b), x: saved(x) }), text: mat(x), ...FORM } }),
      steps(v) { const b = load(v, 'b'), a = load(v, 'a'), c = add(b, a, -v.s); return [`Work as you would for a number. First ${v.s < 0 ? 'add' : 'take'} ${m('A')} ${v.s < 0 ? 'to' : 'from'} both sides.`, `That leaves ${m(`${v.k}X = ${mat(c)}`)}.`, `Divide every number by ${v.k}: ${m(`X = ${mat(load(v, 'x'))}`)}`] },
      slips(v): Wrong[] { const b = load(v, 'b'), a = load(v, 'a'), c = add(b, a, -v.s), wrong = add(b, a, v.s); return [[mat(c), `That’s ${m(`${v.k}X`)}. Divide by ${v.k}.`], [mat(wrong.map((r) => r.map((x) => frac(x, v.k)))), `${v.s < 0 ? 'Add' : 'Take'} ${m('A')} ${v.s < 0 ? 'to' : 'from'} both sides.`], [mat(b.map((r, i) => r.map((x, j) => frac(x - v.s * v.k * a[i][j], v.k)))), `Deal with ${m('A')} before you divide.`]] },
    },
    {
      kind: 'what a place means', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const [who, one, two] = r.pick(GOODS), b = range(2).map(() => [r.int(2, 9), r.int(2, 9)]), k = r.int(2, 6), i = r.int(0, 1), j = r.int(0, 1), out = r.bool(0.4), a = b.map((row) => row.map((x) => (out ? k * x + r.int(1, 15) : r.int(10, 40)))), n = a[i][j] + (out ? -k : k) * b[i][j]; return new Set([...a.flat(), ...b.flat()]).size < 8 ? null : { q: `Rows are two ${who}, and columns are ${one} and ${two}. ${m(`S = ${mat(a)}`)} is how many each has now. ${m(`D = ${mat(b)}`)} is how many each ${out ? 'gives away' : 'gets'} in a week. How many ${j ? two : one} will the ${i ? 'second' : 'first'} one have after ${k} weeks?`, v: keep({ k, i, j, s: out ? -1 : 1, a: a[i][j], b: b[i][j], o: a[j][i], p: b[j][i], w: a[1 - i][j], u: b[1 - i][j] }), num: n } }),
      steps: ({ k, i, j, s, a, b }) => [`After ${k} weeks they have ${m(`S ${s < 0 ? '−' : '+'} ${k}D`)}.`, `The ${i ? 'second' : 'first'} one is row ${i + 1}, and what’s asked for is column ${j + 1}.`, `${m('S')} has ${a} there, and ${m('D')} has ${b}: ${a} ${s < 0 ? '−' : '+'} ${k} × ${b} = ${a + s * k * b}`],
      slips: ({ k, i, j, s, a, b, o, p, w, u }): Wrong[] => [[a + s * b, `That’s after one week. There are ${k}.`], [w + s * k * u, 'That’s the other row.'], [i === j ? a - s * k * b : o + s * k * p, i === j ? 'Check whether the number goes up or down.' : 'Rows go across, and columns go down.'], [k * b, `Start from what they have now, in ${m('S')}.`]],
    },
  ])

// ---------- 16.07 Multiplying matrices ----------

const S1607 = skill('ma.s16.07',
  'Multiplying one matrix by another.',
  'Each number in `AB` comes from a row of `A` and a column of `B`. Go along the row and down the column. Multiply in pairs, and add. Row 1 and column 2 make the number in row 1, column 2. So rows of `A` must be as long as columns of `B`. Order matters: `BA` is usually different.',
  [
    {
      kind: 'one place', at: [6, 0, 0], apart: /the other corner/,
      make(r) { const a = some(r, 2, 2, 6), b = some(r, 2, 2, 6), i = r.int(0, 1), j = r.int(0, 1); return { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What number is in ${spot(i, j)} of ${m('AB')}?`, v: keep({ i, j }, { a: saved(a), b: saved(b) }), num: mul(a, b)[i][j] } },
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'), row = a[v.i], col = column(b, v.j); return [`It comes from row ${v.i + 1} of ${m('A')} and column ${v.j + 1} of ${m('B')}.`, `The row is ${row.map(N).join(', ')}. The column is ${col.map(N).join(', ')}, going down.`, `First times first, second times second, then add: ${across(row, col)} = ${N(mul(a, b)[v.i][v.j])}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'), { i, j } = v; return [[a[i][j] * b[i][j], 'That multiplies the two numbers in that place. Use a whole row and a whole column.'], [total(a[i].map((x, k) => x * b[j][k])), `Go down a column of ${m('B')}, not along a row.`], [mul(b, a)[i][j], `That’s ${m('BA')}. The row comes from the first matrix.`], [mul(a, b)[j][i], 'That’s the number in the other corner: the row comes first.']] },
    },
    {
      kind: 'a row times a column', at: [5, 0, 0], apart: true,
      make(r) { const n = r.pick([2, 3, 3]), a = some(r, 1, n, 7), b = some(r, n, 1, 7); return { q: `${m(`${mat(a)}${mat(b)}`)} has one number in it. What is it?`, v: keep({}, { a: saved(a), b: saved(b) }), num: mul(a, b)[0][0] } },
      steps(v) { const row = load(v, 'a')[0], col = column(load(v, 'b'), 0); return ['Go along the row and down the column, one pair at a time.', `The pairs multiply to ${row.map((x, i) => N(x * col[i])).join(', ')}.`, `Add them: ${row.map((x, i) => (i ? neg(x * col[i]) : N(x * col[i]))).join(' + ')} = ${N(total(row.map((x, i) => x * col[i])))}`] },
      slips(v): Wrong[] { const row = load(v, 'a')[0], col = column(load(v, 'b'), 0); return [[total(row) * total(col), 'Multiply each pair first, then add.'], [row[0] * col[0], 'That’s only the first pair.'], [total(row) + total(col), 'Multiply the pairs before you add.'], [total(row.map((x, i) => x * col[col.length - 1 - i])), 'The first in the row goes with the top of the column.']] },
    },
    {
      kind: 'the whole product', at: [0, 6, 0], apart: true,
      make(r) { const a = some(r, 2, 2, 5), b = some(r, 2, 2, 5); return { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix is ${m('AB')}?`, v: keep({}, { a: saved(a), b: saved(b) }), text: mat(mul(a, b)), ...FORM } },
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'), c = mul(a, b); return [...[0, 1].map((i) => `Row ${i + 1} of ${m('A')} with each column of ${m('B')}: ${[0, 1].map((j) => `${across(a[i], column(b, j))} = ${N(c[i][j])}`).join(', then ')}.`), `Row 1 makes the top row and row 2 the bottom one: ${m(mat(c))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'), c = mul(a, b); return [[mat(each(a, (x, i, j) => x * b[i][j])), 'That multiplies place by place. Use a row and a column for each number.'], [mat(mul(b, a)), `That’s ${m('BA')}. The rows come from the first matrix.`], [mat([[c[0][0], c[1][0]], [c[0][1], c[1][1]]]), 'The rows and columns are swapped: row 1 makes the top row.'], [mat(add(a, b)), 'That adds them.']] },
    },
    {
      kind: 'what shape', at: [0, 4, 0], told: true, apart: true,
      make: (r) => until(() => { const [p, q, s] = [r.int(1, 6), r.int(2, 6), r.int(1, 6)], cells = r.bool(0.6); return p === s && !cells ? null : { q: cells ? `The matrix ${m('A')} has ${p} row${p > 1 ? 's' : ''} and ${q} columns, and ${m('B')} has ${q} rows and ${s} column${s > 1 ? 's' : ''}. How many numbers are in ${m('AB')}?` : `The matrix ${m('A')} has ${q} columns, and ${m('B')} has ${s} column${s > 1 ? 's' : ''}. The product ${m('AB')} can be worked out. How many rows does ${m('B')} have?`, v: { p, q, s, cells: Number(cells) }, num: cells ? p * s : q } }),
      steps: ({ p, q, s, cells }) => (cells ? [`They fit together, since a row of ${m('A')} and a column of ${m('B')} both have ${q} numbers.`, `Every row of ${m('A')} goes with every column of ${m('B')}, and each pair makes one number.`, `${p} × ${s} = ${p * s}`] : [`Each number in ${m('AB')} pairs a row of ${m('A')} with a column of ${m('B')}, so the two are the same length.`, `A row of ${m('A')} has ${q} numbers, one for each of its columns.`, `So a column of ${m('B')} has ${q} too, and that’s how many rows ${m('B')} has: ${q}`]),
      slips: ({ p, q, s, cells }): Wrong[] => (cells ? [[p * q, `That’s how many are in ${m('A')}.`], [q * s, `That’s how many are in ${m('B')}.`], [p + s, 'Every row goes with every column, so multiply.'], [p * q * s, 'That’s how many times you multiply. Each set of pairs adds up to one number.']] : [[s, `That’s its columns. They can be any number, whatever ${m('A')} is.`], [q * s, `That’s how many numbers are in ${m('B')}.`]]),
    },
    {
      kind: 'other shapes', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const [p, q, s] = r.pick([[2, 3, 2], [2, 3, 2], [3, 2, 2], [2, 2, 3], [2, 3, 1], [3, 2, 1]]), a = some(r, p, q, 4), b = some(r, q, s, 4); return { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix is ${m('AB')}?`, v: keep({ p, q, s }, { a: saved(a), b: saved(b) }), text: mat(mul(a, b)), ...FORM } }),
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'), c = mul(a, b); return [`${m('A')} has ${v.p} rows and ${m('B')} has ${v.s} column${v.s > 1 ? 's' : ''}, so ${m('AB')} has ${v.p} row${v.p > 1 ? 's' : ''} and ${v.s} column${v.s > 1 ? 's' : ''}.`, ...a.map((row, i) => `Row ${i + 1}: ${range(v.s).map((j) => `${across(row, column(b, j))} = ${N(c[i][j])}`).join(', then ')}.`), `So it’s ${m(mat(c))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'), c = mul(a, b); return [[mat(each(c, (x, i, j) => x - a[i][v.q - 1] * b[v.q - 1][j])), 'Go all the way to the end of the row, and all the way down the column.'], [mat(each(c, (x) => -x)), 'Check the signs.'], ...(v.p === v.s ? [[mat(range(v.s).map((j) => range(v.p).map((i) => c[i][j]))), 'The rows and columns are swapped: row 1 makes the top row.'] as Wrong] : [])] },
    },
    {
      kind: 'does the order matter', at: [0, 0, 5],
      make: (r) => until(() => { const a = some(r, 2, 2, 4), b = some(r, 2, 2, 4), d = add(mul(a, b), mul(b, a), -1), sq = r.bool(0.35), c = mul(a, a); return sq ? (same(c, each(a, (x) => x * x)) ? null : { q: `${m(`A = ${mat(a)}`)}. What matrix is ${m('A^2')}, which is ${m('A')} times ${m('A')}?`, v: keep({ sq: 1 }, { a: saved(a), b: saved(a) }), text: mat(c), ...FORM }) : d.flat().every((x) => x === 0) ? null : { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix is ${m('AB − BA')}?`, v: keep({ sq: 0 }, { a: saved(a), b: saved(b) }), text: mat(d), ...FORM } }),
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'); return v.sq ? [`Squaring a matrix is ${m('A')} times ${m('A')}: rows with columns, not each number squared.`, ...[0, 1].map((i) => `Row ${i + 1}: ${[0, 1].map((j) => `${across(a[i], column(a, j))} = ${N(mul(a, a)[i][j])}`).join(', then ')}.`), `So it’s ${m(mat(mul(a, a)))}`] : ['For numbers this would be 0. For matrices, the order matters.', `Rows of ${m('A')} with columns of ${m('B')}: ${m(`AB = ${mat(mul(a, b))}`)}.`, `Rows of ${m('B')} with columns of ${m('A')}: ${m(`BA = ${mat(mul(b, a))}`)}.`, `Take the second from the first: ${m(mat(add(mul(a, b), mul(b, a), -1)))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'); return v.sq ? [[mat(each(a, (x) => x * x)), 'That squares each number. Multiply the matrix by itself, rows with columns.'], [mat(scale(a, 2)), 'That’s twice the matrix.']] : [['[0, 0; 0, 0]', 'That would be so for numbers. Work both products out: they come out different.'], [mat(add(mul(b, a), mul(a, b), -1)), `That’s ${m('BA − AB')}.`], [mat(mul(a, b)), `That’s ${m('AB')}. Now take ${m('BA')} away.`]] },
    },
    {
      kind: 'find the number', at: [0, 0, 4], told: true, apart: /not along a row/,
      make: (r) => until(() => { const a = some(r, 2, 2, 6), b = some(r, 2, 2, 6), i = r.int(0, 1), k = r.int(0, 1), j = r.int(0, 1), x = a[i][k], c = mul(a, b)[i][j]; return !b[k][j] || Math.abs(b[k][j]) === 1 ? null : { q: `Say that ${m(`A = ${mat(a.map((row, p) => row.map((y, q) => (p === i && q === k ? 'x' : y))))}`)} and ${m(`B = ${mat(b)}`)}. In ${spot(i, j)}, ${m('AB')} has ${N(c)}. What is ${m('x')}?`, v: { x, c, i, j, by: b[k][j], y: a[i][1 - k], z: b[1 - k][j], bad: b[j][k] }, num: x } }),
      steps: ({ x, c, i, j, by, y, z }) => [`That place is row ${i + 1} of ${m('A')} with column ${j + 1} of ${m('B')}.`, `So ${N(by)} times ${m('x')}, plus ${N(y)} × ${neg(z)} = ${N(y * z)}, comes to ${N(c)}.`, `Take that away: ${N(c)} − ${neg(y * z)} = ${N(by * x)}.`, `${N(by * x)} ÷ ${neg(by)} = ${N(x)}`],
      slips: ({ c, by, y, z, bad }): Wrong[] => [[frac(c + y * z, by), 'Take the other pair away before dividing.'], [c - y * z, `Now divide by ${N(by)}.`], ...(bad ? [[frac(c - y * z, bad), `Go down the column of ${m('B')}, not along a row.`] as Wrong] : [])],
    },
  ])

// ---------- 16.08 Determinants ----------

/** Nine numbers' determinant, along the top row. */
const det3 = (a: M): number => total([0, 1, 2].map((j) => (j % 2 ? -1 : 1) * a[0][j] * det(small(a, j))))
const small = (a: M, j: number): number[][] => a.slice(1).map((r) => r.filter((_, k) => k !== j))
const sized = (n: number, d: number): string => `The matrix ${m('A')} has ${n} rows and ${n} columns, and its determinant is ${N(d)}.`
const S1608 = skill('ma.s16.08',
  'Finding the one number that says how much a matrix stretches things.',
  'For `[a, b; c, d]` the determinant is `ad − bc`: one diagonal, less the other. Without its sign, it says how many times bigger any area gets. A minus sign means a flip, and 0 means everything is squashed flat. With 3 rows, go along the top, each number times a smaller determinant. The signs go plus, minus, plus.',
  [
    {
      kind: 'two rows', at: [6, 0, 0], apart: true,
      make: (r) => { const a = some(r, 2, 2, 9); return { q: `What is the determinant of ${m(mat(a))}?`, v: keep({}, { a: saved(a) }), num: det(a) } },
      steps(v) { const [[a, b], [c, d]] = load(v, 'a'); return [`Multiply down to the right: ${N(a)} × ${neg(d)} = ${N(a * d)}.`, `Multiply the other two: ${N(b)} × ${neg(c)} = ${N(b * c)}.`, `Take the second from the first: ${N(a * d)} − ${neg(b * c)} = ${N(a * d - b * c)}`] },
      slips(v): Wrong[] { const [[a, b], [c, d]] = load(v, 'a'); return [[a * d + b * c, 'Take the second product away. Don’t add it.'], [b * c - a * d, 'That’s the other way around.'], [a * b - c * d, 'Multiply on the diagonals, not along the rows.'], [a * c - b * d, 'Multiply on the diagonals, not down the columns.']] },
    },
    {
      kind: 'an area', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const a = some(r, 2, 2, 7), d = Math.abs(det(a)); return d < 2 || a.flat().includes(0) ? null : { q: `Two sides of a parallelogram start at (0, 0). One ends at ${m(pt(a[0][0], a[1][0]))} and the other at ${m(pt(a[0][1], a[1][1]))}. What is its area?`, v: keep({}, { a: saved(a) }), num: d } }),
      steps(v) { const a = load(v, 'a'), [[p, q], [s, t]] = a, d = det(a); return [`The matrix with those two points as columns, ${m(mat(a))}, turns a square of area 1 into this shape.`, `Its determinant, without any minus sign, is the area: ${N(p)} × ${neg(t)} − ${neg(q)} × ${neg(s)} = ${N(d)}${d > 0 ? '' : '.'}`, ...(d > 0 ? [] : [`The minus sign means the shape was flipped over. An area is never negative, so it’s ${-d}`])] },
      slips(v): Wrong[] { const a = load(v, 'a'), [[p, q], [s, t]] = a; return [[-Math.abs(det(a)), 'An area is never negative. The minus sign means the shape was flipped over.'], [Math.abs(p * t + q * s), 'Take the second product away.'], [D(frac(Math.abs(det(a)), 2)), 'Half of that is the triangle between the two sides.']] },
    },
    {
      kind: 'three rows', at: [0, 6, 0], apart: true,
      make: (r) => until(() => { const a = some(r, 3, 3, 4), d = det3(a); return Math.abs(d) > 120 || a[0].some((x) => x === 0) ? null : { q: `What is the determinant of ${m(mat(a))}?`, v: keep({}, { a: saved(a) }), num: d } }),
      steps(v) { const a = load(v, 'a'), ds = [0, 1, 2].map((j) => det(small(a, j))), t = [0, 1, 2].map((j) => (j % 2 ? -1 : 1) * a[0][j] * ds[j]); return ['Go along the top row. For each number, cover its row and its column, and take the determinant of the four that are left.', ...[0, 1, 2].map((j) => `For ${N(a[0][j])}, that’s ${N(small(a, j)[0][0])} × ${neg(small(a, j)[1][1])} − ${neg(small(a, j)[0][1])} × ${neg(small(a, j)[1][0])} = ${N(ds[j])}.`), 'The signs go plus, minus, plus, so the middle one is taken away.', `Multiply each by its number: ${N(a[0][0])} × ${neg(ds[0])} − ${neg(a[0][1])} × ${neg(ds[1])} + ${neg(a[0][2])} × ${neg(ds[2])} = ${N(total(t))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), ds = [0, 1, 2].map((j) => a[0][j] * det(small(a, j))); return [[total(ds), 'The middle one is taken away: the signs go plus, minus, plus.'], [ds[0], 'That’s only the first number’s part.'], [-det3(a), 'Check the signs: they go plus, minus, plus.'], [a[0][0] * a[1][1] * a[2][2] - a[0][2] * a[1][1] * a[2][0], 'With 3 rows there are more than two diagonals.']] },
    },
    {
      kind: 'find the missing number', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const a = some(r, 2, 2, 8), i = r.int(0, 1), j = r.int(0, 1), across_ = a[1 - i][1 - j], other = a[i][1 - j] * a[1 - i][j], s = i === j ? 1 : -1; return !across_ || Math.abs(across_) === 1 || !other || !a[i][j] ? null : { q: `The number ${m('x')} is missing. The determinant of ${m(mat(a.map((row, p) => row.map((y, q) => (p === i && q === j ? 'x' : y)))))} is ${N(det(a))}. What is ${m('x')}?`, v: { x: a[i][j], by: across_, other, s, d: det(a) }, num: a[i][j] } }),
      steps: ({ x, by, other, s, d }) => [s > 0 ? `One diagonal is ${N(by)} times ${m('x')}, and the other is ${N(other)}.` : `The first diagonal is ${N(other)}, and the other is ${N(by)} times ${m('x')}.`, s > 0 ? `So ${N(by)} times ${m('x')} is the determinant with ${N(other)} put back: ${N(d)} + ${neg(other)} = ${N(by * x)}.` : `So ${N(by)} times ${m('x')} is what was taken from ${N(other)} to leave ${N(d)}: ${N(other)} − ${neg(d)} = ${N(by * x)}.`, `${N(by * x)} ÷ ${neg(by)} = ${N(x)}`],
      slips: ({ x, by, other, s, d }): Wrong[] => [[by * x, `Now divide by ${N(by)}.`], [frac(s > 0 ? d - other : other + d, by), 'Check the sign. The second diagonal is taken away.'], [-x, 'Check the sign. The second diagonal is taken away.']],
    },
    {
      kind: 'when it’s zero', at: [0, 0, 5],
      make: (r) => until(() => { const p = r.int(2, 12), f = r.pick(range(p * p, 1).filter((x) => (p * p) % x === 0 && x <= 36 && p * p / x <= 36)) * (r.bool(0.3) ? -1 : 1), g = (p * p) / f; return { q: `For what values of ${m('x')} is the determinant of ${m(mat([['x', f], [g, 'x']]))} 0? List every one.`, v: { p, f, g }, text: `${N(-p)}, ${p}`, form: 'set', letters: 'x' } }),
      steps: ({ p, f, g }) => [`One diagonal is ${m('x')} times ${m('x')}. The other is ${N(f)} × ${neg(g)} = ${N(f * g)}.`, `The determinant is 0 when they’re the same, so ${m('x')} squared is ${f * g}.`, `Two numbers do that: ${m(`${N(-Math.abs(p))}, ${Math.abs(p)}`)}`],
      slips: ({ p, f, g }): Wrong[] => [[N(Math.abs(p)), `Its opposite, ${N(-Math.abs(p))}, has the same square.`], [N(f * g), `That’s ${m('x')} squared.`], [N(-Math.abs(p)), `Its opposite, ${Math.abs(p)}, has the same square.`]],
    },
    {
      kind: 'every number multiplied', at: [0, 0, 2], told: true, apart: true,
      make: (r) => until(() => { const d = signed(r, 2, 12, 0.3), k = r.int(2, 5), n = r.pick([2, 2, 3]); return Math.abs(d * k ** n) > 900 ? null : { q: `${sized(n, d)} What is the determinant of ${m(`${k}A`)}?`, v: { d, k, n }, num: d * k ** n } }),
      steps: ({ d, k, n }) => [`Every row is multiplied by ${k}, and there are ${n} rows.`, `Each row makes the determinant ${k} times as big: ${range(n).map(() => k).join(' × ')} = ${k ** n}.`, `${N(d)} × ${k ** n} = ${N(d * k ** n)}`],
      slips: ({ d, k, n }): Wrong[] => [[d * k, `That’s for one row. All ${n} rows are multiplied.`], [d * k * n, `Each row multiplies by ${k} again. Multiply, don’t add.`]],
    },
    {
      kind: 'one row multiplied', at: [0, 0, 2], told: true, apart: true,
      make: (r) => until(() => { const d = signed(r, 2, 12, 0.3), k = r.int(2, 5), n = r.pick([2, 2, 3]); return { q: `${sized(n, d)} Only its first row is multiplied by ${k}. What is the determinant now?`, v: { d, k, n }, num: d * k } }),
      steps: ({ d, k }) => ['Every product in the determinant has exactly one number from the first row.', `So each one is ${k} times as big, and so is the determinant.`, `${N(d)} × ${k} = ${N(d * k)}`],
      slips: ({ d, k, n }): Wrong[] => [[d * k ** n, 'Only one row is multiplied, not all of them.'], [d + k, 'It multiplies. It doesn’t add.']],
    },
    {
      kind: 'two rows swapped', at: [0, 0, 1], told: true,
      make(r) { const d = signed(r, 2, 40, 0.4); return { q: `The determinant of ${m('A')} is ${N(d)}. Its two rows are swapped, top for bottom. What is the determinant now?`, v: { d }, num: -d } },
      steps: ({ d }) => [`The diagonals ${m('ad − bc')} turn into ${m('cb − da')}, the same two products the other way around.`, `So only the sign changes: ${N(-d)}`],
      slips: ({ d }): Wrong[] => [[d, 'The two diagonals trade places, so the sign changes.'], [0, 'It isn’t squashed flat. It’s flipped over.']],
    },
    {
      kind: 'of a product', at: [0, 0, 2], told: true, apart: true,
      make(r) { const d = signed(r, 2, 12, 0.3), e = signed(r, 2, 9, 0.3); return { q: `The determinant of ${m('A')} is ${N(d)}, and the determinant of ${m('B')} is ${N(e)}. They are the same shape. What is the determinant of ${m('AB')}?`, v: { d, e }, num: d * e } },
      steps: ({ d, e }) => ['Without its sign, a determinant is how many times bigger an area gets. A minus sign is a flip.', `${m('AB')} does ${m('B')} and then ${m('A')}, so the two multiply. Two flips cancel, as two minus signs do.`, `${N(d)} × ${neg(e)} = ${N(d * e)}`],
      slips: ({ d, e }): Wrong[] => [[d + e, 'The two multiply. They don’t add.'], [-d * e, 'Check the sign: one minus sign stays, and two cancel.']],
    },
  ])

// ---------- 16.09 Inverses and systems ----------

/** A matrix with a small determinant: 1 or −1, or one that makes fractions. */
const withDet = (r: R, ok: (d: number) => boolean, most = 6): number[][] => until(() => { const a = some(r, 2, 2, most); return ok(det(a)) && !a.flat().includes(0) && a[0][0] !== a[1][1] ? a : null })
const S1609 = skill('ma.s16.09',
  'Undoing a matrix, and solving two equations at once with it.',
  'A matrix times its inverse is `[1, 0; 0, 1]`, which changes nothing. For `[a, b; c, d]`, swap `a` and `d`. Turn the signs of `b` and `c`. Then divide by the determinant. If that’s 0, there’s no inverse. If `AX` is `B`, then `X` is `A`’s inverse times `B`, in that order.',
  [
    {
      kind: 'determinant of 1', at: [6, 0, 0],
      make(r) { const a = withDet(r, (d) => Math.abs(d) === 1, 9); return { q: `What matrix is the inverse of ${m(mat(a))}?`, v: keep({}, { a: saved(a) }), text: mat(inverse(a)), ...FORM } },
      steps(v) { const a = load(v, 'a'), [[p, q], [s, t]] = a, d = det(a); return [`The determinant is ${N(p)} × ${neg(t)} − ${neg(q)} × ${neg(s)} = ${N(d)}.`, `Swap ${N(p)} and ${N(t)}, and turn the signs of the other two: ${m(mat([[t, -q], [-s, p]]))}.`, d === 1 ? `Dividing by 1 changes nothing: ${m(mat(inverse(a)))}` : `Divide by −1, which turns every sign: ${m(mat(inverse(a)))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), [[p, q], [s, t]] = a, d = det(a); return [[mat([[p, -q], [-s, t]].map((r) => r.map((x) => x * d))), `Swap the ${N(p)} and the ${N(t)} too.`], [mat([[t, q], [s, p]].map((r) => r.map((x) => x * d))), 'Turn the signs of the other two.'], ...(d < 0 ? [[mat([[t, -q], [-s, p]]), 'The determinant is −1, so divide by that too.'] as Wrong] : [[mat([[-t, q], [s, -p]]), 'The signs that turn are on the other diagonal.'] as Wrong])] },
    },
    {
      kind: 'is it the inverse', at: [5, 0, 0],
      make: (r) => { const a = withDet(r, (d) => Math.abs(d) === 1, 7), [[p, q], [s, t]] = a, d = det(a), yes = r.bool(), b = yes ? inverse(a).map((x) => x.map((f) => Number(f.p))) : r.pick([[[p, -q], [-s, t]], [[t, q], [s, p]], [[-t * d, q * d], [s * d, -p * d]]]), right = same(mul(a, b), ONE); return { q: `Is ${m(mat(b))} the inverse of ${m(mat(a))}?`, v: keep({}, { a: saved(a), b: saved(b) }), yes: right } },
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'), c = mul(a, b); return [`Multiply them. An inverse has to give ${m(mat(ONE))}.`, `Row 1 of the second one with the first one’s columns: ${across(a[0], column(b, 0))} = ${N(c[0][0])}, then ${across(a[0], column(b, 1))} = ${N(c[0][1])}.`, `Row 2: ${across(a[1], column(b, 0))} = ${N(c[1][0])}, then ${across(a[1], column(b, 1))} = ${N(c[1][1])}.`, same(c, ONE) ? 'That’s 1, 0 and 0, 1, so yes' : `The product has to be 1, 0 and 0, 1, and it’s ${c[0].map(N).join(', ')} and ${c[1].map(N).join(', ')}. So no`] },
    },
    {
      kind: 'divide by the determinant', at: [0, 5, 0],
      make: (r) => until(() => { const a = withDet(r, (d) => Math.abs(d) > 1 && Math.abs(d) < 13, 7); return { q: `What matrix is the inverse of ${m(mat(a))}?`, v: keep({}, { a: saved(a) }), text: mat(inverse(a)), ...FORM } }),
      steps(v) { const a = load(v, 'a'), [[p, q], [s, t]] = a, d = det(a); return [`The determinant is ${N(p)} × ${neg(t)} − ${neg(q)} × ${neg(s)} = ${N(d)}.`, `Swap ${N(p)} and ${N(t)}, and turn the signs of the other two: ${m(mat([[t, -q], [-s, p]]))}.`, `Divide every number by ${N(d)}: ${m(mat(inverse(a)))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), [[p, q], [s, t]] = a, d = det(a), by = (rows: M) => mat(rows.map((r) => r.map((x) => frac(x, d)))); return [[mat([[t, -q], [-s, p]]), `Divide by the determinant, ${N(d)}.`], [by([[p, -q], [-s, t]]), `Swap the ${N(p)} and the ${N(t)} too.`], [by([[t, q], [s, p]]), 'Turn the signs of the other two.'], [mat([[t, -q], [-s, p]].map((r) => r.map((x) => x * d))), 'Divide by the determinant. Don’t multiply.']] },
    },
    {
      kind: 'solve a system', at: [0, 6, 0], apart: true,
      make: (r) => until(() => { const a = withDet(r, (d) => Math.abs(d) <= 9 && d !== 0, 5), x = [[signed(r, 1, 6)], [signed(r, 1, 6)]], b = mul(a, x); return Math.max(...b.flat().map(Math.abs)) > 40 ? null : { q: `${m(`${mat(a)}[x; y] = ${mat(b)}`)}. What are ${m('x')} and ${m('y')}? Answer as (x, y).`, v: keep({ x: x[0][0], y: x[1][0] }, { a: saved(a), b: saved(b) }), text: pt(x[0][0], x[1][0]), form: 'pair', letters: 'xy' } }),
      steps(v) { const a = load(v, 'a'), b = load(v, 'b'), [[p, q], [s, t]] = a, d = det(a), n = [[t, -q], [-s, p]], c = mul(n, b); return ['Undo the matrix with its inverse. Leave the dividing until last.', `Swap one diagonal and turn the signs of the other: ${m(mat(n))}. The determinant is ${N(d)}.`, `Multiply that by the right side: ${across(n[0], column(b, 0))} = ${N(c[0][0])}, and ${across(n[1], column(b, 0))} = ${N(c[1][0])}.`, `Divide both by ${N(d)}: ${m(pt(v.x, v.y))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'), [[p, q], [s, t]] = a, d = det(a), c = mul([[t, -q], [-s, p]], b), w = mul(a, b); return [...(d === 1 ? [] : [[pt(c[0][0], c[1][0]), `Divide by the determinant, ${N(d)}.`] as Wrong]), [pt(w[0][0], w[1][0]), 'That multiplies by the matrix again. Use its inverse.'], [pt(v.y, v.x), `The top number is ${m('x')}.`], [pt(-v.x, -v.y), 'Check the sign of the determinant.']] },
    },
    {
      kind: 'solve for a matrix', at: [0, 0, 6], apart: true,
      make: (r) => until(() => { const a = withDet(r, (d) => Math.abs(d) === 1 || Math.abs(d) === 2, 5), x = some(r, 2, 2, 5), left = r.bool(0.65), b = left ? mul(a, x) : mul(x, a); return same(mul(a, x), mul(x, a)) || Math.max(...b.flat().map(Math.abs)) > 40 ? null : { q: `${m(`A = ${mat(a)}`)} and ${m(`B = ${mat(b)}`)}. What matrix ${m('X')} makes ${m(left ? 'AX = B' : 'XA = B')} true?`, v: keep({ left: Number(left) }, { a: saved(a), b: saved(b), x: saved(x) }), text: mat(x), ...FORM } }),
      steps(v) { const a = load(v, 'a'), inv = inverse(a), b = load(v, 'b'), x = load(v, 'x'), whole = inv.flat().every((f) => f.q === 1n); return [`Find the inverse of ${m('A')}. Its determinant is ${N(det(a))}, so it’s ${m(mat(inv))}.`, `${m('A')} is on the ${v.left ? 'left' : 'right'} of ${m('X')}, so its inverse has to go on the ${v.left ? 'left' : 'right'} of ${m('B')}.`, ...(whole ? [`The top row: ${(v.left ? [across(inv[0].map((f) => Number(f.p)), column(b, 0)), across(inv[0].map((f) => Number(f.p)), column(b, 1))] : [across(b[0], inv.map((r) => Number(r[0].p))), across(b[0], inv.map((r) => Number(r[1].p)))]).map((t, j) => `${t} = ${N(x[0][j])}`).join(', then ')}.`] : []), `Multiplied out, that’s ${m(mat(x))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), b = load(v, 'b'), [[p, q], [s, t]] = a, d = det(a), n = [[t, -q], [-s, p]], by = (rows: M) => mat(rows.map((r) => r.map((x) => frac(x, d)))); return [[by(v.left ? mul(b, n) : mul(n, b)), `The inverse goes on the ${v.left ? 'left' : 'right'} of ${m('B')}. For matrices, the order matters.`], [mat(v.left ? mul(a, b) : mul(b, a)), `That multiplies by ${m('A')} again. Use its inverse.`], ...(d === 1 ? [] : [[mat(v.left ? mul(n, b) : mul(b, n)), `Divide by the determinant, ${N(d)}.`] as Wrong])] },
    },
    {
      kind: 'no inverse', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const b = r.int(1, 6), k = signed(r, 2, 6, 0.3), c = signed(r, 1, 6, 0.3), i = r.int(0, 3), full = [[b, c], [b * k, c * k]], x = full.flat()[i], s = r.bool(0.4) ? r.int(1, 4) : 0; return b * k === c || Math.abs(x) > 30 ? null : { q: `${m(mat(full.map((row, p) => row.map((y, q) => (p * 2 + q === i ? (s ? `x + ${s}` : 'x') : y)))))} has no inverse. What is ${m('x')}?`, v: keep({ i, s, x: x - s, y: x }, { a: saved(full) }), num: x - s } }),
      steps(v) { const [[p, q], [s, t]] = load(v, 'a'), main = v.i === 0 || v.i === 3, partner = [t, s, q, p][v.i], other = main ? q * s : p * t, pair = main ? [q, s] : [p, t]; return ['There’s no inverse when the determinant is 0: you can’t divide by it.', `So the two diagonals multiply to the same number. The one with no ${m('x')} is ${N(pair[0])} × ${neg(pair[1])} = ${N(other)}.`, `The other is ${N(partner)} times ${v.s ? 'the missing number' : m('x')}. ${N(other)} ÷ ${neg(partner)} = ${N(v.y)}${v.s ? '.' : ''}`, ...(v.s ? [`That’s ${m(`x + ${v.s}`)}, so take ${v.s} away: ${N(v.y)} − ${v.s} = ${N(v.x)}`] : [])] },
      slips(v): Wrong[] { return [[-v.x, 'Check the sign: the two diagonals have to be equal.'], ...(v.s ? [[v.y, `That’s ${m(`x + ${v.s}`)}.`] as Wrong, [v.y + v.s, `Take the ${v.s} away.`] as Wrong] : []), [0, 'The determinant has to be 0, not the missing number.']] },
    },
  ])

// ---------- 16.10 Matrices as transformations ----------

const TURNS: readonly { a: M; name: string; short: string }[] = [
  { a: [[0, -1], [1, 0]], name: 'a quarter turn counterclockwise about the origin', short: 'turned a quarter turn counterclockwise' },
  { a: [[-1, 0], [0, -1]], name: 'a half turn about the origin', short: 'turned a half turn' },
  { a: [[0, 1], [-1, 0]], name: 'a quarter turn clockwise about the origin', short: 'turned a quarter turn clockwise' },
  { a: [[1, 0], [0, -1]], name: 'a reflection over the x-axis', short: 'reflected over the x-axis' },
  { a: [[-1, 0], [0, 1]], name: 'a reflection over the y-axis', short: 'reflected over the y-axis' },
  { a: [[0, 1], [1, 0]], name: 'a reflection over the line y = x', short: 'reflected over the line y = x' },
  { a: [[2, 0], [0, 2]], name: 'a stretch to twice the size from the origin', short: 'moved to twice as far from the origin' },
  { a: [[2, 0], [0, 1]], name: 'a stretch to twice as wide', short: 'stretched to twice as wide' },
  { a: [[1, 0], [0, 2]], name: 'a stretch to twice as tall', short: 'stretched to twice as tall' },
]
/** Where a matrix takes a point. */
const go = (a: M, [x, y]: readonly [number, number]): At => [a[0][0] * x + a[0][1] * y + 0, a[1][0] * x + a[1][1] * y + 0]
const S1610 = skill('ma.s16.10',
  'Moving every point of the plane with four numbers.',
  'Write a point as a column, and multiply. The matrix’s first column is where (1, 0) goes, and its second is where (0, 1) goes. Every other point follows from those two. For one move after another, multiply the matrices. The first move goes on the right, next to the point.',
  [
    {
      kind: 'where a point goes', at: [6, 0, 0], apart: true,
      make: (r) => until(() => { const a = some(r, 2, 2, 5), p: At = [signed(r, 1, 6), signed(r, 1, 6)], q = go(a, p); return { q: `Where does ${m(mat(a))} take the point ${m(pt(...p))}? Answer as (x, y).`, v: keep({ x: p[0], y: p[1] }, { a: saved(a) }), text: pt(...q), form: 'pair', letters: 'xy' } }),
      steps(v) { const a = load(v, 'a'), q = go(a, [v.x, v.y]); return [`Write the point as a column, ${m(`[${N(v.x)}; ${N(v.y)}]`)}, and multiply.`, `Across: ${across(a[0], [v.x, v.y])} = ${N(q[0])}.`, `Up: ${across(a[1], [v.x, v.y])} = ${N(q[1])}.`, `So it goes to ${m(pt(...q))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), q = go(a, [v.x, v.y]), w = go([[a[0][0], a[1][0]], [a[0][1], a[1][1]]], [v.x, v.y]); return [[pt(...w), 'Go along the rows of the matrix, not down its columns.'], [pt(q[1], q[0]), 'The top row gives how far across.'], [pt(a[0][0] * v.x, a[1][1] * v.y), 'Each row uses both numbers of the point.']] },
    },
    {
      kind: 'read the columns', at: [5, 0, 0], told: true, apart: true,
      make: (r) => until(() => { const a = some(r, 2, 2, 7); return a[0][1] === a[1][0] ? null : { q: `A matrix takes (1, 0) to ${m(pt(a[0][0], a[1][0]))} and (0, 1) to ${m(pt(a[0][1], a[1][1]))}. What matrix is it?`, v: keep({}, { a: saved(a) }), text: mat(a), ...FORM } }),
      steps(v) { const a = load(v, 'a'); return ['Multiplying by a column of 1 and 0 picks out the first column of the matrix. So that’s where (1, 0) goes.', `The first column is ${N(a[0][0])} on top and ${N(a[1][0])} below. The second is where (0, 1) goes: ${N(a[0][1])} on top and ${N(a[1][1])} below.`, `Side by side: ${m(mat(a))}`] },
      slips(v): Wrong[] { const [[p, q], [s, t]] = load(v, 'a'); return [[mat([[p, s], [q, t]]), 'Each point goes down a column, not along a row.'], [mat([[q, p], [t, s]]), 'The first column is where (1, 0) goes.']] },
    },
    {
      kind: 'from a picture', at: [0, 6, 0], tight: true,
      make: (r) => until(() => { const t = r.pick(TURNS), from = lopsided(r, 5, 4), to = from.map((p) => go(t.a, p)); return !inField(to) || !apart(from, to, 0) || from.some(([x, y]) => x === 0 && y === 0) ? null : { q: 'A matrix takes ABC to DEF, A to D and B to E. What matrix is it?', v: keep({ i: TURNS.indexOf(t) }, { a: saved(t.a) }), fig: grid({ shapes: [{ at: from, names: 'ABC', dash: true }, { at: to, names: 'DEF' }] }), text: mat(t.a), ...FORM } }),
      steps(v) { const a = load(v, 'a'); return [`Look at what happens to each corner. It’s ${TURNS[v.i].name}.`, `That takes (1, 0) to ${m(pt(a[0][0], a[1][0]))}, which is the first column.`, `It takes (0, 1) to ${m(pt(a[0][1], a[1][1]))}, which is the second.`, `Side by side: ${m(mat(a))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'); return [...(v.i < 3 && v.i !== 1 ? [[mat(scale(a, -1)), 'That turns it the other way.'] as Wrong] : [[mat(scale(a, -1)), 'Check where a corner goes with that.'] as Wrong]), [mat([[a[1][0], a[1][1]], [a[0][0], a[0][1]]]), 'The top row gives how far across, and the bottom row how far up.'], [mat(ONE), 'That one changes nothing.']] },
    },
    {
      kind: 'one move, then another', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const s = r.pick(TURNS), t = r.pick(TURNS), c = mul(t.a, s.a); return s === t || same(c, ONE) ? null : { q: `Every point is ${s.short}. Then every point is ${t.short}. ${[s, t].some((x) => x.short.startsWith('turned')) ? 'Turns are about the origin. ' : ''}What one matrix does both?`, v: { i: TURNS.indexOf(s), j: TURNS.indexOf(t) }, text: mat(c), ...FORM } }),
      steps({ i, j }) { const s = TURNS[i], t = TURNS[j], one = go(s.a, [1, 0]), two = go(s.a, [0, 1]); return ['Follow (1, 0) and (0, 1) through both moves. Where they end up are the columns.', `(1, 0) goes to ${m(pt(...one))}, and then to ${m(pt(...go(t.a, one)))}.`, `(0, 1) goes to ${m(pt(...two))}, and then to ${m(pt(...go(t.a, two)))}.`, `So it’s ${m(mat(mul(t.a, s.a)))}. ${m(`${mat(t.a)}${mat(s.a)} = ${mat(mul(t.a, s.a))}`)} says the same: the second matrix times the first.`] },
      slips({ i, j }): Wrong[] { const s = TURNS[i].a, t = TURNS[j].a; return [[mat(mul(s, t)), 'That does the second move first. The first move goes on the right.'], [mat(t), 'That’s only the second move.'], [mat(s), 'That’s only the first move.'], [mat(add(s, t)), 'One move after another is multiplying, not adding.']] },
    },
    {
      kind: 'name the move', at: [0, 0, 4],
      make: (r) => { const t = r.pick(TURNS), wrong = r.shuffle(TURNS.filter((x) => x !== t)).slice(0, 3), why = (x: typeof t) => `That one takes (1, 0) to ${pt(x.a[0][0], x.a[1][0])} and (0, 1) to ${pt(x.a[0][1], x.a[1][1])}.`, Cap = (s: string) => s[0].toUpperCase() + s.slice(1); return { q: `What does ${m(mat(t.a))} do to every point?`, v: { i: TURNS.indexOf(t) }, right: { text: Cap(t.name), why: why(t) }, wrong: wrong.map((x) => ({ text: Cap(x.name), why: why(x) })) } },
      steps({ i }) { const t = TURNS[i]; return ['Read the columns: they’re where (1, 0) and (0, 1) go.', `(1, 0) goes to ${m(pt(t.a[0][0], t.a[1][0]))}, and (0, 1) goes to ${m(pt(t.a[0][1], t.a[1][1]))}.`, `Picture both, and see what does that: ${t.name[0].toUpperCase()}${t.name.slice(1)}`] },
    },
    {
      kind: 'what happens to an area', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const a = some(r, 2, 2, 5), d = Math.abs(det(a)), s = r.int(2, 20), back = r.bool(0.3); return d < 2 ? null : { q: back ? `The matrix ${m(mat(a))} takes a shape to one with area ${s * d}. What was the area of the shape it started from?` : `A shape has an area of ${s}. The matrix ${m(mat(a))} moves every point of it. What is the area of the new shape?`, v: keep({ s, d, back: Number(back) }, { a: saved(a) }), num: back ? s : s * d } }),
      steps(v) { const a = load(v, 'a'), [[p, q], [s, t]] = a; return ['Without its sign, the determinant says how many times bigger every area gets.', `${N(p)} × ${neg(t)} − ${neg(q)} × ${neg(s)} = ${N(det(a))}${det(a) < 0 ? `. The minus sign means it’s flipped over, so areas get ${v.d} times as big` : ''}.`, v.back ? `Go back by dividing: ${v.s * v.d} ÷ ${v.d} = ${v.s}` : `${v.s} × ${v.d} = ${v.s * v.d}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), [[p, q], [s, t]] = a, e = Math.abs(p * t + q * s); return [[v.back ? v.s * v.d * v.d : frac(v.s, v.d), v.back ? 'That goes forward again. Divide.' : 'That goes backward. Multiply.'], ...(det(a) < 0 ? [[-(v.back ? v.s : v.s * v.d), 'An area is never negative.'] as Wrong] : []), ...(e ? [[v.back ? frac(v.s * v.d, e) : v.s * e, 'The determinant takes the second diagonal away.'] as Wrong] : []), [v.back ? v.s * v.d - v.d : v.s + v.d, 'It multiplies the area. It doesn’t add to it.']] },
    },
    {
      kind: 'where it came from', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const a = withDet(r, (d) => Math.abs(d) <= 5 && d !== 0, 4), p: At = [signed(r, 1, 6), signed(r, 1, 6)], q = go(a, p); return p[0] === q[0] && p[1] === q[1] ? null : { q: `The matrix ${m(mat(a))} takes a point to ${m(pt(...q))}. Where was the point before, as (x, y)?`, v: keep({ x: p[0], y: p[1], u: q[0], w: q[1] }, { a: saved(a) }), text: pt(...p), form: 'pair', letters: 'xy' } }),
      steps(v) { const a = load(v, 'a'), [[p, q], [s, t]] = a, d = det(a), n = [[t, -q], [-s, p]], c = go(n, [v.u, v.w]); return ['Undo the move with the inverse.', `Swap one diagonal and turn the signs of the other: ${m(mat(n))}. The determinant is ${N(d)}.`, `${across(n[0], [v.u, v.w])} = ${N(c[0])}, and ${across(n[1], [v.u, v.w])} = ${N(c[1])}.`, `Divide both by ${N(d)}: ${m(pt(v.x, v.y))}`] },
      slips(v): Wrong[] { const a = load(v, 'a'), [[p, q], [s, t]] = a, c = go([[t, -q], [-s, p]], [v.u, v.w]); return [[pt(...go(a, [v.u, v.w])), 'That moves it forward again. Use the inverse.'], ...(det(a) === 1 ? [] : [[pt(...c), `Divide by the determinant, ${N(det(a))}.`] as Wrong]), [pt(v.y, v.x), 'The top number is how far across.']] },
    },
  ])

export const MATRIX_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s16.06': S1606, 'ma.s16.07': S1607, 'ma.s16.08': S1608, 'ma.s16.09': S1609, 'ma.s16.10': S1610 }
