// Strand 8, first part: functions and their graphs. What makes a relation a
// function, f(x), domain and range, graphs in pieces, absolute value, and
// sequences as functions.

import type { At, Diagram, End, Grid, Run, Table } from '../../../diagram/types.ts'
import {
  algebra, ALL_REALS, drawn, end, eq, frac, m, mistake, n, N, neg, num, pick, poly, say, signOf, slip, spot, str, sum, term, until, words, yesNo,
  type Maker, type Mistake, type Problem, type Slip,
} from './parts.ts'
import { runPath } from '../../../diagram/plane.ts'
import { count, lots, PLANE, pt, rise, signed, three, type R } from './kit.ts'

const SIGN = 'The size is right, but the sign isn’t.'
const plane = (more: Partial<Grid>): Grid => ({ ...PLANE, x: [...PLANE.x], y: [...PLANE.y], ...more })
const pack = (x: unknown): string => JSON.stringify(x)
const unpack = <T>(p: Problem, k: string): T => JSON.parse(str(p, k)) as T
const listed = (xs: readonly number[]): string => [...new Set(xs)].sort((a, b) => a - b).map(N).join(', ')
const tableOf = (xs: readonly number[], ys: readonly (number | null)[]): Table => ({ kind: 'table', rows: [{ name: 'x', cells: xs.map(N) }, { name: 'y', cells: ys.map((y) => (y === null ? '?' : N(y))) }] })

// ---------- 8.01 Relations and functions ----------

/** Graphs that fail: some x has two places on them. */
const NOT_FUNCTIONS = (r: R): { graph: Diagram; why: string }[] => {
  const h = r.int(-3, 0), k = r.int(-1, 1), up = r.int(2, 3), out = r.int(2, 4), v = r.int(-3, 3), flip = r.bool() ? 1 : -1, [a, b] = r.shuffle([-3, -2, 1, 2, 3]).slice(0, 2)
  const steps = r.int(-1, 1)
  return [
    { graph: plane({ runs: [{ at: [[h + out, k + up], [h, k], [h + out, k - up]], ends: ['on', 'on'] }] }), why: `At every x to the right of ${N(h)}, the graph is in two places, one above the other.` },
    { graph: plane({ lines: [{ a: [v, -1], b: [v, 2] }] }), why: `Every point of this line has the same input, ${N(v)}, with a different output each time.` },
    { graph: plane({ runs: [{ at: [[-4, -3 * flip], [2, 0], [-1, 3 * flip]], ends: ['dot', 'dot'] }] }), why: 'At x = 0 the graph is in two places, one above the other.' },
    { graph: plane({ points: [{ x: a, y: 3 }, { x: a, y: -2 }, { x: b, y: 1 }, { x: -b === a ? 4 : -b, y: 2 }], frame: true }), why: `Two of the points have the same input, ${N(a)}, and different outputs.` },
    { graph: plane({ runs: [{ at: [[-4, steps + 2], [1, steps + 2]], ends: ['dot', 'dot'] }, { at: [[-1, steps - 2], [4, steps - 2]], ends: ['dot', 'dot'] }] }), why: `Between ${N(-1)} and 1, both pieces are there, so those inputs have two outputs.` },
  ]
}
const FUNCTIONS = (r: R): { graph: Diagram; why: string }[] => {
  const h = r.int(-2, 2), k = r.int(-2, 0), s = r.int(-1, 1), flip = r.bool() ? 1 : -1, why = 'No place on this graph is straight above another, so each input has one output.'
  return [
    { graph: plane({ runs: [{ at: [[h - 2, k * flip + 2 * flip], [h, k * flip], [h + 2, k * flip + 2 * flip]], ends: ['on', 'on'] }] }), why },
    { graph: plane({ curve: { a: flip, h, k: k * flip } }), why },
    { graph: plane({ points: [{ x: -4, y: s }, { x: -1, y: s + 2 }, { x: 1, y: s + 2 }, { x: 3, y: s - 2 }], frame: true }), why },
    { graph: plane({ runs: [{ at: [[-4, s - 2], [0, s - 2]], ends: ['dot', 'open'] }, { at: [[0, s + 2], [4, s + 2]], ends: ['dot', 'dot'] }] }), why: 'At 0 only the filled circle counts, so each input has one output.' },
    { graph: plane({ lines: [{ a: [0, s], b: [2, s + flip] }] }), why },
  ]
}
const S801: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'pick' ? 'graphs' : k === 'k' ? k : k === 'yes' ? k : 'list' },
  gen(r, tier) {
    const id = 'ma.s8.01'
    if (tier === 3 && r.bool(0.6)) {
      const yes = r.bool(0.6), [from, others] = yes ? [FUNCTIONS(r), NOT_FUNCTIONS(r)] : [NOT_FUNCTIONS(r), FUNCTIONS(r)], right = r.pick(from), wrong = three(right.graph, r.shuffle(others))!
      return pick(r, id, tier, { kind: 'pick', yes }, yes ? 'Which graph shows y as a function of x?' : 'Which graph does not show y as a function of x?', right, wrong)
    }
    if (tier === 3 || (tier === 2 && r.bool(0.35))) {
      // Only one x would clash: every other pair has the same output as k's.
      const [xs, y, z] = until(() => { const xs = r.shuffle([-6, -4, -3, -1, 0, 2, 5, 7, 8]).slice(0, tier === 2 ? 2 : 3), y = signed(r, 1, 9), z = signed(r, 1, 9); return y !== z ? [xs, y, z] : null })
      const pairs = r.shuffle([...xs.map((x, i): [string, number] => [N(x), i ? y : z]), ['k', y] as [string, number]])
      return num(id, tier, { kind: 'k', y, z, x: xs[0] }, `These points do not make a function: ${pairs.map(([x, v]) => m(`(${x}, ${N(v)})`)).join(', ')}. What number is k?`, xs[0])
    }
    if (tier === 2) {
      const what = r.pick(['domain', 'range']), pts = until((): At[] | null => { const xs = r.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 4), ys = xs.map(() => r.int(-4, 4)); return new Set(ys).size === 3 ? xs.sort((a, b) => a - b).map((x, i): At => [x, ys[i]]) : null })
      const graph = r.bool(), of = graph ? drawnPoints(pts) : null
      const p = algebra(id, tier, { kind: what, pts: pack(pts) }, `What is the ${what} of ${graph ? 'the four points on this graph' : `these points: ${pts.map((q) => m(pt(...q))).join(', ')}`}? List the numbers.`, listed(pts.map((q) => q[what === 'domain' ? 0 : 1])), 'set')
      return of ? drawn(p, of) : p
    }
    const yes = r.bool(), table = r.bool()
    const pts = until((): At[] | null => {
      const xs = Array.from({ length: 4 }, () => r.int(-3, 8)), ys = xs.map(() => r.int(-4, 9)), clash = xs.some((x, i) => xs.some((v, j) => j > i && v === x && ys[i] !== ys[j]))
      const same = xs.some((x, i) => xs.some((v, j) => j > i && v === x && ys[i] === ys[j]))
      // A "no" repeats one input; a "yes" repeats an output, which is allowed.
      return !same && (yes ? !clash && new Set(ys).size === 3 : clash && new Set(xs).size === 3 && new Set(ys).size === 4) ? xs.map((x, i): At => [x, ys[i]]) : null
    })
    const params = { kind: 'yes', pts: pack(pts) }
    return table ? drawn(yesNo(id, tier, params, 'Is y a function of x in this table?', yes), tableOf(pts.map((q) => q[0]), pts.map((q) => q[1]))) : yesNo(id, tier, params, `Is this a function? ${pts.map((q) => m(pt(...q))).join(', ')}`, yes)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'pick') {
      const fails = p.params.yes && p.answer.kind === 'choice' ? p.answer.options.filter((o) => o.text !== choice(p)) : []
      return [say('Look for two places on a graph with one straight above the other. They share an input and have different outputs, so that graph isn’t a function.'), ...fails.map((o) => say(`${o.text}: ${lower(o.why)}`)), end(p.params.yes ? `Only ${choice(p)} has no such pair.` : `Only ${choice(p)} has such a pair.`, p)]
    }
    if (kind === 'k') { const [x, y, z] = ['x', 'y', 'z'].map((k) => N(n(p, k))); return [say('It isn’t a function when one input has two different outputs.'), say(`k already goes with ${y}. So k has to be an input that goes with something else too.`), end(`The one that doesn’t go with ${y} is ${x}. It goes with ${z}, so k is ${x}.`, p)] }
    const pts = unpack<At[]>(p, 'pts'), xs = pts.map((q) => q[0])
    if (kind === 'yes') {
      const twice = xs.find((x, i) => xs.indexOf(x) !== i)
      if (twice !== undefined) { const [a, b] = pts.filter((q) => q[0] === twice).map((q) => N(q[1])); return [say(`The inputs are ${words(xs.map(N))}.`), say(`The input ${N(twice)} is there twice, with two outputs: ${a} and ${b}.`), end('One input with two outputs isn’t allowed, so it isn’t a function: no.', p)] }
      return [say(`The inputs are ${words(xs.map(N))}.`), say('They’re all different, so each has one output. Two of them share an output, and that’s allowed.'), end('So it’s a function: yes.', p)]
    }
    const at = kind === 'domain' ? 0 : 1, all = pts.map((q) => q[at])
    return [say(kind === 'domain' ? 'The domain is every input: the first number of each point, or how far across it is.' : 'The range is every output: the second number of each point, or how high it is.'), end(`Written once each: ${m(listed(all))}`, p)]
  },
  slips: (p) => (str(p, 'kind') === 'k' ? [slip(n(p, 'y'), 'That’s k’s output. k is an input, the first number of its pair.'), slip(n(p, 'z'), 'That’s an output. k is an input, the first number of its pair.')] : []),
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const pts = unpack<At[]>(p, 'pts'), kind = str(p, 'kind')
    return [mistake(listed(pts.map((q) => q[kind === 'domain' ? 1 : 0])), kind === 'domain' ? 'Those are the outputs, which make the range. The domain is the inputs, the first numbers.' : 'Those are the inputs, which make the domain. The range is the outputs, the second numbers.')]
  },
}
const drawnPoints = (pts: readonly At[]): Diagram => plane({ points: pts.map(([x, y]) => ({ x, y })), frame: true })
const choice = (p: Problem): string => (p.answer.kind === 'choice' ? p.answer.text : '')

