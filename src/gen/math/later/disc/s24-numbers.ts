// Strand 24, whole numbers: remainders (24.07), writing numbers in other bases
// (24.09), the Euclidean algorithm (24.10), and recurrences (24.12). In the
// notation, `47 ≡ 5 mod 6` is drawn as mathematicians write it, and reads as
// "47 is the same as 5 mod 6" where the sign can't show.

import { frac, gcd, keep, lcm, list, m, nums, pl, range, S, skill, someOf, sum, total, txt, until, wd, words, type FullMaker, type R, type Vals, type Wrong } from './kit.ts'

const text = (o: Record<string, unknown>): Vals => o as unknown as Vals
/** What's left, from 0 up, for a negative number too. */
const mod = (a: number, n: number): number => ((a % n) + n) % n

// ---------- 24.07 Modular arithmetic ----------

const S2407 = skill('ma.s24.07',
  'Doing arithmetic with remainders only.',
  `The number a mod n is what’s left when a is divided by n. ${m('47 ≡ 5 mod 6')} says that 47 and 5 leave the same remainder. Before you add or multiply, you can swap any number for its remainder. The answer mod n stays the same, and the numbers stay small.`,
  [
    {
      kind: 'what’s left', at: [6, 0, 0],
      make: (r) => until(() => { const n = r.int(4, 12), a = r.int(2 * n + 1, 140); return a % n === 0 && r.bool(0.8) ? null : { q: `What is ${a} mod ${n}?`, v: { a, n }, num: a % n } }),
      steps: (v) => { const k = Math.floor(v.a / v.n); return [`Take out as many ${v.n}s as fit: ${v.n} × ${k} = ${v.n * k}.`, `What’s left is ${v.a} − ${v.n * k} = ${v.a % v.n}`] },
      slips: (v): Wrong[] => [[Math.floor(v.a / v.n), `That’s how many times ${v.n} goes in. Mod is what’s left over.`], [v.n - (v.a % v.n), `That’s how far it is up to the next multiple of ${v.n}. Count from the one below.`], ...(v.a % v.n === 0 ? [[v.n, `A remainder is less than ${v.n}. When it divides evenly, nothing is left.`] as Wrong] : [])],
    },
    {
      kind: 'the same mod n', at: [6, 0, 0], same: (v) => ['alike', v.n, v.k, txt(v, 'xs')],
      make: (r) => until(() => {
        const n = r.int(4, 11), k = r.int(1, n - 1), good = r.int(1, 3), xs = r.shuffle([...someOf(r, good, 2, 9).map((j) => j * n + k), ...someOf(r, 4 - good, n + 1, 9 * n).filter((x) => x % n !== k)])
        return xs.length < 4 || new Set(xs).size < 4 ? null : { q: `Which of ${words(xs.map(String)).replace(' and ', ' or ')} can x be in ${m(`x ≡ ${k} mod ${n}`)}? List every one.`, v: text({ n, k, xs: keep(xs) }), text: list(xs.filter((x) => x % n === k)), form: 'set' }
      }),
      steps(v) { const xs = nums(v, 'xs'); return [`Divide each one by ${v.n} and look at what’s left.`, `${xs.map((x) => `${x} leaves ${x % v.n}`).join(', ')}.`, `The ones that leave ${v.k}: ${m(list(xs.filter((x) => x % v.n === v.k)))}`] },
      slips(v): Wrong[] { const xs = nums(v, 'xs'), ok = xs.filter((x) => x % v.n === v.k); return [...xs.filter((x) => !ok.includes(x)).map((x): Wrong => [list([...ok, x]), `Dividing ${x} by ${v.n} leaves ${x % v.n}, not ${v.k}.`]), ...(ok.length > 1 ? ok.map((x): Wrong => [list(ok.filter((y) => y !== x)), `Dividing ${x} by ${v.n} leaves ${v.k} too.`]) : [])] },
    },
    {
      kind: 'add, then what’s left', at: [0, 5, 0], same: (v) => ['add', v.a, v.b, v.n],
      make: (r) => until(() => { const n = r.int(5, 12), a = r.int(n + 5, 300), b = r.int(n + 5, 300); return (a % n) + (b % n) < n && r.bool(0.7) ? null : { q: `What is (${a} + ${b}) mod ${n}?`, v: { a, b, n }, num: (a + b) % n } }),
      steps: (v) => { const [a, b] = [v.a % v.n, v.b % v.n]; return [`Swap each number for its remainder: ${v.a} leaves ${a}, and ${v.b} leaves ${b}.`, `Add those: ${a} + ${b} = ${a + b}.`, a + b >= v.n ? `Take out one more ${v.n}: ${a + b} − ${v.n} = ${a + b - v.n}` : `That’s under ${v.n} already, so it’s the remainder: ${a + b}`] },
      slips: (v): Wrong[] => { const [a, b] = [v.a % v.n, v.b % v.n]; return [...(a + b >= v.n ? [[a + b, `A remainder is under ${v.n}. Take out one more ${v.n}.`] as Wrong] : []), [a * b % v.n, 'That multiplies the remainders. This asks for a sum.'], [Math.floor((v.a + v.b) / v.n), `That’s how many times ${v.n} goes in.`]] },
    },
    {
      kind: 'multiply, then what’s left', at: [0, 6, 0], same: (v) => ['times', v.a, v.b, v.n],
      make: (r) => until(() => { const n = r.int(5, 13), a = r.int(n + 2, 99), b = r.int(n + 2, 99); return a % n < 2 || b % n < 2 || (a % n) * (b % n) < n ? null : { q: `What is (${a} × ${b}) mod ${n}?`, v: { a, b, n }, num: (a * b) % n } }),
      steps: (v) => { const [a, b] = [v.a % v.n, v.b % v.n], k = Math.floor((a * b) / v.n); return [`Swap each number for its remainder: ${v.a} leaves ${a}, and ${v.b} leaves ${b}.`, `Multiply those: ${a} × ${b} = ${a * b}.`, `Take out ${v.n} × ${k} = ${v.n * k}, and ${a * b} − ${v.n * k} = ${(a * b) % v.n}`] },
      slips: (v): Wrong[] => { const [a, b] = [v.a % v.n, v.b % v.n]; return [[a * b, `A remainder is under ${v.n}. Keep taking out ${v.n}s.`], [(a + b) % v.n, 'That adds the remainders. This asks for a product.'], [Math.floor((v.a * v.b) / v.n), `That’s how many times ${v.n} goes in.`]] },
    },
    {
      kind: 'below zero', at: [0, 4, 0], same: (v) => ['neg', v.a, v.n],
      make: (r) => until(() => { const n = r.int(4, 12), a = r.int(1, 60); return a % n === 0 ? null : { q: `What is −${a} mod ${n}? It’s a number from 0 to ${n - 1}.`, v: { a, n }, num: mod(-a, n) } }),
      steps: (v) => { const k = Math.ceil(v.a / v.n); return [`Adding ${v.n} doesn’t change the remainder, so add ${v.n}s until it’s 0 or more.`, `${v.n} × ${k} = ${v.n * k} is enough: ${v.n * k} − ${v.a} = ${mod(-v.a, v.n)}`] },
      slips: (v): Wrong[] => [[v.a % v.n, `That’s ${v.a} mod ${v.n}. From below zero, count up from the next multiple down.`], [-(v.a % v.n), `Add one more ${v.n}, so that it’s from 0 to ${v.n - 1}.`]],
    },
    {
      kind: 'a power', at: [0, 0, 5], same: (v) => ['power', v.a, v.k, v.n],
      make: (r) => until(() => { const n = r.int(5, 13), a = r.int(2, 9), k = r.pick([4, 8, 8, 16, 16, 32]); return a % n < 2 || gcd(a, n) > 1 || (a * a) % n === 1 ? null : { q: `What is ${m(`${a}^${k}`)} mod ${n}?`, v: { a, k, n }, num: powMod(a, k, n) } }),
      steps(v) { const out = ['Square again and again, and keep only the remainder each time.']; let x = v.a % v.n, k = 1; if (x !== v.a) out.push(`${v.a} leaves ${x}.`); while (k < v.k) { const y = (x * x) % v.n; k *= 2; out.push(`Power ${k}: ${x} × ${x} = ${x * x}${x * x === y ? (k === v.k ? '' : '.') : k === v.k ? `, which leaves: ${y}` : `, which leaves ${y}.`}`); x = y } return out },
      slips: (v): Wrong[] => [[(v.a * v.k) % v.n, `That’s ${v.a} times ${v.k}. A power multiplies ${v.a} by itself.`], [powMod(v.a, v.k / 2, v.n), 'That stops one squaring too soon.'], [powMod(v.a, v.k * 2, v.n), 'That’s one squaring too many.']],
    },
    {
      kind: 'find x', at: [0, 0, 6], same: (v) => ['x', v.a, v.b, v.n],
      make: (r) => until(() => { const n = r.int(5, 13), a = r.int(2, 9), x = r.int(1, n - 1), b = (a * x) % n; return gcd(a, n) > 1 || a >= n || a * x < n ? null : { q: `What x from 0 to ${n - 1} makes ${m(`${a}x ≡ ${b} mod ${n}`)}?`, v: { a, b, n, x }, num: x } }),
      steps: (v) => { const k = (v.a * v.x - v.b) / v.n; return [`${m(`${v.a}x`)} has to be ${v.b}, or ${v.b} plus some ${v.n}s.`, `Go up by ${v.n}s until ${v.a} divides it: ${range(k + 1).map((i) => v.b + i * v.n).join(', ')}.`, `${v.a * v.x} ÷ ${v.a} = ${v.x}`] },
      slips: (v): Wrong[] => [[frac(v.b, v.a), `Only a whole number will do here. Add ${v.n}s to ${v.b} until ${v.a} divides it.`], [mod(v.b - v.a, v.n), `That takes ${v.a} away. ${v.a}x means ${v.a} times x.`], [(v.a * v.b) % v.n, `That multiplies by ${v.a}. The question is what times ${v.a} leaves ${v.b}.`]],
    },
    {
      kind: 'a check digit', at: [0, 0, 5], told: true, same: (_, p) => ['check', p.prompt],
      make: (r) => until(() => {
        const ds = range(5).map(() => r.int(0, 9)), n = r.pick([10, 10, 9]), three = r.bool(0.6), t = total(ds.map((d, i) => d * (three && i % 2 === 0 ? 3 : 1))), c = mod(-t, n)
        // Adding 0 or 9 comes to the same mod 9, so there would be two right digits.
        if (new Set(ds).size < 4 || ds[0] === 0 || (n === 9 && c === 0)) return null
        return { q: `A ticket’s number is ${ds.join(' ')} and then a check digit. ${three ? 'Count the 1st, 3rd and 5th digits three times each, and the others once.' : 'Add up all the digits.'} With the check digit added on, the total has to be 0 mod ${n}. What is the check digit?`, v: text({ ds: keep(ds), n, three: Number(three), t }), num: c }
      }),
      steps(v) { const ds = nums(v, 'ds'), r = v.t % v.n; return [`The total so far: ${ds.map((d, i) => (v.three && i % 2 === 0 ? `3 × ${d}` : String(d))).join(' + ')} = ${v.t}.`, `${v.t} mod ${v.n} is ${r}.`, r ? `It needs ${v.n} − ${r} more: ${v.n - r}` : 'It’s 0 already, so nothing has to be added: 0'] },
      slips: (v): Wrong[] => { const r = v.t % v.n, plain = total(nums(v, 'ds')); return [[r, `That’s what’s left over. The check digit brings it up to the next ${v.n}.`], ...(v.three ? [[mod(-plain, v.n), 'That counts every digit once. Three of them count three times.'] as Wrong] : []), [v.n, `A digit that adds a whole ${v.n} changes nothing, so use 0.`]] },
    },
  ])
