// 13.02 Compound and continuous interest: money that earns interest on its
// interest, once a year, many times a year, or without a stop. Every account,
// loan and rate here is made up, with rates like real ones. A rounded answer
// comes from logs and powers of e worked out to thirty places.

import { as, cash, fr, hundredths, m, Q, S, sol, usd, type Frame, type Rng, type Solved } from './kit.ts'
import { about, exp, frac, ln, rounded, toRound, type Frac } from '../later/fun/kit.ts'
import { fmul, fsub as minus } from '../../frac.ts'

type V = Record<string, number>
const draw = (f: (r: Rng) => V | null): Frame['pick'] => (r) => f(r)
/** A percent as a decimal: 4 is "0.04", and 104 is "1.04". */
const dec = (p: number): string => S(hundredths(p))

// ---------- once a year, exactly ----------

/** a dollars at p% for n years, in cents, or null when it isn't a whole number of them. */
function grown(a: number, p: number, n: number): number | null {
  const top = BigInt(a) * 100n * BigInt(100 + p) ** BigInt(n), low = 100n ** BigInt(n)
  return top % low ? null : Number(top / low)
}
const by = (a: number, p: number, n: number): number => { const c = grown(a, p, n); if (c === null) throw new Error('not whole cents'); return c }
const plan = (a: readonly [number, number, number], p: readonly number[], n: readonly number[]): Frame['pick'] => draw((r) => { const v = { a: r.int(a[0], a[1]) * a[2], p: r.pick(p), n: r.pick(n) }; return grown(v.a, v.p, v.n) === null ? null : v })
/** The lines that grow it, one step at a time. */
const climb = (v: V, step: string): string[] => Array.from({ length: v.n }, (_, i) => `After ${step} ${i + 1}: ${usd(by(v.a, v.p, i))} × ${dec(100 + v.p)} = ${usd(by(v.a, v.p, i + 1))}`)
const total = (v: V, why: string, step = 'year'): Solved => {
  const z = by(v.a, v.p, v.n)
  return cash(z, [`${why} Keeping 100% and adding ${v.p}% is multiplying by ${dec(100 + v.p)}.`, ...climb(v, step)].map((t, i, all) => (i && i < all.length - 1 ? `${t}.` : t)), [
    [v.a * (100 + v.p * v.n), `That adds the same ${usd(v.a * v.p)} every ${step}. After the first ${step}, the interest earns interest too.`], [by(v.a, v.p, v.n - 1), `That’s after ${v.n - 1 === 1 ? `one ${step}` : `${v.n - 1} ${step}s`}. Multiply once more.`], [z - v.a * 100, 'That’s only the interest. The question asks for all of it.'],
  ])
}

