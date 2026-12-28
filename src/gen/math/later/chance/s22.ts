// Strand 22, second part: the shape of data and which numbers suit it, two-way
// tables, scatter plots, lines of fit, and the normal distribution. Every
// picture is made from the numbers in the question, and data is picked so that
// the right choice is plain.

import type { At, Bell, Chart, Counts, Scatter } from '../../../../diagram/types.ts'
import { Cap, frac, m, N, range, S, scaled, skill, someOf, sum, total, until, wd, words, type Ask, type FullMaker, type R, type Vals, type Wrong } from './kit.ts'

const show = (x: number): string => S(scaled(Math.round(x * 100), 2))
/** A number with hundredths at most, exactly. */
const D2 = (x: number) => scaled(Math.round(x * 100), 2)

// ---------- 22.07 Shape, center and spread ----------

const RIGHT = 'Skewed right', LEFT = 'Skewed left', EVEN = 'Symmetric, with one peak', TWO = 'Two peaks'
const SHAPES = [RIGHT, LEFT, EVEN, TWO] as const
type ShapeName = typeof SHAPES[number]
/** How many are at each number, for a shape anyone would call the same thing. */
function heights(r: R, shape: ShapeName, most = 6): number[] {
  if (shape === EVEN) { const [a, b, c] = [r.int(1, 2), r.int(2, 4), r.int(4, 5)]; return b < c && a < b ? [a, b, c, most, c, b, a] : heights(r, shape, most) }
  if (shape === TWO) { const a = r.int(1, 3), b = r.int(1, 3); return [a, most - r.int(0, 1), r.int(3, 4), r.int(0, 1), r.int(2, 3), most - r.int(0, 1), b] }
  const right = [r.int(3, 5), most, r.int(3, 5), r.int(2, 3), r.int(1, 2), 1, 1, ...(r.bool() ? [1] : [])]
  return shape === RIGHT ? right : right.reverse()
}
const DOTS = ['Songs on each playlist', 'Goals in each game', 'Shots made in each round', 'Books on each shelf', 'Laps in each practice'] as const
const BARS = [['Minutes waiting', 5], ['Days until a reply', 2], ['Pages in each story', 10], ['Miles driven', 20]] as const
function shaped(r: R, shape: ShapeName, form = r.bool() ? 'dots' : 'histogram'): Chart {
  if (form === 'dots') { const xs = heights(r, shape), from = r.int(0, 9); return { kind: 'chart', form: 'dots', title: r.pick(DOTS), along: xs.map((_, i) => String(from + i)), values: xs } }
  const xs = heights(r, shape, 6), step = r.pick([2, 4]), [title, wide] = r.pick(BARS)
  return { kind: 'chart', form: 'histogram', title, along: range(xs.length + 1).map((i) => String(i * wide)), values: xs.map((x) => (x * step) / 2), step }
}
const seen: Record<ShapeName, string> = {
  [RIGHT]: 'Most of the data is low, and a long tail runs out to the right.', [LEFT]: 'Most of the data is high, and a long tail runs out to the left.',
  [EVEN]: 'The two sides match, like a mirror, with one peak in the middle.', [TWO]: 'It’s high in two places, with a gap between them.',
}
const notShape: Record<ShapeName, string> = {
  [RIGHT]: 'Skewed right means a long tail on the right.', [LEFT]: 'Skewed left means a long tail on the left.', [EVEN]: 'Symmetric means that the left side mirrors the right.', [TWO]: 'Two peaks means two high places with a low one between them.',
}
const mean = (xs: readonly number[]): number => total(xs) / xs.length
const middle = (xs: readonly number[]): number => { const s = [...xs].sort((a, b) => a - b), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2 }
const MED_IQR = 'Median and interquartile range', MEAN_SD = 'Mean and standard deviation', MIX_A = 'Mean and interquartile range', MIX_B = 'Median and standard deviation'
const PAIRS = 'Keep the pairs together: the median goes with the interquartile range, and the mean with the standard deviation.'
const MATCHED: readonly { of: string; a: string; b: string; unit: string; low: number; high: number; more: string; less: string }[] = [
  { of: 'Travel times', a: 'Route A', b: 'Route B', unit: 'minutes', low: 18, high: 40, more: 'usually takes longer', less: 'is usually quicker' },
  { of: 'Battery life', a: 'Phone A', b: 'Phone B', unit: 'hours', low: 10, high: 30, more: 'usually lasts longer', less: 'usually runs out sooner' },
  { of: 'Game scores', a: 'Team A', b: 'Team B', unit: 'points', low: 40, high: 70, more: 'usually scores more', less: 'usually scores less' },
  { of: 'Daily high temperatures', a: 'City A', b: 'City B', unit: 'degrees', low: 50, high: 80, more: 'is usually warmer', less: 'is usually cooler' },
]
const S2207 = skill('ma.s22.07',
  'Choosing the numbers that sum a set of data up fairly.',
  'Look at the shape first. A long tail on one side means the data is skewed that way. A tail or a far-off value drags the mean toward it and hardly moves the median. So use the median and the interquartile range for skewed data, and the mean and the standard deviation when both sides match.',
  [
    {
      kind: 'shape', at: [5, 0, 0], same: (_, p) => ['shape', JSON.stringify(p.diagram)],
      make(r) { const shape = r.pick(SHAPES); return { q: 'What is the shape of this data?', v: { shape: SHAPES.indexOf(shape) }, fig: shaped(r, shape), right: { text: shape, why: seen[shape] }, wrong: SHAPES.filter((x) => x !== shape).map((x) => ({ text: x, why: notShape[x] })) } },
      steps: (v) => ['Look for one side that trails off much further than the other.', seen[SHAPES[v.shape]], `So the shape is: ${SHAPES[v.shape]}`],
    },
    {
      kind: 'one value moves', at: [5, 0, 0], same: (_, p) => ['moves', p.prompt],
      make: (r) => until(() => {
        const xs = someOf(r, 5, 3, 20), up = 5 * r.int(2, 8), of = r.bool(0.6) ? 1 : 0, last = xs[4]
        return { q: `Change the ${last} in ${words(xs.map(String))} to ${last + up}. How much does the ${of ? 'mean' : 'median'} go up? If it doesn’t, answer 0.`, v: { a: xs[0], b: xs[1], c: xs[2], d: xs[3], e: last, up, of }, num: of ? up / 5 : 0 } satisfies Ask
      }),
      steps: (v) => (v.of ? [`The total goes up by ${v.e + v.up} − ${v.e} = ${v.up}.`, 'The mean shares that out among all 5 numbers.', `So the mean goes up by ${v.up} ÷ 5 = ${v.up / 5}`] : ['The median is the middle number in order.', `The biggest number got bigger, so the order is the same and the middle one is still ${v.c}.`, 'So the median goes up by 0']),
      slips: (v): Wrong[] => (v.of ? [[v.up, 'That’s how much the one number went up. The mean shares it among all 5.'], [0, 'That’s true of the median. The mean uses every number, so it moves.'], [frac(v.up, 4), 'There are 5 numbers, counting the one that changed.']] : [[frac(v.up, 5), 'That’s how much the mean goes up. The median is only the middle number.'], [v.up, 'That’s how much the biggest number went up. The middle one didn’t change.'], [v.c, 'That’s the median itself. The question is how much it changed.']]),
    },
    {
      kind: 'mean and median', at: [0, 5, 0],
      make: (r) => until(() => {
        const right = r.bool(), base = [r.int(2, 4), r.int(2, 4), r.int(1, 2), r.int(0, 1), r.int(0, 1), 1], xs = right ? base : [...base].reverse(), from = r.int(0, 6)
        if (total(xs) !== 10) return null
        const all = xs.flatMap((k, i) => Array.from({ length: k }, () => from + i)), gap = Math.round((mean(all) - middle(all)) * 100) / 100
        if (right ? gap <= 0.2 : gap >= -0.2) return null
        return { q: `How much ${right ? 'more' : 'less'} is the mean of these than their median? Answer as a decimal.`, v: { right: Number(right), from, sum: total(all), mid: middle(all), ...Object.fromEntries(xs.map((x, i) => [`n${i}`, x])) }, fig: { kind: 'chart', form: 'dots', title: r.pick(DOTS), along: xs.map((_, i) => String(from + i)), values: xs }, num: D2(Math.abs(gap)) }
      }),
      steps(v) {
        const xs = range(6).map((i) => v[`n${i}`]), rows = xs.flatMap((x, i) => (x && v.from + i ? [`${x} × ${v.from + i}`] : [])), avg = v.sum / 10
        return ['Each dot is one number, and there are 10 of them.', `Add them up: ${rows.join(' + ')} = ${v.sum}. The mean is ${v.sum} ÷ 10 = ${show(avg)}.`, `The 5th and 6th in order are in the middle, so the median is ${show(v.mid)}.`, `The tail pulls the mean ${v.right ? 'up' : 'down'}, by ${v.right ? `${show(avg)} − ${show(v.mid)}` : `${show(v.mid)} − ${show(avg)}`} = ${show(Math.abs(avg - v.mid))}`]
      },
      slips: (v): Wrong[] => [[D2(v.sum / 10), 'That’s the mean. Compare it with the median.'], [D2(v.mid), 'That’s the median. Compare it with the mean.'], [D2(Math.abs(v.sum / 10 - (v.from + 2.5))), 'That uses the middle of the scale. The median is the middle of the dots.']],
    },
    {
      kind: 'without the far one', at: [0, 5, 0],
      make: (r) => until(() => {
        const base = r.int(8, 40), xs = range(5).map(() => base + r.int(0, 8)), low = base > 25 && r.bool(), far = low ? r.int(1, base - 20) : base + r.int(25, 50)
        if (total(xs) % 5 || new Set(xs).size < 4) return null
        const all = r.shuffle([...xs, far])
        return { q: `In ${words(all.map(String))}, one number is far from the rest. What is the mean without it?`, v: { sum: total(xs), far, ...Object.fromEntries(xs.map((x, i) => [`n${i}`, x])) }, num: total(xs) / 5 }
      }),
      steps: (v) => [`${v.far} is far from the others, so leave it out. That leaves 5 numbers.`, `Add them: ${range(5).map((i) => v[`n${i}`]).join(' + ')} = ${v.sum}.`, `Divide by 5: ${v.sum} ÷ 5 = ${v.sum / 5}`],
      slips: (v) => [[frac(v.sum + v.far, 6), `That’s the mean with ${v.far} still in it.`], [frac(v.sum, 6), 'With one number left out, there are 5 to divide by.'], [v.sum, 'That’s the total. Divide it by 5.']],
    },
    {
      kind: 'which numbers', at: [0, 0, 5], same: (_, p) => ['which', JSON.stringify(p.diagram)],
      make(r) {
        const shape = r.pick([RIGHT, LEFT, EVEN, EVEN] as const), even = shape === EVEN
        return { q: 'By the usual rule, which center and spread suit this data?', v: { shape: SHAPES.indexOf(shape) }, fig: shaped(r, shape), right: { text: even ? MEAN_SD : MED_IQR, why: even ? 'Both sides match, so nothing pulls the mean off center, and it uses every number.' : 'A long tail pulls the mean and the standard deviation, and hardly moves these two.' },
          wrong: [{ text: even ? MED_IQR : MEAN_SD, why: even ? 'These are for skewed data. Here both sides match, so the mean and the standard deviation work, and they use every number.' : 'The long tail pulls the mean toward it and makes the standard deviation bigger.' }, { text: MIX_A, why: PAIRS }, { text: MIX_B, why: PAIRS }] }
      },
      steps: (v) => [seen[SHAPES[v.shape]], v.shape === 2 ? 'Nothing drags the mean to one side, so it’s a fair center, and the standard deviation goes with it.' : 'A tail drags the mean toward it. The median stays with most of the data, and the interquartile range goes with it.', `So use this pair: ${v.shape === 2 ? MEAN_SD : MED_IQR}`],
    },
    {
      kind: 'where the mean is', at: [0, 0, 4], same: (_, p) => ['where', JSON.stringify(p.diagram)],
      make: (r) => until(() => {
        const shape = r.pick([RIGHT, LEFT, EVEN, RIGHT, LEFT] as const), fig = shaped(r, shape, 'dots'), all = fig.values.flatMap((k, i) => Array.from({ length: k }, () => i)), gap = mean(all) - middle(all)
        if (shape === EVEN ? gap !== 0 : Math.abs(gap) < 0.4) return null
        const texts = ['Higher than the median', 'Lower than the median', 'The same as the median'], right = shape === RIGHT ? 0 : shape === LEFT ? 1 : 2
        const why = ['The mean is higher when the long tail is on the right.', 'The mean is lower when the long tail is on the left.', 'They’re the same when the two sides match.']
        return { q: 'Without working it out, where is the mean of this data?', v: { shape: SHAPES.indexOf(shape), right }, fig, right: { text: texts[right], why: seen[shape] }, wrong: [...texts.flatMap((text, i) => (i === right ? [] : [{ text, why: why[i] }])), { text: 'There’s no way to tell', why: 'The shape tells you: the mean is pulled toward a long tail.' }] }
      }),
      steps: (v) => [seen[SHAPES[v.shape]], v.right === 2 ? 'Nothing pulls the mean to one side.' : `The few ${v.right ? 'low' : 'high'} values pull the mean toward them, and the median hardly notices.`, `So the mean is: ${['Higher than the median', 'Lower than the median', 'The same as the median'][v.right]}`],
    },
    {
      kind: 'two sets', at: [0, 0, 5], told: true,
      make(r) {
        const i = r.int(0, MATCHED.length - 1), c = MATCHED[i], [ma, mb] = until(() => { const a = r.int(c.low, c.high), b = r.int(c.low, c.high); return Math.abs(a - b) >= 4 ? [a, b] : null }), [sa, sb] = until(() => { const a = r.int(3, 16), b = r.int(3, 16); return Math.abs(a - b) >= 4 ? [a, b] : null })
        const text = (up: boolean, wide: boolean) => `${c.a} ${up ? c.more : c.less}, and varies ${wide ? 'more' : 'less'}.`, up = ma > mb, wide = sa > sb
        const why = (u: boolean, w: boolean) => (u !== up && w !== wide ? 'Both parts are backward.' : u !== up ? 'The medians say what’s usual. Look at them again.' : 'The interquartile ranges say how much each one varies. A bigger one means more.')
        return { q: `${c.of}, in ${c.unit}. ${c.a} has a median of ${ma} and an interquartile range of ${sa}. ${c.b} has a median of ${mb} and an interquartile range of ${sb}. Which is true?`, v: { i, ma, mb, sa, sb }, right: { text: text(up, wide), why: 'The medians compare what’s usual, and the interquartile ranges how much they vary.' }, wrong: ([[up, !wide], [!up, wide], [!up, !wide]] as const).map(([u, w]) => ({ text: text(u, w), why: why(u, w) })) }
      },
      steps: (v) => { const c = MATCHED[v.i]; return [`Compare the medians for what’s usual: ${v.ma} is ${v.ma > v.mb ? 'more' : 'less'} than ${v.mb}, so ${c.a} ${v.ma > v.mb ? c.more : c.less}.`, `Compare the interquartile ranges for how much each varies: ${v.sa} is ${v.sa > v.sb ? 'more' : 'less'} than ${v.sb}.`, `So this is true: ${c.a} ${v.ma > v.mb ? c.more : c.less}, and varies ${v.sa > v.sb ? 'more' : 'less'}.`] },
    },
  ])