function powMod(a: number, k: number, n: number): number { let x = 1; for (let i = 0; i < k; i++) x = (x * a) % n; return x }

// ---------- 24.09 Number bases ----------

const inBase = (x: number, b: number): string => x.toString(b).toUpperCase()
const worth = (d: string): number => parseInt(d, 36)
/** What each place is worth, biggest first. */
const places = (n: number, b: number): number[] => range(n).map((i) => b ** (n - 1 - i))
/** What each column comes to in base 2, its carry counted in, from the right. */
const columns = (a: number, b: number): string[] => { const out: string[] = []; for (let x = a, y = b, up = 0; x || y; x >>= 1, y >>= 1) { const s = (x & 1) + (y & 1) + up; out.push(inBase(s, 2)); up = s >> 1 } return out }
const readIt = (d: string, b: number): string[] => { const ps = places(d.length, b), parts = [...d].map((c, i) => [worth(c), ps[i]]).filter(([c]) => c); return [`From the right, the places are worth ${places(d.length, b).reverse().map((x) => S(x)).join(', ')}.`, parts.length === 1 && b === 2 ? `Only one place has a 1, and it’s worth ${S(parts[0][1])}.` : `${b === 2 ? 'Add the ones with a 1' : parts.length === 1 ? 'Only one digit isn’t 0. Multiply it by its place' : 'Multiply each digit by its place, and add'}: ${parts.map(([c, q]) => (b === 2 ? S(q) : `${c} × ${S(q)}`)).join(' + ')} = ${S(total(parts.map(([c, q]) => c * q)))}`] }
const S2409 = skill('ma.s24.09',
  'Reading and writing numbers the way computers do.',
  'In base 10, each place is worth ten times the one to its right. In base 2 it’s worth twice as much: 1, 2, 4, 8, 16. The only digits are 0 and 1, so each place is in or out. To write a number in base 2, take out the biggest place that fits, again and again.',
  [
    {
      kind: 'from base 2', at: [6, 0, 0],
      make: (r) => { const x = r.int(5, 63); return { q: `The number ${inBase(x, 2)} is written in base 2. What is it in base 10?`, v: text({ x, d: inBase(x, 2) }), num: x } },
      steps: (v) => readIt(txt(v, 'd'), 2),
      slips: (v): Wrong[] => { const d = txt(v, 'd'), back = parseInt([...d].reverse().join(''), 2); return [[total([...d].map(Number)), 'That counts the 1s. Each one is worth its place.'], [back, 'That reads the places from the left. The place worth 1 is on the right.'], [2 * v.x, 'The last place is worth 1, not 2.']] },
    },
    {
      kind: 'what a place is worth', at: [5, 0, 0], same: (v) => ['place', v.b, v.k],
      make(r) { const b = r.int(2, 9), k = r.int(2, b < 4 ? 6 : 4), [nth] = [['', 'second', 'third', 'fourth', 'fifth', 'sixth'][k - 1]]; return { q: `In base ${b}, how much is a 1 worth in the ${nth} place from the right?`, v: { b, k }, num: b ** (k - 1) } },
      steps: (v) => ['The place on the right is worth 1.', `Each place to the left is worth ${v.b} times as much.`, `So it’s ${range(v.k, 0).map((i) => v.b ** i).join(', then ')}: ${v.b ** (v.k - 1)}`],
      slips: (v): Wrong[] => [[v.b ** v.k, 'That’s one place too far. The first place from the right is worth 1.'], [v.b * (v.k - 1), `The places multiply by ${v.b} each time. They don’t add ${v.b}.`], [10 ** (v.k - 1), 'That’s base 10.']],
    },
    {
      kind: 'to base 2', at: [0, 6, 0],
      make: (r) => { const x = r.int(9, 127); return { q: `What is ${x} in base 2?`, v: { x }, num: Number(inBase(x, 2)) } },
      steps(v) { const out: string[] = []; let x = v.x; while (x) { const p = 2 ** Math.floor(Math.log2(x)); out.push(`${out.length ? 'Next' : 'The biggest place that fits'} is ${p}: ${x} − ${p} = ${x - p}.`); x -= p } return [...out, `Write a 1 for each place taken and a 0 for each one skipped: ${inBase(v.x, 2)}`] },
      slips: (v): Wrong[] => { const d = inBase(v.x, 2), b = [...d].reverse().join('').replace(/^0+/, ''); return [[Number(b), 'That’s back to front. The biggest place goes on the left.'], [Number(d.slice(0, -1)), 'The place worth 1 is missing.'], [Number(`${d}0`), 'That has one place too many, so it’s twice as much.'], ...(d.includes('0') ? [[Number(d.replace(/0/g, '')), 'A place that’s skipped still needs its 0.'] as Wrong] : [])] },
    },
    {
      kind: 'from another base', at: [0, 5, 0], same: (v) => ['from', txt(v, 'd'), v.b],
      make: (r) => until(() => { const b = r.int(3, 9), x = r.int(b * b, Math.min(b ** 3 - 1, 400)), d = inBase(x, b); return d.endsWith('00') ? null : { q: `The number ${d} is written in base ${b}. What is it in base 10?`, v: text({ x, b, d }), num: x } }),
      steps: (v) => readIt(txt(v, 'd'), v.b),
      slips: (v): Wrong[] => { const d = [...txt(v, 'd')].map(Number); return [[Number(txt(v, 'd')), `It’s written in base ${v.b}, so its places aren’t tens and hundreds.`], [total(d), 'That adds the digits. Each one is worth its place.'], [d[0] * 3 * v.b + d[1] * v.b + d[2], `The third place is worth ${v.b} × ${v.b} = ${v.b ** 2}.`], [v.x * v.b, 'The last place is worth 1.']] },
    },
    {
      kind: 'to another base', at: [0, 5, 0], same: (v) => ['to', v.x, v.b],
      make: (r) => { const b = r.int(3, 9), x = r.int(b * b, Math.min(b ** 3 - 1, 400)); return { q: `What is ${x} in base ${b}?`, v: { x, b }, num: Number(inBase(x, b)) } },
      steps(v) { const d = [...inBase(v.x, v.b)].map(Number), [p, q] = [v.b ** 2, v.b], x = v.x - d[0] * p; return [`The places are worth 1, ${q} and ${p}.`, `${p} fits ${times(d[0])}: ${v.x} − ${d[0]} × ${p} = ${x}.`, d[1] ? `${q} fits ${times(d[1])}: ${x} − ${d[1]} × ${q} = ${d[2]}.` : `${q} doesn’t fit in ${x}, so that digit is 0.`, `So the digits are ${d.join(', ')}: ${d.join('')}`] },
      slips: (v): Wrong[] => { const d = inBase(v.x, v.b); return [[Number([...d].reverse().join('')), 'That’s back to front. The biggest place goes on the left.'], [Math.floor(v.x / v.b), `That divides by ${v.b} once. Take out the biggest place first.`], [v.x, 'That’s still in base 10.']] },
    },
    {
      kind: 'base 16', at: [0, 0, 6], told: true, same: (v) => ['hex', v.x],
      make: (r) => until(() => { const x = r.int(20, 255), d = inBase(x, 16); return /[A-F]/.test(d) ? { q: `In base 16 the digits go 0 to 9, and then A is 10, B is 11, and so on up to F, which is 15. What is the base 16 number ${d} in base 10?`, v: text({ x, d }), num: x } : null }),
      steps: (v) => { const [a, b] = [...txt(v, 'd')], w = [a, b].filter((c) => /[A-F]/.test(c)); return [`The places are worth 16 and 1.`, `${words([...new Set(w)].map((c) => `${c} is ${worth(c)}`))}.`, `${worth(a)} × 16 + ${worth(b)} = ${v.x}`] },
      slips: (v): Wrong[] => { const [a, b] = [...txt(v, 'd')].map(worth); return [[a * 10 + b, 'The left place is worth 16, not 10.'], [a + b, 'That adds the digits. The left one counts 16s.'], [b * 16 + a, 'That’s back to front. The place on the right is worth 1.']] },
    },
    {
      kind: 'add in base 2', at: [0, 0, 5], same: (v) => ['sum', v.a, v.b],
      make: (r) => until(() => { const a = r.int(5, 60), b = r.int(3, 60); return (a & b) === 0 ? null : { q: `These are in base 2. What is ${inBase(a, 2)} + ${inBase(b, 2)}, in base 2?`, v: { a, b }, num: Number(inBase(a + b, 2)) } }),
      steps: (v) => { const cols = columns(v.a, v.b), over = cols.at(-1)!.length > 1; return ['Add from the right. In base 2, 1 and 1 make 10: write 0 and carry 1.', `With what’s carried counted in, the columns come to ${words(cols)}, from right to left.`, `Write the last digit of each${over ? ', and the last carry in front' : ''}: ${inBase(v.a + v.b, 2)}`] },
      slips: (v): Wrong[] => [[Number(inBase(v.a, 2)) + Number(inBase(v.b, 2)), 'There’s no digit 2 in base 2. Two 1s make a 0, and carry a 1.'], [Number(inBase(v.a ^ v.b, 2)), 'Two 1s make a 0, and there’s also a 1 to carry.'], [v.a + v.b, 'That’s the sum in base 10. Write it in base 2.']],
    },
    {
      kind: 'which base', at: [0, 0, 5], same: (v) => ['which', txt(v, 'd'), v.x],
      make: (r) => until(() => { const b = r.int(4, 12), a = r.int(2, 6), c = r.int(0, 9); return a >= b || c >= b || b === 10 ? null : { q: `In some base, the number ${a}${c} is worth ${a * b + c}. What base is it?`, v: text({ b, a, c, x: a * b + c, d: `${a}${c}` }), num: b } }),
      steps: (v) => [`Call the base b. Then ${v.a}${v.c} means ${v.a} of b, and ${v.c || 'nothing'} more.`, ...(v.c ? [`Take off the ${v.c}: ${v.x} − ${v.c} = ${v.x - v.c}.`] : []), `That’s ${v.a} of the base: ${v.x - v.c} ÷ ${v.a} = ${v.b}`],
      slips: (v): Wrong[] => [[frac(v.x, v.a), `Take off the ${v.c} on the end first.`], [v.x - v.c, `That’s ${v.a} times the base. Divide by ${v.a}.`], [10, `In base 10 it would be worth ${v.a}${v.c}.`]],
    },
  ])