const YEARLY: Frame[] = as('once a year', [
  fr('savings', '12', plan([2, 20, 100], [2, 3, 4, 5, 6], [2]), (v) => `${v.who} puts ${usd(v.a * 100)} in a savings account that pays ${v.p}% interest, compounded once a year.`, (v) => `How much is in the account after ${v.n} years, in dollars?`, (v) => total(v, 'Each year’s interest is a part of everything in the account.')),
  fr('oven', '12', plan([3, 25, 100], [6, 8, 9, 10, 12], [2]), (v) => `A bakery borrows ${usd(v.a * 100)} for an oven, at ${v.p}% interest compounded once a year. It pays nothing back until the end.`, (v) => `How much does the bakery owe after ${v.n} years, in dollars?`, (v) => total(v, 'Each year’s interest is a part of everything that’s owed.')),
  fr('prize', '12', plan([1, 9, 1000], [10, 20], [3]), (v) => `A school club wins ${usd(v.a * 100)} and invests it. In a very good stretch it grows by ${v.p}% every year, and the club leaves it all in.`, (v) => `How much is it worth after ${v.n} years, in dollars?`, (v) => total(v, 'It grows by a part of all that’s there.')),
  fr('bond', '12', plan([1, 8, 500], [2, 4, 6], [2]), (v) => `A town sells bonds to pay for a bridge. A bond costs ${usd(v.a * 100)}, and ${v.p}% interest is added to its value at the end of every year.`, (v) => `What is one bond worth after ${v.n} years, in dollars?`, (v) => total(v, 'The interest joins the value, so the next interest is a part of a bigger number.')),
  fr('late', '12', plan([1, 9, 100], [1, 2, 3], [2]), (v) => `A repair shop adds ${v.p}% to whatever is still owed at the end of each month. ${v.who} leaves a bill of ${usd(v.a * 100)} unpaid.`, (v) => `How much is owed after ${v.n} months, in dollars?`, (v) => total(v, 'The second charge is a part of what’s owed by then, the first charge included.', 'month')),
  fr('library', '12', plan([2, 9, 8000], [5], [3]), (v) => `A library is given ${usd(v.a * 100)} and spends none of it. The money earns ${v.p}% a year, and the interest stays in the account.`, (v) => `How much does the library have after ${v.n} years, in dollars?`, (v) => total(v, 'With the interest left in, each year’s interest is a part of all of it.')),
  fr('aunt', '12', plan([1, 9, 200], [5, 10], [2]), (v) => `${v.who} borrows ${usd(v.a * 100)} from an aunt to buy a used drum set. They agree on ${v.p}% interest a year, charged on everything owed so far.`, (v) => `How much is owed if it’s all paid back after ${v.n} years, in dollars?`, (v) => total(v, 'The interest is charged on all that’s owed, the earlier interest too.')),
  fr('robots', '1', plan([1, 9, 1000], [10, 20, 50], [3]), (v) => `In a game, a bank adds ${v.p}% to every player’s coins at the end of each round. ${v.who} has ${S(v.a)} coins there and doesn’t touch them.`, (v) => `How many coins are there after ${v.n} rounds?`, (v) => { const z = by(v.a, v.p, v.n) / 100, x = (i: number) => S(hundredths(by(v.a, v.p, i))); return sol(z, [`Each round keeps 100% and adds ${v.p}%, so it multiplies by ${dec(100 + v.p)}.`, `After round 1: ${x(0)} × ${dec(100 + v.p)} = ${x(1)}.`, `After round 2: ${x(1)} × ${dec(100 + v.p)} = ${x(2)}.`, `After round 3: ${x(2)} × ${dec(100 + v.p)} = ${x(3)}`], [[v.a + (v.a * v.p * v.n) / 100, 'That adds the same number every round. The bank adds a part of all that’s there, so it adds more each time.'], [by(v.a, v.p, v.n - 1) / 100, 'That’s after two rounds. Multiply once more.']]) }),
])

// ---------- the interest itself ----------

