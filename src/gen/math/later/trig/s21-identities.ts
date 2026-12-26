// Strand 21: identities. Writing one trig expression as a shorter one, the
// formulas for two angles added, for a doubled one and a halved one, and
// equations with sine, cosine and tangent in them.

import {
  angle, at, exactly, FIRST, flag, fOf, frac, gcd, lap, m, N, NAME, near, neat, PART, quadrant, rad, said, Say, signed, skill, SLANTED, STRAIGHT, text, THREE, times, until, value, whole,
  type Fn, type FullMaker, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

/** "Simplify" in trig functions: what's asked, the answer, the working up to it, and what mistakes give. */
interface Item { e: string; a: string; how: readonly string[]; not: readonly (readonly [string, string])[] }
const TRIG_FORM = { form: 'trig', letters: 'xƒ' } as const
/** What's outside every pair of parentheses. */
const outside = (e: string): string => { let d = 0, out = ''; for (const c of e) { if (c === ')') d--; if (!d) out += c; if (c === '(') d++ } return out }
/** With a number in front of the whole thing: "3 tan x cos x", "3(1 + tan x)", or a dot before a fraction. */
const by = (k: number, e: string): string => (k === 1 ? e : / [+−] /.test(outside(e)) ? `${k}(${e})` : /^[a-z]/.test(e) ? `${k} ${e}` : e.includes('/') ? `${k} · ${e}` : `${k}${e}`)
/** A shorter answer with a number in front: "3 sin x", "2", "3 sec x csc x". */
const lots = (k: number, a: string): string => (k === 1 ? a : a.startsWith('−') ? `−${lots(k, a.slice(1))}` : /^\d+$/.test(a) ? String(k * Number(a)) : / [+−] /.test(a) ? `${k}(${a})` : /^\d+ /.test(a) ? a.replace(/^\d+/, (n) => String(k * Number(n))) : `${k} ${a}`)
const simplify = (kind: string, at_: readonly [number, number, number], items: readonly Item[], most = 5): Way => ({
  kind, at: at_, apart: true,
  make(r) { const i = r.int(0, items.length - 1), k = /\) \+ (1\/)?\(1? ?/.test(items[i].e) && items[i].e.includes('/') ? 1 : r.pick([1, 1, ...Array.from({ length: most - 1 }, (_, j) => j + 2)]), { e, a } = items[i]; return { q: `Simplify ${m(by(k, e))}.`, v: { i, k }, text: lots(k, a), ...TRIG_FORM } },
  same: (v) => [kind, v.i],
  steps({ i, k }) { const { a, how } = items[i]; return [...how, `${k === 1 ? 'What’s left is' : `The ${k} stays in front`}: ${m(lots(k, a))}`] },
  slips: ({ i, k }) => items[i].not.map(([x, note]): Wrong => [lots(k, x), note]),
})

// ---------- 21.07 Basic trig identities ----------

/** Each function as powers of sine and of cosine. */
const POWERS: Readonly<Record<Fn, readonly [number, number]>> = { sin: [1, 0], cos: [0, 1], tan: [1, -1], csc: [-1, 0], sec: [0, -1], cot: [-1, 1] }
const PLAIN: Readonly<Record<string, string>> = { tan: '(sin x)/(cos x)', csc: '1/(sin x)', sec: '1/(cos x)', cot: '(cos x)/(sin x)' }
/** Two of the six, multiplied or divided, that come to one of the six or to 1. */
function pairItem(f: Fn, g: Fn, over: boolean): Item | null {
  const [a, b] = POWERS[f], [c, d] = POWERS[g], s = a + (over ? -c : c), t = b + (over ? -d : d), hit = s === 0 && t === 0 ? '1' : (Object.keys(POWERS) as Fn[]).find((h) => POWERS[h][0] === s && POWERS[h][1] === t)
  if (!hit || f === g || (over && (f === 'sin' || f === 'cos') && (g === 'sin' || g === 'cos'))) return null
  const swaps = [f, g].filter((h) => PLAIN[h]), e = over ? `(${f} x)/(${g} x)` : `${f} x ${g} x`, a_ = hit === '1' ? '1' : `${hit} x`
  const top = `${s > 0 ? 'sine' : t > 0 ? 'cosine' : ''}`, low = `${s < 0 ? 'sine' : t < 0 ? 'cosine' : ''}`
  return {
    e, a: a_,
    how: [`Write it all with sine and cosine: ${swaps.map((h) => m(`${h} x = ${PLAIN[h]}`)).join(' and ')}.`, `${over ? `${PLAIN[g] ? 'Dividing by a fraction turns it upside down' : `Dividing by ${NAME[g]} puts it on the bottom`}. Then whatever` : 'Whatever'} is on both the top and the bottom cancels.`, ...(hit === '1' ? ['Everything cancels, and that leaves 1.'] : [`That leaves ${top || '1'}${low ? ` over ${low}` : ''}.`])],
    not: [...(hit === '1' ? [['0', 'Things that cancel leave 1, not 0.'] as const] : [[`${({ sin: 'cos', cos: 'sin', tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' } as const)[hit]} x`, 'Check which one is left, and whether it’s on the top or the bottom.'] as const]), ...(over ? [] : [[`(${f} x)/(${g} x)`, 'That divides. These are multiplied.'] as const])],
  }
}
const FNS = Object.keys(POWERS) as Fn[]
const PAIRS: readonly Item[] = FNS.flatMap((f) => FNS.flatMap((g) => [...(f < g ? [pairItem(f, g, false)] : []), pairItem(f, g, true)])).filter((x) => x !== null)
const ONE = '`sin^2 x + cos^2 x = 1`', SEC = '`1 + tan^2 x = sec^2 x`', CSC = '`1 + cot^2 x = csc^2 x`'
const SQUARES: readonly Item[] = [
  { e: '(1 − cos^2 x)/(sin x)', a: 'sin x', how: [`From ${ONE}, the top is ${m('sin^2 x')}.`, 'One sine on top cancels the one below.'], not: [['1', 'The top is a square, so one sine is left.'], ['csc x', 'The sine left over is on top.'], ['cos x', `${m('1 − cos^2 x')} is ${m('sin^2 x')}.`]] },
  { e: '(1 − sin^2 x)/(cos x)', a: 'cos x', how: [`From ${ONE}, the top is ${m('cos^2 x')}.`, 'One cosine on top cancels the one below.'], not: [['1', 'The top is a square, so one cosine is left.'], ['sec x', 'The cosine left over is on top.'], ['sin x', `${m('1 − sin^2 x')} is ${m('cos^2 x')}.`]] },
  { e: '(1 − cos^2 x)/(cos^2 x)', a: 'tan^2 x', how: [`From ${ONE}, the top is ${m('sin^2 x')}.`, 'Sine over cosine is tangent, and both are squared.'], not: [['cot^2 x', 'That’s upside down.'], ['tan x', 'Both are squared, so the tangent is too.'], ['1', `${m('1 − cos^2 x')} isn’t ${m('cos^2 x')}. It’s ${m('sin^2 x')}.`]] },
  { e: '(1 − sin^2 x)/(sin^2 x)', a: 'cot^2 x', how: [`From ${ONE}, the top is ${m('cos^2 x')}.`, 'Cosine over sine is cotangent, and both are squared.'], not: [['tan^2 x', 'That’s upside down.'], ['cot x', 'Both are squared, so the cotangent is too.']] },
  { e: '(1 − cos^2 x) csc x', a: 'sin x', how: [`From ${ONE}, the part in parentheses is ${m('sin^2 x')}.`, `${m('csc x = 1/(sin x)')}, so it cancels one of the two sines.`], not: [['sin^3 x', 'Cosecant is 1 over sine, so it takes one away.'], ['1', 'There are two sines, and only one cancels.']] },
  { e: '(1 − sin^2 x) sec x', a: 'cos x', how: [`From ${ONE}, the part in parentheses is ${m('cos^2 x')}.`, `${m('sec x = 1/(cos x)')}, so it cancels one of the two cosines.`], not: [['cos^3 x', 'Secant is 1 over cosine, so it takes one away.'], ['1', 'There are two cosines, and only one cancels.']] },
  { e: '(sec^2 x − 1)/(tan x)', a: 'tan x', how: [`Divide ${ONE} by ${m('cos^2 x')}, and it reads ${SEC}.`, `So the top is ${m('tan^2 x')}. One tangent cancels the one below.`], not: [['1', 'The top is a square, so one tangent is left.'], ['cot x', 'The tangent left over is on top.'], ['sec x', `${m('sec^2 x − 1')} is ${m('tan^2 x')}.`]] },
  { e: '(csc^2 x − 1) tan x', a: 'cot x', how: [`Divide ${ONE} by ${m('sin^2 x')}, and it reads ${CSC}.`, `So the part in parentheses is ${m('cot^2 x')}. Tangent is 1 over cotangent, so it cancels one of the two.`], not: [['tan x', 'It’s a cotangent that’s left.'], ['1', 'There are two cotangents, and only one cancels.']] },
  { e: '(1 + tan^2 x) cos^2 x', a: '1', how: [`Divide ${ONE} by ${m('cos^2 x')}, and it reads ${SEC}.`, `So it’s ${m('sec^2 x cos^2 x')}, and those are 1 over each other.`], not: [['cos^2 x', 'The tangent squared doesn’t go away by itself.'], ['sin^2 x', 'Multiply the 1 by the cosine squared too.']] },
  { e: '(1 + tan^2 x) cos x', a: 'sec x', how: [`Divide ${ONE} by ${m('cos^2 x')}, and it reads ${SEC}.`, `So it’s ${m('sec^2 x cos x')}. The cosine cancels one of the two secants.`], not: [['1', 'There are two secants, and only one cancels.'], ['cos x', 'That’s upside down. A secant is left, and it’s 1 over cosine.']] },
  { e: '(1 + cot^2 x) sin x', a: 'csc x', how: [`Divide ${ONE} by ${m('sin^2 x')}, and it reads ${CSC}.`, `So it’s ${m('csc^2 x sin x')}. The sine cancels one of the two cosecants.`], not: [['1', 'There are two cosecants, and only one cancels.'], ['sec x', `${m('1 + cot^2 x')} is ${m('csc^2 x')}.`]] },
  { e: '(sec^2 x − 1) cos^2 x', a: 'sin^2 x', how: [`From ${SEC}, the part in parentheses is ${m('tan^2 x')}.`, `${m('tan^2 x = (sin^2 x)/(cos^2 x)')}, so the cosines cancel.`], not: [['cos^2 x', 'It’s the cosines that cancel.'], ['1', `${m('sec^2 x − 1')} is ${m('tan^2 x')}, not ${m('sec^2 x')}.`]] },
  { e: '(csc^2 x − 1) sin^2 x', a: 'cos^2 x', how: [`From ${CSC}, the part in parentheses is ${m('cot^2 x')}.`, `${m('cot^2 x = (cos^2 x)/(sin^2 x)')}, so the sines cancel.`], not: [['sin^2 x', 'It’s the sines that cancel.'], ['1', `${m('csc^2 x − 1')} is ${m('cot^2 x')}, not ${m('csc^2 x')}.`]] },
  { e: '(sin^2 x)/(1 − sin^2 x)', a: 'tan^2 x', how: [`From ${ONE}, the bottom is ${m('cos^2 x')}.`, 'Sine over cosine is tangent, and both are squared.'], not: [['cot^2 x', 'That’s upside down.'], ['tan x', 'Both are squared, so the tangent is too.']] },
]
const HARDER: readonly Item[] = [
  { e: '1/(1 − sin x) + 1/(1 + sin x)', a: '2 sec^2 x', how: [`Put both over ${m('(1 − sin x)(1 + sin x) = 1 − sin^2 x')}. That’s ${m('cos^2 x')}.`, `The tops add to ${m('(1 + sin x) + (1 − sin x) = 2')}.`, `So it’s ${m('2/(cos^2 x)')}, and 1 over cosine is secant.`], not: [['2 cos^2 x', 'The cosine squared is on the bottom, so it’s secant.'], ['sec^2 x', 'The tops add to 2.'], ['2 csc^2 x', `${m('1 − sin^2 x')} is ${m('cos^2 x')}.`]] },
  { e: '1/(1 − cos x) + 1/(1 + cos x)', a: '2 csc^2 x', how: [`Put both over ${m('(1 − cos x)(1 + cos x) = 1 − cos^2 x')}. That’s ${m('sin^2 x')}.`, `The tops add to ${m('(1 + cos x) + (1 − cos x) = 2')}.`, `So it’s ${m('2/(sin^2 x)')}, and 1 over sine is cosecant.`], not: [['2 sin^2 x', 'The sine squared is on the bottom, so it’s cosecant.'], ['csc^2 x', 'The tops add to 2.'], ['2 sec^2 x', `${m('1 − cos^2 x')} is ${m('sin^2 x')}.`]] },
  { e: '(cos x)/(1 + sin x) + (1 + sin x)/(cos x)', a: '2 sec x', how: [`Over ${m('(1 + sin x) cos x')}, the top is ${m('cos^2 x + (1 + sin x)^2')}.`, `Multiply out the square: ${m('cos^2 x + 1 + 2 sin x + sin^2 x')}. The two squares make 1, so that’s ${m('2 + 2 sin x')}.`, `That’s ${m('2(1 + sin x)')}, and the parentheses cancel. It leaves 2 over cosine.`], not: [['2 cos x', 'The cosine is on the bottom, so it’s secant.'], ['sec x', 'The top comes to twice the part that cancels.'], ['2', 'The cosine on the bottom is still there.']] },
  { e: '(sin x)/(1 + cos x) + (1 + cos x)/(sin x)', a: '2 csc x', how: [`Over ${m('(1 + cos x) sin x')}, the top is ${m('sin^2 x + (1 + cos x)^2')}.`, `Multiply out the square: ${m('sin^2 x + 1 + 2 cos x + cos^2 x')}. The two squares make 1, so that’s ${m('2 + 2 cos x')}.`, `That’s ${m('2(1 + cos x)')}, and the parentheses cancel. It leaves 2 over sine.`], not: [['2 sin x', 'The sine is on the bottom, so it’s cosecant.'], ['csc x', 'The top comes to twice the part that cancels.'], ['2', 'The sine on the bottom is still there.']] },
  { e: '(sin^2 x)/(1 − cos x) − 1', a: 'cos x', how: [`The top is ${m('1 − cos^2 x = (1 − cos x)(1 + cos x)')}.`, `One of those cancels the bottom. That leaves ${m('1 + cos x − 1')}.`], not: [['1 + cos x', 'Take away the 1 at the end.'], ['−cos x', `${m('1 − cos^2 x')} splits into ${m('(1 − cos x)(1 + cos x)')}, and the first one cancels.`]] },
  { e: '(1 − sin x)(1 + sin x) sec x', a: 'cos x', how: [`The two parentheses multiply to ${m('1 − sin^2 x')}, a difference of squares. That’s ${m('cos^2 x')}.`, `${m('sec x = 1/(cos x)')}, so it cancels one of the two cosines.`], not: [['cos^3 x', 'Secant is 1 over cosine, so it takes one away.'], ['1', 'There are two cosines, and only one cancels.']] },
  { e: '(sec x − tan x)(sec x + tan x)', a: '1', how: [`It’s a difference of squares: ${m('sec^2 x − tan^2 x')}.`, `From ${SEC}, those are always 1 apart.`], not: [['sec^2 x + tan^2 x', 'The two middle parts cancel, and the last one is taken away.'], ['0', 'The two squares aren’t equal. They’re 1 apart.']] },
  { e: 'sin x + cos^2 x csc x', a: 'csc x', how: [`Put it all over sine: ${m('(sin^2 x)/(sin x) + (cos^2 x)/(sin x)')}.`, 'The tops add to 1.', '1 over sine is cosecant.'], not: [['sin x', 'The 1 is over sine, so it’s cosecant.'], ['1', 'The sine on the bottom is still there.']] },
  { e: 'cos x + sin x tan x', a: 'sec x', how: [`${m('sin x tan x = (sin^2 x)/(cos x)')}. Put the first part over cosine too: ${m('(cos^2 x)/(cos x)')}.`, 'The tops add to 1.', '1 over cosine is secant.'], not: [['cos x', 'The 1 is over cosine, so it’s secant.'], ['1', 'The cosine on the bottom is still there.']] },
  { e: 'sec x − sin x tan x', a: 'cos x', how: [`Put it all over cosine: ${m('1/(cos x) − (sin^2 x)/(cos x)')}.`, `The top is ${m('1 − sin^2 x')}, which is ${m('cos^2 x')}.`, 'One cosine cancels.'], not: [['sec x', 'The part taken away counts too.'], ['1', 'The top is a square, so one cosine is left.'], ['sin x', `${m('1 − sin^2 x')} is ${m('cos^2 x')}.`]] },
  { e: 'csc x − cos x cot x', a: 'sin x', how: [`Put it all over sine: ${m('1/(sin x) − (cos^2 x)/(sin x)')}.`, `The top is ${m('1 − cos^2 x')}, which is ${m('sin^2 x')}.`, 'One sine cancels.'], not: [['csc x', 'The part taken away counts too.'], ['1', 'The top is a square, so one sine is left.'], ['cos x', `${m('1 − cos^2 x')} is ${m('sin^2 x')}.`]] },
  { e: '(sin x + cos x)^2 + (sin x − cos x)^2', a: '2', how: [`Multiply out both: ${m('sin^2 x + 2 sin x cos x + cos^2 x')}, and the same with a minus in the middle.`, 'The middle parts cancel.', `That leaves ${m('2 sin^2 x + 2 cos^2 x')}, and the two squares make 1.`], not: [['1', 'The two squares come twice.'], ['0', 'Only the middle parts cancel.'], ['4 sin x cos x', 'One middle part is added and one is taken away, so they cancel.']] },
]
const S2107 = skill('ma.s21.07', 'Writing a trig expression in a shorter way that’s always equal.',
  'Tangent is sine over cosine, and cotangent is cosine over sine. Secant is 1 over cosine, and cosecant is 1 over sine. From the Pythagorean theorem, `sin^2 x + cos^2 x = 1`. Divide that by `cos^2 x`: `1 + tan^2 x = sec^2 x`. Divide it by `sin^2 x`: `1 + cot^2 x = csc^2 x`.', [
    simplify('two of them', [6, 0, 0], PAIRS, 4),
    {
      kind: 'squares that add to 1', at: [5, 0, 0], apart: true,
      make(r) { const k = r.int(2, 9), d = r.int(5, 85), c = r.int(1, 12), way = r.int(0, 2); return { q: `What is ${m(way === 0 ? `${k} sin^2 ${d}° + ${k} cos^2 ${d}° + ${c}` : way === 1 ? `${c + k} − ${k} sin^2 ${d}° − ${k} cos^2 ${d}°` : `${c} + ${k}(cos^2 ${d}° + sin^2 ${d}°)`)}?`, v: { k, d, c, way }, num: way === 1 ? c : k + c } },
      steps: ({ k, d, c, way }) => [`There’s no need to work out either one. For any angle, the two squares add to 1: ${m(`sin^2 ${d}° + cos^2 ${d}° = 1`)}.`, ...(way === 2 ? [] : [`Here there are ${k} of each, so together they make ${k}.`]), way === 1 ? `Take that away: ${c + k} − ${k} = ${c}` : `${way === 2 ? `Multiply by ${k}, then add` : 'Then add'}: ${k} + ${c} = ${k + c}`],
      slips: ({ k, c, way }): Wrong[] => (way === 1 ? [[c + k, `The two squares don’t cancel. They add to 1, so ${k} of each makes ${k}.`], [c - k, `${k} of each makes ${k} in all, not ${2 * k}.`], [c + k - 1, `There are ${k} of each, so they make ${k}, not 1.`]] : [[2 * k + c, `${k} of each makes ${k} in all, not ${2 * k}.`], [1 + c, `There are ${k} of each, so they make ${k}, not 1.`], [k, `Don’t leave out the ${c}.`]]),
    },
    simplify('use the squares', [0, 6, 0], SQUARES, 4),
    {
      kind: 'one square from another', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const way = r.int(0, 5), q = r.int(2, 9), p = way === 0 || way === 1 ? r.int(1, q - 1) : way < 4 ? r.int(1, 12) : r.int(q + 1, 13); if (gcd(p, q) > 1) return null; const [f, g] = SQUARE_WAYS[way]; return { q: `For some angle x, ${m(`${f} x = ${N(frac(p, way < 4 ? q : q))}`)}. What is the exact value of ${m(`${g}^2 x`)}?`, v: { way, p, q }, ...exactly(N(squareFrom(way, p, q))) } }),
      steps: ({ way, p, q }) => { const [f, g, id] = SQUARE_WAYS[way], sq = frac(p * p, q * q); return [`${m(f === 'tan' || f === 'cot' ? `${g}^2 x = 1 + ${f}^2 x` : f === 'sec' || f === 'csc' ? `${g}^2 x = ${f}^2 x − 1` : `${g}^2 x = 1 − ${f}^2 x`)}. That’s ${id}.`, `Square what you know: ${m(`(${N(frac(p, q))})^2 = ${N(sq)}`)}.`, f === 'tan' || f === 'cot' ? `Add 1: ${m(`1 + ${N(sq)} = ${N(squareFrom(way, p, q))}`)}` : f === 'sec' || f === 'csc' ? `Take away 1: ${m(`${N(sq)} − 1 = ${N(squareFrom(way, p, q))}`)}` : `Take it from 1: ${m(`1 − ${N(sq)} = ${N(squareFrom(way, p, q))}`)}`] },
      slips: ({ way, p, q }): Wrong[] => [[N(frac(p * p, q * q)), 'That’s the square of what you were given. One more step.'], [N(way < 2 ? frac(q * q + p * p, q * q) : way < 4 ? frac(Math.abs(q * q - p * p), q * q) : frac(p * p + q * q, q * q)), way < 2 ? 'Here the square is taken from 1, not added.' : way < 4 ? 'Here 1 is added to the square.' : 'Here 1 is taken away, not added.'], [N(way < 2 ? frac(q - p, q) : way < 4 ? frac(q + p, q) : frac(p - q, q)), 'It’s the squares that belong together, so square it first.']],
    },
    simplify('a longer one', [0, 0, 6], HARDER, 3),
    {
      kind: 'the sum and the product', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const q = r.int(2, 9), p = r.int(1, q + 3), minus = r.bool(0.4); return gcd(p, q) > 1 || p === q || p * p > 2 * q * q ? null : { q: `For some angle x, ${m(`sin x ${minus ? '−' : '+'} cos x = ${N(frac(p, q))}`)}. What is the exact value of ${m('sin x cos x')}?`, v: { p, q, minus: flag(minus) }, ...exactly(N(frac(minus ? q * q - p * p : p * p - q * q, 2 * q * q))) } }),
      steps: ({ p, q, minus }) => [`Square the ${minus ? 'difference' : 'sum'}. Multiplied out, it’s ${m(`sin^2 x ${minus ? '−' : '+'} 2 sin x cos x + cos^2 x`)}.`, `The two squares make 1. So 1 ${minus ? 'less' : 'plus'} twice the product is ${m(`(${N(frac(p, q))})^2 = ${N(frac(p * p, q * q))}`)}.`, `Twice the product is ${m(minus ? `1 − ${N(frac(p * p, q * q))} = ${N(frac(q * q - p * p, q * q))}` : `${N(frac(p * p, q * q))} − 1 = ${N(frac(p * p - q * q, q * q))}`)}.`, `Halve it: ${m(N(frac(minus ? q * q - p * p : p * p - q * q, 2 * q * q)))}`],
      slips: ({ p, q, minus }): Wrong[] => [[N(frac(minus ? q * q - p * p : p * p - q * q, q * q)), 'That’s twice the product. Halve it.'], [N(frac(p * p, 2 * q * q)), 'The two squares add to 1. Take that away first.'], [N(frac(minus ? p * p - q * q : q * q - p * p, 2 * q * q)), 'Check the sign.']],
    },
  ])
