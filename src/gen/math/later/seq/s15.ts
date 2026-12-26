// Strand 15: sequences and series. A term is written a(n), as in strand 8. A
// question says whether a sequence is arithmetic or geometric whenever its
// first terms alone wouldn't settle it.

import {
  fadd, fdiv, fmul, frac, fsub, goes, grid, grows, keep, line, list, lowest, m, N, neg, nth, plus, power, range, S, sigma, signed, skill, steps, sum, times, total, undo, until, whole, word,
  type Frac, type FullMaker, type Wrong,
} from './kit.ts'

const n = (f: Frac): number => Number(f.p)

// ---------- 15.01 Arithmetic sequences ----------

const S1501 = skill('ma.s15.01',
  'Jumping to any term of a sequence that goes up or down by the same amount.',
  'Every step adds the same number, the common difference `d`. Getting from term 1 to term `n` takes `n − 1` steps, not `n`. So `a(n) = a(1) + (n − 1)d`. Two terms anywhere give you `d`: split the change between them evenly over the steps.',
  [
    {
      kind: 'fill the gap', at: [6, 0, 0], apart: true,
      make: (r) => until(() => { const a = r.int(-10, 20), d = signed(r, 2, 9, 0.35), k = r.int(2, 4), i = r.int(1, k), last = a + d * (k + 1); return { q: `${N(a)}, ${range(k).map(() => '?').join(', ')}, ${N(last)} is arithmetic. What is the ${k === 1 ? '' : `${nth(i)} `}missing number?`, v: { a, d, k, i }, num: a + d * i } }),
      steps: ({ a, d, k, i }) => [`From ${N(a)} to ${N(a + d * (k + 1))} takes ${k + 1} equal steps, one more than the numbers missing.`, `The whole change is ${N(a + d * (k + 1))} − ${neg(a)} = ${N(d * (k + 1))}.`, `So each step is ${N(d * (k + 1))} ÷ ${k + 1} = ${N(d)}.`, `${i > 1 ? `Take ${i} steps from ${N(a)}` : `One step from ${N(a)}`}: ${N(a)} + ${i > 1 ? `${i} × ` : ''}${neg(d)} = ${N(a + d * i)}`],
      slips: ({ a, d, k, i }): Wrong[] => [[frac(a * k + d * (k + 1) * i, k), `Count the steps, not the missing numbers. There are ${k + 1}.`], [d, 'That’s the size of a step. The question asks for a term.'], [a + d * (i + 1), 'That’s one step too far.'], [a + d * (i - 1), 'That’s one step short.']],
    },
    {
      kind: 'read the graph', at: [5, 0, 0], apart: true,
      make: (r) => until(() => { const d = signed(r, 1, 3), a = r.int(0, 10), k = 4, xs = steps(a, d, k), c = r.int(5, 9), up = r.bool(); return xs.some((y) => y < 1 || y > 10) ? null : { q: up ? 'The points show the first terms of an arithmetic sequence. What is its common difference?' : `The points show the first terms of an arithmetic sequence. What is ${m(`a(${c})`)}?`, v: { a, d, c, up: Number(up) }, fig: grid({ x: [0, 9], y: [0, 11], frame: true, axes: ['n', 'a(n)'], points: xs.map((y, j) => ({ x: j + 1, y })) }), num: up ? d : a + d * (c - 1) } }),
      steps: ({ a, d, c, up }) => [`Read up from 1 and from 2: the first term is ${a} and the second is ${a + d}.`, `Each step across changes the height by ${N(d)}, so the common difference is ${N(d)}${up ? '' : '.'}`, ...(up ? [] : [`Term ${c} is ${c - 1} steps past the first: ${a} + ${c - 1} × ${neg(d)} = ${N(a + d * (c - 1))}`])],
      slips: ({ a, d, c, up }): Wrong[] => (up ? [[-d, 'Read from left to right, and watch whether the points go up or down.'], [a, 'That’s the first term. The common difference is how much each step changes it.']] : [[a + d * c, `Term 1 takes no steps, so term ${c} takes ${c - 1}.`], [d, 'That’s the common difference.'], [d * (c - 1), 'That leaves out where the sequence starts.']]),
    },
    {
      kind: 'from two terms', at: [0, 6, 0], apart: true,
      make: (r) => until(() => { const i = r.int(2, 6), j = i + r.int(3, 7), d = signed(r, 2, 9, 0.35), a = r.int(-20, 30), k = r.pick([1, 1, 20, 30, 50]), at = (x: number) => a + d * (x - 1); return at(i) === 0 || at(j) === 0 ? null : { q: `In an arithmetic sequence, ${m(`a(${i}) = ${N(at(i))}`)} and ${m(`a(${j}) = ${N(at(j))}`)}. What is ${m(`a(${k})`)}?`, v: { i, j, d, a, k }, num: at(k) } }),
      steps({ i, j, d, a, k }) { const at = (x: number) => a + d * (x - 1); return [`From term ${i} to term ${j} is ${j - i} steps.`, `The change is ${N(at(j))} − ${neg(at(i))} = ${N(at(j) - at(i))}.`, `So each step is ${N(at(j) - at(i))} ÷ ${j - i} = ${N(d)}.`, k === 1 ? `Go back ${i - 1} step${i > 2 ? 's' : ''} from term ${i}: ${N(at(i))} − ${i > 2 ? `${i - 1} × ` : ''}${neg(d)} = ${N(a)}` : `Term ${k} is ${k - j} steps past term ${j}: ${N(at(j))} + ${k - j} × ${neg(d)} = ${N(at(k))}`] },
      slips({ i, j, d, a, k }): Wrong[] { const at = (x: number) => a + d * (x - 1); return [k === 1 ? [at(i) - d * i, `From term ${i} back to term 1 is ${i - 1} ${i === 2 ? 'step' : 'steps'}, not ${i}.`] : [at(j) + d * k, `Start from term ${j}, and it’s only ${k - j} ${k - j === 1 ? 'step' : 'steps'} on.`], k === 1 ? [at(i) + d * (i - 1), 'Going back undoes the steps, so turn the sign of each one around.'] : [a + d * k, `Term 1 takes no steps, so term ${k} takes ${k - 1}.`], [d, 'That’s the common difference.']] },
    },
    {
      kind: 'which term', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const a = r.int(-15, 25), d = signed(r, 2, 9, 0.3), k = r.int(12, 60); return { q: `${goes(steps(a, d, 3))} is arithmetic. For what ${m('n')} is ${m(`a(n) = ${N(a + d * (k - 1))}`)}?`, v: { a, d, k }, num: k } }),
      steps: ({ a, d, k }) => [`Each step is ${N(a + d)} − ${neg(a)} = ${N(d)}.`, `From the first term to ${N(a + d * (k - 1))} is a change of ${N(a + d * (k - 1))} − ${neg(a)} = ${N(d * (k - 1))}.`, `That’s ${N(d * (k - 1))} ÷ ${neg(d)} = ${k - 1} steps.`, `Term 1 takes no steps, so add 1: ${k - 1} + 1 = ${k}`],
      slips: ({ a, d, k }): Wrong[] => [[k - 1, 'That’s how many steps it takes. Term 1 takes none, so add 1.'], [k - 2, 'Add 1 to the steps. Don’t take it away.'], [frac(a + d * (k - 1), d), 'Take the first term away before dividing.']],
    },
    {
      kind: 'is it a term', at: [0, 0, 5],
      make: (r) => until(() => { const a = r.int(-10, 20), d = r.int(3, 9), k = r.int(15, 60), yes = r.bool(), x = a + d * (k - 1) + (yes ? 0 : r.int(1, d - 1)); return { q: `Is ${x} a term of the arithmetic sequence ${goes(steps(a, d, 3))}?`, v: { a, d, x }, yes } }),
      steps: ({ a, d, x }) => [`Each step is ${d}. From ${N(a)} to ${x} is ${x} − ${neg(a)} = ${x - a}.`, `It’s a term only if whole steps of ${d} get there.`, (x - a) % d === 0 ? `${x - a} ÷ ${d} = ${(x - a) / d} exactly, so yes` : `${d} doesn’t go into ${x - a} evenly: it leaves ${(x - a) % d}, so no`],
    },
    {
      kind: 'count the multiples', at: [0, 0, 4],
      make: (r) => until(() => { const d = r.int(3, 12), lo = r.int(20, 120), hi = lo + r.int(60, 250), first = Math.ceil(lo / d) * d, last = Math.floor(hi / d) * d; return lo % d === 0 || hi % d === 0 ? null : { q: `How many multiples of ${d} are between ${lo} and ${hi}?`, v: { d, lo, hi, first, last }, num: (last - first) / d + 1 } }),
      steps: ({ d, lo, hi, first, last }) => [`The multiples of ${d} are an arithmetic sequence, so count its steps.`, `The first one past ${lo} is ${first}. The last one before ${hi} is ${last}.`, `That’s (${last} − ${first}) ÷ ${d} = ${(last - first) / d} steps.`, `Count the first one too: ${(last - first) / d} + 1 = ${(last - first) / d + 1}`],
      slips: ({ d, first, last }): Wrong[] => [[(last - first) / d, 'That’s the steps between them. The first one counts too.'], [last / d, 'That counts from the start. Leave out the ones that come too early.'], [(last - first) / d + 2, 'One of those is outside the two numbers.']],
    },
    {
      kind: 'when they meet', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const c = r.int(2, 5), d = signed(r, 1, 4, 0.7), k = r.int(6, 25), a = r.int(-10, 20), b = a + (c - d) * (k - 1); return c - d < 2 || b > 200 ? null : { q: `The sequences ${goes(steps(a, c, 3))} and ${goes(steps(b, d, 3))} are both arithmetic. For what ${m('n')} is ${m('a(n)')} the same in both?`, v: { a, b, c, d, k }, num: k } }),
      steps: ({ a, b, c, d, k }) => [`The first terms are ${b} − ${neg(a)} = ${b - a} apart.`, `Each step, the first sequence changes by ${c} and the second by ${N(d)}, so the gap closes by ${c} − ${neg(d)} = ${c - d}.`, `The gap is gone after ${b - a} ÷ ${c - d} = ${k - 1} steps.`, `Term 1 takes no steps, so that’s term ${k - 1} + 1 = ${k}`],
      slips: ({ a, b, c, d, k }): Wrong[] => [[k - 1, 'That’s how many steps it takes. Term 1 takes none, so add 1.'], [a + c * (k - 1), 'That’s the term they share. The question asks which one it is.'], ...(d < 0 && c + d ? [[frac(b - a, c + d), 'One goes up while the other goes down, so the gap closes by both amounts together.'] as Wrong] : [])],
    },
  ])

