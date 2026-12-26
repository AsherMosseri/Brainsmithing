// Strand 14, one polynomial over another: simplifying, multiplying, adding,
// fractions inside fractions, equations, and what their graphs do.

import { N, pt, skill, solveLine, type FullMaker } from '../geo/kit.ts'
import { picture, smallWidth, TALL } from '../../../../diagram/draw.ts'
import { NO_SOLUTION } from '../../alg/expr.ts'
import { bin, br, distinct, divide, either, facs, flat, frac, fromRoots, gcd, keep, listed, m, numbersOf, nz, oneOf, plane, plus, poly, sum, textOf, times, until, upright, valueOf, words, type Fault, type Grid, type P, type R, type Vals, type Wrong } from './kit.ts'

/** One thing over another, in parentheses where it needs them. */
const bar = (a: string, b: string): string => { const w = (s: string) => (/^(\d+|[a-z](\^\d)?|\([^()]*\))$/.test(s) ? s : br(s)); return b === '1' ? a : `${w(a)}/${w(b)}` }
/** A number times factors: "3(x + 1)", "x − 2", "5". */
const made = (k: number, roots: readonly number[]): string => (!roots.length ? String(k) : k === 1 && roots.length === 1 ? poly([1, -roots[0]]) : `${k === 1 ? '' : k}${facs(roots)}`)
/** What's left of two lists of roots when the ones in both are taken out. */
function cancel(top: readonly number[], low: readonly number[]): { top: number[]; low: number[]; gone: number[] } {
  const a = [...top], b: number[] = [], gone: number[] = []
  for (const x of low) { const i = a.indexOf(x); if (i < 0) b.push(x); else { a.splice(i, 1); gone.push(x) } }
  return { top: a, low: b, gone }
}
/** A fraction from its number on top and below and its roots, in lowest terms, its sign in front. */
function lowest(k: number, top: readonly number[], d: number, low: readonly number[]): string {
  const g = gcd(k, d) * Math.sign(d), c = cancel(top, low), s = k / g < 0 ? '−' : '', up = made(Math.abs(k / g), c.top), down = made(Math.abs(d / g), c.low)
  return `${s}${s && down === '1' && c.top.length && Math.abs(k / g) === 1 ? facs(c.top) : bar(up, down)}`
}
const named = (rs: readonly number[]): string => words([...new Set(rs)].map((x) => m(x ? poly([1, -x]) : 'x')))
const NOT = (rs: readonly number[]): string => `Remember, x still can’t be ${words([...new Set(rs)].map(N)).replace(' and ', ' or ')}, where the bottom was 0.`
const factorLine = (what: string, p: P, k: number, roots: readonly number[]): string[] => { const s = made(k, roots), t = poly(p); return t === s || t === s.replace(/^\((.+)\)$/, '$1') ? [] : [`Factor the ${what}: ${m(`${t} = ${roots.length === 1 && k === 1 ? facs(roots) : s}`)}.`] }

// ---------- 14.01 Simplifying rational expressions ----------

/** Something that looks as if it cancels, what someone would say it is, and whether that's right. */
const LOOKS: readonly ((a: number, b: number) => readonly [expr: string, says: string, ok: boolean, why: string, lines: readonly string[]])[] = [
  (a) => [`(x + ${a})/${a}`, 'x', false, '', [`${a} isn’t a factor of the top, only one of the things added there.`, `Try 0 for x: the first is ${a} ÷ ${a} = 1, and the second is 0.`]],
  (a) => [`(${a}x + ${a})/${a}`, 'x + 1', true, '', [`Factor the top: ${m(`${a}x + ${a} = ${a}(x + 1)`)}.`, `Now ${a} is a factor of both, so it cancels.`]],
  (a, b) => [`(x + ${a})/(x + ${b})`, `${a}/${b}`, false, '', ['x isn’t a factor of either one. It’s added, so it doesn’t cancel.', `Try 1 for x: the first is ${m(`${a + 1}/${b + 1}`)}.`]],
  (a) => [`(x^2 + ${a * a})/(x + ${a})`, `x + ${a}`, false, '', [`Multiply back: ${m(`(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}`)}.`, 'That has a middle term, and the top doesn’t.']],
  (a) => [`(x^2 − ${a * a})/(x + ${a})`, `x − ${a}`, true, '', [`The top is a difference of squares: ${m(`x^2 − ${a * a} = (x + ${a})(x − ${a})`)}.`, `${m(`x + ${a}`)} is a factor of both, so it cancels.`]],
  (a) => [`(x + ${a})/(x^2 + ${a}x)`, '1/x', true, '', [`Factor the bottom: ${m(`x^2 + ${a}x = x(x + ${a})`)}.`, `${m(`x + ${a}`)} is a factor of both. When it cancels from the top, a 1 is left.`]],
]
const S1401 = skill('ma.s14.01',
  'Making a fraction with x on the bottom as small as it goes.',
  'Only factors cancel: things that multiply the whole top and the whole bottom. In `(x + 6)/6`, 6 is added, so nothing cancels. So factor both first, and then cancel what they share. x still can’t be a number that made the first bottom 0, even if that factor is gone.',
  [
    {
      kind: 'one factor in both', at: [5, 0, 0],
      make: (r) => until(() => { const s = nz(r, 1, 9), t = nz(r, 1, 9), k = r.int(1, 5), x = k === 1 || r.bool(0.3), top = x ? [0, s] : [s], low = [s, t]; return s !== t && (x || k > 1) ? { q: `Simplify ${m(bar(poly(fromRoots(top, k)), poly(fromRoots(low))))}.`, v: { top: keep(top), low: keep(low), k, d: 1 }, text: lowest(k, top, 1, low), form: 'rational' } : null }),
      steps: (v) => cancelSteps(v), slips: (v) => cancelSlips(v),
    },
    {
      kind: 'what x can’t be', at: [4, 0, 0],
      make: (r) => until(() => { const [a, b] = distinct(r, 2, () => r.int(-8, 8)), c = r.bool(0.6) ? a : r.int(-8, 8); return a + b ? { q: `What numbers can x not be in ${m(bar(poly([1, -c]), poly(fromRoots([a, b]))))}? List every one.`, v: { a, b, c }, text: listed([a, b]), form: 'set' } : null }),
      steps: (v) => ['Nothing can be divided by 0, so find what makes the bottom 0.', `Factor it: ${m(`${poly(fromRoots([v.a, v.b]))} = ${facs([v.a, v.b])}`)}.`, ...(v.c === v.a ? [`${m(poly([1, -v.a]))} cancels, but the bottom is still 0 there to begin with.`] : []), `So it can’t be either of these: ${m(listed([v.a, v.b]))}`],
      slips: (v): Wrong[] => [[N(v.b), v.c === v.a ? `A factor that cancels still counts: the bottom is 0 when x is ${N(v.a)} too.` : 'The bottom has another factor.'], [N(v.a), 'The bottom has another factor.'], [listed([-v.a, -v.b]), 'Those have the opposite signs. Each one has to make a factor 0.'], [listed([v.a, v.b, v.c]), 'The top can be 0. It’s the bottom that can’t.'], [N(v.c), 'The top can be 0. It’s the bottom that can’t.']],
    },
    {
      kind: 'does it cancel', at: [3, 0, 0],
      make: (r) => { const i = r.int(0, LOOKS.length - 1), [a, b] = distinct(r, 2, () => r.int(2, 9)), [e, s, ok] = LOOKS[i](a, b); return { q: `Does ${m(e)} simplify to ${m(s)}?`, v: { i, a, b }, yes: ok } },
      steps: (v) => { const [, , ok, , lines] = LOOKS[v.i](v.a, v.b); return [...lines, ok ? 'So they’re the same: yes' : 'So they’re not the same: no'] },
    },
    {
      kind: 'factor both', at: [0, 6, 0],
      make: (r) => until(() => { const s = nz(r, 1, 8), a = nz(r, 1, 8), b = nz(r, 1, 8); return new Set([s, a, b]).size === 3 && s + a && s + b ? { q: `Simplify ${m(bar(poly(fromRoots([s, a])), poly(fromRoots([s, b]))))}.`, v: { top: keep([s, a]), low: keep([s, b]), k: 1, d: 1 }, text: lowest(1, [s, a], 1, [s, b]), form: 'rational' } : null }),
      steps: (v) => cancelSteps(v), slips: (v) => cancelSlips(v),
    },
    {
      kind: 'the other way round', at: [0, 4, 0],
      make: (r) => until(() => { const s = nz(r, 1, 9), b = nz(r, 1, 9), k = r.int(1, 4); return s !== b && s > 0 ? { q: `Simplify ${m(bar(`${k * s} − ${k === 1 ? '' : k}x`, poly(fromRoots([s, b]))))}.`, v: { s, b, k }, text: lowest(-k, [], 1, [b]), form: 'rational' } : null }),
      steps: (v) => [`Factor the bottom: ${m(`${poly(fromRoots([v.s, v.b]))} = ${facs([v.s, v.b])}`)}.`, `${v.k === 1 ? `The top is the same as ${m(poly([1, -v.s]))}` : `The top has ${m(poly([1, -v.s]))} in it`}, the other way round. Take out ${N(-v.k)}: ${m(`${v.k * v.s} − ${v.k === 1 ? '' : v.k}x = −${v.k === 1 ? '' : v.k}${bin(1, -v.s)}`)}.`, `Cancel ${m(poly([1, -v.s]))}, and the minus stays: ${m(lowest(-v.k, [], 1, [v.b]))}`],
      slips: (v): Wrong[] => [[lowest(v.k, [], 1, [v.b]), `${m(`${v.s} − x`)} and ${m(`x − ${v.s}`)} are opposites, so they cancel to −1.`], [lowest(-v.k, [], 1, [-v.b]), 'Check the sign in the factor that’s left.'], [lowest(-v.k, [v.b], 1, []), 'What’s left of the bottom stays on the bottom.']],
    },
    {
      kind: 'a number in front', at: [0, 0, 5],
      make: (r) => until(() => { const k = r.int(2, 4), b = nz(r, 1, 5), s = nz(r, 1, 6), t = nz(r, 1, 6), top = times([k, b], [1, -s]), low = r.bool(0.35) ? times([k, b], [k, -b]) : times([k, b], [1, -t]), sq = low[0] === k * k; return gcd(k, b) === 1 && s !== t && top[1] ? { q: `Simplify ${m(bar(poly(top), poly(low)))}.`, v: { k, b, s, t, sq: Number(sq) }, text: bar(poly([1, -s]), sq ? poly([k, -b]) : poly([1, -t])), form: 'rational' } : null }),
      steps: (v) => { const low = v.sq ? [v.k, -v.b] : [1, -v.t]; return [`Factor the top: ${m(`${poly(times([v.k, v.b], [1, -v.s]))} = ${bin(v.k, v.b)}${bin(1, -v.s)}`)}.`, `Factor the bottom: ${m(`${poly(times([v.k, v.b], low))} = ${bin(v.k, v.b)}${br(poly(low))}`)}.`, `Cancel ${m(poly([v.k, v.b]))}, which is in both: ${m(bar(poly([1, -v.s]), poly(low)))}`] },
      slips: (v): Wrong[] => { const low = v.sq ? [v.k, -v.b] : [1, -v.t]; return [[bar(poly([1, v.s]), poly(low)), 'Check the sign in the top’s factor.'], [bar(poly([1, -v.s]), poly([low[0], -low[1]])), 'Check the sign in the bottom’s factor.'], [bar(poly(low), poly([1, -v.s])), 'That’s upside down.']] },
    },
    {
      kind: 'three factors', at: [0, 0, 5],
      make: (r) => until(() => { const a = nz(r, 1, 5), s = r.pick([a, -a]), b = nz(r, 1, 7), k = r.int(1, 3), top = [0, a, -a], low = r.bool() ? [s, b] : [0, s, b]; return Math.abs(b) !== Math.abs(a) ? { q: `Simplify ${m(bar(poly(fromRoots(top, k)), poly(fromRoots(low))))}.`, v: { top: keep(top), low: keep(low), k, d: 1 }, text: lowest(k, top, 1, low), form: 'rational' } : null }),
      steps: (v) => cancelSteps(v), slips: (v) => cancelSlips(v),
    },
  ])
