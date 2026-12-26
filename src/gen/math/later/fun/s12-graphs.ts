// Strand 12, first part: how fast a function changes, what its graph shows,
// moving graphs around, even and odd ones, and the graphs everything starts from.

import {
  and, at, choice, fn, frac, gcd, less, m, N, neg, plane, plotted, poly, pt, putIn, range, seen, shift, signed, skill, smooth, str, three, until, words,
  type At, type FullMaker, type Grid, type P, type Plot, type R, type Vals, type Wrong,
} from './kit.ts'

const pair = (text: string) => ({ text, form: 'pair', letters: 'xy' }) as const
/** "7/2", or "3" when it's whole. */
const over = (a: number, b: number): string => N(frac(a, b))
const list = (xs: readonly number[]): string => [...xs].sort((a, b) => a - b).map((x) => N(x)).join(', ')
/** The three wrong choices, each with what's wrong with it. */
const texts = (xs: readonly (readonly [string, string])[]) => xs.map(([text, why]) => ({ text, why }))

// ---------- 12.01 Average rate of change ----------

const rateSteps = (p: number, q: number, u: number, v: number): string[] => [
  `The function’s value goes from ${N(u)} to ${N(v)}: ${m(`${less(v, u)} = ${N(v - u)}`)}.`,
  `x goes from ${N(p)} to ${N(q)}: ${m(`${less(q, p)} = ${q - p}`)}.`,
  `Divide the change in the value by the change in x: ${m(v - u ? `${N(v - u)}/${q - p}${gcd(v - u, q - p) === 1 && q - p !== 1 ? '' : ` = ${over(v - u, q - p)}`}` : `0/${q - p} = 0`)}`,
]
const rateSlips = (p: number, q: number, u: number, v: number): Wrong[] => [
  [v - u, `That’s how much the value changes in all. Divide it by the change in x, ${q - p}.`],
  [frac(u - v, q - p), 'The size is right. Take both differences in the same order, last minus first.'],
  ...(v !== u ? [[frac(q - p, v - u), 'That’s upside down: the change in the value goes on top.'] as Wrong] : []),
  ...(q ? [[frac(v, q), 'That uses only the last point. A rate needs the change between two points.'] as Wrong] : []),
  [frac(u + v, 2), 'That’s the average of the two values. A rate of change divides a difference by a difference.'],
]
const FASTER: readonly (readonly [string, string, string, string, string])[] = [
  // What the letter means, its unit, the unit of time, "it gained", "it lost".
  ['A tank holds V(t) gallons of water after t minutes', 'gallons', 'minute', 'the tank gained', 'the tank lost'],
  ['A plant is h(t) centimeters tall after t weeks', 'centimeters', 'week', 'the plant grew', ''],
  ['A channel has N(t) followers after t days', 'followers', 'day', 'the channel gained', 'the channel lost'],
  ['A phone’s battery is at P(t) percent after t hours', 'percent', 'hour', 'the battery gained', 'the battery lost'],
  ['A drone is h(t) meters up after t seconds', 'meters', 'second', 'the drone rose', 'the drone dropped'],
  ['A bike rental has R(t) dollars in its till after t hours', 'dollars', 'hour', 'the till gained', ''],
]

const per = (time: string): string => `${time === 'hour' ? 'an' : 'a'} ${time}`

const S1201 = skill('ma.s12.01', 'How fast something changes, on average, between two points.',
  'Find how much the function’s value changes. Divide by how much x changes. That’s the slope of the straight line between the two points. The function can speed up, slow down or turn around in between. The average doesn’t show that.', [
    {
      kind: 'values', at: [5, 0, 0], apart: true,
      make(r) {
        const p = r.int(-3, 6), q = p + r.int(2, 6), k = signed(r, 2, 9, 0.4), u = signed(r, 1, 20, 0.3)
        return { q: `If ${m(`f(${N(p)}) = ${N(u)}`)} and ${m(`f(${N(q)}) = ${N(u + k * (q - p))}`)}, what is the average rate of change of f from ${m(`x = ${N(p)}`)} to ${m(`x = ${N(q)}`)}?`, v: { p, q, u, v: u + k * (q - p) }, num: k }
      },
      steps: (v) => rateSteps(v.p, v.q, v.u, v.v), slips: (v) => rateSlips(v.p, v.q, v.u, v.v),
    },
    {
      kind: 'graph', at: [4, 2, 0], apart: /upside down/,
      make(r) {
        const [a, h, k, p, q] = until(() => {
          const a = r.pick([1, -1]), h = r.int(-2, 2), k = r.int(-4, 4), xs = [-2, -1, 0, 1, 2].filter((d) => seen([h + d, a * d * d + k])).map((d) => h + d)
          const p = r.pick(xs), q = r.pick(xs), rise = (x: number) => a * (x - h) ** 2 + k
          return xs.length > 3 && q - p > 1 && rise(q) !== rise(p) ? [a, h, k, p, q] : null
        })
        const f = (x: number) => a * (x - h) ** 2 + k
        return { q: `This is the graph of f. What is its average rate of change from ${m(`x = ${N(p)}`)} to ${m(`x = ${N(q)}`)}?`, v: { p, q, u: f(p), v: f(q) }, num: (f(q) - f(p)) / (q - p), fig: plane({ curve: { a, h, k } }) }
      },
      steps: (v) => [`Read the height at each end: ${N(v.u)} at ${m(`x = ${N(v.p)}`)}, and ${N(v.v)} at ${m(`x = ${N(v.q)}`)}.`, ...rateSteps(v.p, v.q, v.u, v.v)], slips: (v) => rateSlips(v.p, v.q, v.u, v.v),
    },
    {
      kind: 'rule', at: [0, 6, 0], apart: true,
      make(r) {
        const a = signed(r, 1, 3, 0.35), b = signed(r, 0, 6), c = signed(r, 0, 9), p = r.int(-3, 3), q = p + r.int(2, 4), cs = [a, b, c]
        return { q: `What is the average rate of change of ${fn('f', cs)} from ${m(`x = ${N(p)}`)} to ${m(`x = ${N(q)}`)}?`, v: { a, b, c, p, q, u: at(cs, p), v: at(cs, q) }, num: a * (p + q) + b }
      },
      steps: (v) => [...[v.p, v.q].map((x, i) => `${i ? 'Then' : 'Start with'} the value at ${m(`x = ${N(x)}`)}: ${m(`${putIn([v.a, v.b, v.c], x)} = ${N(at([v.a, v.b, v.c], x))}`)}.`), ...rateSteps(v.p, v.q, v.u, v.v)],
      slips: (v) => rateSlips(v.p, v.q, v.u, v.v),
    },
    {
      kind: 'power', at: [0, 2, 4], apart: true,
      make(r, tier) {
        const [a, b, p, q] = until(() => { const b = r.int(2, 4), a = r.int(1, 5), p = r.int(0, 2), q = p + r.int(2, 3); return a * b ** q <= 400 && (a * (b ** q - b ** p)) % (q - p) === 0 ? [a, b, p, q] : null })
        void tier
        const rule = `${a === 1 ? '' : `${a}·`}${b}^x`
        return { q: `What is the average rate of change of ${m(`f(x) = ${rule}`)} from ${m(`x = ${p}`)} to ${m(`x = ${q}`)}?`, v: { a, b, p, q, u: a * b ** p, v: a * b ** q }, num: (a * (b ** q - b ** p)) / (q - p) }
      },
      steps: (v) => [...[v.p, v.q].map((x, i) => `${i ? 'Then' : 'Start with'} the value at ${m(`x = ${x}`)}: ${m(`${v.a === 1 ? '' : `${v.a}·`}${v.b}^${x} = ${v.a * v.b ** x}`)}.`), ...rateSteps(v.p, v.q, v.u, v.v)],
      slips: (v) => [...rateSlips(v.p, v.q, v.u, v.v), [v.a * v.b * (v.q - v.p), 'An exponent says how many times to multiply. It isn’t a number to multiply by.']],
    },
    {
      kind: 'means', at: [0, 0, 3], told: true,
      make(r) {
        const i = r.int(0, FASTER.length - 1), [what, unit, time, gain, lose] = FASTER[i], name = /(\w)\(t\)/.exec(what)![1]
        const [p, q, k, u] = until(() => { const p = r.int(2, 6), q = p + r.int(3, 6), k = r.int(3, 9) * (lose && r.bool() ? -1 : 1), v = r.int(k < 0 ? 3 : 20, 45), u = v - k * (q - p); return u > 4 && u <= 100 && v <= 100 && Math.abs(k) * q !== v && v % q ? [p, q, k, u] : null })
        const v = u + k * (q - p), n = Math.abs(k), verb = k < 0 ? lose : gain, cap = verb[0].toUpperCase() + verb.slice(1)
        return {
          q: `${what}. In numbers, ${name}(${p}) = ${u} and ${name}(${q}) = ${v}. What does that tell you?`, v: { i, p, q, u, v, n },
          right: { text: `From ${time} ${p} to ${time} ${q}, ${verb} ${n} ${unit} ${per(time)} on average.`, why: `${Math.abs(v - u)} ${unit} over ${q - p} ${time}s is ${n} ${per(time)}, on average.` },
          wrong: texts([
            [`${cap} exactly ${n} ${unit} in every one of those ${time}s.`, 'Two values can’t show that. It could have been more in one and less in another.'],
            [`From ${time} ${p} to ${time} ${q}, ${verb} ${Math.abs(v - u)} ${unit} ${per(time)} on average.`, `That’s the change over all ${q - p} ${time}s together.`],
            [`Over the first ${q} ${time}s, ${verb} ${n} ${unit} ${per(time)} on average.`, `Nothing is said about the time before ${time} ${p}.`],
          ]),
        }
      },
      steps: (v, p) => [`The value goes from ${v.u} to ${v.v}: ${v.v} − ${v.u} = ${N(v.v - v.u)}. So it went ${v.v < v.u ? 'down' : 'up'} by ${Math.abs(v.v - v.u)}.`, `That took ${v.q} − ${v.p} = ${v.q - v.p} ${FASTER[v.i][2]}s.`, `${Math.abs(v.v - v.u)} ÷ ${v.q - v.p} = ${v.n} ${per(FASTER[v.i][2])}.`, `It’s an average, and only for that stretch of time. So: ${choice(p)}`],
    },
    {
      kind: 'steepest', at: [0, 0, 4],
      make(r) {
        const [xs, ys, best] = until(() => {
          const gaps = r.shuffle([1, 2, 3, 4]), rates = r.shuffle([r.int(1, 3), r.int(4, 6), r.int(7, 9), r.int(-4, -1)]), xs = [0], ys = [r.int(0, 9)]
          gaps.forEach((g, i) => { xs.push(xs[i] + g); ys.push(ys[i] + g * rates[i]) })
          const best = rates.indexOf(Math.max(...rates)), jumps = gaps.map((g, i) => g * rates[i])
          return jumps.indexOf(Math.max(...jumps)) !== best && Math.max(...ys) < 100 && Math.min(...ys) > -10 ? [xs, ys, best] : null
        })
        const name = (i: number) => `From x = ${xs[i]} to x = ${xs[i + 1]}`, rate = (i: number) => `It changes by ${N(ys[i + 1] - ys[i])} over ${xs[i + 1] - xs[i]}, so the rate is ${over(ys[i + 1] - ys[i], xs[i + 1] - xs[i])}`
        return {
          q: 'Over which stretch is the average rate of change of y greatest?', v: { xs: xs.map(String), ys: ys.map(String), best } as unknown as Vals, fig: { kind: 'table', rows: [{ name: 'x', cells: xs.map(N) }, { name: 'y', cells: ys.map(N) }] },
          right: { text: name(best), why: `${rate(best)}, the most of the four.` }, wrong: texts([0, 1, 2, 3].filter((i) => i !== best).map((i) => [name(i), `${rate(i)}. One of the others is more.`])),
        }
      },
      steps(v, p) {
        const [xs, ys] = [p.params.xs, p.params.ys].map((a) => (a as string[]).map(Number))
        return [`The steps in x aren’t all the same size, so divide each change by its own step.`, `In order, the rates are ${words([0, 1, 2, 3].map((i) => over(ys[i + 1] - ys[i], xs[i + 1] - xs[i])))}.`, `The greatest is ${over(ys[v.best + 1] - ys[v.best], xs[v.best + 1] - xs[v.best])}: ${choice(p)}`]
      },
    },
  ])