// ---------- 15.02 Geometric sequences ----------

/** "4(3)^(n − 1)" */
const rule = (a: number, r: number): string => `${a === 1 ? '' : a === -1 ? '−' : N(a)}(${N(r)})^(n − 1)`
const S1502 = skill('ma.s15.02',
  'Jumping to any term of a sequence that is multiplied by the same number each time.',
  'Every step multiplies by the same number, the common ratio `r`. To find it, divide any term by the one before. Term `n` is `n − 1` steps past the first, so `a(n) = a(1)r^(n − 1)`. Two steps multiply by `r^2`, three by `r^3`.',
  [
    {
      kind: 'next term', at: [6, 0, 0],
      make: (r) => until(() => { const [p, q] = r.pick([[2, 1], [3, 1], [4, 1], [5, 1], [-2, 1], [-3, 1], [1, 2], [1, 3], [2, 3], [3, 2], [-1, 2], [3, 4]]), a = r.int(1, 9) * q ** 3, xs = grows(a, p, q, 4); return a > 200 ? null : { q: `${goes(xs.slice(0, 3))} is geometric. What is the next term?`, v: keep({ p, q }, { xs: xs.map(n) }), num: xs[3] } }),
      steps(v) { const xs = list(v, 'xs'), ratio = frac(v.p, v.q), r = N(ratio); return ['Divide a term by the one before it to find what every step multiplies by.', whole(ratio) ? `${N(xs[1])} ÷ ${neg(xs[0])} = ${r}, and ${N(xs[2])} ÷ ${neg(xs[1])} = ${r} too.` : `${N(xs[1])}/${xs[0]} = ${r}, and the next pair gives ${r} too.`, `One more step: ${N(xs[2])} × ${neg(ratio)} = ${N(xs[3])}`] },
      slips(v): Wrong[] { const xs = list(v, 'xs'); return [[xs[2] + xs[2] - xs[1], 'That adds the last change again. Here each step multiplies.'], [frac(xs[2] * v.q, v.p), 'That goes back a step.'], [-xs[3], 'Check the sign. The ratio decides it.']] },
    },
    {
      kind: 'the ratio', at: [5, 0, 0],
      make: (r) => until(() => { const q = r.int(2, 5), p = signed(r, 1, 6, 0.25), a = r.int(1, 6) * q * q, xs = grows(a, p, q, 3); return !lowest(Math.abs(p), q) || a > 150 ? null : { q: `${goes(xs)} is geometric. What is its common ratio, as a fraction in lowest terms?`, v: keep({ p, q }, { xs: xs.map(n) }), frac: frac(p, q) } }),
      steps(v) { const xs = list(v, 'xs'), r = N(frac(v.p, v.q)); return ['The ratio is what each term is multiplied by to get the next, so divide a term by the one before.', `Here that’s ${N(xs[1])} ÷ ${xs[0]}. The next pair, ${N(xs[2])} ÷ ${neg(xs[1])}, has to come to the same.`, `So the ratio is ${N(xs[1])}/${xs[0]}${`${N(xs[1])}/${xs[0]}` === r ? '' : ` = ${r}`}`] },
      slips(v): Wrong[] { const xs = list(v, 'xs'); return [[frac(v.q, v.p), 'That’s upside down. Divide a term by the one before it, not the one after.'], [xs[1] - xs[0], 'That’s how much was added. A ratio is what it’s multiplied by.'], [frac(-v.p, v.q), 'Check the sign.']] },
    },
    {
      kind: 'write the rule', at: [0, 6, 0], apart: true,
      make: (r) => until(() => { const a = signed(r, 1, 9, 0.2), k = r.pick([2, 3, 4, 5, 10, -2, -3]), xs = grows(a, k, 1, 4).map(n); return Math.abs(a) === 1 || Math.abs(xs[3]) > 9999 ? null : { q: `${goes(xs)} is geometric. What expression in ${m('n')} gives ${m('a(n)')}?`, v: keep({ a, k }, { xs }), text: rule(a, k), form: 'any', letters: 'n' } }),
      steps({ a, k }) { return [`Each step multiplies by ${N(a * k)} ÷ ${neg(a)} = ${N(k)}.`, `Term ${m('n')} is ${m('n − 1')} steps past the first, so there are ${m('n − 1')} of those.`, `Start from ${N(a)}: ${m(rule(a, k))}`] },
      slips: ({ a, k }): Wrong[] => [[`${N(a)}(${N(k)})^n`, `Term 1 takes no steps, so the power is ${m('n − 1')}. Try ${m('n = 1')}: it should give ${N(a)}.`], [`${N(k)}(${N(a)})^(n − 1)`, 'The first term and the ratio have changed places.'], [`(${N(a * k)})^(n − 1)`, 'Only the ratio is raised to the power, not the first term.'], [`${N(a)} + ${N(a * k - a)}(n − 1)`.replace('+ −', '− '), 'That adds the same amount each time. Here each step multiplies.']],
    },
    {
      kind: 'a term far along', at: [0, 5, 0],
      make: (r) => until(() => { const a = r.int(1, 9), k = r.pick([2, 2, 3, 4, 5, 10, -2, -3, -1]), c = r.int(6, 11), x = a * k ** (c - 1); return Math.abs(x) > 99_999 || (k === -1 && a === 1) ? null : { q: `A geometric sequence starts at ${a} and has a common ratio of ${N(k)}. What is its ${nth(c)} term?`, v: { a, k, c, x }, num: x } }),
      steps: ({ a, k, c, x }) => [`The ${nth(c)} term is ${c - 1} steps past the first, so multiply by ${N(k)} that many times.`, `${m(`${power(k, c - 1)} = ${N(k ** (c - 1))}`)}${k < 0 ? `, ${(c - 1) % 2 ? 'negative, since an odd number of minus signs is left' : 'positive, since the minus signs pair up'}` : ''}.`, `Start from ${a}: ${a} × ${neg(k ** (c - 1))} = ${N(x)}`],
      slips: ({ a, k, c, x }): Wrong[] => [[a * k ** c, `The first term takes no steps, so the ${nth(c)} takes ${c - 1}.`], [a * k ** (c - 2), 'That’s one step short.'], [a + k * (c - 1), 'That adds the ratio each time. Multiply by it.'], [a * k * (c - 1), 'Multiplying again and again is a power, not one big product.'], ...(k < 0 ? [[-x, 'Count the minus signs: an even number of them makes a positive.'] as Wrong] : [])],
    },
    {
      kind: 'from two terms', at: [0, 0, 5],
      make: (r) => until(() => { const a = r.int(1, 9), k = r.pick([2, 3, 4, 5, -2, -3]), i = r.int(2, 4), g = r.pick([1, 3, 3, 3]), j = i + g, at = (x: number) => a * k ** (x - 1); return Math.abs(at(j)) > 9999 ? null : { q: `In a geometric sequence, ${m(`a(${i}) = ${N(at(i))}`)} and ${m(`a(${j}) = ${N(at(j))}`)}. What is ${m('a(1)')}?`, v: { a, k, i, j }, num: a } }),
      steps({ a, k, i, j }) { const at = (x: number) => a * k ** (x - 1), g = j - i; return [`From term ${i} to term ${j} is ${g} step${g > 1 ? 's' : ''}, which ${g > 1 ? 'multiply' : 'multiplies'} by ${N(at(j))} ÷ ${neg(at(i))} = ${N(k ** g)}.`, ...(g > 1 ? [`So the ratio is ${N(k)}, since ${range(g).map(() => neg(k)).join(' × ')} = ${N(k ** g)}.`] : []), `Go back ${i - 1} step${i > 2 ? 's' : ''} from term ${i} by dividing${i > 2 ? ` by ${N(k)} each time` : ''}: ${N(at(i))} ÷ ${neg(k ** (i - 1))} = ${a}`] },
      slips({ a, k, i, j }): Wrong[] { const at = (x: number) => a * k ** (x - 1), g = j - i; return [[frac(a, k), `From term ${i} back to term 1 is only ${i - 1} step${i > 2 ? 's' : ''}.`], [frac(at(i) * g - (at(j) - at(i)) * (i - 1), g), 'That’s for steps that add. These multiply.'], [a * k, 'That’s one step short of the start.'], ...(g > 1 ? [[frac(at(i), k ** g), `That goes back ${g} steps from term ${i}. Find what one step does first.`] as Wrong] : [])] },
    },
    {
      kind: 'every value it could have', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const a = signed(r, 1, 12, 0.2), k = r.int(2, 9); return Math.abs(a * k * k) > 900 ? null : { q: `In a geometric sequence, ${m(`a(1) = ${N(a)}`)} and ${m(`a(3) = ${N(a * k * k)}`)}. What could ${m('a(2)')} be? List every one.`, v: { a, k }, text: `${N(-Math.abs(a * k))}, ${Math.abs(a * k)}`, form: 'set', letters: 'x' } }),
      steps: ({ a, k }) => [`Two steps multiply by ${N(a * k * k)} ÷ ${neg(a)} = ${k * k}, and that’s the ratio squared.`, `Two numbers have that square: ${k} and ${N(-k)}. Either could be the ratio.`, `One step from ${N(a)}: ${N(a)} × ${k} = ${N(a * k)}, or ${N(a)} × (${N(-k)}) = ${N(-a * k)}.`, `So it could be either one: ${m(`${N(-Math.abs(a * k))}, ${Math.abs(a * k)}`)}`],
      slips: ({ a, k }): Wrong[] => [[a * k, `A ratio of ${N(-k)} works too: its square is the same.`], [-a * k, `A ratio of ${k} works too: its square is the same.`], [N(frac(a + a * k * k, 2)), 'Halfway between is for a sequence that adds. This one multiplies.'], [`${N(-k)}, ${k}`, 'Those are the ratios. Multiply the first term by each.']],
    },
    {
      kind: 'when it passes', at: [0, 0, 4],
      make: (r) => until(() => { const a = r.int(1, 9), k = r.int(2, 5), top = r.pick([500, 1000, 2000, 5000, 10_000]); let c = 1; while (a * k ** (c - 1) <= top) c++; return c < 5 || a * k ** (c - 2) === top ? null : { q: `A geometric sequence starts ${goes(grows(a, k, 1, 3))} What is the first ${m('n')} with ${m('a(n)')} over ${S(top)}?`, v: { a, k, top, c }, num: c } }),
      steps: ({ a, k, top, c }) => [`Each step multiplies by ${k}, so keep going from the third term.`, `Term ${c - 1} is ${S(a * k ** (c - 2))}, which isn’t over ${S(top)} yet.`, `One more step: ${S(a * k ** (c - 2))} × ${k} = ${S(a * k ** (c - 1))}, and that is over.`, `So the first one is term ${c}`],
      slips: ({ a, k, c }): Wrong[] => [[c - 1, 'That term is still too small, or it’s the steps you counted. The first term is number 1.'], [c + 1, 'An earlier term is already over.'], [a * k ** (c - 1), 'That’s the term itself. The question asks which one it is.']],
    },
  ])