const plain = (v: V): number => v.a * v.p // a year's interest on the start, in cents
const INTEREST: Frame[] = as('interest on interest', [
  fr('second', '12', plan([2, 20, 100], [2, 3, 4, 5, 6, 8], [2]), (v) => `An account opens with ${usd(v.a * 100)} and pays ${v.p}% interest, compounded once a year. Nothing goes in or out after that.`, () => 'How much interest does it earn in the second year alone, in dollars?', (v) => { const one = by(v.a, v.p, 1); return cash(by(v.a, v.p, 2) - one, [`The first year adds ${dec(v.p)} × ${usd(v.a * 100)} = ${usd(plain(v))}, which makes ${usd(one)}.`, `The second year’s interest is a part of all of that: ${dec(v.p)} × ${usd(one)} = ${usd(by(v.a, v.p, 2) - one)}`], [[plain(v), 'That’s the first year’s. By the second year, there’s more in the account.'], [by(v.a, v.p, 2) - v.a * 100, 'That’s both years together.']]) }),
  fr('extra', '12', plan([2, 20, 100], [3, 4, 5, 6, 10], [2]), (v) => `${v.who} has ${usd(v.a * 100)} to save for 2 years. One bank pays ${v.p}% simple interest a year, on the start alone, and another pays ${v.p}% compounded once a year.`, () => 'How much more does the second bank pay, in dollars?', (v) => { const more = by(v.a, v.p, 2) - v.a * 100 - 2 * plain(v); return cash(more, [`In the first year both pay the same: ${dec(v.p)} × ${usd(v.a * 100)} = ${usd(plain(v))}.`, `In the second year they both pay that again. The second bank also pays interest on the first year’s interest.`, `That’s ${dec(v.p)} × ${usd(plain(v))} = ${usd(more)}`], [[by(v.a, v.p, 2) - v.a * 100, 'That’s all the interest from the second bank. Compare it with the first bank’s.'], [plain(v), 'That’s one year’s interest at either bank.']]) }),
  fr('earned', '12', plan([2, 16, 100], [2, 4, 5, 10], [2]), (v) => `${v.who} saves ${usd(v.a * 100)} for a trip that’s two years away. The account pays ${v.p}% interest, compounded once a year.`, () => 'How much of what’s there at the end is interest, in dollars?', (v) => { const z = by(v.a, v.p, 2); return cash(z - v.a * 100, [`Multiply by ${dec(100 + v.p)} for each year: ${usd(v.a * 100)}, then ${usd(by(v.a, v.p, 1))}, then ${usd(z)}.`, `Take away what was put in: ${usd(z)} − ${usd(v.a * 100)} = ${usd(z - v.a * 100)}`], [[2 * plain(v), 'That pays interest only on the start. The second year pays interest on the first year’s interest too.'], [z, 'That’s everything. Take away what was put in.'], [plain(v), 'That’s only the first year’s.']]) }),
  fr('truck', '12', plan([2, 9, 1000], [6, 7, 8, 9], [2]), (v) => `A farm borrows ${usd(v.a * 100)} for a used truck at ${v.p}% interest, compounded once a year. It pays everything back at once after two years.`, () => 'How much does the farm pay beyond what it borrowed, in dollars?', (v) => { const z = by(v.a, v.p, 2); return cash(z - v.a * 100, [`What’s owed is multiplied by ${dec(100 + v.p)} each year: ${usd(v.a * 100)}, then ${usd(by(v.a, v.p, 1))}, then ${usd(z)}.`, `Beyond what it borrowed, that’s ${usd(z)} − ${usd(v.a * 100)} = ${usd(z - v.a * 100)}`], [[2 * plain(v), 'The second year charges interest on the first year’s interest too.'], [z, 'That’s all that’s paid back. Take away what was borrowed.'], [plain(v), 'That’s only the first year’s.']]) }),
  fr('spend', '12', plan([2, 20, 100], [4, 5, 6, 10], [2]), (v) => `${v.who} and ${v.pal} each put ${usd(v.a * 100)} in an account that pays ${v.p}% a year. After one year ${v.who} takes out the interest, and ${v.pal} leaves it in.`, () => 'How much more interest does the second year pay the one who left it in, in dollars?', (v) => { const more = by(v.a, v.p, 2) - by(v.a, v.p, 1) - plain(v); return cash(more, [`The one who took it out is back to ${usd(v.a * 100)}. The other has the first year’s interest in the account as well: ${dec(v.p)} × ${usd(v.a * 100)} = ${usd(plain(v))}.`, `So the difference is the interest on that: ${dec(v.p)} × ${usd(plain(v))} = ${usd(more)}`], [[plain(v), 'That’s how much more is in the account. Now find a year’s interest on it.'], [by(v.a, v.p, 2) - by(v.a, v.p, 1), 'That’s all the interest the second year pays. Only a part of it is extra.']]) }),
  fr('third', '12', plan([1, 9, 1000], [10, 20], [3]), (v) => `An investment of ${usd(v.a * 100)} grows by ${v.p}% every year, and all of the growth stays in.`, () => 'How much does it grow in the third year alone, in dollars?', (v) => { const [one, two, z] = [1, 2, 3].map((n) => by(v.a, v.p, n)); return cash(z - two, [`Multiply by ${dec(100 + v.p)} for each of the first two years: ${usd(v.a * 100)}, then ${usd(one)}, then ${usd(two)}.`, `The third year adds ${v.p}% of that: ${dec(v.p)} × ${usd(two)} = ${usd(z - two)}`], [[plain(v), 'That’s the first year’s. Each year adds a part of a bigger number.'], [two - one, 'That’s the second year’s.'], [z - v.a * 100, 'That’s all three years together.']]) }),
  fr('card', '12', plan([2, 12, 100], [1, 2], [2]), (v) => `A credit card charges ${v.p}% a month on everything that’s owed. ${v.who} owes ${usd(v.a * 100)}, buys nothing more and pays nothing for two months.`, () => 'How much interest is charged in the second month, in dollars?', (v) => { const one = by(v.a, v.p, 1); return cash(by(v.a, v.p, 2) - one, [`After the first month, ${usd(v.a * 100)} × ${dec(100 + v.p)} = ${usd(one)} is owed.`, `The second month charges ${v.p}% of that: ${dec(v.p)} × ${usd(one)} = ${usd(by(v.a, v.p, 2) - one)}`], [[plain(v), 'That’s the first month’s. By then the first month’s interest is owed too.'], [by(v.a, v.p, 2) - v.a * 100, 'That’s both months together.']]) }),
])