// ---------- 22.08 Two-way tables ----------

/** Two ways of sorting the same things: names for the table, and each group in words. `shows` says what the table is, `both` names the two rows, and `would` is what a group would do if they were alike. */
const SORTED = [
  { rows: ['Ninth grade', 'Tenth grade'], cols: ['Bus', 'Walk'], all: 'students', of: ['ninth graders', 'tenth graders'], who: 'who', does: ['take the bus', 'walk'], shows: 'how students get to school', both: 'in both grades', would: ['take the bus', 'walk'] },
  { rows: ['Has a cat', 'No cat'], cols: ['Dog', 'No dog'], all: 'people', of: ['cat owners', 'people without a cat'], who: 'who', does: ['have a dog', 'don’t have a dog'], shows: 'who has a cat and who has a dog', both: 'for cat owners and for people without a cat', would: ['have a dog', 'have no dog'] },
  { rows: ['Indoors', 'Outdoors'], cols: ['Tall', 'Short'], all: 'plants', of: ['indoor plants', 'outdoor plants'], who: 'that', does: ['are tall', 'are short'], shows: 'the plants at a nursery', both: 'indoors and outdoors', would: ['be tall', 'be short'] },
  { rows: ['Morning', 'Evening'], cols: ['Tea', 'Coffee'], all: 'orders', of: ['morning orders', 'evening orders'], who: 'that', does: ['were for tea', 'were for coffee'], shows: 'orders at a cafe', both: 'in the morning and the evening', would: ['have been for tea', 'have been for coffee'], past: true },
  { rows: ['In band', 'Not in band'], cols: ['Sport', 'No sport'], all: 'students', of: ['band members', 'students not in band'], who: 'who', does: ['play a sport', 'don’t play a sport'], shows: 'the students at a school', both: 'for band members and for students not in band', would: ['play a sport', 'not play a sport'] },
  { rows: ['Paperback', 'Hardcover'], cols: ['New', 'Used'], all: 'books', of: ['paperbacks', 'hardcovers'], who: 'that', does: ['are new', 'are used'], shows: 'the books at a store', both: 'for paperbacks and for hardcovers', would: ['be new', 'be used'] },
] as const
type Cells = { i: number; a: number; b: number; c: number; d: number }
/** The table for four counts: rows a b and c d, with their totals, and maybe one number left out. */
function twoWay({ i, a, b, c, d }: Cells, hide = -1): Counts {
  const t = SORTED[i], xs = [a, b, a + b, c, d, c + d, a + c, b + d, a + b + c + d].map((x, k) => (k === hide ? '?' : S(x)))
  return { kind: 'counts', cols: [...t.cols, 'Total'], rows: [[t.rows[0], ...xs.slice(0, 3)], [t.rows[1], ...xs.slice(3, 6)], ['Total', ...xs.slice(6)]] }
}
const cells = (r: R, lo: number, hi: number): Cells => ({ i: r.int(0, SORTED.length - 1), a: r.int(lo, hi), b: r.int(lo, hi), c: r.int(lo, hi), d: r.int(lo, hi) })
/** The four counts as a grid, and a row and a column by number. */
const at = (v: Vals): { cell: (r: number, c: number) => number; row: (r: number) => number; col: (c: number) => number; all: number } => { const g = [[v.a, v.b], [v.c, v.d]]; return { cell: (r, c) => g[r][c], row: (r) => g[r][0] + g[r][1], col: (c) => g[0][c] + g[1][c], all: v.a + v.b + v.c + v.d } }
const PCT = (a: number, b: number): number => (100 * a) / b
/** Row totals that make whole percents easy to come by. */
const ROUND = [20, 25, 40, 50, 60, 75, 80, 100, 120, 150, 200] as const
/** Out of 100, the count is the percent already, so that's kept for now and then. */
const tooPlain = (r: R, total: number): boolean => total === 100 && r.bool(0.9)
const S2208 = skill('ma.s22.08',
  'Seeing whether two things about the same group go together.',
  'Each count in the table belongs to a row and a column at once, and the totals are at the ends. For a percent, ask “out of what?” first. Out of everyone, divide by the total in the corner. Out of one group only, divide by that group’s own total.',
  [
    {
      kind: 'one count', at: [5, 0, 0],
      make(r) { const v = cells(r, 6, 60), t = SORTED[v.i], x = r.int(0, 1), y = r.int(0, 1), k = at(v); return { q: `How many ${t.of[x]} ${t.does[y]}?`, v: { ...v, x, y }, fig: twoWay(v), num: k.cell(x, y) } },
      steps: (v) => { const t = SORTED[v.i]; return [`Find the row for ${t.of[v.x]}: ${t.rows[v.x]}.`, `Go across to the column ${t.cols[v.y]}: ${at(v).cell(v.x, v.y)}`] },
      slips: (v) => { const k = at(v); return [[k.row(v.x), 'That’s the whole row. Stop at the right column.'], [k.col(v.y), 'That’s the whole column. Only one row of it counts.'], [k.cell(v.x, 1 - v.y), 'Right row, but the other column.'], [k.cell(1 - v.x, v.y), 'Right column, but the other row.']] },
    },
    {
      kind: 'missing count', at: [5, 0, 0],
      make(r) { const v = cells(r, 6, 60), hide = r.pick([0, 1, 3, 4, 2, 6, 8]); return { q: 'What number is missing from the table?', v: { ...v, hide }, fig: twoWay(v, hide), num: [v.a, v.b, v.a + v.b, v.c, v.d, v.c + v.d, v.a + v.c, v.b + v.d, v.a + v.b + v.c + v.d][hide] } },
      steps(v) {
        const k = at(v), r = Math.floor(v.hide / 3), c = v.hide % 3
        if (r === 2 && c === 2) return ['It’s the total of everything, so add the two row totals.', `${k.row(0)} + ${k.row(1)} = ${k.all}`]
        if (c === 2) return ['It’s the total of its row, so add the two counts in the row.', `${k.cell(r, 0)} + ${k.cell(r, 1)} = ${k.row(r)}`]
        if (r === 2) return ['It’s the total of its column, so add the two counts above it.', `${k.cell(0, c)} + ${k.cell(1, c)} = ${k.col(c)}`]
        return ['The two counts in its row add up to the row’s total.', `So take the other one from the total: ${k.row(r)} − ${k.cell(r, 1 - c)} = ${k.cell(r, c)}`]
      },
      slips(v) { const k = at(v), r = Math.floor(v.hide / 3), c = v.hide % 3; return r < 2 && c < 2 ? [[k.row(r) + k.cell(r, 1 - c), 'The total already has both counts in it. Take the other one away.'], [k.cell(r, 1 - c), 'That’s the other count in the row.'], [k.all - k.row(r), 'That’s the total of the other row.']] : [[r === 2 && c === 2 ? k.all + k.all : c === 2 ? Math.abs(k.cell(r, 0) - k.cell(r, 1)) : Math.abs(k.cell(0, c) - k.cell(1, c)), 'A total adds the counts. It doesn’t take one from the other.']] },
    },
    {
      kind: 'percent of all', at: [0, 5, 0],
      make: (r) => until(() => { const v = { ...cells(r, 4, 80), x: r.int(0, 1), y: r.int(0, 1) }, k = at(v), t = SORTED[v.i], x = k.cell(v.x, v.y); return ![50, 80, 100, 120, 150, 160, 200, 240, 250].includes(k.all) || tooPlain(r, k.all) || (100 * x) % k.all || (100 * x) % k.row(v.x) === 0 ? null : { q: `What percent of all the ${t.all} are ${t.of[v.x]} ${t.who} ${t.does[v.y]}?`, v, fig: twoWay(v), num: PCT(x, k.all) } }),
      steps: (v) => { const k = at(v), x = k.cell(v.x, v.y); return [`“Of all” means out of the total in the corner: ${k.all}.`, `The count in both groups is ${x}.`, `${x} ÷ ${k.all} × 100 = ${PCT(x, k.all)}`] },
      slips: (v) => { const k = at(v), x = k.cell(v.x, v.y); return [[x, `That’s how many. Compare it with all ${k.all}.`], [frac(100 * x, k.row(v.x)), 'That’s out of one row. “Of all” means out of the total in the corner.'], [frac(100 * x, k.col(v.y)), 'That’s out of one column. “Of all” means out of the total in the corner.'], [frac(100 * k.row(v.x), k.all), 'That’s the whole row. Only one column of it counts.']] },
    },
    {
      kind: 'percent of a group', at: [0, 5, 0],
      make: (r) => until(() => { const v = { ...cells(r, 4, 90), x: r.int(0, 1), y: r.int(0, 1) }, k = at(v), t = SORTED[v.i], x = k.cell(v.x, v.y); return !(ROUND as readonly number[]).includes(k.row(v.x)) || tooPlain(r, k.row(v.x)) || (100 * x) % k.row(v.x) || x === k.cell(v.x, 1 - v.y) ? null : { q: `Of the ${t.of[v.x]}, what percent ${t.does[v.y]}?`, v, fig: twoWay(v), num: PCT(x, k.row(v.x)) } }),
      steps: (v) => { const k = at(v), x = k.cell(v.x, v.y), t = SORTED[v.i]; return [`“Of the ${t.of[v.x]}” means only that row counts. Its total is ${k.row(v.x)}.`, `In that row, ${x} are under ${t.cols[v.y]}.`, `${x} ÷ ${k.row(v.x)} × 100 = ${PCT(x, k.row(v.x))}`] },
      slips: (v) => { const k = at(v), x = k.cell(v.x, v.y); return [[frac(100 * x, k.all), 'That’s out of everything. Use only this group’s total.'], [frac(100 * x, k.col(v.y)), 'That’s the other way around: out of the column. The group you start from is the row.'], [x, 'That’s how many. Divide by the group’s total for the percent.'], [PCT(k.cell(v.x, 1 - v.y), k.row(v.x)), 'That’s the other column.']] },
    },
    {
      kind: 'the other way around', at: [0, 0, 4],
      make: (r) => until(() => { const v = { ...cells(r, 4, 90), x: r.int(0, 1), y: r.int(0, 1) }, k = at(v), t = SORTED[v.i], x = k.cell(v.x, v.y); return !(ROUND as readonly number[]).includes(k.col(v.y)) || tooPlain(r, k.col(v.y)) || (100 * x) % k.col(v.y) || x === k.cell(1 - v.x, v.y) || k.row(v.x) === k.col(v.y) ? null : { q: `Of the ${t.all} ${t.who} ${t.does[v.y]}, what percent are ${t.of[v.x]}?`, v, fig: twoWay(v), num: PCT(x, k.col(v.y)) } }),
      steps: (v) => { const k = at(v), x = k.cell(v.x, v.y), t = SORTED[v.i]; return [`This time the group to start from is a column, ${t.cols[v.y]}. Its total is ${k.col(v.y)}.`, `In that column, ${x} are ${t.of[v.x]}.`, `${x} ÷ ${k.col(v.y)} × 100 = ${PCT(x, k.col(v.y))}`] },
      slips: (v) => { const k = at(v), x = k.cell(v.x, v.y), t = SORTED[v.i]; return [[frac(100 * x, k.row(v.x)), `That starts from the ${t.of[v.x]}. The words after “of the” say which group to start from.`], [frac(100 * x, k.all), 'That’s out of everything. Use only this column’s total.'], [frac(100 * k.cell(1 - v.x, v.y), k.col(v.y)), 'That’s the other row.']] },
    },
    {
      kind: 'two groups compared', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const v = { ...cells(r, 4, 90), y: r.int(0, 1) }, k = at(v), t = SORTED[v.i], rows = [0, 1].map((x) => (100 * k.cell(x, v.y)) / k.row(x)), hi = rows[0] > rows[1] ? 0 : 1; return [0, 1].some((x) => tooPlain(r, k.row(x))) || [0, 1].some((x) => !(ROUND as readonly number[]).includes(k.row(x)) || !Number.isInteger(rows[x])) || Math.abs(rows[0] - rows[1]) < 5 || k.row(0) === k.row(1) ? null : { q: `Compare ${t.of[hi]} with ${t.of[1 - hi]}. How many percentage points higher is the percent of ${t.of[hi]} ${t.who} ${t.does[v.y]}?`, v: { ...v, hi }, fig: twoWay(v), num: Math.abs(rows[0] - rows[1]) } }),
      steps: (v) => { const k = at(v), t = SORTED[v.i], p = (x: number) => PCT(k.cell(x, v.y), k.row(x)), line = (x: number) => `${Cap(t.of[x])}: ${k.cell(x, v.y)} ÷ ${k.row(x)} × 100 = ${p(x)}.`; return ['The groups are different sizes, so compare percents, each out of its own row.', line(v.hi), line(1 - v.hi), `${p(v.hi)} − ${p(1 - v.hi)} = ${p(v.hi) - p(1 - v.hi)}`] },
      slips: (v) => { const k = at(v); return [[Math.abs(k.cell(0, v.y) - k.cell(1, v.y)), 'That compares the counts. The groups are different sizes, so turn each into a percent first.'], [PCT(k.cell(v.hi, v.y), k.row(v.hi)), 'That’s the higher percent. Take the other one away.'], [frac(100 * Math.abs(k.cell(0, v.y) - k.cell(1, v.y)), k.all), 'Each percent is out of its own row, not out of everything.']] },
    },
    {
      kind: 'if there were no link', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const v = { ...cells(r, 5, 90), x: r.int(0, 1), y: r.int(0, 1) }, k = at(v), t = SORTED[v.i], e = (k.row(v.x) * k.col(v.y)) / k.all; return !Number.isInteger(e) || k.all % 10 || (100 * k.col(v.y)) % k.all || Math.abs(e - k.cell(v.x, v.y)) < 3 || k.row(0) === k.row(1) || k.col(0) === k.col(1) ? null : { q: `The table shows ${t.shows}. Suppose the share of ${t.all} ${t.who} ${t.does[v.y]} ${'past' in t ? 'had been' : 'were'} the same ${t.both}, and every total in the table stayed the same. How many of the ${t.of[v.x]} would ${t.would[v.y]}?`, v, fig: twoWay(v), num: e } }),
      steps: (v) => { const k = at(v), t = SORTED[v.i], p = PCT(k.col(v.y), k.all); return ['With the same share in both rows, each has the percent that the two have together.', `Of everything, ${k.col(v.y)} out of ${k.all} are under ${t.cols[v.y]}: ${k.col(v.y)} ÷ ${k.all} × 100 = ${p}.`, `So take ${p}% of the ${k.row(v.x)} ${t.of[v.x]}: ${p}/100 × ${k.row(v.x)} = ${(p * k.row(v.x)) / 100}`] },
      slips: (v) => { const k = at(v); return [[k.cell(v.x, v.y), 'That’s the real count. Work out what it would be with the same share in both rows.'], [frac(k.row(v.x), 2), 'The share is the same in both rows, and that needn’t be half.'], [frac(k.col(v.y), 2), 'The rows have different totals, so the column isn’t split in half.'], [frac(k.all, 4), 'The four counts would be equal only if the totals were.']] },
    },
  ])

