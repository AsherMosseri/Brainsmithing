// Strand 10, dividing polynomials: long and synthetic division, what a
// remainder says, and finding every root, the ones with i in them too.

import type { Synthetic } from '../../../../diagram/types.ts'
import { outOf, skill, surd, type FullMaker } from '../geo/kit.ts'
import {
  bin, br, deg, distinct, divide, divideSteps, divisors, either, fac, facs, fitted, frac, fromRoots, gcd, isZero, keep, listed, m, most, N, neg, numbersOf, nz, oneOf, plus, poly, putIn, quotient, sum, synthetic, syntheticSteps, terms, textOf, times, trim, until, valueOf, words,
  type Fault, type P, type R, type Vals, type Wrong,
} from './kit.ts'

const REST = 'Write any remainder over the divisor.'
/** A polynomial to divide, made from the answer: divisor times quotient, plus the remainder. */
const whole = (d: P, q: P, r: P): number[] => plus(times(d, q), r)
const some = (r: R, n: number, lead: number, top: number): number[] => [lead, ...Array.from({ length: n }, () => r.int(-top, top))]
const ask = (a: P, d: P) => `Divide ${m(`${br(poly(a))} ÷ ${br(poly(d))}`)}. ${REST}`
const divided = (a: P, d: P) => { const { q, r } = divide(a, d); return { q: ask(a, d), v: { a: keep(a), d: keep(d) }, text: quotient(q, r, d), form: 'quotient' as const } }
/** What the usual mistakes give in place of a quotient and its remainder. */
function divideSlips(v: Vals): Wrong[] {
  const a = numbersOf(v, 'a'), d = numbersOf(v, 'd'), { q, r } = divide(a, d), out: Wrong[] = []
  if (!isZero(r)) out.push([poly(q), 'That leaves the remainder out. It goes over the divisor.'], [poly(plus(q, r)), 'The remainder goes over the divisor. It isn’t added on as it is.'], [quotient(q, trim(r).map((c) => -c), d), 'Check the sign of the remainder.'])
  if (d.length === 2 && d[0] === 1) { const wrong = divide(a, [1, -d[1]]); out.push([quotient(wrong.q, wrong.r, d), 'When you take something away, both of its signs change.']) }
  return out
}
const dividing = (v: Vals) => divideSteps(numbersOf(v, 'a'), numbersOf(v, 'd'))

// ---------- 10.13 Long division of polynomials ----------

const FIRST: readonly Fault[] = [
  { text: 'A sign didn’t change in the subtraction', why: 'Both signs did change in what they took away. Do that line again and compare.' },
  { text: 'The divisor’s number wasn’t multiplied by x²', why: 'What they take away is right: x² times both parts of the divisor.' },
  { text: 'The first term is wrong', why: 'The first term is right: x² times x is x³.' },
  { text: 'Nothing is wrong so far', why: 'Multiply x² by the divisor and take it away yourself. One of their two lines is off.' },
]
const S1013 = skill('ma.s10.13',
  'Dividing one polynomial by another, as you’d divide big numbers.',
  'It works like long division with numbers. Divide the first term by the divisor’s first term. Multiply that by the whole divisor, and take it away. Do it again with what’s left. Stop when what’s left has a lower power than the divisor. That’s the remainder, and it goes over the divisor.',
  [
    {
      kind: 'a quadratic', at: [6, 0, 0],
      make: (r) => until(() => { const d = [1, nz(r, 1, 6)], q = some(r, 1, r.int(1, 4), 6), a = whole(d, q, [r.bool(0.2) ? 0 : nz(r, 1, 9)]); return q[1] && a[1] && a[2] && most(a) <= 40 ? divided(a, d) : null }),
      steps: dividing, slips: divideSlips,
    },
    {
      kind: 'put it back', at: [4, 0, 0],
      make: (r) => until(() => {
        const d = [1, nz(r, 1, 6)], q = some(r, 1, r.int(1, 3), 6), e = nz(r, 1, 9), a = whole(d, q, [e])
        return q[1] && a[1] && a[2] ? { q: `Something divided by ${m(poly(d))} is ${m(poly(q))}, with a remainder of ${m(N(e))}. What was divided? Answer in standard form.`, v: { d: keep(d), q: keep(q), e }, text: poly(a), form: 'standard' } : null
      }),
      steps(v) { const d = numbersOf(v, 'd'), q = numbersOf(v, 'q'), back = times(d, q); return ['Go backward: multiply the answer by the divisor, and add the remainder.', `Multiply: ${m(`${br(poly(d))}${br(poly(q))} = ${poly(back)}`)}.`, `Add ${N(v.e)}: ${m(poly(plus(back, [v.e])))}`] },
      slips(v) { const d = numbersOf(v, 'd'), q = numbersOf(v, 'q'), back = times(d, q); return [[poly(back), 'That leaves the remainder out. Add it at the end.'], [poly(plus(back, [-v.e])), 'The remainder is added on, sign and all.'], [poly(plus(d, plus(q, [v.e]))), 'Multiply the answer by the divisor. Adding doesn’t undo a division.']] },
    },
    {
      kind: 'a cubic', at: [0, 5, 0],
      make: (r) => until(() => { const d = [1, nz(r, 1, 5)], q = some(r, 2, r.int(1, 3), 5), a = whole(d, q, [r.bool(0.2) ? 0 : nz(r, 1, 9)]); return q[1] && q[2] && a.every((c) => c) && most(a) <= 40 ? divided(a, d) : null }),
      steps: dividing, slips: divideSlips,
    },
    {
      kind: 'a missing power', at: [0, 5, 0],
      make: (r) => until(() => { const d = [1, nz(r, 1, 5)], q = some(r, 2, r.int(1, 2), 30), a = whole(d, q, [r.bool(0.25) ? 0 : nz(r, 1, 9)]); return (!a[1] || !a[2]) && a[3] && most(a) <= 40 ? divided(a, d) : null }),
      steps(v) { const a = numbersOf(v, 'a'), gone = a.flatMap((c, i) => (c ? [] : [m(i === 1 ? 'x^2' : 'x')])); return [`There’s no ${gone.join(' or ')} term, so leave its place empty, as a 0.`, ...dividing(v)] },
      slips: divideSlips,
    },
    {
      kind: 'by a quadratic', at: [0, 0, 5],
      make: (r) => until(() => { const d = [1, r.int(-3, 3), nz(r, 1, 5)], q = some(r, r.bool(0.35) ? 2 : 1, r.int(1, 2), 4), a = whole(d, q, [r.int(-5, 5), r.int(-6, 6)]); return q[1] && most(a) <= 25 && a.filter((c) => c).length > 2 ? divided(a, d) : null }),
      steps: dividing, slips: divideSlips,
    },
    {
      kind: 'a number in front', at: [0, 0, 4],
      make: (r) => until(() => { const k = r.int(2, 3), b = nz(r, 1, 5), d = [k, b], q = some(r, 2, r.int(1, 2), 4), a = whole(d, q, [r.bool(0.2) ? 0 : nz(r, 1, 7)]); return gcd(k, b) === 1 && q[1] && q[2] && most(a) <= 30 ? divided(a, d) : null }),
      steps: dividing, slips: divideSlips,
    },
    {
      kind: 'what went wrong', at: [0, 0, 3], told: true,
      make: (r) => until(() => {
        const b = nz(r, 2, 6), a = [1, nz(r, 1, 7), nz(r, 1, 9), nz(r, 1, 9)], e = r.int(0, 3), first = e === 2 ? 'x' : 'x^2'
        const back = e === 1 ? [1, 0, 0, b] : e === 2 ? [1, b, 0] : [1, b, 0, 0], left = e === 2 ? [] : trim(plus(a, back, e === 0 ? 1 : -1))
        // Adding by mistake would leave 2x^3; what people write is the first terms gone, and the next one added.
        const shown = e === 0 ? [a[1] + b, a[2], a[3]] : left
        if (e !== 2 && (!shown[0] || shown.length < 3 || a[1] === b || a[1] === -b)) return null
        return {
          q: `Someone is dividing ${m(poly(a))} by ${m(`x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`)}. They write ${m(first)}, and take away ${m(poly(back))}. ${e === 2 ? '' : `They get ${m(poly(shown))}. `}What went wrong, if anything?`,
          v: { a: keep(a), b, e }, ...oneOf(FIRST, e, ['The subtraction has a sign that should have changed.', 'The x² has to multiply both parts of the divisor.', 'It should be x²: x² times x is x³.', 'All of it checks: the first term, the multiplying and the subtraction.'][e]),
        }
      }),
      steps(v) {
        const a = numbersOf(v, 'a'), back = [1, v.b, 0, 0], left = trim(plus(a, back, -1))
        return [`The first term is ${m('x^3 ÷ x = x^2')}.`, `Multiply back: ${m(`x^2${bin(1, v.b)} = ${poly(back)}`)}.`, `Take it away, and ${m(poly(left))} is left.`, `Compare that with theirs: ${FIRST[v.e].text}.`]
      },
    },
  ])