// ---------- 12.02 Key features of a graph ----------

const WIDE: Pick<Grid, 'x' | 'y'> = { x: [-6, 6], y: [-5, 5] }
interface Wave { at: At[]; turns: At[]; zeros: number[] }
/**
 * A smooth graph from one side of the grid to the other: `up` is which way it
 * starts, with so many turns, each on a grid point, and a grid point wherever
 * it crosses the x-axis.
 */
function wave(r: R, turns: number, up = r.bool()): Wave {
  return until(() => {
    const xs = r.shuffle(range(-3, 3)).slice(0, turns).sort((a, b) => a - b)
    if (xs.some((x, i) => i && x - xs[i - 1] < 3)) return null
    const spots: At[] = [[-5, 0], ...xs.map((x): At => [x, 0]), [5, 0]]
    // Heights go up and down by turns.
    spots[0][1] = r.int(-4, 4)
    for (let i = 1; i < spots.length; i++) { const rises = i % 2 === 1 ? up : !up, was = spots[i - 1][1], left = rises ? 5 - was : was + 5; if (left < 3) return null; spots[i][1] = was + (rises ? 1 : -1) * r.int(3, Math.min(8, left)) }
    if (Math.abs(spots.at(-1)![1]) > 4 || spots.some(([, y]) => !y) || new Set(spots.map(([, y]) => y)).size !== spots.length) return null
    const at: At[] = [], zeros: number[] = []
    for (let i = 0; i < spots.length; i++) {
      at.push(spots[i])
      const p = spots[i], q = spots[i + 1]
      if (!q || p[1] * q[1] > 0) continue
      // Near where a straight line would cross, so that the curve bends as little as it can.
      const z = Math.round(p[0] + ((q[0] - p[0]) * p[1]) / (p[1] - q[1]))
      if (z <= p[0] || z >= q[0]) return null
      zeros.push(z)
      at.push([z, 0])
    }
    return { at, turns: spots.slice(1, -1), zeros }
  })
}
const shown = (w: Wave): Grid => plane({ runs: [smooth(w.at)] }, WIDE)
/** Whether the graph crosses a height, and how often, between the places it goes through. */
const hits = (at: readonly At[], c: number): number => at.slice(1).filter((q, i) => (q[1] - c) * (at[i][1] - c) < 0).length
const flat = (w: Wave) => ({ at: w.at.flat().map(String) })
const wavePts = (p: { params: object }): At[] => { const s = (p.params as { at: string[] }).at.map(Number); return range(0, s.length / 2 - 1).map((i) => [s[2 * i], s[2 * i + 1]]) }