// ---------- 22.09 Scatter plots ----------

/**
 * What each dot is, what's along the bottom and up the side with what a square is worth, and which way it goes.
 * `says` is the pattern in words: what tends to go with more along the bottom, how that ends going up and going down, and the same of every single one.
 */
const PLOTS = [
  { x: 'hours of practice', y: 'songs learned', w: [1, 2], way: 1, says: ['Students who practice more hours tend to learn', 'more songs', 'fewer songs', 'Every student who practices more hours learns'] },
  { x: 'weeks of growth', y: 'inches of height', w: [1, 2], way: 1, says: ['Plants that have grown for more weeks tend to be', 'taller', 'shorter', 'Every plant that has grown for more weeks is'] },
  { x: 'miles of trail', y: 'minutes of walking', w: [1, 20], way: 1, says: ['Longer trails tend to take', 'more minutes to walk', 'fewer minutes to walk', 'Every longer trail takes'] },
  { x: 'hours of sunshine', y: 'visitors', w: [1, 50], way: 1, says: ['Fairs with more hours of sunshine tend to get', 'more visitors', 'fewer visitors', 'Every fair with more hours of sunshine gets'] },
  { x: 'years of use', y: 'hours of battery life', w: [1, 2], way: -1, says: ['Phones used for more years tend to have', 'more battery life', 'less battery life', 'Every phone used for more years has'] },
  { x: 'hours of rain', y: 'visitors', w: [1, 20], way: -1, says: ['Parks with more hours of rain tend to get', 'more visitors', 'fewer visitors', 'Every park with more hours of rain gets'] },
  { x: 'hours of burning', y: 'inches left', w: [1, 1], way: -1, says: ['Candles that have burned for more hours tend to be', 'taller', 'shorter', 'Every candle that has burned for more hours is'] },
  { x: 'pockets', y: 'books inside', w: [1, 1], way: 0, says: ['Bags with more pockets tend to hold', 'more books', 'fewer books', 'Every bag with more pockets holds'] },
  { x: 'words in the title', y: 'minutes of music', w: [1, 1], way: 0, says: ['Songs with more words in the title tend to be', 'longer', 'shorter', 'Every song with more words in the title is'] },
] as const
const POS = 'Positive association', NEG = 'Negative association', NONE = 'No association', CURVE = 'A curved pattern'
/** How closely dots follow a line: r. Used to turn down data that would be a matter of taste. */
export function linkOf(dots: readonly At[]): number {
  const n = dots.length, mx = total(dots.map((p) => p[0])) / n, my = total(dots.map((p) => p[1])) / n, s = (f: (p: At) => number) => dots.reduce((a, p) => a + f(p), 0)
  return s((p) => (p[0] - mx) * (p[1] - my)) / Math.sqrt(s((p) => (p[0] - mx) ** 2) * s((p) => (p[1] - my) ** 2) || 1)
}
/** How closely the dots follow a bend, up or down: scattered ones can fall into one by luck. */
const bend = (dots: readonly At[]): number => Math.abs(linkOf(dots.map(([x, y]): At => [(x - 5.5) ** 2, y])))
/** No more than two dots at one height: level, then steep, then level again would look like a bend. */
const steady = (dots: readonly At[]): boolean => dots.every(([, y]) => dots.filter((p) => p[1] === y).length < 3)
/** Nine dots, no two over the same place along the bottom, that go one way (1 or −1), nowhere (0), or round a bend (2), as loosely as `spread` says. */
function cloud(r: R, way: number, spread = 1): At[] {
  return until(() => {
    const xs = someOf(r, 9, 1, 10), high = 10
    const dots = xs.map((x): At => [x, Math.round(way === 0 ? r.int(1, high - 1) : way === 2 ? 1 + ((x - 5.5) ** 2) * 0.36 + r.int(0, 1) : (way > 0 ? x : 11 - x) * 0.85 + (r.int(-10, 10) / 10) * spread)])
    if (dots.some(([, y]) => y < 1 || y > high)) return null
    const c = linkOf(dots), size = Math.abs(c)
    return way === 0 ? (size < 0.1 && bend(dots) < 0.5 && new Set(dots.map((p) => p[1])).size > 5 ? dots : null) : way === 2 ? (size < 0.25 ? dots : null) : Math.sign(c) === way && (spread <= 1 ? size > 0.92 && size < 0.985 && steady(dots) : size > 0.44 && size < 0.56) ? dots : null
  })
}
const plotOf = (i: number, dots: readonly At[], more: Partial<Scatter> = {}): Scatter => { const p = PLOTS[i]; return { kind: 'scatter', across: Cap(p.x), up: Cap(p.y), size: [10, 10], worth: [...p.w], dots: [...dots], ...more } }
const plotFor = (r: R, way?: number): number => r.pick(range(PLOTS.length).filter((i) => way === undefined || PLOTS[i].way === way))
const cloudFor = (r: R): { i: number; dots: At[] } => { const i = plotFor(r); return { i, dots: cloud(r, PLOTS[i].way) } }
/** "Students who practice more hours tend to learn more songs." */
const lots = (i: number, up: boolean): string => { const [who, more, fewer] = PLOTS[i].says; return `${who} ${up ? more : fewer}.` }
const RS = ['0.95', '0.5', '0', '−0.5', '−0.95'] as const
const S2209 = skill('ma.s22.09',
  'Seeing whether two measurements go together.',
  'Each dot is one thing, measured two ways: across, then up. If the dots climb to the right, the association is positive. If they fall, it’s negative. The number r says how closely they follow a line. It goes from −1 (a perfect line down) through 0 (no line at all) to 1 (a perfect line up).',
  [
    {
      kind: 'what pattern', at: [5, 0, 0], same: (_, p) => ['pattern', JSON.stringify(p.diagram)],
      make(r) {
        const way = r.pick([1, 1, -1, -1, 0, 2]), i = plotFor(r, way === 2 ? 0 : way), of = [POS, NEG, NONE, CURVE], right = way === 1 ? 0 : way === -1 ? 1 : way === 0 ? 2 : 3
        const why = ['Positive means the dots climb as you go right.', 'Negative means the dots fall as you go right.', 'No association means the dots are scattered with no pattern.', 'Here the dots don’t bend. They follow a straight line or nothing at all.']
        const yes = ['The dots climb as you go right.', 'The dots fall as you go right.', 'The dots are scattered. Going right, they’re as likely to be high as low.', 'The dots fall and then climb, along a bend.']
        return { q: 'What kind of pattern do these dots have?', v: { i, right }, fig: plotOf(i, cloud(r, way)), right: { text: of[right], why: yes[right] }, wrong: of.flatMap((text, k) => (k === right ? [] : [{ text, why: why[k] }])) }
      },
      steps: (v) => ['Follow the dots from left to right.', ['They climb: more of one goes with more of the other.', 'They fall: more of one goes with less of the other.', 'They don’t climb or fall overall.', 'They fall and then climb, so no straight line fits.'][v.right], `So it’s: ${[POS, NEG, NONE, CURVE][v.right]}`],
    },
    {
      kind: 'one dot', at: [5, 0, 0],
      make(r) { const { i, dots } = cloudFor(r), p = PLOTS[i], [x, y] = r.pick(dots.slice(1, -1).filter((d) => d[0] > 1)); return { q: `What does the dot at ${x * p.w[0]} ${p.x} show for ${p.y}?`, v: { i, x, y }, fig: plotOf(i, dots), num: y * p.w[1] } },
      steps: (v) => { const p = PLOTS[v.i]; return [`Go along the bottom to ${v.x}, then straight up to the dot.`, `Now read across to the side: the dot is ${v.y} ${v.y === 1 ? 'square' : 'squares'} up, and each is worth ${p.w[1]}.`, `${v.y} × ${p.w[1]} = ${v.y * p.w[1]}`] },
      slips: (v) => { const p = PLOTS[v.i]; return [[v.y, `That counts squares. Each one up is worth ${p.w[1]}.`], [v.x * p.w[1], 'Go across to the dot’s place first, then read how high it is.'], [(v.y + 1) * p.w[1], 'That’s one square too high.'], [(v.y - 1) * p.w[1], 'That’s one square too low.']] },
    },
    {
      kind: 'how many past', at: [4, 0, 0],
      make: (r) => until(() => { const { i, dots } = cloudFor(r), p = PLOTS[i], v = r.pick(dots.slice(2, -2))[0], more = r.bool(), n = dots.filter(([x]) => (more ? x > v : x < v)).length; return { q: `How many of the dots have ${more ? 'more' : 'fewer'} than ${v} ${p.x}?`, v: { i, at: v, more: Number(more), n }, fig: plotOf(i, dots), num: n } }),
      steps: (v) => [`Find ${v.at} along the bottom.`, `Count only the dots to the ${v.more ? 'right' : 'left'} of it. One right on ${v.at} isn’t ${v.more ? 'more' : 'fewer'}.`, `Count them: ${v.n}`],
      slips: (v) => [[v.n + 1, `That counts the dot at ${v.at} too. ${v.more ? 'More' : 'Fewer'} than ${v.at} leaves it out.`], [8 - v.n, 'That’s the dots on the other side.'], [9 - v.n, 'That’s the dots on the other side.']],
    },
    {
      kind: 'two dots', at: [0, 5, 0],
      make: (r) => until(() => { const { i, dots } = cloudFor(r), p = PLOTS[i], [a, b] = r.shuffle(dots.filter((d) => d[0] > 1)).slice(0, 2), [hi, lo] = a[1] > b[1] ? [a, b] : [b, a]; return hi[1] - lo[1] < 2 ? null : { q: `How many more ${p.y} does the dot at ${hi[0]} ${p.x} show than the dot at ${lo[0]}?`, v: { i, a: hi[0], b: lo[0], ya: hi[1], yb: lo[1] }, fig: plotOf(i, dots), num: (hi[1] - lo[1]) * p.w[1] } }),
      steps: (v) => { const w = PLOTS[v.i].w[1]; return [`The dot at ${v.a} is ${v.ya} squares up: ${v.ya} × ${w} = ${v.ya * w}.`, `The dot at ${v.b} is ${v.yb} up: ${v.yb} × ${w} = ${v.yb * w}.`, `${v.ya * w} − ${v.yb * w} = ${(v.ya - v.yb) * w}`] },
      slips: (v) => { const w = PLOTS[v.i].w[1]; return [[v.ya - v.yb, `That counts squares. Each one up is worth ${w}.`], [Math.abs(v.a - v.b), 'That’s how far apart they are across. The question is about how high they are.'], [v.ya * w, 'That’s the higher dot. Take the other one away.']] },
    },
    {
      kind: 'the odd one out', at: [0, 5, 0],
      make: (r) => until(() => {
        const way = r.pick([1, -1]), i = plotFor(r, way), p = PLOTS[i], dots = cloud(r, way), k = r.pick([0, 1, 2, 6, 7, 8]), [x, was] = dots[k], y = was >= 6 ? was - 5 - r.int(0, 1) : was + 5 + r.int(0, 1), rest = dots.filter((_, j) => j !== k)
        // It has to be the only one off the pattern, and by a lot.
        if (y < 1 || y > 10 || Math.abs(linkOf(rest)) < 0.93) return null
        return { q: `One dot is far from the pattern of the others. How many ${p.y} does it show?`, v: { i, x, y, was }, fig: plotOf(i, dots.map((d, j): At => (j === k ? [x, y] : d))), num: y * p.w[1] }
      }),
      steps: (v) => { const p = PLOTS[v.i]; return ['Picture a line through most of the dots, and look for the one far above or below it.', `It’s the dot at ${v.x} across. It’s ${v.y} ${v.y === 1 ? 'square' : 'squares'} up, and the pattern would have it around ${v.was}.`, `Each square up is ${p.w[1]}: ${v.y} × ${p.w[1]} = ${v.y * p.w[1]}`] },
      slips: (v) => { const w = PLOTS[v.i].w[1]; return [[v.y, `That counts squares. Each one up is worth ${w}.`], [v.x, 'That’s how far across it is. The question asks how high.'], [v.was * w, 'That’s about where the pattern would put it. Read the dot itself.']] },
    },
    {
      kind: 'in one corner', at: [0, 4, 0],
      make: (r) => until(() => { const { i, dots } = cloudFor(r), p = PLOTS[i], x = r.int(3, 7), y = r.int(3, 8), right = r.bool(), up = r.bool(), n = dots.filter((d) => (right ? d[0] > x : d[0] < x) && (up ? d[1] > y : d[1] < y)).length, side = dots.filter((d) => (right ? d[0] > x : d[0] < x)).length, tall = dots.filter((d) => (up ? d[1] > y : d[1] < y)).length; return n < 1 || n === side || n === tall ? null : { q: `How many dots have ${right ? 'more' : 'fewer'} than ${x} ${p.x} and ${up ? 'more' : 'fewer'} than ${y * p.w[1]} ${p.y}?`, v: { i, x, y, right: Number(right), up: Number(up), n, side, tall }, fig: plotOf(i, dots), num: n } }),
      steps: (v) => [`Keep only the dots to the ${v.right ? 'right' : 'left'} of ${v.x}: ${v.side} of them.`, `Of those, count the ones ${v.up ? 'above' : 'below'} ${v.y * PLOTS[v.i].w[1]}. A dot right on a line isn’t past it.`, `Both have to be true, so that leaves: ${v.n}`],
      slips: (v) => [[v.side, 'That checks only how far across. Both have to be true.'], [v.tall, 'That checks only how high. Both have to be true.'], [v.side + v.tall - v.n, 'That counts dots with either one. “And” means both.']],
    },
    {
      kind: 'how strong', at: [0, 0, 5], same: (_, p) => ['r', JSON.stringify(p.diagram)],
      make: (r) => {
        const k = r.int(0, 4), i = plotFor(r, k < 2 ? 1 : k === 2 ? 0 : -1), dots = cloud(r, k < 2 ? 1 : k === 2 ? 0 : -1, k === 1 || k === 3 ? 4 : 1), wrong = k === 2 ? r.pick([[0, 4, 1], [0, 4, 3]]) : k < 2 ? [1 - k, 4 - k, k === 0 ? 2 : 4] : [7 - k, 4 - k, k === 4 ? 2 : 0]
        const why = (x: number) => (k === 2 ? 'The dots don’t follow any line, up or down.' : x === 2 ? 'Near 0 there’s no line to follow. These dots have one.' : (x < 2) !== (k < 2) ? `These dots ${k < 2 ? 'climb, so r is more' : 'fall, so r is less'} than 0.` : x === 0 || x === 4 ? 'That close to 1 or −1, the dots would hug a line. These are scattered more widely.' : 'These dots stay close to a line, so r is nearer to 1 or −1.')
        return { q: 'Which number is closest to r, the correlation?', v: { k }, fig: plotOf(i, dots), right: { text: RS[k], why: k === 2 ? 'The dots don’t follow any line.' : `The dots ${k < 2 ? 'climb' : 'fall'}, and ${k === 0 || k === 4 ? 'stay close to a line' : 'only loosely follow a line'}.` }, wrong: wrong.map((x) => ({ text: RS[x], why: why(x) })) }
      },
      steps: (v) => [['The dots climb to the right, so r is positive.', 'The dots climb to the right, so r is positive.', 'The dots neither climb nor fall.', 'The dots fall to the right, so r is negative.', 'The dots fall to the right, so r is negative.'][v.k], v.k === 2 ? 'With no line to follow, r is near the middle of its scale.' : v.k === 0 || v.k === 4 ? 'They stay close to a straight line, so r is near the end of its scale.' : 'They’re spread widely around the line, so r is about halfway between 0 and the end of its scale.', `So r is closest to: ${RS[v.k]}`],
    },
    {
      kind: 'in words', at: [0, 0, 4], same: (_, p) => ['words', JSON.stringify(p.diagram)],
      make: (r) => {
        const way = r.pick([1, 1, -1, -1, 0]), i = plotFor(r, way), p = PLOTS[i], more = lots(i, true), less = lots(i, false), no = `There’s no clear link between ${p.x} and ${p.y}.`, every = `${p.says[3]} ${p.says[way < 0 ? 2 : 1]}.`, right = way > 0 ? more : way < 0 ? less : no
        const dots = until(() => { const d = cloud(r, way); return way === 0 || d.slice(1).some(([, y], j) => (way > 0 ? y < d[j][1] : y > d[j][1])) ? d : null })
        const why = new Map([[more, 'The dots don’t climb as you go right.'], [less, 'The dots don’t fall as you go right.'], [no, `The dots ${way > 0 ? 'climb' : 'fall'} together along a line, so there’s a link.`], [every, 'Not every one. Some dots go against the others, and a pattern is only about most of them.']])
        return { q: 'What does this scatter plot show?', v: { i, way }, fig: plotOf(i, dots), right: { text: right, why: way ? `Most of the dots ${way > 0 ? 'climb' : 'fall'} as you go right.` : 'The dots are scattered, high and low all the way along.' }, wrong: [more, less, no, every].filter((x) => x !== right).map((text) => ({ text, why: why.get(text)! })) }
      },
      steps: (v) => { const p = PLOTS[v.i]; return [v.way ? `Going right, most of the dots ${v.way > 0 ? 'climb' : 'fall'}, but not every single one.` : 'Going right, the dots are high and low with no pattern.', ...(v.way ? ['So say what tends to happen, not what always does.', 'A link like this doesn’t show that one thing causes the other.'] : ['So knowing one number doesn’t help with the other.']), v.way ? `So: ${lots(v.i, v.way > 0)}` : `So: There’s no clear link between ${p.x} and ${p.y}.`] },
    },
  ])