// ---------- more than once a year, and without a stop ----------

/** a dollars, p tenths of a percent a year, split over k parts of a year, for n years. */
const often = (a: number, p: number, k: number, n: number): Frac => fmul(frac(a), exp(fmul(frac(k * n), ln(frac(1000 * k + p, 1000 * k)))))
/** The same without a stop. */
const nonstop = (a: number, p: number, n: number): Frac => fmul(frac(a), exp(frac(p * n, 1000)))
/** An amount to the nearest cent, when it doesn't sit near a half and shows both its places. */
const settled = (f: Frac): boolean => { const x = toRound(f, 2); return !!x && !x.shown.endsWith('0') }
const near = (f: Frac, steps: string[], slips: readonly (readonly [Frac, string])[]): Solved => ({ value: rounded(f, 2), money: true, raw: rounded(f, 8), steps: [...steps, `That’s about ${about(f, 4)}, which is $${about(f, 2)}`], slips: slips.map(([x, note]) => [rounded(x, 2), note]) })
/** Tenths of a percent as a percent, "4.5", and as a decimal, "0.045". */
const pc = (p: number): string => (p % 10 ? `${Math.floor(p / 10)}.${p % 10}` : `${p / 10}`)
const rate = (p: number): string => `0.${String(p).padStart(3, '0')}`.replace(/0+$/, '')
/** One part of a year's rate, when it comes out in a few places: 0.06 over 12 is "0.005". */
const part = (p: number, k: number): string => { const t = 10_000_000 * p / (1000 * k); return `0.${String(Math.round(t)).padStart(7, '0')}`.replace(/0+$/, '') }
const splits = (k: number, a: readonly [number, number, number], p: readonly number[], n: readonly [number, number]): Frame['pick'] => draw((r) => { const v = { a: r.int(a[0], a[1]) * a[2], p: r.pick(p), n: r.int(...n), k }; return settled(often(v.a, v.p, v.k, v.n)) ? v : null })
const NAMES: Record<number, string> = { 2: 'half years', 4: 'quarters', 12: 'months', 365: 'days' }
const split = (v: V): Solved => {
  const f = often(v.a, v.p, v.k, v.n), exact = v.k !== 365, one = exact ? `1${part(v.p, v.k).slice(1)}` : `1 + ${rate(v.p)}/365`
  return near(f, [exact ? `The year’s rate is split over ${v.k} ${NAMES[v.k]}: ${rate(v.p)} ÷ ${v.k} = ${part(v.p, v.k)} each time.` : `The year’s rate is split over 365 days: ${m(`${rate(v.p)}/365`)} each day.`, `It’s added ${v.k} × ${v.n} = ${S(v.k * v.n)} times, and each time multiplies by ${m(one)}.`, `So there’s ${m(`${v.a}(${one})^${v.k * v.n}`)} dollars.`], [
    [often(v.a, v.p, 1, v.n), 'That’s for interest once a year. Split the rate, and multiply more often.'], [often(v.a, v.p, v.k, 1), 'That’s after one year.'], [fmul(frac(v.a), frac(1000 + v.p * v.n, 1000)), 'That’s simple interest. Here the interest earns interest too.'], [fmul(frac(v.a), exp(fmul(frac(v.n), ln(frac(1000 * v.k + v.p, 1000 * v.k))))), `It’s added ${v.k} times a year, so the exponent is ${v.k} times the years.`],
  ])
}
const OFTEN: Frame[] = as('more than once a year', [
  fr('monthly', '23', splits(12, [5, 40, 100], [30, 48, 60, 36], [2, 8]), (v) => `${v.who} puts ${usd(v.a * 100)} in an account. It pays ${pc(v.p)}% interest a year, compounded monthly. Use a calculator.`, (v) => `How much is there after ${v.n} years, in dollars to the nearest cent?`, split, [14, 19, (x, v) => `${v.who} is ${x} years old.`, 1]),
  fr('quarters', '23', splits(4, [5, 40, 100], [20, 30, 40, 50, 60], [2, 9]), (v) => `A credit union pays ${pc(v.p)}% interest a year, compounded every quarter of a year. ${v.who} deposits ${usd(v.a * 100)} there. Use a calculator.`, (v) => `How much has it grown to after ${v.n} years, in dollars to the nearest cent?`, split, [2, 9, (x) => `The credit union has ${x} branches.`, 1]),
  fr('halves', '23', splits(2, [2, 30, 500], [30, 40, 50, 60, 70], [3, 10]), (v) => `A city needs ${usd(v.a * 100)} for a park and borrows it at ${pc(v.p)}% interest a year, compounded twice a year. Nothing is paid until the end. Use a calculator.`, (v) => `How much does the city owe after ${v.n} years, in dollars to the nearest cent?`, split),
  fr('daily', '23', splits(365, [5, 40, 100], [20, 30, 40, 45], [2, 6]), (v) => `An online bank pays ${pc(v.p)}% interest a year, compounded 365 times a year. ${v.who} saves ${usd(v.a * 100)} there and adds no more. Use a calculator.`, (v) => `How much is saved after ${v.n} years, in dollars to the nearest cent?`, split),
  fr('unpaid', '23', splits(12, [4, 25, 100], [180, 240, 120, 150], [1, 2]), (v) => `A credit card charges ${pc(v.p)}% interest a year, compounded monthly. ${v.who} owes ${usd(v.a * 100)}, and lets it sit without paying. Use a calculator.`, (v) => `How much is owed after ${v.n === 1 ? 'one year' : `${v.n} years`}, in dollars to the nearest cent?`, (v) => { const s = split(v); return v.n === 1 ? { ...s, slips: s.slips.filter((_, i) => i !== 1) } : s }, [2, 9, (x) => `The card is ${x} years old.`, 1]),
])