const times = (n: number): string => (n === 1 ? 'once' : n === 2 ? 'twice' : `${wd(n)} times`)

// ---------- 24.10 The Euclidean algorithm ----------

/** Each division on the way down: [a, b, what's left]. */
const divisions = (a: number, b: number): [number, number, number][] => { const out: [number, number, number][] = []; while (b) { out.push([a, b, a % b]); [a, b] = [b, a % b] } return out }
const lineOf = ([a, b, c]: readonly number[]): string => `${a} = ${Math.floor(a / b)} × ${b} + ${c}`
const down = (a: number, b: number): string[] => divisions(a, b).map((d, i, all) => `${i ? 'Then' : 'Divide'} ${lineOf(d)}${i === all.length - 1 ? ', and nothing is left' : ''}.`)
/** Two numbers with a given factor in common and so many divisions to do. */
const pairOf = (r: R, g: readonly [number, number], hi: number, steps: readonly [number, number]): [number, number, number] => until(() => { const k = r.int(...g), a = r.int(3, hi) * k, b = r.int(2, hi) * k, n = a > b ? divisions(a, b).length : 0; return a > b && gcd(a, b) === k && n >= steps[0] && n <= steps[1] ? [a, b, k] : null })
const S2410 = skill('ma.s24.10',
  'Finding what two big numbers share without factoring either one.',
  'Whatever divides two numbers also divides what’s left when you divide one by the other. So swap the bigger number for that remainder. The greatest common factor doesn’t change, and the numbers shrink fast. Stop when nothing is left. The last number you divided by is the answer.',
  [
    {
      kind: 'one step down', at: [6, 0, 0], told: true, same: (v) => ['step', v.a, v.b],
      make: (r) => { const [a, b, g] = pairOf(r, [2, 12], 16, [2, 5]); return { q: `The greatest common factor of ${a} and ${b} is also the greatest common factor of ${b} and a smaller number. It’s what’s left when ${a} is divided by ${b}. What is that smaller number?`, v: { a, b, g }, num: a % b } },
      steps: (v) => { const k = Math.floor(v.a / v.b); return [`${v.b} goes into ${v.a} ${times(k)}: ${k} × ${v.b} = ${k * v.b}.`, `What’s left: ${v.a} − ${k * v.b} = ${v.a % v.b}`] },
      slips: (v): Wrong[] => [...(v.a - v.b > v.b ? [[v.a - v.b, `${v.b} still fits in that. Keep taking it away.`] as Wrong] : []), [Math.floor(v.a / v.b), 'That’s how many times it goes in. The question is what’s left.'], [v.g, 'That’s the greatest common factor itself. This asks for the first remainder.']],
    },
    {
      kind: 'a short one', at: [6, 0, 0], same: (v) => ['gcf', v.a, v.b],
      make: (r) => { const [a, b, g] = pairOf(r, [2, 14], 12, [2, 2]); return { q: `Use remainders. What is the greatest common factor of ${a} and ${b}?`, v: { a, b, g }, num: g } },
      steps: (v) => [...down(v.a, v.b), `The last number divided by: ${v.g}`],
      slips: (v): Wrong[] => gcfSlips(v),
    },
    {
      kind: 'a longer one', at: [0, 8, 0], same: (v) => ['gcf', v.a, v.b],
      make: (r) => { const [a, b, g] = pairOf(r, [1, 23], 60, [3, 5]); return { q: `Use remainders. What is the greatest common factor of ${a} and ${b}?`, v: { a, b, g }, num: g } },
      steps: (v) => [...down(v.a, v.b), `The last number divided by: ${v.g}`],
      slips: (v): Wrong[] => gcfSlips(v),
    },
    {
      kind: 'the biggest square tile', at: [0, 4, 0], told: true, same: (v) => ['tile', v.a, v.b],
      make: (r) => { const [a, b, g] = until(() => { const x = pairOf(r, [4, 24], 26, [2, 5]); return x[1] < 48 ? null : x }); return { q: `A floor is ${a} inches by ${b} inches. It gets covered with square tiles, all the same size, with no cuts and no gaps. How many inches wide is the biggest tile that works?`, v: { a, b, g }, num: g } },
      steps: (v) => ['The tile’s side has to divide both lengths, so it’s their greatest common factor.', ...down(v.a, v.b), `The last number divided by: ${v.g}`],
      slips: (v): Wrong[] => gcfSlips(v),
    },
    {
      kind: 'the least common multiple', at: [0, 0, 5], same: (v) => ['lcm', v.a, v.b],
      make: (r) => { const [a, b, g] = pairOf(r, [6, 24], 19, [2, 5]); return { q: `The greatest common factor of ${a} and ${b} is ${g}. What is their least common multiple?`, v: { a, b, g }, num: lcm(a, b) } },
      steps: (v) => [`${v.a} times ${v.b} is a multiple of both, but it has the shared ${v.g} in it twice.`, `So take it out of one of them: ${v.a} ÷ ${v.g} = ${v.a / v.g}.`, `Multiply by the other: ${v.a / v.g} × ${v.b} = ${S(lcm(v.a, v.b))}`],
      slips: (v): Wrong[] => [[v.a * v.b, `That’s a common multiple, but not the least one. Divide by the ${v.g} they share.`], [(v.a / v.g) * (v.b / v.g), `Take the ${v.g} out of one of them only.`], [v.a * v.g, 'Multiply one number by what’s left of the other.']],
    },
    {
      kind: 'a fraction that hides it', at: [0, 0, 6], same: (v) => ['cut', v.a, v.b],
      make: (r) => until(() => { const [a, b, g] = pairOf(r, [13, 47], 30, [2, 5]); return b / g === 1 ? null : { q: `What is ${b}/${a} as a fraction in lowest terms?`, v: { a, b, g }, frac: frac(b, a) } }),
      steps: (v) => ['Nothing small divides both, so use remainders to find what does.', ...down(v.a, v.b), `Divide both by ${v.g}: ${v.b}/${v.a} = ${v.b / v.g}/${v.a / v.g}`],
      slips: (v): Wrong[] => [[frac(v.b / v.g, v.a), `Divide the bottom by ${v.g} too.`], [frac(v.b, v.a / v.g), `Divide the top by ${v.g} too.`]].map((x) => x as Wrong),
    },
    {
      kind: 'two sizes of step', at: [0, 0, 5], told: true, same: (v) => ['reach', v.a, v.b],
      make: (r) => { const [a, b, g] = pairOf(r, [2, 9], 24, [3, 5]); return { q: `On a number line you start at 0. Each jump is ${a} or ${b}, forward or back, as many as you like. What is the smallest number above 0 that you can land on?`, v: { a, b, g }, num: g } },
      steps: (v) => ['Every place you can land is a multiple of whatever divides both jumps.', 'And you can always reach the greatest such number, because each remainder is itself a place you can land.', ...down(v.a, v.b), `The last number divided by: ${v.g}`],
      slips: (v): Wrong[] => [[1, 'Both jumps are multiples of something bigger than 1, so every landing is too.'], [v.a - v.b, 'One jump forward and one back gets there, but you can get closer to 0.'], [v.a % v.b, 'You can get closer than that. Keep going with the remainders.']],
    },
  ])