const SQUARE_WAYS: readonly (readonly [Fn, Fn, string])[] = [
  ['sin', 'cos', 'the rule that the two squares add to 1'], ['cos', 'sin', 'the rule that the two squares add to 1'], ['tan', 'sec', `${ONE} divided by ${m('cos^2 x')}`], ['cot', 'csc', `${ONE} divided by ${m('sin^2 x')}`], ['sec', 'tan', `${ONE} divided by ${m('cos^2 x')}`], ['csc', 'cot', `${ONE} divided by ${m('sin^2 x')}`],
]
const squareFrom = (way: number, p: number, q: number) => (way < 2 ? frac(q * q - p * p, q * q) : way < 4 ? frac(q * q + p * p, q * q) : frac(p * p - q * q, q * q))

// ---------- 21.09 Sum and difference formulas ----------

/** (√6 + √2)/4 and the like, by the two signs. */
const quarters = (six: number, two: number): string => (six > 0 ? `(√6 ${two > 0 ? '+' : '−'} √2)/4` : two > 0 ? '(√2 − √6)/4' : '−(√6 + √2)/4')
/** How each angle halfway between the special ones splits into two of them. */
const SPLIT: Readonly<Record<number, readonly [number, number, 1 | -1]>> = { 15: [45, 30, -1], 75: [45, 30, 1], 105: [60, 45, 1], 165: [120, 45, 1], 195: [150, 45, 1], 255: [210, 45, 1], 285: [240, 45, 1], 345: [300, 45, 1] }
const BETWEEN = Object.keys(SPLIT).map(Number)
const mid = (f: 'sin' | 'cos', deg: number): string => { const a = f === 'sin' ? deg : 90 - deg, t = lap(a), s = Math.sin((t * Math.PI) / 180), big = Math.abs(s) > 0.5; return big ? quarters(Math.sign(s), Math.sign(s)) : quarters(Math.sign(s), -Math.sign(s)) }
const FORMULA = (f: string, a: string, b: string, s: number): string => (f === 'sin' ? `sin ${a} cos ${b} ${s > 0 ? '+' : '−'} cos ${a} sin ${b}` : `cos ${a} cos ${b} ${s > 0 ? '−' : '+'} sin ${a} sin ${b}`)
const TURNS: readonly { e: string; a: string; why: string; f: 'sin' | 'cos'; t: number; s: number; back?: true }[] = [
  ...([90, 180, 270] as const).flatMap((t) => (['sin', 'cos'] as const).flatMap((f) => ([1, -1] as const).map((s) => ({ f, t, s, e: `${f}(x ${s > 0 ? '+' : '−'} ${rad(t)})`, ...turned(f, t, s) })))),
  ...([180, 90, 360] as const).flatMap((t) => (['sin', 'cos'] as const).map((f) => ({ f, t, s: -1, back: true as const, e: `${f}(${rad(t)} − x)`, ...from(f, t) }))),
]
function turned(f: 'sin' | 'cos', t: number, s: number): { a: string; why: string } {
  const c = Math.round(Math.cos((t * Math.PI) / 180)), d = Math.round(Math.sin((t * Math.PI) / 180)) * s, [same, other] = f === 'sin' ? [c, d] : [c, -d]
  return { a: same ? `${same < 0 ? '−' : ''}${f} x` : `${other < 0 ? '−' : ''}${f === 'sin' ? 'cos' : 'sin'} x`, why: '' }
}
function from(f: 'sin' | 'cos', t: number): { a: string; why: string } {
  const c = Math.round(Math.cos((t * Math.PI) / 180)), d = Math.round(Math.sin((t * Math.PI) / 180)), [cosPart, sinPart] = f === 'sin' ? [d, -c] : [c, d]
  return { a: cosPart ? `${cosPart < 0 ? '−' : ''}cos x` : `${sinPart < 0 ? '−' : ''}sin x`, why: '' }
}
/** "a 3, 4, 5", "an 8, 15, 17". */
const sidesOf = (...xs: number[]): string => { const t = xs.map(Math.abs).sort((i, j) => i - j).join(', '); return `${t.startsWith('8') ? 'an' : 'a'} ${t}` }
const acuteRatios = ([a, b, c]: readonly [number, number, number]) => ({ s: frac(a, c), c: frac(b, c) })
const S2109 = skill('ma.s21.09', 'Finding the sine or cosine of two angles added or taken apart.',
  'You can’t just add two sines. Both angles’ sines and cosines come in. `sin(a + b) = sin a cos b + cos a sin b`. `cos(a + b) = cos a cos b − sin a sin b`. For `a − b`, the middle sign changes. So an angle made of two you know has an exact value.', [
    {
      kind: 'one angle again', at: [5, 0, 0], told: true, apart: true,
      make: (r) => until(() => { const f = r.pick(['sin', 'cos'] as const), a = r.int(10, 85), b = r.int(5, 60), s = r.pick([1, -1]), t = a + s * b; return t < 5 || t > 89 || a === b ? null : { q: `The expression ${m(FORMULA(f, `${a}°`, `${b}°`, s))} is the ${NAME[f]} of one acute angle. How many degrees is it?`, v: { f, a, b, s }, num: t } }),
      steps: (v) => [`${fOf(v) === 'sin' ? 'Sine times cosine, twice, with the angles trading places' : 'Cosine times cosine, and sine times sine'}: that’s the pattern for a ${NAME[fOf(v)]}.`, fOf(v) === 'sin' ? `With a ${v.s > 0 ? 'plus' : 'minus'} in the middle, the angles are ${v.s > 0 ? 'added' : 'taken apart'}.` : `For a cosine, the sign turns around. A ${v.s > 0 ? 'minus' : 'plus'} in the middle means the angles are ${v.s > 0 ? 'added' : 'taken apart'}.`, `${v.a} ${v.s > 0 ? '+' : '−'} ${v.b} = ${v.a + v.s * v.b}`],
      slips: (v): Wrong[] => [[v.a - v.s * v.b, fOf(v) === 'cos' ? 'For a cosine, the sign in the middle is the opposite one.' : 'For a sine, the sign in the middle is the same as between the angles.'], [Math.abs(90 - v.a - v.s * v.b), `Check whether it’s the pattern for a sine or for a cosine.`]],
    },
    {
      kind: 'fold it up', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const f = r.pick(['sin', 'cos'] as const), goal = r.pick([...FIRST, ...FIRST, 90, 120, 135, 150, 180]), s = r.pick([1, -1]), b = r.int(1, 16) * 5, a = goal - s * b; return a < 5 || a > 200 || a === b || a % 30 === 0 || a % 45 === 0 || b % 30 === 0 || b % 45 === 0 ? null : { q: `What is the exact value of ${m(FORMULA(f, `${a}°`, `${b}°`, s))}?`, v: { f, a, b, s }, ...exactly(said(f, goal)) } }),
      steps: (v) => { const t = v.a + v.s * v.b, f = fOf(v); return [`Neither angle is a special one. But together it’s the pattern for the ${NAME[f]} of ${v.s > 0 ? 'a sum' : 'a difference'}.`, `So it’s ${m(`${f}(${v.a}° ${v.s > 0 ? '+' : '−'} ${v.b}°)`)}, which is ${m(`${f} ${t}°`)}.`, `That one has an exact value: ${m(said(f, t))}`] },
      slips: (v): Wrong[] => { const f = fOf(v), t = v.a + v.s * v.b, back = v.a - v.s * v.b, w = value(f, t)!; return [...(SLANTED.includes(back as never) ? [[said(f, back), f === 'cos' ? 'For a cosine, the sign in the middle is the opposite one.' : 'The sign in the middle is the one between the angles.'] as Wrong] : []), [said(f === 'sin' ? 'cos' : 'sin', t), `That’s the ${f === 'sin' ? 'cosine' : 'sine'}. Look at the pattern again.`], [text([frac(-w[0].p, w[0].q), w[1]]), 'Check the sign.']] },
    },
    {
      kind: 'an angle made of two', at: [0, 5, 0],
      make(r) { const deg = r.pick(BETWEEN), u = flag(r.bool()), f = r.pick(['sin', 'cos'] as const); return { q: `What is the exact value of ${m(at(f, deg, u))}?`, v: { f, deg, u }, ...exactly(mid(f, deg)) } },
      steps(v) { const f = fOf(v) as 'sin' | 'cos', [a, b, s] = SPLIT[v.deg], A = angle(a, v.u), B = angle(b, v.u), one = f === 'sin' ? [value('sin', a)!, value('cos', b)!, value('cos', a)!, value('sin', b)!] : [value('cos', a)!, value('cos', b)!, value('sin', a)!, value('sin', b)!], first = times(one[0], one[1]), second = times(one[2], one[3]), plus = (f === 'sin') === (s > 0); return [`Split it into two angles you know: ${m(`${angle(v.deg, v.u)} = ${A} ${s > 0 ? '+' : '−'} ${B}`)}.`, `For a ${NAME[f]}, that’s ${m(FORMULA(f, v.u ? `(${A})` : A, v.u ? `(${B})` : B, s))}.`, `The first part is ${m(`(${text(one[0])})(${text(one[1])}) = ${text(first)}`)}, and the second is ${m(`(${text(one[2])})(${text(one[3])}) = ${text(second)}`)}.`, `${plus ? 'Add them' : 'Take the second from the first'}: ${m(mid(f, v.deg))}`] },
      slips(v) { const f = fOf(v) as 'sin' | 'cos', all = [quarters(1, 1), quarters(1, -1), quarters(-1, 1), quarters(-1, -1)], me = mid(f, v.deg); return all.filter((x) => x !== me).map((x): Wrong => [x, /^−|^\(√2/.test(x) === /^−|^\(√2/.test(me) || (me.startsWith('−') ? x === '(√6 + √2)/4' : me.startsWith('(√2') ? x === '(√6 − √2)/4' : me === '(√6 + √2)/4' ? x.startsWith('−') : x === '(√2 − √6)/4') ? (Math.abs(all.indexOf(x) - all.indexOf(me)) === 1 && !(all.indexOf(x) + all.indexOf(me) === 3) ? `Check the sign in the middle of the formula.${f === 'cos' ? ' For a cosine it’s the opposite one.' : ''}` : 'Check the sign, from the quadrant it ends in.') : 'Check the signs of the two parts.']) },
    },
    {
      kind: 'from two triangles', at: [0, 6, 0], told: true, apart: true,
      make: (r) => until(() => { const A = neat(r, 17), B = neat(r, 17), a = acuteRatios(A), b = acuteRatios(B), f = r.pick(['sin', 'cos'] as const), s = r.pick([1, -1]), sa = r.bool(), sb = r.bool(); if (A[2] === B[2]) return null; const n = f === 'sin' ? A[0] * B[1] + s * A[1] * B[0] : A[1] * B[1] - s * A[0] * B[0]; return n === 0 ? null : { q: `Angles A and B are both acute, with ${m(sa ? `sin A = ${N(a.s)}` : `cos A = ${N(a.c)}`)} and ${m(sb ? `sin B = ${N(b.s)}` : `cos B = ${N(b.c)}`)}. What is the exact value of ${m(`${f}(A ${s > 0 ? '+' : '−'} B)`)}?`, v: { f, s, a: A[0], b: A[1], c: A[2], p: B[0], q: B[1], h: B[2], sa: flag(sa), sb: flag(sb) }, ...exactly(N(frac(n, A[2] * B[2]))) } }),
      steps(v) { const f = fOf(v), sine = f === 'sin', n = sine ? v.a * v.q + v.s * v.b * v.p : v.b * v.q - v.s * v.a * v.p, plus = sine === v.s > 0, low = v.c * v.h, [x, y] = sine ? [v.a * v.q, v.b * v.p] : [v.b * v.q, v.a * v.p]; return [`Find the two that are missing. A comes from ${sidesOf(v.a, v.b, v.c)} triangle, so ${v.sa ? 'cos' : 'sin'} A is ${m(N(frac(v.sa ? v.b : v.a, v.c)))}. B comes from ${sidesOf(v.p, v.q, v.h)} one, so ${v.sb ? 'cos' : 'sin'} B is ${m(N(frac(v.sb ? v.q : v.p, v.h)))}.`, `${m(`${f}(A ${v.s > 0 ? '+' : '−'} B) = ${FORMULA(f, 'A', 'B', v.s)}`)}.`, `Put them in. The parts are ${m(`${x}/${low}`)} and ${m(`${y}/${low}`)}.`, `${plus ? 'Add' : 'Take the second from the first'}: ${m(`(${x} ${plus ? '+' : '−'} ${y})/${low} = ${N(frac(n, low))}`)}`] },
      slips(v) { const sine = fOf(v) === 'sin', low = v.c * v.h, plus = (n: number, d = low) => N(frac(n, d)); return [[sine ? plus(v.a * v.q - v.s * v.b * v.p) : plus(v.b * v.q + v.s * v.a * v.p), sine ? 'For a sine, the sign in the middle is the same as between the angles.' : 'For a cosine, the sign in the middle is the opposite one.'], [sine ? plus(v.a * v.h + v.s * v.p * v.c) : plus(v.b * v.h + v.s * v.q * v.c), `A ${NAME[fOf(v)]} doesn’t split up like that. Both angles’ sines and cosines come in.`], [sine ? plus(v.b * v.q - v.s * v.a * v.p) : plus(v.a * v.q + v.s * v.b * v.p), `That’s the ${sine ? 'cosine' : 'sine'}’s formula.`]] },
    },
    {
      kind: 'a quarter turn or more', at: [0, 0, 4],
      make(r) { const i = r.int(0, TURNS.length - 1); return { q: `Simplify ${m(TURNS[i].e)}.`, v: { i }, text: TURNS[i].a, ...TRIG_FORM } },
      steps({ i }) { const { f, t, s, back, a } = TURNS[i], T = rad(t), [p, q] = back ? [t === 90 && !T.includes('/') ? T : `(${T})`, 'x'] : ['x', `(${T})`]; return [`Use the formula for ${f === 'sin' ? 'a sine' : 'a cosine'}: ${m(FORMULA(f, p, q, s))}.`, `Look up the turn: ${m(`${at('cos', t, 1)} = ${said('cos', t)}`)} and ${m(`${at('sin', t, 1)} = ${said('sin', t)}`)}.`, `One part is multiplied by 0 and goes away. What’s left is ${m(a)}`] },
      slips({ i }) { const { f, a } = TURNS[i], g = a.includes('sin') ? 'cos' : 'sin'; return [[a.startsWith('−') ? a.slice(1) : `−${a}`, 'Check the sign, from the part that’s left.'], [`${f} x`, `The turn moves the point, so it changes the ${NAME[f]}.`], [`${g} x`, 'Check which part is multiplied by 0.'], [`−${g} x`, 'Check which part is multiplied by 0.']] },
    },
    {
      kind: 'two that meet', at: [0, 0, 5],
      make(r) { const t = r.pick(FIRST), way = r.int(0, 3), k = r.pick([1, 1, 2, 3, 4]), swap = r.bool(); return { q: `Simplify ${m(meet(way, t, k, swap)[0])}.`, v: { t, way, k, swap: flag(swap) }, text: meet(way, t, k, swap)[1], ...TRIG_FORM } },
      steps({ t, way, k, swap }) { const f = way < 2 ? 'sin' : 'cos', T = `(${rad(t)})`, [, , inner] = meet(way, t, k, !!swap), plus = way === 0 || way === 2; return [`Open up both: ${m(FORMULA(f, 'x', T, 1))}, and the same with ${f === 'sin' ? 'a minus' : 'a plus'} in the middle.`, `${plus ? 'Added' : 'Taken apart'}, one part cancels and the other comes twice: ${m(inner)}.`, ...meetEnd(way, t, k, !!swap)] },
      slips({ t, way, k, swap }) { const [, ans] = meet(way, t, k, !!swap), g = ans.includes('sin') ? 'cos' : 'sin'; return [[ans.replace(/sin|cos/, g), 'The other part is the one that cancels.'], [ans.startsWith('−') ? ans.slice(1) : `−${ans}`, 'Check which one is taken from which.'], ['0', 'Only one of the two parts cancels.']] },
    },
    {
      kind: 'tangents added', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const [a, b, c, d] = [r.int(1, 5), r.int(1, 6), r.int(1, 5), r.int(1, 6)], s = r.pick([1, -1]), low = b * d - s * a * c, top = a * d + s * c * b; return gcd(a, b) > 1 || gcd(c, d) > 1 || low === 0 || top === 0 || (a === c && b === d) || Math.abs(low) > 40 ? null : { q: `Say that ${m(`tan A = ${N(frac(a, b))}`)} and ${m(`tan B = ${N(frac(c, d))}`)}. What is the exact value of ${m(`tan(A ${s > 0 ? '+' : '−'} B)`)}?`, v: { a, b, c, d, s }, ...exactly(N(frac(top, low))) } }),
      steps: ({ a, b, c, d, s }) => [`Divide the sine’s formula by the cosine’s, and every part by both cosines. That gives ${m(s > 0 ? '(tan A + tan B)/(1 − tan A tan B)' : '(tan A − tan B)/(1 + tan A tan B)')}.`, `The top: ${m(`${N(frac(a, b))} ${s > 0 ? '+' : '−'} ${N(frac(c, d))} = ${N(frac(a * d + s * c * b, b * d))}`)}.`, `The bottom: ${m(`1 ${s > 0 ? '−' : '+'} (${N(frac(a, b))})(${N(frac(c, d))}) = ${N(frac(b * d - s * a * c, b * d))}`)}.`, `Divide: ${m(N(frac(a * d + s * c * b, b * d - s * a * c)))}`],
      slips: ({ a, b, c, d, s }): Wrong[] => [[N(frac(a * d + s * c * b, b * d)), 'That’s only the top. Tangents don’t just add.'], ...(b * d + s * a * c ? [[N(frac(a * d + s * c * b, b * d + s * a * c)), `On the bottom, the sign is the opposite one: ${s > 0 ? 'a minus' : 'a plus'} here.`] as Wrong] : []), [N(frac(b * d - s * a * c, a * d + s * c * b)), 'That’s upside down.']],
    },
  ])