const S1202 = skill('ma.s12.02', 'Reading a graph: where it’s high or low, where it crosses, and which way it’s going.',
  'Read from left to right. The graph is increasing where it climbs and decreasing where it falls. A maximum is the greatest height, and a minimum is the least. Those are values of y. The x-intercepts are where the height is 0. A stretch of the graph is named by its x-values.', [
    {
      kind: 'most', at: [6, 0, 0], apart: true,
      make(r) {
        const w = wave(r, 2), low = r.bool(), where = r.bool(), ends = [...w.at].sort((a, b) => a[1] - b[1]), best = low ? ends[0] : ends.at(-1)!, word = low ? 'minimum' : 'maximum'
        return { q: where ? `At what x-value does this function have its ${word}?` : `What is the ${word} value of this function?`, v: { ...flat(w), x: best[0], y: best[1], low: Number(low), where: Number(where), ox: ends.at(low ? -1 : 0)![0], oy: ends.at(low ? -1 : 0)![1] } as unknown as Vals, num: best[where ? 0 : 1], fig: shown(w) }
      },
      steps: (v) => [`The ${v.low ? 'minimum is the lowest' : 'maximum is the highest'} point on the whole graph, ends included.`, `That point is ${m(pt(v.x, v.y))}.`, v.where ? `The question asks where it is, so give its x-value: ${N(v.x)}` : `The value of a function is its height, so give the y-value: ${N(v.y)}`],
      slips: (v) => [[v.where ? v.y : v.x, v.where ? 'That’s how high the point is. The question asks for its x-value.' : 'That’s where the point is, its x-value. The value of the function is its height.'], [v.where ? v.ox : v.oy, `That’s the ${v.low ? 'highest' : 'lowest'} point, not the ${v.low ? 'lowest' : 'highest'}.`]],
    },
    {
      kind: 'start', at: [3, 0, 0], apart: true,
      make(r) {
        const [w, k] = until(() => { const w = wave(r, 2), k = w.at.find(([x]) => x === 0); return k && k[1] ? [w, k[1]] : null })
        return { q: r.bool() ? 'What is the y-intercept of this graph? Give its y-value.' : `This is the graph of f. What is ${m('f(0)')}?`, v: { ...flat(w), k, z: w.zeros[0] ?? 0 } as unknown as Vals, num: k, fig: shown(w) }
      },
      steps: (v) => ['x is 0 all along the y-axis, so look at where the graph crosses that axis.', `Its height there is ${N(v.k)}`],
      slips: (v) => [[v.z, 'That’s where the graph crosses the x-axis. Look at the other axis, where x is 0.'], [-v.k, 'Check whether the graph is above or below the x-axis there.']],
    },
    {
      kind: 'zeros', at: [2, 4, 0],
      make(r, tier) {
        const w = until(() => { const w = wave(r, tier === 1 ? 1 : 2); return w.zeros.length >= 2 ? w : null })
        return { q: 'What are the x-intercepts of this graph? List every one.', v: { ...flat(w), z: list(w.zeros), a: w.at[0][1] } as unknown as Vals, text: list(w.zeros), form: 'set', letters: 'x', fig: shown(w) }
      },
      steps: (_, p) => ['An x-intercept is a place where the graph meets the x-axis, so its height is 0.', `Going left to right, that happens at ${m(str(p, 'z'))}`],
      slips(_, p) {
        const z = str(p, 'z').split(', '), y = wavePts(p).find(([x]) => x === 0)
        return [[z.slice(1).join(', '), 'Those are right, but there’s another. Follow the graph from its left end to its right.'], [z.slice(0, -1).join(', '), 'Those are right, but there’s another. Follow the graph from its left end to its right.'], ...(y ? [[N(y[1]), 'That’s the y-intercept, where the graph crosses the other axis.'] as Wrong] : [])]
      },
    },
    {
      kind: 'rising', at: [0, 5, 2], apart: true,
      make(r) {
        const up = r.bool(), w = wave(r, 2, !up), [a, b] = w.turns.map(([x]) => x), [u, v] = w.turns.map(([, y]) => y)
        return { q: `On what stretch of x is this function ${up ? 'increasing' : 'decreasing'}? Write it as an inequality in x.`, v: { ...flat(w), up: Number(up), a, b, u, v } as unknown as Vals, text: `${N(a)} < x < ${N(b)}`, form: 'between', letters: 'x', fig: shown(w) }
      },
      steps: (v) => [`${v.up ? 'Increasing means climbing' : 'Decreasing means falling'} as you go from left to right.`, `The graph turns at ${m(pt(v.a, v.u))} and again at ${m(pt(v.b, v.v))}. It ${v.up ? 'climbs' : 'falls'} between them.`, `Name the stretch by its x-values: ${m(`${N(v.a)} < x < ${N(v.b)}`)}`],
      slips: (v) => [[`${N(Math.min(v.u, v.v))} < x < ${N(Math.max(v.u, v.v))}`, 'Those are heights. Name the stretch by the x-values it covers.'], [`x < ${N(v.a)} or x > ${N(v.b)}`, `That’s where it’s ${v.up ? 'decreasing' : 'increasing'}.`], [`x > ${N(v.a)}`, 'It turns again further on. Say where the stretch ends too.']],
    },
    {
      kind: 'level', at: [0, 4, 2], apart: /more than once/,
      make(r) {
        const [w, c, k] = until(() => { const w = wave(r, r.int(1, 3)), c = signed(r, 1, 4), k = hits(w.at, c); return !w.at.some(([, y]) => y === c) && k ? [w, c, k] : null })
        return { q: `This is the graph of f. How many solutions does ${m(`f(x) = ${N(c)}`)} have?`, v: { ...flat(w), c, k, z: w.zeros.length } as unknown as Vals, num: k, fig: shown(w) }
      },
      steps: (v) => [`A solution is an x where the graph’s height is ${N(v.c)}.`, `Picture a flat line at the height ${N(v.c)}, and count where the graph crosses it.`, v.k === 1 ? 'It crosses once, so the number of solutions is 1' : `It crosses in ${v.k} places, so the number of solutions is ${v.k}`],
      slips: (v) => [[v.z, 'That’s how often the graph crosses the x-axis. Look at the height in the question.'], [1, 'The graph is at that height more than once. Follow it all the way across.']],
    },
    {
      kind: 'sign', at: [0, 0, 5],
      make(r) {
        const [w, a, b, above] = until(() => { const w = wave(r, 3), [a, b] = w.zeros, i = w.zeros.length, mid = a === undefined ? 0 : w.at.find(([x]) => x > a)?.[1] ?? 0; return i === 2 && mid ? [w, a, b, mid > 0] : i === 2 ? null : null })
        const s = above ? '>' : '<', open = r.bool(), sign = open ? s : above ? '≥' : '≤', lt = open ? '<' : '≤'
        return { q: `This is the graph of f. Where is ${m(`f(x) ${sign} 0`)}? Answer as an inequality in x.`, v: { ...flat(w), a, b, above: Number(above), open: Number(open), top: Math.max(...w.turns.map(([, y]) => y)) } as unknown as Vals, text: `${N(a)} ${lt} x ${lt} ${N(b)}`, form: 'interval', letters: 'x', fig: shown(w) }
      },
      steps: (v) => [`${m('f(x)')} is the height, so this asks where the graph is ${v.above ? 'above' : 'below'} the x-axis${v.open ? '' : ' or on it'}.`, `It meets the axis where x is ${N(v.a)} and where x is ${N(v.b)}, and it’s ${v.above ? 'above' : 'below'} in between.`, `The height is 0 at the two ends, and 0 ${v.open ? 'doesn’t count' : 'counts'}: ${m(`${N(v.a)} ${v.open ? '<' : '≤'} x ${v.open ? '<' : '≤'} ${N(v.b)}`)}`],
      slips(v) {
        const [lt, gt, no] = v.open ? ['<', '>', '≤'] : ['≤', '≥', '<']
        return [[`${N(v.a)} ${no} x ${no} ${N(v.b)}`, `At the ends the height is exactly 0. Check whether 0 counts here.`], [`x ${lt} ${N(v.a)} or x ${gt} ${N(v.b)}`, `That’s where the graph is ${v.above ? 'below' : 'above'} the axis.`], [`x ${gt} ${N(v.a)}`, 'The graph crosses the axis again further on.'], [`x ${gt} 0`, 'It’s the height that’s compared with 0, not x.']]
      },
    },
    {
      kind: 'match', at: [0, 0, 5],
      make(r) {
        const [w, right, wrong, up, a, b, z] = until(() => {
          const up = r.bool(), w = wave(r, 2, !up), [p, q] = w.turns, z = w.zeros.find((x) => x > p[0] && x < q[0])
          if (z === undefined) return null
          const flipped = w.at.map(([x, y]): At => [x, -y]), moved = w.at.map(([x, y]): At => [x === 5 || x === -5 ? x : x + 1, y]), back = w.at.map(([x, y]): At => [-x + 0, y]).reverse()
          const ok = (at: At[]) => at.every(([x], i) => !i || x > at[i - 1][0]), graph = (at: At[]) => (ok(at) ? plane({ runs: [smooth(at)] }, WIDE) : null), right = shown(w)
          const wrong = three(right, [
            { graph: graph(flipped), why: `This one is ${up ? 'decreasing' : 'increasing'} there. Read it from left to right.` }, { graph: graph(moved), why: `This one turns at other x-values than ${N(p[0])} and ${N(q[0])}.` },
            { graph: graph(back), why: 'This one is the right graph seen in a mirror. Check where it turns.' },
          ])
          return wrong && !w.at.some(([x]) => w.at.some(([y]) => y === -x && x && Math.abs(x) !== 5)) ? [w, right, wrong, up, p[0], q[0], z] : null
        })
        return { q: `Which function is ${up ? 'increasing' : 'decreasing'} only from ${m(`x = ${N(a)}`)} to ${m(`x = ${N(b)}`)}, and is 0 at ${m(`x = ${N(z)}`)}?`, v: { ...flat(w), a, b, z, up: Number(up) } as unknown as Vals, right: { graph: right, why: `It turns at ${N(a)} and ${N(b)}, and crosses the x-axis at ${N(z)} on the way.` }, wrong }
      },
      steps: (v, p) => [`${v.up ? 'Increasing' : 'Decreasing'} only on that stretch means it turns at ${N(v.a)} and at ${N(v.b)}, and ${v.up ? 'climbs' : 'falls'} in between.`, `Being 0 at ${N(v.z)} means it meets the x-axis there.`, `Only one of the four does both: ${choice(p)}`],
    },
  ])