// ---------- 15.03 Sigma notation ----------

const put = (t: string, k: number): string => t.replace(/k/g, `(${k})`)
/** What goes after the sign: k's part, in whole numbers, and its value at k. */
type Body = { t: string; at: (k: number) => number }
const straight = (a: number, b: number): Body => ({ t: b ? `(${sum([[a, 'k'], [b, '']])})` : sum([[a, 'k']]), at: (k) => a * k + b })
const square = (a: number, b: number): Body => ({ t: b ? `(${sum([[a, 'k^2'], [b, '']])})` : sum([[a, 'k^2']]), at: (k) => a * k * k + b })
const raised = (b: number): Body => ({ t: `${b}^k`, at: (k) => b ** k })
const S1503 = skill('ma.s15.03',
  'Reading and writing a long sum in a short way.',
  'The sign Σ means add. The letter under it starts at the bottom number. It goes up by 1 until it reaches the top one. Put each value into what comes after the sign, and add the results. `sum from k = 2 to 4 of k^2` is `2^2 + 3^2 + 4^2`.',
  [
    {
      kind: 'write it out', at: [6, 0, 0],
      make: (r) => until(() => { const f = r.int(0, 2), lo = r.pick([1, 1, 2, 3]), k = r.int(3, 4), b = f === 0 ? straight(r.int(2, 5), signed(r, 1, 6)) : f === 1 ? square(r.int(1, 2), r.int(-3, 4)) : raised(r.int(2, 3)), xs = range(k, lo).map(b.at); return xs.some((x) => x <= 0) || total(xs) > 200 ? null : { q: `What is ${m(sigma('k', lo, lo + k - 1, b.t))}?`, v: keep({ lo, k }, { xs, t: b.t }), num: total(xs) } }),
      steps(v) { const xs = list(v, 'xs'), ks = range(v.k, v.lo), t = word(v, 't'); return [`${m('k')} takes every value from ${v.lo} to ${v.lo + v.k - 1}: ${ks.join(', ')}.`, `With ${m(`k = ${ks[0]}`)}, ${m(t)} comes to ${m(`${put(t, ks[0])} = ${xs[0]}`)}.`, `Do the same for the rest, and add: ${plus(xs)} = ${total(xs)}`] },
      slips(v): Wrong[] { const xs = list(v, 'xs'), ks = range(v.k, v.lo); return [[xs.at(-1)!, 'That’s only the last one. Every value from the bottom number up counts.'], [total(xs) - xs.at(-1)!, 'The top number counts too, so there’s one more to add.'], [xs[0] + xs.at(-1)!, 'The values in between count too.'], [total(ks), 'That adds the values of k. Put each one into the rest first.']] },
    },
    {
      kind: 'how many numbers', at: [5, 0, 0],
      make(r) { const lo = r.int(2, 12), k = r.int(6, 40), b = r.bool() ? straight(r.int(2, 9), 0) : straight(r.int(2, 5), r.int(1, 9)); return { q: `How many numbers does ${m(sigma('k', lo, lo + k - 1, b.t))} add together?`, v: { lo, k }, num: k } },
      steps: ({ lo, k }) => [`There’s one number for each value of ${m('k')}, from ${lo} to ${lo + k - 1}.`, `Counting from 1 there would be ${lo + k - 1}, but the first ${lo - 1} ${lo === 2 ? 'is' : 'are'} left out.`, `${lo + k - 1} − ${lo - 1} = ${k}`],
      slips: ({ lo, k }): Wrong[] => [[k - 1, `Both ends count, so it’s one more than ${lo + k - 1} − ${lo}.`], [lo + k - 1, `It starts at ${lo}, not at 1.`], [k + 1, 'That’s one too many.']],
    },
    {
      kind: 'what goes after the sign', at: [0, 6, 0],
      make: (r) => until(() => { const d = signed(r, 2, 9, 0.2), a = r.int(1, 30), k = r.int(6, 15), xs = steps(a, d, 3), last = a + d * (k - 1); return a === d || [...xs, last].some((x) => x <= 0) ? null : { q: `${xs.join(' + ')} + … + ${last} is ${m(sigma('k', 1, k, '?'))}. What expression in ${m('k')} is missing?`, v: { a, d, k }, text: sum([[d, 'k'], [a - d, '']]), form: 'any', letters: 'k' } }),
      steps: ({ a, d, k }) => [`The numbers go ${d > 0 ? 'up' : 'down'} by ${Math.abs(d)} each time, so the expression has ${m(sum([[d, 'k']]))} in it.`, `At ${m('k = 1')} that gives ${N(d)}, but the first number is ${a}. So ${a > d ? `add ${a - d}` : `take away ${d - a}`}.`, `Check the last one: ${N(d)} × ${k} ${a > d ? '+' : '−'} ${Math.abs(a - d)} = ${a + d * (k - 1)}.`, `So it’s ${line(d, a - d, 'k')}`],
      slips: ({ a, d }): Wrong[] => [[sum([[d, 'k'], [a, '']]), `Try ${m('k = 1')}: it should give ${a}, and this is one step too far.`], [sum([[1, 'k'], [d, '']]), `Each step adds ${N(d)}, so it’s ${N(d)} times ${m('k')}.`], [sum([[a, 'k'], [d, '']]), 'The first number and the step have changed places.']],
    },
    {
      kind: 'where it stops', at: [0, 5, 0],
      make: (r) => until(() => { const a = r.int(2, 9), b = signed(r, 1, 9), lo = r.pick([1, 1, 2, 3]), k = lo + r.int(9, 40), f = (x: number) => a * x + b; return f(lo) <= 0 ? null : { q: `${range(3, lo).map(f).join(' + ')} + … + ${f(k)} is ${m(sigma('k', lo, 'n', `(${sum([[a, 'k'], [b, '']])})`))}. What is ${m('n')}?`, v: { a, b, lo, k }, num: k } }),
      steps: ({ a, b, lo, k }) => [`${m('n')} is the value of ${m('k')} that gives the last number, ${a * k + b}.`, `So ${a} times it, ${b > 0 ? `plus ${b}` : `minus ${-b}`}, is ${a * k + b}.`, `${undo(b)} ${a * k + b}: that leaves ${a * k}.`, `${a * k} ÷ ${a} = ${k}${lo > 1 ? `. It isn’t how many numbers there are, since ${m('k')} starts at ${lo}. So it’s ${k}` : ''}`],
      slips: ({ a, b, lo, k }): Wrong[] => [[k - lo + 1, `That’s how many numbers there are. ${m('k')} starts at ${lo}, so it ends higher.`], [frac(a * k + b, a), `Deal with the ${Math.abs(b)} first, then divide.`], [a * k + b, 'That’s the last number. The top of the sign is the value of k that gives it.'], [k - 1, 'That stops one early.'], [k + 1, 'That goes one too far.']],
    },
    {
      kind: 'signs that switch', at: [0, 4, 0],
      make: (r) => until(() => { const k = r.int(4, 6), e = r.int(0, 1), a = r.int(1, 9), xs = range(k, 1).map((x) => (e ? -1 : 1) * (x % 2 ? -1 : 1) * a * x); return { q: `What is ${m(sigma('k', 1, k, `(−1)^${e ? '(k + 1)' : 'k'}(${sum([[a, 'k']])})`))}?`, v: keep({ k, e, a }, { xs }), num: total(xs) } }),
      steps(v) { const xs = list(v, 'xs'); return [`${m(`(−1)^${v.e ? '(k + 1)' : 'k'}`)} is −1 or 1 by turns. It only sets the sign.`, `At ${m('k = 1')} the power is ${v.e ? 'even' : 'odd'}, so the first number is ${N(xs[0])}. After that the signs switch each time.`, `${plus(xs)} = ${N(total(xs))}`] },
      slips(v): Wrong[] { const xs = list(v, 'xs'); return [[-total(xs), `Check the sign of the first number, with ${m('k = 1')}.`], [total(xs.map(Math.abs)), 'Every other number is taken away.'], [xs.at(-1)!, 'That’s only the last one.']] },
    },
    {
      kind: 'start from 1 instead', at: [0, 0, 5],
      make: (r) => until(() => { const a = r.int(2, 6), b = signed(r, 1, 9), lo = r.int(3, 8), k = r.int(5, 12); return a * lo + b <= 0 || a * (lo - 1) + b === 0 ? null : { q: `${m(sigma('k', lo, lo + k - 1, `(${sum([[a, 'k'], [b, '']])})`))} is also ${m(sigma('j', 1, k, '?'))}. What expression in ${m('j')} is missing?`, v: { a, b, lo, k }, text: sum([[a, 'j'], [a * (lo - 1) + b, '']]), form: 'any', letters: 'j' } }),
      steps: ({ a, b, lo }) => [`The first number has ${m(`k = ${lo}`)} in one and ${m('j = 1')} in the other.`, `So ${m('k')} is always ${lo - 1} more than ${m('j')}. Put ${m(`j + ${lo - 1}`)} in for ${m('k')}.`, `${m(`${a}(j + ${lo - 1}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${sum([[a, 'j'], [a * (lo - 1), ''], [b, '']])}`)}.`, `That’s ${line(a, a * (lo - 1) + b, 'j')}`],
      slips: ({ a, b, lo }): Wrong[] => [[sum([[a, 'j'], [b, '']]), 'Only the letter has changed there. The first number has to stay the same too.'], [sum([[a, 'j'], [lo - 1 + b, '']]), `The ${lo - 1} is added to ${m('j')} before multiplying, so it’s multiplied by ${a} too.`], [sum([[a, 'j'], [a * lo + b, '']]), `At ${m('j = 1')} that’s one step too far.`]],
    },
    {
      kind: 'take a sum apart', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const k = r.int(5, 20), t = r.int(3, 40) * 5, a = r.int(2, 5), b = signed(r, 1, 6); return { q: `The numbers ${m('a(1)')} to ${m(`a(${k})`)} add to ${t}. What is ${m(sigma('k', 1, k, `(${a}a(k) ${b < 0 ? '−' : '+'} ${Math.abs(b)})`))}?`, v: { k, t, a, b }, num: a * t + b * k } }),
      steps: ({ k, t, a, b }) => [`Every number is multiplied by ${a}, so their sum is too: ${a} × ${t} = ${a * t}.`, `The ${Math.abs(b)} is ${b > 0 ? 'added' : 'taken away'} once for each of the ${k} numbers: ${k} × ${Math.abs(b)} = ${k * Math.abs(b)}.`, `${a * t} ${b > 0 ? '+' : '−'} ${k * Math.abs(b)} = ${N(a * t + b * k)}`],
      slips: ({ k, t, a, b }): Wrong[] => [[a * t + b, `The ${Math.abs(b)} is inside the sum, so it comes ${k} times.`], [t + b * k, `The ${a} multiplies every number, so it multiplies their sum.`], [a * (t + b * k), `Only the numbers are multiplied by ${a}, not the ${Math.abs(b)}.`]],
    },
    {
      kind: 'part of a sum', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const j = r.int(4, 12), k = j + r.int(5, 20), t = r.int(60, 300), s = r.int(10, 150), full = m(sigma('k', 1, k, 'a(k)')), part = m(sigma('k', 1, j, 'a(k)')); return s === t || s + s === t ? null : { q: `Say that ${full} is ${t} and ${part} is ${s}. What is ${m(sigma('k', j + 1, k, 'a(k)'))}?`, v: { j, k, t, s }, num: t - s } }),
      steps: ({ j, k, t, s }) => [`The first sum has all the numbers from ${m('a(1)')} to ${m(`a(${k})`)}.`, `The second has the ones up to ${m(`a(${j})`)}. What’s left starts at ${m(`a(${j + 1})`)}, as asked.`, `${t} − ${s} = ${N(t - s)}`],
      slips: ({ t, s }): Wrong[] => [[t + s, 'The first numbers are in both sums. Take them out rather than adding them again.'], [s - t, 'Take the part from the whole.']],
    },
  ])