/** Two opened up and added, or one taken from the other: the question, its answer, and what's left in between. */
function meet(way: number, t: number, k: number, swap: boolean): [string, string, string] {
  const T = rad(t), f = way < 2 ? 'sin' : 'cos', p = `${f}(x + ${T})`, q = `${f}(x − ${T})`, K = k === 1 ? '' : `${k} `, plus = way === 0 || way === 2
  // sin(x + a) + sin(x − a) = 2 sin x cos a; with a minus, 2 cos x sin a. For cosines: 2 cos x cos a, and −2 sin x sin a.
  const g = way === 0 || way === 3 ? 'sin' : 'cos', v = value(plus ? 'cos' : 'sin', t)!, sign = way === 3 ? -1 : 1, turn = !plus && swap ? -1 : 1, all = times(whole(2 * k * sign * turn), v), c = text(all)
  const [x, y] = swap ? [q, p] : [p, q]
  return [`${K}${x} ${plus ? '+' : '−'} ${K}${y}`, `${c === '1' ? '' : c === '−1' ? '−' : c.includes('√') && !/\d√/.test(c) ? `${c} ` : `${c} `}${g} x`, `${sign * turn < 0 ? '−' : ''}2 ${g} x ${at(plus ? 'cos' : 'sin', t, 1)}`]
}