// ---------- 12.03 Shifting, stretching and flipping graphs ----------

/** "y = −2f(x − 3) + 1". */
const moved = (a: number, h: number, k: number, inside = shift(h)): string => `y = ${a === 1 ? '' : a === -1 ? '−' : N(a)}f(${inside})${and(k)}`
const inSteps = (v: Vals): string[] => [
  ...(v.h ? [`${m(shift(v.h))} is inside, so it moves the graph sideways. x has to be ${Math.abs(v.h)} ${v.h > 0 ? 'more' : 'less'} to put the same number into f: ${m(`${N(v.x)} ${v.h < 0 ? '−' : '+'} ${Math.abs(v.h)} = ${N(v.x + v.h)}`)}.`] : []),
  ...(v.a !== 1 ? [`The ${N(v.a)} in front multiplies the height: ${m(`${N(v.a)}(${N(v.y)}) = ${N(v.a * v.y)}`)}.`] : []),
  ...(v.k ? [`The ${v.k > 0 ? `+ ${v.k}` : `− ${-v.k}`} at the end moves it ${v.k > 0 ? 'up' : 'down'}: ${m(`${N(v.a * v.y)}${and(v.k)} = ${N(v.a * v.y + v.k)}`)}.`] : []),
]
const PARENTS = [['x^2', 2], ['x^3', 3], ['√x', 0]] as const
/** A parent’s rule with x − h in place of x. */
const parentAt = (i: number, h: number): string => (i === 2 ? (h ? `√(${shift(h)})` : '√x') : h ? `(${shift(h)})^${PARENTS[i][1]}` : PARENTS[i][0])
const side = (h: number): string => `${Math.abs(h)} ${h > 0 ? 'right' : 'left'}`
const lift = (k: number): string => `${Math.abs(k)} ${k > 0 ? 'up' : 'down'}`
/** A graph in straight pieces, moved. */
const bend = (at: readonly At[], a: number, h: number, k: number, flip = 1): At[] => { const out = at.map(([x, y]): At => [flip * x + h + 0, a * y + k + 0]); return flip < 0 ? out.reverse() : out }