const flow = (a: readonly [number, number, number], p: readonly number[], n: readonly [number, number]): Frame['pick'] => draw((r) => { const v = { a: r.int(a[0], a[1]) * a[2], p: r.pick(p), n: r.int(...n) }; return settled(nonstop(v.a, v.p, v.n)) ? v : null })
const smooth = (v: V): Solved => near(nonstop(v.a, v.p, v.n), ['Continuous compounding uses e. The exponent is the rate as a decimal, times the years.', `That’s ${rate(v.p)} × ${v.n} = ${S({ n: BigInt(v.p * v.n), s: 3 })}.`, `So there’s ${m(`${v.a}e^${S({ n: BigInt(v.p * v.n), s: 3 })}`)} dollars.`], [
  [often(v.a, v.p, 1, v.n), 'That’s for interest once a year. For continuous interest, use e.'], [fmul(frac(v.a), frac(1000 + v.p * v.n, 1000)), 'That’s simple interest. Here the interest earns interest all the time.'], [nonstop(v.a, v.p, 1), 'That’s after one year. The years go into the exponent too.'],
])
const NONSTOP: Frame[] = as('without a stop', [
  fr('flow', '23', flow([5, 40, 100], [20, 30, 40, 50, 60], [2, 10]), (v) => `An account pays ${pc(v.p)}% interest a year, compounded continuously. ${v.who} opens it with ${usd(v.a * 100)}. Use a calculator.`, (v) => `How much is in it after ${v.n} years, in dollars to the nearest cent?`, smooth, [2, 9, (x, v) => `${v.who} has ${x} other accounts.`, 1]),
  fr('grant', '23', flow([2, 20, 1000], [25, 35, 45, 55], [2, 8]), (v) => `A museum invests a gift of ${usd(v.a * 100)}. It earns ${pc(v.p)}% a year, compounded continuously, and none is spent. Use a calculator.`, (v) => `How much has the gift become after ${v.n} years, in dollars to the nearest cent?`, smooth, [20, 90, (x) => `The museum has ${x} rooms.`, 1]),
  fr('owe', '23', flow([5, 30, 100], [60, 70, 80, 90], [2, 5]), (v) => `${v.who} borrows ${usd(v.a * 100)} at ${pc(v.p)}% interest a year, compounded continuously. It’s all paid back at once. Use a calculator.`, (v) => `How much is paid back after ${v.n} years, in dollars to the nearest cent?`, smooth),
  fr('gap', '23', draw((r) => { const v = { a: r.int(2, 20) * 1000, p: r.pick([30, 40, 50, 60]), n: r.int(5, 12) }, f = minus(nonstop(v.a, v.p, v.n), often(v.a, v.p, 1, v.n)); return settled(f) ? v : null }), (v) => `Two banks each pay ${pc(v.p)}% interest a year, the first compounded once a year and the second compounded continuously. A family has ${usd(v.a * 100)} to save. Use a calculator.`, (v) => `How much more does the second bank give after ${v.n} years, in dollars to the nearest cent?`, (v) => { const [x, y] = [often(v.a, v.p, 1, v.n), nonstop(v.a, v.p, v.n)], f = minus(y, x); return near(f, [`Once a year multiplies by 1${rate(v.p).slice(1)} every year: ${m(`${v.a}(1${rate(v.p).slice(1)})^${v.n}`)} is about ${about(x, 4)}.`, `Continuous compounding uses e: ${m(`${v.a}e^${S({ n: BigInt(v.p * v.n), s: 3 })}`)} is about ${about(y, 4)}.`, 'Take the first from the second.'], [[y, 'That’s all that the second bank gives. Take away what the first one gives.'], [x, 'That’s what the first bank gives.']]) }),
])