// ---------- 10.14 Synthetic division ----------

const rows = (a: P, c: number, upTo = a.length): Synthetic => {
  const { mid, low } = synthetic(a, c), blank = (xs: readonly string[]) => [...xs, ...Array.from({ length: a.length - xs.length }, () => '')]
  return { kind: 'synthetic', by: N(c), top: a.map(N), mid: blank(['', ...mid.slice(0, upTo - 1).map(N)]), low: blank(low.slice(0, upTo).map(N)) }
}
const synAnswer = (a: P, c: number) => { const { low } = synthetic(a, c); return quotient(low.slice(0, -1), [low.at(-1)!], [1, -c]) }
const synAsk = (a: P, c: number) => ({ q: `Divide ${m(`${br(poly(a))} ÷ ${bin(1, -c)}`)}. ${REST}`, v: { a: keep(a), c }, text: synAnswer(a, c), form: 'quotient' as const })
const synEnd = (a: P, c: number): string[] => {
  const { low } = synthetic(a, c), e = low.at(-1)!
  return [`The last number, ${N(e)}, is the remainder. The others go with powers of x, starting one lower than before: ${m(synAnswer(a, c))}`]
}
const synSteps = (v: Vals): string[] => {
  const a = numbersOf(v, 'a')
  return [`${m(poly([1, -v.c]))} is 0 when x is ${N(v.c)}, so ${N(v.c)} goes outside.`, ...(a.includes(0) ? ['A power that’s missing still needs its place, so write a 0 for it.'] : []), ...syntheticSteps(a, v.c), ...synEnd(a, v.c)]
}
const synSlips = (v: Vals): Wrong[] => {
  const a = numbersOf(v, 'a'), c = v.c, other = synthetic(a, -c).low, { low } = synthetic(a, c), e = low.at(-1)!, d = [1, -c], out: Wrong[] = []
  out.push([quotient(other.slice(0, -1), [other.at(-1)!], d), `The number outside is what makes the divisor 0. Here that’s ${N(c)}.`])
  if (e) out.push([poly(low.slice(0, -1)), 'That leaves the remainder out. It’s the last number in the bottom row.'], [poly(low), 'The last number is the remainder, so the powers start one lower than before.'])
  else out.push([poly(low), 'The powers start one lower than before, and the last 0 is the remainder.'])
  const packed = a.filter((x) => x)
  if (packed.length < a.length && packed.length > 1) { const p = synthetic(packed, c).low; out.push([quotient(p.slice(0, -1), [p.at(-1)!], d), 'A power that’s missing needs a 0 in its place.']) }
  return out
}
const ROWS: readonly Fault[] = [
  { text: 'A 0 is missing from the top row', why: 'Every power has its place in the top row here.' },
  { text: 'The number outside has the wrong sign', why: 'The number outside is right: it makes the divisor 0.' },
  { text: 'A column was subtracted, not added', why: 'Every column adds up here. Check them one at a time.' },
  { text: 'Nothing went wrong', why: 'One thing is off. Check the number outside, the top row, and then each column.' },
]
const S1014 = skill('ma.s10.14',
  'A quicker way to divide by something like `x − 3`.',
  'Only the numbers matter, so leave out the letters. Write what makes the divisor 0 outside: 3 for `x − 3`. Write the numbers in front of each power, with a 0 for any that’s missing. Bring the first one down. Then multiply by the number outside, and add to the next. The last number is the remainder.',
  [
    {
      kind: 'divide', at: [5, 0, 0],
      make: (r) => until(() => { const a = [r.int(1, 3), nz(r, 1, 9), nz(r, 1, 12), nz(r, 1, 20)], c = nz(r, 1, 4), { low } = synthetic(a, c); return most(low) <= 30 && low[1] && low[2] ? synAsk(a, c) : null }),
      steps: synSteps, slips: synSlips,
    },
    {
      kind: 'what comes next', at: [5, 0, 0],
      make: (r) => until(() => {
        const a = [r.int(1, 4), nz(r, 1, 9), r.int(-12, 12), nz(r, 1, 20)], c = nz(r, 2, 5), { mid, low } = synthetic(a, c), j = r.int(1, 3), up = r.bool()
        if (most(low) > 60) return null
        const d = rows(a, c, j + 1), row = up ? d.mid : d.low
        row[j] = '?'
        if (up) d.low[j] = ''
        return { q: `This is a synthetic division by ${m(poly([1, -c]))}, not finished yet. What number goes where the ? is?`, v: { a: keep(a), c, j, up: Number(up) }, fig: d, num: up ? mid[j - 1] : low[j] }
      }),
      steps(v) { const a = numbersOf(v, 'a'), { mid, low } = synthetic(a, v.c), x = mid[v.j - 1]; return v.up ? ['A number in the middle row is the one before it in the bottom row, times the number outside.', `${N(low[v.j - 1])} × ${neg(v.c)} = ${N(x)}`] : ['Each number in the bottom row is the two above it, added.', `${N(a[v.j])} + ${neg(x)} = ${N(low[v.j])}`] },
      slips(v) { const a = numbersOf(v, 'a'), { mid, low } = synthetic(a, v.c), x = mid[v.j - 1]; return v.up ? [[-x, 'Check the sign when you multiply.'], [low[v.j - 1] + v.c, 'Multiply by the number outside. Adding comes after.'], [a[v.j - 1] * v.c, 'Use the bottom row’s number, not the top one’s.']] : [[a[v.j] - x, 'The two numbers are added here, not subtracted.'], [a[v.j] * x, 'Add down each column. Multiplying is for the number outside.'], [low[v.j] * v.c, 'That’s what goes in the next column.']] },
    },
    {
      kind: 'read the bottom row', at: [0, 4, 0],
      make: (r) => until(() => { const n = r.int(3, 4), a = [r.int(1, 3), ...Array.from({ length: n }, () => r.int(-12, 12))], c = nz(r, 1, 4), { low } = synthetic(a, c); return most(low) <= 40 && low.filter((x) => !x).length < 2 && a[n] ? { q: `This synthetic division is finished. What is the top row’s polynomial divided by ${m(poly([1, -c]))}?`, v: { a: keep(a), c }, fig: rows(a, c), text: synAnswer(a, c), form: 'quotient' } : null }),
      steps(v) { const a = numbersOf(v, 'a'), low = synthetic(a, v.c).low; return ['The answer is in the bottom row.', `The top row starts with ${m(`${'x'}^${deg(a)}`)}, so the bottom row starts with ${m(deg(a) === 2 ? 'x' : `x^${deg(a) - 1}`)}: ${low.slice(0, -1).map(N).join(', ')}.`, `The last number, ${N(low.at(-1)!)}, is the remainder${low.at(-1) ? `, so it goes over ${m(poly([1, -v.c]))}` : ''}: ${m(synAnswer(a, v.c))}`] },
      slips(v) { const a = numbersOf(v, 'a'); return [...synSlips(v).slice(1), [quotient(synthetic(a, v.c).low.slice(0, -1), [synthetic(a, v.c).low.at(-1)!], [1, v.c]), 'The remainder goes over the divisor itself, with its own sign.']] },
    },
    {
      kind: 'a missing power', at: [0, 6, 0],
      make: (r) => until(() => { const a = [r.int(1, 3), 0, nz(r, 1, 12), nz(r, 1, 20)], c = nz(r, 1, 4); if (r.bool()) { a[1] = a[2]; a[2] = 0 } if (r.bool(0.3)) a.splice(1, 0, 0); return most(synthetic(a, c).low) <= 60 ? synAsk(a, c) : null }),
      steps: synSteps, slips: synSlips,
    },
    {
      kind: 'a number in front', at: [0, 0, 5],
      make: (r) => until(() => {
        const k = r.int(2, 3), b = nz(r, 1, 5), d = [k, b], q = some(r, 2, r.int(1, 2), 5), e = r.bool(0.2) ? 0 : nz(r, 1, 7), a = whole(d, q, [e])
        return gcd(k, b) === 1 && q[1] && q[2] && most(a) <= 30 ? { q: ask(a, d), v: { a: keep(a), k, b, q: keep(q), e }, text: quotient(q, [e], d), form: 'quotient' } : null
      }),
      steps(v) {
        const a = numbersOf(v, 'a'), q = numbersOf(v, 'q'), c = frac(-v.b, v.k), low = [...q.map((x) => x * v.k), v.e]
        return [
          `${m(poly([v.k, v.b]))} is 0 when x is ${m(N(c))}, so that goes outside.`,
          `Bring down the first number, ${N(a[0])}.`,
          ...a.slice(1).map((x, i) => { const mid = low[i + 1] - x; return `${m(`${N(low[i])} · ${v.b > 0 ? br(N(c)) : N(c)} = ${N(mid)}`)}, and ${N(x)} + ${neg(mid)} = ${N(low[i + 1])}.` }),
          `The last number, ${N(v.e)}, is the remainder.`,
          `This divided by ${m(`x ${v.b < 0 ? '−' : '+'} ${N(frac(Math.abs(v.b), v.k))}`)}, but the divisor is ${v.k} times as big. So divide the other numbers by ${v.k}: ${q.map(N).join(', ')}.`,
          `So it’s ${m(quotient(q, [v.e], [v.k, v.b]))}`,
        ]
      },
      slips(v) { const q = numbersOf(v, 'q'), d = [v.k, v.b]; return [[quotient(q.map((x) => x * v.k), [v.e], d), `That’s the bottom row as it stands. The divisor starts with ${v.k}, so divide the answer’s numbers by ${v.k}.`], ...(v.e ? [[poly(q), 'That leaves the remainder out.'] as Wrong] : []), ...divideSlips({ ...v, d: d.map(String) } as unknown as Vals).slice(v.e ? 2 : 0)] },
    },
    {
      kind: 'what went wrong', at: [0, 0, 4],
      make: (r) => until(() => {
        const e = r.int(0, 3), a = [r.int(1, 3), nz(r, 1, 9), nz(r, 1, 9), nz(r, 1, 12)], c = nz(r, 2, 4)
        if (e === 0) a[r.int(1, 2)] = 0
        const top = e === 0 ? a.filter((x) => x) : a, by = e === 1 ? -c : c, fig = rows(top, by)
        if (e === 2) {
          const j = r.int(1, 2), low = [top[0]], mid: number[] = []
          for (const [i, x] of top.slice(1).entries()) { mid.push(low[i] * by); low.push(i + 1 === j ? x - mid[i] : x + mid[i]) }
          if (!mid[j - 1]) return null
          fig.mid = ['', ...mid.map(N)]
          fig.low = low.map(N)
        }
        return fig.low.some((x) => x.length > 4) ? null : { q: `Someone did this to divide ${m(poly(a))} by ${m(poly([1, -c]))}. What went wrong, if anything?`, v: { a: keep(a), c, e }, fig, ...oneOf(ROWS, e, ['A power has no term, and its place needs a 0.', 'The number outside should make the divisor 0.', 'Each column in synthetic division is added.', 'The number outside, the top row and every column check out.'][e]) }
      }),
      steps(v) { const a = numbersOf(v, 'a'), { low } = synthetic(a, v.c); return [`${m(poly([1, -v.c]))} is 0 when x is ${N(v.c)}, so ${N(v.c)} belongs outside.`, `The top row should be ${a.map(N).join(', ')}${a.includes(0) ? ', with a 0 for the power that’s missing' : ''}.`, `Multiplying and adding along gives ${low.map(N).join(', ')}.`, `Compare that with theirs: ${ROWS[v.e].text}.`] },
    },
  ])

