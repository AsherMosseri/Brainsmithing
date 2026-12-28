// Strand 22, second part, worked out again from the printed words: the dots,
// bars and counts are read back out of what a screen reader says, and the
// answer comes from them by another way than the makers' (sorting out every
// value, measuring each choice's line against every dot, areas under the curve
// a band at a time).

import { calc, frac, tidy, type Checker, type Truth } from './read.ts'
import { all, find, has } from './see.ts'

const num = (s: string): number => Number(tidy(s).replace(/−/g, '-').replace(/[$,%]/g, ''))
const exact = (x: number): Truth => frac(Math.round(x * 10_000), 10_000)
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
const mean = (xs: readonly number[]): number => sum(xs) / xs.length
/** The middle by striking one off each end until one or two are left. */
const median = (xs: readonly number[]): number => { const s = [...xs].sort((a, b) => a - b); while (s.length > 2) { s.pop(); s.shift() } return mean(s) }

// ---------- shapes ----------

/** How high each column is, left to right, with the numbers along the bottom. */
function columns(pic: string): { at: number[]; high: number[] } {
  if (has(pic, /A dot plot/)) { const xs = all(pic, /(\d+) has (\d+|none)/); return { at: xs.map(([a]) => Number(a)), high: xs.map(([, n]) => (n === 'none' ? 0 : Number(n))) } }
  const xs = all(pic, /(\d+) to (\d+), (half a space|(\d+)( and a half)? spaces?|\d+ space)/)
  return { at: xs.map(([a, b]) => (Number(a) + Number(b)) / 2), high: xs.map(([, , w, n, half]) => (w.startsWith('half') ? 0.5 : Number(n ?? w.split(' ')[0]) + (half ? 0.5 : 0))) }
}
type Shape = 'right' | 'left' | 'even' | 'two'
function shapeOf(pic: string): Shape {
  const { high } = columns(pic), top = Math.max(...high), tall = high.flatMap((h, i) => (h >= top * 0.7 ? [i] : []))
  // Two high places with a clearly lower one between them.
  if (tall.some((i) => tall.some((j) => j > i + 1 && Math.min(...high.slice(i + 1, j)) <= top * 0.35))) return 'two'
  if (high.every((h, i) => h === high[high.length - 1 - i])) return 'even'
  const all_ = sum(high), mid = sum(high.map((h, i) => h * i)) / all_, lean = sum(high.map((h, i) => h * (i - mid) ** 3))
  return lean > 0 ? 'right' : 'left'
}
const SHAPE: Record<Shape, string> = { right: 'Skewed right', left: 'Skewed left', even: 'Symmetric, with one peak', two: 'Two peaks' }
const dots = (pic: string): number[] => { const { at, high } = columns(pic); return at.flatMap((x, i) => Array.from({ length: high[i] }, () => x)) }

const shape: Checker = (prompt, pic) => {
  const s = tidy(prompt)
  if (s === 'What is the shape of this data?') return SHAPE[shapeOf(pic)]
  if (s.startsWith('By the usual rule')) return shapeOf(pic) === 'even' ? 'Mean and standard deviation' : 'Median and interquartile range'
  if (s.startsWith('Without working it out')) { const xs = dots(pic), d = mean(xs) - median(xs); return d > 0 ? 'Higher than the median' : d < 0 ? 'Lower than the median' : 'The same as the median' }
  const change = /^Change the (\d+) in (.+) to (\d+)\. How much does the (mean|median) go up\?/.exec(s)
  if (change) { const xs = change[2].split(/, | and /).map(Number), ys = [...xs]; ys[ys.indexOf(Number(change[1]))] = Number(change[3]); const f = change[4] === 'mean' ? mean : median; return exact(f(ys) - f(xs)) }
  const gap = /^How much (more|less) is the mean of these than their median\?/.exec(s)
  if (gap) { const xs = dots(pic), d = mean(xs) - median(xs); return exact(gap[1] === 'more' ? d : -d) }
  const far = /^In (.+), one number is far from the rest\. What is the mean without it\?/.exec(s)
  if (far) {
    const xs = far[1].split(/, | and /).map(Number), off = xs.map((x) => Math.abs(x - median(xs))), k = off.indexOf(Math.max(...off)), rest = xs.filter((_, i) => i !== k)
    if (off.filter((o) => o > 15).length !== 1) throw new Error('not one far number')
    return exact(mean(rest))
  }
  const two = /in (minutes|hours|points|degrees)\. (\w+ A) has a median of (\d+) and an interquartile range of (\d+)\. \w+ B has a median of (\d+) and an interquartile range of (\d+)\./.exec(s)
  if (two) {
    const higher = Number(two[3]) > Number(two[5]), wider = Number(two[4]) > Number(two[6])
    const words = { minutes: ['usually takes longer', 'is usually quicker'], hours: ['usually lasts longer', 'usually runs out sooner'], points: ['usually scores more', 'usually scores less'], degrees: ['is usually warmer', 'is usually cooler'] }[two[1] as 'minutes']
    return `${two[2]} ${words[higher ? 0 : 1]}, and varies ${wider ? 'more' : 'less'}.`
  }
  throw new Error(`no shape: ${s}`)
}