// ---------- how long ----------

const times = (p: number, n: number): Frac => exp(fmul(frac(n), ln(frac(100 + p, 100))))
const num = (f: Frac): number => Number((f.p * 1_000_000_000n) / f.q) / 1e9
/** The first whole number of years after which it's more than so many times as much. */
const first = (p: number, x: number): number => { let n = 0; while (num(times(p, n)) < x) n++; return n }
/** Not so close to a whole year that rounding could change it. */
const clear = (p: number, x: number): boolean => { const n = first(p, x); return num(times(p, n)) / x > 1.004 && num(times(p, n - 1)) / x < 0.996 }
/** `x` is how many times as much, in hundredths. */
const wait = (p: number, x: number, step: string, slips: Solved['slips'] = []): Solved => { const n = first(p, x / 100); return sol(n, [`Each ${step} multiplies it by ${dec(100 + p)}. So find the first whole power of ${dec(100 + p)} that’s more than ${dec(x)}.`, `${m(`${dec(100 + p)}^${n - 1}`)} is about ${about(times(p, n - 1), 3)}, which isn’t enough.`, `${m(`${dec(100 + p)}^${n}`)} is about ${about(times(p, n), 3)}, so it takes ${n}`], [[n - 1, `After ${n - 1} it’s still a little short. Try one more.`], [Math.ceil((x - 100) / p), 'That adds the same amount every time. The interest earns interest too, so it takes less time.'], [n + 1, 'It’s there one sooner.'], ...slips]) }
const LONG: Frame[] = as('how long', [
  fr('double', '3', draw((r) => { const v = { a: r.int(2, 20) * 100, p: r.int(3, 12) }; return clear(v.p, 2) ? v : null }), (v) => `${v.who} invests ${usd(v.a * 100)} at ${v.p}% interest, compounded once a year. Use a calculator.`, () => 'After how many whole years is it first worth more than twice as much?', (v) => wait(v.p, 200, 'year', [[Q(200, v.p), 'That divides 200% by the rate. Interest doesn’t add up in a line.']])),
  fr('goal', '3', draw((r) => { const a = r.int(4, 20) * 100, k = r.pick([125, 150, 140, 160]), p = r.int(3, 9); return clear(p, k / 100) && Math.ceil((k - 100) / p) !== first(p, k / 100) ? { a, p, k, z: (a * k) / 100 } : null }), (v) => `${v.who} has ${usd(v.a * 100)} saved at ${v.p}% interest, compounded once a year, and wants ${usd(v.z * 100)} for a trip. Use a calculator.`, () => 'After how many whole years is there first more than enough?', (v) => { const s = wait(v.p, v.k, 'year'); return { ...s, steps: [`The trip takes ${S(v.z)} ÷ ${S(v.a)} = ${dec(v.k)} times what’s there.`, ...s.steps] } }, [2, 9, (x) => `The trip is for ${x} people.`, 1]),
  fr('triple', '3', draw((r) => { const v = { a: r.int(1, 9) * 1000, p: r.int(6, 15) }; return clear(v.p, 3) ? v : null }), (v) => `A loan of ${usd(v.a * 100)} charges ${v.p}% interest, compounded once a year, and nobody pays any of it back. Use a calculator.`, () => 'After how many whole years is more than three times as much owed?', (v) => wait(v.p, 300, 'year', [[Q(300, v.p), 'That divides 300% by the rate. Interest doesn’t add up in a line.']])),
  fr('months', '3', draw((r) => { const v = { a: r.int(3, 20) * 100, p: r.pick([2, 3]), k: r.pick([125, 150]) }; return clear(v.p, v.k / 100) && Math.ceil((v.k - 100) / v.p) !== first(v.p, v.k / 100) ? { ...v, z: (v.a * v.k) / 100 } : null }), (v) => `A store card adds ${v.p}% interest every month to whatever is owed. ${v.who} owes ${usd(v.a * 100)} and pays nothing. Use a calculator.`, (v) => `After how many whole months is more than ${usd(v.z * 100)} owed?`, (v) => { const s = wait(v.p, v.k, 'month'); return { ...s, steps: [`That’s ${S(v.z)} ÷ ${S(v.a)} = ${dec(v.k)} times what’s owed now.`, ...s.steps] } }, [2, 9, (x) => `The store has ${x} floors.`, 1]),
])