function cancelSteps(v: Vals): string[] {
  const top = numbersOf(v, 'top'), low = numbersOf(v, 'low'), c = cancel(top, low)
  return [...factorLine('top', fromRoots(top, v.k), v.k, top), ...factorLine('bottom', fromRoots(low, v.d), v.d, low), NOT(low), `Cancel ${named(c.gone)}, which multiplies both: ${m(lowest(v.k, top, v.d, low))}`]
}
function cancelSlips(v: Vals): Wrong[] {
  const top = numbersOf(v, 'top'), low = numbersOf(v, 'low'), c = cancel(top, low)
  const out: Wrong[] = [[lowest(v.k, top.map((x) => -x), v.d, low.map((x) => -x)), 'The signs in the factors are the wrong way round.']]
  if (c.low.length) out.push([lowest(v.k, c.low, v.d, c.top), 'That’s upside down.'])
  if (v.k > 1) out.push([lowest(1, top, 1, low), `The ${v.k} is a factor of the top, and nothing cancels it.`])
  if (c.top.length && c.low.length) out.push([N(v.k), 'What’s left isn’t the same on the top and the bottom, so it doesn’t cancel.'])
  return out
}

// ---------- 14.02 Multiplying and dividing rational expressions ----------

/** Two fractions, each as numbers and roots on its top and bottom. */
interface Side { k: number; top: number[]; d: number; low: number[] }
const shown = (s: Side): string => bar(poly(fromRoots(s.top, s.k)), poly(fromRoots(s.low, s.d)))
const flipped = (s: Side): Side => ({ k: s.d, top: s.low, d: s.k, low: s.top })
const joined = (xs: readonly Side[]): Side => ({ k: xs.reduce((p, x) => p * x.k, 1), top: xs.flatMap((x) => x.top), d: xs.reduce((p, x) => p * x.d, 1), low: xs.flatMap((x) => x.low) })
const text = (s: Side): string => lowest(s.k, s.top, s.d, s.low)
const pack = (xs: readonly Side[]) => ({ n: xs.length, ...Object.fromEntries(xs.flatMap((x, i) => [[`k${i}`, x.k], [`d${i}`, x.d], [`t${i}`, keep(x.top)], [`l${i}`, keep(x.low)]])) })
const unpack = (v: Vals): Side[] => Array.from({ length: v.n }, (_, i) => ({ k: v[`k${i}`], d: v[`d${i}`], top: numbersOf(v, `t${i}`), low: numbersOf(v, `l${i}`) }))
/** Whether something can be said about each part: at most two factors, and numbers that aren't big. */
const tidy = (s: Side): boolean => s.top.length < 3 && s.low.length < 3 && [...fromRoots(s.top, s.k), ...fromRoots(s.low, s.d)].every((c) => Math.abs(c) <= 60) && !cancel(s.top, s.low).gone.length && gcd(s.k, s.d) === 1
const inFactors = (s: Side): string => bar(made(s.k, s.top), made(s.d, s.low))
function multiplySteps(xs: readonly Side[], over: boolean): string[] {
  const ys = over ? [xs[0], flipped(xs[1]), ...xs.slice(2)] : xs, all = joined(ys), gone = cancel(all.top, all.low).gone, before = xs.map(shown).join(over ? ' ÷ ' : ' · '), turned = ys.map(shown).join(' · '), after = ys.map(inFactors).join(' · ')
  return [...(over ? [`Dividing is multiplying by the second one upside down: ${m(turned)}.`] : []), ...(after === (over ? turned : before) ? [] : [`Factor everything: ${m(after)}.`]), 'It’s one big fraction now, so a factor on any top cancels one like it on any bottom.', `Cancel ${words([...[...new Set(gone)].map((x) => m(x ? poly([1, -x]) : 'x')), ...(gcd(all.k, all.d) > 1 ? ['the numbers'] : [])])}: ${m(text(all))}`]
}
function multiplySlips(xs: readonly Side[], over: boolean): Wrong[] {
  const right = joined(over ? [xs[0], flipped(xs[1]), ...xs.slice(2)] : xs), other = joined(over ? xs : [xs[0], flipped(xs[1]), ...xs.slice(2)])
  return [[text(other), over ? 'The second fraction has to be turned upside down.' : 'This is multiplying, so neither one is turned upside down.'], ...(over ? [[text(joined([flipped(xs[0]), xs[1]])), 'It’s the second fraction that gets turned upside down, not the first.'] as Wrong] : [[text(flipped(right)), 'That’s upside down.'] as Wrong]), [text({ ...right, top: right.top.map((x) => -x), low: right.low.map((x) => -x) }), 'The signs in the factors are the wrong way round.'], ...(right.k * right.d > 1 ? [[text({ ...right, k: 1, d: 1 }), 'Keep the numbers in front too.'] as Wrong] : [])]
}
const way2 = (kind: string, at: [number, number, number], make: (r: R) => { xs: Side[]; over: boolean } | null, most = 26) => ({
  kind, at,
  make: (r: R) => until(() => { const got = make(r); if (!got || !got.xs.every(tidy)) return null; const { xs, over } = got, all = joined(over ? [xs[0], flipped(xs[1])] : xs), q = `Simplify ${m(xs.map(shown).join(over ? ' ÷ ' : ' · '))}.`; return cancel(all.top, all.low).gone.length && text(all).length < most ? { q, v: { ...pack(xs), over: Number(over) }, text: text(all), form: 'rational' as const } : null }),
  steps: (v: Vals) => multiplySteps(unpack(v), !!v.over),
  slips: (v: Vals) => multiplySlips(unpack(v), !!v.over),
})
const easy = (r: R, over: boolean) => { const s = nz(r, 1, 7), t = nz(r, 1, 7), k = r.pick([1, 1, 2, 3]), d = k > 1 ? 1 : r.int(1, 4), a: Side = { k, top: r.bool() ? [0, s] : [s], d: 1, low: [t] }, b: Side = { k: d, top: r.bool() ? [t] : [t, s], d: r.pick([1, 2, 3]), low: r.bool() ? [0, 0] : [s] }; return s !== t && k + d > 2 ? { xs: [a, over ? flipped(b) : b], over } : null }
const S1402 = skill('ma.s14.02',
  'Multiplying and dividing fractions that have x in them.',
  'It’s the same as with number fractions: tops times tops, bottoms times bottoms. But don’t multiply it out. Factor everything first, and cancel any factor that’s on a top and on a bottom. To divide, turn the second fraction upside down and multiply.',
  [
    way2('multiply', [5, 0, 0], (r) => easy(r, false)),
    way2('divide', [5, 0, 0], (r) => easy(r, true)),
    way2('factor all four', [0, 1, 0], (r) => { const [a, b, c, d, e, f] = distinct(r, 6, () => nz(r, 1, 7)), over = r.bool(), one: Side = { k: 1, top: [a, b], d: 1, low: [c, d] }, two: Side = { k: 1, top: [c, e], d: 1, low: [a, f] }; return { xs: [one, over ? flipped(two) : two], over } }, 34),
    way2('three of them', [0, 0, 4], (r) => { const [a, b, c, d] = distinct(r, 4, () => nz(r, 1, 6)); return { xs: r.shuffle([{ k: 1, top: [a, b], d: 1, low: [c] }, { k: r.int(1, 3), top: [c], d: 1, low: [a, d] }, { k: 1, top: [d], d: r.pick([1, 2, 5]), low: r.bool() ? [0] : [b, 0] }]), over: false } }),
    {
      kind: 'what x can’t be', at: [0, 0, 4],
      make: (r) => until(() => { const [a, b, c, d] = distinct(r, 4, () => r.int(-7, 7)), one: Side = { k: 1, top: [a], d: 1, low: [b] }, two: Side = { k: 1, top: [c], d: 1, low: [d] }; return { q: `What numbers can x not be in ${m(`${shown(one)} ÷ ${br(shown(two))}`)}? List every one.`, v: { a, b, c, d }, text: listed([b, c, d]), form: 'set' } }),
      steps: (v) => [`Neither bottom can be 0, so x can’t be ${N(v.b)} or ${N(v.d)}.`, `The second fraction is what you divide by, so it can’t be 0 either. It’s 0 when its top is: when x is ${N(v.c)}.`, `So there are three: ${m(listed([v.b, v.c, v.d]))}`],
      slips: (v): Wrong[] => [[listed([v.b, v.d]), 'You can’t divide by 0, so the second fraction’s top can’t be 0 either.'], [listed([v.b, v.c]), 'The second fraction’s bottom counts before it’s turned upside down.'], [listed([v.a, v.b, v.c, v.d]), 'The first fraction’s top can be 0. The answer is 0 then.'], [listed([-v.b, -v.c, -v.d]), 'Those have the opposite signs.']],
    },
  ])