// ---------- 10.15 Remainder and factor theorems ----------

const zeroAt = (c: number) => `${m(poly([1, -c]))} is 0 when x is ${N(c)}, so put in ${N(c)}.`
/** Putting a number in, as a line that ends with what it comes to. */
const worked = (a: P, c: number): string => { const x = putIn(a, c), y = terms(a, c), v = N(valueOf(a, c)); return m([x, ...(y === x || y === v ? [] : [y]), v].join(' = ')) }
const S1015 = skill('ma.s10.15',
  'Finding a remainder, or testing for a factor, without dividing.',
  'Divide a polynomial by `x − 3`, and the remainder is what the polynomial comes to when x is 3. So put 3 in, and skip the division. If it comes to 0, nothing is left over, and `x − 3` is a factor. Watch the sign: for `x + 3`, put in −3.',
  [
    {
      kind: 'the remainder', at: [4, 0, 0],
      make: (r) => until(() => { const a = [r.int(1, 3), r.int(-5, 5), r.int(-9, 9), nz(r, 1, 12)], c = nz(r, 1, 4), v = valueOf(a, c); return a.filter((x) => x).length > 2 && Math.abs(v) <= 99 ? { q: `What is the remainder when ${m(poly(a))} is divided by ${m(poly([1, -c]))}?`, v: { a: keep(a), c }, num: v } : null }),
      steps(v) { const a = numbersOf(v, 'a'); return [zeroAt(v.c), `What it comes to is the remainder: ${worked(a, v.c)}`] },
      slips(v) { const a = numbersOf(v, 'a'); return [[valueOf(a, -v.c), `For ${m(poly([1, -v.c]))}, put in ${N(v.c)}, not ${N(-v.c)}.`], [a.at(-1)!, 'That’s what it comes to when x is 0.'], [-valueOf(a, v.c), 'Check the signs. The remainder is what the polynomial comes to, as it is.']] },
    },
    {
      kind: 'a big power', at: [4, 0, 0],
      make(r) { const n = r.int(20, 99), k = r.int(1, 5), b = nz(r, 1, 9), e = nz(r, 1, 9), c = r.pick([1, -1]), s = c === 1 || n % 2 === 0 ? 1 : -1; return { q: `What is the remainder when ${m(sum([[k, `x^${n}`], [b, 'x'], [e, '']]))} is divided by ${m(poly([1, -c]))}?`, v: { n, k, b, e, c, s }, num: k * s + b * c + e } },
      steps: (v) => [zeroAt(v.c), v.c === 1 ? 'Any power of 1 is 1.' : `${v.n} is ${v.n % 2 ? 'odd, so −1 to that power is −1' : 'even, so −1 to that power is 1'}.`, `So it comes to ${m(`${sum([[v.k * v.s, ''], [v.b * v.c, ''], [v.e, '']])} = ${N(v.k * v.s + v.b * v.c + v.e)}`)}`],
      slips: (v): Wrong[] => [[v.k * (v.c === 1 ? (v.n % 2 ? -1 : 1) : 1) - v.b * v.c + v.e, `For ${m(poly([1, -v.c]))}, put in ${N(v.c)}, not ${N(-v.c)}.`], [-v.k * v.s + v.b * v.c + v.e, v.c === 1 ? 'Any power of 1 is 1.' : `Check the power: ${v.n} is ${v.n % 2 ? 'odd' : 'even'}.`], [v.k * v.n * v.s + v.b * v.c + v.e, 'A power isn’t multiplying: 1 to any power is still 1.']],
    },
    {
      kind: 'is it a factor', at: [3, 0, 0],
      make: (r) => until(() => { const yes = r.bool(), c = nz(r, 1, 4), a = yes ? times([1, -c], [r.int(1, 2), r.int(-5, 5), nz(r, 1, 6)]) : [r.int(1, 2), r.int(-6, 6), r.int(-9, 9), nz(r, 1, 12)], v = valueOf(a, c); return (v === 0) === yes && a.every((x) => Math.abs(x) <= 30) && a.filter((x) => x).length > 2 && (yes || valueOf(a, -c) === 0 || Math.abs(v) < 9) ? { q: `Is ${m(poly([1, -c]))} a factor of ${m(poly(a))}?`, v: { a: keep(a), c }, yes } : null }),
      steps(v) { const a = numbersOf(v, 'a'), x = valueOf(a, v.c); return [zeroAt(v.c), `${worked(a, v.c)}.`, x ? `That isn’t 0, so there’s a remainder of ${N(x)}. It isn’t a factor: no` : 'Nothing is left over, so it is a factor: yes'] },
    },
    {
      kind: 'find k', at: [0, 5, 0],
      make: (r) => until(() => {
        const c = nz(r, 1, 3), i = r.int(1, 2), k = nz(r, 1, 9), a = [r.int(1, 2), nz(r, 1, 8), nz(r, 1, 12)], rest = [a[0], i === 1 ? 0 : a[1], i === 1 ? a[1] : 0], e = -(valueOf([...rest, 0], c) + k * c ** (3 - i))
        return e && Math.abs(e) <= 40 ? { q: `For what k is ${m(poly([1, -c]))} a factor of ${m(sum([[rest[0], 'x^3'], ...(i === 1 ? [[1, 'kx^2'], [rest[2], 'x']] as const : [[rest[1], 'x^2'], [1, 'kx']] as const), [e, '']]))}?`, v: { c, i, a: keep([...rest, e]), k }, num: k } : null
      }),
      steps(v) { const a = numbersOf(v, 'a'), up = v.c ** (3 - v.i), others = valueOf(a, v.c); return ['If it’s a factor, the polynomial is 0 there.', `${m(poly([1, -v.c]))} is 0 when x is ${N(v.c)}. Put that in: ${m(`${sum([[a[0] * v.c ** 3, ''], ...(v.i === 1 ? [[up, 'k'], [a[2] * v.c, '']] as const : [[a[1] * v.c ** 2, ''], [up, 'k']] as const), [a[3], '']])} = 0`)}.`, `Add up the plain numbers: ${m(`${sum([[up, 'k'], [others, '']])} = 0`)}.`, `So ${m(`k = ${N(v.k)}`)}`] },
      slips(v) { const a = numbersOf(v, 'a'), at = (c: number) => frac(-valueOf(a, c), c ** (3 - v.i)); return [[at(-v.c), `For ${m(poly([1, -v.c]))}, put in ${N(v.c)}, not ${N(-v.c)}.`], [-v.k, 'Check the sign in the last step.'], [frac(-valueOf(a, v.c), 1), `${m('k')} has a number in front of it. Divide by that.`]] },
    },
    {
      kind: 'finish factoring', at: [0, 5, 0],
      make: (r) => until(() => { const xs = [nz(r, 1, 5), nz(r, 1, 6), nz(r, 1, 6)], a = fromRoots(xs); return new Set(xs).size > 1 && Math.abs(a[3]) <= 90 && a.filter((x) => x).length > 2 ? { q: `${m(poly([1, -xs[0]]))} is a factor of ${m(poly(a))}. What is the whole thing in factored form?`, v: { a: keep(a), xs: keep(xs) }, text: facs(xs), form: 'factored' } : null }),
      steps(v) { const [c, x, y] = numbersOf(v, 'xs'), a = numbersOf(v, 'a'), rest = fromRoots([x, y]); return [`Divide by ${m(poly([1, -c]))} to see what’s left: ${m(poly(rest))}.`, `Factor that: ${m(`${poly(rest)} = ${facs([x, y])}`)}.`, `All of it: ${m(`${poly(a)} = ${facs([c, x, y])}`)}`] },
      slips(v) { const xs = numbersOf(v, 'xs'); return [[facs(xs.slice(1)), `That leaves out the factor you were given, ${m(poly([1, -xs[0]]))}.`], [facs([xs[0], -xs[1], -xs[2]]), 'Check the signs in the last two factors.'], [facs(xs.map((x) => -x)), 'All the signs are the other way round.']] },
    },
    {
      kind: 'from the division', at: [0, 3, 0], told: true,
      make: (r) => until(() => { const c = nz(r, 1, 5), q = [r.int(1, 3), nz(r, 1, 9), r.int(-9, 9)], e = nz(r, 2, 15), far = r.bool(0.4), x = far ? c + r.pick([1, -1, 2]) : c, v = valueOf(q, x) * (x - c) + e; return Math.abs(v) <= 150 ? { q: `Dividing a polynomial by ${m(poly([1, -c]))} gives ${m(poly(q))}, with a remainder of ${m(N(e))}. What does the polynomial come to when x is ${N(x)}?`, v: { c, q: keep(q), e, x }, num: v } : null }),
      steps(v) { const q = numbersOf(v, 'q'); return ['The polynomial is the divisor times the answer, plus the remainder.', ...(v.x === v.c ? [`When x is ${N(v.x)}, the divisor is 0. So the whole first part is 0, whatever the answer was.`, `Only the remainder is left: 0 + ${neg(v.e)} = ${N(v.e)}`] : [`When x is ${N(v.x)}, the divisor is ${N(v.x - v.c)}, and the answer is ${worked(q, v.x)}.`, `So it’s ${N(v.x - v.c)} × ${neg(valueOf(q, v.x))} + ${neg(v.e)} = ${N(valueOf(q, v.x) * (v.x - v.c) + v.e)}`])] },
      slips(v) { const q = numbersOf(v, 'q'), y = valueOf(q, v.x); return [[y, 'That’s only the answer to the division. Multiply it by the divisor, and add the remainder.'], [y + v.e, 'The divisor still has to be multiplied in.'], ...(v.x === v.c ? [] : [[v.e, `The remainder is what it comes to when x is ${N(v.c)}, not here.`] as Wrong]), [y * (v.x - v.c), 'Add the remainder.']] },
    },
    {
      kind: 'k from a remainder', at: [0, 0, 5],
      make: (r) => until(() => {
        const c = nz(r, 1, 3), i = r.int(1, 2), k = nz(r, 1, 9), a = [r.int(1, 3), i === 1 ? 0 : nz(r, 1, 6), i === 1 ? nz(r, 1, 9) : 0, nz(r, 1, 12)], e = valueOf(a, c) + k * c ** (3 - i)
        return e && Math.abs(e) <= 60 && valueOf(a, c) ? { q: `For what k does ${m(sum([[a[0], 'x^3'], ...(i === 1 ? [[1, 'kx^2'], [a[2], 'x']] as const : [[a[1], 'x^2'], [1, 'kx']] as const), [a[3], '']]))} leave a remainder of ${m(N(e))} when divided by ${m(poly([1, -c]))}?`, v: { c, i, a: keep(a), k, e }, num: k } : null
      }),
      steps(v) { const a = numbersOf(v, 'a'), up = v.c ** (3 - v.i), others = valueOf(a, v.c); return [`The remainder is what the polynomial comes to when x is ${N(v.c)}.`, `Put that in: ${m(`${sum([[a[0] * v.c ** 3, ''], ...(v.i === 1 ? [[up, 'k'], [a[2] * v.c, '']] as const : [[a[1] * v.c ** 2, ''], [up, 'k']] as const), [a[3], '']])} = ${N(v.e)}`)}.`, `Add up the plain numbers: ${m(`${sum([[up, 'k'], [others, '']])} = ${N(v.e)}`)}.`, ...(others ? [`${others < 0 ? 'Add' : 'Take away'} ${Math.abs(others)}: ${m(`${sum([[up, 'k']])} = ${N(v.e - others)}`)}${up === 1 ? '' : '.'}`] : []), ...(up === 1 ? [] : [`So ${m(`k = ${N(v.k)}`)}`])] },
      slips(v) { const a = numbersOf(v, 'a'), up = v.c ** (3 - v.i); return [[frac(-valueOf(a, v.c), up), `That makes it come to 0. It should come to ${N(v.e)}.`], [frac(v.e - valueOf(a, -v.c), (-v.c) ** (3 - v.i)), `For ${m(poly([1, -v.c]))}, put in ${N(v.c)}, not ${N(-v.c)}.`], [frac(v.e + valueOf(a, v.c), up), 'Do the opposite to undo the plain number.']] },
    },
    {
      kind: 'from its zeros', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const xs = distinct(r, 3, () => r.int(-5, 5)).sort((a, b) => a - b), a = r.pick([1, 2, 3, -1, -2]), x = r.int(-4, 5), v = a * xs.reduce((p, c) => p * (x - c), 1); return v && Math.abs(v) <= 200 ? { q: `A polynomial of degree 3 starts with ${m(sum([[a, 'x^3']]))}. It comes to 0 when x is ${words(xs.map(N))}. What does it come to when x is ${N(x)}?`, v: { xs: keep(xs), a, x }, num: v } : null }),
      steps(v) { const xs = numbersOf(v, 'xs'), left = xs.map((c) => v.x - c); return ['Each number that makes it 0 gives a factor.', `There are three, and its degree is 3, so that’s all of them: ${m(`${v.a === 1 ? '' : v.a === -1 ? '−' : N(v.a)}${xs.map(fac).join('')}`)}.`, `When x is ${N(v.x)}, that’s ${[...(v.a === 1 ? [] : [N(v.a)]), ...left.map((c, i) => (i || v.a !== 1 ? neg(c) : N(c)))].join(' × ')} = ${N(v.a * left.reduce((p, c) => p * c, 1))}`] },
      slips(v) { const xs = numbersOf(v, 'xs'), p = (s: number) => xs.reduce((q, c) => q * (v.x - s * c), 1); return [...(v.a === 1 ? [] : [[p(1), `It starts with ${m(sum([[v.a, 'x^3']]))}, so multiply by ${N(v.a)} too.`] as Wrong]), [v.a * p(-1), 'A zero at 2 gives the factor x − 2: the sign is the opposite.'], [-v.a * p(1), 'Check how many of the factors are negative.']] },
    },
  ])