/** The end of that: the number put in, and then the ones in front counted. */
function meetEnd(way: number, t: number, k: number, swap: boolean): string[] {
  const plus = way === 0 || way === 2, f = plus ? 'cos' : 'sin', [, one, inner] = meet(way, t, 1, swap), [, ans] = meet(way, t, k, swap)
  return [`${m(`${at(f, t, 1)} = ${said(f, t)}`)}, so ${m(inner)} is ${m(one)}${k > 1 ? '.' : ''}`, ...(k > 1 ? [`There are ${k} of those: ${m(ans)}`] : [])]
}

// ---------- 21.10 Double and half angles ----------

const DOUBLE: Readonly<Record<string, string>> = { sin: '`sin 2x = 2 sin x cos x`', cos: '`cos 2x = cos^2 x − sin^2 x`', tan: '`tan 2x = (2 tan x)/(1 − tan^2 x)`' }
const SHORTER: readonly Item[] = [
  { e: '(sin 2x)/(sin x)', a: '2 cos x', how: [`${DOUBLE.sin}, so the top is that.`, 'The sine cancels the one below.'], not: [['2', `${m('sin 2x')} isn’t ${m('2 sin x')}.`], ['cos x', 'The 2 stays.']] },
  { e: '(sin 2x)/(2 cos^2 x)', a: 'tan x', how: [`${DOUBLE.sin}, so the top is that.`, 'The 2s cancel, and one cosine does.', 'That leaves sine over cosine.'], not: [['cot x', 'That’s upside down.'], ['sin x', 'One cosine is still on the bottom.']] },
  { e: '(sin 2x)/(2 sin^2 x)', a: 'cot x', how: [`${DOUBLE.sin}, so the top is that.`, 'The 2s cancel, and one sine does.', 'That leaves cosine over sine.'], not: [['tan x', 'That’s upside down.'], ['cos x', 'One sine is still on the bottom.']] },
  { e: '(sin 2x)/(1 + cos 2x)', a: 'tan x', how: [`Pick the form that gets rid of the 1: ${m('cos 2x = 2 cos^2 x − 1')}. The bottom is ${m('2 cos^2 x')}.`, `The top is ${m('2 sin x cos x')}. The 2s cancel, and one cosine does.`, 'That leaves sine over cosine.'], not: [['cot x', 'That’s upside down.'], ['tan 2x', 'The 1 can’t be left out.']] },
  { e: '(1 − cos 2x)/(sin 2x)', a: 'tan x', how: [`Pick the form that gets rid of the 1: ${m('cos 2x = 1 − 2 sin^2 x')}. The top is ${m('2 sin^2 x')}.`, `The bottom is ${m('2 sin x cos x')}. The 2s cancel, and one sine does.`, 'That leaves sine over cosine.'], not: [['cot x', 'That’s upside down.'], ['sin x', 'A cosine is still on the bottom.']] },
  { e: '(1 + cos 2x)/(sin 2x)', a: 'cot x', how: [`Pick the form that gets rid of the 1: ${m('cos 2x = 2 cos^2 x − 1')}. The top is ${m('2 cos^2 x')}.`, `The bottom is ${m('2 sin x cos x')}. The 2s cancel, and one cosine does.`, 'That leaves cosine over sine.'], not: [['tan x', 'That’s upside down.'], ['cos x', 'A sine is still on the bottom.']] },
  { e: 'cos 2x + 2 sin^2 x', a: '1', how: [`Pick the form with a sine in it: ${m('cos 2x = 1 − 2 sin^2 x')}.`, 'The two parts with sine cancel.'], not: [['cos^2 x', `${m('cos 2x')} also takes away ${m('sin^2 x')}, so none is left over.`], ['0', 'The 1 is still there.']] },
  { e: '2 cos^2 x − cos 2x', a: '1', how: [`Pick the form with a cosine in it: ${m('cos 2x = 2 cos^2 x − 1')}.`, 'The two parts with cosine cancel, and taking away −1 adds 1.'], not: [['−1', 'Taking away −1 adds 1.'], ['0', 'The 1 is still there.']] },
  { e: 'sin 2x csc x', a: '2 cos x', how: [`${DOUBLE.sin}, and ${m('csc x = 1/(sin x)')}.`, 'The sines cancel.'], not: [['2', `${m('sin 2x')} isn’t ${m('2 sin x')}.`], ['2 sin x', 'It’s the sines that cancel.']] },
  { e: 'sin 2x sec x', a: '2 sin x', how: [`${DOUBLE.sin}, and ${m('sec x = 1/(cos x)')}.`, 'The cosines cancel.'], not: [['2 cos x', 'It’s the cosines that cancel.'], ['2 tan x', `${m('sin 2x')} isn’t ${m('2 sin x')}.`]] },
  { e: '(cos 2x)/(cos x − sin x)', a: 'cos x + sin x', how: [`${DOUBLE.cos}. That’s a difference of squares: ${m('(cos x − sin x)(cos x + sin x)')}.`, 'The first one cancels the bottom.'], not: [['cos x − sin x', 'That one cancels. The other one is left.'], ['1', 'The top is a product of two, and only one cancels.']] },
]
/** What a doubled angle's sine, cosine or tangent is from the angle's own x across, y up and r out. */
const twice = (g: Fn, x: number, y: number, r: number) => (g === 'sin' ? frac(2 * x * y, r * r) : g === 'cos' ? frac(x * x - y * y, r * r) : frac(2 * x * y, x * x - y * y))
const doubled = (r: R, quarter: boolean) => until(() => {
  const [a, b, c] = neat(r, 25), q = quarter ? r.pick([2, 3, 4]) : 1, x = q === 2 || q === 3 ? -a : a, y = q > 2 ? -b : b, f = r.pick(quarter ? (['sin', 'cos'] as const) : THREE), g = r.pick(THREE), v = f === 'sin' ? frac(y, c) : f === 'cos' ? frac(x, c) : frac(y, x)
  return { q: `${quarter ? `Angle x ends in the ${PART[q]} quadrant, and` : 'Angle x is acute, and'} ${m(`${f} x = ${N(v)}`)}. What is the exact value of ${m(`${g} 2x`)}?`, v: { f, g, x, y, c, q }, ...exactly(N(twice(g, x, y, c))) }
})
const doubledSteps = (v: Vals): string[] => {
  const f = fOf(v), g = fOf(v, 'g'), s = N(frac(v.y, v.c)), c = N(frac(v.x, v.c)), t = N(frac(v.y, v.x)), sides = sidesOf(v.x, v.y, v.c), ans = N(twice(g, v.x, v.y, v.c)), p = (n: string) => (n.startsWith('−') || n.includes('/') ? `(${n})` : n)
  const need = g === 'sin' ? (f === 'tan' ? `sin x is ${m(s)} and cos x is ${m(c)}` : f === 'sin' ? `cos x is ${m(c)}` : `sin x is ${m(s)}`) : g === 'tan' ? (f === 'tan' ? '' : `tan x is ${m(t)}`) : f === 'tan' ? `sin x is ${m(s)} and cos x is ${m(c)}` : f === 'sin' ? `cos x is ${m(c)}` : `sin x is ${m(s)}`
  return [
    ...(need ? [`It comes from ${sides} triangle${v.q > 1 ? `, with the signs of the ${PART[v.q]} quadrant` : ''}. So ${need}.`] : []),
    `Use the formula: ${DOUBLE[g]}.`,
    g === 'sin' ? `Put them in: ${m(`2${p(s)}${p(c)} = ${ans}`)}` : g === 'cos' ? `Put them in: ${m(`(${c})^2 − (${s})^2 = ${ans}`)}` : `The top is ${m(`2${p(t)} = ${N(frac(2 * v.y, v.x))}`)}, and the bottom is ${m(`1 − (${t})^2 = ${N(frac(v.x * v.x - v.y * v.y, v.x * v.x))}`)}. Divide: ${m(ans)}`,
  ]
}
const doubledSlips = (v: Vals): Wrong[] => {
  const g = fOf(v, 'g'), own = g === 'sin' ? frac(v.y, v.c) : g === 'cos' ? frac(v.x, v.c) : frac(v.y, v.x), w = twice(g, v.x, v.y, v.c)
  return [[N(frac(2n * own.p, own.q)), `Doubling the angle doesn’t double the ${NAME[g]}.`], ...(g === 'sin' ? [[N(frac(v.x * v.y, v.c * v.c)), 'The 2 in front is missing.'] as Wrong] : g === 'cos' ? [[N(frac(v.y * v.y - v.x * v.x, v.c * v.c)), 'That’s the wrong way around: cosine’s square comes first.'] as Wrong, ['1', 'The squares are taken apart here, not added.'] as Wrong] : [[N(frac(2 * v.x * v.y, v.x * v.x + v.y * v.y)), 'The bottom is 1 less the square, not 1 plus it.'] as Wrong]), [N(frac(-w.p, w.q)), 'Check the sign.']]
}
/** cos x for an x whose half is the angle in a neat triangle. */
const halved = (r: R, far: boolean) => until(() => {
  const [a, b, c] = neat(r), g = r.pick(['sin', 'cos', 'tan'] as const), x = far ? -b : b, cos2 = frac(b * b - a * a, c * c)
  if (c > 17 || (far ? false : a === b)) return null
  return { q: `Angle x is between ${far ? '180° and 360°' : '0° and 180°'}, and ${m(`cos x = ${N(cos2)}`)}. What is the exact value of ${m(`${g}(x/2)`)}?`, v: { g, a, b: x, c, far: flag(far) }, ...exactly(N(g === 'sin' ? frac(a, c) : g === 'cos' ? frac(x, c) : frac(a, x))) }
})
const halvedSteps = (v: Vals): string[] => {
  const g = fOf(v, 'g'), C = frac(v.b * v.b - v.a * v.a, v.c * v.c), up = frac(v.a * v.a, v.c * v.c), right = frac(v.b * v.b, v.c * v.c), s = m('sin^2(x/2) = (1 − cos x)/2'), c = m('cos^2(x/2) = (1 + cos x)/2'), b = N(frac(v.b, v.c)), a = N(frac(v.a, v.c))
  return [
    `Half of x is between ${v.far ? '90° and 180°, so its sine is positive and its cosine is negative' : '0° and 90°, so its sine and cosine are both positive'}.`,
    ...(g === 'cos' ? [] : [`Use ${s}.`, `Put in ${m(N(C))}: that’s ${m(N(up))}${g === 'sin' ? '' : `, so the sine is ${m(a)}`}.`]),
    ...(g === 'sin' ? [] : [`Use ${c}.`, `Put in ${m(N(C))}: that’s ${m(N(right))}${g === 'cos' ? '' : `, so the cosine is ${m(b)}`}.`]),
    g === 'sin' ? `Take the positive root: ${m(a)}` : g === 'cos' ? `Take the ${v.far ? 'negative' : 'positive'} root: ${m(b)}` : `Tangent is sine over cosine: ${m(N(frac(v.a, v.b)))}`,
  ]
}
const halvedSlips = (v: Vals): Wrong[] => { const g = fOf(v, 'g'), C = frac(v.b * v.b - v.a * v.a, v.c * v.c), mine = g === 'sin' ? frac(v.a, v.c) : g === 'cos' ? frac(v.b, v.c) : frac(v.a, v.b); return [[N(frac(-mine.p, mine.q)), `Check the sign. Half of x is in the ${v.far ? 'second' : 'first'} quadrant.`], ...(g === 'tan' ? [[N(frac(v.b, v.a)), 'That’s upside down. Tangent is sine over cosine.'] as Wrong] : [[N(frac(C.p, 2n * C.q)), 'Halving the angle doesn’t halve the cosine.'] as Wrong, [N(frac(mine.p * mine.p, mine.q * mine.q)), 'That’s the square. Take its root.'] as Wrong, [N(g === 'sin' ? frac(Math.abs(v.b), v.c) : frac(Math.sign(v.b) * v.a, v.c)), `That’s the size of the ${g === 'sin' ? 'cosine: it has 1 plus cos x' : 'sine: it has 1 less cos x'}.`] as Wrong])] }
const FOLDS: readonly (readonly [e: (a: string) => string, f: Fn, k: number, how: string])[] = [
  [(a) => `2 sin ${a} cos ${a}`, 'sin', 1, DOUBLE.sin], [(a) => `sin ${a} cos ${a}`, 'sin', 2, `${DOUBLE.sin}, and this is half of that`],
  [(a) => `cos^2 ${a} − sin^2 ${a}`, 'cos', 1, DOUBLE.cos], [(a) => `1 − 2 sin^2 ${a}`, 'cos', 1, '`cos 2x = 1 − 2 sin^2 x`, one of its other forms'], [(a) => `2 cos^2 ${a} − 1`, 'cos', 1, '`cos 2x = 2 cos^2 x − 1`, one of its other forms'],
]
const S2110 = skill('ma.s21.10', 'Going from an angle’s sine and cosine to those of its double or its half.',
  'Put x in the sum formulas twice. `sin 2x = 2 sin x cos x`. `cos 2x = cos^2 x − sin^2 x`. It’s also `1 − 2 sin^2 x` or `2 cos^2 x − 1`. Turned around, they halve x: `sin^2(x/2) = (1 − cos x)/2` and `cos^2(x/2) = (1 + cos x)/2`. Its quadrant gives the sign.', [
    { kind: 'double it', at: [5, 0, 0], told: true, apart: true, make: (r) => doubled(r, false), steps: doubledSteps, slips: doubledSlips },
    {
      kind: 'spot the double', at: [5, 0, 0],
      // In radians, only where both functions of it fit one line of a small phone.
      make(r) { const i = r.int(0, FOLDS.length - 1), deg = r.pick([15, 75, 105, 165, 30, 60, 22.5, 67.5].slice(0, 6)), rads = deg <= 60 && r.bool(0.4), [e, f, k] = FOLDS[i], t = r.bool(0.3) ? 22.5 : deg, A = t === 22.5 ? '(π/8)' : rads ? `(${rad(t)})` : `${t}°`, v = value(f, 2 * t)!; return { q: `What is the exact value of ${m(e(A))}?`, v: { i, t: 2 * t, rads: flag(rads || t === 22.5) }, ...exactly(text(times(v, whole(frac(1, k))))) } },
      steps({ i, t, rads }) { const [, f, k, how] = FOLDS[i], v = value(f, t)!; return [`This is a formula read backward: ${how}.`, `So it’s ${k === 2 ? 'half of ' : ''}${m(at(f, t, rads))}, with the angle doubled.`, `${m(`${at(f, t, rads)} = ${text(v)}`)}${k === 2 ? `, and half of that is ${m(text(times(v, whole(frac(1, 2)))))}` : ''}`] },
      slips({ i, t }): Wrong[] { const [, f, k] = FOLDS[i], h = whole(frac(1, k)), g = f === 'sin' ? 'cos' : 'sin'; return [[text(times(value(g, t)!, h)), `That’s for the ${NAME[g]} of the double. Check which formula it is.`], ...(k === 2 ? [[said(f, t), 'There’s no 2 in front here, so it’s only half of that.'] as Wrong] : []), [text(times(value(f, t)!, whole(frac(-1, k)))), 'Check the sign.'], ...(t % 60 === 0 ? [[text(times(value(f, t / 2) ?? whole(0), h)), 'The angle is doubled.'] as Wrong] : [])] },
    },
    { kind: 'double it, past the first quarter', at: [0, 5, 0], told: true, apart: true, make: (r) => doubled(r, true), steps: doubledSteps, slips: doubledSlips },
    { kind: 'half of it', at: [0, 5, 0], told: true, apart: true, make: (r) => halved(r, false), steps: halvedSteps, slips: halvedSlips },
    { kind: 'half of a bigger one', at: [0, 0, 4], told: true, apart: true, make: (r) => halved(r, true), steps: halvedSteps, slips: halvedSlips },
    {
      kind: 'undo the doubling', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const q = r.int(2, 9), p = r.int(1, q - 1), f = r.pick(['sin', 'cos'] as const), n = f === 'sin' ? q * q - 2 * p * p : 2 * p * p - q * q; return gcd(p, q) > 1 ? null : { q: `Angle x is acute, and ${m(`cos 2x = ${N(frac(n, q * q))}`)}. What is the exact value of ${m(`${f} x`)}?`, v: { f, p, q, n }, ...exactly(N(frac(p, q))) } }),
      steps: (v) => { const sine = fOf(v) === 'sin', C = N(frac(v.n, v.q * v.q)), sq = N(frac(v.p * v.p, v.q * v.q)); return [`Pick the form with only ${sine ? 'sine' : 'cosine'} in it: ${m(sine ? 'cos 2x = 1 − 2 sin^2 x' : 'cos 2x = 2 cos^2 x − 1')}.`, sine ? `So twice the square is ${m(`1 − ${C.startsWith('−') ? `(${C})` : C} = ${N(frac(2 * v.p * v.p, v.q * v.q))}`)}, and the square is ${m(sq)}.` : `So twice the square is ${m(`1 + ${C.startsWith('−') ? `(${C})` : C} = ${N(frac(2 * v.p * v.p, v.q * v.q))}`)}, and the square is ${m(sq)}.`, `x is acute, so take the positive root: ${m(N(frac(v.p, v.q)))}`] },
      slips: (v): Wrong[] => [[N(frac(v.p * v.p, v.q * v.q)), 'That’s the square. Take its root.'], [N(frac(v.n, 2 * v.q * v.q)), 'Halving the angle doesn’t halve the cosine.'], [N(frac(-v.p, v.q)), 'An acute angle’s sine and cosine are positive.'], [N(frac(2 * v.p * v.p, v.q * v.q)), 'That’s twice the square. Halve it, then take the root.']],
    },
    simplify('a shorter way', [0, 0, 5], SHORTER, 3),
  ])