// ---------- two-way tables ----------

/** The groups by how the question names them, and the row or column they are. */
const NAMED: readonly [RegExp, string][] = [
  [/ninth graders/, 'Ninth grade'], [/tenth graders/, 'Tenth grade'], [/cat owners/, 'Has a cat'], [/people without a cat/, 'No cat'], [/indoor plants/, 'Indoors'], [/outdoor plants/, 'Outdoors'], [/morning orders/, 'Morning'], [/evening orders/, 'Evening'],
  [/band members/, 'In band'], [/students not in band/, 'Not in band'], [/paperbacks/, 'Paperback'], [/hardcovers/, 'Hardcover'],
]
const DOES: readonly [RegExp, string][] = [
  [/take the bus/, 'Bus'], [/walk/, 'Walk'], [/don’t have a dog/, 'No dog'], [/have a dog/, 'Dog'], [/are tall/, 'Tall'], [/are short/, 'Short'], [/were for tea/, 'Tea'], [/were for coffee/, 'Coffee'], [/don’t play a sport/, 'No sport'], [/play a sport/, 'Sport'], [/are new/, 'New'], [/are used/, 'Used'],
]
const which = (s: string, xs: readonly [RegExp, string][]): string => { const hit = xs.find(([re]) => re.test(s)); if (!hit) throw new Error(`nobody named in ${s}`); return hit[1] }
/** The table as numbers by row and column name. */
function sheet(pic: string): { cols: string[]; rows: Map<string, number[]> } {
  const cols = find(pic, /Its columns are (.+?)\./)[0].split(/, | and /), rows = new Map<string, number[]>()
  for (const [name, cells] of all(tidy(pic).replace(/^.*?\. Its columns are .+?\. /, ''), /([A-Z][A-Za-z ]*): ([\w?, ]+)\./)) rows.set(name, cells.split(', ').map((c) => (c === 'marked ?' ? NaN : Number(c))))
  return { cols, rows }
}
const twoWay: Checker = (prompt, pic) => {
  const s = tidy(prompt), { cols, rows } = sheet(pic), at = (r: string, c: string) => rows.get(r)![cols.indexOf(c)], names = [...rows.keys()].filter((r) => r !== 'Total')
  if (s === 'What number is missing from the table?') {
    // The one number that makes every row and every column add up.
    const grid = [...rows.values()], fits: number[] = []
    for (let x = 0; x < 500; x++) { const g = grid.map((r) => r.map((c) => (Number.isNaN(c) ? x : c))); if (g.every((r) => r[0] + r[1] === r[2]) && [0, 1, 2].every((j) => g[0][j] + g[1][j] === g[2][j])) fits.push(x) }
    if (fits.length !== 1) throw new Error('no one number fits')
    return exact(fits[0])
  }
  const same = / Suppose the share of (.+?) (?:were|had been) the same .+\. How many of the (.+?) would /.exec(s)
  const row = which(same ? same[2] : /^Compare/.test(s) ? s.replace(/^.*?\. /, '') : s, NAMED), col = which(same ? same[1] : s, DOES), cell = at(row, col)
  if (s.startsWith('How many')) return exact(cell)
  if (s.startsWith('What percent of all')) return exact((100 * cell) / sum(names.flatMap((r) => rows.get(r)!.slice(0, 2))))
  // "Of the students who walk, what percent are…" starts from the column.
  if (/^Of the .*, what percent are (?!new|used|tall|short)/.test(s)) return exact((100 * cell) / sum(names.map((r) => at(r, col))))
  if (s.startsWith('Of the')) return exact((100 * cell) / sum(rows.get(row)!.slice(0, 2)))
  const share = (r: string) => (100 * at(r, col)) / sum(rows.get(r)!.slice(0, 2)), other = names.find((r) => r !== row)!
  if (s.startsWith('Compare')) return exact(share(row) - share(other))
  if (same) {
    // Try every count until both rows have the same share in the column.
    const [a, b] = [sum(rows.get(row)!.slice(0, 2)), sum(rows.get(other)!.slice(0, 2))], c = sum(names.map((r) => at(r, col)))
    for (let x = 0; x <= c; x++) if (x * b === (c - x) * a) return exact(x)
  }
  throw new Error(`no table question: ${s}`)
}