const S1203 = skill('ma.s12.03', 'Getting a new graph from one you know, from a change in its rule.',
  'A number outside f changes heights, just as it says. Adding moves the graph up. Multiplying stretches it, and a minus sign flips it over. A number inside, with x, works sideways and the other way round. `f(x − 3)` is 3 to the right. There x has to be 3 more to give f the same number.', [
    {
      kind: 'one move', at: [6, 0, 0],
      make(r) {
        const x = signed(r, 0, 6), y = signed(r, 1, 7), way = r.int(0, 2), [a, h, k] = way === 0 ? [1, signed(r, 1, 6), 0] : way === 1 ? [1, 0, signed(r, 1, 6)] : [r.pick([-1, 2, 3, -2]), 0, 0]
        return { q: `The point ${m(pt(x, y))} is on the graph of ${m('y = f(x)')}. What point must be on the graph of ${m(moved(a, h, k))}?`, v: { x, y, a, h, k }, ...pair(pt(x + h, a * y + k)) }
      },
      steps(v) { const s = inSteps(v); return [...s, `${v.h ? 'The height stays' : 'x stays'} as it was, so the point is ${m(pt(v.x + v.h, v.a * v.y + v.k))}`] },
      slips: (v) => [[pt(v.x - v.h, v.a * v.y + v.k), 'Inside the parentheses it goes the other way: x has to make up for the change.'], [pt(v.x, v.y + v.h), 'A number inside, with x, moves the graph sideways, not up or down.'], [pt(v.x + v.k, v.y), 'A number outside changes the height, not x.'], [pt(v.a * v.x, v.y), 'A number in front of f multiplies the height, not x.']],
    },
    {
      kind: 'which way', at: [4, 0, 0],
      make(r) {
        const inside = r.bool(0.6), n = r.int(1, 9), s = r.bool() ? 1 : -1, rule = inside ? `f(x ${s > 0 ? '+' : '−'} ${n})` : `f(x) ${s > 0 ? '+' : '−'} ${n}`
        const names = [`${n} to the left`, `${n} to the right`, `${n} up`, `${n} down`], right = inside ? (s > 0 ? 0 : 1) : s > 0 ? 2 : 3
        const why = inside ? ['The number is with x, inside, so the graph moves sideways.', `With ${m(`x ${s > 0 ? '+' : '−'} ${n}`)} inside, x has to be ${n} ${s > 0 ? 'less' : 'more'} to give f the same number.`] : ['The number is outside f, so it changes the height.', `Every height is ${n} ${s > 0 ? 'more' : 'less'}.`]
        return { q: `How do you get the graph of ${m(`y = ${rule}`)} from the graph of ${m('y = f(x)')}? Move it …`, v: { inside: Number(inside), n, s }, right: { text: names[right], why: why.join(' ') }, wrong: texts([0, 1, 2, 3].filter((i) => i !== right).map((i) => [names[i], (i < 2) === inside ? why[1] : why[0]])) }
      },
      steps: (v, p) => (v.inside ? ['The number is inside, with x, so the graph moves sideways.', `To give f the same number as before, x has to be ${v.n} ${v.s > 0 ? 'less' : 'more'}.`, `So every point goes ${choice(p)}`] : ['The number is outside f, so it changes the height.', `So every point goes ${choice(p)}`]),
    },
    {
      kind: 'moves', at: [0, 6, 0],
      make(r) {
        const [x, y, a, h, k] = until(() => { const v = [signed(r, 0, 6), signed(r, 1, 6), r.pick([1, 1, -1, 2, 3, -2]), signed(r, 1, 6), signed(r, 1, 8)]; return v[2] * v[1] + v[4] !== v[1] ? v : null })
        return { q: `The point ${m(pt(x, y))} is on the graph of ${m('y = f(x)')}. What point must be on the graph of ${m(moved(a, h, k))}?`, v: { x, y, a, h, k }, ...pair(pt(x + h, a * y + k)) }
      },
      steps: (v) => [...inSteps(v), `The point is ${m(pt(v.x + v.h, v.a * v.y + v.k))}`],
      slips: (v) => [[pt(v.x - v.h, v.a * v.y + v.k), 'Inside the parentheses it goes the other way: x has to make up for the change.'], [pt(v.x + v.h, v.a * (v.y + v.k)), 'Multiply the height first, then add. That’s the order of operations.'], [pt(v.x + v.h, v.y + v.k), 'Don’t leave out the number in front of f. It multiplies the height.'], [pt(v.a * v.x + v.h, v.y + v.k), 'The number in front of f multiplies the height, not x.']],
    },
    {
      kind: 'rule', at: [0, 5, 0], apart: true,
      make(r) {
        const i = r.int(0, 2), h = signed(r, 1, 7), k = signed(r, 1, 9)
        return { q: `The graph of ${m(`y = ${PARENTS[i][0]}`)} is moved ${side(h)} and ${lift(k)}. What expression in x gives y now?`, v: { i, h, k }, text: `${parentAt(i, h)}${and(k)}`, form: 'any', letters: 'x' }
      },
      steps: (v) => [`Moving ${side(v.h)} changes x. The new x is ${Math.abs(v.h)} ${v.h > 0 ? 'more' : 'less'}, so ${v.h > 0 ? 'take that off' : 'add that back'} before anything else: ${m(parentAt(v.i, v.h))}.`, `Moving ${lift(v.k)} changes the height, so it goes on the end: ${m(`${parentAt(v.i, v.h)}${and(v.k)}`)}`],
      slips: (v) => [[`${parentAt(v.i, -v.h)}${and(v.k)}`, `Try a point. The one that was at ${m('x = 0')} should now be at ${m(`x = ${N(v.h)}`)}, so that’s where what’s inside has to be 0.`], [`${parentAt(v.i, v.h)}${and(-v.k)}`, `The height is out by its sign: ${v.k > 0 ? 'up adds' : 'down takes away'}.`], [`${parentAt(v.i, v.k)}${and(v.h)}`, 'Those are swapped: sideways goes inside with x, and up or down goes outside.'], [`${PARENTS[v.i][0]}${and(v.h + v.k)}`, 'Sideways goes inside, with x, before the rest of the rule.']],
    },
    {
      kind: 'squeeze', at: [0, 0, 4],
      make(r) {
        const c = r.pick([2, 3, -1]), d = c < 0 ? 1 : r.bool() ? 1 : c, half = c > 0 && d > 1, u = signed(r, 1, 5), x = c < 0 ? u : half ? u : u * c, y = signed(r, 1, 7), k = r.bool(0.6) ? signed(r, 1, 6) : 0
        // f(cx) needs x over c; f(x/c) needs c times x.
        const inside = c < 0 ? '−x' : half ? `x/${c}` : `${c}x`, to = c < 0 ? -x : half ? x * c : x / c
        return { q: `The point ${m(pt(x, y))} is on the graph of ${m('y = f(x)')}. What point must be on the graph of ${m(moved(1, 0, k, inside))}?`, v: { x, y, c, half: Number(half), k, to }, ...pair(pt(to, y + k)) }
      },
      steps(v) { const inside = v.c < 0 ? '−x' : v.half ? `x/${v.c}` : `${v.c}x`; return [`f gives ${N(v.y)} when ${N(v.x)} goes in, so ${m(inside)} has to be ${N(v.x)}.`, `That’s so when x is ${N(v.to)}.`, ...(v.k ? [`Then the height is ${m(`${N(v.y)}${and(v.k)} = ${N(v.y + v.k)}`)}.`] : ['The height stays the same.']), `The point is ${m(pt(v.to, v.y + v.k))}`] },
      slips: (v) => [[pt(v.c < 0 ? v.x : v.half ? v.x : v.x * v.c, v.c < 0 ? -v.y + v.k : v.y + v.k), v.c < 0 ? 'A minus sign inside, with x, flips the graph left to right. It’s one in front of f that flips it over.' : v.half ? 'Something changed inside, with x, so x has to change too.' : `What’s inside is ${m(`${v.c}x`)}, and it has to be ${N(v.x)}. Find the x that does that.`], [pt(v.x, v.y * v.c + v.k), 'The change is inside, with x, so it isn’t the height that’s multiplied.']],
    },
    {
      kind: 'order', at: [0, 0, 4],
      make(r) {
        const i = r.int(0, 1), first = r.bool(), a = r.pick([-1, 2, 3]), k = signed(r, 1, 6), how = a < 0 ? 'flipped over the x-axis' : a === 2 ? 'stretched to twice its height' : 'stretched to 3 times its height', parent = PARENTS[i][0], end = first ? k : a * k
        return { q: `The graph of ${m(`y = ${parent}`)} is ${first ? `${how}, then moved ${lift(k)}` : `moved ${lift(k)}, then ${how}`}. What expression in x gives y now?`, v: { i, a, k, first: Number(first) }, text: `${a < 0 ? '−' : a}${parent}${and(end)}`, form: 'any', letters: 'x' }
      },
      steps(v) { const y = PARENTS[v.i][0], b = `${v.a < 0 ? '−' : v.a}`; return v.first ? [`Do the moves in order. ${v.a < 0 ? 'Flipping' : 'Stretching'} first gives ${m(`${b}${y}`)}.`, `Then moving ${lift(v.k)} changes only the end: ${m(`${b}${y}${and(v.k)}`)}`] : [`Do the moves in order. Moving first gives ${m(`${y}${and(v.k)}`)}.`, `Then every height is ${v.a < 0 ? 'turned around, the added number’s too' : `multiplied by ${v.a}, the added number too`}: ${m(`${b}(${y}${and(v.k)}) = ${b}${y}${and(v.a * v.k)}`)}`] },
      slips: (v) => [[`${v.a < 0 ? '−' : v.a}${PARENTS[v.i][0]}${and(v.first ? v.a * v.k : v.k)}`, v.first ? `It’s ${v.a < 0 ? 'flipped' : 'stretched'} before it’s moved, so the move isn’t changed.` : `It’s moved before it’s ${v.a < 0 ? 'flipped' : 'stretched'}, so the move is ${v.a < 0 ? 'flipped' : 'stretched'} too.`], [`${PARENTS[v.i][0]}${and(v.k)}`, `That’s only the move. It’s ${v.a < 0 ? 'flipped over' : 'stretched'} as well.`]],
    },
    {
      kind: 'graph', at: [0, 0, 4],
      make(r) {
        const [base, a, h, k, right, wrong] = until(() => {
          const xs = [-2, r.int(-1, 0), 2], base: At[] = xs.map((x) => [x, r.int(-2, 2)]), a = r.pick([1, 1, -1]), h = signed(r, 1, 3), k = signed(r, 1, 2)
          const g = (at: At[]) => (at.every(([x, y]) => Math.abs(x) < 5 && Math.abs(y) < 5) ? plane({ runs: [{ at, ends: ['dot', 'dot'] }] }) : null), right = g(bend(base, a, h, k))
          const wrong = right && base[0][1] !== base[2][1] && three(right, [
            { graph: g(bend(base, a, -h, k)), why: `Sideways, this went the wrong way. With ${m(shift(h))} inside, it moves ${h > 0 ? 'right' : 'left'}.` },
            { graph: a < 0 ? g(bend(base, 1, h, k)) : g(bend(base, 1, h, -k)), why: a < 0 ? 'The minus sign in front flips the graph over, and this one isn’t flipped.' : `The ${k > 0 ? '+' : '−'} at the end moves it ${k > 0 ? 'up' : 'down'}.` },
            { graph: g(bend(base, a, k, h)), why: 'The two moves are swapped: the number inside goes sideways, and the one outside up or down.' }, { graph: g(bend(base, a, h, 0)), why: 'This one hasn’t been moved up or down.' },
            { graph: g(bend(base, -a, h, k)), why: 'This one is flipped the wrong way up.' },
          ])
          return right && wrong ? [base, a, h, k, right, wrong] : null
        })
        return { q: `The picture shows ${m('y = f(x)')}. Which graph is ${m(moved(a, h, k))}?`, v: { a, h, k, x: base[0][0], y: base[0][1] }, fig: plane({ runs: [{ at: base, ends: ['dot', 'dot'] }] }), right: { graph: right, why: `Every point has gone ${side(h)} and ${lift(k)}${a < 0 ? ', after the flip' : ''}.` }, wrong }
      },
      steps: (v, p) => [`Follow one point, the left end: ${m(pt(v.x, v.y))}.`, `Inside is ${m(shift(v.h))}, so it goes ${side(v.h)}, to an x of ${N(v.x + v.h)}.`, `Its height becomes ${m(`${v.a < 0 ? `−${neg(v.y)}` : N(v.y)}${and(v.k)} = ${N(v.a * v.y + v.k)}`)}.`, `The left end is at ${m(pt(v.x + v.h, v.a * v.y + v.k))} in ${choice(p)}`],
    },
  ])