// ---------- 10.16 Rational roots ----------

/** Candidates as they're written: "±1, ±2 and ±1/2". */
const candidates = (a: P): { p: number; q: number }[] => divisors(a.at(-1)!).flatMap((p) => divisors(a[0]).map((q) => ({ p, q }))).filter(({ p, q }) => gcd(p, q) === 1)
const plusMinus = (a: P): string => words(candidates(a).sort((x, y) => x.p / x.q - y.p / y.q).map(({ p, q }) => `±${q === 1 ? p : `${p}/${q}`}`))
/** The fractions that are another one written with bigger numbers: 3/3 and 6/3. */
const again = (a: P): { p: number; q: number }[] => divisors(a[0]).flatMap((q) => divisors(a.at(-1)!).map((p) => ({ p, q }))).filter(({ p, q }) => gcd(p, q) > 1)
const countThem = (a: P) => { const n = 2 * candidates(a).length; return n <= 16 ? { q: `By the rational root theorem, how many numbers could be roots of ${m(poly(a))}? Count both signs.`, v: { a: keep(a) }, num: n } : null }
const countSteps = (v: Vals): string[] => {
  const a = numbersOf(v, 'a'), n = candidates(a).length, twice = again(a)
  return [
    FINDS, `The top goes into ${Math.abs(a[3])}: ${words(divisors(a[3]).map(String))}.`, `The bottom goes into ${a[0]}: ${words(divisors(a[0]).map(String))}.`,
    ...(twice.length ? [`${words(twice.map(({ p, q }) => `${m(`${p}/${q}`)} is ${m(N(frac(p, q)))}`))}, so count ${twice.length > 1 ? 'those' : 'that'} once.`] : []),
    `That gives ${plusMinus(a)}.`, `That’s ${n} with each sign: 2 × ${n} = ${2 * n}`,
  ]
}
const countSlips = (v: Vals): Wrong[] => { const a = numbersOf(v, 'a'), n = candidates(a).length, all = divisors(a[3]).length * divisors(a[0]).length; return [[n, 'Each one can be negative too.'], [2 * all, 'Some of those fractions are equal, so they only count once.'], [2 * divisors(a[3]).length, `The bottom can be any number that goes into ${a[0]}, not only 1.`], [3, 'That’s the most it can have. This asks how many are worth trying.']] }
/** The order someone tries whole numbers in: 1, −1, 2, −2 and on. */
const inTurn = (a: P): number[] => divisors(a.at(-1)!).flatMap((x) => [x, -x])
const FINDS = 'In lowest terms, a rational root’s top goes into the last number, and its bottom into the first.'
/** Finding the first root by trying, and what's left after dividing it out. */
function firstRoot(a: P): { root: number; rest: number[]; lines: string[] } {
  const all = inTurn(a), root = all.find((x) => valueOf(a, x) === 0)!, tried = all.slice(0, all.indexOf(root)), rest = divide(a, [1, -root]).q
  return { root, rest, lines: [...(tried.length ? [`${tried.length === 1 ? N(tried[0]) : words(tried.map(N))} ${tried.length === 1 ? 'doesn’t' : 'don’t'} make it 0.`] : []), `Put in ${N(root)}: ${m(`${terms(a, root)} = 0`)}. So ${m(poly([1, -root]))} is a factor.`, `Divide by it, and ${m(poly(rest))} is left.`] }
}
const zeroes = (a: P) => `Solve ${m(`${poly(a)} = 0`)}. Give every solution.`
const S1016 = skill('ma.s10.16',
  'Solving when a cubic doesn’t come apart by looking at it.',
  'Some fractions could be roots, and most can’t. In lowest terms, the top has to go into the last number, and the bottom into the first. That makes a short list to try. Put each one in until something comes to 0. Then divide by its factor, and what’s left is one power lower. Keep going until it’s a quadratic.',
  [
    {
      kind: 'which could be', at: [5, 0, 0],
      make: (r) => until(() => {
        const q = r.pick([2, 3, 5]), p = r.pick([3, 5, 7, 4, 9]), a = [q, nz(r, 1, 9), nz(r, 1, 9), p * (r.bool() ? 1 : -1)]
        if (gcd(p, q) > 1) return null
        const last = Math.abs(a[3]), top = (n: number) => last % n === 0, low = (n: number) => q % n === 0, one = <T,>(xs: readonly T[]) => (xs.length ? r.pick(xs) : null)
        const right = one(candidates(a).filter((x) => x.q > 1)), up = [2, 3, 4, 5, 6, 7, 8, 9]
        const badLow = one(divisors(last).flatMap((x) => up.filter((y) => !low(y) && gcd(x, y) === 1).map((y) => [x, y] as const))), badTop = one(up.filter((x) => !top(x)))
        if (!right || !badLow || !badTop || top(q)) return null
        const sign = () => (r.bool() ? '−' : ''), texts = [`${sign()}${right.p}/${right.q}`, `${sign()}${q}/${last}`, `${sign()}${badLow[0]}/${badLow[1]}`, `${sign()}${badTop}`]
        return new Set(texts.map((x) => x.replace('−', ''))).size === 4 ? { q: `Which of these could be a root of ${m(poly(a))}?`, v: { a: keep(a), t: texts[0] }, right: { text: texts[0], why: 'Its top goes into the last number and its bottom into the first.' }, wrong: [{ text: texts[1], why: 'That’s upside down: the top has to go into the last number, not the first.' }, { text: texts[2], why: 'Its bottom doesn’t go into the first number.' }, { text: texts[3], why: 'It’s a number over 1, and its top doesn’t go into the last number.' }] } : null
      }),
      steps(v) { const a = numbersOf(v, 'a'); return [FINDS, `The top goes into ${Math.abs(a[3])}: ${words(divisors(a[3]).map(String))}. The bottom goes into ${a[0]}: ${words(divisors(a[0]).map(String))}.`, `The only one that fits is ${textOf(v, 't')}. Whether it is a root takes a try.`] },
    },
    {
      kind: 'how many to try', at: [4, 0, 0],
      make: (r) => until(() => { const a = [r.pick([2, 3, 5]), nz(r, 1, 9), nz(r, 1, 9), nz(r, 2, 15)]; return again(a).length ? null : countThem(a) }),
      steps: countSteps, slips: countSlips,
    },
    {
      kind: 'some come out equal', at: [3, 0, 0],
      make: (r) => until(() => { const a = [r.pick([2, 3, 4, 5, 6]), nz(r, 1, 9), nz(r, 1, 9), nz(r, 2, 15)]; return again(a).length ? countThem(a) : null }),
      steps: countSteps, slips: countSlips,
    },
    {
      kind: 'a cubic', at: [0, 6, 0],
      make: (r) => until(() => { const xs = [nz(r, 1, 3), nz(r, 1, 5), nz(r, 1, 6)], a = fromRoots(xs); return new Set(xs).size > 1 && Math.abs(a[3]) <= 40 && a.filter((x) => x).length > 2 ? { q: zeroes(a), v: { a: keep(a), xs: keep(xs) }, text: listed(xs), form: 'solutions' } : null }),
      steps(v) { const a = numbersOf(v, 'a'), xs = numbersOf(v, 'xs'), { rest, lines } = firstRoot(a), two = [...xs]; two.splice(two.indexOf(firstRoot(a).root), 1); return [`The first number is 1, so only whole numbers that go into ${Math.abs(a[3])} can be rational roots: ${plusMinus(a)}.`, ...lines, `Factor that: ${m(`${poly(rest)} = ${facs(two)}`)}.`, `Every factor gives a solution: ${either(listed(xs))}`] },
      slips(v) { const a = numbersOf(v, 'a'), xs = numbersOf(v, 'xs'), { root } = firstRoot(a), two = [...xs]; two.splice(two.indexOf(root), 1); return [[listed(xs.map((x) => -x)), 'Those have the opposite signs. Each one has to make its factor 0.'], [N(root), 'That’s one of them. Divide it out, and solve what’s left.'], [listed(two), 'The root you tried first counts too.']] },
    },
    {
      kind: 'a fraction', at: [0, 5, 0],
      make: (r) => until(() => {
        const xs = [nz(r, 1, 3), nz(r, 1, 4)], k = r.int(2, 4), b = nz(r, 1, 5), a = times(fromRoots(xs), [k, b])
        return gcd(k, b) === 1 && xs[0] !== xs[1] && most(a) <= 45 && a.filter((x) => x).length > 2 ? { q: zeroes(a), v: { a: keep(a), xs: keep(xs), k, b }, text: listed([...xs, frac(-b, k)]), form: 'solutions' } : null
      }),
      steps(v) { const a = numbersOf(v, 'a'), xs = numbersOf(v, 'xs'), { root, rest, lines } = firstRoot(a), other = xs.find((x) => x !== root)!; return [`${FINDS} Try the whole numbers first.`, ...lines, `Factor that: ${m(`${poly(rest)} = ${bin(1, -other)}${bin(v.k, v.b)}`)}.`, `Every factor gives a solution: ${either(listed([...xs, frac(-v.b, v.k)]))}`] },
      slips(v) { const xs = numbersOf(v, 'xs'), last = frac(-v.b, v.k); return [[listed([...xs, -v.b]), `The ${v.k} matters: solve ${m(poly([v.k, v.b]))} equals 0 all the way.`], [listed([...xs, frac(v.b, v.k)]), 'Check the sign of the fraction.'], [listed([...xs.map((x) => -x), frac(v.b, v.k)]), 'Those have the opposite signs. Each one has to make its factor 0.'], [listed(xs), 'There’s one more, and it’s a fraction.'], [N(last), 'That’s one of them.']] },
    },
    {
      kind: 'roots left over', at: [0, 0, 6],
      make: (r) => until(() => {
        const x = nz(r, 1, 4), h = r.int(-3, 3), n = r.int(2, 30), [o, k] = outOf(n), q = [1, -2 * h, h * h - n], a = times([1, -x], q)
        return k > 1 && n <= 20 && a[3] && most(a) <= 40 ? { q: zeroes(a), v: { a: keep(a), x, h, n, o, k }, text: `${N(x)}, ${surds(h, o, k)}`, form: 'solutions' } : null
      }),
      steps(v) { const a = numbersOf(v, 'a'), { lines } = firstRoot(a); return [`The first number is 1, so only whole numbers that go into ${Math.abs(a[3])} can be rational roots: ${plusMinus(a)}.`, ...lines, v.h ? `That doesn’t factor, so complete the square or use the formula: ${m(`${bin(1, -v.h)}^2 = ${v.n}`)}.` : `Set it to 0: ${m(`x^2 = ${v.n}`)}.`, `So ${either(`${N(v.x)}, ${surds(v.h, v.o, v.k)}`)}`] },
      slips: (v): Wrong[] => [[N(v.x), 'That’s the only rational one. What’s left after dividing has two more.'], [surds(v.h, v.o, v.k), 'The root you tried first counts too.'], ...(v.h ? [[`${N(v.x)}, ${surds(-v.h, v.o, v.k)}`, 'Check the sign of the plain number in front of the root.'] as Wrong] : []), [`${N(-v.x)}, ${surds(v.h, v.o, v.k)}`, `Check the first one: ${m(poly([1, -v.x]))} is 0 when x is ${N(v.x)}.`]],
    },
    {
      kind: 'a fourth power', at: [0, 0, 5],
      make: (r) => until(() => { const xs = [nz(r, 1, 3), nz(r, 1, 3), nz(r, 1, 4), nz(r, 1, 5)], a = fromRoots(xs); return new Set(xs).size > 2 && most(a) <= 60 ? { q: zeroes(a), v: { a: keep(a), xs: keep(xs) }, text: listed(xs), form: 'solutions' } : null }),
      steps(v) { const a = numbersOf(v, 'a'), xs = numbersOf(v, 'xs'), one = firstRoot(a), two = firstRoot(one.rest), left = [...xs]; for (const x of [one.root, two.root]) left.splice(left.indexOf(x), 1); return [`The first number is 1, so only whole numbers that go into ${Math.abs(a[4])} can be rational roots.`, ...one.lines, `Try again with that one. Put in ${N(two.root)}: ${m(`${terms(one.rest, two.root)} = 0`)}.`, `Divide by ${m(poly([1, -two.root]))}, and ${m(poly(two.rest))} is left.`, `Factor that: ${m(`${poly(two.rest)} = ${facs(left)}`)}.`, `Every factor gives a solution: ${either(listed(xs))}`] },
      slips(v) { const a = numbersOf(v, 'a'), xs = numbersOf(v, 'xs'), { root } = firstRoot(a), rest = [...xs]; rest.splice(rest.indexOf(root), 1); return [[listed(xs.map((x) => -x)), 'Those have the opposite signs. Each one has to make its factor 0.'], [listed(rest), 'The root you tried first counts too.'], [N(root), 'That’s one of them. Divide it out, and keep going.'], ...[...new Set(xs)].map((x): Wrong => [listed(xs.filter((y) => y !== x)), `One is missing. Put in ${N(x)} and see.`])] },
    },
  ])