// ---------- scatter plots ----------

type P = [number, number]
/** The dots in the plot's own numbers, and in squares, with its line. */
function plot(pic: string): { dots: P[]; wx: number; wy: number; line: [P, P] | null } {
  const [wx, wy] = find(pic, /Each square is (\d+) across and (\d+) up/).map(Number), list = find(pic, /The dots, counted in squares: ([^.]+)\./)[0]
  const line = /A straight line goes through (\d+) across and (\d+) up, and (\d+) across and (\d+) up\./.exec(tidy(pic))
  return { dots: list.split('; ').map((p) => find(p, /^(\d+) across and (\d+) up$/).map(Number) as P), wx, wy, line: line ? [[Number(line[1]), Number(line[2])], [Number(line[3]), Number(line[4])]] : null }
}
function r(ps: readonly P[]): number {
  const z = (k: 0 | 1) => { const xs = ps.map((p) => p[k]), m = mean(xs), sd = Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); return xs.map((x) => (sd ? (x - m) / sd : 0)) }, a = z(0), b = z(1)
  return mean(a.map((x, i) => x * b[i]))
}
/** How far the dots are from the best straight line of all, and from the best bend. */
function patternOf(ps: readonly P[]): 'up' | 'down' | 'none' | 'bend' {
  const c = r(ps)
  if (Math.abs(c) > 0.85) return c > 0 ? 'up' : 'down'
  // A bend: high at both ends, low in the middle.
  const m = mean(ps.map((p) => p[0]))
  return Math.abs(r(ps.map(([x, y]): P => [(x - m) ** 2, y]))) > 0.85 ? 'bend' : 'none'
}
const count = (n: number): Truth => frac(n)
const scatter: Checker = (prompt, pic) => {
  const s = tidy(prompt), { dots: ps, wx, wy } = plot(pic), up = (x: number) => { const p = ps.filter((q) => q[0] * wx === x); if (p.length !== 1) throw new Error(`${p.length} dots at ${x}`); return p[0][1] * wy }
  if (s.startsWith('What kind of pattern')) return { up: 'Positive association', down: 'Negative association', none: 'No association', bend: 'A curved pattern' }[patternOf(ps)]
  const one = /^What does the dot at (\d+) /.exec(s)
  if (one) return count(up(Number(one[1])))
  const past = /^How many of the dots have (more|fewer) than (\d+) /.exec(s)
  if (past) return count(ps.filter(([x]) => (past[1] === 'more' ? x * wx > Number(past[2]) : x * wx < Number(past[2]))).length)
  const two = /does the dot at (\d+) .+ show than the dot at (\d+)\?/.exec(s)
  if (two) return count(up(Number(two[1])) - up(Number(two[2])))
  if (s.startsWith('One dot is far')) { const off = ps.map((_, i) => Math.abs(r(ps.filter((__, j) => j !== i)))); return count(ps[off.indexOf(Math.max(...off))][1] * wy) }
  const both = /^How many dots have (more|fewer) than (\d+) .+ and (more|fewer) than (\d+) /.exec(s)
  if (both) return count(ps.filter(([x, y]) => (both[1] === 'more' ? x * wx > Number(both[2]) : x * wx < Number(both[2])) && (both[3] === 'more' ? y * wy > Number(both[4]) : y * wy < Number(both[4]))).length)
  if (s.startsWith('Which number is closest to r')) { const c = r(ps), near = ['0.95', '0.5', '0', '−0.5', '−0.95'].map((t) => [t, Math.abs(num(t) - c)] as const).sort((a, b) => a[1] - b[1]); if (near[0][1] > 0.12) throw new Error(`r is ${c}, not close to any`); return near[0][0] }
  if (s === 'What does this scatter plot show?') {
    const [x, y] = find(pic, /A scatter plot: (.+?) across, and (.+?) up\./).map((t) => t[0].toLowerCase() + t.slice(1)), way = patternOf(ps)
    if (way === 'none') return `There’s no clear link between ${x} and ${y}.`
    // "Every" would have to hold for each dot next to the one before it.
    const steps = [...ps].sort((a, b) => a[0] - b[0]), always = steps.slice(1).every(([, v], i) => (way === 'up' ? v > steps[i][1] : v < steps[i][1]))
    if (always) throw new Error('true of every one, so two choices are right')
    const says: Record<string, [up: string, down: string]> = {
      'hours of practice': ['Students who practice more hours tend to learn more songs.', 'Students who practice more hours tend to learn fewer songs.'], 'weeks of growth': ['Plants that have grown for more weeks tend to be taller.', 'Plants that have grown for more weeks tend to be shorter.'],
      'miles of trail': ['Longer trails tend to take more minutes to walk.', 'Longer trails tend to take fewer minutes to walk.'], 'hours of sunshine': ['Fairs with more hours of sunshine tend to get more visitors.', 'Fairs with more hours of sunshine tend to get fewer visitors.'],
      'years of use': ['Phones used for more years tend to have more battery life.', 'Phones used for more years tend to have less battery life.'], 'hours of rain': ['Parks with more hours of rain tend to get more visitors.', 'Parks with more hours of rain tend to get fewer visitors.'],
      'hours of burning': ['Candles that have burned for more hours tend to be taller.', 'Candles that have burned for more hours tend to be shorter.'],
    }
    return says[x][way === 'up' ? 0 : 1]
  }
  throw new Error(`no scatter question: ${s}`)
}