// ---------- 14.03 Adding and subtracting rational expressions ----------

/** A top over roots, with every root of the bottom that's one of the top's taken out. */
function reduce(top: P, low: readonly number[]): { top: number[]; low: number[]; gone: number[] } {
  let t = [...top]
  const left: number[] = [], gone: number[] = []
  while (t.length > 1 && !t[0]) t = t.slice(1)
  for (const x of low) if (t.length > 1 && valueOf(t, x) === 0) { t = divide(t, [1, -x]).q; gone.push(x) } else left.push(x)
  return { top: t, low: left, gone }
}
/** One number keeps its minus in front of the fraction; a longer top keeps it inside. */
const over = (top: P, low: readonly number[]): string => { const s = top[0] < 0 && top.length === 1 ? '−' : '', t = top.map((c) => (s ? -c : c)); return !low.length ? poly(top) : `${s}${bar(poly(t), low.length === 1 ? poly([1, -low[0]]) : facs(low))}` }
const answerOf = (top: P, low: readonly number[]): string => { const c = reduce(top, low); return over(c.top, c.low) }
/** a/(…) and b/(…) put together: what each top is multiplied by, and the sum. */
interface Pair { a: number[]; A: number[]; b: number[]; B: number[]; s: 1 | -1 }
const common = (A: readonly number[], B: readonly number[]): number[] => [...A, ...cancel(B, A).top]
const combine = (p: Pair) => { const low = common(p.A, p.B), ua = cancel(low, p.A).top, ub = cancel(low, p.B).top, x = times(p.a, fromRoots(ua)), y = times(p.b, fromRoots(ub)); return { low, ua, ub, x, y, top: plus(x, y, p.s) } }
const packed = (p: Pair) => ({ a: keep(p.a), A: keep(p.A), b: keep(p.b), B: keep(p.B), s: p.s })
const pairIn = (v: Vals): Pair => ({ a: numbersOf(v, 'a'), A: numbersOf(v, 'A'), b: numbersOf(v, 'b'), B: numbersOf(v, 'B'), s: v.s as 1 | -1 })
const lowText = (xs: readonly number[]) => poly(fromRoots(xs))
const pairText = (p: Pair): string => `${p.A.length ? bar(poly(p.a), lowText(p.A)) : poly(p.a)} ${p.s > 0 ? '+' : '−'} ${bar(poly(p.b), lowText(p.B))}`
/** A top times the factors it was missing, with a dot where they'd run together. */
const onto = (top: P, by: readonly number[]): string => { const t = poly(top), one = top.length === 1 || t === 'x'; return `${one ? t : br(t)}${one && (t === '1' || by.every((x) => !x)) ? ' · ' : ''}${facs(by)}` }
const FLIP = 'The minus goes with everything on the second top, so every sign in it changes.'
function addSteps(v: Vals): string[] {
  const p = pairIn(v), c = combine(p), done = reduce(c.top, c.low), multi = p.A.length > 1 || p.B.length > 1
  return [
    ...(multi ? [`Factor the bottoms: ${m(facs(p.A))} and ${m(facs(p.B))}.`] : []),
    ...(c.ua.length || c.ub.length ? [`The bottom they can share is ${m(c.low.length === 1 ? lowText(c.low) : facs(c.low))}.`, ...(c.ua.length ? [`Multiply the first top by what’s missing: ${m(`${onto(p.a, c.ua)} = ${poly(c.x)}`)}.`] : []), ...(c.ub.length ? [`${c.ua.length ? 'And the second' : 'Multiply the second top by what’s missing'}: ${m(`${onto(p.b, c.ub)} = ${poly(c.y)}`)}.`] : [])] : ['The bottoms match, so put the tops together over the same bottom.']),
    `${p.s > 0 ? 'Add the tops' : `Subtract the tops${c.y.filter((x) => x).length > 1 ? ', every term of the second one' : ''}`}: ${m(poly(c.top))}.`,
    ...(done.gone.length ? [...(poly(c.top) === poly(fromRoots(done.gone)) ? [] : [`Factor that: ${m(`${poly(c.top)} = ${done.top.length > 1 ? br(poly(done.top)) : Math.abs(done.top[0]) === 1 ? N(done.top[0]).replace('1', '') : N(done.top[0])}${facs(done.gone)}`)}.`]), `${named(done.gone)} ${done.gone.length > 1 ? 'are in the top and the bottom, so they cancel' : 'is in the top and the bottom, so it cancels'}: ${m(over(done.top, done.low))}`] : [`Nothing cancels, so it’s ${m(over(done.top, done.low))}`]),
  ]
}
function addSlips(v: Vals): Wrong[] {
  const p = pairIn(v), c = combine(p), out: Wrong[] = [], straight = plus(p.a, p.b, p.s)
  if (p.s < 0 && c.y.filter((x) => x).length > 1) out.push([answerOf(plus(c.x, c.y.map((x, i) => (i ? -x : x)), -1), c.low), FLIP])
  if (p.s < 0) out.push([answerOf(plus(c.x, c.y), c.low), 'This is subtracting. That adds them.'])
  if (c.ua.length + c.ub.length && straight.some((x) => x)) out.push([answerOf(straight, c.low), 'Each top has to be multiplied by what its bottom was missing.'])
  else if (p.A.length === 1) out.push([bar(br(poly(plus(p.a, p.b, p.s))), `2${facs(p.A)}`), 'The bottoms don’t add. They stay as they are.'])
  return out
}
const adding = (kind: string, at: [number, number, number], make: (r: R) => Pair | null) => ({
  kind, at,
  make: (r: R) => until(() => { const p = make(r); if (!p) return null; const c = combine(p); return c.top.some((x) => x) && reduce(c.top, c.low).low.filter((x) => x).length < 3 && c.top.every((x) => Math.abs(x) < 60) ? { q: `Write ${m(pairText(p))} as one fraction, and simplify.`, v: packed(p), text: answerOf(c.top, c.low), form: 'rational' as const } : null }),
  steps: addSteps, slips: addSlips,
})
const WENT: readonly Fault[] = [
  { text: 'The minus only reached the first term of the second top', why: 'They did change every sign in the second top.' },
  { text: 'The bottom was left off', why: 'That would leave the top by itself. Work the top out and compare.' },
  { text: 'Something was canceled that isn’t a factor', why: 'Nothing was canceled here.' },
  { text: 'Nothing went wrong', why: 'Work it out and compare: one of the parts is off.' },
]
const S1403 = skill('ma.s14.03',
  'Adding and subtracting fractions that have x on the bottom.',
  'Fractions can only be added when they have the same bottom. So factor the bottoms, and build the smallest one that has every factor. Multiply each top by what its own bottom was missing. Then put the tops together. When you subtract, the minus goes with the whole second top.',
  [
    adding('two bottoms', [5, 6, 0], (r) => { const [x, y] = distinct(r, 2, () => r.int(-7, 7)); return { a: r.bool(0.3) ? [1, 0] : [r.int(1, 8)], A: [x], b: [r.int(1, 8)], B: [y], s: r.bool() ? 1 : -1 } }),
    adding('the same bottom', [5, 0, 0], (r) => { const x = nz(r, 1, 8), s = r.bool(0.35) ? 1 : -1; if (r.bool(0.45)) { const y = nz(r, 1, 8), q = fromRoots([x, y]), b = [r.int(-3, 3), nz(r, 1, 9)], a = plus(q, b, -s); return y !== -x || b[0] ? { a, A: [x], b, B: [x], s } : null } return { a: [r.int(2, 6), nz(r, 1, 9)], A: [x], b: [r.int(1, 5), nz(r, 1, 9)], B: [x], s } }),
    {
      kind: 'the shared bottom', at: [4, 0, 0],
      make: (r) => until(() => { const s = nz(r, 1, 7), a = r.int(-7, 7), b = r.int(-7, 7), one = r.bool(0.3) ? [s] : [s, a], two = [s, b]; return new Set([s, a, b]).size === 3 ? { q: `What is the smallest bottom ${m(bar('1', lowText(one)))} and ${m(bar('1', lowText(two)))} can share? Answer in factored form.`, v: { A: keep(one), B: keep(two) }, text: facs(common(one, two)), form: 'factored' } : null }),
      steps(v) { const A = numbersOf(v, 'A'), B = numbersOf(v, 'B'); return [`Factor them: ${m(facs(A))} and ${m(facs(B))}.`, `${named(cancel(B, A).gone)} is in both, so it’s only needed once.`, `Every other factor goes in too: ${m(facs(common(A, B)))}`] },
      slips(v) { const A = numbersOf(v, 'A'), B = numbersOf(v, 'B'); return [[facs([...A, ...B]), 'That works, but it isn’t the smallest: a factor they share is only needed once.'], [facs(cancel(B, A).gone), 'That’s what they share. The bottom needs every factor either one has.'], [facs(cancel(B, A).top), 'It needs the factors of the first one too.']] },
    },
    adding('a whole part', [0, 4, 0], (r) => { const x = nz(r, 1, 7); return { a: r.bool(0.4) ? [1, nz(r, 1, 6)] : [r.int(1, 6)], A: [], b: [r.int(1, 9)], B: [x], s: r.bool() ? 1 : -1 } }),
    adding('factor the bottoms', [0, 0, 6], (r) => { const [s, x, y] = r.shuffle(distinct(r, 3, () => r.int(-6, 6)).map((z, i) => (i ? z : r.bool(0.5) ? 0 : z))), three = r.bool(0.4); return { a: r.bool(0.4) ? [1, 0] : [r.int(1, 7)], A: [s, x], b: [r.int(1, 7)], B: three ? [s] : [s, y], s: r.bool(0.35) ? 1 : -1 } }),
    {
      kind: 'what went wrong', at: [0, 0, 4], told: true,
      make: (r) => until(() => {
        const e = r.int(0, 3), x = until(() => { const y = nz(r, 1, 6); return y === 1 ? null : y }), a = [r.int(0, 5), nz(r, 1, 9)], b = [r.int(1, 4), nz(r, 1, 9)], right = plus(a, b, -1), d = poly([1, -x]), t = a[0] ? a : [a[1]]
        if (!right[0] || !right[1] || right[0] < 0 || valueOf(right, x) === 0 || a[1] === b[1] || right[1] % x === 0 || right[0] + right[1] === 0) return null
        const half = [a[0] - b[0], a[1] + b[1]], got = bar(poly(e === 0 ? half : right), d), crossed = N(frac(right[0] + right[1], 1 - x))
        return { q: `Someone works out ${m(`${bar(poly(t), d)} − ${bar(poly(b), d)}`)}. They get ${m(e === 1 ? poly(right) : e === 2 ? crossed : got)}. What went wrong, if anything?`, v: { a: keep(t), b: keep(b), x, e }, ...oneOf(WENT, e, ['Every sign in the second top changes, and theirs didn’t.', 'The bottoms match, so the answer keeps that bottom. Theirs has none.', 'They crossed out the x’s. Those are added to something, so they don’t cancel.', 'The tops were subtracted, sign by sign, and the bottom stayed.'][e]) }
      }),
      steps(v) { const a = numbersOf(v, 'a'), b = numbersOf(v, 'b'), top = plus(a, b, -1); return ['The bottoms match, so they stay as they are.', `Subtract the whole second top: ${m(`${a.length > 1 ? br(poly(a)) : poly(a)} − ${br(poly(b))} = ${poly(top)}`)}.`, `So it should be ${m(bar(poly(top), poly([1, -v.x])))}. The top has no factor like the bottom, so nothing cancels.`, `Compare that with theirs: ${WENT[v.e].text}.`] },
    },
  ])