// ---------- 22.10 Lines of fit and residuals ----------

const FITS = [
  { of: 'hikes', x: 'miles', y: 'minutes', a: [15, 25], b: [5, 30] },
  { of: 'tomato plants', x: 'weeks', y: 'inches', a: [2, 6], b: [1, 8] },
  { of: 'moving boxes', x: 'books', y: 'pounds', a: [2, 4], b: [1, 5] },
  { of: 'pottery classes', x: 'students', y: 'bowls', a: [2, 5], b: [1, 9] },
  { of: 'taxi rides', x: 'miles', y: 'dollars', a: [2, 5], b: [3, 9] },
  { of: 'car washes', x: 'hours', y: 'cars', a: [4, 12], b: [2, 9] },
] as const
const yOf = (a: number, b: number): string => m(`y = ${sum([[a, 'x'], [b, '']])}`)
/** The plots with a pattern to fit, and a line through two crossings that stays on the grid. */
function fitted(r: R): { i: number; dots: At[]; line: [At, At] } {
  return until(() => {
    const way = r.pick([1, -1]), i = plotFor(r, way), dots = cloud(r, way), [p, q] = r.pick([[1, 1], [1, 2], [3, 4], [2, 3]] as const)
    const lines: { a: At; b: At; off: number }[] = []
    for (let k = 0; k <= 10; k++) for (let x = 0; x < q; x++) {
      const a: At = [x, k], b: At = [x + q, k + way * p], on = (t: number) => a[1] + ((t - a[0]) * way * p) / q
      if (on(0) < 0 || on(0) > 10 || on(10) < 0 || on(10) > 10) continue
      lines.push({ a, b, off: total(dots.map(([t, y]) => (y - on(t)) ** 2)) })
    }
    const best = lines.sort((u, w) => u.off - w.off)[0]
    if (!best || best.off > 7) return null
    // Two crossings well apart, so the line can be read off.
    const step = q, far = Math.floor((9 - best.a[0]) / step)
    return { i, dots, line: [best.a, [best.a[0] + step * far, best.a[1] + way * p * far]] }
  })
}
const onLine = ([a, b]: readonly [At, At], x: number): number => a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0])
const RESID = 'residual (actual minus predicted)'
/** Things there can be some of already at the start, so that the number standing alone means something. */
const GAIN = [['weeks', 'dollars saved'], ['months', 'songs on the playlist'], ['minutes', 'gallons in the tank'], ['months', 'members in the club'], ['days', 'photos on the phone']] as const
const S2210 = skill('ma.s22.10',
  'Predicting one measurement from another, and seeing how far off the prediction is.',
  'A line of fit runs through the middle of the dots. Put x into its equation and it predicts y. The residual is how far off that was: actual minus predicted. It’s positive when the dot is above the line and negative when it’s below. The best line keeps the residuals small overall.',
  [
    {
      kind: 'predict', at: [5, 0, 0], told: true,
      make(r) { const i = r.int(0, FITS.length - 1), c = FITS[i], a = r.int(c.a[0], c.a[1]), b = r.int(c.b[0], c.b[1]), x = r.int(3, 12); return { q: `A line of fit for ${c.of} is ${yOf(a, b)}, for x ${c.x} and y ${c.y}. How many ${c.y} does it predict for ${x} ${c.x}?`, v: { a, b, x }, num: a * x + b } },
      steps: (v) => [`Put ${v.x} in for x: ${m(`${v.a}(${v.x}) + ${v.b}`)}.`, `Multiply first: ${v.a} × ${v.x} = ${v.a * v.x}.`, `Then add: ${v.a * v.x} + ${v.b} = ${v.a * v.x + v.b}`],
      slips: (v) => [[v.a * v.x, `That leaves out the ${v.b} at the end of the equation.`], [v.a * (v.x + v.b), 'Multiply before you add.'], [v.a + v.x + v.b, `${v.a}x means ${v.a} times x.`]],
    },
    {
      kind: 'read the line', at: [5, 0, 0],
      make: (r) => until(() => { const f = fitted(r), p = PLOTS[f.i], xs = range(8, 2).filter((x) => Number.isInteger(onLine(f.line, x)) && f.dots.some((d) => d[0] === x && d[1] !== onLine(f.line, x))); if (!xs.length) return null; const x = r.pick(xs), y = onLine(f.line, x), dot = f.dots.find((d) => d[0] === x)![1]; return { q: `What does the line predict for ${x} ${p.x}? Answer in ${p.y}.`, v: { i: f.i, x, y, dot }, fig: plotOf(f.i, f.dots, { line: f.line }), num: y * p.w[1] } }),
      steps: (v) => { const w = PLOTS[v.i].w[1]; return [`Go along the bottom to ${v.x}, then up to the line, not to the dot.`, `The line is ${v.y} ${v.y === 1 ? 'square' : 'squares'} up there, and each square is worth ${w}.`, `${v.y} × ${w} = ${v.y * w}`] },
      slips: (v) => { const w = PLOTS[v.i].w[1]; return [[v.dot * w, 'That’s the dot: what really happened. The prediction is on the line.'], [v.y, `That counts squares. Each one up is worth ${w}.`]] },
    },
    {
      kind: 'residual', at: [0, 5, 0],
      make(r) { const a = r.int(2, 9), b = r.int(1, 20), x = r.int(3, 10), e = r.int(1, 9) * (r.bool() || a * x + b < 12 ? 1 : -1), y = a * x + b + e; return { q: `A line of fit is ${yOf(a, b)}. What is the ${RESID} for the point (${x}, ${y})?`, v: { a, b, x, y, e }, num: e } },
      steps: (v) => [`Predicted: put ${v.x} in for x. ${v.a} × ${v.x} + ${v.b} = ${v.a * v.x + v.b}.`, `Actual: the point’s y is ${v.y}.`, `Actual minus predicted: ${v.y} − ${v.a * v.x + v.b} = ${N(v.e)}`],
      slips: (v) => [[-v.e, 'That’s predicted minus actual. A residual starts with the actual one.'], [v.a * v.x + v.b, 'That’s the prediction. Take it from the actual y.'], [v.y - v.a * v.x, `The prediction needs the ${v.b} added on.`], [v.y - v.x, 'Compare the actual y with the predicted y, not with x.']],
    },
    {
      kind: 'residual from the plot', at: [0, 5, 0],
      make: (r) => until(() => { const f = fitted(r), p = PLOTS[f.i], ds = f.dots.filter(([x, y]) => x > 1 && Number.isInteger(onLine(f.line, x)) && y !== onLine(f.line, x)); if (!ds.length) return null; const [x, y] = r.pick(ds), on = onLine(f.line, x); return { q: `What is the ${RESID} for the dot at ${x} ${p.x}?`, v: { i: f.i, x, y, on }, fig: plotOf(f.i, f.dots, { line: f.line }), num: (y - on) * p.w[1] } }),
      steps: (v) => { const w = PLOTS[v.i].w[1]; const up = (k: number) => `${k} ${k === 1 ? 'square' : 'squares'} up${w === 1 ? '' : `, ${k} × ${w} = ${k * w}`}.`; return [`Actual: the dot is ${up(v.y)}`, `Predicted: the line at ${v.x} is ${up(v.on)}`, `The dot is ${v.y > v.on ? 'above the line, so it’s positive' : 'below the line, so it’s negative'}: ${v.y * w} − ${v.on * w} = ${N((v.y - v.on) * w)}`] },
      slips: (v) => { const w = PLOTS[v.i].w[1]; return [[(v.on - v.y) * w, 'That’s predicted minus actual. A dot below the line has a negative residual.'], [v.y - v.on, `That counts squares. Each one up is worth ${w}.`], [v.y * w, 'That’s the actual value. Take the line’s value from it.']] },
    },
    {
      kind: 'back to the actual', at: [0, 0, 4], told: true,
      make(r) { const a = r.int(2, 9), b = r.int(1, 20), x = r.int(3, 10), e = r.int(1, 9) * (r.bool(0.35) ? 1 : -1); return { q: `For the line ${yOf(a, b)}, a point at ${m(`x = ${x}`)} has a ${RESID} of ${N(e)}. What is the point’s actual y?`, v: { a, b, x, e }, num: a * x + b + e } },
      steps: (v) => { const p = v.a * v.x + v.b; return [`Predicted: ${v.a} × ${v.x} + ${v.b} = ${p}.`, `The residual is ${v.e > 0 ? 'positive, so the point is above' : 'negative, so the point is below'} the line by ${Math.abs(v.e)}.`, `So the actual y is ${p} ${v.e > 0 ? '+' : '−'} ${Math.abs(v.e)} = ${p + v.e}`] },
      slips: (v) => { const p = v.a * v.x + v.b; return [[p - v.e, 'That goes the wrong way. A negative residual puts the point below the line, and a positive one above it.'], [p, 'That’s the predicted y. Now use the residual.'], [v.e - p, 'Start from the prediction and move by the residual.']] },
    },
    {
      kind: 'from two points', at: [0, 0, 4],
      make: (r) => until(() => { const a = r.int(2, 9), b = r.int(0, 12), x = r.int(1, 4), x2 = x + r.int(2, 4), t = r.int(8, 14); return { q: `A line of fit goes through (${x}, ${a * x + b}) and (${x2}, ${a * x2 + b}). What does it predict for ${m(`x = ${t}`)}?`, v: { a, b, x, x2, t }, num: a * t + b } }),
      steps: (v) => { const y = v.a * v.x + v.b, y2 = v.a * v.x2 + v.b; return [`Between the points, y goes up ${y2 - y} while x goes up ${v.x2 - v.x}. That’s ${y2 - y} ÷ ${v.x2 - v.x} = ${v.a} for each 1.`, `Now x goes from ${v.x2} to ${v.t}, which is ${v.t - v.x2} more: ${v.t - v.x2} × ${v.a} = ${(v.t - v.x2) * v.a}.`, `Add that to ${y2}: ${y2} + ${(v.t - v.x2) * v.a} = ${v.a * v.t + v.b}`] },
      slips: (v) => [...(v.b ? [[v.a * v.t, 'That goes up the right amount for each 1, but the line doesn’t start at 0.'] as Wrong] : []), [v.a * v.x2 + v.b + v.a, 'That’s only one step past the second point.'], [v.a * (v.x2 + v.t) + v.b, `Count on from the second point: x goes up by ${v.t - v.x2}, not ${v.t}.`]],
    },
    {
      kind: 'which line', at: [0, 0, 4], same: (_, p) => ['which line', JSON.stringify(p.diagram)],
      make: (r) => until(() => {
        const f = fitted(r), [wx, wy] = PLOTS[f.i].w, [p, q] = f.line, a = ((q[1] - p[1]) * wy) / ((q[0] - p[0]) * wx), b = onLine(f.line, 0) * wy
        // Where a square is 1 each way, counting squares would be right.
        if (!Number.isInteger(a) || !Number.isInteger(b) || wx === wy) return null
        const off = (s: number, c: number) => total(f.dots.map(([x, y]) => (y * wy - s * x * wx - c) ** 2)), text = (s: number, c: number) => (Number.isInteger(s) ? `y = ${sum([[s, 'x'], [c, '']])}` : `y = ${s < 0 ? '−' : ''}${Math.abs(s)}x${c ? ` + ${c}` : ''}`), mid = f.dots[4], best = off(a, b)
        const flat = Math.round((mid[1] * wy + a * mid[0]) / wy) * wy, inSquares = a * wx / wy, high = a > 0 ? b + 5 * wy : b - 5 * wy
        const wrong: [number, number, string][] = [[-a, flat, `The number with x is ${a > 0 ? 'negative, so that line falls' : 'positive, so that line climbs'}. These dots ${a > 0 ? 'climb' : 'fall'}.`], [a, high, `Right steepness, but it starts at ${high}, which puts every dot on one side of it.`], [inSquares, b, `That counts squares: ${Math.abs(inSquares)} ${a > 0 ? 'up' : 'down'} for each 1 across. But a square up is worth ${wy}.`]]
        if (wrong.some(([s, c]) => off(s, c) < 6 * best) || new Set([text(a, b), ...wrong.map(([s, c]) => text(s, c))]).size < 4 || high < 0) return null
        return { q: 'Which line fits these dots best?', v: { a, b, i: f.i, x: mid[0] }, fig: plotOf(f.i, f.dots), right: { text: text(a, b), why: 'It runs through the middle of the dots, with some above it and some below.' }, wrong: wrong.map(([s, c, why]) => ({ text: text(s, c), why })) }
      }),
      steps: (v) => [`The dots ${v.a > 0 ? 'climb, so the number with x is positive' : 'fall, so the number with x is negative'}.`, `Follow them back to the left side: they’d meet it near ${v.b}.`, `Try ${v.x} across: ${N(v.a)} × ${v.x} + ${v.b} = ${N(v.a * v.x + v.b)}, right among the dots.`, `So the best one is: y = ${sum([[v.a, 'x'], [v.b, '']])}`],
    },
    {
      kind: 'what it means', at: [0, 0, 4], told: true,
      make(r) {
        const i = r.int(0, GAIN.length - 1), [x, y] = GAIN[i], one = x.slice(0, -1), a = r.int(3, 15), b = until(() => { const b = r.int(5, 40); return b !== a ? b : null }), slope = r.bool(0.6)
        const texts = [`It predicts ${a} more ${y} for each ${one}.`, `It predicts ${b} ${y} at the start, at 0 ${x}.`, `It predicts ${slope ? a : b} ${y} in all.`, `It takes ${slope ? a : b} ${x} for the prediction to go up by 1.`], other = slope ? `It predicts ${a} ${y} at the start, at 0 ${x}.` : `It predicts ${b} more ${y} for each ${one}.`
        return { q: `A line of fit is ${yOf(a, b)}, for x ${x} and y ${y}. What does the ${slope ? a : b} in it mean?`, v: { i, a, b, slope: Number(slope) }, right: { text: slope ? texts[0] : texts[1], why: slope ? 'It multiplies x, so it’s added once for each 1 that x goes up.' : 'It’s what’s left when x is 0.' }, wrong: [{ text: other, why: slope ? 'The number at the start stands alone. This one multiplies x.' : 'The number that repeats multiplies x. This one stands alone.' }, { text: texts[2], why: 'The prediction changes with x, so no number in the line is the whole of it.' }, { text: texts[3], why: 'That turns it around.' }] }
      },
      steps: (v) => { const [x, y] = GAIN[v.i], one = x.slice(0, -1); return v.slope ? [`The ${v.a} multiplies x, so it’s added again each time x goes up by 1.`, `One more in x is one more ${one}.`, `So: It predicts ${v.a} more ${y} for each ${one}.`] : [`The ${v.b} stands alone, with no x.`, 'When x is 0, it’s all that’s left.', `So: It predicts ${v.b} ${y} at the start, at 0 ${x}.`] },
    },
  ])