// ---------- lines of fit ----------

/** "3x + 10" with a number in for x. */
const put = (line: string, x: number): number => { const m = /^(−?\d*(?:\.\d+)?)x(?: ([+−]) (\d+))?$/.exec(line); if (!m) throw new Error(`no line in ${line}`); return (m[1] === '' ? 1 : m[1] === '−' ? -1 : num(m[1])) * x + (m[2] ? (m[2] === '+' ? 1 : -1) * Number(m[3]) : 0) }
const fit: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt)
  const guess = /is y = (.+?), for x .+ predict for (\d+) /.exec(s)
  if (guess) return count(put(guess[1], Number(guess[2])))
  const res = /^A line of fit is y = (.+?)\. What is the residual \(actual minus predicted\) for the point \((\d+), (\d+)\)\?$/.exec(s)
  if (res) return count(Number(res[3]) - put(res[1], Number(res[2])))
  const back = /^For the line y = (.+?), a point at x = (\d+) has a residual \(actual minus predicted\) of (−?\d+)\. What is the point’s actual y\?$/.exec(s)
  if (back) { for (let y = -200; y < 400; y++) if (y - put(back[1], Number(back[2])) === num(back[3])) return count(y) }
  const pts = /^A line of fit goes through \((\d+), (\d+)\) and \((\d+), (\d+)\)\. What does it predict for x = (\d+)\?$/.exec(s)
  if (pts) { const [a, b, c, d, x] = pts.slice(1).map(Number); return calc(`${b} + (${d} − ${b}) × (${x} − ${a}) ÷ (${c} − ${a})`.replace(/\(−/g, '(0 −')) }
  const means = /^A line of fit is y = (\d+)x \+ (\d+), for x (\w+?)s and y (.+)\. What does the (\d+) in it mean\?$/.exec(s)
  if (means) return means[5] === means[1] ? `It predicts ${means[1]} more ${means[4]} for each ${means[3]}.` : `It predicts ${means[2]} ${means[4]} at the start, at 0 ${means[3]}s.`
  const { dots: ps, wx, wy, line } = plot(pic)
  const on = (x: number) => { const [a, b] = line!; return (a[1] + ((x / wx - a[0]) * (b[1] - a[1])) / (b[0] - a[0])) * wy }
  const read = /^What does the line predict for (\d+) /.exec(s)
  if (read) return exact(on(Number(read[1])))
  const dot = /for the dot at (\d+) /.exec(s)
  if (dot) { const p = ps.find((q) => q[0] * wx === Number(dot[1]))!; return exact(p[1] * wy - on(Number(dot[1]))) }
  // Of the four lines on screen, the one the dots are closest to overall.
  if (s === 'Which line fits these dots best?') { if (!choices) throw new Error('needs its choices'); const lines = choices, off = lines.map((l) => sum(ps.map(([x, y]) => (y * wy - put(l.replace('y = ', ''), x * wx)) ** 2))), best = Math.min(...off); if (off.filter((o) => o < 4 * best).length !== 1) throw new Error('no line is plainly best'); return lines[off.indexOf(best)] }
  throw new Error(`no fit question: ${s}`)
}