// ---------- 14.04 Complex fractions ----------

const small = (n: number, x: string): string => `${n}/${x}`
const S1404 = skill('ma.s14.04',
  'Clearing up a fraction that has fractions inside it.',
  'The long bar means divide. If the top is one fraction and the bottom is one fraction, turn the bottom one upside down and multiply. If there’s adding inside, multiply the whole top and the whole bottom by something every small bottom goes into. The small fractions are gone, and you can factor and cancel.',
  [
    {
      kind: 'one over one', at: [6, 0, 0],
      make: (r) => until(() => { const s = nz(r, 1, 7), t = nz(r, 1, 7), k = r.int(1, 9), d = r.int(1, 9), one: Side = { k, top: r.bool() ? [s] : [], d: 1, low: r.bool() ? [0] : [t] }, two: Side = { k: d, top: r.bool() ? [] : [s], d: 1, low: r.bool() ? [0, t] : [s, t] }, all = joined([one, flipped(two)]); return s !== t && k !== d && [one, two].every(tidy) && cancel(all.top, all.low).gone.length ? { q: `Simplify ${m(`${br(shown(one))}/${br(shown(two))}`)}.`, v: { ...pack([one, two]) }, text: text(all), form: 'rational' } : null }),
      steps: (v) => { const xs = unpack(v); return [`The long bar means divide: ${m(`${shown(xs[0])} ÷ ${br(shown(xs[1]))}`)}.`, ...multiplySteps(xs, true).map((s) => s.replace('Dividing is multiplying by the second one upside down', 'Turn the second one upside down, and multiply'))] },
      slips: (v) => multiplySlips(unpack(v), true),
    },
    {
      kind: 'adding on top', at: [4, 0, 0],
      make: (r) => until(() => { const a = nz(r, 1, 9), k = r.int(1, 6), d = r.int(1, 5); return gcd(gcd(k, a), d) === 1 ? { q: `Simplify ${m(`(${k} ${a < 0 ? '−' : '+'} ${small(Math.abs(a), 'x')})/${d === 1 ? 'x' : `(${d}/x)`}`)}.`, v: { a, k, d }, text: d === 1 ? bar(poly([k, a]), 'x^2') : bar(poly([k, a]), String(d)), form: 'rational' } : null }),
      steps: (v) => ['The only small bottom is x, so multiply the whole top and the whole bottom by x.', `The top: ${m(`x(${v.k} ${v.a < 0 ? '−' : '+'} ${small(Math.abs(v.a), 'x')}) = ${poly([v.k, v.a])}`)}.`, v.d === 1 ? `The bottom: ${m('x · x = x^2')}.` : `The bottom: ${m(`x · (${v.d}/x) = ${v.d}`)}.`, `So it’s ${m(v.d === 1 ? bar(poly([v.k, v.a]), 'x^2') : bar(poly([v.k, v.a]), String(v.d)))}`],
      slips: (v): Wrong[] => { const low = v.d === 1 ? 'x^2' : String(v.d); return [[bar(sum([[v.k, ''], [v.a, '']]) === N(v.k + v.a) ? N(v.k + v.a) : N(v.k + v.a), low), `Multiply every term of the top by x, the ${v.k} too.`], [bar(poly([v.k, v.a]), v.d === 1 ? 'x' : `${v.d}x`), 'The bottom is multiplied by x too.'], [bar(poly([v.k, -v.a]), low), 'Check the sign in the top.']] },
    },
    {
      kind: 'adding on both', at: [0, 6, 0],
      make: (r) => until(() => { const s = nz(r, 1, 6), t = nz(r, 1, 6), sq = r.bool(0.65), top = sq ? [1, -s] : [1, -s], low = sq ? fromRoots([s, t]) : [1, -t], inner = (cs: P) => cs.map((c, i) => (i === 0 ? String(c) : c ? `${c < 0 ? '−' : '+'} ${small(Math.abs(c), i === 1 ? 'x' : 'x^2')}` : '')).filter((x) => x).join(' '); return s !== t ? { q: `Simplify ${m(`${br(inner(top))}/${br(inner(low))}`)}.`, v: { s, t, sq: Number(sq), top: inner(top), low: inner(low) }, text: sq ? bar('x', poly([1, -t])) : bar(poly([1, -s]), poly([1, -t])), form: 'rational' } : null }),
      steps(v) { const by = v.sq ? 'x^2' : 'x', top = v.sq ? [1, -v.s, 0] : [1, -v.s], low = v.sq ? fromRoots([v.s, v.t]) : [1, -v.t]; return [`Every small bottom goes into ${m(by)}, so multiply the whole top and the whole bottom by it.`, `The top: ${m(`${by}${br(textOf(v, 'top'))} = ${poly(top)}`)}.`, `The bottom: ${m(`${by}${br(textOf(v, 'low'))} = ${poly(low)}`)}.`, ...(v.sq ? [`Factor both: ${m(bar(facs([0, v.s]), facs([v.s, v.t])))}.`, `Cancel ${m(poly([1, -v.s]))}: ${m(bar('x', poly([1, -v.t])))}`] : [`So it’s ${m(bar(poly([1, -v.s]), poly([1, -v.t])))}`])] },
      slips: (v): Wrong[] => (v.sq ? [[bar('1', poly([1, -v.t])), 'The top is multiplied by x^2 too, so it keeps an x.'.replace('x^2', 'x²')], [bar(poly([1, -v.t]), 'x'), 'That’s upside down.'], [bar('x', poly([1, v.t])), 'Check the sign in the factor that’s left.']] : [[bar(poly([1, -v.t]), poly([1, -v.s])), 'That’s upside down.'], ...(v.t === 1 ? [] : [[N(frac(1 - v.s, 1 - v.t)), 'Those fractions have x on the bottom, so they can’t be added as whole numbers.'] as Wrong])]),
    },
    {
      kind: 'there and back', at: [0, 4, 0], told: true,
      make: (r) => until(() => { const a = r.int(4, 60), b = r.int(4, 60), v = (2 * a * b) / (a + b); return a !== b && Number.isInteger(v) && Math.max(a, b) <= 4 * Math.min(a, b) ? { q: `A trip out goes ${a} miles per hour, and the same way back goes ${b}. The average speed for both is ${m(`2/(1/${a} + 1/${b})`)}. What is that, in miles per hour?`, v: { a, b }, num: v } : null }),
      steps: (v) => [`Both small bottoms go into ${v.a} × ${v.b} = ${v.a * v.b}, so multiply the top and the bottom by that.`, `The top: 2 × ${v.a * v.b} = ${2 * v.a * v.b}.`, `The bottom: ${v.b} + ${v.a} = ${v.a + v.b}.`, `Divide: ${2 * v.a * v.b} ÷ ${v.a + v.b} = ${(2 * v.a * v.b) / (v.a + v.b)}`],
      slips: (v): Wrong[] => [[frac(v.a + v.b, 2), 'That’s halfway between the speeds. More time goes on the slow way, so the average is nearer to that.'], [frac(v.a * v.b, v.a + v.b), 'There’s a 2 on the top.'], [2 * (v.a + v.b), 'Fractions don’t flip one at a time when they’re added.']],
    },
    {
      kind: 'two letters', at: [0, 0, 5],
      make: (r) => until(() => { const i = r.int(0, 4), a = r.int(2, 9), [q, text_] = TWO[i](a); return { q: `Simplify ${m(q)}.`, v: { i, a }, text: text_, form: 'rational', letters: i > 2 ? 'xh' : 'xy' } }),
      steps: (v) => TWO[v.i](v.a)[2],
      slips: (v) => TWO[v.i](v.a)[3],
    },
    {
      kind: 'one inside another', at: [0, 0, 4],
      make: (r) => until(() => { const a = r.int(1, 9), b = nz(r, 1, 9), c = r.int(1, 5); return c * b + a && gcd(gcd(c, a + 0), 1) ? { q: `Simplify ${m(`${c}/(1 + ${small(a, `(x ${b < 0 ? '−' : '+'} ${Math.abs(b)})`)})`)}.`, v: { a, b, c }, text: a + b ? bar(c === 1 ? poly([1, b]) : `${c}${bin(1, b)}`, poly([1, a + b])) : bar(c === 1 ? poly([1, b]) : `${c}${bin(1, b)}`, 'x'), form: 'rational' } : null }),
      steps: (v) => { const D = poly([1, v.b]); return [`The small bottom is ${m(D)}, so multiply the whole top and the whole bottom by it.`, `The bottom: ${m(`${br(D)}(1 + ${small(v.a, br(D))}) = ${D} + ${v.a}`)}.`, `That comes to ${m(v.a + v.b ? poly([1, v.a + v.b]) : 'x')}.`, `The top: ${m(v.c === 1 ? D : `${v.c}${br(D)}`)}.`, `So it’s ${m(bar(v.c === 1 ? D : `${v.c}${br(D)}`, v.a + v.b ? poly([1, v.a + v.b]) : 'x'))}`] },
      slips: (v): Wrong[] => { const low = v.a + v.b ? poly([1, v.a + v.b]) : 'x'; return [[bar(String(v.c), low), 'The top is multiplied by it too.'], [bar(`${v.c === 1 ? '' : v.c}${bin(1, v.b)}`, String(v.a + 1)), `The 1 is multiplied by ${m(poly([1, v.b]))} too.`], [bar(low, `${v.c === 1 ? '' : v.c}${bin(1, v.b)}`), 'That’s upside down.']] },
    },
  ])