// ---------- 15.04 Arithmetic series ----------

const S1504 = skill('ma.s15.04',
  'Adding up a long arithmetic sequence without adding every term.',
  'Pair the first term with the last, the second with the second to last. Every pair adds to the same number: one side goes up as the other goes down. There are half as many pairs as terms. With an odd number, the middle one is half a pair. So the sum is `n/2` times what the ends add to.',
  [
    {
      kind: 'pair the ends', at: [6, 0, 0],
      make(r) { const d = r.pick([1, 1, 1, 2, 3, 5]), k = r.int(5, 25) * 2; return { q: `What is ${steps(d, d, 3).join(' + ')} + … + ${d * k}?`, v: { d, k }, num: (d * k * (k + 1)) / 2 } },
      steps: ({ d, k }) => [`There are ${k} numbers${d > 1 ? `, since ${d * k} ÷ ${d} = ${k}` : ''}. That makes ${k} ÷ 2 = ${k / 2} pairs.`, `The ends add to ${d} + ${d * k} = ${d * k + d}. So do ${2 * d} and ${d * k - d}, and every other pair.`, `${k / 2} × ${d * k + d} = ${S((d * k * (k + 1)) / 2)}`],
      slips: ({ d, k }): Wrong[] => [[k * (d * k + d), 'That counts every number twice. There are only half as many pairs.'], [(d * k * k) / 2, `The ends add to ${d * k + d}, not ${d * k}.`], [(d * k * (k + 1)) / 2 - d * k, 'The last number counts too.'], ...(d > 1 ? [[(d * k * (d * k + d)) / 2, `Count the numbers first: they go up by ${d}, so there are ${k}.`] as Wrong] : [])],
    },
    {
      kind: 'first, last and how many', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const k = r.int(5, 24), a = r.int(-5, 20), d = r.int(2, 8), z = a + d * (k - 1); return { q: `An arithmetic sequence has ${k} terms. The first is ${N(a)} and the last is ${z}. What do they all add to?`, v: { k, a, z }, num: (k * (a + z)) / 2 } }),
      steps: ({ k, a, z }) => [`The first and last add to ${N(a)} + ${z} = ${a + z}, and so does every pair working inward.`, `${k} terms make half that many pairs${k % 2 ? ', and one in the middle that’s half a pair' : ''}. So multiply by ${k} and halve.`, `${k} × ${a + z} ÷ 2 = ${S((k * (a + z)) / 2)}`],
      slips: ({ k, a, z }): Wrong[] => [[k * (a + z), 'That counts every term twice. Halve it.'], [k * z, 'Not every term is as big as the last.'], [frac((k - 1) * (a + z), 2), `There are ${k} terms, not ${k - 1}.`], [a + z, 'That’s one pair.']],
    },
    {
      kind: 'count the terms first', at: [0, 6, 0],
      make: (r) => until(() => { const a = r.int(-12, 25), d = r.int(2, 9), k = r.int(9, 40), z = a + d * (k - 1); return a === d || a === 0 ? null : { q: `What is ${plus(steps(a, d, 3))} + … + ${z}, where every step is the same?`, v: { a, d, k, z }, num: (k * (a + z)) / 2 } }),
      steps: ({ a, d, k, z }) => [`Count the terms first. From ${N(a)} to ${z} is ${z - a}, which is ${z - a} ÷ ${d} = ${k - 1} steps.`, `So there are ${k - 1} + 1 = ${k} terms.`, `The first and last add to ${N(a)} + ${z} = ${N(a + z)}.`, `${k} × ${neg(a + z)} ÷ 2 = ${S((k * (a + z)) / 2)}`],
      slips: ({ a, k, z }): Wrong[] => [[frac((k - 1) * (a + z), 2), `${k - 1} is the steps. There’s one more term than that.`], [k * (a + z), 'That counts every term twice. Halve it.'], [frac(z * (a + z), 2), `The last number is ${z}, but that isn’t how many there are.`]],
    },
    {
      kind: 'from the sign', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const a = signed(r, 2, 7, 0.2), b = r.int(1, 30), k = r.int(10, 40), f = (x: number) => a * x + b; return { q: `What is ${m(sigma('k', 1, k, `(${sum([[a, 'k'], [b, '']])})`))}?`, v: { a, b, k }, num: (k * (f(1) + f(k))) / 2 } }),
      steps({ a, b, k }) { const f = (x: number) => a * x + b; return [`Each step of ${m('k')} changes the number by ${N(a)}, so this is an arithmetic series with ${k} terms.`, `The first is ${N(a)} + ${b} = ${N(f(1))}. The last is ${N(a)} × ${k} + ${b} = ${N(f(k))}.`, `They add to ${N(f(1))} + ${neg(f(k))} = ${N(f(1) + f(k))}.`, `${k} × ${neg(f(1) + f(k))} ÷ 2 = ${N((k * (f(1) + f(k))) / 2)}`] },
      slips({ a, b, k }): Wrong[] { const f = (x: number) => a * x + b, s = (k * (f(1) + f(k))) / 2; return [[s * 2, 'That counts every term twice. Halve it.'], [(a * k * (k + 1)) / 2 + b, `The ${b} is in every term, so it’s added ${k} times.`], [f(k), 'That’s only the last term.'], [frac((k - 1) * (f(1) + f(k)), 2), `From 1 to ${k} is ${k} terms.`]] },
    },
    {
      kind: 'find the last term', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const k = r.int(6, 20), a = r.int(-10, 20), d = r.int(2, 7), z = a + d * (k - 1), s = (k * (a + z)) / 2; return s <= 0 ? null : { q: `The first ${k} terms of an arithmetic sequence add to ${S(s)}. The first term is ${N(a)}. What is the ${nth(k)} term?`, v: { k, a, z, s }, num: z } }),
      steps: ({ k, a, z, s }) => [`The sum is ${k} times the first plus the last, halved. Undo that.`, `Double the sum: 2 × ${s} = ${2 * s}.`, `Divide by ${k}: ${2 * s} ÷ ${k} = ${a + z}.`, `That’s the first and the last together, so take the first away: ${a + z} − ${neg(a)} = ${z}`],
      slips: ({ k, a, z, s }): Wrong[] => [[a + z, 'That’s the first and last together. Take the first away.'], [frac(s, k), 'That’s the average term, in the middle.'], [frac(s - k * a, k), 'Double the sum before dividing: there are only half as many pairs as terms.']],
    },
    {
      kind: 'how many terms', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const a = r.int(1, 12), d = r.int(1, 6), k = r.int(6, 20), s = (k * (2 * a + d * (k - 1))) / 2; return { q: `An arithmetic sequence starts ${goes(steps(a, d, 3))} and its first ${m('n')} terms add to ${S(s)}. What is ${m('n')}?`, v: { a, d, k, s }, num: k } }),
      steps: ({ a, d, k, s }) => [`Term ${m('n')} is ${m(sum([[d, 'n'], [a - d, '']]))}, so the first plus the last is ${m(sum([[d, 'n'], [2 * a - d, '']]))}.`, `${m('n')} of those, halved, make ${S(s)}. So ${m('n')} times ${m(sum([[d, 'n'], [2 * a - d, '']]))} is ${S(2 * s)}.`, `Look for a whole number that fits. ${k - 1} gives ${S((k - 1) * (d * (k - 1) + 2 * a - d))}, which is too small.`, `${k} × ${d * k + 2 * a - d} = ${S(2 * s)}, so it’s ${k}`],
      slips: ({ a, d, k }): Wrong[] => [[a + d * (k - 1), 'That’s the last term. The question asks how many terms there are.'], [k - 1, 'That sum is still too small.'], [k + 1, 'That sum is too big.']],
    },
    {
      kind: 'the one in the middle', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const h = r.int(2, 7), k = 2 * h + 1, mid = r.int(5, 60), d = r.int(1, 4), what = r.int(0, 2), odd = what === 0; return mid - d * h * (what ? 2 : 1) < 1 ? null : { q: odd ? `${N(k)} numbers in an arithmetic sequence add to ${k * mid}. What is the middle one?`.replace(/^\d+/, (x) => ['Five', 'Seven', 'Nine', 'Eleven', 'Thirteen', 'Fifteen'][(Number(x) - 5) / 2]) : `${['Five', 'Seven', 'Nine', 'Eleven', 'Thirteen', 'Fifteen'][h - 2]} numbers in an arithmetic sequence add to ${k * mid}. They go up by ${d} each time. What is the ${what === 1 ? 'smallest' : 'largest'} one?`, v: { k, h, mid, d, what }, num: what === 0 ? mid : what === 1 ? mid - d * h : mid + d * h } }),
      steps: ({ k, h, mid, d, what }) => ['Each pair, one from either side of the middle, averages the middle one. So the middle one is the average of them all.', `${k * mid} ÷ ${k} = ${mid}${what ? '.' : ''}`, ...(what ? [`The ${what === 1 ? 'smallest' : 'largest'} is ${h} steps ${what === 1 ? 'down' : 'up'} from there: ${mid} ${what === 1 ? '−' : '+'} ${h} × ${d} = ${what === 1 ? mid - d * h : mid + d * h}`] : [])],
      slips: ({ k, h, mid, d, what }): Wrong[] => [...(what ? [[mid, `That’s the middle one. The ${what === 1 ? 'smallest' : 'largest'} is ${h} steps away.`] as Wrong, [mid + (what === 1 ? -1 : 1) * d * (h + 1), 'That’s one step too many from the middle.'] as Wrong, [mid + (what === 1 ? -1 : 1) * d * (k - 1), `From the middle it’s only ${h} steps, not ${k - 1}.`] as Wrong] : [[frac(k * mid, 2), 'Divide by how many numbers there are, not by 2.'] as Wrong, [frac(k * mid, k - 1), `There are ${k} numbers, counting the middle one.`] as Wrong, [frac(k * mid, k + 1), `There are ${k} numbers.`] as Wrong])],
    },
  ])