// ---------- 22.14 The normal distribution and z-scores ----------

/** "an" before a number said with a vowel first: 8, 11, 18, 80 to 89. */
const an = (n: number): string => (/^(8|11$|18$)/.test(String(n)) ? 'An' : 'A')
const NORMAL: readonly (readonly [all: string, unit: string, mean: readonly [number, number], sd: readonly [number, number], one: (x: number) => string])[] = [
  ['Bags of rice', 'grams', [480, 520], [4, 10], (x) => `${an(x)} ${x}-gram bag`], ['Commutes', 'minutes', [30, 60], [3, 8], (x) => `${an(x)} ${x}-minute commute`], ['Sunflowers', 'inches', [60, 80], [3, 8], (x) => `${an(x)} ${x}-inch sunflower`], ['Phone batteries', 'hours', [18, 30], [1, 3], (x) => `A battery that lasts ${x} hours`],
  ['Loaves of bread', 'ounces', [22, 34], [1, 2], (x) => `${an(x)} ${x}-ounce loaf`], ['Songs', 'seconds', [180, 240], [10, 30], (x) => `${an(x)} ${x}-second song`], ['Train rides', 'minutes', [40, 90], [2, 10], (x) => `${an(x)} ${x}-minute ride`],
]
const model = (r: R): { i: number; mu: number; sd: number } => { const i = r.int(0, NORMAL.length - 1), [, , a, b] = NORMAL[i]; return { i, mu: r.int(a[0], a[1]), sd: r.int(b[0], b[1]) } }
const has = (v: { i: number; mu: number; sd: number }): string => `${NORMAL[v.i][0]} have a mean of ${v.mu} ${NORMAL[v.i][1]} and a standard deviation of ${v.sd}.`
const curve = (mu: number, sd: number, shade?: Bell['shade']): Bell => ({ kind: 'bell', marks: range(7, -3).map((k) => S(mu + k * sd)), ...(shade ? { shade } : {}) })
const RULE = 'These values are normal. Use 68%, 95% and 99.7%.'
const HALVES: Readonly<Record<number, number>> = { 1: 34, 2: 47.5, 3: 49.85 }
const WITHIN: Readonly<Record<number, number>> = { 1: 68, 2: 95, 3: 99.7 }
const spots = (a: number, b: number): number => (a < 0 && b > 0 ? HALVES[-a] + HALVES[b] : Math.abs((HALVES[Math.abs(b)] ?? 0) - (HALVES[Math.abs(a)] ?? 0)))
const away = (k: number): string => `${wd(Math.abs(k))} standard deviation${Math.abs(k) === 1 ? '' : 's'}`
/** 1.5 is stored as 150. */
const z2 = (z: number): string => S(scaled(z, 2))
const S2214 = skill('ma.s22.14',
  'Saying how unusual a value is.',
  'Values are called normal when they make a bell-shaped curve: most near the mean, fewer far away, the same on both sides. About 68% are within one standard deviation of the mean, 95% within two and 99.7% within three. A z-score counts how many standard deviations a value is from the mean: take the mean away, then divide. Below the mean, it’s negative.',
  [
    {
      kind: 'z-score', at: [5, 0, 0], told: true,
      make(r) { const v = model(r), z = r.pick([-3, -2, -1, 1, 2, 3]); return { q: `${has(v)} What is the z-score of ${v.mu + z * v.sd} ${NORMAL[v.i][1]}?`, v: { ...v, z }, num: z } },
      steps: (v) => [`Take the mean away: ${v.mu + v.z * v.sd} − ${v.mu} = ${N(v.z * v.sd)}.`, `Divide by the standard deviation: ${N(v.z * v.sd)} ÷ ${v.sd} = ${N(v.z)}`],
      slips: (v): Wrong[] => [[v.z * v.sd, 'That’s how far from the mean it is. Divide by the standard deviation.'], [-v.z, 'Check the sign: above the mean is positive, below it is negative.'], [frac(v.mu + v.z * v.sd, v.sd), 'Take the mean away before you divide.']],
    },
    {
      kind: 'around the middle', at: [5, 0, 0],
      make(r) { const v = model(r), k = r.int(1, 3); return { q: `${RULE} What percent of them are in the shaded part?`, v: { ...v, k }, fig: curve(v.mu, v.sd, [-k, k]), num: scaled(WITHIN[k] * 10, 1) } },
      steps: (v) => [`The middle is ${v.mu}, and each mark is one standard deviation.`, `The shaded part goes ${away(v.k)} out on each side.`, `So it holds ${S(scaled(WITHIN[v.k] * 10, 1))}% of the values: ${S(scaled(WITHIN[v.k] * 10, 1))}`],
      slips: (v): Wrong[] => [...[1, 2, 3].filter((k) => k !== v.k).map((k): Wrong => [scaled(WITHIN[k] * 10, 1), `That’s for ${away(k)} each way. Count the marks from the middle.`]), [scaled(HALVES[v.k] * 100, 2), 'That’s one side of the middle. Both sides are shaded.']],
    },
    {
      kind: 'decimal z-score', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const v = model(r), z = 50 * r.int(-6, 6) + r.pick([0, 25, -25, 10, 20, -10, -20]), x = z * v.sd; return z % 100 === 0 || Math.abs(z) > 300 || x % 100 ? null : { q: `${has(v)} What is the z-score of ${v.mu + x / 100} ${NORMAL[v.i][1]}, as a decimal?`, v: { ...v, z }, num: scaled(z, 2) } }),
      steps: (v) => { const x = (v.z * v.sd) / 100; return [`Take the mean away: ${v.mu + x} − ${v.mu} = ${N(x)}.`, `Divide by the standard deviation: ${N(x)} ÷ ${v.sd} = ${z2(v.z)}`] },
      slips: (v): Wrong[] => [[(v.z * v.sd) / 100, 'That’s how far from the mean it is. Divide by the standard deviation.'], [scaled(-v.z, 2), 'Check the sign: above the mean is positive, below it is negative.'], [frac(v.sd * 100, v.z), 'That’s upside down. Divide the distance by the standard deviation.']],
    },
    {
      kind: 'back from z', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const v = model(r), z = 50 * r.int(-5, 5), x = z * v.sd; return z === 0 || v.sd < 2 || x % 100 ? null : { q: `${has(v)} What value, in ${NORMAL[v.i][1]}, has a z-score of ${z2(z)}?`, v: { ...v, z }, num: v.mu + x / 100 } }),
      steps: (v) => { const x = (v.z * v.sd) / 100; return [`A z-score of ${z2(v.z)} means ${S(scaled(Math.abs(v.z), 2))} standard ${Math.abs(v.z) === 100 ? 'deviation' : 'deviations'} ${v.z > 0 ? 'above' : 'below'} the mean.`, `That’s ${S(scaled(Math.abs(v.z), 2))} × ${v.sd} = ${Math.abs(x)}.`, `${v.mu} ${v.z > 0 ? '+' : '−'} ${Math.abs(x)} = ${v.mu + x}`] },
      slips: (v) => { const x = (v.z * v.sd) / 100; return [[v.mu - x, `A ${v.z > 0 ? 'positive z-score is above' : 'negative z-score is below'} the mean.`], [Math.abs(x), 'That’s the distance from the mean. Start from the mean and move that far.'], [x, 'That’s the distance from the mean. Start from the mean and move that far.']] },
    },
    {
      kind: 'one side', at: [0, 5, 0],
      make(r) { const v = model(r), k = r.pick([-2, -1, 1, 2]), up = Number(r.bool()), all = 50 + (up ? -1 : 1) * Math.sign(k) * HALVES[Math.abs(k)]; return { q: `${RULE} What percent of them are in the shaded part?`, v: { ...v, k, up, all: all * 100 }, fig: curve(v.mu, v.sd, up ? [k, null] : [null, k]), num: scaled(all * 100, 2) } },
      steps(v) { const k = Math.abs(v.k), w = WITHIN[k], tail = (100 - w) / 2, big = v.all > 5000; return [`${v.mu + v.k * v.sd} is ${away(v.k)} ${v.k > 0 ? 'above' : 'below'} the mean, and ${w}% are within that far.`, `That leaves 100 − ${w} = ${100 - w} percent outside, shared by two tails: ${100 - w} ÷ 2 = ${show(tail)} each.`, big ? `The shaded part is all but one tail: 100 − ${show(tail)} = ${show(100 - tail)}` : `The shaded part is one tail: ${show(tail)}`] },
      slips(v): Wrong[] { const w = WITHIN[Math.abs(v.k)]; return [[100 - w, 'That’s both tails together. Only one side is asked about.'], [w, `That’s the part within ${away(v.k)} of the mean, both ways.`], [scaled(10000 - v.all, 2), 'That’s the part that isn’t shaded.'], [scaled((w / 2) * 100, 2), 'That’s from the mean to the line. The shaded part starts at the line or includes the other half.']] },
    },
    {
      kind: 'between two values', at: [0, 0, 5],
      make: (r) => until(() => { const v = model(r), a = r.int(-3, 2), b = r.int(-2, 3); return b <= a || a === -b || a === -3 || b === 3 ? null : { q: `${RULE} What percent of them are in the shaded part?`, v: { ...v, a, b, all: Math.round(spots(a, b) * 100) }, fig: curve(v.mu, v.sd, [a, b]), num: scaled(Math.round(spots(a, b) * 100), 2) } }),
      steps(v) {
        const part = (k: number) => show(HALVES[Math.abs(k)]), lines = ['Half of each percent is on one side: 68 ÷ 2 = 34 within one standard deviation, and 95 ÷ 2 = 47.5 within two.']
        if (!v.a || !v.b) return [...lines, `The shaded part goes from the mean to ${away(v.a || v.b)} away: ${part(v.a || v.b)}`]
        if (v.a < 0 && v.b > 0) return [...lines, `Below the mean, it goes ${away(v.a)} out: ${part(v.a)}. Above, ${away(v.b)}: ${part(v.b)}.`, `Add the two sides: ${part(v.a)} + ${part(v.b)} = ${show(v.all / 100)}`]
        const [near, far] = Math.abs(v.a) < Math.abs(v.b) ? [v.a, v.b] : [v.b, v.a]
        return [...lines, `Both edges are on the same side of the mean, so take the nearer part from the farther one.`, `${part(far)} − ${part(near)} = ${show(v.all / 100)}`]
      },
      slips(v): Wrong[] { const wide = Math.max(Math.abs(v.a), Math.abs(v.b)); return [[WITHIN[wide], `That’s ${away(wide)} both ways. Look at where the shading stops on each side.`], [WITHIN[1], 'That’s one standard deviation both ways. Look at where the shading stops on each side.'], [scaled(Math.round((WITHIN[Math.abs(v.a)] ?? 0) * 100 + (WITHIN[Math.abs(v.b)] ?? 0) * 100), 2), 'Each percent covers both sides of the mean. Use half of it for one side.']] },
    },
    {
      kind: 'how many', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const v = model(r), k = r.pick([-2, -1, 1, 2]), n = 200 * r.int(1, 15), up = k > 0, tail = k === 1 || k === -1 ? 160 : 25; return { q: `${has(v)} They’re normal, so use 68%, 95% and 99.7%. Of ${S(n)} of them, about how many are ${up ? 'over' : 'under'} ${v.mu + k * v.sd} ${NORMAL[v.i][1]}?`, v: { ...v, k, n }, num: (n * tail) / 1000 } }),
      steps(v) { const w = WITHIN[Math.abs(v.k)], tail = (100 - w) / 2; return [`${v.mu + v.k * v.sd} is ${away(v.k)} ${v.k > 0 ? 'above' : 'below'} the mean, and ${w}% are within that far.`, `The other ${100 - w}% is split between two tails, so this one has ${100 - w} ÷ 2 = ${show(tail)} percent.`, `${show(tail)}/100 × ${S(v.n)} = ${S((v.n * tail) / 100)}`] },
      slips(v): Wrong[] { const w = WITHIN[Math.abs(v.k)]; return [[frac(v.n * (100 - w), 100), 'That’s both tails. Only one side is asked about.'], [frac(v.n * w, 100), 'That’s how many are close to the mean. These are past that.'], [D2((100 - w) / 2), 'That’s the percent. Now take that percent of them all.']] },
    },
    {
      kind: 'which is higher', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const [s1, s2] = [r.pick([4, 5, 8, 10]), r.pick([4, 5, 8, 10])], [z1, z2] = [25 * r.int(2, 12), 25 * r.int(2, 12)], [m1, m2] = [r.int(60, 80), r.int(60, 80)], x1 = m1 * 100 + z1 * s1, x2 = m2 * 100 + z2 * s2; return s1 === s2 || z1 === z2 || x1 % 100 || x2 % 100 || (x1 > x2) === (z1 > z2) || Math.max(z1, z2) % 100 === 0 || z1 % 50 || Math.abs(m1 - m2) < 4 || Math.max(x1, x2) > 10000 || Math.min(z1, z2) < 50 ? null : { q: `A score of ${x1 / 100} was on a test with mean ${m1} and standard deviation ${s1}. A score of ${x2 / 100} was on one with mean ${m2} and standard deviation ${s2}. What is the higher z-score, as a decimal?`, v: { s1, s2, m1, m2, z1, z2 }, num: scaled(Math.max(z1, z2), 2) } }),
      steps: (v) => { const line = (x: number, mu: number, s: number, z: number) => `(${x} − ${mu}) ÷ ${s} = ${x - mu} ÷ ${s} = ${z2(z)}`, a = v.m1 + (v.z1 * v.s1) / 100, b = v.m2 + (v.z2 * v.s2) / 100; return ['The tests are different, so compare how many standard deviations above its own mean each score is.', `First: ${line(a, v.m1, v.s1, v.z1)}.`, `Second: ${line(b, v.m2, v.s2, v.z2)}.`, `The higher one is the ${v.z1 > v.z2 ? 'first' : 'second'}, even though its score is lower: ${z2(Math.max(v.z1, v.z2))}`] },
      slips: (v): Wrong[] => [[scaled(Math.min(v.z1, v.z2), 2), 'That’s the z-score of the higher score. Its test had a different mean and spread, so the other one stands out more.'], [(Math.max(v.z1 * v.s1, v.z2 * v.s2)) / 100, 'That’s points above the mean. Divide by that test’s standard deviation.']],
    },
    {
      kind: 'find the spread', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const v = model(r), z = 50 * r.pick([-5, -4, -3, 3, 4, 5]), x = z * v.sd; return x % 100 ? null : { q: `${NORMAL[v.i][0]} have a mean of ${v.mu} ${NORMAL[v.i][1]}. ${NORMAL[v.i][4](v.mu + x / 100)} has a z-score of ${z2(z)}. What is the standard deviation?`, v: { ...v, z }, num: v.sd } }),
      steps: (v) => { const x = Math.abs(v.z * v.sd) / 100, z = S(scaled(Math.abs(v.z), 2)); return [`From the mean to the value is ${x}: ${v.z > 0 ? `${v.mu + x} − ${v.mu}` : `${v.mu} − ${v.mu - x}`} = ${x}.`, `The z-score says that’s ${z} standard deviations.`, `So one of them is ${x} ÷ ${z} = ${v.sd}`] },
      slips: (v): Wrong[] => { const x = Math.abs(v.z * v.sd) / 100; return [[x, 'That’s the whole distance. Divide it by the z-score.'], [frac(x * Math.abs(v.z), 100), 'Divide by the z-score. Multiplying makes one standard deviation bigger than the whole distance.'], [-v.sd, 'A standard deviation is a distance, so it’s never negative.']] },
    },
  ])

export const DATA_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s22.07': S2207, 'ma.s22.08': S2208, 'ma.s22.09': S2209, 'ma.s22.10': S2210, 'ma.s22.14': S2214 }