// ---------- 12.04 Even and odd functions ----------

const EVEN_WHY = 'Every power of x is even, and so is a plain number, so nothing changes when x is −x.', ODD_WHY = 'Every power of x is odd, so every term changes its sign.'
/** A polynomial with terms in these powers. */
const inPowers = (r: R, powers: readonly number[], most = 6): number[] => { const n = Math.max(...powers); return range(0, n).map((i) => (powers.includes(n - i) ? signed(r, 1, most) : 0)) }
const mirror = (p: P): number[] => p.map((c, i) => ((p.length - 1 - i) % 2 ? -c + 0 : c))
const minusSteps = (cs: P): string[] => {
  const odd = cs.flatMap((c, i) => (c && (cs.length - 1 - i) % 2 ? [cs.length - 1 - i] : [])), even = cs.flatMap((c, i) => (c && !((cs.length - 1 - i) % 2) ? [cs.length - 1 - i] : [])), say = (k: number) => m(k === 0 ? `${N(cs.at(-1)!)}` : k === 1 ? 'x' : `x^${k}`)
  return [...(even.length ? [`In an even power of −x, the minus signs cancel in pairs. A plain number has no x to change. So ${words(even.map(say))} stay${even.length === 1 ? 's' : ''} the same.`] : []), ...(odd.length ? [`An odd power of −x has one minus sign left over. So the term${odd.length === 1 ? '' : 's'} with ${words(odd.map(say))} change${odd.length === 1 ? 's its sign' : ' their signs'}.`] : [])]
}