// ---------- 15.05 Finite geometric series ----------

/** The sum of the first k terms. */
const geo = (a: number, p: number, q: number, k: number): Frac => grows(a, p, q, k).reduce((s, x) => fadd(s, x), frac(0))
const S1505 = skill('ma.s15.05',
  'Adding up a sequence that multiplies each time, without adding every term.',
  'Call the sum `S`. Multiply it by the ratio `r`, and each term turns into the next one. So `rS` and `S` share almost all their terms. Take one from the other and only two are left: the term after the last, minus the first. That difference is `(r − 1)S`, so divide by `r − 1`.',
  [
    {
      kind: 'what cancels', at: [6, 0, 0], told: true, apart: true,
      make: (r) => until(() => { const k = r.int(3, 5), a = r.int(1, 6), c = r.int(4, 6), xs = grows(a, k, 1, c + 1).map(n); return xs[c] > 9999 ? null : { q: `Say that ${m(`S = ${xs.slice(0, c).join(' + ')}`)}. What is ${m(`${k}S − S`)}?`, v: keep({ k, a, c }, { xs }), num: xs[c] - a } }),
      steps(v) { const xs = list(v, 'xs'); return [`${m(`${v.k}S`)} is every term times ${v.k}: ${xs.slice(1).join(' + ')}.`, `Those are the same terms as in ${m('S')}, but for the first of one and the last of the other. The rest cancel.`, `${xs[v.c]} − ${v.a} = ${xs[v.c] - v.a}`] },
      slips(v): Wrong[] { const xs = list(v, 'xs'), s = total(xs.slice(0, v.c)); return [[s, `That’s ${m('S')} itself.`], [v.k * s, `That’s ${m(`${v.k}S`)}. Now take ${m('S')} away.`], [xs[v.c], `The first term of ${m('S')} doesn’t cancel, so take it away.`], [xs[v.c - 1] - v.a, `The last term of ${m(`${v.k}S`)} is one step further on.`]] },
    },
    {
      kind: 'to a last term', at: [5, 0, 0],
      make: (r) => until(() => { const k = r.pick([2, 2, 3, 4, 5, 10]), a = r.int(1, 7), c = r.int(5, 9), xs = grows(a, k, 1, c + 1).map(n); return xs[c - 1] > 9999 ? null : { q: `What is ${xs.slice(0, 3).join(' + ')} + … + ${S(xs[c - 1])}, a geometric series?`, v: { k, a, z: xs[c - 1] }, num: (xs[c] - a) / (k - 1) } }),
      steps: ({ k, a, z }) => [`Each term is ${k} times the one before. So the term after the last would be ${z} × ${k} = ${z * k}.`, ...(k === 2 ? [`${m('2S')} minus ${m('S')} leaves that, less the first term. And ${m('2S − S')} is ${m('S')} itself.`, `${z * k} − ${a} = ${S(z * k - a)}`] : [`${m(`${k}S`)} minus ${m('S')} leaves that, less the first term: ${z * k} − ${a} = ${z * k - a}.`, `That’s ${k - 1} times ${m('S')}, so divide: ${z * k - a} ÷ ${k - 1} = ${S((z * k - a) / (k - 1))}`])],
      slips: ({ k, a, z }): Wrong[] => [...(k > 2 ? [[z * k - a, `That’s ${m(`${k}S − S`)}, which is ${k - 1} times the sum.`] as Wrong] : [[z * k, 'Take the first term away too.'] as Wrong]), [frac(z - a, k - 1), 'Use the term after the last one, not the last.'], [frac(z * k - a, k), k === 2 ? `${m('2S − S')} is ${m('S')} itself, so there’s nothing to divide by.` : `${m(`${k}S − S`)} is ${k - 1} times ${m('S')}, so divide by ${k - 1}.`]],
    },
    {
      kind: 'so many terms', at: [0, 6, 0],
      make: (r) => until(() => { const k = r.pick([2, 2, 3, 3, 4, 5, 10]), a = r.int(1, 9), c = r.int(6, 10), s = n(geo(a, k, 1, c)); return s > 99_999 ? null : { q: `What do the first ${c} terms of the geometric sequence ${goes(grows(a, k, 1, 3))} add to?`, v: { k, a, c, s }, num: s } }),
      steps: ({ k, a, c, s }) => [`Each term is ${k} times the one before. The ${nth(c + 1)} term, the first one left out, is ${m(`${times(a, k, c)} = ${a * k ** c}`)}.`, ...(k === 2 ? [`${m('2S − S')} is that term less the first. And ${m('2S − S')} is ${m('S')} itself.`, `${a * k ** c} − ${a} = ${S(s)}`] : [`${m(`${k}S − S`)} is that term less the first: ${a * k ** c} − ${a} = ${a * k ** c - a}.`, `Divide by ${k - 1}: ${a * k ** c - a} ÷ ${k - 1} = ${S(s)}`])],
      slips: ({ k, a, c, s }): Wrong[] => [[frac(a * k ** (c - 1) - a, k - 1), `The power is ${c}: the term that’s left is the one after the ${nth(c)}.`], [a * k ** c - a === s ? a * k ** c : a * k ** c - a, a * k ** c - a === s ? 'Take the first term away too.' : `That’s ${k - 1} times the sum. Divide.`], [a * k ** (c - 1), `That’s the ${nth(c)} term, not the sum.`], [n(geo(a, k, 1, c + 1)), 'That’s one term too many.']],
    },
    {
      kind: 'from the sign', at: [0, 5, 0],
      make: (r) => until(() => { const k = r.pick([2, 2, 3, 4, 5, 10]), a = r.int(2, 9), c = r.int(5, 9), late = r.bool(0.4), first = late ? a * k : a, s = n(geo(first, k, 1, c)); return s > 99_999 ? null : { q: `What is ${m(sigma('k', 1, c, `${a}(${k})^${late ? 'k' : '(k − 1)'}`))}?`, v: { k, a, c, first, late: Number(late), s }, num: s } }),
      steps: ({ k, a, c, first, late, s }) => [`At ${m('k = 1')} the term is ${m(`${a}(${k})^${late ? 1 : 0} = ${first}`)}. Each step multiplies by ${k}, and there are ${c} terms.`, `The one after the last would be ${m(`${first}(${k})^${c} = ${first * k ** c}`)}.`, ...(k === 2 ? [`${m('2S − S')} is that less the first term, and it’s also ${m('S')} itself.`, `${first * k ** c} − ${first} = ${S(s)}`] : [`Take the first away: ${first * k ** c} − ${first} = ${first * k ** c - first}.`, `Divide by ${k - 1}: ${first * k ** c - first} ÷ ${k - 1} = ${S(s)}`])],
      slips: ({ k, a, c, first, late, s }): Wrong[] => [[late ? n(geo(a, k, 1, c)) : n(geo(a * k, k, 1, c)), `Try ${m('k = 1')} to find the first term. It’s ${first}.`], [frac(first * k ** (c - 1) - first, k - 1), `There are ${c} terms, so the one after the last has ${c} factors of ${k} past the first.`], ...(k > 2 ? [[s * (k - 1), `That’s ${k - 1} times the sum. Divide.`] as Wrong] : [[first * k ** c, 'Take the first term away too.'] as Wrong]), [first * k ** (c - 1), 'That’s only the last term.']],
    },
    {
      kind: 'ratio under 1', at: [0, 0, 5],
      make: (r) => until(() => { const [p, q] = r.pick([[1, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]), c = r.int(4, 6), a = r.int(1, 6) * q ** r.int(0, 2), s = geo(a, p, q, c); const left = fsub(frac(a), grows(a, p, q, c + 1)[c]); return whole(s) || String(s.p).length + String(s.q).length > 6 || String(left.p).length + String(left.q).length > 6 ? null : { q: `What do the first ${c} terms of ${goes(grows(a, p, q, 3))} add to, as a fraction in lowest terms?`, v: { p, q, a, c }, frac: s } }),
      steps({ p, q, a, c }) { const s = geo(a, p, q, c), next = grows(a, p, q, c + 1)[c], left = fsub(frac(a), next), r = `${p}/${q}`; return [`The ratio is ${r}, so ${m('S')} is bigger than ${m(`(${r})S`)}. Take the small one from the big one.`, `The term after the last is ${m(`${a === 1 ? '' : a}(${r})^${c} = ${N(next)}`)}.`, `What’s left is the first term, less the one after the last: ${a} − ${N(next)} = ${N(left)}.`, `${m(`S − (${r})S`)} is ${q - p}/${q} of ${m('S')}.`, `So divide by ${q - p}/${q}: ${N(left)} × ${q}/${q - p} = ${N(s)}`] },
      slips({ p, q, a, c }): Wrong[] { const next = grows(a, p, q, c + 1)[c]; return [[fsub(frac(a), next), `That’s only ${q - p}/${q} of the sum. Divide by ${q - p}/${q}.`], [frac(a * q, q - p), 'That’s for a sum that never ends. This one stops, so take the rest off.'], [geo(a, p, q, c - 1), 'That’s one term short.'], [geo(a, p, q, c + 1), 'That’s one term too many.']] },
    },
    {
      kind: 'signs that switch', at: [0, 0, 5], apart: /even power is positive/,
      make: (r) => until(() => { const k = r.int(2, 5), a = r.int(1, 7), c = r.int(5, 9), s = n(geo(a, -k, 1, c)); return Math.abs(s) > 99_999 ? null : { q: `What do the first ${c} terms of the geometric sequence ${goes(grows(a, -k, 1, 3))} add to?`, v: { k, a, c, s }, num: s } }),
      steps: ({ k, a, c, s }) => [`The ratio is ${N(-k)}. The term after the last is ${m(`${times(a, -k, c)} = ${N(a * (-k) ** c)}`)}.`, `Take the first term away: ${N(a * (-k) ** c)} − ${a} = ${N(a * (-k) ** c - a)}.`, `That’s ${m(`${N(-k)}S − S`)}, which is ${N(-k - 1)} times ${m('S')}.`, `${N(a * (-k) ** c - a)} ÷ (${N(-k - 1)}) = ${N(s)}`],
      slips: ({ k, a, c, s }): Wrong[] => [[frac(a * (-k) ** c - a, 1 - k), `The ratio minus 1 is ${N(-k)} − 1 = ${N(-k - 1)}. Watch the sign.`], [n(geo(a, k, 1, c)), 'The signs switch each time, so every other term is taken away.'], [-s, 'Check the sign: two negatives divide to a positive.'], [frac(-a * k ** c - a, -k - 1), `The power covers the minus sign too, so an even power is positive.`]],
    },
    {
      kind: 'how many terms', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const k = r.pick([2, 2, 3, 4, 5]), a = r.int(1, 9), c = r.int(4, 12), s = n(geo(a, k, 1, c)); return s > 20_000 ? null : { q: `A geometric sequence starts ${goes(grows(a, k, 1, 3))} and its first ${m('n')} terms add to ${S(s)}. What is ${m('n')}?`, v: { k, a, c, s }, num: c } }),
      steps: ({ k, a, c, s }) => [`Work back to the term after the last. ${k === 2 ? `${m('2S − S')} is ${m('S')} itself, ${s}.` : `${m(`${k}S − S`)} is ${k - 1} × ${s} = ${(k - 1) * s}.`}`, `Put the first term back: ${(k - 1) * s} + ${a} = ${a * k ** c}. That’s the term after the last.`, `Divide by the first: ${a * k ** c} ÷ ${a} = ${k ** c}, and ${m(`${k}^${c} = ${k ** c}`)}.`, `So it’s ${c} steps past the first term, and there are ${c} terms before it`],
      slips: ({ a, k, c }): Wrong[] => [[c - 1, `The term with ${c} steps isn’t in the sum. The ${c} before it are.`], [c + 1, 'The term after the last doesn’t count.'], [a * k ** (c - 1), 'That’s the last term.']],
    },
  ])

