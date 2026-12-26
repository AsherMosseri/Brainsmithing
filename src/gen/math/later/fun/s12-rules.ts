// Strand 12, second part: functions added and multiplied, one put inside
// another, one that undoes another, and what may go into one.

import {
  and, at, choice, fn, frac, gcd, grid, m, N, neg, poly, pt, putIn, plus, S, shift, signed, skill, str, times, undone, until,
  type FullMaker, type P, type R, type Vals, type Wrong,
} from './kit.ts'

const pair = (text: string) => ({ text, form: 'pair', letters: 'xy' }) as const
const texts = (xs: readonly (readonly [string, string])[]) => xs.map(([text, why]) => ({ text, why }))
/** The numbers of a polynomial, kept as text among a problem's values. */
const keep = (p: P) => p.map(String)
const got = (p: { params: object }, k: string): number[] => (p.params as Record<string, string[]>)[k].map(Number)
const line = (r: R, most = 5, plus = 9): number[] => [signed(r, 1, most, 0.35), signed(r, 1, plus)]
const DO = { '+': 'plus', '−': 'minus', '·': 'times' } as const
type Op = keyof typeof DO
const work = (o: Op, a: number, b: number): number => (o === '+' ? a + b : o === '−' ? a - b : a * b)
const OPS: readonly Op[] = ['+', '−', '·']

// ---------- 12.05 Adding and multiplying functions ----------

const opLine = (o: Op, a: number, b: number): string => m(`${N(a)} ${o === '·' ? '×' : o} ${neg(b)} = ${N(work(o, a, b))}`)
const opSlips = (o: Op, a: number, b: number): Wrong[] => [
  ...(o === '−' ? [[b - a, 'That’s the second less the first. Keep them in the order they’re written.'] as Wrong] : []), ...(o === '·' ? [[a + b, 'The dot means multiply.'] as Wrong] : [[a * b, `The sign between them says ${o === '+' ? 'add' : 'subtract'}, not multiply.`] as Wrong]),
  [a, `That’s only f. ${o === '·' ? 'Multiply it by' : o === '+' ? 'Add' : 'Take away'} what g gives.`], [b, 'That’s only g. f’s value is needed too.'],
]
/** Money in and money out. A fourth is told another way: a hose, and a leak that started before it. */
const MADE: readonly (readonly [string, string, string, string])[] = [
  ['A bake sale takes in', 'dollars from x pies and spends', 'dollars making them', 'the profit'], ['A car wash takes in', 'dollars from x cars and spends', 'dollars on supplies', 'the profit'],
  ['A band takes in', 'dollars from x shirts and spends', 'dollars having them printed', 'the profit'],]