function gcfSlips(v: Vals): Wrong[] {
  const ds = divisions(v.a, v.b), small = range(v.g - 1, 1).filter((k) => v.g % k === 0 && k > 1).at(-1)
  return [...ds.slice(0, -2).map(([, , c]): Wrong => [c, `${c} is one of the remainders. Keep going until nothing is left.`]), ...(small ? [[small, 'That divides both, but something bigger does too.'] as Wrong] : []), [0, 'The last remainder is always 0. The answer is what you divided by to get it.'], [lcm(v.a, v.b), 'That’s the least common multiple.'], ...(v.g > 1 ? [[1, 'They share something bigger than 1.'] as Wrong] : [])]
}

// ---------- 24.12 Recurrences ----------

const follow = (a: number, f: (x: number, n: number) => number, n: number): number[] => { const out = [a]; while (out.length < n) out.push(f(out.at(-1)!, out.length + 1)); return out }
/** Ways to climb n steps, taking any of these at a time. */
const climbs = (n: number, by: readonly number[]): number[] => { const w = [1]; for (let i = 1; i <= n; i++) w.push(total(by.map((k) => (i >= k ? w[i - k] : 0)))); return w }
const ORD = (n: number): string => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const CLIMB = [[1, 2], [1, 3], [1, 2, 3], [2, 3], [1, 4]] as const
const S2412 = skill('ma.s24.12',
  'Counting something big by building it from the size just before.',
  'A recurrence gets each number from the ones before it. To find one, ask how the last step could go. Say you reach a stair from one step down or from two. Then add the ways to get to each. Start from sizes you can count by hand, and work up.',
  [
    {
      kind: 'follow the rule', at: [6, 0, 0], same: (v) => ['follow', v.a, v.k, v.c, v.i],
      make: (r) => until(() => { const a = r.int(1, 8), k = r.int(2, 4), c = r.int(-6, 9), i = r.int(4, 5), xs = follow(a, (x) => k * x + c, i); return !c || xs[1] <= xs[0] || xs.at(-1)! > 999 ? null : { q: `${m(`a(1) = ${a}`)} and ${m(`a(n) = ${sum([[k, 'a(n − 1)'], [c, '']])}`)}. What is ${m(`a(${i})`)}?`, v: text({ a, k, c, i, xs: keep(xs) }), num: xs.at(-1)! } }),
      steps: (v) => { const xs = nums(v, 'xs'); return [`Each term is ${v.k} times the one before, ${v.c > 0 ? 'plus' : 'minus'} ${Math.abs(v.c)}.`, ...xs.slice(1).map((x, j) => `The ${ORD(j + 2)} term: ${v.k} × ${xs[j]} ${v.c > 0 ? '+' : '−'} ${Math.abs(v.c)} = ${x}${j === xs.length - 2 ? '' : '.'}`)] },
      slips: (v): Wrong[] => { const xs = nums(v, 'xs'); return [[xs.at(-2)!, `That’s term ${v.i - 1}. Take one more step.`], [xs.at(-1)! * v.k + v.c, `That’s term ${v.i + 1}, one step too many.`], [follow(v.a, (x) => v.k * (x + v.c), v.i).at(-1)!, `Multiply first, then ${v.c > 0 ? 'add' : 'take away'} ${Math.abs(v.c)}.`]] },
    },
    {
      kind: 'find the rule', at: [6, 0, 0], same: (v) => ['rule', v.a, v.k, v.c],
      make: (r) => until(() => { const a = r.int(1, 9), k = r.int(2, 4), c = r.int(1, 9), xs = follow(a, (x) => k * x + c, 4); return xs[3] > 700 ? null : { q: `In ${xs.join(', ')}, each number is ${k === 2 ? 'twice' : `${wd(k)} times`} the one before, plus the same amount. What is that amount?`, v: text({ a, k, c, xs: keep(xs) }), num: c } }),
      steps: (v) => { const xs = nums(v, 'xs'); return [`Start from the first number: ${v.k} × ${xs[0]} = ${v.k * xs[0]}.`, `The next number is ${xs[1]}, so what’s added is ${xs[1]} − ${v.k * xs[0]} = ${v.c}`] },
      slips: (v): Wrong[] => { const xs = nums(v, 'xs'); return [[xs[1] - xs[0], `That’s the whole jump from ${xs[0]} to ${xs[1]}. Multiply by ${v.k} first.`], [xs[2] - xs[1], 'That’s one of the jumps. They aren’t all the same.']] },
    },
    {
      kind: 'ways up the stairs', at: [0, 7, 0], told: true, same: (v) => ['climb', v.i, v.n],
      make: (r) => until(() => { const i = r.int(0, CLIMB.length - 1), by = CLIMB[i], n = r.int(5, 10), w = climbs(n, by); return w[n] > 300 || w[n] < 3 ? null : { q: `You go up ${n} stairs, taking ${words(by.map(wd)).replace(' and ', ' or ')} at a time. A different order is a different way. How many ways are there to get to the top?`, v: text({ i, n, w: keep(w) }), num: w[n] } }),
      steps: (v) => { const by = CLIMB[v.i], w = nums(v, 'w'), first = Math.max(...by); return [`The last move onto a stair comes from ${words(by.map((k) => `${wd(k)} below`)).replace(' and ', ' or ')}. So add the ways to get to those.`, `Count the first few by hand: ${range(first, 1).map((k) => `${w[k]} for ${pl(k, 'stair')}`).join(', ')}.`, `Then keep adding: ${range(v.n - first, first + 1).map((k) => w[k]).join(', ')}.`, `For ${v.n} stairs: ${by.filter((k) => v.n >= k).map((k) => w[v.n - k]).join(' + ')} = ${w[v.n]}`] },
      slips: (v): Wrong[] => { const w = nums(v, 'w'); return [[w[v.n - 1], `That’s for ${v.n - 1} stairs.`], [climbs(v.n + 1, CLIMB[v.i])[v.n + 1], `That’s for ${v.n + 1} stairs.`], [v.n, 'There are many mixes of moves, and each order counts.']] },
    },
    {
      kind: 'the two before', at: [0, 5, 0], same: (v) => ['two', v.a, v.b, v.p, v.q, v.n],
      make: (r) => until(() => { const a = r.int(1, 5), b = r.int(1, 6), p = r.int(1, 2), q = r.pick([1, 1, 2, 3, -1]), n = r.int(5, 6), xs = [a, b]; while (xs.length < n) xs.push(p * xs.at(-1)! + q * xs.at(-2)!); return (p === 1 && q === -1) || xs.at(-1)! > 500 || xs.at(-1)! < 1 ? null : { q: `${m(`a(1) = ${a}`)}, ${m(`a(2) = ${b}`)} and ${m(`a(n) = ${sum([[p, 'a(n − 1)'], [q, 'a(n − 2)']])}`)}. What is ${m(`a(${n})`)}?`, v: text({ a, b, p, q, n, xs: keep(xs) }), num: xs.at(-1)! } }),
      steps: (v) => { const xs = nums(v, 'xs'), t = (k: number, x: number) => (Math.abs(k) === 1 ? String(x) : `${Math.abs(k)} × ${x}`); return ['Each term comes from the two before it.', ...xs.slice(2).map((x, j) => `The ${ORD(j + 3)} term: ${t(v.p, xs[j + 1])} ${v.q > 0 ? '+' : '−'} ${t(v.q, xs[j])} = ${x}${j === xs.length - 3 ? '' : '.'}`)] },
      slips: (v): Wrong[] => { const xs = nums(v, 'xs'), sw = [v.a, v.b]; while (sw.length < v.n) sw.push(v.q * sw.at(-1)! + v.p * sw.at(-2)!); return [[xs.at(-2)!, `That’s term ${v.n - 1}. Take one more step.`], [v.p * xs.at(-1)! + v.q * xs.at(-2)!, 'That’s one step too many.'], [sw.at(-1)!, 'The two are mixed up. The first part goes with the term just before.']] },
    },
    {
      kind: 'each new one', at: [0, 0, 5], told: true, same: (v) => ['grow', v.i, v.n],
      make(r) {
        const i = r.int(0, GROW.length - 1), n = r.int(5, 12), g = GROW[i]
        return { q: `${g.tell} ${g.ask(n)}`, v: { i, n }, num: g.of(n) }
      },
      steps: (v) => { const g = GROW[v.i]; return [g.why, `So the counts go ${range(5, g.from).map((k) => g.of(k)).join(', ')}, and on.`, `Keep going to ${v.n}: ${g.sum(v.n)} = ${g.of(v.n)}`] },
      slips: (v): Wrong[] => { const g = GROW[v.i]; return [[g.of(v.n - 1), `That’s for ${v.n - 1}. Add one more step.`], [g.of(v.n + 1), 'That’s one step too many.'], [2 * v.n, 'What’s added grows each time, so the count isn’t a fixed number for each one.']] },
    },
    {
      kind: 'where it settles', at: [0, 0, 4], told: true, same: (v) => ['settle', v.p, v.q, v.c],
      make: (r) => until(() => { const q = r.int(2, 5), p = r.int(1, q - 1), k = r.int(3, 20), L = k * q, c = k * (q - p), i = r.int(0, 2); return gcd(p, q) > 1 || 100 % q ? null : { q: `${[`A tank loses part of its water each day, so only ${(100 * p) / q}% is left. Then ${c} liters are poured in. At one amount, it’s the same after every pouring. What amount is that, in liters?`, `Each spring ${(100 * p) / q}% of a pond’s fish are still there, and ${c} new ones are added. At one size, the count is the same after every spring. What size is that?`, `Each month a club keeps ${(100 * p) / q}% of its members, and ${c} new ones join. At one size, the count is the same after every month. What size is that?`][i]}`, v: { p, q, k, c, L, i }, num: L } }),
      steps: (v) => { const gone = 100 - (100 * v.p) / v.q; return ['It stays the same when what’s added makes up for what’s lost.', `Each time, ${gone}% goes and ${v.c} comes in, so ${v.c} is ${gone}% of it.`, `Divide by that part: ${v.c} ÷ ${gone / 100} = ${v.L}`] },
      slips: (v): Wrong[] => { const kept = v.p / v.q; return [[frac(v.c * v.q, v.p), `That makes ${v.c} the part that stays. It makes up for the part that goes.`], [v.c, 'That’s only what’s added.'], ...(kept === 0.5 ? [] : [[frac(v.c * (v.q - v.p), v.q), 'Divide by the part that goes. Don’t multiply.'] as Wrong])] },
    },
    {
      kind: 'jump to any term', at: [0, 0, 4], told: true, same: (v) => ['jump', v.k, v.up],
      make: (r) => { const k = r.int(2, 9), up = r.bool() ? 1 : -1, d = up === 1 ? k + 1 : k - 1, xs = follow(d, (x) => k * x - up * (k - 1), 4); return { q: `A sequence goes ${xs.join(', ')} and so on. Each term is ${k === 2 ? 'twice' : `${wd(k)} times`} the one before, ${up === 1 ? 'minus' : 'plus'} ${k - 1}. What expression in n gives term n?`, v: text({ k, up, xs: keep(xs) }), text: `${k}^n ${up === 1 ? '+' : '−'} 1`, form: 'any', letters: 'n' } },
      steps: (v) => { const xs = nums(v, 'xs'); return [`Compare it with the powers of ${v.k}: ${range(4, 1).map((i) => v.k ** i).join(', ')}.`, `Every term, like ${xs[0]} and ${xs[1]}, is 1 ${v.up === 1 ? 'more' : 'less'} than the power.`, `So term n is: ${m(`${v.k}^n ${v.up === 1 ? '+' : '−'} 1`)}`] },
      slips: (v): Wrong[] => [[`${v.k}^n ${v.up === 1 ? '−' : '+'} 1`, `Try n = 1. It should give ${nums(v, 'xs')[0]}.`], [`${v.k}^n`, 'That’s close. Compare it with the first term.'], [`${v.k}^(n − 1) ${v.up === 1 ? '+' : '−'} 1`, 'That’s one power behind. Try n = 1.'], [`${v.k}n ${v.up === 1 ? '+' : '−'} 1`, `It grows by multiplying by ${v.k}, so ${v.k} goes to a power.`]],
    },
  ])