const S1204 = skill('ma.s12.04', 'Spotting graphs that match when you fold them or turn them, from the rule alone.',
  'Put −x in place of x, and compare. If nothing changes, `f(−x) = f(x)`, and the function is even. Its graph is a mirror image across the y-axis. If every sign changes, `f(−x) = −f(x)`, and it’s odd. Its graph looks the same after a half turn. Many functions are neither.', [
    {
      kind: 'minus x', at: [5, 4, 0],
      make(r) { const cs = inPowers(r, r.pick([[2, 1], [2, 1, 0], [3, 2], [3, 1, 0], [4, 2, 1], [3, 2, 1]])); return { q: `If ${fn('f', cs)}, what is ${m('f(−x)')} in simplest form?`, v: { cs: cs.map(String) } as unknown as Vals, text: poly(mirror(cs)), form: 'simplest', letters: 'x' } },
      steps(_, p) { const cs = (p.params.cs as string[]).map(Number); return [...minusSteps(cs), `That gives ${m(poly(mirror(cs)))}`] },
      slips(_, p) { const cs = (p.params.cs as string[]).map(Number); return [[poly(cs.map((c) => -c + 0)), `That’s ${m('−f(x)')}, with every sign changed. Here only x becomes −x.`], [poly(cs), 'Something has to change here: an odd power of −x is negative.'], [poly(cs.map((c, i) => ((cs.length - 1 - i) % 2 ? c : i === cs.length - 1 ? c : -c + 0))), 'It’s the other way round: even powers lose the minus sign, and odd powers keep it.']] },
    },
    {
      kind: 'which', at: [5, 0, 0],
      make(r) {
        const type = r.int(0, 2), cs = inPowers(r, type === 0 ? r.pick([[2, 0], [4, 2], [4, 0], [4, 2, 0]]) : type === 1 ? r.pick([[3, 1], [3], [5, 1], [5, 3]]) : r.pick([[3, 0], [2, 1], [3, 1, 0], [4, 1], [3, 2]]))
        const names = ['Even', 'Odd', 'Neither', 'Both'], why = type === 0 ? EVEN_WHY : type === 1 ? ODD_WHY : 'Some terms change their sign and some don’t, so it’s neither.'
        return { q: `Is ${fn('f', cs)} even, odd, both or neither?`, v: { type, cs: cs.map(String) } as unknown as Vals, right: { text: names[type], why }, wrong: texts([0, 1, 2, 3].filter((i) => i !== type).map((i) => [names[i], i === 3 ? 'Only a function that’s 0 everywhere is both.' : why])) }
      },
      steps(v, p) { const cs = (p.params.cs as string[]).map(Number); return ['Put −x in place of x.', ...minusSteps(cs), `${v.type === 0 ? 'Nothing changed' : v.type === 1 ? 'Every term changed its sign' : 'Only part of it changed'}, so the answer is ${choice(p)}`] },
    },
    {
      kind: 'other side', at: [3, 4, 0], apart: true,
      make(r) {
        const odd = r.bool(), x = signed(r, 1, 9), y = signed(r, 1, 12)
        return r.bool() ? { q: `f is an ${odd ? 'odd' : 'even'} function, and ${m(`f(${N(x)}) = ${N(y)}`)}. What is ${m(`f(${N(-x)})`)}?`, v: { odd: Number(odd), x, y, point: 0 }, num: odd ? -y : y }
          : { q: `The point ${m(pt(x, y))} is on the graph of an ${odd ? 'odd' : 'even'} function. What other point must be on it?`, v: { odd: Number(odd), x, y, point: 1 }, ...pair(pt(-x, odd ? -y : y)) }
      },
      steps: (v) => [v.odd ? 'For an odd function, the opposite x gives the opposite value.' : 'For an even function, the opposite x gives the same value.', `The opposite of ${N(v.x)} is ${N(-v.x)}.`, v.point ? `So the other point is ${m(pt(-v.x, v.odd ? -v.y : v.y))}` : `So the value there is ${N(v.odd ? -v.y : v.y)}`],
      slips: (v) => (v.point ? [[pt(-v.x, v.odd ? v.y : -v.y), v.odd ? 'That’s what an even function does. For an odd one the height changes its sign too.' : 'That’s what an odd function does. For an even one the height stays the same.'], [pt(v.x, -v.y), 'A function has only one value for each x, so this can’t be on the same graph.'], [pt(v.y, v.x), 'Swapping the two numbers belongs to inverse functions.']]
        : [[v.odd ? v.y : -v.y, v.odd ? 'That’s what an even function does. An odd one gives the opposite value.' : 'That’s what an odd function does. An even one gives the same value.'], [-v.x, 'That’s what goes in. The question asks what comes out.']]),
    },
    {
      kind: 'two of them', at: [0, 4, 4], apart: true,
      make(r, tier) {
        const x = r.int(1, 9), u = signed(r, 1, 9), w = signed(r, 1, 9), a = tier === 2 ? 1 : r.int(2, 4), swap = r.bool(), [E, O] = swap ? ['g', 'f'] : ['f', 'g']
        const first = swap ? w : u, second = swap ? u : w, total = a * (swap ? -w : u) + (swap ? u : -w)
        return { q: `f is ${swap ? 'odd' : 'even'} and g is ${swap ? 'even' : 'odd'}. If ${m(`f(${x}) = ${N(first)}`)} and ${m(`g(${x}) = ${N(second)}`)}, what is ${m(`${a === 1 ? '' : a}f(−${x}) + g(−${x})`)}?`, v: { x, first, second, a, swap: Number(swap), even: E === 'f' ? 1 : 0, odd: O === 'g' ? 1 : 0 }, num: total }
      },
      steps(v) { const F = v.swap ? -v.first : v.first, G = v.swap ? v.second : -v.second; return [`The even one gives the same value at −${v.x}, and the odd one gives the opposite.`, `So f gives ${N(F)}, and g gives ${N(G)}.`, `Put them together: ${m(`${v.a === 1 ? N(F) : `${v.a}(${N(F)})`} + ${neg(G)} = ${N(v.a * F + G)}`)}`] },
      slips(v) { const F = v.swap ? -v.first : v.first, G = v.swap ? v.second : -v.second; return [[v.a * v.first + v.second, 'The odd one changes its sign at the opposite x.'], [-(v.a * v.first + v.second), 'Only the odd one changes its sign. The even one stays the same.'], [-(v.a * F + G), 'It’s the other way round: the odd one changes its sign, and the even one doesn’t.']] },
    },
    {
      kind: 'make it so', at: [0, 0, 4],
      make(r) {
        const odd = r.bool(), c = signed(r, 1, 9), j = r.pick([1, 1, 2, 3]), k = c, n = -c, a = signed(r, 1, 6), b = signed(r, 1, 9), hole = `(${j === 1 ? '' : j}k${and(k * j)})`
        const rule = odd ? `${a === 1 ? '' : a === -1 ? '−' : N(a)}x^3 + ${hole}x^2${b < 0 ? ' − ' : ' + '}${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : `${a === 1 ? '' : a === -1 ? '−' : N(a)}x^2 + ${hole}x${and(b)}`
        return { q: `What value of k makes ${m(`f(x) = ${rule}`)} an ${odd ? 'odd' : 'even'} function?`, v: { odd: Number(odd), j, k: k * j, n }, num: n }
      },
      steps: (v) => [`An ${v.odd ? 'odd' : 'even'} function has only ${v.odd ? 'odd' : 'even'} powers of x${v.odd ? '' : ', and plain numbers'}.`, `So the term with ${m(v.odd ? 'x^2' : 'x')} has to go, and what multiplies it has to be 0.`, `${m(`${v.j === 1 ? '' : v.j}k${and(v.k)}`)} is 0 when k is ${N(v.n)}`],
      slips: (v) => [[-v.n, 'Check the sign: put it in, and see whether what’s in the parentheses comes to 0.'], [0, 'That leaves the number after k, so the term is still there.'], [v.k, 'Put that in for k. The term has to disappear.']],
    },
    {
      kind: 'graph', at: [0, 0, 4],
      make(r) {
        const [odd, right, wrong] = until(() => {
          const odd = r.bool(), xs = r.shuffle([1, 2, 3]).slice(0, 2).sort((a, b) => a - b), ys = [signed(r, 1, 4), signed(r, 1, 4), signed(r, 1, 4)], far = 4, mid = odd ? 0 : signed(r, 0, 3)
          if (ys[0] === ys[1] || ys[1] === ys[2] || ys[0] === mid || (odd && ys[0] * ys[1] > 0 && ys[1] * ys[2] > 0)) return null
          const half: At[] = [[xs[0], ys[0]], [xs[1], ys[1]], [far, ys[2]]], as = (s: number, c = mid): At[] => [...half.map(([x, y]): At => [-x, s * y]).reverse(), [0, c], ...half]
          const g = (at: At[]) => plane({ runs: [smooth(at)] }), s = odd ? -1 : 1, right = g(as(s))
          const wrong = three(right, [
            { graph: g(as(-s, odd ? mid : 0)), why: odd ? 'This one is a mirror image across the y-axis, so it’s even.' : 'This one looks the same after a half turn, so it’s odd.' },
            { graph: g([...half.map(([x, y], i): At => [-x, s * y + (i === 1 ? (s * y > 0 ? -1 : 1) * 2 : 0)]).reverse(), [0, mid], ...half]), why: 'The two sides don’t match. Compare the heights at each x and its opposite.' },
            { graph: g(as(s).map(([x, y]): At => [x, y + (y < 4 && as(s).every(([, t]) => t < 4) ? 1 : -1)])), why: odd ? 'An odd graph has to go through the origin, and this one doesn’t.' : 'This one is even too.' },
            { graph: g(as(s).map(([x, y], i, all): At => (i < 3 ? [x, all[i][1] === 0 ? 1 : -all[i][1]] : [x, y]))), why: 'The two sides don’t match in the way the question asks.' },
          ].filter((x) => x.why !== 'This one is even too.' && x.graph.runs![0].at.every(([, y]) => Math.abs(y) < 5)))
          return wrong ? [odd, right, wrong] : null
        })
        return { q: `Which of these is the graph of an ${odd ? 'odd' : 'even'} function?`, v: { odd: Number(odd) }, right: { graph: right, why: odd ? 'Turn it halfway round the origin and it looks the same.' : 'Fold it along the y-axis and the two sides meet.' }, wrong }
      },
      steps: (v, p) => [v.odd ? 'For an odd function, the opposite x has the opposite height.' : 'For an even function, the opposite x has the same height.', v.odd ? 'So the graph looks the same after a half turn around the origin.' : 'So the left side is a mirror image of the right.', `Check a few heights on each side. They fit in ${choice(p)}`],
    },
  ])

// ---------- 12.09 Parent functions ----------

interface Parent { rule: string; name: string; plot?: Plot; curve?: { a: number; h: number; k: number }; runs?: At[]; sign: string }
const FAMILY: readonly Parent[] = [
  { rule: 'x', name: 'a line', runs: [[-5, -5], [5, 5]], sign: 'It’s a straight line through the origin.' },
  { rule: 'x^2', name: 'a parabola', curve: { a: 1, h: 0, k: 0 }, sign: 'It’s a U with its lowest point at the origin.' },
  { rule: 'x^3', name: 'a cubic', plot: { f: 'poly', top: [1, 0, 0, 0] }, sign: 'It climbs from the bottom left to the top right, and flattens at the origin.' },
  { rule: '|x|', name: 'an absolute value', runs: [[-4, 4], [0, 0], [4, 4]], sign: 'It’s a V made of two straight lines, with its corner at the origin.' },
  { rule: '√x', name: 'a square root', plot: { f: 'root', n: 2, a: 1, h: 0, k: 0 }, sign: 'It starts at the origin and goes only to the right, climbing slower and slower.' },
  { rule: '1/x', name: 'one over x', plot: { f: 'ratio', top: [1], bottom: [1, 0] }, sign: 'It’s in two pieces, with nothing at 0.' },
  { rule: '2^x', name: 'an exponential', plot: { f: 'exp', a: 1, b: 2, h: 0, k: 0 }, sign: 'It’s close to 0 on the left, goes through (0, 1), and climbs faster and faster.' },
]
const graphOf = (f: Parent): Grid => (f.plot ? plotted(f.plot) : f.curve ? plane({ curve: f.curve }) : plane({ runs: [{ at: f.runs!, ends: ['on', 'on'] }] }))
/** The parent moved h across and k up, and maybe flipped or stretched. Lines and Vs have no use here. */
const familyAt = (i: number, a: number, h: number, k: number): Grid => { const f = FAMILY[i]; return f.curve ? plane({ curve: { a, h, k } }) : plotted(f.plot!.f === 'root' ? { f: 'root', n: 2, a, h, k } : f.plot!.f === 'exp' ? { f: 'exp', a, b: 2, h, k } : f.plot!.f === 'poly' ? { f: 'poly', top: cube(a, h, k) } : { f: 'ratio', top: [k, a - k * h], bottom: [1, -h] }) }
/** a(x − h)³ + k, multiplied out. */
const cube = (a: number, h: number, k: number): number[] => [a, -3 * a * h, 3 * a * h * h, -a * h ** 3 + k].map((c) => c + 0)
/** The rule that goes with it. */
const familyRule = (i: number, a: number, h: number, k: number): string => {
  const x = shift(h), s = a === 1 ? '' : a === -1 ? '−' : N(a)
  return `${i === 1 ? `${s}${h ? `(${x})` : 'x'}^2` : i === 2 ? `${s}${h ? `(${x})` : 'x'}^3` : i === 4 ? `${s}√${h ? `(${x})` : 'x'}` : i === 5 ? `${a}/${h ? `(${x})` : 'x'}` : `${s}2^${h ? `(${x})` : 'x'}`}${and(k)}`
}
/** What a graph's own place is: a turn, a start, the middle of a bend. */
const LANDMARK = ['', 'The parent’s lowest point is at the origin', 'The parent flattens out at the origin', '', 'The parent starts at the origin', 'The parent’s two pieces go around the origin', 'The parent goes through (0, 1), one above the line it flattens to']
/** What's true of a graph, whose it is, and what shows it where its shape alone doesn't. */
const CLUES: readonly (readonly [string, number, string?])[] = [
  ['Its domain is all real numbers, and its range is y ≥ 0. It has a sharp corner', 3], ['Its domain is all real numbers, and its range is y ≥ 0. It has no corner', 1], ['Its domain and its range are both all numbers but 0', 5], ['Its domain is x ≥ 0', 4],
  ['Its domain is all real numbers, and its range is y > 0', 6], ['It has the same steepness everywhere, and goes through the origin', 0], ['Its domain and range are all real numbers, and it isn’t a straight line', 2],
  ['It never has the value 0, but it’s negative for some x', 5, '`1/x` fits: 1 over a number is never 0, and `1/(−2)` is negative.'], ['It multiplies by 2 each time x goes up by 1', 6, '`2^x` fits: at 1, 2 and 3 it’s 2, 4 and 8.'], ['When x is 3 times as big, y is 9 times as big', 1, '`x^2` fits: from x = 1 to x = 3, it goes from 1 to 9.'], ['When x is twice as big, y is 8 times as big', 2, '`x^3` fits: from x = 1 to x = 2, it goes from 1 to 8.'], ['When x is 4 times as big, y is twice as big', 4, '`√x` fits: from x = 1 to x = 4, it goes from 1 to 2.'], ['When x is twice as big, y is half as big', 5, '`1/x` fits: from x = 1 to x = 2, it goes from 1 to `1/2`.'], ['It gives every number’s distance from 0', 3, '`|x|` fits: 3 and −3 are both 3 away from 0, and it gives 3 for both.'],
]

const S1209 = skill('ma.s12.09', 'Knowing a few basic graphs by sight, so that others are only those graphs moved.',
  'Many graphs come from seven: `x`, `x^2`, `x^3`, `|x|`, `√x`, `1/x` and `2^x`. `x` is straight. The next five have a lowest point, a flat spot, a corner, a start and a gap. `2^x` goes through (0, 1). To name a graph that’s been moved, see where that place went. A minus sign in front flips it over.', [
    {
      kind: 'name', at: [6, 0, 0],
      make(r) { const i = r.int(0, 6), rest = r.shuffle(range(0, 6).filter((j) => j !== i)).slice(0, 3); return { q: 'This is the graph of a basic function. What is y?', v: { i, o: rest.join('') } as unknown as Vals, fig: graphOf(FAMILY[i]), right: { text: m(FAMILY[i].rule), why: FAMILY[i].sign }, wrong: texts(rest.map((j) => [m(FAMILY[j].rule), `That one is different. ${FAMILY[j].sign}`])) } },
      same: (v, p) => ['name', v.i, str(p, 'o')],
      steps: (v, p) => [`Look for one thing that sets it apart. ${FAMILY[v.i].sign}`, `Only one of these does that: ${choice(p)}`],
    },
    {
      kind: 'clue', at: [4, 0, 4],
      make(r) { const c = r.int(0, CLUES.length - 1), i = CLUES[c][1], rest = r.shuffle(range(0, 6).filter((j) => j !== i && !(c < 2 && (j === 1 || j === 3) && r.bool()))).slice(0, 3); return { q: `${CLUES[c][0]}. Which rule gives y?`, v: { c, i, told: 1, o: rest.join('') } as unknown as Vals, right: { text: m(FAMILY[i].rule), why: CLUES[c][2] ?? FAMILY[i].sign }, wrong: texts(rest.map((j) => [m(FAMILY[j].rule), `That one doesn’t fit. ${FAMILY[j].sign}`])) } },
      same: (v, p) => ['clue', v.c, str(p, 'o')], told: true,
      steps: (v, p) => ['Try each rule against the clue, with a few numbers for x.', CLUES[v.c][2] ?? `The one that fits: ${FAMILY[v.i].sign}`, `That’s ${choice(p)}`],
    },
    {
      kind: 'moved', at: [0, 10, 0],
      make(r) {
        const [i, h, k] = until(() => { const i = r.pick([1, 2, 4, 6]), h = i === 6 ? 0 : r.int(-3, 3), k = r.int(-4, 3); return h !== k && (i !== 4 || h <= 1) && (i !== 2 || Math.abs(k) < 4) ? [i, h, k] : null })
        return { q: `This is the graph of ${m(`y = ${FAMILY[i].rule}`)}, moved but not stretched. What expression in x gives y?`, v: { i, h, k }, fig: familyAt(i, 1, h, k), text: familyRule(i, 1, h, k), form: 'any', letters: 'x' }
      },
      steps: (v) => [`${LANDMARK[v.i]}.`, v.i === 6 ? `Here the graph crosses the y-axis at ${N(1 + v.k)}, so it has gone ${lift(v.k)}.` : `Here that place is ${m(pt(v.h, v.k))}, so the graph has gone ${[v.h ? side(v.h) : '', v.k ? lift(v.k) : ''].filter((x) => x).join(' and ')}.`, ...(v.h ? [`Sideways goes inside, with x: ${m(shift(v.h))} is 0 when x is ${N(v.h)}.`] : []), `The rule is ${m(familyRule(v.i, 1, v.h, v.k))}`],
      slips: (v) => [[familyRule(v.i, 1, -v.h, v.k), `Check the sign inside. It should be 0 where that place is, at ${m(`x = ${N(v.h)}`)}.`], [familyRule(v.i, 1, v.k, v.h), 'Those are swapped: sideways goes inside with x, and up or down goes outside.'], [familyRule(v.i, 1, v.h, -v.k), 'Check whether the graph went up or down.'], [familyRule(v.i, 1, v.h, 0), 'The graph has moved up or down as well.'], ...(v.i === 6 ? [[familyRule(6, 1, 0, 1 + v.k), 'The parent already crosses the y-axis at 1, not at 0. Count the move from there.'] as Wrong] : [])],
    },
    {
      kind: 'pick', at: [0, 0, 6],
      make(r) {
        const [i, a, h, k, right, wrong] = until(() => {
          const i = r.pick([1, 2, 4, 6]), a = r.pick([1, -1]), h = i === 6 ? 0 : r.int(-2, 2), k = r.int(-2, 2), right = familyAt(i, a, h, k), others = r.shuffle([1, 2, 4, 6].filter((j) => j !== i))
          const wrong = (h || k) && three(right, r.shuffle([
            { graph: familyAt(i, -a, h, k), why: `This one is flipped. The rule has ${a < 0 ? 'a' : 'no'} minus sign in front.` }, { graph: h ? familyAt(i, a, -h, k) : null, why: `Sideways, this went the wrong way. What’s inside is 0 at ${m(`x = ${N(h)}`)}.` },
            { graph: k ? familyAt(i, a, h, -k) : null, why: `The number at the end moves it ${k > 0 ? 'up' : 'down'}.` }, { graph: familyAt(others[0], a, others[0] === 6 ? 0 : h, k), why: `This one comes from ${m(`y = ${FAMILY[others[0]].rule}`)}.` },
          ]))
          return wrong ? [i, a, h, k, right, wrong] : null
        })
        return { q: `Which is the graph of ${m(`y = ${familyRule(i, a, h, k)}`)}?`, v: { i, a, h, k }, right: { graph: right, why: `It’s ${m(`y = ${FAMILY[i].rule}`)}${a < 0 ? ', flipped over' : ''}${h ? `, ${side(h)}` : ''}${k ? `, ${lift(k)}` : ''}.` }, wrong }
      },
      steps: (v, p) => [`The parent is ${m(FAMILY[v.i].rule)}. ${FAMILY[v.i].sign}`, ...(v.a < 0 ? ['The minus sign in front turns it upside down.'] : []), ...(v.h ? [`Inside is ${m(shift(v.h))}, so it goes ${side(v.h)}.`] : []), ...(v.k ? [`The number at the end takes it ${lift(v.k)}.`] : []), `That’s ${choice(p)}`],
    },
  ])

export const GRAPH_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s12.01': S1201, 'ma.s12.02': S1202, 'ma.s12.03': S1203, 'ma.s12.04': S1204, 'ma.s12.09': S1209 }