// ---------- the normal curve ----------

/** Percent of all values in each band of one standard deviation, from far below to far above. */
const BANDS = [0.15, 2.35, 13.5, 34, 34, 13.5, 2.35, 0.15] as const
const normal: Checker = (prompt, pic) => {
  const s = tidy(prompt)
  if (s.includes('in the shaded part?')) {
    const marks = find(pic, /one standard deviation apart: (.+?)\. The/)[0].split(/, | and /).map(num), [name] = find(pic, /The curve’s middle is over ([\d,.]+)\./)
    if (num(name) !== marks[3]) throw new Error('the middle isn’t the middle mark')
    const side = /to the (left|right) of ([\d,.]+) is shaded/.exec(tidy(pic)), mid = /from ([\d,.]+) to ([\d,.]+) is shaded/.exec(tidy(pic))
    const from = side ? (side[1] === 'left' ? 0 : marks.indexOf(num(side[2])) + 1) : marks.indexOf(num(mid![1])) + 1, to = side ? (side[1] === 'left' ? marks.indexOf(num(side[2])) + 1 : 8) : marks.indexOf(num(mid![2])) + 1
    return exact(sum(BANDS.slice(from, to)))
  }
  const higher = /^A score of (\d+) was on a test with mean (\d+) and standard deviation (\d+)\. A score of (\d+) was on one with mean (\d+) and standard deviation (\d+)\./.exec(s)
  if (higher) { const [a, m1, s1, b, m2, s2] = higher.slice(1).map(Number); return exact(Math.max((a - m1) / s1, (b - m2) / s2)) }
  const spread = /have a mean of (\d+) \w+\. (?:An? (?=\d+-)|A battery that lasts )(\d+)(?:-\w+ \w+| hours) has a z-score of (−?[\d.]+)\. What is the standard deviation\?$/.exec(s)
  if (spread) { for (let sd = 1; sd < 100; sd++) if (Number(spread[1]) + num(spread[3]) * sd === Number(spread[2])) return count(sd) }
  const [mu, sd] = find(s, /have a mean of (\d+) \w+ and a standard deviation of (\d+)\./).map(Number)
  const z = /What is the z-score of (\d+) /.exec(s)
  if (z) return calc(`(${z[1]} − ${mu}) ÷ ${sd}`)
  const back = /has a z-score of (−?[\d.]+)\?$/.exec(s)
  if (back) return exact(mu + num(back[1]) * sd)
  const many = /Of (\d+) of them, about how many are (over|under) (\d+) /.exec(s)
  if (many) { const k = (Number(many[3]) - mu) / sd + 4, part = many[2] === 'over' ? BANDS.slice(k) : BANDS.slice(0, k); return exact((sum(part) * Number(many[1])) / 100) }
  throw new Error(`no curve question: ${s}`)
}

export const CHECK_S22_DATA: Readonly<Record<string, Checker>> = { 'ma.s22.07': shape, 'ma.s22.08': twoWay, 'ma.s22.09': scatter, 'ma.s22.10': fit, 'ma.s22.14': normal }