/** Things that grow by more each time: how it's told, and the count for n. */
const GROW: readonly { tell: string; ask: (n: number) => string; why: string; from: number; of: (n: number) => number; sum: (n: number) => string }[] = [
  { tell: 'Straight lines are drawn on a page. Each new line crosses all the ones before it, and no three meet at one point.', ask: (n) => `How many points where two lines cross are there with ${n} lines?`, why: 'A new line crosses every one that’s there already. So the 2nd line adds 1 point, the 3rd adds 2, and so on.', from: 1, of: (n) => (n * (n - 1)) / 2, sum: (n) => range(n - 1, 1).join(' + ') },
  { tell: 'A sheet of paper that goes on forever is cut by straight lines. Each new line crosses all the ones before it, and no three meet at one point.', ask: (n) => `How many pieces do ${n} lines make?`, why: 'The 1st line makes 2 pieces from 1. Each new line passes through one more piece than there are lines already, and cuts each in two.', from: 0, of: (n) => 1 + (n * (n + 1)) / 2, sum: (n) => `1 + ${range(n, 1).join(' + ')}` },
  { tell: 'Friends come to a meeting one at a time. Each one who arrives waves once to everyone already there.', ask: (n) => `How many waves have there been when ${n} have arrived?`, why: 'The 1st has nobody to wave to. The 2nd waves once, the 3rd twice, and so on.', from: 1, of: (n) => (n * (n - 1)) / 2, sum: (n) => range(n - 1, 1).join(' + ') },
  { tell: 'A pattern of dots grows. The 1st picture is one dot, and each picture after it adds the next odd number of dots: 3, then 5, then 7.', ask: (n) => `How many dots are in picture ${n}?`, why: 'Each picture has all of the one before, and the next odd number more.', from: 1, of: (n) => n * n, sum: (n) => range(n).map((i) => 2 * i + 1).join(' + ') },
]

export const NUMBER_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s24.07': S2407, 'ma.s24.09': S2409, 'ma.s24.10': S2410, 'ma.s24.12': S2412 }