// ---------- 21.11 Trig equations ----------

/** Every angle from 0 up to 360° where a function has an exact value. */
const where = (f: Fn, v: string): number[] => [...SLANTED, ...STRAIGHT].filter((d) => said(f, d) === v).sort((a, b) => a - b)
const listed = (degs: readonly number[]): string => (degs.length ? [...new Set(degs)].sort((a, b) => a - b).map((d) => rad(d)).join(', ') : 'no solution')
const SOLVE = 'Give every x with `0 ≤ x < 2π`.'
const ALL = { form: 'solutions', letters: 'xπ' } as const
const x = (d: number): string => m(`x = ${rad(d)}`)
const xs = (ds: readonly number[]): string => ds.map(x).join(ds.length === 2 ? ' and ' : ', ')
/** Why there are the ones there are. */
const placing = (f: Fn, v: string, ds: readonly number[]): string => (ds.length === 1 ? 'That’s right on an axis, so it’s one point of the circle' : ds[0] % 90 === 0 ? 'Those are on an axis, on opposite sides of the circle' : `The angle to the x-axis is ${m(rad(near(ds[0])))}, and ${f === 'sin' ? 'sine' : f === 'cos' ? 'cosine' : 'tangent'} is ${v.startsWith('−') ? 'negative' : 'positive'} in quadrants ${ds.map(quadrant).join(' and ')}`)
/** a·f(x) + b = c, and what f(x) comes to. */
const LINEAR: readonly (readonly [f: Fn, v: string, eq: string, first: string])[] = [
  ['sin', '1/2', '2 sin x − 1 = 0', 'Add 1, then divide by 2'], ['sin', '−1/2', '2 sin x + 1 = 0', 'Take away 1, then divide by 2'], ['cos', '1/2', '2 cos x = 1', 'Divide by 2'], ['cos', '−1/2', '4 cos x + 2 = 0', 'Take away 2, then divide by 4'],
  ['sin', '√2/2', '2 sin x − √2 = 0', 'Add √2, then divide by 2'], ['sin', '−√2/2', '2 sin x + √2 = 0', 'Take away √2, then divide by 2'], ['cos', '√2/2', '2 cos x = √2', 'Divide by 2'], ['cos', '−√2/2', '√2 cos x + 1 = 0', 'Take away 1, then divide by √2'],
  ['sin', '√3/2', '2 sin x = √3', 'Divide by 2'], ['sin', '−√3/2', '2 sin x + √3 = 0', 'Take away √3, then divide by 2'], ['cos', '√3/2', '2 cos x − √3 = 0', 'Add √3, then divide by 2'], ['cos', '−√3/2', '4 cos x + 2√3 = 0', 'Take away `2√3`, then divide by 4'],
  ['tan', '1', 'tan x − 1 = 0', 'Add 1'], ['tan', '−1', '3 tan x + 3 = 0', 'Take away 3, then divide by 3'], ['tan', '√3', 'tan x = √3', 'It’s ready to use'], ['tan', '−√3', 'tan x + √3 = 0', 'Take away √3'], ['tan', '√3/3', '3 tan x = √3', 'Divide by 3'],
  ['sin', '1', '3 sin x − 3 = 0', 'Add 3, then divide by 3'], ['sin', '−1', '2 sin x + 5 = 3', 'Take away 5, then divide by 2'], ['cos', '−1', 'cos x + 4 = 3', 'Take away 4'], ['cos', '0', '5 cos x + 2 = 2', 'Take away 2, then divide by 5'], ['sin', '0', '4 sin x = 0', 'Divide by 4'], ['tan', '0', '7 tan x + 1 = 1', 'Take away 1, then divide by 7'],
  ['sin', '3/2', '2 sin x − 3 = 0', 'Add 3, then divide by 2'], ['cos', '−2', 'cos x + 5 = 3', 'Take away 5'], ['cos', '5/4', '4 cos x = 5', 'Divide by 4'],
]
/** One move a line: the plain number goes first, and then the one in front. */
function alone([f, v, eq, first]: (typeof LINEAR)[number]): string[] {
  const [one, two] = first.split(', then '), [, left, sign, c, right] = /^(.+ x) (?:([+−]) (\S+) )?= (\S+)$/.exec(eq)!, end = m(`${f} x = ${v}`)
  return two ? [`${one}: ${m(`${left} = ${right === '0' ? `${sign === '+' ? '−' : ''}${c}` : N(Number(right) - (sign === '+' ? 1 : -1) * Number(c))}`)}.`, `${Say(two)}: ${end}.`] : [`${one}: ${end}.`]
}
/** A quadratic in one function: its two factors, and where each one is 0. */
const QUADRATICS: readonly (readonly [eq: string, factors: string, f: Fn, roots: readonly string[]])[] = [
  ['2 sin^2 x − sin x = 0', 'sin x (2 sin x − 1)', 'sin', ['0', '1/2']], ['2 cos^2 x + cos x = 0', 'cos x (2 cos x + 1)', 'cos', ['0', '−1/2']], ['2 sin^2 x + sin x − 1 = 0', '(2 sin x − 1)(sin x + 1)', 'sin', ['1/2', '−1']], ['2 cos^2 x − cos x − 1 = 0', '(2 cos x + 1)(cos x − 1)', 'cos', ['−1/2', '1']],
  ['2 cos^2 x + 3 cos x + 1 = 0', '(2 cos x + 1)(cos x + 1)', 'cos', ['−1/2', '−1']], ['2 sin^2 x − 3 sin x + 1 = 0', '(2 sin x − 1)(sin x − 1)', 'sin', ['1/2', '1']], ['sin^2 x + sin x = 0', 'sin x (sin x + 1)', 'sin', ['0', '−1']], ['cos^2 x − cos x = 0', 'cos x (cos x − 1)', 'cos', ['0', '1']],
  ['tan^2 x − tan x = 0', 'tan x (tan x − 1)', 'tan', ['0', '1']], ['2 cos^2 x − 5 cos x + 2 = 0', '(2 cos x − 1)(cos x − 2)', 'cos', ['1/2', '2']], ['2 sin^2 x + 5 sin x + 2 = 0', '(2 sin x + 1)(sin x + 2)', 'sin', ['−1/2', '−2']], ['2 sin^2 x + 3 sin x + 1 = 0', '(2 sin x + 1)(sin x + 1)', 'sin', ['−1/2', '−1']],
]
const ROOTS: readonly (readonly [eq: string, square: string, f: Fn, v: string])[] = [
  ['4 cos^2 x = 1', '1/4', 'cos', '1/2'], ['4 sin^2 x − 1 = 0', '1/4', 'sin', '1/2'], ['2 sin^2 x = 1', '1/2', 'sin', '√2/2'], ['2 cos^2 x − 1 = 0', '1/2', 'cos', '√2/2'], ['4 sin^2 x − 3 = 0', '3/4', 'sin', '√3/2'], ['4 cos^2 x = 3', '3/4', 'cos', '√3/2'], ['tan^2 x = 3', '3', 'tan', '√3'], ['tan^2 x − 1 = 0', '1', 'tan', '1'], ['3 tan^2 x = 1', '1/3', 'tan', '√3/3'], ['sin^2 x = 1', '1', 'sin', '1'], ['5 cos^2 x = 5', '1', 'cos', '1'],
]
const IDENTITY: readonly (readonly [eq: string, use: string, turns: string, factors: string, f: Fn, roots: readonly string[]])[] = [
  ['2 cos^2 x = 1 + sin x', 'cos^2 x = 1 − sin^2 x', '2 sin^2 x + sin x − 1 = 0', '(2 sin x − 1)(sin x + 1)', 'sin', ['1/2', '−1']], ['2 sin^2 x = 1 + cos x', 'sin^2 x = 1 − cos^2 x', '2 cos^2 x + cos x − 1 = 0', '(2 cos x − 1)(cos x + 1)', 'cos', ['1/2', '−1']],
  ['cos 2x = cos x', 'cos 2x = 2 cos^2 x − 1', '2 cos^2 x − cos x − 1 = 0', '(2 cos x + 1)(cos x − 1)', 'cos', ['−1/2', '1']], ['cos 2x = sin x', 'cos 2x = 1 − 2 sin^2 x', '2 sin^2 x + sin x − 1 = 0', '(2 sin x − 1)(sin x + 1)', 'sin', ['1/2', '−1']],
  ['cos 2x + sin x = 1', 'cos 2x = 1 − 2 sin^2 x', '2 sin^2 x − sin x = 0', 'sin x (2 sin x − 1)', 'sin', ['0', '1/2']], ['cos 2x + 3 cos x + 2 = 0', 'cos 2x = 2 cos^2 x − 1', '2 cos^2 x + 3 cos x + 1 = 0', '(2 cos x + 1)(cos x + 1)', 'cos', ['−1/2', '−1']],
  ['sin^2 x = 1 − cos x', 'sin^2 x = 1 − cos^2 x', 'cos^2 x − cos x = 0', 'cos x (cos x − 1)', 'cos', ['0', '1']], ['cos^2 x = sin x + 1', 'cos^2 x = 1 − sin^2 x', 'sin^2 x + sin x = 0', 'sin x (sin x + 1)', 'sin', ['0', '−1']],
  ['2 cos^2 x + 3 sin x = 3', 'cos^2 x = 1 − sin^2 x', '2 sin^2 x − 3 sin x + 1 = 0', '(2 sin x − 1)(sin x − 1)', 'sin', ['1/2', '1']], ['2 sin^2 x + 3 cos x = 3', 'sin^2 x = 1 − cos^2 x', '2 cos^2 x − 3 cos x + 1 = 0', '(2 cos x − 1)(cos x − 1)', 'cos', ['1/2', '1']],
]
const bothOf = (f: Fn, roots: readonly string[]): number[] => roots.flatMap((v) => where(f, v))
const factorSteps = (f: Fn, factors: string, roots: readonly string[]): string[] => [
  `Factor it, as if ${m(`${f} x`)} were one letter: ${m(`${factors} = 0`)}.`,
  ...roots.map((v, i) => { const ds = where(f, v); return ds.length ? `${i ? 'The other' : 'One'} is 0 when ${m(`${f} x = ${v}`)}: ${xs(ds)}.` : `The other would need ${f === 'sin' ? 'sin x' : 'cos x'} to be ${N(Number(v.replace('−', '-')))}, and that never happens.` }),
]
const DOUBLED: readonly (readonly [Fn, string, string])[] = [['sin', '1/2', '2 sin 2x = 1'], ['cos', '1/2', '2 cos 2x − 1 = 0'], ['sin', '−1/2', '2 sin 2x + 1 = 0'], ['cos', '−1/2', '2 cos 2x = −1'], ['sin', '√3/2', '2 sin 2x = √3'], ['cos', '√3/2', '2 cos 2x − √3 = 0'], ['sin', '√2/2', '2 sin 2x = √2'], ['cos', '−√2/2', '2 cos 2x + √2 = 0'], ['tan', '1', 'tan 2x = 1'], ['tan', '√3', 'tan 2x = √3'], ['sin', '1', 'sin 2x = 1'], ['cos', '−1', 'cos 2x + 1 = 0'], ['sin', '−√3/2', '2 sin 2x + √3 = 0'], ['cos', '−√3/2', '2 cos 2x = −√3'], ['sin', '0', '3 sin 2x = 0']]
const halves = (f: Fn, v: string): number[] => where(f, v).flatMap((d) => [d / 2, d / 2 + 180]).sort((a, b) => a - b)
const S2111 = skill('ma.s21.11', 'Finding every angle that makes an equation with sine, cosine or tangent true.',
  'Get the sine, cosine or tangent alone first, as you would `x`. Then ask where on the circle it has that value. Usually that’s two places in every turn, not one. A calculator gives only one of them. With squares, factor. With two kinds of function, use an identity to turn them into one.', [
    {
      kind: 'get it alone', at: [6, 0, 0],
      make(r) { const i = r.int(0, LINEAR.length - 1), [f, v, eq] = LINEAR[i]; return { q: `Solve ${m(eq)}. ${SOLVE}`, v: { i }, text: listed(where(f, v)), ...ALL } },
      steps({ i }) { const [f, v] = LINEAR[i], ds = where(f, v); return ds.length ? [...alone(LINEAR[i]), `${placing(f, v, ds)}.`, `That gives ${m(listed(ds))}`] : [...alone(LINEAR[i]), `A ${NAME[f]} is never ${v.startsWith('−') ? 'less than −1' : 'more than 1'}. So there is no solution`] },
      slips: ({ i }) => solveSlips(LINEAR[i][0], LINEAR[i][1]),
    },
    {
      kind: 'how many', at: [4, 0, 0], told: true,
      make: (r) => until(() => { const f = r.pick(THREE), q = r.int(2, 9), p = signed(r, 1, 12, 0.4), turns = r.int(1, 4); if (gcd(p, q) > 1 || (Math.abs(p) > q && f !== 'tan' && r.bool(0.6))) return null; const n = f === 'tan' ? 2 * turns : Math.abs(p) > q ? 0 : 2 * turns; return { q: `Think of the graph, or the circle. How many solutions does ${m(`${f} x = ${N(frac(p, q))}`)} have, for x from 0 up to ${2 * turns}π?`, v: { f, p, q, turns }, num: n } }),
      steps(v) { const f = fOf(v), none = f !== 'tan' && Math.abs(v.p) > v.q; return none ? [`A ${NAME[f]} is never bigger than 1 in size, and this number is.`, 'So it never happens: 0'] : [f === 'tan' ? 'A tangent takes every value once in each half turn, so twice in a whole one.' : `On the circle, ${f === 'sin' ? 'two points are at that height, one on the left and one on the right' : 'two points are that far across, one above and one below'}. So it’s twice in every turn.`, `From 0 to ${2 * v.turns}π is ${v.turns} ${v.turns === 1 ? 'turn' : 'turns'}: 2 × ${v.turns} = ${2 * v.turns}`] },
      slips(v) { const none = fOf(v) !== 'tan' && Math.abs(v.p) > v.q; return none ? [[2 * v.turns, 'Look at the size of that number. A sine or cosine can’t be that big.'], [1, 'Look at the size of that number.']] : [[v.turns, 'It happens twice in every turn, not once.'], [4 * v.turns, v.turns === 1 ? '2π is only one whole turn.' : `2π is one whole turn, so ${2 * v.turns}π is ${v.turns}.`], [1, 'That’s only the one a calculator gives.'], [0, fOf(v) === 'tan' ? 'A tangent can be any size.' : 'That number is between −1 and 1, so it does happen.']] },
    },
    {
      kind: 'a square', at: [0, 5, 0],
      make(r) { const i = r.int(0, ROOTS.length - 1), [eq, , f, v] = ROOTS[i]; return { q: `Solve ${m(eq)}. ${SOLVE}`, v: { i }, text: listed([...where(f, v), ...where(f, `−${v}`)]), ...ALL } },
      steps({ i }) { const [, sq, f, v] = ROOTS[i]; return [`Get the square alone: ${m(`${f}^2 x = ${sq}`)}.`, `A square has two roots, so ${m(`${f} x`)} can be ${m(v)} or ${m(`−${v}`)}.`, `The first gives ${xs(where(f, v))}. The second gives ${xs(where(f, `−${v}`))}.`, `In order: ${m(listed([...where(f, v), ...where(f, `−${v}`)]))}`] },
      slips({ i }): Wrong[] { const [, , f, v] = ROOTS[i]; return [[listed(where(f, v)), `The minus root counts too: ${m(`${f} x = −${v}`)}.`], [listed(where(f, v).slice(0, 1)), 'There are more places on the circle, and the minus root counts too.']] },
    },
    {
      kind: 'factor it', at: [0, 6, 0],
      make(r) { const i = r.int(0, QUADRATICS.length - 1), [eq, , f, roots] = QUADRATICS[i]; return { q: `Solve ${m(eq)}. ${SOLVE}`, v: { i }, text: listed(bothOf(f, roots)), ...ALL } },
      steps({ i }) { const [, factors, f, roots] = QUADRATICS[i]; return [...factorSteps(f, factors, roots), `In order: ${m(listed(bothOf(f, roots)))}`] },
      slips: ({ i }) => factorSlips(QUADRATICS[i][2], QUADRATICS[i][3]),
    },
    {
      kind: 'use an identity first', at: [0, 0, 6],
      make(r) { const i = r.int(0, IDENTITY.length - 1), [eq, , , , f, roots] = IDENTITY[i]; return { q: `Solve ${m(eq)}. ${SOLVE}`, v: { i }, text: listed(bothOf(f, roots)), ...ALL } },
      steps({ i }) { const [, use, turns, factors, f, roots] = IDENTITY[i]; return [`Make it all one function. ${m(use)}, so there’s only ${f === 'sin' ? 'sine' : 'cosine'} left.`, `With everything on one side: ${m(turns)}.`, ...factorSteps(f, factors, roots), `In order: ${m(listed(bothOf(f, roots)))}`] },
      slips: ({ i }) => factorSlips(IDENTITY[i][4], IDENTITY[i][5]),
    },
    {
      kind: 'twice the angle', at: [0, 0, 6],
      make(r) { const i = r.int(0, DOUBLED.length - 1), [f, v, eq] = DOUBLED[i]; return { q: `Solve ${m(eq)}. ${SOLVE}`, v: { i }, text: listed(halves(f, v)), ...ALL } },
      steps({ i }) { const [f, v] = DOUBLED[i], ds = where(f, v), all = [...ds, ...ds.map((d) => d + 360)]; return [`${m(`${f} 2x = ${v}`)}. As x goes once around, ${m('2x')} goes around twice. So look from 0 up to ${m('4π')}.`, `${m('2x')} is ${all.map((d) => m(rad(d))).join(', ')}.`, `Halve each one: ${m(listed(halves(f, v)))}`] },
      slips({ i }): Wrong[] { const [f, v] = DOUBLED[i], ds = where(f, v); return [[listed(ds), `Those are ${m('2x')}. Halve them.`], [listed(ds.map((d) => d / 2)), `${m('2x')} goes around twice, so there are as many again, half a turn on.`], [listed(ds.map((d) => lap(2 * d))), 'That doubles them. Halve them.']] },
    },
  ])