/** h − k√j and h + k√j. */
function surds(h: number, o: number, k: number): string { const root = surd(o, k); return h ? `${N(h)} − ${root}, ${N(h)} + ${root}` : `−${root}, ${root}` }

// ---------- 10.17 Complex roots of polynomials ----------

const im = (b: number): string => (b === 1 ? 'i' : b === -1 ? '−i' : `${N(b)}i`)
/** "3 − 2i", "5i". */
const cx = (a: number, b: number): string => (a ? sum([[a, ''], [b, 'i']]) : im(b))
const both = (h: number, b: number): string => `${cx(h, -b)}, ${cx(h, b)}`
/** The quadratic with roots h ± bi. */
const pairOf = (h: number, b: number): number[] => [1, -2 * h, h * h + b * b]
/** The two factors with i in them, multiplied. */
const joinPair = (h: number, b: number): string[] => {
  const x = h ? bin(1, -h) : 'x', real = poly([1, -h]), sq = `${x}^2`, q = poly(pairOf(h, b))
  return [`The two factors with i are ${m(`${real} − ${im(b)}`)} and ${m(`${real} + ${im(b)}`)}. They multiply to ${m(`${sq} − ${b === 1 ? 'i' : `(${im(b)})`}^2`)}.`, `${m('i^2')} is −1, so that’s ${m(h ? `${sq} + ${b * b} = ${q}` : q)}.`]
}
const S1017 = skill('ma.s10.17',
  'Finding all of a polynomial’s roots, the ones with i in them too.',
  'A polynomial of degree 4 has exactly 4 roots, if repeats are counted and i is allowed. A graph only shows the real ones. If its numbers are real, roots with i come in pairs: if `2 + 3i` is one, so is `2 − 3i`. So find the real ones, divide them out, and use the formula on what’s left.',
  [
    {
      kind: 'how many', at: [4, 0, 0],
      make: (r) => until(() => {
        const c = nz(r, 1, 7), n = r.int(1, 4), k = r.int(1, 2), q = pairOf(r.int(0, 2), r.int(1, 3)), x = r.bool(0.4) ? r.int(1, 3) : 0, total = 2 * k + n + x
        return { q: `Counting repeats and complex numbers, how many roots does ${m(`${x ? (x === 1 ? 'x' : `x^${x}`) : ''}${bin(1, c)}${n > 1 ? `^${n}` : ''}${br(poly(q))}${k > 1 ? `^${k}` : ''}`)} have?`, v: { c, n, k, x, q: keep(q) }, num: total }
      }),
      steps: (v) => ['It has as many roots as its degree, so find the highest power.', `${words([...(v.x ? [`${m(v.x === 1 ? 'x' : `x^${v.x}`)} gives ${v.x}`] : []), `${m(`${bin(1, v.c)}${v.n > 1 ? `^${v.n}` : ''}`)} gives ${v.n}`, `${m(poly(numbersOf(v, 'q')))} gives 2${v.k > 1 ? ', twice' : ''}`])}.`, `Add them up: ${[...(v.x ? [v.x] : []), v.n, 2 * v.k].join(' + ')} = ${2 * v.k + v.n + v.x}`],
      slips: (v): Wrong[] => [[v.n + v.x, 'That leaves out the quadratic. Its two roots have i in them, and they count.'], [2 + Number(!!v.x) + 1, 'Repeats count each time.'], [v.n + v.k + v.x, 'A quadratic has two roots, not one.']],
    },
    {
      kind: 'its partner', at: [4, 0, 0],
      make(r) { const h = r.int(-9, 9), b = nz(r, 1, 9), n = r.int(3, 6); return { q: `A degree ${n} polynomial with real coefficients has the root ${m(cx(h, b))}. What other root must it have, as ${m('a + bi')}?`, v: { h, b }, text: cx(h, -b), form: 'complex', letters: 'i' } },
      steps: (v) => ['With real coefficients, roots with i in them come in pairs.', 'The partner has the same real part, and the opposite sign on the part with i.', `So the other one is ${m(cx(v.h, -v.b))}`],
      slips: (v): Wrong[] => [...(v.h ? [[cx(-v.h, v.b), 'It’s the sign of the part with i that changes, not the real part.'] as Wrong, [cx(-v.h, -v.b), 'Only the sign of the part with i changes. The real part stays.'] as Wrong] : []), [cx(v.h, v.b), 'That’s the one you were given.']],
    },
    {
      kind: 'solve it', at: [0, 5, 0],
      make: (r) => until(() => { const x = nz(r, 1, 4), h = r.bool(0.4) ? 0 : nz(r, 1, 3), b = r.int(1, 4), a = times([1, -x], pairOf(h, b)); return most(a) <= 50 ? { q: `${zeroes(a)}`, v: { a: keep(a), x, h, b }, text: `${N(x)}, ${both(h, b)}`, form: 'solutions', letters: 'xi' } : null }),
      steps(v) { const { lines } = firstRoot(numbersOf(v, 'a')); return ['Look for a whole number that makes it 0.', ...lines, v.h ? `Complete the square, or use the formula: ${m(`${bin(1, -v.h)}^2 = −${v.b * v.b}`)}.` : `Set it to 0: ${m(`x^2 = −${v.b * v.b}`)}.`, `The square root of −${v.b * v.b} is ${m(im(v.b))} or ${m(im(-v.b))}, and both work.`, `So ${either(`${N(v.x)}, ${both(v.h, v.b)}`)}`] },
      slips: (v): Wrong[] => [[N(v.x), 'That’s the only real one. What’s left has two more, with i in them.'], [`${N(v.x)}, ${listed([v.h - v.b, v.h + v.b])}`, 'The square is negative, so its root has i in it.'], ...(v.h ? [[`${N(v.x)}, ${both(-v.h, v.b)}`, 'Check the sign of the real part.'] as Wrong] : []), ...(v.b > 1 ? [[`${N(v.x)}, ${both(v.h, v.b * v.b)}`, 'Take the square root of the number too.'] as Wrong] : []), [both(v.h, v.b), 'The real root counts too.']],
    },
    {
      kind: 'read the graph', at: [0, 5, 0], tight: true,
      make: (r) => until(() => {
        const n = r.int(1, 3), xs = distinct(r, n, () => r.int(-4, 4)).sort((a, b) => a - b), h = r.int(-2, 2), b = r.int(1, 2), a = times(fromRoots(xs, r.pick([1, -1])), pairOf(h, b)), extra = r.bool(0.4) ? 2 : 0
        const fig = fitted(a)
        // How far up it goes tells nothing, so a higher degree fits the same picture.
        return fig && n + 2 + extra <= 6 ? { q: `The graph shows every real root of a degree ${n + 2 + extra} polynomial, and none repeats. How many of its roots aren’t real?`, v: { n, d: n + 2 + extra }, fig, num: 2 + extra } : null
      }),
      steps: (v) => ['A real root is where the graph meets the x-axis.', `It goes straight through ${v.n === 1 ? 'once' : v.n === 2 ? 'twice' : `${v.n} times`}, so ${v.n === 1 ? 'there’s 1 real root' : `there are ${v.n} real roots`}.`, `A polynomial of degree ${v.d} has ${v.d} roots in all, so the rest have i in them: ${v.d} − ${v.n} = ${v.d - v.n}`],
      slips: (v): Wrong[] => [[v.n, 'That’s how many are real.'], [v.d, 'That’s all of them. Take away the real ones.'], [0, 'It has as many roots as its degree. The graph doesn’t show enough of them.']],
    },
    {
      kind: 'one with i is given', at: [0, 0, 4],
      make: (r) => until(() => { const h = r.int(-3, 3), b = r.int(1, 3), xs = [nz(r, 1, 3), nz(r, 1, 4)], a = times(fromRoots(xs), pairOf(h, b)); return xs[0] !== xs[1] && most(a) <= 60 ? { q: `Solve ${m(`${poly(a)} = 0`)}. One solution is ${m(cx(h, b))}. Give every solution.`, v: { a: keep(a), xs: keep(xs), h, b }, text: `${listed(xs)}, ${both(h, b)}`, form: 'solutions', letters: 'xi' } : null }),
      steps(v) { const xs = numbersOf(v, 'xs'); return [`Its partner, ${m(cx(v.h, -v.b))}, is a solution too.`, ...joinPair(v.h, v.b), `Divide by that, and ${m(poly(fromRoots(xs)))} is left.`, `Factor it: ${m(`${poly(fromRoots(xs))} = ${facs(xs)}`)}.`, `So ${either(`${listed(xs)}, ${both(v.h, v.b)}`)}`] },
      slips(v) { const xs = numbersOf(v, 'xs'); return [[listed(xs), 'Those are the real ones. The two with i count too.'], [`${listed(xs)}, ${cx(v.h, v.b)}`, 'The one you were given has a partner.'], [`${listed(xs.map((x) => -x))}, ${both(v.h, v.b)}`, 'Check the signs of the real ones.'], [both(v.h, v.b), 'There are two more: divide by the quadratic these make.']] },
    },
    {
      kind: 'build it', at: [0, 0, 5],
      make: (r) => until(() => { const x = nz(r, 1, 5), h = r.bool(0.35) ? 0 : nz(r, 1, 4), b = r.int(1, 4), a = times([1, -x], pairOf(h, b)); return most(a) <= 90 ? { q: `A cubic with real coefficients starts with ${m('x^3')}, and has roots ${m(N(x))} and ${m(cx(h, b))}. What is it in standard form?`, v: { x, h, b }, text: poly(a), form: 'standard' } : null }),
      steps(v) { const q = pairOf(v.h, v.b); return [`${m(cx(v.h, v.b))} brings its partner, ${m(cx(v.h, -v.b))}. With ${N(v.x)}, that’s all three.`, ...joinPair(v.h, v.b), `Now multiply by ${m(poly([1, -v.x]))}: ${m(`${bin(1, -v.x)}${br(poly(q))} = ${poly(times([1, -v.x], q))}`)}`] },
      slips(v) { const q = pairOf(v.h, v.b); return [[poly(q), `That leaves out the root ${N(v.x)}.`], [poly(times([1, v.x], q)), `The root ${N(v.x)} gives the factor ${m(poly([1, -v.x]))}.`], [poly(times([1, -v.x], [1, -2 * v.h, v.h * v.h - v.b * v.b])), 'The square of i is −1, so the two squares in the last number of the quadratic add.'], ...(v.h ? [[poly(times([1, -v.x], [1, 2 * v.h, v.h * v.h + v.b * v.b])), 'Check the sign of the middle term of the quadratic.'] as Wrong] : [])] },
    },
  ])

export const DIVIDE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s10.13': S1013, 'ma.s10.14': S1014, 'ma.s10.15': S1015, 'ma.s10.16': S1016, 'ma.s10.17': S1017 }