// ---------- 8.02 Function notation ----------

const S802: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'put' ? (unpack<number[]>(p, 'cs').length === 3 ? 'square' : k) : k === 'change' ? 'two' : k },
  gen(r, tier) {
    const id = 'ma.s8.02'
    if (tier === 1) { const [f, a, b, c] = [r.pick(['f', 'g', 'h']), r.int(2, 9), signed(r, 1, 12), r.int(2, 9)]; return num(id, tier, { kind: 'put', f, cs: pack([a, b]), c }, `If ${m(`${f}(x) = ${poly([a, b])}`)}, what is ${m(`${f}(${c})`)}?`, a * c + b) }
    if (tier === 2) {
      const kind = r.pick(['square', 'less', 'solve'])
      if (kind === 'solve') { const [a, b, x] = until(() => { const a = signed(r, 2, 8, 0.3), b = signed(r, 1, 12), x = signed(r, 2, 9, 0.4); return a * x + b !== 0 && a * x + b !== x ? [a, b, x] : null }); return num(id, tier, { kind, f: 'f', cs: pack([a, b]), c: x }, `If ${m(`f(x) = ${poly([a, b])}`)}, for what x is ${m(`f(x) = ${N(a * x + b)}`)}?`, x) }
      const c = -r.int(2, 7), cs = kind === 'square' ? [1, signed(r, 1, 6), signed(r, 1, 9)] : [-r.int(2, 6), r.int(3, 15)]
      return num(id, tier, { kind: 'put', f: 'f', cs: pack(cs), c }, `If ${m(`f(x) = ${kind === 'square' ? poly(cs) : `${cs[1]} − ${-cs[0]}x`}`)}, what is ${m(`f(${N(c)})`)}?`, cs.reduce((v, k) => v * c + k, 0))
    }
    const kind = r.pick(['shift', 'shift', 'two', 'change'])
    if (kind === 'shift') { const a = r.int(2, 7), b = signed(r, 1, 9), h = signed(r, 1, 6); return algebra(id, tier, { kind, a, b, h }, `Simplify ${m(`g(x ${h < 0 ? '−' : '+'} ${Math.abs(h)})`)}, where ${m(`g(x) = ${poly([a, b])}`)}.`, poly([a, a * h + b]), 'simplest') }
    const [a, b, k, c, e] = [r.int(2, 6), signed(r, 1, 9), signed(r, 1, 9), r.int(2, 6), -r.int(2, 6)]
    if (kind === 'two') return num(id, tier, { kind, a, b, k, c, e }, `If ${m(`f(x) = ${poly([a, b])}`)} and ${m(`g(x) = ${poly([1, 0, k])}`)}, what is ${m(`f(${c}) + g(${N(e)})`)}?`, a * c + b + e * e + k)
    const [u, v] = [r.int(4, 7), r.int(1, 3)]
    return num(id, tier, { kind, k, u, v, a }, `If ${m(`f(x) = ${poly([1, a, k])}`)}, what is ${m(`f(${u}) − f(${v})`)}?`, u * u + a * u - v * v - a * v)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'put' || kind === 'solve') {
      const f = str(p, 'f'), cs = unpack<number[]>(p, 'cs'), c = n(p, 'c'), v = cs.reduce((s, k) => s * c + k, 0)
      if (kind === 'solve') return [say(`${m(`f(x) = ${N(v)}`)} says the output is ${N(v)}. Put the rule in its place: ${m(`${poly(cs)} = ${N(v)}`)}`), say(`${cs[1] < 0 ? `Add ${-cs[1]} to` : `Take ${cs[1]} from`} both sides: ${m(`${term(cs[0], 'x')} = ${N(cs[0] * c)}`)}`), end(`Divide both sides by ${N(cs[0])}: ${m(`x = ${N(c)}`)}`, p)]
      const back = cs[0] < 0 && cs.length === 2, last = cs.at(-1)!, mid = cs.length === 3 ? sum([[c * c, ''], [cs[1] * c, ''], [last, '']]) : back ? sum([[last, ''], [cs[0] * c, '']]) : sum([[cs[0] * c, ''], [last, '']])
      const put = cs.length === 3 ? `${neg(c)}^2 ${signOf(cs[1])} ${lots(Math.abs(cs[1]), c, true)} ${signOf(last)} ${Math.abs(last)}` : back ? `${last} − ${lots(-cs[0], c, true)}` : `${lots(cs[0], c, true)} ${signOf(last)} ${Math.abs(last)}`
      const by = cs.at(-2)!, twice = by < 0 && c < 0 ? ' A negative times a negative is positive.' : ''
      return [
        say(`${m(`${f}(${N(c)})`)} means the output when the input is ${N(c)}. Put ${N(c)}, in parentheses, wherever there’s an ${m('x')}: ${m(put)}`),
        ...(cs.length === 3 ? [say(`Powers first: ${eq(`${neg(c)}^2`, N(c * c))}. A negative times a negative is positive.`)] : []),
        ...(by === 1 ? [] : [say(`${cs.length === 3 ? 'Then multiply' : 'Multiply first'}: ${eq(lots(by, c, true), N(by * c))}.${twice}`)]),
        end(`Put it together: ${eq(mid, N(v))}`, p),
      ]
    }
    if (kind === 'shift') { const [a, b, h] = ['a', 'b', 'h'].map((k) => n(p, k)), of = `x ${h < 0 ? '−' : '+'} ${Math.abs(h)}`; return [say(`The input is all of ${m(of)}, so it goes where ${m('x')} was, in parentheses: ${m(`${a}(${of}) ${b < 0 ? '−' : '+'} ${Math.abs(b)}`)}`), say(`Multiply it out: ${m(sum([[a, 'x'], [a * h, ''], [b, '']]))}`), end(`Put the plain numbers together: ${m(poly([a, a * h + b]))}`, p)] }
    if (kind === 'two') { const [a, b, k, c, e] = ['a', 'b', 'k', 'c', 'e'].map((x) => n(p, x)), u = a * c + b, v = e * e + k; return [say(`Each function has its own rule: ${eq(`f(${c})`, `${a}(${c}) ${signOf(b)} ${Math.abs(b)}`, N(u))}`), say(`${eq(`g(${N(e)})`, `${neg(e)}^2 ${signOf(k)} ${Math.abs(k)}`, sum([[e * e, ''], [k, '']]), N(v))}. A negative times a negative is positive.`), end(`Add them: ${eq(`${N(u)} + ${neg(v)}`, N(u + v))}`, p)] }
    const [k, u, v, a] = ['k', 'u', 'v', 'a'].map((x) => n(p, x)), fu = u * u + a * u + k, fv = v * v + a * v + k, put = (x: number) => `${x}^2 + ${a}(${x}) ${signOf(k)} ${Math.abs(k)}`
    return [say(`Work out each output first: ${eq(`f(${u})`, put(u), sum([[u * u, ''], [a * u, ''], [k, '']]), N(fu))}`), say(eq(`f(${v})`, put(v), sum([[v * v, ''], [a * v, ''], [k, '']]), N(fv))), end(`Then subtract: ${eq(`${N(fu)} − ${neg(fv)}`, N(fu - fv))}`, p)]
  },
  slips(p): Slip[] {
    const kind = str(p, 'kind')
    if (kind === 'put') { const cs = unpack<number[]>(p, 'cs'), c = n(p, 'c'); return cs.length === 3 ? [slip(-c * c + cs[1] * c + cs[2], 'A negative number squared is positive.'), slip(c * c - cs[1] * c + cs[2], 'Check the sign of the middle term: a negative input goes in with its sign.')] : [slip(-cs[0] * c + cs[1], 'Check the sign where the input goes in: a minus times a minus is a plus.'), slip(cs[0] * (c + cs[1]), 'Multiply by the input first, then add or subtract the other number.'), slip(cs[0] + c + cs[1], `Beside ${m('x')}, the number multiplies it.`)] }
    if (kind === 'solve') { const [a, b] = unpack<number[]>(p, 'cs'), v = a * n(p, 'c') + b; return [slip(a * v + b, `That puts ${N(v)} in as the input. It’s the output here: the question asks which input gives it.`), slip(-n(p, 'c'), SIGN)] }
    if (kind === 'two') { const [a, b, k, c, e] = ['a', 'b', 'k', 'c', 'e'].map((x) => n(p, x)); return [slip(a * c + b - e * e + k, 'A negative number squared is positive.'), slip(a * e + b + c * c + k, 'The inputs are the wrong way round. Each one goes in the function it’s written with.'), slip(a * c + b, 'That’s f alone. g’s output is still to add.')] }
    if (kind === 'change') { const [k, u, v, a] = ['k', 'u', 'v', 'a'].map((x) => n(p, x)), w = u - v; return [slip(w * w + a * w + k, `That puts ${N(w)} in once. The two outputs have to be worked out apart, then subtracted.`), slip(v * v + a * v - u * u - a * u, 'That subtracts them the other way around.')] }
    return []
  },
  mistakes(p): Mistake[] {
    if (str(p, 'kind') !== 'shift') return []
    const [a, b, h] = ['a', 'b', 'h'].map((k) => n(p, k))
    return [mistake(poly([a, b + h]), `That adds ${N(h)} to the output. It’s added to the input, so the ${a} multiplies it too.`), mistake(poly([a, a * h]), 'The plain number at the end of the rule is missing.'), mistake(poly([a, b]), 'That’s the rule as it was. The new input goes in where x is.')]
  },
}