// ---------- 15.06 Infinite geometric series ----------

const inf = (a: number, p: number, q: number): Frac => frac(a * q, q - p)
const RATIOS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [-1, 2], [-1, 3], [-1, 4], [-2, 3], [-1, 5]] as const
const S1506 = skill('ma.s15.06',
  'Finding what a sum that never ends closes in on.',
  'Say the ratio `r` is between −1 and 1. Then the terms shrink toward 0, and the sum closes in on one number, `S`. Now `rS` is the same sum without its first term, `a`. So `S − rS` is just `a`, and `S = a/(1 − r)`. With any other ratio, the sum never settles.',
  [
    {
      kind: 'all of them', at: [6, 0, 0], apart: true,
      make: (r) => until(() => { const [p, q] = r.pick(RATIOS), a = r.int(1, 8) * q * q, s = inf(a, p, q); return !whole(s) || a > 200 ? null : { q: `The geometric series ${plus(grows(a, p, q, 3))} ${p < 0 ? '−' : '+'} … never ends. What does it add to?`, v: { a, p, q }, num: s } }),
      steps: ({ a, p, q }) => { const r = N(frac(p, q)); return [`The ratio is ${N(frac(a * p, q))}/${a}${`${N(frac(a * p, q))}/${a}` === r ? '' : ` = ${r}`}. That’s between −1 and 1, so the sum settles on a number.`, `Call it ${m('S')}. Without the first term, what’s left is ${r} of ${m('S')}.`, `So ${a} is the other part: 1 − ${neg(frac(p, q))} = ${q - p}/${q} of ${m('S')}.`, `${a} ÷ ${q - p}/${q} = ${a} × ${q}/${q - p} = ${N(inf(a, p, q))}`] },
      slips: ({ a, p, q }): Wrong[] => [[frac(a * q, q + p), `The bottom is 1 minus the ratio. Check the sign.`], [frac(a * (q - p), q), `The first term is ${q - p}/${q} of the sum, so divide by that. Don’t multiply.`], [grows(a, p, q, 3).reduce((s, x) => fadd(s, x)), 'That stops after three terms. The rest still add something.'], [frac(a * q, p), 'Divide by 1 minus the ratio, not by the ratio.']],
    },
    {
      kind: 'does it settle', at: [5, 0, 0],
      make: (r) => until(() => { const yes = r.bool(), [p, q] = yes ? r.pick(RATIOS) : r.pick([[3, 2], [4, 3], [2, 1], [-2, 1], [-3, 2], [1, 1], [-1, 1], [5, 4], [3, 1], [6, 5]] as const), a = r.int(1, 9) * q * q; return a > 150 ? null : { q: `A geometric series goes ${plus(grows(a, p, q, 3))} ${p < 0 ? '−' : '+'} … forever. Does it settle on one number?`, v: { a, p, q }, yes } }),
      steps: ({ a, p, q }) => [`Find the ratio: ${N(frac(a * p, q))} ÷ ${a} = ${N(frac(p, q))}.`, Math.abs(p) < q ? 'That’s between −1 and 1, so the sum closes in on one number: yes' : p === q ? 'Every term is the same, so the sum keeps growing by that much. So no' : p === -q ? 'The terms never shrink, and the sum jumps between two numbers. So no' : 'The terms get bigger, so each one moves the sum further than the last. So no'],
    },
    {
      kind: 'as a fraction', at: [0, 5, 0],
      make: (r) => until(() => { const [p, q] = r.pick(RATIOS), a = r.int(1, 9), b = r.pick([1, 1, 2, 3, 4, 5]), first = frac(a, b), s = fdiv(first, frac(q - p, q)), xs = grows(1, p, q, 3).map((x) => fmul(x, first)); return whole(s) || String(s.p).length + String(s.q).length > 6 || xs.some((x) => x.q > 200n) ? null : { q: `What does ${plus(xs)} ${p < 0 ? '−' : '+'} …, a geometric series, add to? Answer as a fraction in lowest terms.`, v: { a, b, p, q }, frac: s } }),
      steps: ({ a, b, p, q }) => { const f = N(frac(a, b)), r = frac(p, q), s = fdiv(frac(a, b), frac(q - p, q)); return [`Each term is the one before times ${N(r)}, which is between −1 and 1. So there’s a sum to find.`, `Without the first term, what’s left is ${N(r)} of ${m('S')}. So the first term is 1 − ${neg(r)} = ${q - p}/${q} of ${m('S')}.`, `${f} ÷ ${q - p}/${q} = ${f} × ${q}/${q - p} = ${N(s)}`] },
      slips: ({ a, b, p, q }): Wrong[] => [[frac(a * q, b * (q + p)), 'The bottom is 1 minus the ratio. Check the sign.'], [frac(a * (q - p), b * q), `Divide by ${q - p}/${q}. Don’t multiply.`], [frac(a * p, b * (q - p)), 'That leaves out the first term.'], [frac(b * (q - p), a * q), 'That’s upside down.']],
    },
    {
      kind: 'a repeating decimal', at: [0, 5, 0],
      make: (r) => until(() => { const two = r.bool(0.6), x = two ? r.int(1, 98) : r.int(1, 8), t = two ? String(x).padStart(2, '0') : String(x), nines = two ? 99 : 9; return two && t[0] === t[1] ? null : { q: `0.${t.repeat(two ? 3 : 4)}… is ${two ? `0.${t} + 0.00${t}` : `0.${t} + 0.0${t}`} + …, a geometric series. What is it as a fraction in lowest terms?`, v: { x, nines, two: Number(two) }, frac: frac(x, nines) } }),
      steps: ({ x, nines, two }) => { const big = nines + 1; return [`The first term is ${x}/${big}. Each one after it is 1/${big} of the last, since it sits ${two ? 'two places' : 'one place'} further along.`, `So the first term is 1 − 1/${big} = ${nines}/${big} of the whole.`, `${x}/${big} ÷ ${nines}/${big} = ${x}/${nines}${N(frac(x, nines)) === `${x}/${nines}` ? '' : ` = ${N(frac(x, nines))}`}`] },
      slips: ({ x, nines }): Wrong[] => [[frac(x, nines + 1), `That’s only the first term. The rest push the bottom down to ${nines}.`], [frac(x, nines === 99 ? 9 : 99), `The ${nines === 99 ? 'two digits repeat' : 'digit repeats'}, so the bottom is ${nines}.`]],
    },
    {
      kind: 'from the sign', at: [0, 5, 0],
      make: (r) => until(() => { const [p, q] = r.pick(RATIOS), a = r.int(1, 12), late = r.bool(0.5), first = late ? frac(a * p, q) : frac(a), s = fdiv(first, frac(q - p, q)); return !whole(s) || a === 1 ? null : { q: `What is ${m(sigma('k', 1, 'infinity', `${a}(${N(frac(p, q))})^${late ? 'k' : '(k − 1)'}`))}?`, v: { a, p, q, late: Number(late) }, num: s } }),
      steps: ({ a, p, q, late }) => { const r = frac(p, q), first = late ? frac(a * p, q) : frac(a), s = fdiv(first, frac(q - p, q)); return [`The ratio is ${N(r)}, so the sum settles.`, `At ${m('k = 1')} the power is ${late ? 1 : 0}, so the first term is ${late ? `${a} × ${neg(r)} = ${N(first)}` : `${a}, not ${a} × ${neg(r)}`}.`, `The first term is 1 − ${neg(r)} = ${q - p}/${q} of the sum.`, `${N(first)} ÷ ${q - p}/${q} = ${N(s)}`] },
      slips: ({ a, p, q, late }): Wrong[] => [[late ? frac(a * q, q - p) : frac(a * p, q - p), `Try ${m('k = 1')} to find the first term.`], [fdiv(late ? frac(a * p, q) : frac(a), frac(q + p, q)), 'The bottom is 1 minus the ratio. Check the sign.']],
    },
    {
      kind: 'find the ratio', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const [p, q] = r.pick(RATIOS), k = r.int(1, 8), a = (q - p) * k, s = q * k; return { q: `A geometric series that never ends adds to ${s}, and its first term is ${a}. What is its common ratio, as a fraction in lowest terms?`, v: { p, q, a, s }, frac: frac(p, q) } }),
      steps: ({ p, q, a, s }) => [`Take the first term away, and what’s left is ${s} − ${a} = ${N(s - a)}.`, 'What’s left is the same series, one step along. So it’s the ratio times the whole sum.', `The ratio is ${N(s - a)}/${s}${`${N(s - a)}/${s}` === N(frac(p, q)) ? '' : ` = ${N(frac(p, q))}`}`],
      slips: ({ a, s }): Wrong[] => [[frac(a, s), 'That’s the first term’s share of the sum. The ratio is the rest.'], [frac(a, s - a), 'Compare what’s left with the whole sum.'], [frac(a - s, s), 'Check the sign.']],
    },
    {
      kind: 'how much is missing', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const [p, q] = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]] as const), s = r.int(1, 5) * q * r.int(1, 3), a = (s * (q - p)) / q, c = r.int(3, 6), left = fmul(frac(s), grows(1, p, q, c + 1)[c]); return whole(left) || !Number.isInteger(a) || String(left.p).length + String(left.q).length > 7 ? null : { q: `The geometric series ${plus(grows(a, p, q, 3))} + … adds to ${s} in the end. How much is still missing after the first ${c} terms, as a fraction in lowest terms?`, v: { p, q, a, s, c }, frac: left } }),
      steps: ({ p, q, s, c }) => { const f = grows(1, p, q, c + 1)[c]; return ['At the start, all of it is missing. Leave out one term, and what’s left is the same series one step along.', `So each term leaves ${p}/${q} of what was missing before it.`, `After ${c} terms, ${m(`(${p}/${q})^${c} = ${N(f)}`)} of the ${s} is missing.`, `${s} × ${N(f)} = ${N(fmul(frac(s), f))}`] },
      slips: ({ p, q, a, s, c }): Wrong[] => { const left = fmul(frac(s), grows(1, p, q, c + 1)[c]); return [[fsub(frac(s), left), 'That’s how much there is so far. The question asks what’s missing.'], [grows(a, p, q, c)[c - 1], `That’s the ${nth(c)} term.`], [grows(a, p, q, c + 1)[c], 'That’s only the next term. All the ones after it are missing too.']] },
    },
    {
      kind: 'a bouncing ball', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const [p, q] = r.pick([[1, 2], [2, 3], [3, 4], [3, 5], [2, 5], [4, 5]] as const), h = r.int(1, 5) * q, all = frac(h * (q + p), q - p); return !whole(all) || h > 25 ? null : { q: `A ball is dropped from ${h} feet. Each bounce takes it back up to ${p}/${q} of the height it fell from. Say it bounces forever. How many feet does it travel in all?`, v: { p, q, h }, num: all } }),
      steps: ({ p, q, h }) => { const up = frac(h * p, q - p); return [`It falls ${h} feet once. After that, every height is traveled twice, up and then down.`, `The heights after the drop start at ${h} × ${p}/${q} = ${N(frac(h * p, q))}, and each is ${p}/${q} of the last.`, `They add to ${N(frac(h * p, q))} ÷ ${q - p}/${q} = ${N(up)}.`, `${h} + 2 × ${N(up)} = ${N(fadd(frac(h), fmul(frac(2), up)))}`] },
      slips: ({ p, q, h }): Wrong[] => [[frac(h * q, q - p), 'After the first drop, it goes up and comes down again, so count those heights twice.'], [frac(2 * h * q, q - p), 'The first drop is only down, so it counts once.'], [frac(2 * h * p, q - p), 'That leaves out the first drop.']],
    },
  ])