/** Fractions in two letters: the question, the answer, its working and its slips. */
const TWO: readonly ((a: number) => [q: string, answer: string, steps: string[], slips: Wrong[]])[] = [
  (a) => [`(${a}/x + ${a}/y)/(x + y)`, `${a}/(xy)`, ['Every small bottom goes into `xy`, so multiply the top and the bottom by it.', `The top: ${m(`xy(${a}/x + ${a}/y) = ${a}y + ${a}x`)}.`, `Factor that: ${m(`${a}(x + y)`)}.`, 'The bottom: `xy(x + y)`.', `Cancel ${m('x + y')}: ${m(`${a}/(xy)`)}`], [[`${a}xy`, 'The `xy` stays on the bottom.'.replace(/`/g, '')], [`${2 * a}/(x + y)^2`, 'Those bottoms are different, so they can’t be added like that.']]],
  (a) => [`(${a}/x − ${a}/y)/(x − y)`, `−${a}/(xy)`, ['Every small bottom goes into `xy`, so multiply the top and the bottom by it.', `The top: ${m(`xy(${a}/x − ${a}/y) = ${a}y − ${a}x`)}.`, `Factor that: ${m(`−${a}(x − y)`)}.`, 'The bottom: `xy(x − y)`.', `Cancel ${m('x − y')}, and the minus stays: ${m(`−${a}/(xy)`)}`], [[`${a}/(xy)`, 'The top is y minus x, the opposite of the bottom’s factor. So a minus is left.'], ['0', 'The two fractions on top aren’t equal unless x and y are.']]],
  (a) => [`(x/${a} − ${a}/x)/(x + ${a})`, `(x − ${a})/(${a}x)`, [`Every small bottom goes into ${m(`${a}x`)}, so multiply the top and the bottom by it.`, `The top: ${m(`${a}x(x/${a} − ${a}/x) = x^2 − ${a * a}`)}.`, `Factor that: ${m(`(x + ${a})(x − ${a})`)}.`, `The bottom: ${m(`${a}x(x + ${a})`)}.`, `Cancel ${m(`x + ${a}`)}: ${m(`(x − ${a})/(${a}x)`)}`], [[`(x + ${a})/(${a}x)`, 'It’s the other factor that’s left on top.'], [`x − ${a}`, 'What you multiplied by is still on the bottom.']]],
  (a) => [`(${a}/(x + h) − ${a}/x)/h`, `−${a}/(x(x + h))`, ['Every small bottom goes into `x(x + h)`, so multiply the top and the bottom by it.', `The top: ${m(`${a}x − ${a}(x + h) = −${a}h`)}.`, 'The bottom: `hx(x + h)`.', `Cancel h: ${m(`−${a}/(x(x + h))`)}`], [[`${a}/(x(x + h))`, 'The minus goes with all of the second top, and the x’s cancel. A minus is left.'], [`−${a}/h^2`, 'Those bottoms are different, so they can’t be subtracted like that.']]],
  (a) => [`((x + h)^2/${a} − x^2/${a})/h`, `(2x + h)/${a}`, [`Multiply the top and the bottom by ${a}.`, 'The top: `(x + h)^2 − x^2 = 2xh + h^2`.', 'Factor that: `h(2x + h)`.', `The bottom: ${m(`${a}h`)}.`, `Cancel h: ${m(`(2x + h)/${a}`)}`], [[`h/${a}`, 'The square of a sum has a middle term too: 2xh.'], [`(2x)/${a}`, 'There’s an h left in the top.'], [`2x + h`, `The ${a} is still on the bottom.`]]],
]

// ---------- 14.05 Rational equations ----------

const ALL = ' Give every solution.'
const BUT = (x: number) => `But ${N(x)} makes a bottom 0, so it can’t be a solution.`
const S1405 = skill('ma.s14.05',
  'Solving an equation with x on the bottom of a fraction.',
  'Multiply both sides by every bottom, and the fractions are gone. Then solve what’s left. Last, check each answer in the first equation. Multiplying by something with x in it can bring in a number that makes a bottom 0. That one isn’t a solution, so leave it out.',
  [
    {
      kind: 'one over another', at: [6, 0, 0],
      make: (r) => until(() => { const a = r.int(1, 9), c = r.int(1, 9), b = r.int(-9, 9), x = r.int(-9, 9), n = a * (x + 0), d = (c * (x + b) - n) / a; return a !== c && Number.isInteger(d) && b !== d && x + b && x + d && gcd(a, c) === 1 && Math.abs(d) < 20 && (a - c) ? { q: `Solve ${m(`${bar(String(a), poly([1, b]))} = ${bar(String(c), poly([1, d]))}`)}.${ALL}`, v: { a, b, c, d, x }, text: N(x), form: 'solutions' } : null }),
      steps: (v) => { const side = (k: number, c: number) => (k === 1 ? poly([1, c]) : `${k}${c ? bin(1, c) : 'x'}`), first = `${side(v.a, v.d)} = ${side(v.c, v.b)}`, out = `${poly([v.a, v.a * v.d])} = ${poly([v.c, v.c * v.b])}`; return [`Multiply both sides by both bottoms: ${m(first)}.`, ...(out === first ? [] : [`Multiply out: ${m(out)}.`]), ...solveLine(v.a, v.a * v.d, v.c, v.c * v.b, v.x).map((s) => s.replace(/\.?$/, '.')), `The bottoms are 0 when x is ${N(-v.b)} or ${N(-v.d)}. It’s neither of those, so ${m(`x = ${N(v.x)}`)}`] },
      slips: (v): Wrong[] => [[N(frac(v.c * v.d - v.a * v.b, v.a - v.c)), 'Each top is multiplied by the other fraction’s bottom, not its own.'], [N(-v.x), 'Check the signs.'], [NO_SOLUTION, 'There is one: put your number in and see that no bottom is 0.']],
    },
    {
      kind: 'which one can’t be', at: [4, 0, 0], told: true,
      make: (r) => until(() => { const a = nz(r, 1, 8), x = nz(r, 1, 9), first = r.bool(), s = a + x; return a !== x && s ? { q: `To solve ${m(`${bar('x^2', poly([1, -a]))} = ${bar(poly([s, -a * x]), poly([1, -a]))}`)}, someone multiplies by the bottom and gets two numbers, ${N(first ? a : x)} and ${N(first ? x : a)}. Which one isn’t a solution?`, v: { a, x }, num: a } : null }),
      steps: (v) => ['Look at the bottoms in the first equation. Neither can be 0.', `${m(poly([1, -v.a]))} is 0 when x is ${N(v.a)}, so that one has to go: ${N(v.a)}`],
      slips: (v): Wrong[] => [[v.x, 'That one works: put it in, and both sides are the same.'], [-v.a, `${m(poly([1, -v.a]))} is 0 when x is ${N(v.a)}.`]],
    },
    {
      kind: 'x and one over x', at: [0, 5, 0],
      make: (r) => until(() => { const [p, q] = distinct(r, 2, () => nz(r, 1, 8)), s = p + q, k = p * q; return s ? { q: `Solve ${m(`x ${k < 0 ? '−' : '+'} ${small(Math.abs(k), 'x')} = ${N(s)}`)}.${ALL}`, v: { p, q }, text: listed([p, q]), form: 'solutions' } : null }),
      steps: (v) => { const s = v.p + v.q, k = v.p * v.q; return [`Multiply every term by x: ${m(`${poly([1, 0, k])} = ${sum([[s, 'x']])}`)}.`, `Get 0 on one side: ${m(`${poly([1, -s, k])} = 0`)}.`, `Factor: ${m(`${facs([v.p, v.q])} = 0`)}.`, `Neither one makes the bottom 0, so both work: ${either(listed([v.p, v.q]))}`] },
      slips: (v): Wrong[] => [[listed([-v.p, -v.q]), 'Those have the opposite signs. Each one has to make a factor 0.'], [N(v.p), 'That’s one of them. The other factor gives another.'], [N(v.q), 'That’s one of them. The other factor gives another.'], [listed([v.p, v.q, 0]), 'Here x can’t be 0, since it’s on the bottom.']],
    },
    {
      kind: 'check them both', at: [0, 6, 0],
      make: (r) => until(() => {
        const a = nz(r, 1, 8)
        // 7 and −5 are what the test of a line with no solution tries.
        if (r.bool(0.3) && a !== 7 && a !== -5) { const k = r.pick([2, 3, 4, 5, -1, -2, -3]); return { q: `Solve ${m(`${bar('x', poly([1, -a]))} = ${a < 0 ? `${bar(N(a).replace('−', ''), poly([1, -a]))}`.replace(/^/, '−') : bar(String(a), poly([1, -a]))} ${k < 0 ? '−' : '+'} ${Math.abs(k)}`)}.${ALL}`, v: { a, k, x: 0 }, text: NO_SOLUTION, form: 'solutions' } }
        const x = nz(r, 1, 9), s = a + x; return a !== x && s ? { q: `Solve ${m(`${bar('x^2', poly([1, -a]))} = ${bar(poly([s, -a * x]), poly([1, -a]))}`)}.${ALL}`, v: { a, x, k: 0 }, text: N(x), form: 'solutions' } : null
      }),
      steps: (v) => (v.k ? [
        `Multiply every term by ${m(poly([1, -v.a]))}: ${m(`x = ${N(v.a)} ${v.k < 0 ? '−' : '+'} ${Math.abs(v.k) === 1 ? '' : Math.abs(v.k)}${bin(1, -v.a)}`)}.`, `Multiply out: ${m(`x = ${sum([[v.a, ''], [v.k, 'x'], [-v.k * v.a, '']])}`)}.`, `Add up the plain numbers: ${m(`x = ${poly([v.k, v.a - v.k * v.a])}`)}.`,
        `Get x on one side: ${m(`${sum([[1 - v.k, 'x']])} = ${N(v.a - v.k * v.a)}`)}.`, `Divide by ${N(1 - v.k)}: ${m(`x = ${N(v.a)}`)}.`, BUT(v.a), `Nothing else is left: ${NO_SOLUTION}`,
      ] : [
        `Multiply both sides by ${m(poly([1, -v.a]))}: ${m(`x^2 = ${poly([v.a + v.x, -v.a * v.x])}`)}.`, `Get 0 on one side: ${m(`${poly(fromRoots([v.a, v.x]))} = 0`)}.`, `Factor: ${m(`${facs([v.a, v.x])} = 0`)}.`,
        `So x could be ${N(v.a)} or ${N(v.x)}.`, BUT(v.a), `Only one is left: ${m(`x = ${N(v.x)}`)}`,
      ]),
      slips: (v): Wrong[] => (v.k ? [[N(v.a), 'Put that back in. It makes the bottoms 0.']] : [[listed([v.a, v.x]), `Put them back in: ${N(v.a)} makes the bottoms 0.`], [N(v.a), 'That’s the one that makes the bottoms 0. Keep the other.'], [N(-v.x), 'Check the sign.'], [NO_SOLUTION, 'One of the two does work. Put it in and see.']]),
    },
    {
      kind: 'factor the bottom', at: [0, 0, 6],
      make: (r) => until(() => {
        const [a, c] = distinct(r, 2, () => nz(r, 1, 6)), bad = r.bool(0.55) ? a : null, x = r.int(-9, 9), y = bad ?? r.int(-9, 9), b = -(x + y) + c, K = -(x * y) - b * a
        // x/(x − a) + b/(x − c) = K/((x − a)(x − c)) comes to (x − x1)(x − x2) = 0.
        return x !== y && x !== a && x !== c && y !== c && b && K && Math.abs(b) < 13 && Math.abs(K) < 60 && a + c ? { q: `Solve ${m(`${bar('x', poly([1, -a]))} ${b < 0 ? '−' : '+'} ${bar(String(Math.abs(b)), poly([1, -c]))} = ${K < 0 ? '−' : ''}${bar(String(Math.abs(K)), poly(fromRoots([a, c])))}`)}.${ALL}`, v: { a, c, b, K, x, y }, text: y === a ? N(x) : listed([x, y]), form: 'solutions' } : null
      }),
      steps: (v) => { const cs = fromRoots([v.x, v.y]); return [
        `Factor the last bottom: ${m(`${poly(fromRoots([v.a, v.c]))} = ${facs([v.a, v.c])}`)}. It has the other two in it.`, `Multiply every term by it: ${m(`x${bin(1, -v.c)} ${v.b < 0 ? '−' : '+'} ${Math.abs(v.b) === 1 ? '' : Math.abs(v.b)}${bin(1, -v.a)} = ${N(v.K)}`)}.`,
        `Multiply out: ${m(`${sum([[1, 'x^2'], [-v.c, 'x'], [v.b, 'x'], [-v.b * v.a, '']])} = ${N(v.K)}`)}.`, `Get 0 on one side: ${m(`${poly(cs)} = 0`)}.`, `Factor: ${m(`${facs([v.x, v.y])} = 0`)}.`, ...(v.y === v.a ? [`So x could be ${N(v.x)} or ${N(v.y)}.`, BUT(v.a), `Only one is left: ${m(`x = ${N(v.x)}`)}`] : [`Neither one makes a bottom 0, so ${either(listed([v.x, v.y]))}`])] },
      slips: (v): Wrong[] => [...(v.y === v.a ? [[listed([v.x, v.y]), `Put them back in: ${N(v.a)} makes a bottom 0.`] as Wrong] : [[N(v.x), 'There’s another one, and it doesn’t make a bottom 0 either.'] as Wrong, [N(v.y), 'There’s another one, and it doesn’t make a bottom 0 either.'] as Wrong]), [listed([-v.x, -v.y]), 'Those have the opposite signs.'], [NO_SOLUTION, 'At least one works. Put it in and see.']],
    },
    {
      kind: 'two over x', at: [0, 0, 4],
      make: (r) => until(() => { const x = nz(r, 1, 9), a = nz(r, 1, 9), c = r.pick([1, 1, 2]), p = r.int(1, 12), q = r.int(1, 12), y = -(p * a) / (c * x); return c * (x * x + a * x) === (p + q) * x + p * a && Number.isInteger(y) && y !== x && y + a && x + a ? { q: `Solve ${m(`${small(p, 'x')} + ${bar(String(q), poly([1, a]))} = ${c}`)}.${ALL}`, v: { x, y, a, c, p, q }, text: listed([x, y]), form: 'solutions' } : null }),
      steps: (v) => [`Multiply every term by ${m(`x${bin(1, v.a)}`)}: ${m(`${v.p === 1 ? '' : v.p}${bin(1, v.a)} + ${sum([[v.q, 'x']])} = ${v.c === 1 ? '' : v.c}x${bin(1, v.a)}`)}.`, `Multiply out: ${m(`${sum([[v.p, 'x'], [v.p * v.a, ''], [v.q, 'x']])} = ${poly([v.c, v.c * v.a, 0])}`)}.`, `Add up the x terms: ${m(`${poly([v.p + v.q, v.p * v.a])} = ${poly([v.c, v.c * v.a, 0])}`)}.`, `Get 0 on one side: ${m(`${poly([v.c, v.c * v.a - v.p - v.q, -v.p * v.a])} = 0`)}.`, `Factor: ${m(`${v.c === 1 ? '' : v.c}${facs([v.x, v.y])} = 0`)}.`, `Neither one makes a bottom 0, so both work: ${either(listed([v.x, v.y]))}`],
      slips: (v): Wrong[] => [[listed([-v.x, -v.y]), 'Those have the opposite signs. Each one has to make a factor 0.'], [N(v.x), 'That’s one of them. The other factor gives another.'], [N(v.y), 'That’s one of them. The other factor gives another.']],
    },
  ])

// ---------- 14.06 Asymptotes and holes ----------

/** a/(x − h) + k as a plane with its two asymptotes. */
const hyper = (a: number, h: number, k: number): Grid => plane([{ f: 'ratio', top: [k, a - k * h], bottom: [1, -h] }], { lines: [upright(h), flat(k)] })
/** The same as one fraction: "(2x − 1)/(x − 3)". */
const asOne = (a: number, h: number, k: number): string => over(k ? [k, a - k * h] : [a], [h])
const fits = (g: Grid): boolean => !picture(g, TALL, smallWidth(g)).crowded.length
const Y = (s: string) => m(`y = ${s}`)
const S1406 = skill('ma.s14.06',
  'Finding the lines a graph gets close to, and the points it skips.',
  'Where a factor of the bottom is 0, the graph breaks. If canceling leaves none of it below, that’s a hole: one point missing. If some is left, it’s a vertical asymptote. Far out, only the highest powers matter. If they match, the numbers in front say where it levels off. If the bottom’s is higher, that’s at 0.',
  [
    {
      kind: 'the upright ones', at: [5, 0, 0],
      make: (r) => until(() => { const [a, b] = distinct(r, 2, () => r.int(-8, 8)), t = nz(r, 1, 9), one = r.bool(0.3); return a + b && t !== a && t !== b ? { q: `At what x does the graph of ${Y(bar(poly([1, -t]), one ? poly([1, -a]) : poly(fromRoots([a, b]))))} have a vertical asymptote? List every one.`, v: { a, b, t, one: Number(one) }, text: listed(one ? [a] : [a, b]), form: 'set' } : null }),
      steps: (v) => ['A vertical asymptote is where the bottom is 0 and the top isn’t.', ...(v.one ? [] : [`Factor the bottom: ${m(`${poly(fromRoots([v.a, v.b]))} = ${facs([v.a, v.b])}`)}.`]), `The top is 0 only when x is ${N(v.t)}, so nothing cancels: ${m(listed(v.one ? [v.a] : [v.a, v.b]))}`],
      slips: (v): Wrong[] => [[N(v.t), 'That’s where the top is 0, so the graph crosses the x-axis there.'], [listed(v.one ? [-v.a] : [-v.a, -v.b]), 'The signs are the wrong way round. The bottom has to be 0.'], ...(v.one ? [] : [[N(v.a), 'The bottom has another factor.'] as Wrong, [N(v.b), 'The bottom has another factor.'] as Wrong])],
    },
    {
      kind: 'the flat one', at: [5, 0, 0],
      make: (r) => until(() => { const same = r.bool(0.65), n = r.int(1, 2), a = nz(r, 1, 9), b = r.int(1, 5), top = same ? [a, ...(n === 2 ? [r.int(-6, 6)] : []), nz(r, 1, 9)] : [a, nz(r, 1, 9)], low = same ? [b, ...(n === 2 ? [r.int(-6, 6)] : []), nz(r, 1, 9)] : [b, r.int(-6, 6), nz(r, 1, 9)], k = same ? frac(a, b) : frac(0); return top[0] * low.at(-1)! !== low[0] * top.at(-1)! ? { q: `What is the equation of the horizontal asymptote of ${Y(bar(poly(top), poly(low)))}?`, v: { a, b, n, same: Number(same), t: top.at(-1)!, l: low.at(-1)! }, text: `y = ${N(k)}`, form: 'line', letters: 'xy' } : null }),
      steps: (v) => { const p = (c: number, n: number) => m(sum([[c, n === 1 ? 'x' : `x^${n}`]])); return ['Far from 0, only the highest power on the top and on the bottom matters.', v.same ? `Those are ${p(v.a, v.n)} and ${p(v.b, v.n)}. The powers match, so they cancel, and the numbers are left.` : `Those are ${p(v.a, 1)} and ${p(v.b, 2)}. The bottom grows faster, so the whole thing gets close to 0.`, `So it’s ${m(`y = ${N(v.same ? frac(v.a, v.b) : frac(0))}`)}`] },
      slips: (v): Wrong[] => [...(v.same ? [[`y = 0`, 'That’s when the bottom has the higher power. Here they match.'] as Wrong, [`y = ${N(frac(v.t, v.l))}`, 'That’s the height when x is 0. Look at the highest powers.'] as Wrong, [`y = ${N(frac(v.b, v.a))}`, 'That’s upside down.'] as Wrong, [`x = ${N(frac(v.a, v.b))}`, 'It’s a flat line, so every point on it has the same y.'] as Wrong] : [[`y = ${N(frac(v.a, v.b))}`, 'The powers don’t match, so those numbers aren’t what’s left. The bottom grows faster.'] as Wrong, ['x = 0', 'It’s a flat line, so every point on it has the same y.'] as Wrong])],
    },
    {
      kind: 'one of each', at: [0, 5, 0],
      make: (r) => until(() => { const [h, a] = distinct(r, 2, () => r.int(-8, 8)), t = r.int(-8, 8), two = r.bool(0.5); return h + a && t !== a && t !== h && h + t && (two || h) ? { q: `At what x does the graph of ${Y(bar(poly(fromRoots(two ? [h, t] : [h])), poly(fromRoots([h, a]))))} have a vertical asymptote? List every one.`, v: { h, a, t, two: Number(two) }, text: N(a), form: 'set' } : null }),
      steps: (v) => [...(v.two ? [`Factor the top: ${m(`${poly(fromRoots([v.h, v.t]))} = ${facs([v.h, v.t])}`)}.`] : []), `Factor the bottom: ${m(`${poly(fromRoots([v.h, v.a]))} = ${facs([v.h, v.a])}`)}.`, `${m(poly([1, -v.h]))} is in both, so it cancels. There’s only a hole when x is ${N(v.h)}.`, `The other factor stays on the bottom, so the asymptote is at ${m(N(v.a))}`],
      slips: (v): Wrong[] => [[listed([v.h, v.a]), `The top is 0 when x is ${N(v.h)} too, so that factor cancels and leaves a hole.`], [N(v.h), 'That’s the hole. Its factor cancels.'], [N(-v.a), 'Check the sign: the factor has to be 0.']],
    },
    {
      kind: 'where the hole is', at: [0, 5, 0],
      make: (r) => until(() => { const h = nz(r, 1, 6), a = r.int(-6, 6), t = r.int(-6, 6), flat_ = r.bool(0.35); if (a === h) return null; const y = flat_ ? frac(h - t) : frac(h - t, h - a); return a !== h && t !== h && (flat_ || t !== a) && y.q <= 9n && h + t && h + a ? { q: `The graph of ${Y(bar(poly(fromRoots([h, t])), flat_ ? poly([1, -h]) : poly(fromRoots([h, a]))))} has one point missing. What point is it, as (x, y)?`, v: { h, a, t, flat: Number(flat_) }, text: pt(h, y), form: 'pair', letters: 'xy' } : null }),
      steps: (v) => { const left = v.flat ? poly([1, -v.t]) : bar(poly([1, -v.t]), poly([1, -v.a])), y = v.flat ? frac(v.h - v.t) : frac(v.h - v.t, v.h - v.a); return [`${m(poly([1, -v.h]))} is a factor of the top and the bottom, so it cancels. The hole is where it’s 0, when x is ${N(v.h)}.`, `What’s left is ${m(left)}. The graph follows that everywhere else.`, `Put ${N(v.h)} in to see how high the hole is: ${!v.flat && v.h - v.a > 0 && v.h > v.t && `${v.h - v.t}/${v.h - v.a}` === N(y) ? m(N(y)) : v.flat ? `${N(v.h)} ${v.t < 0 ? '+' : '−'} ${Math.abs(v.t)} = ${N(y)}` : m(`${v.h - v.a < 0 ? `(${N(v.h - v.t)})/(${N(v.h - v.a)})` : `${v.h - v.t < 0 ? `(${N(v.h - v.t)})` : v.h - v.t}/${v.h - v.a}`} = ${N(y)}`)}.`, `So it’s ${m(pt(v.h, y))}`] },
      slips: (v): Wrong[] => { const y = v.flat ? frac(v.h - v.t) : frac(v.h - v.t, v.h - v.a); return [[pt(v.h, 0), 'Cancel first, and then put the number in to get its height.'], [pt(-v.h, y), 'Check the sign: the factor that cancels has to be 0.'], ...(v.flat ? [] : [[pt(v.a, 0), 'That’s where the vertical asymptote is. The hole is where a factor cancels.'] as Wrong]), [pt(v.h, frac(-y.p, y.q)), 'Check the sign of the height.']] },
    },
    {
      kind: 'its slant', at: [0, 0, 4],
      make: (r) => until(() => { const x = nz(r, 1, 6), k = r.pick([1, 1, 2, 3, -1]), b = r.int(-7, 7), e = nz(r, 1, 9), top = plus(times([1, -x], [k, b]), [e]); return top[2] && Math.abs(top[1]) < 30 ? { q: `Far out, the graph of ${Y(bar(poly(top), poly([1, -x])))} gets close to a slanted line. What is the line’s equation?`, v: { x, k, b, e }, text: `y = ${poly([k, b])}`, form: 'line', letters: 'xy' } : null }),
      steps: (v) => { const top = plus(times([1, -v.x], [v.k, v.b]), [v.e]); return ['The top’s power is one higher than the bottom’s, so divide.', `${m(`${bar(poly(top), poly([1, -v.x]))} = ${poly([v.k, v.b])} ${v.e < 0 ? '−' : '+'} ${bar(String(Math.abs(v.e)), poly([1, -v.x]))}`)}.`, 'Far out, the last part is close to 0.', `What’s left is the line: ${m(`y = ${poly([v.k, v.b])}`)}`] },
      slips: (v): Wrong[] => { const top = plus(times([1, -v.x], [v.k, v.b]), [v.e]); return [[`y = ${poly([v.k, 0])}`, 'Divide all the way: there’s a number after that too.'], [`y = ${poly([v.k, top[1]])}`, 'That’s the top’s second number. Divide to find the one you need.'], [`y = ${N(v.k)}`, 'The top has the higher power, so it doesn’t level off.'], [`y = ${poly([v.k, top[1] - v.k * v.x])}`, 'Check the signs when you divide.']] },
    },
    {
      kind: 'its equation', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const h = r.int(-3, 3), k = nz(r, 1, 3), a = r.pick([1, 2, 3, 4, -1, -2, -3, -4]); return a - k * h ? { q: `This is the graph of ${m('y = a/(x − h) + k')}. What expression is y, as one fraction?`, v: { a, h, k }, fig: hyper(a, h, k), text: asOne(a, h, k), form: 'rational' } : null }),
      // Beside the upright line the graph is a away from the flat one, on the side where that's still on the grid.
      steps: (v) => { const low = poly([1, -v.h]), off = Math.abs(v.k + v.a) > 5; return [
        `The dashed lines are where x is ${N(v.h)} and where y is ${N(v.k)}. Those are h and k.`,
        ...(off ? [`Go 1 left of the upright line: the graph is ${Math.abs(v.a)} ${v.a > 0 ? 'below' : 'above'} the flat one.`, `On the right it’s the opposite, so a is ${N(v.a)}.`] : [`Go 1 right of the upright line: the graph is ${Math.abs(v.a)} ${v.a > 0 ? 'above' : 'below'} the flat one. So a is ${N(v.a)}.`]),
        `That’s ${m(`${v.a < 0 ? '−' : ''}${bar(String(Math.abs(v.a)), low)} ${v.k < 0 ? '−' : '+'} ${Math.abs(v.k)}`)}.`, `Put ${N(v.k)} over the same bottom: ${m(bar(poly([v.k, -v.k * v.h]), low))}.`, `Add the tops: ${m(asOne(v.a, v.h, v.k))}`,
      ] },
      slips: (v): Wrong[] => [...(v.h && v.a + v.k * v.h ? [[asOne(v.a, -v.h, v.k), `The bottom has to be 0 when x is ${N(v.h)}, so it’s ${m(poly([1, -v.h]))}.`] as Wrong] : []), [asOne(v.a, v.h, 0), `That levels off at 0. This one levels off at ${N(v.k)}.`], ...(-v.a - v.k * v.h ? [[asOne(-v.a, v.h, v.k), 'The two pieces are in the other corners for that.'] as Wrong] : [])],
    },
    {
      kind: 'which graph', at: [0, 0, 5],
      make: (r) => until(() => {
        const h = nz(r, 1, 3), k = nz(r, 1, 3), a = r.pick([1, 2, 3, -1, -2, -3])
        if (!(a - k * h)) return null
        const all = [hyper(a, h, k), hyper(a, -h, k), hyper(a, h, -k), hyper(-a, h, k)]
        return all.every(fits) ? { q: `Which is the graph of ${Y(asOne(a, h, k))}?`, v: { a, h, k }, right: { graph: all[0], why: 'Its two dashed lines and its corners all fit.' }, wrong: [{ graph: all[1], why: 'Its upright line is on the wrong side: the bottom isn’t 0 there.' }, { graph: all[2], why: 'It levels off at the wrong height. The highest powers say how high.' }, { graph: all[3], why: 'Its lines are right, but its pieces are in the wrong corners. Try one x and see.' }] } : null
      }),
      steps: (v, p) => [`The bottom is 0 when x is ${N(v.h)}, so that’s the upright dashed line.`, `Far out, ${m(sum([[v.k, 'x']]))} over ${m('x')} is what matters, so it levels off at ${N(v.k)}.`, `Try x = ${N(v.h + 1)}: y is ${N(v.k + v.a)}, ${v.a > 0 ? 'above' : 'below'} the flat line. So the right piece is ${v.a > 0 ? 'above' : 'below'} it.`, `That’s ${p.answer.kind === 'choice' ? p.answer.text : ''}.`],
    },
  ])

export const RATIONAL_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s14.01': S1401, 'ma.s14.02': S1402, 'ma.s14.03': S1403, 'ma.s14.04': S1404, 'ma.s14.05': S1405, 'ma.s14.06': S1406 }