function solveSlips(f: Fn, v: string): Wrong[] {
  const ds = where(f, v), minus = v.startsWith('−') ? v.slice(1) : `−${v}`
  if (!ds.length) return [['π/2', `There the ${NAME[f]} is only ${f === 'sin' ? '1' : '0'}.`], ['0', `There the ${NAME[f]} is only ${f === 'cos' ? '1' : '0'}.`]]
  return [...(ds.length > 1 ? [[rad(ds[0]), 'That’s one of them. There’s another place on the circle with the same value.'] as Wrong, [rad(ds[1]), 'That’s one of them. There’s another place on the circle with the same value.'] as Wrong] : []), ...(v === '0' ? [] : [[listed(where(f, minus)), 'Check the sign, and so the quadrants.'] as Wrong]), ['no solution', `A ${NAME[f]} can have that value.`]]
}
const factorSlips = (f: Fn, roots: readonly string[]): Wrong[] => { const [a, b] = roots.map((v) => where(f, v)); return [...(b.length ? [[listed(a), 'The other factor can be 0 too.'] as Wrong, [listed(b), 'The other factor can be 0 too.'] as Wrong] : []), ['no solution', 'One of the factors can be 0.']] }

export const IDENTITY_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.07': S2107, 'ma.s21.09': S2109, 'ma.s21.10': S2110, 'ma.s21.11': S2111 }