// ---------- 8.03 Domain and range from a graph ----------

interface Span { lo: number | null; hi: number | null; loIn: boolean; hiIn: boolean }
const spanText = ({ lo, hi, loIn, hiIn }: Span, v: string): string => {
  const up = (inn: boolean) => (inn ? '≤' : '<'), down = (inn: boolean) => (inn ? '≥' : '>')
  return lo === null && hi === null ? ALL_REALS : lo === null ? `${v} ${up(hiIn)} ${N(hi!)}` : hi === null ? `${v} ${down(loIn)} ${N(lo)}` : `${N(lo)} ${up(loIn)} ${v} ${up(hiIn)} ${N(hi)}`
}
/** What a graph in one run covers, across (0) or up (1). An arrow goes on for good, whichever way its end heads. */
function covers({ at, ends }: Run, k: 0 | 1): Span {
  const vs = at.map((q) => q[k]), first = at[0][k] - at[1][k], last = at.at(-1)![k] - at.at(-2)![k]
  const off = (sign: number) => (ends[0] === 'on' && first * sign > 0) || (ends[1] === 'on' && last * sign > 0)
  // An open circle leaves its own place out, unless the graph is at that height somewhere else.
  const counts = (v: number) => at.some((q, i) => q[k] === v && !((i === 0 && ends[0] === 'open') || (i === at.length - 1 && ends[1] === 'open')))
  const lo = off(-1) ? null : Math.min(...vs), hi = off(1) ? null : Math.max(...vs)
  return { lo, hi, loIn: lo !== null && counts(lo), hiIn: hi !== null && counts(hi) }
}
/** Whether an arrow that heads up or down is past everything else by the edge of the grid, so nobody reading the picture has to guess where it ends up. */
function clearOut(run: Run): boolean {
  const path = runPath({ ...PLANE, x: [...PLANE.x], y: [...PLANE.y] }, run).map((q) => q[1]), ys = run.at.map((q) => q[1])
  return run.ends.every((e, i) => { if (e !== 'on') return true; const [tip, back] = i ? [path.at(-1)!, path.at(-2)!] : [path[0], path[1]]; return tip > back ? tip > Math.max(...ys) : tip < Math.min(...ys) })
}
const S803: Maker = {
  kindOf(p) {
    const what = str(p, 'what'), s = unpack<Span>(p, 'span'), run = unpack<Run | null>(p, 'run'), open = (at: number | null, inn: boolean) => at !== null && !inn
    if (!run) return what === 'range' ? 'curve' : 'curve, across'
    return s.lo === null || s.hi === null ? (what === 'range' ? 'arrow, range' : 'arrow') : open(s.lo, s.loIn) || open(s.hi, s.hiIn) ? 'open' : what === 'range' && run.at.slice(1, -1).some((q) => q[1] === s.lo || q[1] === s.hi) ? 'turn' : what
  },
  gen(r, tier) {
    const id = 'ma.s8.03', what = tier === 3 ? r.pick(['range', 'range', 'domain']) : r.pick(['domain', 'range'])
    const [run, curve] = until((): [Run | null, Grid['curve'] | null] | null => {
      if (tier === 3 && r.bool(0.35)) return [null, { a: r.bool() ? 1 : -1, h: r.int(-2, 2), k: r.int(-3, 3) }]
      const turns = tier === 1 ? r.int(0, 1) : tier === 2 ? r.int(0, 1) : r.int(1, 2), xs = r.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, turns + 2).sort((a, b) => a - b), ys = xs.map(() => r.int(-4, 4))
      const at = xs.map((x, i): At => [x, ys[i]]), end = (): End => (tier === 1 ? 'dot' : r.pick(tier === 2 ? ['dot', 'open', 'open'] : ['dot', 'open', 'on'])), ends: [End, End] = [end(), end()]
      if (tier === 2 && r.bool(0.3)) ends[r.int(0, 1)] = 'on'
      if (xs.some((x, i) => i > 0 && x - xs[i - 1] < 2) || ys.some((y, i) => i > 0 && y === ys[i - 1])) return null
      if (!clearOut({ at, ends })) return null
      // At the top tier the range comes from a turn, not from the ends alone.
      const run: Run = { at, ends }, inner = ys.slice(1, -1), s = covers(run, 1)
      if (tier === 3 && what === 'range' && !inner.some((y) => y === s.lo || y === s.hi)) return null
      return tier < 3 || ends.includes('on') || ends.includes('open') ? [run, null] : null
    })
    const k = what === 'domain' ? 0 : 1, v = k ? 'y' : 'x'
    const span: Span = run ? covers(run, k) : k ? (curve!.a > 0 ? { lo: curve!.k, hi: null, loIn: true, hiIn: false } : { lo: null, hi: curve!.k, loIn: false, hiIn: true }) : { lo: null, hi: null, loIn: false, hiIn: false }
    const params = { what, run: pack(run), curve: pack(curve), span: pack(span) }
    return drawn(algebra(id, tier, params, `What is the ${what} of this graph? Write it as an inequality in ${v}.`, spanText(span, v), 'interval-any', v), run ? plane({ runs: [run] }) : plane({ curve: curve! }))
  },
  steps(p) {
    const what = str(p, 'what'), v = what === 'domain' ? 'x' : 'y', s = unpack<Span>(p, 'span'), text = spanText(s, v), run = unpack<Run | null>(p, 'run')
    const first = say(what === 'domain' ? 'The domain is how far the graph goes across, so look along the bottom.' : 'The range is how far the graph goes up and down, so look along the side.')
    const [from, to] = what === 'domain' ? ['left', 'right'] : ['down', 'up']
    if (text === ALL_REALS) return [first, say(run ? `One arrow goes ${from} and the other goes ${to}, both for good. So every ${v} is used.` : `The arrows point ${unpack<{ a: number }>(p, 'curve').a > 0 ? 'up' : 'down'}, but the curve also keeps getting wider, left and right, for good. So every x is used.`), end(`The ${what} is ${ALL_REALS}.`, p)]
    const k = what === 'domain' ? 0 : 1, turn = (at: number) => (k && !run ? ', where the curve turns' : k && run!.at.slice(1, -1).some((q) => q[1] === at) && !run!.at.some((q, i) => q[1] === at && (i === 0 || i === run!.at.length - 1)) ? ', where it turns' : '')
    /** Whether an end with a filled circle is there. */
    const filled = (at: number) => run?.at.some((q, i) => q[k] === at && ((i === 0 && run.ends[0] === 'dot') || (i === run.at.length - 1 && run.ends[1] === 'dot'))) ?? false
    const says = (at: number | null, inn: boolean, way: string) => (at === null ? `Going ${way}: an arrow carries on past the edge, so it goes on for good.` : `Going ${way}: it reaches ${N(at)}${turn(at)}${filled(at) ? `, and the circle there is filled, so ${N(at)} counts` : ''}.${inn ? '' : ' The circle there is open, so that number is left out.'}`)
    return [first, say(says(s.lo, s.loIn, from)), say(says(s.hi, s.hiIn, to)), end(`So the ${what} is ${m(text)}.`, p)]
  },
  mistakes(p) {
    const what = str(p, 'what'), v = what === 'domain' ? 'x' : 'y', s = unpack<Span>(p, 'span'), run = unpack<Run | null>(p, 'run'), out: Mistake[] = []
    const add = (t: Span, note: string) => { if (!(t.lo !== null && t.hi !== null && t.lo >= t.hi)) out.push(mistake(spanText(t, v), note)) }
    if (s.lo !== null || s.hi !== null) add({ ...s, loIn: s.lo !== null && !s.loIn, hiIn: s.hi !== null && !s.hiIn }, 'The numbers are right. A filled circle counts its number (≤ or ≥), and an open one leaves it out (< or >).')
    if (run) {
      if (s.lo !== null && s.hi !== null) for (const half of [{ ...s, loIn: !s.loIn }, { ...s, hiIn: !s.hiIn }]) add(half, 'The numbers are right. Look again at which end’s number counts: a filled circle does, and an open one doesn’t.')
      add(covers(run, v === 'x' ? 1 : 0), what === 'domain' ? 'Those are heights, which make the range. The domain runs across, along the x-axis.' : 'That’s how far it goes across, which is the domain. The range runs up and down.')
      const k = v === 'x' ? 0 : 1, ends = [run.at[0], run.at.at(-1)!].map((q) => q[k])
      add({ lo: Math.min(...ends), hi: Math.max(...ends), loIn: true, hiIn: true }, run.ends.includes('on') ? 'An arrow means the graph keeps going, so there’s no last number that way.' : what === 'range' ? 'That goes by the two ends alone. Check whether the graph goes higher or lower between them.' : 'Check each end: an open circle leaves its number out.')
      const all = run.at.map((q) => q[k])
      add({ lo: Math.min(...all), hi: Math.max(...all), loIn: true, hiIn: true }, 'Check each end: an open circle leaves its number out, and an arrow carries on.')
    } else if (s.lo !== null || s.hi !== null) add({ lo: s.hi, hi: s.lo, loIn: s.hiIn, hiIn: s.loIn }, 'The number is right, and the sign faces the wrong way. Check whether the curve opens up or down.')
    return out
  },
}
const lower = (s: string): string => (s.startsWith('`') ? s : s.charAt(0).toLowerCase() + s.slice(1))