const S1205 = skill('ma.s12.05', 'Making one function out of two, by adding, subtracting or multiplying what they give.',
  '`(f + g)(x)` means f’s value plus g’s value, at the same x. It’s the same with − and ·. To get one rule for both, put each rule in parentheses first. A minus sign then reaches every term of the second one. A product takes every term of one times every term of the other.', [
    {
      kind: 'one x', at: [6, 0, 0], apart: true,
      make(r) {
        const o = r.pick(OPS), f = line(r), g = r.bool() ? [1, 0, signed(r, 0, 9)] : line(r), x = signed(r, 1, 4, 0.35), a = at(f, x), b = at(g, x)
        return { q: `If ${fn('f', f)} and ${fn('g', g)}, what is ${m(`(f ${o} g)(${N(x)})`)}?`, v: { o, f: keep(f), g: keep(g), x, a, b } as unknown as Vals, num: work(o, a, b) }
      },
      steps: (v, p) => [`Work out each function at ${N(v.x)}: f gives ${m(`${putIn(got(p, 'f'), v.x)} = ${N(v.a)}`)}.`, `g gives ${m(`${putIn(got(p, 'g'), v.x)} = ${N(v.b)}`)}.`, `Then f ${DO[str(p, 'o') as Op]} g: ${opLine(str(p, 'o') as Op, v.a, v.b)}`],
      slips: (v, p) => opSlips(str(p, 'o') as Op, v.a, v.b),
    },
    {
      kind: 'table', at: [4, 0, 0], apart: true,
      make(r) {
        const o = r.pick(OPS), xs = [0, 1, 2, 3, 4], [f, g] = [0, 1].map(() => r.shuffle([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5)), i = r.int(0, 4), a = f[i], b = g[i]
        return { q: `Use the table. What is ${m(`(f ${o} g)(${i})`)}?`, v: { o, i, a, b } as unknown as Vals, num: work(o, a, b), fig: { kind: 'table', rows: [{ name: 'x', cells: xs.map(N) }, { name: 'f', cells: f.map(N) }, { name: 'g', cells: g.map(N) }] } }
      },
      steps: (v, p) => [`Find ${v.i} in the row for x. Under it, f is ${N(v.a)} and g is ${N(v.b)}.`, `Then f ${DO[str(p, 'o') as Op]} g: ${opLine(str(p, 'o') as Op, v.a, v.b)}`], slips: (v, p) => opSlips(str(p, 'o') as Op, v.a, v.b),
    },
    {
      kind: 'take away', at: [0, 5, 0],
      make(r) { const f = [signed(r, 1, 5), signed(r, 1, 8), signed(r, 1, 9)], g = r.bool() ? [signed(r, 1, 5), signed(r, 1, 8), signed(r, 1, 9)] : [signed(r, 1, 8), signed(r, 1, 9)], d = plus(f, g, -1); return !d[0] ? this.make!(r, 2) : { q: `If ${fn('f', f)} and ${fn('g', g)}, what is ${m('(f − g)(x)')} in simplest form?`, v: { f: keep(f), g: keep(g) } as unknown as Vals, text: poly(d), form: 'simplest', letters: 'x' } },
      steps(_, p) { const f = got(p, 'f'), g = got(p, 'g'); return [`Put g’s whole rule in parentheses: ${m(`${poly(f)} − (${poly(g)})`)}.`, `The minus sign changes every sign inside them: ${m(`${poly(f)}${signsOn(g.map((c) => -c + 0))}`)}.`, `Put the parts that match together: ${m(poly(plus(f, g, -1)))}`] },
      slips(_, p) { const f = got(p, 'f'), g = got(p, 'g'), first = g.map((c, i) => (i ? -c + 0 : c)); return [[poly(plus(f, first, -1)), 'The minus sign goes with every term of g, not only its first.'], [poly(plus(g, f, -1)), 'That’s g minus f. The order matters.'], [poly(plus(f, g)), 'That adds them. The question takes g away.']] },
    },
    {
      kind: 'multiply', at: [0, 4, 0], apart: true,
      make(r) { const f = line(r), g = line(r); return { q: `If ${fn('f', f)} and ${fn('g', g)}, what is ${m('(f·g)(x)')} in simplest form?`, v: { f: keep(f), g: keep(g) } as unknown as Vals, text: poly(times(f, g)), form: 'simplest', letters: 'x' } },
      steps(_, p) { const f = got(p, 'f'), g = got(p, 'g'), t = times(f, g), mid = [f[0] * g[1], f[1] * g[0]]; return [`Multiply the two rules: ${m(`(${poly(f)})(${poly(g)})`)}.`, `Every term of f times every term of g: ${m(`${poly([t[0], mid[0], 0])}${signsOn([mid[1], t[2]])}`)}.`, `Put the two middle terms together: ${m(poly(t))}`] },
      slips(_, p) { const f = got(p, 'f'), g = got(p, 'g'), t = times(f, g); return [[poly([t[0], 0, t[2]]), 'That leaves out the two middle products: each first term times the other’s last.'], [poly(plus(f, g)), 'That adds them. The dot means multiply.'], [poly(composed(f, g)), 'That puts g inside f. Here the two rules are multiplied.']] },
    },
    {
      kind: 'graph', at: [0, 4, 0], apart: true,
      make(r) {
        const o = r.pick(OPS), [p, q, x] = until(() => {
          const one = (): [number, number] => [r.pick([-2, -1, 1, 2]), r.int(-2, 2)], p = one(), q = one(), x = signed(r, 1, 3), a = at(p, x), b = at(q, x)
          return p[0] * q[0] < 0 && p[1] !== q[1] && Math.abs(a) <= 4 && Math.abs(b) <= 4 && a !== b && a && b ? [p, q, x] : null
        })
        const on = (l: number[]): [[number, number], [number, number]] => { const xs = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((u) => Math.abs(at(l, u)) <= 4), k = xs.includes(0) && xs.includes(1) ? 0 : xs[0]; return [[k, at(l, k)], [k + 1, at(l, k + 1)]] }
        const [a, b] = [on(p), on(q)]
        return { q: `The picture shows the graphs of f and g. What is ${m(`(f ${o} g)(${N(x)})`)}?`, v: { o, x, a: at(p, x), b: at(q, x) } as unknown as Vals, num: work(o, at(p, x), at(q, x)), fig: grid({ lines: [{ a: a[0], b: a[1], name: 'f' }, { a: b[0], b: b[1], name: 'g' }] }, { kind: 'grid', x: [-5, 5], y: [-5, 5] }) }
      },
      tight: true,
      steps: (v, p) => [`Find each line’s height where x is ${N(v.x)}: f is at ${N(v.a)}, and g is at ${N(v.b)}.`, `Then f ${DO[str(p, 'o') as Op]} g: ${opLine(str(p, 'o') as Op, v.a, v.b)}`], slips: (v, p) => opSlips(str(p, 'o') as Op, v.a, v.b),
    },
    {
      kind: 'divide', at: [0, 0, 4], apart: true,
      make(r) {
        const g = r.bool() ? [r.int(2, 4), 0] : [1, 0], z = signed(r, 1, 8), f = line(r), two = r.bool(0.6), z2 = until(() => { const w = signed(r, 1, 8); return w !== z ? w : null }), rule = two ? times([1, -z], [1, -z2]) : [g[0], -g[0] * z]
        return two ? { q: `If ${fn('f', f)} and ${fn('g', rule)}, what x-values aren’t in the domain of ${m('(f/g)(x)')}? List every one.`, v: { z, z2, two: 1, f0: -f[1] / f[0], g: keep(rule) } as unknown as Vals, text: [z, z2].sort((a, b) => a - b).map(N).join(', '), form: 'set', letters: 'x' }
          : { q: `If ${fn('f', f)} and ${fn('g', rule)}, what x-value isn’t in the domain of ${m('(f/g)(x)')}?`, v: { z, two: 0, f0: -f[1] / f[0], g: keep(rule) } as unknown as Vals, num: z }
      },
      steps: (v, p) => [`${m('(f/g)(x)')} is f’s value divided by g’s, and nothing can be divided by 0.`, `So find where g is 0${v.two ? `. It factors: ${m(`(${shift(v.z)})(${shift(v.z2)})`)}` : `: ${m(poly(got(p, 'g')))}`}.`, v.two ? `Each factor is 0 at one x: ${m([v.z, v.z2].sort((a, b) => a - b).map(N).join(', '))}` : `That’s 0 when x is ${N(v.z)}`],
      slips: (v) => (v.two ? [[[-v.z, -v.z2].sort((a, b) => a - b).map(N).join(', '), 'Check the signs: put each one into g and see whether it comes to 0.'], [N(v.z), 'That’s one of them. The bottom has two factors, and each is 0 somewhere.']] : [[-v.z, 'Check the sign: put it into g and see whether it comes to 0.'], [v.f0, 'That’s where f is 0. 0 on top is fine. It’s the bottom that can’t be 0.'], [0, 'It’s fine for x to be 0 here. It’s g’s value that can’t be.']]),
    },
    {
      kind: 'make one', at: [0, 0, 5], told: true,
      make(r) {
        const i = r.int(0, MADE.length), hose = i === MADE.length, [a, b, c, what] = MADE[i] ?? [], k = r.int(4, 15), j = r.int(1, k - 2), s = hose ? r.int(2, 9) : r.int(10, 80), f = [k, 0], g = [j, s]
        if (hose) return { q: `A tank had leaked ${s} gallons before a hose went on. After x more minutes, the hose has put in ${m(`f(x) = ${poly(f)}`)} gallons, and in all the leak has let out ${m(`g(x) = ${poly(g)}`)} gallons. What expression in x, as simple as you can make it, gives the water gained since the leak began?`, v: { i, k, j, s }, text: poly([k - j, -s]), form: 'any', letters: 'x' }
        return { q: `${a} ${m(`f(x) = ${poly(f)}`)} ${b} ${m(`g(x) = ${poly(g)}`)} ${c}. What expression in x, as simple as you can make it, gives ${what}?`, v: { i, k, j, s }, text: poly([k - j, -s]), form: 'any', letters: 'x' }
      },
      steps: (v) => [`${v.i === 3 ? 'What’s gained is what goes in less what leaks out' : 'Profit is what comes in less what’s spent'}: ${m('f(x) − g(x)')}.`, `g is taken away whole, so it goes in parentheses: ${m(`${v.k}x − (${poly([v.j, v.s])})`)}.`, `The minus sign reaches both of its terms: ${m(`${v.k}x − ${v.j === 1 ? '' : v.j}x − ${v.s}`)}.`, `That’s ${m(poly([v.k - v.j, -v.s]))}`],
      slips: (v) => [[poly([v.k - v.j, v.s]), `The ${v.s} is part of what’s taken away, so it’s subtracted too.`], [poly([v.k + v.j, v.s]), 'That adds the two. One of them is taken away here.'], [poly([v.j - v.k, v.s]), 'That’s the other way round: what goes out less what comes in.']],
    },
  ])
/** Terms after others, each with its sign: " − 3x + 4". */
function signsOn(cs: P): string { const s = poly(cs); return cs.every((c) => !c) ? '' : s.startsWith('−') ? ` − ${s.slice(1)}` : ` + ${s}` }
/** g inside f. */
function composed(f: P, g: P): number[] { return f.reduce<number[]>((s, c) => plus(times(s, g), [c]), [0]).reduce<number[]>((out, c) => (out.length || c ? [...out, c] : out), []) }

// ---------- 12.06 Composing functions ----------

const PIECES: readonly (readonly [inner: string, outer: string, whole: string, swapped: string])[] = [
  ['3x + 1', 'x^2', '(3x + 1)^2', '3x^2 + 1'], ['x − 5', '√x', '√(x − 5)', '√x − 5'], ['x^2 + 4', '√x', '√(x^2 + 4)', '(√x)^2 + 4'], ['2x − 7', 'x^3', '(2x − 7)^3', '2x^3 − 7'], ['x + 6', '1/x', '1/(x + 6)', '1/x + 6'],
  ['x^2 − 3', '1/x', '1/(x^2 − 3)', '(1/x)^2 − 3'], ['5x', '2^x', '2^(5x)', '5·2^x'], ['x − 1', '3^x', '3^(x − 1)', '3^x − 1'], ['4x + 9', '√x', '√(4x + 9)', '4√x + 9'], ['x^2 + x', 'x^3', '(x^2 + x)^3', '(x^3)^2 + x^3'], ['7 − x', 'x^2', '(7 − x)^2', '7 − x^2'], ['x + 2', '5/x', '5/(x + 2)', '5/x + 2'],
]
const OFFS = [[10, 20], [5, 10], [15, 20], [20, 25], [10, 25], [5, 40], [20, 10]] as const

const S1206 = skill('ma.s12.06', 'Doing one function and then another, as one step.',
  'In `f(g(x))`, start inside. g works first, and what it gives goes into f. That’s one after the other, not multiplying. The order usually matters, as it does with socks and shoes. For one rule, put g’s whole rule wherever f has an x.', [
    {
      kind: 'inside first', at: [6, 0, 0], apart: true,
      make(r) {
        const f = line(r), g = r.bool() ? [1, 0, signed(r, 1, 6)] : line(r), swap = r.bool(), x = signed(r, 1, 4, 0.4), [a, b] = swap ? [g, f] : [f, g], mid = at(b, x), out = at(a, mid)
        return Math.abs(out) > 200 ? this.make!(r, 1) : { q: `If ${fn('f', f)} and ${fn('g', g)}, what is ${m(swap ? `g(f(${N(x)}))` : `f(g(${N(x)}))`)}?`, v: { f: keep(f), g: keep(g), swap: Number(swap), x, mid, out, other: at(b, at(a, x)), by: at(a, x) * mid } as unknown as Vals, num: out }
      },
      steps(v, p) { const [a, b, A, B] = v.swap ? ['g', 'f', got(p, 'g'), got(p, 'f')] as const : ['f', 'g', got(p, 'f'), got(p, 'g')] as const; return [`Start inside, with ${b}: ${m(`${putIn(B, v.x)} = ${N(v.mid)}`)}.`, `That’s what goes into ${a}: ${m(`${putIn(A, v.mid)} = ${N(v.out)}`)}`] },
      slips(v) { const [a, b] = v.swap ? ['g', 'f'] : ['f', 'g']; return [[v.other, `That does ${a} first. Start with the one inside, ${b}.`], [v.by, 'One function goes inside the other. They aren’t multiplied.'], [v.mid, `That’s what ${b} gives. It still has to go into ${a}.`]] },
    },
    {
      kind: 'table', at: [4, 3, 0], apart: true,
      make(r, tier) {
        const xs = [0, 1, 2, 3, 4], [f, g, i, swap] = until(() => { const f = r.shuffle(xs), g = r.shuffle(xs), i = r.int(0, 4), swap = r.bool(), [a, b] = swap ? [g, f] : [f, g]; return a[b[i]] !== b[a[i]] && a[b[i]] !== b[i] && b[i] !== i ? [f, g, i, swap] : null })
        const [a, b, n1, n2] = swap ? [g, f, 'g', 'f'] : [f, g, 'f', 'g'], twice = tier === 2 && r.bool()
        const v = { i, mid: b[i], out: a[b[i]], other: b[a[i]], direct: a[i], a: n1, b: n2, end: twice ? a[a[b[i]]] : -1 }
        return { q: `Use the table. What is ${m(twice ? `${n1}(${n1}(${n2}(${i})))` : `${n1}(${n2}(${i}))`)}?`, v: v as unknown as Vals, num: twice ? v.end : v.out, fig: { kind: 'table', rows: [{ name: 'x', cells: xs.map(N) }, { name: 'f', cells: f.map(N) }, { name: 'g', cells: g.map(N) }] } }
      },
      steps(v, p) { const [a, b] = [str(p, 'a'), str(p, 'b')]; return [`Start inside. Under x = ${v.i}, ${b} is ${v.mid}.`, `Now look up ${v.mid} along the top. Under it, ${a} is ${v.out}${v.end < 0 ? '' : '.'}`, ...(v.end < 0 ? [] : [`Once more: under ${v.out}, ${a} is ${v.end}`])] },
      slips(v, p) { const [a, b] = [str(p, 'a'), str(p, 'b')]; return [[v.mid, `That’s only the inside, what ${b} gives. Look that number up again.`], [v.other, `That starts with ${a}. The one inside goes first.`], [v.direct, `That’s ${a} at ${v.i}. What goes into ${a} is what ${b} gives.`], ...(v.end < 0 ? [] : [[v.out, 'There’s one more step: the outermost function.'] as Wrong])] },
    },
    {
      kind: 'one rule', at: [0, 6, 0], apart: true,
      make(r) {
        const square = r.bool(0.4), f = square ? [1, r.pick([0, signed(r, 1, 5)]), signed(r, 1, 9)] : line(r), g = square ? [1, signed(r, 1, 6)] : r.bool() ? [signed(r, 1, 3), 0, signed(r, 1, 7)] : line(r), t = composed(f, g)
        return { q: `If ${fn('f', f)} and ${fn('g', g)}, what is ${m('f(g(x))')} in simplest form?`, v: { f: keep(f), g: keep(g) } as unknown as Vals, text: poly(t), form: 'simplest', letters: 'x' }
      },
      steps(_, p) {
        const f = got(p, 'f'), g = got(p, 'g'), inner = `(${poly(g)})`, n = f.length - 1, put = f.flatMap((c, i) => (c ? [`${i ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : ''}${n - i ? `${Math.abs(c) === 1 ? '' : Math.abs(c)}${inner}${n - i > 1 ? `^${n - i}` : ''}` : Math.abs(c)}`] : [])).join('')
        const open = f.map((c, i) => Array.from({ length: n - i }).reduce<number[]>((s) => times(s, g), [c])).filter((q) => q.some((c) => c)).map((q, i) => (i ? signsOn(q) : poly(q))).join('')
        return [`Write f’s rule with g’s rule, in parentheses, in place of x: ${m(put)}.`, `Multiply out: ${m(open)}.`, `Put the parts that match together: ${m(poly(composed(f, g)))}`]
      },
      slips(_, p) { const f = got(p, 'f'), g = got(p, 'g'), half = f.length === 2 ? composed(f, g).map((c, i, all) => (i === all.length - 1 ? g.at(-1)! + f[1] : c)) : null; return [[poly(composed(g, f)), 'That’s g of f, with f inside. Here g is inside.'], [poly(times(f, g)), 'That multiplies them. g’s rule goes in where f has an x.'], ...(half ? [[poly(half), `The ${N(f[0])} multiplies every term of g’s rule, the last one too.`] as Wrong] : [[poly([1, 0, g[1] ** 2 + f[2]]), 'Squaring a sum gives a middle term too: twice the two parts multiplied.'] as Wrong])] },
    },
    {
      kind: 'take apart', at: [0, 0, 4],
      make(r) {
        const i = r.int(0, PIECES.length - 1), [g, f, whole, swapped] = PIECES[i], show = (a: string, b: string) => `f(x) is ${m(a)}, and g(x) is ${m(b)}`, rest = r.shuffle(PIECES.filter((_, j) => j !== i)), others = [...rest.filter((p) => p[1] === f), ...rest.filter((p) => p[1] !== f)].slice(0, 2)
        return { q: `Which two functions make ${m(`f(g(x)) = ${whole}`)}?`, v: { i, o: others.map((o) => o[2]).join(' ') } as unknown as Vals, right: { text: show(f, g), why: `Here g works first and gives ${m(g)}, and that goes into ${m(f)}.` }, wrong: [{ text: show(g, f), why: `Those are swapped. They make ${m(swapped)}.` }, ...others.map((o) => ({ text: show(o[1], o[0]), why: `Those make ${m(o[2])}.` }))] }
      },
      same: (v) => ['apart', v.i],
      steps: (v, p) => [`Think of putting in a number for x. What’s worked out first is ${m(PIECES[v.i][0])}, so that’s g.`, `What’s done to it after that is ${m(PIECES[v.i][1])}, so that’s f.`, `That’s ${choice(p)}`],
    },
    {
      kind: 'work back', at: [0, 0, 4], apart: true,
      make(r) {
        const [f, g, x] = until(() => { const f = [r.int(2, 6), signed(r, 1, 9)], g = [r.int(2, 6), signed(r, 1, 9)], x = signed(r, 1, 9, 0.35); return at(f, at(g, x)) !== 0 && Math.abs(at(f, at(g, x))) < 200 ? [f, g, x] : null }), mid = at(g, x), out = at(f, mid)
        return { q: `If ${fn('f', f)} and ${fn('g', g)}, for what x is ${m(`f(g(x)) = ${N(out)}`)}?`, v: { f: keep(f), g: keep(g), x, mid, out, other: (out - g[1]) / g[0] } as unknown as Vals, num: x }
      },
      steps(v, p) { const f = got(p, 'f'), g = got(p, 'g'); return [`Work back from the outside. f gave ${N(v.out)}. Undo f: ${undone(v.out, f[1])} = ${N(v.out - f[1])}.`, `${N(v.out - f[1])} ÷ ${f[0]} = ${N(v.mid)}, so g gave ${N(v.mid)}.`, `Undo g: ${undone(v.mid, g[1])} = ${N(v.mid - g[1])}.`, `${N(v.mid - g[1])} ÷ ${g[0]} = ${N(v.x)}`] },
      slips: (v) => [[v.mid, 'That’s what g gives. Undo g as well, to get back to x.'], [v.other, 'Undo the outside one first. f was the last to work.'], [v.out, 'That’s what comes out. The question asks what went in.']],
    },
    {
      kind: 'which order', at: [0, 0, 5], told: true,
      make(r) {
        const [off, pct] = r.pick(OFFS), price = r.int(5, 30) * 10, first = r.bool(), v = { off, pct, price, first: Number(first) }
        return { q: `A coupon takes $${off} off, and a sale takes ${pct}% off. On a price of x, those are ${m(`c(x) = x − ${off}`)} and ${m(`d(x) = ${S(frac100(100 - pct))}x`)}. An item costs $${price}, and the ${first ? 'sale' : 'coupon'} is taken first, then the ${first ? 'coupon' : 'sale'}. What does it come to, in dollars?`, v, num: first ? frac(price * (100 - pct) - off * 100, 100) : frac((price - off) * (100 - pct), 100) }
      },
      steps(v) { const k = S(frac100(100 - v.pct)), s = (c: number) => S(frac100(c)), one = v.price * (100 - v.pct), two = (v.price - v.off) * (100 - v.pct); return v.first ? [`The sale works first, so d is inside: ${m(`c(d(${v.price}))`)}.`, `The sale: ${k} × ${v.price} = ${s(one)}.`, `Then the coupon: ${s(one)} − ${v.off} = ${s(one - v.off * 100)}`] : [`The coupon works first, so c is inside: ${m(`d(c(${v.price}))`)}.`, `The coupon: ${v.price} − ${v.off} = ${v.price - v.off}.`, `Then the sale: ${k} × ${v.price - v.off} = ${s(two)}`] },
      slips(v) { const a = frac(v.price * (100 - v.pct) - v.off * 100, 100), b = frac((v.price - v.off) * (100 - v.pct), 100); return [[v.first ? b : a, `That takes the ${v.first ? 'coupon' : 'sale'} off first. The order changes the price.`], [frac((v.price - v.off) * v.pct, 100), `That’s how much ${v.pct}% is. The sale takes that much off.`]] },
    },
  ])
function frac100(c: number) { return { n: BigInt(c), s: 2 } }

// ---------- 12.07 Inverse functions ----------

/** (x − b)/a, as it's usually written: "(x + 7)/3", "x/3", "x − 4", "(1/2)x"... */
const back = (a: number, b: number): string => { const top = `x${and(-b)}`; return a === 1 ? top : a === -1 ? `−x${and(b)}` : a < 0 ? `${b ? `(${b < 0 ? `−${-b} − x` : `${b} − x`})` : '−x'}/${-a}` : `${b ? `(${top})` : 'x'}/${a}` }

/** Whether three places in a row on a graph are on one line, so that it doesn't turn at the middle one. */
const straight = (ps: readonly (readonly [number, number])[]): boolean => ps.slice(2).some(([x, y], i) => { const [[a, b], [c, d]] = [ps[i], ps[i + 1]]; return (c - a) * (y - b) === (d - b) * (x - a) })
/** The height of a graph in straight pieces, or nothing past its ends. */
const fAt = (ps: readonly (readonly [number, number])[], x: number): number | null => { const i = ps.findIndex(([u], k) => k > 0 && x >= ps[k - 1][0] && x <= u); if (i < 0) return null; const [[a, b], [c, d]] = [ps[i - 1], ps[i]]; return b + ((d - b) * (x - a)) / (c - a) }

const S1207 = skill('ma.s12.07', 'Working a function backward: from what came out to what went in.',
  '`f^(−1)` undoes f. If f takes 3 to 8, `f^(−1)` takes 8 back to 3. So its graph has every point with the two numbers swapped. To find its rule, undo f’s steps from the end. The last thing done is the first undone. The −1 here isn’t an exponent.', [
    {
      kind: 'swap', at: [6, 0, 0],
      make(r) {
        const [x, y] = until(() => { const x = signed(r, 0, 9), y = signed(r, 1, 12); return Math.abs(x) !== Math.abs(y) ? [x, y] : null }), w = r.int(0, 2)
        return w === 0 ? { q: `f has an inverse, and ${m(`f(${N(x)}) = ${N(y)}`)}. What is ${m(`f^(−1)(${N(y)})`)}?`, v: { x, y, w }, num: x } : w === 1 ? { q: `f has an inverse, and ${m(`f^(−1)(${N(y)}) = ${N(x)}`)}. What is ${m(`f(${N(x)})`)}?`, v: { x, y, w }, num: y }
          : { q: `The point ${m(pt(x, y))} is on the graph of f. What point must be on the graph of ${m('f^(−1)')}?`, v: { x, y, w }, ...pair(pt(y, x)) }
      },
      steps: (v) => (v.w === 2 ? [`The point says that f takes ${N(v.x)} to ${N(v.y)}.`, `The inverse takes ${N(v.y)} back to ${N(v.x)}, so the point is ${m(pt(v.y, v.x))}`] : v.w ? [`The inverse takes ${N(v.y)} back to ${N(v.x)}.`, `So f takes ${N(v.x)} to ${N(v.y)}`] : [`f takes ${N(v.x)} to ${N(v.y)}.`, `The inverse undoes that: it takes ${N(v.y)} back to ${N(v.x)}`]),
      slips: (v) => (v.w === 2 ? [[pt(-v.x, -v.y), 'An inverse swaps the two numbers. It doesn’t change their signs.'], [pt(v.x, -v.y), 'An inverse swaps what goes in and what comes out.'], [pt(-v.y, -v.x), 'The two are swapped, as they should be. Their signs stay.']] : [[frac(1, v.w ? v.x || 1 : v.y), 'The −1 isn’t an exponent here. It marks the function that undoes f.'], [v.w ? -v.x : -v.y, 'An inverse gives back what went in. It doesn’t change a sign.'], [v.w ? v.x : v.y, 'That’s what goes in. The question asks what comes out.']]),
    },
    {
      kind: 'graph', at: [3, 3, 0],
      make(r) {
        const [ps, i] = until(() => { const ys = r.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 4).sort((a, b) => a - b), xs = r.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 4).sort((a, b) => a - b), down = r.bool(), ps = xs.map((x, k): [number, number] => [x, down ? ys[3 - k] : ys[k]]), i = r.int(0, 3); return ps[i][0] !== ps[i][1] && ps.every(([x], k) => !k || x > ps[k - 1][0]) && !straight(ps) && fAt(ps, ps[i][1]) !== ps[i][0] ? [ps, i] : null })
        const h = ps.find(([x]) => x === ps[i][1])?.[1]
        return { q: `This is the graph of f. What is ${m(`f^(−1)(${N(ps[i][1])})`)}?`, v: { x: ps[i][0], y: ps[i][1], wrong: h ?? 99 }, num: ps[i][0], fig: grid({ runs: [{ at: ps, ends: ['dot', 'dot'] }] }, { kind: 'grid', x: [-5, 5], y: [-5, 5] }) }
      },
      steps: (v) => [`The inverse starts from what came out, so ${N(v.y)} is a height here, not an x.`, `Find the point on the graph at the height ${N(v.y)}: it’s ${m(pt(v.x, v.y))}.`, `Its x is what went in: ${N(v.x)}`],
      slips: (v) => [...(v.wrong !== 99 ? [[v.wrong, `That’s f at ${N(v.y)}. For the inverse, ${N(v.y)} is the height, and x is the answer.`] as Wrong] : []), [v.y, 'That’s what came out of f. The question asks for the x that gave it.'], [-v.x, 'Check which side of the y-axis the point is on.']],
    },
    {
      kind: 'its rule', at: [0, 6, 0],
      make(r) { const a = r.pick([2, 3, 4, 5, 6, 7, -1, -2, -3]), b = signed(r, 1, 12); return { q: `If ${fn('f', [a, b])}, what expression in x gives ${m('f^(−1)(x)')}?`, v: { a, b }, text: back(a, b), form: 'any', letters: 'x' } },
      steps: (v) => [`Say what f does to x, in order: ${v.a === -1 ? 'change its sign' : `multiply by ${N(v.a)}`}, then ${v.b < 0 ? `take away ${-v.b}` : `add ${v.b}`}.`, `Undo it from the end: ${v.b < 0 ? `add ${-v.b}` : `take away ${v.b}`}, which gives ${m(`x${and(-v.b)}`)}.`, v.a === -1 ? `Then change the sign: ${m(`−(x${and(-v.b)}) = ${back(v.a, v.b)}`)}` : `Then divide all of it by ${N(v.a)}: ${m(back(v.a, v.b))}`],
      slips: (v) => [[`(1/${v.a < 0 ? `(${N(v.a)})` : v.a})x${and(-v.b)}`, `All of ${m(`x${and(-v.b)}`)} is divided, not only the x. Undo the last step first.`], [back(v.a, -v.b), `The last thing f does is ${v.b < 0 ? 'take away' : 'add'} ${Math.abs(v.b)}, so its inverse has to ${v.b < 0 ? 'add it back' : 'take it away'}.`], [`1/(${poly([v.a, v.b])})`, 'That’s 1 over f. The −1 isn’t an exponent here. It marks the function that undoes f.'], [poly([-v.a, -v.b]), 'That changes f’s signs. To undo f, take its steps back one by one.']],
    },
    {
      kind: 'fraction', at: [0, 2, 4],
      make(r) { const a = r.pick([1, 1, 2, 3, 5]), c = until(() => { const c = r.int(2, 6); return gcd(a, c) === 1 ? c : null }), b = signed(r, 1, 9), whole = r.bool(), rule = whole ? `(${poly([a, b])})/${c}` : `(${a}/${c})x${and(b)}`; return { q: `If ${m(`f(x) = ${rule}`)}, what expression in x gives ${m('f^(−1)(x)')}?`, v: { a, b, c, whole: Number(whole) }, text: whole ? `${a === 1 ? `${c}x${and(-b)}` : `(${c}x${and(-b)})/${a}`}` : a === 1 ? `${c}(x${and(-b)})` : `(${c}(x${and(-b)}))/${a}`, form: 'any', letters: 'x' } },
      steps(v) {
        const x = `x${and(-v.b)}`, off = v.b < 0 ? `Add ${-v.b}` : `Take away ${v.b}`, does = v.b < 0 ? `take away ${-v.b}` : `add ${v.b}`
        return v.whole ? [`f’s steps, in order: ${v.a === 1 ? '' : `multiply by ${v.a}, `}${does}, divide by ${v.c}.`, `Undo them from the end. Multiply by ${v.c}: ${m(`${v.c}x`)}.`, v.a === 1 ? `${off}: ${m(`${v.c}x${and(-v.b)}`)}` : `${off}: ${m(`${v.c}x${and(-v.b)}`)}.`, ...(v.a === 1 ? [] : [`Divide all of it by ${v.a}: ${m(`(${v.c}x${and(-v.b)})/${v.a}`)}`])]
          : [`f’s steps, in order: multiply by ${m(`${v.a}/${v.c}`)}, then ${does}.`, `Undo them from the end. ${off}: ${m(x)}.`, `To undo multiplying by ${m(`${v.a}/${v.c}`)}, multiply by ${v.a === 1 ? v.c : `${v.c} and divide by ${v.a}`}: ${m(v.a === 1 ? `${v.c}(${x})` : `(${v.c}(${x}))/${v.a}`)}`]
      },
      slips(v) { const x = `x${and(-v.b)}`; return v.whole ? [[`(${v.c}(${x}))/${v.a}`, `The last thing f does is divide, so multiply by ${v.c} first. Then deal with the ${Math.abs(v.b)}.`], [`(${v.c}x${and(v.b)})/${v.a}`, 'Undo the adding or taking away with its opposite.']] : [[`(${v.c}x${and(-v.b)})/${v.a}`, `The ${Math.abs(v.b)} comes last in f, so undo it first, before multiplying.`], [`(${v.a}/${v.c})(${x})`, `Multiplying by ${m(`${v.a}/${v.c}`)} again doesn’t undo it. Turn the fraction over.`]] },
    },
    {
      kind: 'squares', at: [0, 0, 4],
      make(r) {
        const b = signed(r, 1, 9), up = r.bool()
        return up ? { q: `If ${m(`f(x) = x^2${and(b)}`)} for ${m('x ≥ 0')}, what expression in x gives ${m('f^(−1)(x)')}?`, v: { b, up: 1 }, text: `√(x${and(-b)})`, form: 'any', letters: 'x' } : { q: `If ${m(`f(x) = √(x${and(b)})`)}, what expression in x gives ${m('f^(−1)(x)')} for ${m('x ≥ 0')}?`, v: { b, up: 0 }, text: `x^2${and(-b)}`, form: 'any', letters: 'x' }
      },
      steps: (v) => { const off = v.b < 0 ? `add ${-v.b}` : `take away ${v.b}`; return v.up ? [`f squares x, then ${v.b < 0 ? `takes away ${-v.b}` : `adds ${v.b}`}.`, `Undo the last step first: ${off}, which gives ${m(`x${and(-v.b)}`)}.`, `Then undo the squaring with a square root of all of it: ${m(`√(x${and(-v.b)})`)}`, ] : [`f ${v.b < 0 ? `takes away ${-v.b}` : `adds ${v.b}`}, then takes the square root.`, `Undo the last step first: square it, which gives ${m('x^2')}.`, `Then ${off}: ${m(`x^2${and(-v.b)}`)}`] },
      slips: (v) => (v.up ? [[`√x${and(-v.b)}`, `The ${Math.abs(v.b)} was put on last, so it comes off first, before the root.`], [`√(x${and(v.b)})`, `Undo ${v.b < 0 ? 'taking away by adding' : 'adding by taking away'}.`], [`−√(x${and(-v.b)})`, 'What went into f was 0 or more, so the root is the positive one.']] : [[`(x${and(-v.b)})^2`, 'The root was taken last, so square first. Then deal with the number.'], [`x^2${and(v.b)}`, `Undo ${v.b < 0 ? 'taking away by adding' : 'adding by taking away'}.`]]),
    },
    {
      kind: 'no rule needed', at: [0, 0, 4], apart: true,
      make(r) {
        const x = r.int(-2, 3), a = r.int(1, 3), b = r.int(1, 6), three = r.bool(0.6), y = three ? a * x ** 3 + b * x : 0, k = signed(r, 0, 9), base = r.int(2, 3), e = r.int(1, 4)
        // An input that is also the answer would be right for someone who does nothing.
        if (three ? y + k === x : base ** e + k === e) return this.make!(r, 3)
        return three ? { q: `If ${m(`f(x) = ${poly([a, 0, b, k])}`)}, what is ${m(`f^(−1)(${N(y + k)})`)}?`, v: { x, y: y + k, a, b, k, three: 1 }, num: x } : { q: `If ${m(`f(x) = ${base}^x${and(k)}`)}, what is ${m(`f^(−1)(${N(base ** e + k)})`)}?`, v: { x: e, y: base ** e + k, a: base, k, b: 0, three: 0 }, num: e }
      },
      steps: (v) => ['There’s no need for the inverse’s rule. It asks which x gives that value.', `So look for an x where f comes to ${N(v.y)}. Try small whole numbers.`, `${v.three ? m(`${putIn([v.a, 0, v.b, v.k], v.x)} = ${N(v.y)}`) : m(`${v.a}^${v.x}${and(v.k)} = ${N(v.y)}`)}, so the answer is ${N(v.x)}`],
      slips: (v) => [[v.three ? v.a * v.y ** 3 + v.b * v.y + v.k : 0, `That puts ${N(v.y)} into f. It’s what comes out, and the question asks what went in.`], [-v.x, 'Check the sign: put it into f and see what comes out.'], [frac(1, v.y || 1), 'The −1 isn’t an exponent here. It marks the function that undoes f.']],
    },
    {
      kind: 'do they undo', at: [0, 0, 3],
      make(r) {
        const a = r.int(2, 6), b = signed(r, 1, 6) * (r.bool() ? a : 1), yes = r.bool(), whole = b % a === 0, right = whole ? `x/${a}${and(-b / a)}` : `(x${and(-b)})/${a}`, off = r.int(0, 2), wrong = off === 0 ? `x/${a}${and(-b)}` : off === 1 ? `(x${and(b)})/${a}` : `${a}x${and(-b)}`, x = r.int(1, 5), y = a * x + b
        const g = yes ? right : wrong, out = yes ? frac(x) : off === 0 ? frac(y - a * b, a) : off === 1 ? frac(y + b, a) : frac(a * y - b)
        return !yes && out.p === BigInt(x) * out.q ? this.make!(r, 3) : { q: `Are ${fn('f', [a, b])} and ${m(`g(x) = ${g}`)} inverses of each other?`, v: { a, b, x, y, yesno: Number(yes), out: N(out) } as unknown as Vals, yes }
      },
      steps: (v, p) => (v.yesno
        ? [`Undo f’s steps from the end. f multiplies by ${v.a}, then ${v.b < 0 ? `takes away ${-v.b}` : `adds ${v.b}`}.`, `So ${v.b < 0 ? `add ${-v.b}` : `take away ${v.b}`}, then divide by ${v.a}: ${m(`(x${and(-v.b)})/${v.a}`)}.`, ...(v.b % v.a === 0 ? [`Dividing each part by ${v.a}, that’s ${m(`x/${v.a}${and(-v.b / v.a)}`)}.`] : []), 'That’s g’s rule. So yes, they are.']
        : ['Try a number. If they’re inverses, g takes what f gives back to where it started.', `f takes ${v.x} to ${m(`${v.a}(${v.x})${and(v.b)} = ${N(v.y)}`)}.`, `g takes ${N(v.y)} to ${m(str(p, 'out'))}, not back to ${v.x}.`, 'One number that doesn’t come back is enough to say no.']),
    },
  ])