// ---------- 15.07 Recursive sequences ----------

/** a(n) = ka(n − 1) + c, marked or not. */
const next = (k: number, c: number): string => `${k === 1 ? '' : k === -1 ? '−' : N(k)}a(n − 1)${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`
const follow = (a: number, k: number, c: number, many: number): number[] => { const xs = [a]; while (xs.length < many) xs.push(k * xs.at(-1)! + c); return xs }
/** "3 × 7 − 1" */
const doIt = (k: number, c: number, x: number): string => `${k === 1 ? N(x) : `${N(k)} × ${neg(x)}`}${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`
const S1507 = skill('ma.s15.07',
  'Working with a sequence whose rule builds each term from the one before.',
  'A recursive rule says where to start, and how to get each term from the last one. `a(n − 1)` means the term just before `a(n)`. If all it does is add the same number, the sequence is arithmetic. If all it does is multiply by the same number, it’s geometric. Then you can jump to any term.',
  [
    {
      kind: 'follow the rule', at: [6, 0, 0], apart: true,
      make: (r) => until(() => { const a = r.int(-4, 9), k = r.pick([2, 3, 4, -2, -1]), c = signed(r, 1, 9), i = r.int(3, 4), xs = follow(a, k, c, i); return new Set(xs).size < i || Math.abs(xs[i - 1]) > 500 ? null : { q: `${m(`a(1) = ${N(a)}`)} and ${m(`a(n) = ${next(k, c)}`)}. What is ${m(`a(${i})`)}?`, v: keep({ a, k, c, i }, { xs }), num: xs[i - 1] } }),
      steps(v) { const xs = list(v, 'xs'); return [`Each term is ${v.k === -1 ? 'the last one with its sign turned' : `${N(v.k)} times the last one`}, ${v.c > 0 ? `plus ${v.c}` : `minus ${-v.c}`}. Build up from ${m(`a(1) = ${N(v.a)}`)}.`, ...xs.slice(1).map((x, j) => `Term ${j + 2}: ${doIt(v.k, v.c, xs[j])} = ${N(x)}${j === xs.length - 2 ? '' : '.'}`)] },
      slips(v): Wrong[] { const xs = list(v, 'xs'), more = follow(v.a, v.k, v.c, v.i + 1); return [[more[v.i], `That’s ${m(`a(${v.i + 1})`)}. ${m('a(1)')} is given, so there are only ${v.i - 1} steps.`], [xs[v.i - 2], `That’s ${m(`a(${v.i - 1})`)}. One more step.`], [v.k * (v.i - 1) + v.c, `${m('a(n − 1)')} is the term before, not the number ${m('n − 1')}.`]] },
    },
    {
      kind: 'which rule', at: [5, 0, 0],
      make: (r) => until(() => {
        const k = r.pick([1, 1, 2, 3, 2, 3]), c = k === 1 ? signed(r, 2, 9) : r.pick([0, 0, signed(r, 1, 5)]), a = r.int(1, 12), xs = follow(a, k, c, 4)
        const t = (kk: number, cc: number) => `a(n) = ${next(kk, cc)}`, right = { text: t(k, c), why: 'This gets every term from the one before it.' }
        const add = xs[1] - xs[0], wrong = [[1, add, 'This gets the second term right, but not the third.'], [k + 1, c, 'This misses the second term already.'], [k, -c, 'This goes the wrong way.'], [k, c + 1, 'This is a little off from the second term on.'], [2, xs[1] - 2 * a, 'This gets the second term right, but not the third.'], [k + 1, xs[1] - (k + 1) * a, 'This gets the second term right, but not the third.']] as const
        const out = new Map<string, string>()
        for (const [kk, cc, why] of wrong) if (t(kk, cc) !== right.text && Math.abs(cc) < 60) out.set(t(kk, cc), why)
        return out.size < 3 || new Set(xs).size < 4 || Math.min(...xs) < -40 ? null : { q: `A sequence goes ${goes(xs)} Which rule fits it?`, v: keep({ a, k, c }, { xs }), right, wrong: [...out].slice(0, 3).map(([text, why]) => ({ text, why })) }
      }),
      steps(v) { const xs = list(v, 'xs'); return ['Try a rule on every pair, not only the first one: several can get the second term right.', `From ${N(xs[1])} to ${N(xs[2])}: ${doIt(v.k, v.c, xs[1])} = ${N(xs[2])}.`, `From ${N(xs[2])} to ${N(xs[3])}: ${doIt(v.k, v.c, xs[2])} = ${N(xs[3])}.`, `So the rule is a(n) = ${next(v.k, v.c)}`] },
    },
    {
      kind: 'straight there, adding', at: [0, 5, 0],
      make: (r) => until(() => { const a = r.int(-15, 20), c = signed(r, 2, 9); return a === c || a === 0 ? null : { q: `${m(`a(1) = ${N(a)}`)} and ${m(`a(n) = ${next(1, c)}`)}. What expression in ${m('n')} gives ${m('a(n)')} directly?`, v: { a, c }, text: sum([[c, 'n'], [a - c, '']]), form: 'any', letters: 'n' } }),
      steps: ({ a, c }) => [`Every step ${c > 0 ? `adds ${c}` : `takes away ${-c}`}, so it’s arithmetic.`, `Term ${m('n')} is ${m('n − 1')} steps from ${N(a)}: ${m(`${N(a)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}(n − 1)`)}.`, `Multiply out: ${m(`${N(a)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}n ${c < 0 ? '+' : '−'} ${Math.abs(c)}`)}.`, `Add up the plain numbers: ${line(c, a - c)}`],
      slips: ({ a, c }): Wrong[] => [[sum([[c, 'n'], [a, '']]), `Try ${m('n = 1')}. It should give ${N(a)}, and this is a step too far.`], [sum([[a, 'n'], [c, '']]), 'The start and the step have changed places.'], [`${N(a)}(${N(c)})^(n − 1)`, 'The rule adds each time. It doesn’t multiply.']],
    },
    {
      kind: 'straight there, multiplying', at: [0, 5, 0],
      make: (r) => until(() => { const a = r.int(2, 12), k = r.pick([2, 3, 4, 5, 6, 7, 10, -2, -3, -4]); return a === k ? null : { q: `${m(`a(1) = ${N(a)}`)} and ${m(`a(n) = ${next(k, 0)}`)}. What expression in ${m('n')} gives ${m('a(n)')} directly?`, v: { a, k }, text: rule(a, k), form: 'any', letters: 'n' } }),
      steps: ({ a, k }) => [`Every step multiplies by ${N(k)}, so it’s geometric.`, `Term ${m('n')} is ${m('n − 1')} steps past the first.`, `Start from ${a} and multiply ${m('n − 1')} times: ${m(rule(a, k))}`],
      slips: ({ a, k }): Wrong[] => [[`${a}(${N(k)})^n`, `Try ${m('n = 1')}. It should give ${a}, and this is a step too far.`], [sum([[k, 'n'], [a - k, '']]), 'The rule multiplies each time. It doesn’t add.'], [`${N(k)}(${a})^(n − 1)`, 'The start and the ratio have changed places.'], [`(${N(a * k)})^(n − 1)`, 'Only the ratio is raised to the power.']],
    },
    {
      kind: 'from the last two', at: [0, 5, 0],
      make: (r) => until(() => { const a = r.int(1, 8), b = r.int(1, 9), t = r.int(0, 2), i = r.int(5, 7), xs = [a, b]; while (xs.length < i) xs.push(t === 0 ? xs.at(-1)! + xs.at(-2)! : t === 1 ? xs.at(-1)! - xs.at(-2)! : xs.at(-1)! + 2 * xs.at(-2)!); return a === b ? null : { q: `${m(`a(1) = ${a}`)}, ${m(`a(2) = ${b}`)} and ${m(`a(n) = a(n − 1) ${t === 1 ? '−' : '+'} ${t === 2 ? '2' : ''}a(n − 2)`)}. What is ${m(`a(${i})`)}?`, v: keep({ t, i }, { xs }), num: xs[i - 1] } }),
      steps(v) { const xs = list(v, 'xs'); return [`${m('a(n − 1)')} is the term before, and ${m('a(n − 2)')} is the one before that. So each term needs the last two.`, ...xs.slice(2).map((x, j) => `Term ${j + 3}: ${N(xs[j + 1])} ${v.t === 1 ? '−' : '+'} ${v.t === 2 ? '2 × ' : ''}${neg(xs[j])} = ${N(x)}${j === xs.length - 3 ? '' : '.'}`)] },
      slips(v): Wrong[] { const xs = list(v, 'xs'); return [[xs[v.i - 2], `That’s ${m(`a(${v.i - 1})`)}. One more step.`], [v.t === 1 ? xs[v.i - 3] - xs[v.i - 2] : v.t === 2 ? 2 * xs[v.i - 2] + xs[v.i - 3] : xs[v.i - 2] + xs[v.i - 2], 'The nearer term comes first in the rule.'], [xs[0] + xs[1], 'That’s only the third term, or close to it. Keep going.']] },
    },
    {
      kind: 'the number that stays', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const q = r.pick([1, 1, 2, 3, 4]), p = q === 1 ? r.pick([2, 3, 4, 5, -1, -2]) : r.int(1, q - 1), x = signed(r, 1, 12, 0.3) * q, c = x - (p * x) / q; return q > 1 && !lowest(p, q) ? null : { q: `A sequence has the rule ${m(`a(n) = ${q === 1 ? next(p, c) : `(${p}/${q})a(n − 1) ${c < 0 ? '−' : '+'} ${Math.abs(c)}`}`)}. What could it start at so that every term is the same?`, v: { p, q, c, x }, num: x } }),
      steps: ({ p, q, c, x }) => { const k = frac(p, q), rest = fsub(frac(1), k); return [`If every term is the same number, putting it into the rule gives it back. Call it ${m('x')}.`, `So ${m(`x = ${sum([[k, 'x'], [c, '']])}`)}.`, `${p > 0 ? 'Take' : 'Add'} ${m(sum([[p > 0 ? k : fsub(frac(0), k), 'x']]))} ${p > 0 ? 'from' : 'to'} both sides: ${m(`${sum([[rest, 'x']])} = ${N(c)}`)}.`, `${N(c)} ÷ ${neg(rest)} = ${N(x)}`] },
      slips: ({ p, q, c, x }): Wrong[] => [[-x, 'Put that into the rule, and it comes back as another number.'], ...(q + p ? [[frac(c * q, q + p), 'Put that into the rule, and it comes back as another number.'] as Wrong] : []), [c, 'Put that into the rule, and it comes back as another number.']],
    },
    {
      kind: 'back to the start', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const a = signed(r, 1, 9, 0.3), k = r.pick([2, 3, 4, 5, -2]), c = signed(r, 1, 9), i = r.int(3, 4), xs = follow(a, k, c, i); return Math.abs(xs[i - 1]) > 900 || new Set(xs).size < i ? null : { q: `${m(`a(n) = ${next(k, c)}`)} and ${m(`a(${i}) = ${N(xs[i - 1])}`)}. What is ${m('a(1)')}?`, v: keep({ a, k, c, i }, { xs }), num: a } }),
      steps(v) { const xs = list(v, 'xs'), back = [...xs].reverse(); return [`Going forward multiplies by ${N(v.k)}, then ${v.c > 0 ? `adds ${v.c}` : `takes away ${-v.c}`}. Going back undoes the last thing first.`, ...back.slice(1).map((x, j) => `Term ${v.i - 1 - j}: (${N(back[j])} ${v.c > 0 ? '−' : '+'} ${Math.abs(v.c)}) ÷ ${neg(v.k)} = ${N(x)}${j === back.length - 2 ? '' : '.'}`)] },
      slips(v): Wrong[] { const xs = list(v, 'xs'); return [[xs[1], 'That’s the second term. Go back once more.'], [follow(xs[v.i - 1], v.k, v.c, 2)[1], 'That goes forward. Undo the steps to go back.']] },
    },
    {
      kind: 'find the rule', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const a = r.int(1, 8), k = r.int(2, 5), c = signed(r, 1, 9), xs = follow(a, k, c, 4), which = r.bool(); return Math.abs(xs[3]) > 999 || xs[1] === xs[0] ? null : { q: `The sequence ${xs.map(N).join(', ')} follows the rule ${m('a(n) = pa(n − 1) + q')}. What is ${m(which ? 'p' : 'q')}?`, v: keep({ a, k, c, which: Number(which) }, { xs }), num: which ? k : c } }),
      steps(v) { const xs = list(v, 'xs'), d = [xs[1] - xs[0], xs[2] - xs[1]]; return [`The ${m('q')} is added every time, so it cancels when you compare changes. Only ${m('p')} is left.`, `The first change is ${N(xs[1])} − ${neg(xs[0])} = ${N(d[0])}, and the next is ${N(xs[2])} − ${neg(xs[1])} = ${N(d[1])}.`, `So ${m('p')} is ${N(d[1])} ÷ ${neg(d[0])} = ${v.k}${v.which ? '' : '.'}`, ...(v.which ? [] : [`Now the first pair: ${v.k} × ${xs[0]} = ${v.k * xs[0]}, and it has to reach ${N(xs[1])}.`, `So ${m('q')} is ${N(xs[1])} − ${v.k * xs[0]} = ${N(v.c)}`])] },
      slips(v): Wrong[] { const xs = list(v, 'xs'); return [v.which ? [v.c, `That’s ${m('q')}, the part that’s added.`] : [v.k, `That’s ${m('p')}, what each term is multiplied by.`], [xs[1] - xs[0], 'That’s only the first change. The changes aren’t all the same.'], ...(v.which ? [[frac(xs[1], xs[0]), `That leaves out the ${m('q')}. Compare changes to be rid of it.`] as Wrong] : [[-v.c, 'Check the sign.'] as Wrong])] },
    },
  ])

export const SEQUENCE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s15.01': S1501, 'ma.s15.02': S1502, 'ma.s15.03': S1503, 'ma.s15.04': S1504, 'ma.s15.05': S1505, 'ma.s15.06': S1506, 'ma.s15.07': S1507 }