// ---------- back to the start ----------

const back = (v: V, what: string): Solved => { const z = by(v.a, v.p, 2); return sol(v.a, [`Two years multiply ${what} by ${dec(100 + v.p)} twice. To go back, divide by it twice.`, `One year back: ${S(hundredths(z))} ÷ ${dec(100 + v.p)} = ${S(hundredths(by(v.a, v.p, 1)))}.`, `Two years back: ${S(hundredths(by(v.a, v.p, 1)))} ÷ ${dec(100 + v.p)} = ${S(v.a)}`], [[Q(by(v.a, v.p, 1), 100), 'That’s one year back. Go back one more.'], [cut(z, 100 - 2 * v.p), `Taking off ${v.p}% isn’t undoing it, since it’s ${v.p}% of a bigger number. Divide by ${dec(100 + v.p)}.`], [cut(cut100(z, v.p), 100 - v.p), `Taking off ${v.p}% isn’t undoing it. Divide by ${dec(100 + v.p)}.`]]) }
/** So many percent of an amount in cents, in dollars. */
const cut = (c: number, p: number): Frac => frac(Math.round(c * p), 10_000)
const cut100 = (c: number, p: number): number => Math.round((c * (100 - p)) / 100)
const root = (v: V, what: string): Solved => { const z = by(v.a, v.p, 2); return sol(v.p, [`Over the 2 years, ${what} was multiplied by ${S(hundredths(z))} ÷ ${S(v.a)} = ${S({ n: BigInt((100 + v.p) ** 2), s: 4 })}.`, `Two years multiply by the same number twice, so take the square root: ${dec(100 + v.p)}.`, `That keeps 100% and adds ${v.p}%, so the rate is ${v.p}`], [[Q(z - 100 * v.a, 2 * v.a), 'That shares the growth equally. The second year earned interest on the first year’s, so the rate is a little less.'], [Q(z - 100 * v.a, v.a), 'That’s the growth over both years. Find what one year does.'], [100 + v.p, 'Take away the 100% that was there before.']]) }
const START: Frame[] = as('back to the start', [
  fr('college', '3', plan([5, 60, 100], [2, 3, 4, 5, 6], [2]), (v) => `${v.who} wants to have ${usd(by(v.a, v.p, 2))} in two years. An account pays ${v.p}% interest, compounded once a year.`, () => 'How much has to go in now, in dollars?', (v) => back(v, 'what goes in')),
  fr('was', '3', plan([5, 60, 100], [6, 7, 8, 9, 10], [2]), (v) => `A small business paid off a loan with one payment of ${usd(by(v.a, v.p, 2))}. It had run for two years at ${v.p}% interest, compounded once a year.`, () => 'How much did the business borrow, in dollars?', (v) => back(v, 'the loan'), [3, 12, (x) => `The business has ${x} workers.`, 1]),
  fr('rate', '3', plan([2, 30, 100], [2, 3, 4, 5, 6, 8, 10], [2]), (v) => `Interest on an account is compounded once a year. In two years it grew from ${usd(v.a * 100)} to ${usd(by(v.a, v.p, 2))}, with nothing put in or taken out.`, () => 'What percent interest does it pay a year?', (v) => root(v, 'the money')),
  fr('charge', '3', plan([2, 9, 500], [10, 20, 30], [2]), (v) => `A lender charges interest once a year on all that’s owed. A loan of ${usd(v.a * 100)} came to ${usd(by(v.a, v.p, 2))} after two years without a payment.`, () => 'What percent interest does the lender charge a year?', (v) => root(v, 'the loan'), [3, 30, (x) => `The lender has been in business for ${x} years.`, 1]),
])

export const S1302: readonly Frame[] = [...YEARLY, ...INTEREST, ...OFTEN, ...NONSTOP, ...LONG, ...START]