// ---------- 12.08 Domain restrictions ----------

const ray = (a: number, z: number): string => `x ${a > 0 ? '≥' : '≤'} ${N(z)}`
/** An interval in the notation answers use. */
const iv = (lo: number | null, loIn: boolean, hi: number | null, hiIn: boolean): string => `${loIn ? '[' : '('}${lo === null ? '−infinity' : N(lo)}, ${hi === null ? 'infinity' : N(hi)}${hiIn ? ']' : ')'}`

const S1208 = skill('ma.s12.08', 'Finding which numbers a function can’t take.',
  'A bottom can’t be 0, so leave out any x that makes it 0. A square root needs 0 or more under it, so solve for that. In interval notation, `[2, 5)` runs from 2, which counts, up to 5, which doesn’t. An end at infinity always gets a parenthesis.', [
    {
      kind: 'bottom', at: [5, 0, 0],
      make(r) { const a = r.pick([1, 1, 2, 3, 4]), z = signed(r, 1, 9), t = signed(r, 1, 9), top = r.bool() ? N(signed(r, 1, 9)) : `(x${and(t === -z ? t + 1 || 1 : t)})`, q = poly([a, -a * z]); return { q: `What value of x is not in the domain of ${m(`f(x) = ${top}/(${q})`)}?`, v: { a, z, t: top.startsWith('(') ? -(t === -z ? t + 1 || 1 : t) : 99 }, num: z } },
      steps: (v) => ['Nothing can be divided by 0, so find where the bottom is 0.', `${m(poly([v.a, -v.a * v.z]))} is 0 when ${v.a === 1 ? 'x' : m(`${v.a}x`)} is ${N(v.a * v.z)}${v.a === 1 ? '' : `, so divide by ${v.a}`}: ${N(v.z)}`],
      slips: (v) => [[-v.z, 'Check the sign: put it in, and see whether the bottom comes to 0.'], ...(v.t !== 99 ? [[v.t, 'That makes the top 0, and 0 on top is fine. It’s the bottom that can’t be 0.'] as Wrong] : []), [0, 'It’s fine for x to be 0. It’s the whole bottom that can’t be.'], [v.a * v.z, `That’s what ${m(`${v.a}x`)} has to be. Divide by ${v.a}.`]],
    },
    {
      kind: 'root', at: [5, 4, 0], apart: true,
      make(r, tier) { const a = tier === 1 ? r.pick([1, 1, 2, 3]) : r.pick([-1, -2, -3, -4, 2, 5]), z = signed(r, 0, 9); return { q: `What is the domain of ${m(`f(x) = √${a === 1 && !z ? 'x' : `(${a < 0 ? `${z ? `${N(-a * z)} − ` : '−'}${a === -1 ? '' : -a}x` : poly([a, -a * z])})`}`)}? Answer as an inequality, or say all real numbers.`, v: { a, z }, text: ray(a, z), form: 'interval-any', letters: 'x' } },
      steps(v) { const inside = v.a < 0 ? `${v.z ? `${N(-v.a * v.z)} − ` : '−'}${v.a === -1 ? '' : -v.a}x` : poly([v.a, -v.a * v.z]), k = -v.a * v.z; return ['A square root needs 0 or more under it.', ...(inside === 'x' ? [] : [`So solve ${m(`${inside} ≥ 0`)}.`]), ...(k && v.a !== 1 ? [`${k > 0 ? `Take ${k} from` : `Add ${-k} to`} both sides: ${m(`${term1(v.a)} ≥ ${N(-k)}`)}.`] : []), v.a === 1 ? `${k ? `${k > 0 ? `Take ${k} from` : `Add ${-k} to`} both sides: ` : 'So '}${m(ray(v.a, v.z))}` : `Divide by ${N(v.a)}${v.a < 0 ? '. That’s a negative, so ≥ turns into ≤' : ''}: ${m(ray(v.a, v.z))}`] },
      slips: (v) => [[ray(-v.a, v.z), v.a < 0 ? 'Dividing by a negative turns the sign around.' : 'Check a number on each side, to see which one has a square root.'], [`x ${v.a > 0 ? '>' : '<'} ${N(v.z)}`, `At ${N(v.z)} it’s the root of 0, and that’s fine: it’s 0.`], [ray(v.a, -v.z), 'Check the sign: put your end number in, and see whether it’s 0 under the root.'], ['x ≥ 0', 'It’s everything under the root that has to be 0 or more, not x alone.'], ['all real numbers', 'Try a number that makes what’s under the root negative.']],
    },
    {
      kind: 'two numbers', at: [0, 5, 0], apart: true,
      make(r) { const [p, q] = until(() => { const p = signed(r, 1, 8), q = signed(r, 1, 8); return p < q ? [p, q] : null }), t = until(() => { const t = signed(r, 1, 9); return t !== p && t !== q ? t : null }), top = r.bool() ? `(${shift(t)})` : N(r.int(1, 9)); return { q: `What values of x are not in the domain of ${m(`f(x) = ${top}/(${poly(times([1, -p], [1, -q]))})`)}? List every one.`, v: { p, q, t: top.startsWith('(') ? t : 99 }, text: `${N(p)}, ${N(q)}`, form: 'set', letters: 'x' } },
      steps: (v) => ['The bottom can’t be 0, so find where it is. Factor it first.', `Two numbers that multiply to ${N(v.p * v.q)} and add to ${N(-(v.p + v.q))} are ${N(-v.p)} and ${N(-v.q)}: ${m(`(${shift(v.p)})(${shift(v.q)})`)}.`, `Each factor is 0 at one x: ${m(`${N(v.p)}, ${N(v.q)}`)}`],
      slips: (v) => [[`${N(-v.q)}, ${N(-v.p)}`, 'Check the signs: a factor is 0 where x cancels its number.'], [N(v.p), 'There are two factors, and each is 0 somewhere.'], [N(v.q), 'There are two factors, and each is 0 somewhere.'], ...(v.t !== 99 ? [[[v.p, v.q, v.t].sort((a, b) => a - b).map(N).join(', '), `Leave out ${N(v.t)}. It makes only the top 0, and that’s fine.`] as Wrong] : [])],
    },
    {
      kind: 'notation', at: [0, 5, 0],
      make(r) {
        const [a, b] = until(() => { const a = signed(r, 0, 9), b = signed(r, 0, 9); return a < b - 1 ? [a, b] : null }), w = r.int(0, 3), [p, q] = [r.bool(), r.bool()], lt = (on: boolean) => (on ? '≤' : '<'), gt = (on: boolean) => (on ? '≥' : '>'), one = w === 1 ? r.bool() : false
        const v = { a, b, w, p: Number(p), q: Number(w === 0 && p ? false : q), one: Number(one) }
        const [said, text] = w === 0 ? [m(`${N(a)} ${lt(p)} x ${lt(!!v.q)} ${N(b)}`), iv(a, p, b, !!v.q)] : w === 1 ? (one ? [m(`x ${gt(p)} ${N(a)}`), iv(a, p, null, false)] : [m(`x ${lt(p)} ${N(b)}`), iv(null, false, b, p)]) : w === 2 ? [m(`x ${lt(p)} ${N(a)} or x ${gt(q)} ${N(b)}`), `${iv(null, false, a, p)} or ${iv(b, q, null, false)}`] : [`all real numbers but ${N(a)}`, `${iv(null, false, a, false)} or ${iv(a, false, null, false)}`]
        return { q: `Write ${said} in interval notation.`, v, text, form: 'span', letters: 'x' }
      },
      steps(v, p) {
        const end = (x: number, on: number | boolean) => `${N(x)} ${on ? 'counts, so that end is square' : 'doesn’t count, so that end is round'}`, last = m((p.answer as { text: string }).text)
        return v.w === 0 ? [`It runs from ${N(v.a)} to ${N(v.b)}.`, `Each end needs a mark. ${end(v.a, v.p)}, and ${end(v.b, v.q)}: ${last}`] : v.w === 1 ? [v.one ? `It starts at ${N(v.a)} and never ends, so it goes to infinity.` : `It never starts, so it comes from negative infinity, and stops at ${N(v.b)}.`, `${end(v.one ? v.a : v.b, v.p)}. An end at infinity is always round: ${last}`] : v.w === 2 ? [`There are two pieces: up to ${N(v.a)}, and from ${N(v.b)} on.`, `${end(v.a, v.p)}, and ${end(v.b, v.q)}.`, `Join the two pieces with the union sign: ${last}`] : [`Taking out one number leaves two pieces, one on each side of ${N(v.a)}.`, `${N(v.a)} doesn’t count in either, so both of those ends are round. Join them with the union sign: ${last}`]
      },
      slips(v) { const no = (on: number) => !on; return v.w === 0 ? [[iv(v.a, no(v.p), v.b, no(v.q)), 'Those are the wrong way round: a square one means the end counts.'], [iv(v.a, false, v.b, false), 'Check each end: a sign with a line under it means the end counts.'], [iv(v.a, true, v.b, true), 'Check each end: a sign with no line under it means the end doesn’t count.']] : v.w === 1 ? [[v.one ? iv(v.a, no(v.p), null, false) : iv(null, false, v.b, no(v.p)), 'Check whether the end counts: square when it does, round when it doesn’t.'], [v.one ? iv(null, false, v.a, !!v.p) : iv(v.b, !!v.p, null, false), 'That goes the other way from the end.']] : v.w === 2 ? [[iv(v.a, !!v.p, v.b, !!v.q), 'That’s between the two numbers. These are the parts outside them.'], [iv(null, false, v.a, !!v.p), 'That’s one piece. There’s another on the other side.']] : [[iv(null, false, null, false), `That has ${N(v.a)} in it.`]] },
    },
    {
      kind: 'both', at: [0, 0, 6],
      make(r) { const [a, z] = until(() => { const a = signed(r, 0, 7), z = signed(r, 1, 9); return z > a + 1 || (z < a && r.bool(0.4)) ? [a, z] : null }), low = r.bool(0.3); return low ? { q: `What is the domain of ${m(`f(x) = ${r.int(1, 9)}/√(${shift(a)})`)}? Write it in interval notation.`, v: { a, z, low: 1 }, text: iv(a, false, null, false), form: 'span', letters: 'x' } : { q: `What is the domain of ${m(`f(x) = √(${shift(a)})/(${shift(z)})`)}? Write it in interval notation.`, v: { a, z, low: 0 }, text: z > a ? `${iv(a, true, z, false)} or ${iv(z, false, null, false)}` : iv(a, true, null, false), form: 'span', letters: 'x' } },
      steps(v, p) { const last = m((p.answer as { text: string }).text); return [`The root needs 0 or more under it, so x is ${N(v.a)} or more.`, v.low ? `Here the root is on the bottom, and it can’t be 0 either. So ${N(v.a)} itself is out.` : v.z > v.a ? `The bottom can’t be 0, so ${N(v.z)} is out as well.` : `The bottom is 0 at ${N(v.z)}, but that’s already ruled out.`, `What’s left: ${last}`] },
      slips: (v) => (v.low ? [[iv(v.a, true, null, false), `At ${N(v.a)} the bottom is 0.`], [iv(null, false, v.a, false), 'Check a number on each side, to see which gives something positive under the root.']] : [[iv(v.a, true, null, false), `At ${N(v.z)} the bottom is 0.`], [v.z > v.a ? `${iv(v.a, false, v.z, false)} or ${iv(v.z, false, null, false)}` : iv(v.a, false, null, false), `At ${N(v.a)} it’s the root of 0, which is 0, and that’s fine on top.`], [`${iv(null, false, v.z, false)} or ${iv(v.z, false, null, false)}`, 'That deals with the bottom. The root rules numbers out too.'], ...(v.z > v.a ? [[iv(v.a, true, v.z, false), `The domain goes on past ${N(v.z)}, too.`] as Wrong] : [])]),
    },
    {
      kind: 'whose domain', at: [0, 0, 5],
      make(r) {
        const z = signed(r, 1, 9), w = r.int(0, 3), rules = [`1/(${shift(z)})`, `√(${shift(z)})`, `1/√(${shift(z)})`, `√(${z < 0 ? `−${-z}` : z} − x)`, `(${shift(z)})/(x^2 + 1)`]
        const sets = [`${iv(null, false, z, false)} or ${iv(z, false, null, false)}`, iv(z, true, null, false), iv(z, false, null, false), iv(null, false, z, true)]
        const why = [`Its bottom is 0 at ${N(z)} and nowhere else.`, `Under its root there’s 0 or more from ${N(z)} on.`, `Below ${N(z)} there’s a negative under the root, and at ${N(z)} the bottom is 0.`, `Under its root there’s 0 or more up to ${N(z)}.`, `Its bottom is never 0, so it takes every number. 0 on top is fine.`]
        const rest = r.shuffle([0, 1, 2, 3, 4].filter((k) => k !== w)).slice(0, 3)
        return { q: `Which function has the domain ${m(sets[w])}?`, v: { z, w, o: rest.join('') } as unknown as Vals, right: { text: m(rules[w]), why: why[w] }, wrong: texts(rest.map((k) => [m(rules[k]), why[k]])) }
      },
      steps: (v, p) => [
        v.w === 0 ? `The domain leaves out ${N(v.z)} and nothing else. A bottom that’s 0 there does that.` : `The domain ${v.w === 3 ? `stops at ${N(v.z)}` : `starts at ${N(v.z)}`}, so there’s a root with 0 under it there.`,
        ...(v.w === 0 ? [] : [v.w === 2 ? `${N(v.z)} itself is left out, so the root is on the bottom, where 0 isn’t allowed.` : `${N(v.z)} itself is in, so the root isn’t on the bottom.`]), `That’s ${choice(p)}`,
      ],
    },
  ])
const term1 = (a: number): string => (a === 1 ? 'x' : a === -1 ? '−x' : `${N(a)}x`)

export const RULE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s12.05': S1205, 'ma.s12.06': S1206, 'ma.s12.07': S1207, 'ma.s12.08': S1208 }