// ---------- 8.13 Piecewise and step functions ----------

/** "`f(x) = 2x + 1` when `x < 3`". */
const pieceText = ([a, b]: readonly [number, number], o: string, c: number) => `${m(`f(x) = ${rise(a, b)}`)} when ${m(`x ${o} ${N(c)}`)}`
const CHARGES: readonly { say: (price: number, per: number) => string; ask: (t: string) => string }[] = [
  { say: (price) => `A garage charges $${price} for each hour, or any part of an hour.`, ask: (t) => `What do ${t} hours cost, in dollars?` },
  { say: (price) => `A climbing wall charges $${price} for each half hour, or any part of one.`, ask: (t) => `What do ${t} minutes cost, in dollars?` },
  { say: (price, per) => `A copy shop charges $${price} for every ${per} pages, or any part of ${per} pages.`, ask: (t) => `What do ${t} pages cost, in dollars?` },
  { say: (price, per) => `A bike rental costs $${price} for every ${per} minutes, or any part of ${per} minutes.`, ask: (t) => `What do ${t} minutes cost, in dollars?` },
]
const WHOLE = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven']
const S813: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'read' && n(p, 'at') ? 'join' : k === 'charge' && n(p, 'part') === n(p, 'k') ? 'charge, none over' : k },
  gen(r, tier) {
    const id = 'ma.s8.13'
    if (tier === 1) {
      const [runs, x, y, off] = until((): [Run[], number, number, number | null] | null => {
        if (r.bool(0.5)) {
          // Steps: one piece's end is filled where the next begins open, or the other way around.
          const c = r.int(-1, 1), hs = r.shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 3), left = r.bool(), at = [c - 3, c, c + 3], runs = hs.map((h, i): Run => ({ at: [[at[i], h], [i < 2 ? at[i + 1] : Math.min(4, c + 3), h]], ends: left ? ['dot', 'open'] : ['open', 'dot'] })).filter((q) => q.at[0][0] < q.at[1][0])
          const x = c, i = left ? 1 : 0
          return runs.length === 2 && Math.abs(hs[0] - hs[1]) > 1 ? [runs, x, hs[i], hs[1 - i]] : null
        }
        const c = r.int(-1, 1), a = r.int(-3, 3), b = r.int(-3, 3), p = r.pick([1, -1, 2, -2, 0]), q = r.pick([1, -1, 2, -2, 0]), first = r.bool(), ends = [a - 2 * p, b + 2 * q]
        if (Math.abs(a - b) < 2 || p === q || ends.some((v) => Math.abs(v) > 4)) return null
        return [[{ at: [[c - 2, ends[0]], [c, a]], ends: ['on', first ? 'dot' : 'open'] }, { at: [[c, b], [c + 2, ends[1]]], ends: [first ? 'open' : 'dot', 'on'] }], c, first ? a : b, first ? b : a]
      })
      // Sometimes somewhere else on the graph, where nothing is in doubt.
      if (r.bool(0.35)) { const run = r.pick(runs), end = run.at[run.at[0][0] === x ? 1 : 0], mid: At = run.at[0][1] === run.at[1][1] ? [run.at[0][0] + 1, run.at[0][1]] : end; return drawn(num(id, tier, { kind: 'read', x: mid[0], y: mid[1], off: mid[1], at: 0 }, `This is the graph of f. What is ${m(`f(${N(mid[0])})`)}?`, mid[1]), plane({ runs })) }
      return drawn(num(id, tier, { kind: 'read', x, y, off: off!, at: 1 }, `This is the graph of f. What is ${m(`f(${N(x)})`)}?`, y), plane({ runs }))
    }
    if (tier === 2) {
      const [f, g, c, o, x] = until(() => { const f = [signed(r, 1, 5, 0.4), signed(r, 1, 9)] as const, g = [signed(r, 1, 5, 0.4), signed(r, 1, 9)] as const, c = r.int(-3, 5), o = r.pick(['<', '≤'] as const), x = r.pick([c, c, c - r.int(1, 4), c + r.int(1, 4)]); return f[0] !== g[0] && f[0] * x + f[1] !== g[0] * x + g[1] ? [f, g, c, o, x] as const : null })
      const low = x < c || (x === c && o === '≤'), [a, b] = low ? f : g
      return num(id, tier, { kind: 'rule', f: pack(f), g: pack(g), c, o, x, low }, `${pieceText(f, o, c)}, and ${pieceText(g, o === '<' ? '≥' : '>', c)}. What is ${m(`f(${N(x)})`)}?`, a * x + b)
    }
    if (r.bool(0.5)) {
      const i = r.int(0, CHARGES.length - 1), c = CHARGES[i], per = i === 1 ? 30 : i === 0 ? 1 : r.pick([10, 15, 20, 25]), 
        // Never as many dollars as there are to pay for, so the two numbers can't be taken for each other.
        priced = (k: number) => until(() => { const x = r.int(2, 9); return x !== k ? x : null })
      if (i === 0) { const w = r.int(1, 7), price = priced(w + 1), q = r.pick([1, 2, 3]), t = `${w} ${N(frac(q, 4))}`; return num(id, tier, { kind: 'charge', i, per, price, t, k: w + 1, part: w }, `${c.say(price, per)} ${c.ask(t)}`, price * (w + 1)) }
      const k = r.int(2, 7), price = priced(k), t = k * per - (r.bool(0.25) ? 0 : r.int(1, per - 1))
      return num(id, tier, { kind: 'charge', i, per, price, t: String(t), k, part: Math.floor(t / per) }, `${c.say(price, per)} ${c.ask(String(t))}`, price * k)
    }
    const [f, g, c, o, right, wrong] = until(() => {
      const slope = () => r.pick([-2, -1, 0, 1, 2]), c = r.int(-1, 1), f = [slope(), r.int(-3, 3)] as const, g = [slope(), r.int(-3, 3)] as const, o = r.pick(['<', '≤'] as const)
      const at = ([a, b]: readonly [number, number], x: number) => a * x + b, ys = [at(f, c - 2), at(f, c), at(g, c), at(g, c + 2)]
      if (f[0] === g[0] || at(f, c) === at(g, c) || Math.abs(at(f, c) - at(g, c)) < 2) return null
      const graph = (p: readonly [number, number], q: readonly [number, number], low: boolean): Diagram | null => {
        const v = [at(p, c - 2), at(p, c), at(q, c), at(q, c + 2)]
        return v.some((y) => Math.abs(y) > 4) ? null : plane({ runs: [{ at: [[c - 2, v[0]], [c, v[1]]], ends: ['on', low ? 'dot' : 'open'] }, { at: [[c, v[2]], [c + 2, v[3]]], ends: [low ? 'open' : 'dot', 'on'] }] })
      }
      if (ys.some((y) => Math.abs(y) > 4)) return null
      const flipped = (p: readonly [number, number]) => [-p[0], p[1] + 2 * p[0] * c] as const, right = graph(f, g, o === '≤')!
      const wrong = three(right, [
        { graph: graph(f, g, o !== '≤'), why: `The pieces are right, but at ${N(c)} the filled circle belongs to the other one.` },
        { graph: graph(g, f, o === '≤'), why: `The two rules are swapped: ${m(rise(...f))} goes to the left of ${N(c)}.` },
        { graph: graph(flipped(f), g, o === '≤'), why: 'The left piece slopes the wrong way.' },
        { graph: graph(f, flipped(g), o === '≤'), why: 'The right piece slopes the wrong way.' },
        { graph: graph(g, f, o !== '≤'), why: `The two rules are swapped: ${m(rise(...f))} goes to the left of ${N(c)}.` },
      ])
      return wrong && [f, g, c, o, right, wrong] as const
    })
    return pick(r, id, tier, { kind: 'pick', f: pack(f), g: pack(g), c, o }, `Which graph shows ${pieceText(f, o, c)}, and ${pieceText(g, o === '<' ? '≥' : '>', c)}?`, { graph: right, why: 'Each piece follows its rule, and the filled circle is on the side that includes the number.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind')
    if (kind === 'read') { const [x, y] = ['x', 'y'].map((k) => n(p, k)); return [say(`Go to ${N(x)} along the bottom, then straight up or down to the graph.`), ...(n(p, 'at') ? [say(`Two circles are there, an open one at a height of ${N(n(p, 'off'))} and a filled one at ${N(y)}. The filled one counts, and the open one shows a place that’s left out.`)] : []), end(`The graph is at a height of ${N(y)}, so ${m(`f(${N(x)})`)} is ${N(y)}.`, p)] }
    if (kind === 'charge') { const [per, price, k, part] = ['per', 'price', 'k', 'part'].map((x) => n(p, x)), t = str(p, 't'), whole = Math.min(part, k); 
      const unit = n(p, 'i') === 2 ? 'page' : 'minute', each = per === 1 ? 'hour' : unit === 'page' ? 'set' : 'block', over = Number(t) - whole * per, made = `${WHOLE[whole]} ${each}${whole === 1 ? '' : 's'} of ${per} ${unit}s make${whole === 1 ? 's' : ''} ${whole * per}`
      const first = per === 1 ? `${t} is more than ${count(whole, 'hour')}. The part left over counts as a whole hour, so that’s ${k} hours.` : part >= k ? `${made}, with nothing left over.` : `${made}. The ${count(over, unit)} left over count${over === 1 ? 's' : ''} as a whole ${each}, so that’s ${k} ${each}s.`
      return [say(first), end(`Each ${each} costs $${price}: ${m(`${k} × ${price} = ${k * price}`)}`, p)]
    }
    const f = unpack<[number, number]>(p, 'f'), g = unpack<[number, number]>(p, 'g'), c = n(p, 'c'), o = str(p, 'o')
    if (kind === 'pick') { const v = o === '≤' ? f[0] * c + f[1] : g[0] * c + g[1]; const goes = ([a, b]: readonly [number, number]) => (a ? ` follows ${m(`f(x) = ${rise(a, b)}`)}` : `’s flat, at a height of ${N(b)}`); return [say(`Up to ${m(`x = ${N(c)}`)}, the graph${goes(f).replace(/^’s/, ' is')}. After that, it${goes(g)}.`), say(`${N(c)} itself belongs to the piece with ${o === '≤' ? '≤' : '≥'}, so the filled circle is at a height of ${N(v)}.`), end(`That’s ${choice(p)}.`, p)] }
    const x = n(p, 'x'), low = p.params.low === true, [a, b] = low ? f : g, sign = low ? o : o === '<' ? '≥' : '>'
    return [say(`First see which rule ${N(x)} belongs to: ${m(`${N(x)} ${sign} ${N(c)}`)}, so it’s ${m(rise(a, b))}.`), say(`Put ${N(x)} in for ${m('x')}: ${m(`${lots(a, x)} ${signOf(b)} ${Math.abs(b)}`)}`), end(`That’s ${eq(sum([[a * x, ''], [b, '']]), N(a * x + b))}.`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind')
    if (kind === 'read') return [slip(n(p, 'off'), 'That’s the height of the open circle, which is left out. The filled one counts.'), slip(n(p, 'x'), 'That’s how far across. The value of f is how high the graph is there.')]
    if (kind === 'charge') { const [price, k, part, per] = ['price', 'k', 'part', 'per'].map((x) => n(p, x)), t = str(p, 't'); return [slip(price * part, 'That leaves out the part at the end. Part of one is charged as a whole one.'), ...(per > 1 ? [slip(frac(Number(t) * price, per), 'That charges for part of one. Part of one costs the same as a whole one.')] : [slip(frac(price * (4 * part + Number(/(\d)\/4/.exec(t)?.[1] ?? 2)), 4), 'That charges for part of an hour. Part of an hour costs the same as a whole one.')]), slip(price * (k + 1), 'That’s one too many.')] }
    if (kind !== 'rule') return []
    const f = unpack<[number, number]>(p, 'f'), g = unpack<[number, number]>(p, 'g'), x = n(p, 'x'), low = p.params.low === true, [a, b] = low ? g : f, [u, v] = low ? f : g
    return [slip(a * x + b, `That uses the other rule. Check which side of ${N(n(p, 'c'))} the input is on, and which sign includes it.`), slip(-u * x + v, 'Check the sign when the input goes in.')]
  },
}

// ---------- 8.14 Absolute-value graphs ----------

/** "y = 2|x − 3| + 1". */
const bars = (a: number, h: number, k: number): string => `y = ${a === 1 ? '' : a === -1 ? '−' : N(a)}|${sum([[1, 'x'], [-h, '']])}|${k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : ''}`
const vee = (a: number, h: number, k: number): Diagram | null => {
  const d = [2, 1].find((d) => Math.abs(h - d) <= 4 && Math.abs(h + d) <= 4 && Math.abs(k + a * d) <= 4)
  return d === undefined || Math.abs(k) > 4 ? null : plane({ runs: [{ at: [[h - d, k + a * d], [h, k], [h + d, k + a * d]], ends: ['on', 'on'] }] })
}
const S814: Maker = {
  kindOf: (p) => str(p, 'kind'),
  gen(r, tier) {
    const id = 'ma.s8.14'
    if (tier === 1) {
      const h = signed(r, 1, 4), k = signed(r, 1, 4), text = m(bars(1, h, k)), params = { kind: 'vertex', a: 1, h, k }
      if (r.bool(0.35)) return drawn(spot(id, tier, params, `Mark the vertex of the graph of ${text}.`, h, k), plane({}))
      return algebra(id, tier, params, `The vertex of a V-shaped graph is its corner. What point is the vertex of ${text}?`, pt(h, k), 'pair', 'xy')
    }
    if (tier === 2) {
      const kind = r.pick(['vertex', 'a', 'value'])
      if (kind === 'a') { const [a, h, k, g] = until(() => { const a = r.pick([-3, -2, -1, 1, 2, 3]), h = r.int(-3, 3), k = r.int(-3, 3), g = vee(a, h, k); return g && h ? [a, h, k, g] as const : null }); return drawn(num(id, tier, { kind, a, h, k }, `This is the graph of ${m(`y = a|${sum([[1, 'x'], [-h, '']])}|${k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : ''}`)}. What is a?`, a), g) }
      const a = signed(r, 2, 6), h = signed(r, 1, 9), k = signed(r, 1, 9)
      if (kind === 'value') { const x = h + signed(r, 1, 6); return num(id, tier, { kind, a, h, k, x }, `What is y when ${m(`x = ${N(x)}`)} in ${m(bars(a, h, k))}?`, a * Math.abs(x - h) + k) }
      return algebra(id, tier, { kind, a, h, k }, `What point is the vertex of the graph of ${m(bars(a, h, k))}?`, pt(h, k), 'pair', 'xy')
    }
    if (r.bool(0.4)) { const a = signed(r, 1, 5), h = signed(r, 1, 9), k = signed(r, 1, 9); return algebra(id, tier, { kind: 'range', a, h, k }, `What is the range of ${m(bars(a, h, k))}? Write it as an inequality in y.`, `y ${a > 0 ? '≥' : '≤'} ${N(k)}`, 'interval-any', 'y') }
    const [a, h, k, right, wrong] = until(() => {
      const a = r.pick([-2, -1, 1, 2]), h = signed(r, 1, 3), k = signed(r, 1, 3), right = vee(a, h, k)
      const wrong = right && three(right, r.shuffle([
        { graph: vee(a, -h, k), why: `The corner is on the wrong side. ${m(sum([[1, 'x'], [-h, '']]))} is 0 when ${m(`x = ${N(h)}`)}.` }, { graph: vee(-a, h, k), why: `The number in front of the bars is ${a > 0 ? 'positive, so the V opens up' : 'negative, so the V opens down'}.` },
        { graph: vee(a, h, -k), why: `The number after the bars moves the corner ${k > 0 ? 'up' : 'down'}, not ${k > 0 ? 'down' : 'up'}.` }, { graph: vee(a, k, h), why: 'The two numbers are swapped: the one inside the bars moves the corner across, the one outside moves it up or down.' },
        { graph: vee(a === 1 ? 2 : a === 2 ? 1 : a === -1 ? -2 : -1, h, k), why: `The corner is right, but the sides ${Math.abs(a) === 1 ? 'are too steep' : 'aren’t steep enough'}.` },
      ]))
      return right && wrong && [a, h, k, right, wrong] as const
    })
    return pick(r, id, tier, { kind: 'pick', a, h, k }, `Which is the graph of ${m(bars(a, h, k))}?`, { graph: right, why: 'Its corner is where the bars are 0, and its sides have the right steepness.' }, wrong)
  },
  steps(p) {
    const kind = str(p, 'kind'), [a, h, k] = ['a', 'h', 'k'].map((x) => n(p, x)), inside = sum([[1, 'x'], [-h, '']])
    const corner = `The corner is where the bars are 0: ${m(`${inside} = 0`)} gives ${N(h)}.`
    if (kind === 'vertex') return [say(corner.replace(m(`${inside} = 0`), m(inside)).replace('gives', 'is 0 at')), say(`There, y is what’s outside the bars: ${N(k)}.`), end(`So the vertex is ${m(pt(h, k))}.`, p)]
    if (kind === 'a') return [say(`The corner is at ${m(pt(h, k))}. From there, go one square right.`), say(`The graph goes ${a > 0 ? 'up' : 'down'} ${count(Math.abs(a), 'square')} for each square across.`), end(`So a is ${N(a)}.`, p)]
    if (kind === 'value') { const x = n(p, 'x'), d = x - h; return [say(`Inside the bars first: ${eq(`${N(x)} ${h < 0 ? '+' : '−'} ${Math.abs(h)}`, N(d))}, and its distance from 0 is ${Math.abs(d)}.`), end(`Then the rest: ${eq(`${N(a)}(${Math.abs(d)}) ${k < 0 ? '−' : '+'} ${Math.abs(k)}`, N(a * Math.abs(d) + k))}`, p)] }
    if (kind === 'range') return [say(`The bars are never negative. At their smallest they’re 0, and then y is ${N(k)}.`), say(`The number in front is ${a > 0 ? 'positive, so everywhere else y is more' : 'negative, so everywhere else y is less'}.`), end(`The range is ${m(`y ${a > 0 ? '≥' : '≤'} ${N(k)}`)}.`, p)]
    return [say(`The bars are 0 at ${N(h)}, so the corner is at ${m(pt(h, k))}.`), say(`The number in front is ${N(a)}: the V opens ${a > 0 ? 'up' : 'down'}, going ${count(Math.abs(a), 'square')} for each square across.`), end(`That’s ${choice(p)}.`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), [a, h, k] = ['a', 'h', 'k'].map((x) => n(p, x))
    if (p.answer.kind === 'spot') return [{ ...slip(-h, `Check the sign inside the bars: they’re 0 when x is ${N(h)}, not ${N(-h)}.`), up: frac(k) }, { ...slip(k, 'Those are swapped: the number inside the bars says how far across.'), up: frac(h) }, { ...slip(h, 'The number after the bars says how high the corner is. Check its sign.'), up: frac(-k) }]
    if (kind === 'a') return [slip(-a, SIGN), slip(k, 'That’s the height of the corner. a is how fast the sides go up or down.'), slip(h, 'That’s where the corner is. a is how fast the sides go up or down.')]
    if (kind === 'value') { const d = n(p, 'x') - h; return [slip(a * d + k, 'The bars turn what’s inside them into a distance, which is never negative.'), slip(a * Math.abs(n(p, 'x') + h) + k, 'Check the sign inside the bars.'), slip(a * (Math.abs(d) + k), 'The number after the bars is added last, after multiplying.')] }
    return []
  },
  mistakes(p) {
    const kind = str(p, 'kind'), [a, h, k] = ['a', 'h', 'k'].map((x) => n(p, x))
    if (kind === 'range') return [mistake(`y ${a > 0 ? '≤' : '≥'} ${N(k)}`, 'The number is right. Check whether the V opens up or down.'), mistake(`y ${a > 0 ? '>' : '<'} ${N(k)}`, `The corner is part of the graph, so ${N(k)} counts too.`), mistake(ALL_REALS, 'That’s the domain. The V has a lowest or a highest point, so the range stops there.'), mistake(`y ${a > 0 ? '≥' : '≤'} ${N(h)}`, 'That’s how far across the corner is. The range is about heights.')]
    if (kind !== 'vertex') return []
    return [mistake(pt(-h, k), `Check the sign inside the bars: they’re 0 when x is ${N(h)}, not ${N(-h)}.`), mistake(pt(k, h), 'Those are swapped: the number inside the bars says how far across.'), mistake(pt(-h, -k), 'Check both signs.'), mistake(pt(h, -k), 'The number after the bars says how high the corner is. Check its sign.')]
  },
}

// ---------- 8.15 Arithmetic sequences as linear functions ----------

const ordinal = (k: number): string => `${k}${k % 10 === 1 && k !== 11 ? 'st' : k % 10 === 2 && k !== 12 ? 'nd' : k % 10 === 3 && k !== 13 ? 'rd' : 'th'}`
const terms = (d: number, b: number, k = 4): string => Array.from({ length: k }, (_, i) => N(d * (i + 1) + b)).join(', ')
const S815: Maker = {
  kindOf(p) { const k = str(p, 'kind'); return k === 'far' ? 'rule' : k },
  gen(r, tier) {
    const id = 'ma.s8.15', [d, b] = until(() => { const d = signed(r, 2, 9, tier === 1 ? 0.2 : 0.35), b = signed(r, 1, 15, 0.35); return d + b !== 0 ? [d, b] : null })
    if (tier === 1) {
      if (r.bool()) { const k = r.int(5, 20); return num(id, tier, { kind: 'use', d, b, k }, `If ${m(`a(n) = ${poly([d, b], 'n')}`)}, what is the ${ordinal(k)} term, ${m(`a(${k})`)}?`, d * k + b) }
      return num(id, tier, { kind: 'zero', d, b }, `What number would come just before ${N(d + b)} in the arithmetic sequence ${terms(d, b)}, …?`, b)
    }
    if (tier === 2) {
      if (r.bool(0.65)) return algebra(id, tier, { kind: 'rule', d, b }, `Write a rule in simplest form for the nth term, ${m('a(n)')}, of ${terms(d, b)}, …`, poly([d, b], 'n'), 'simplest', 'n')
      const k = r.int(15, 60); return num(id, tier, { kind: 'far', d, b, k }, `What is the ${ordinal(k)} term of ${terms(d, b)}, …?`, d * k + b)
    }
    if (r.bool()) { const k = r.int(12, 60); return num(id, tier, { kind: 'which', d, b, k }, `Which term of ${terms(d, b)}, … is ${N(d * k + b)}? Give its place in the sequence.`, k) }
    const u = r.int(2, 5), v = u + r.int(2, 6)
    return algebra(id, tier, { kind: 'two', d, b, u, v }, `In an arithmetic sequence, ${m(`a(${u}) = ${N(d * u + b)}`)} and ${m(`a(${v}) = ${N(d * v + b)}`)}. Write a rule for ${m('a(n)')} in simplest form.`, poly([d, b], 'n'), 'simplest', 'n')
  },
  steps(p) {
    const kind = str(p, 'kind'), d = n(p, 'd'), b = n(p, 'b'), first = d + b, rule = poly([d, b], 'n')
    const back = say(`Each term is ${Math.abs(d)} ${d > 0 ? 'more' : 'less'} than the one before, so n is multiplied by ${N(d)}: ${m(term(d, 'n'))}.`)
    const fix = `The first term is ${N(first)}, and ${eq(`${N(d)}(1)`, N(d))}, so ${b < 0 ? `take away ${-b}` : `add ${b}`}`
    const at = (k: number) => eq(`${N(d)}(${k}) ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, `${N(d * k)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, N(d * k + b))
    if (kind === 'use') return [say(`n is the term’s place, so put ${n(p, 'k')} where n is.`), end(at(n(p, 'k')), p)]
    if (kind === 'zero') return [say(`Each step ${d > 0 ? 'adds' : 'takes away'} ${Math.abs(d)}.`), say(`Going back one step does the opposite: ${d > 0 ? `take ${d} away from` : `add ${-d} to`} ${N(first)}.`), end(`${eq(`${N(first)} ${d > 0 ? '−' : '+'} ${Math.abs(d)}`, N(b))}. It’s also the plain number in the rule for the sequence, ${m(`a(n) = ${rule}`)}.`, p)]
    if (kind === 'rule') return [back, end(`${fix}: ${m(rule)}`, p)]
    if (kind === 'far') return [back, say(`${fix}: ${m(`a(n) = ${rule}`)}`), end(at(n(p, 'k')), p)]
    if (kind === 'which') { const k = n(p, 'k'), v = d * k + b; return [back, say(`${fix}: ${m(`a(n) = ${rule}`)}`), say(`The rule has to give ${N(v)}. ${b < 0 ? `Add ${-b}` : `Take away ${b}`} first: ${eq(`${N(v)} ${b < 0 ? '+' : '−'} ${Math.abs(b)}`, N(d * k))}`), end(`Then divide by ${N(d)}: ${N(d * k)} ÷ ${neg(d)} = ${k}`, p)] }
    const u = n(p, 'u'), v = n(p, 'v'), w = v - u
    return [say(`From the ${ordinal(u)} term to the ${ordinal(v)} is ${w} steps, and the change is ${eq(`${N(d * v + b)} − ${neg(d * u + b)}`, N(d * w))}.`), say(`One step is ${eq(`${N(d * w)}/${w}`, N(d))}, so the rule has ${m(term(d, 'n'))}.`), end(`At n = ${u} that’s ${N(d * u)}, and the term is ${N(d * u + b)}, so ${b < 0 ? `take away ${-b}` : `add ${b}`}: ${m(rule)}`, p)]
  },
  slips(p) {
    const kind = str(p, 'kind'), d = n(p, 'd'), b = n(p, 'b')
    if (kind === 'zero') return [slip(2 * d + b, 'That’s the second term. The question asks for one step the other way.'), slip(d, 'That’s the size of each step.')]
    const k = 'k' in p.params ? n(p, 'k') : 0
    if (kind === 'which') return [slip(k - 1, 'Close, but one off. The first term is place 1, not 0.'), slip(k + 1, 'Close, but one off. The first term is place 1.'), slip(d * (d * k + b) + b, 'That puts the term in for its place. The question gives the term and asks for the place.')]
    return [slip(d * k + d + b, 'That’s one step too far: the first term already has one step in it.'), slip(d * k, `That leaves out the ${N(b)} at the end of the rule.`), slip(d * k - b, 'Check the sign of the number at the end of the rule.')]
  },
  mistakes(p) {
    if (p.answer.kind !== 'math') return []
    const d = n(p, 'd'), b = n(p, 'b')
    return [mistake(poly([d, d + b], 'n'), `That gives ${N(2 * d + b)} for the first term. The rule starts one step before the first term.`), mistake(poly([1, d], 'n'), 'Adding the same amount each time makes n get multiplied by it, not added to it.'), mistake(poly([d, -b], 'n'), 'Check the sign of the plain number: put in n = 1 and see whether the first term comes out.'), mistake(term(d, 'n'), 'The steps are right. Now put in n = 1 and see how far off the first term is.')]
  },
}

export const FUNCTION_MAKERS: Readonly<Record<string, Maker>> = { 'ma.s8.01': S801, 'ma.s8.02': S802, 'ma.s8.03': S803, 'ma.s8.13': S813, 'ma.s8.14': S814, 'ma.s8.15': S815 }
