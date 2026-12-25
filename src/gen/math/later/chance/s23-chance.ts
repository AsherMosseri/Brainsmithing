// Strand 23, first part: how likely something is. One pick, results of trying
// it, two stages in a tree, picks with and without putting back, what's known
// already, "or", "not", and a point picked at random in a shape. Every question
// says what makes the chances equal and whether anything is put back.

import type { Branch, Shape, Target, Tree, Venn } from '../../../../diagram/types.ts'
import {
  again, Cap, choose, cut, faces, frac, h, low, LOWEST, mix, range, S, scaled, skill, some, someOf, total, until, wd, wholePercent, words,
  type Frac, type FullMaker, type R, type Vals, type Wrong,
} from './kit.ts'

const COLORS = ['red', 'blue', 'green', 'yellow', 'white', 'purple'] as const
const colors = (r: R, k: number): string[] => r.shuffle(COLORS).slice(0, k)
/** Marbles by color: how many of each. The words for them are kept as params too. */
const bag = (r: R, k: number, lo: number, hi: number): { ns: number[]; cs: string[] } => ({ ns: range(k).map(() => r.int(lo, hi)), cs: colors(r, k) })
const ONE = 'One is picked at random.'
const text = (v: Vals, k: string): string => String((v as Readonly<Record<string, unknown>>)[k])
/** Params take text as well as numbers. */
const with_ = (nums: Record<string, number>, names: Record<string, string> = {}): Vals => ({ ...nums, ...names }) as unknown as Vals

// ---------- 23.01 Simple probability ----------

/** Cards numbered 1 to n: a rule for the ones wanted, in words, and which they are. */
const RULES: readonly { says: string; ok: (x: number) => boolean }[] = [
  { says: 'an even number', ok: (x) => x % 2 === 0 }, { says: 'an odd number', ok: (x) => x % 2 === 1 }, { says: 'a multiple of 3', ok: (x) => x % 3 === 0 }, { says: 'a multiple of 4', ok: (x) => x % 4 === 0 }, { says: 'a multiple of 5', ok: (x) => x % 5 === 0 },
  { says: 'a prime number', ok: (x) => x > 1 && range(Math.max(0, x - 2), 2).every((k) => x % k) }, { says: 'a two-digit number', ok: (x) => x > 9 }, { says: 'a square number', ok: (x) => Number.isInteger(Math.sqrt(x)) },
]
const ruled = (n: number, i: number): number[] => range(n, 1).filter(RULES[i].ok)
const S2301 = skill('ma.s23.01',
  'Saying how likely something is, as a number.',
  'When every outcome is equally likely, a probability is a fraction: how many outcomes you want, over how many there are in all. It’s 0 for something that can’t happen and 1 for something that must. The chance that it doesn’t happen is what’s left out of 1.',
  [
    {
      kind: 'one color', at: [5, 0, 0], told: true, same: (v) => ['bag', v.want, v.all],
      make: (r) => until(() => { const { ns, cs } = bag(r, 3, 1, 9), all = total(ns); return ns[0] * 3 === all ? null : { q: `A bag has ${mix(ns.map((n, i) => [n, cs[i]]))} marbles. ${ONE} What is the probability that it’s ${cs[0]}${LOWEST}`, v: with_({ want: ns[0], all }, { c: cs[0], add: ns.join(' + ') }), frac: frac(ns[0], all) } }),
      steps: (v) => [`Count everything in the bag: ${text(v, 'add')} = ${v.all}.`, `${v.want} of them ${v.want === 1 ? 'is' : 'are'} ${text(v, 'c')}, so it’s ${v.want} out of ${v.all}: ${cut(v.want, v.all)}`],
      slips: (v): Wrong[] => [[frac(v.want, v.all - v.want), `That compares ${text(v, 'c')} with the rest. The bottom is all of them, the ${text(v, 'c')} ones too.`], [frac(1, 3), 'The three colors aren’t equally likely. Count the marbles, not the colors.'], [frac(1, v.all), 'That’s for one particular marble. Count all of that color.'], [frac(v.all - v.want, v.all), 'That’s the chance of any other color.']],
    },
    {
      kind: 'spinner', at: [5, 0, 0],
      make: (r) => until(() => { const n = r.pick([5, 6, 8, 9, 10]), ls = range(n).map(() => r.pick(['A', 'B', 'C'])), k = ls.filter((x) => x === 'A').length; return k < 1 || k > n - 2 || new Set(ls).size < 3 || ls.some((x, i) => x === ls[(i + 1) % n]) ? null : { q: `The spinner is fair. What is the probability that it lands on A${LOWEST}`, v: { k, n }, fig: { kind: 'spinner', parts: ls.map((x) => [360 / n, x]) }, frac: frac(k, n) } }),
      steps: (v) => [`The parts are all the same size, so count them: ${v.n} in all.`, `${Cap(wd(v.k))} of them ${v.k === 1 ? 'is' : 'are'} marked A: ${cut(v.k, v.n)}`],
      slips: (v) => [[frac(v.k, v.n - v.k), 'The bottom is all the parts, the ones marked A too.'], [frac(1, 3), 'The three letters don’t have equal shares. Count the parts.'], [frac(v.n - v.k, v.n), 'That’s the chance that it lands somewhere else.']],
    },
    {
      kind: 'from 0 to 1', at: [4, 0, 0], told: true,
      make(r) {
        const [n, thing] = r.pick([[10, 'cards numbered 1 to 10'], [20, 'cards numbered 1 to 20'], [5, 'cards numbered 1 to 5'], [4, 'cards numbered 1 to 4']] as const), lim = r.pick([0, 0, n, n, r.int(1, n - 1), r.int(1, n - 1)]), more = r.bool(), k = more ? n - lim : lim
        return { q: `There are ${thing}. ${ONE} What is the probability that its number is ${more ? `more than ${lim}` : `less than ${lim + 1}`}, as a decimal from 0 to 1?`, v: { n, k, lim, more: Number(more) }, num: scaled((100 * k) / n, 2) }
      },
      steps: (v) => [v.k === 0 ? 'None of the cards fit, so it can’t happen.' : v.k === v.n ? 'Every card fits, so it always happens.' : `${Cap(wd(v.k))} of the ${v.n} cards ${v.k === 1 ? 'fits' : 'fit'}.`, `${v.k} ÷ ${v.n} = ${h((100 * v.k) / v.n)}`],
      slips: (v): Wrong[] => [[v.k, 'That’s how many cards fit. Divide by how many there are.'], [scaled((100 * (v.k + 1)) / v.n, 2), `Check the edge: ${v.more ? `more than ${v.lim} leaves out ${v.lim}` : `less than ${v.lim + 1} leaves out ${v.lim + 1}`}.`], [scaled(100 - (100 * v.k) / v.n, 2), 'That’s the chance that it doesn’t happen.']],
    },
    {
      kind: 'numbered cards', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const n = r.int(8, 30), i = r.int(0, RULES.length - 1), k = ruled(n, i).length; return k < 2 || k === n || (RULES[i].says === 'a two-digit number' && n < 14) ? null : { q: `Cards are numbered 1 to ${n}. ${ONE} What is the probability that it’s ${RULES[i].says}${LOWEST}`, v: { n, i, k }, frac: frac(k, n) } }),
      steps: (v) => { const xs = ruled(v.n, v.i); return [v.i === 6 ? `The two-digit numbers go from 10 to ${v.n}. That’s ${v.n} − 9 = ${v.k} of them.` : xs.length > 10 ? `Count the ones that fit: ${xs.slice(0, 3).join(', ')} and so on up to ${xs.at(-1)}. That’s ${v.k}.` : `The ones that fit: ${words(xs.map(String))}. That’s ${v.k}.`, `There are ${v.n} cards in all: ${cut(v.k, v.n)}`] },
      slips(v): Wrong[] { return [...(v.i === 5 ? [[frac(v.k + 1, v.n), 'That counts 1. A prime has exactly two factors, and 1 has only one.'] as Wrong] : []), ...(v.i === 1 ? [[frac(Math.floor(v.n / 2), v.n), 'With an odd number of cards, there’s one more odd number than even ones.'] as Wrong] : []), [frac(v.k - 1, v.n), 'One that fits is missing. List them in order.'], [frac(v.k + 1, v.n), 'That’s one too many. List them in order.'], [frac(v.k, v.n - v.k), 'The bottom is all the cards, not only the ones that don’t fit.']] },
    },
    {
      kind: 'not that color', at: [0, 5, 0], told: true, same: (v) => ['not', v.not, v.all],
      make: (r) => until(() => { const { ns, cs } = bag(r, 3, 2, 12), all = total(ns); return all < 10 || 2 * ns[0] === all ? null : { q: `A bag has ${mix(ns.map((n, i) => [n, cs[i]]))} marbles. ${ONE} What is the probability that it’s not ${cs[0]}${LOWEST}`, v: with_({ not: all - ns[0], all, c0: ns[0] }, { c: cs[0], add: ns.join(' + '), rest: ns.slice(1).join(' + ') }), frac: frac(all - ns[0], all) } }),
      steps: (v) => [`Count everything: ${text(v, 'add')} = ${v.all}.`, `The ones that aren’t ${text(v, 'c')}: ${text(v, 'rest')} = ${v.not}.`, `${v.not} out of ${v.all}: ${cut(v.not, v.all)}`],
      slips: (v) => [[frac(v.c0, v.all), `That’s the chance that it is ${text(v, 'c')}.`], [frac(v.not, v.c0), 'The bottom is all the marbles.'], [frac(2, 3), 'The colors aren’t equally likely. Count the marbles, not the colors.']],
    },
    {
      kind: 'how many are there', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const b = r.int(3, 8), a = r.int(1, b - 1), k = r.int(2, 8), n = b * k, c = r.pick(COLORS); return low(a, b) !== `${a}/${b}` || n < 12 ? null : { q: `A bag has ${n} marbles. If one is picked at random, the probability that it’s ${c} is ${a}/${b}. How many are not ${c}?`, v: with_({ a, b, n, k }, { c }), num: n - a * k } }),
      steps: (v) => [`${v.a} out of every ${v.b} ${v.a === 1 ? 'is' : 'are'} ${text(v, 'c')}, and ${v.n} is ${v.k} groups of ${v.b}.`, `So ${v.a} × ${v.k} = ${v.a * v.k} are ${text(v, 'c')}.`, `The rest aren’t: ${v.n} − ${v.a * v.k} = ${v.n - v.a * v.k}`],
      slips: (v) => [[v.a * v.k, `That’s how many are ${text(v, 'c')}. The question asks for the others.`], [v.b - v.a, `That’s for a bag of only ${v.b}. This one has ${v.n}.`], [v.n - v.a, `${v.a} is out of every ${v.b}, not out of the whole bag.`]],
    },
    {
      kind: 'how many to add', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const red = r.int(2, 9), other = r.int(6, 20), add = r.int(2, 14), now = red + add, all = now + other, f = frac(now, all); return Number(f.q) > 5 || some(red, 1) || red * Number(f.q) >= (red + other) * Number(f.p) ? null : { q: `A bag has ${red} red and ${other} blue marbles. How many more red ones would make the probability of picking red ${low(now, all)}?`, v: { red, other, add }, num: add } }),
      steps: (v) => { const f = frac(v.red + v.add, v.red + v.add + v.other), p = Number(f.p), q = Number(f.q), each = v.other / (q - p); return [`If red is ${p} out of ${q}, then blue is the other ${q - p} out of ${q}, and there are ${v.other} blue ones.`, q - p === 1 ? `So one share is ${each}, and red needs ${p === 1 ? `the same: ${each}` : `${p} × ${each} = ${v.red + v.add}`}.` : `So one share is ${v.other} ÷ ${q - p} = ${each}, and red needs ${p} × ${each} = ${v.red + v.add}.`, `There are ${v.red} already: ${v.red + v.add} − ${v.red} = ${v.add}`] },
      slips: (v): Wrong[] => { const f = frac(v.red + v.add, v.red + v.add + v.other); return [[v.red + v.add, 'That’s how many red ones there would be. Take away the ones already there.'], [frac(f.p * BigInt(v.red + v.other) - BigInt(v.red) * f.q, f.q), 'Adding red marbles makes the whole bag bigger too, so the bottom changes.']] },
    },
    {
      kind: 'either color', at: [0, 0, 4], told: true, same: (v) => ['either', v.want, v.all],
      make: (r) => until(() => { const { ns, cs } = bag(r, 4, 2, 12), all = total(ns), want = ns[0] + ns[2]; const p = wholePercent(frac(want, all)); return !p ? null : { q: `A bag has ${mix(ns.map((n, i) => [n, cs[i]]))} marbles. ${ONE} What is the probability that it’s ${cs[0]} or ${cs[2]}, as a percent to the nearest whole percent?`, v: with_({ want, all, a: ns[0], b: ns[2] }, { c: cs[0], d: cs[2], add: ns.join(' + ') }), raw: p.raw, places: 0 } }),
      steps: (v) => [`Count everything: ${text(v, 'add')} = ${v.all}.`, `Either color will do: ${v.a} + ${v.b} = ${v.want}.`, `Divide ${v.want} by ${v.all} and turn it into a percent, rounding at the end: ${wholePercent(frac(v.want, v.all))!.shown}`],
      slips: (v): Wrong[] => [...([[v.a, `That’s only ${text(v, 'c')}. Either color counts.`], [v.b, `That’s only ${text(v, 'd')}. Either color counts.`], [v.all - v.want, 'That’s the chance of the other two colors.']] as [number, string][]).flatMap(([n, note]): Wrong[] => { const p = wholePercent(frac(n, v.all)); return p ? [[scaled(Number(p.shown), 0), note]] : [] }), [v.want, 'That’s how many. Compare it with all of them.']],
    },
  ])

// ---------- 23.02 Experimental and theoretical probability ----------

const TRIED = [['A paper cup was tossed', 'times', 'landed on its side', 'tosses'], ['A bottle cap was flipped', 'times', 'landed face up', 'flips'], ['A bent coin was flipped', 'times', 'landed on heads', 'flips'], ['A tack was dropped', 'times', 'landed point up', 'drops'], ['A player tried', 'free throws', 'scored', 'tries'], ['A sensor checked', 'bags', 'beeped', 'checks']] as const
const they = (i: number): string => (i === 4 ? 'They' : 'It')
/** A coin or a die, and one thing it can show: the chance as top over bottom. */
const FAIR = [['A fair coin is flipped', 'heads', 1, 2, 'flips'], ['A fair die is rolled', 'a 4', 1, 6, 'rolls'], ['A fair die is rolled', 'an even number', 3, 6, 'rolls'], ['A fair die is rolled', 'a 5 or a 6', 2, 6, 'rolls'], ['A fair spinner with 5 equal parts, 1 to 5, is spun', 'a 3', 1, 5, 'spins'], ['A fair spinner with 8 equal parts, 1 to 8, is spun', 'a 7 or an 8', 2, 8, 'spins'], ['A fair spinner with 10 equal parts, 1 to 10, is spun', 'a 1, 2 or 3', 3, 10, 'spins']] as const
const LONG = 'With more tries, the results settle closer to the real chance. With few, luck shows more.'
const S2302 = skill('ma.s23.02',
  'Telling what should happen from what did happen.',
  'Theoretical probability comes from counting equally likely outcomes. Experimental probability comes from trying: how many times it happened, over how many tries. They’re rarely the same, but with more and more tries the experimental one settles close to the theoretical one. Either one times the number of tries tells you about how many to expect.',
  [
    {
      kind: 'from results', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, TRIED.length - 1), n = r.pick([20, 25, 40, 50, 80, 200]), k = r.int(3, n - 3), [did, unit, ok] = TRIED[i]; return (100 * k) % n || 2 * k === n ? null : { q: `${did} ${n} ${unit}. ${they(i)} ${ok} ${k} times. What is the experimental probability of that, as a percent?`, v: { i, n, k }, num: (100 * k) / n } }),
      steps: (v) => ['Experimental means from the results: how many times it happened, over how many tries.', `${v.k} ÷ ${v.n} × 100 = ${(100 * v.k) / v.n}`],
      slips: (v): Wrong[] => [[v.k, `That’s how many times. For a percent, compare it with the ${v.n} tries.`], [100 - (100 * v.k) / v.n, 'That’s how often it didn’t happen.'], [frac(100 * v.k, v.n - v.k), 'The bottom is all the tries, not only the other ones.'], [50, 'Two outcomes needn’t be equally likely. Go by the results.']],
    },
    {
      kind: 'how many to expect', at: [5, 0, 0], told: true,
      make(r) { const i = r.int(0, FAIR.length - 1), [did, what, a, b, tries] = FAIR[i], n = b * r.int(5, 40); return { q: `${did} ${S(n)} times. About how many of the ${tries} would you expect to show ${what}?`, v: { i, n, a, b }, num: (n * a) / b } },
      steps: (v) => [`The chance each time is ${cut(v.a, v.b)}.`, `Take that much of ${S(v.n)}: ${low(v.a, v.b)} × ${S(v.n)} = ${S((v.n * v.a) / v.b)}`],
      slips: (v): Wrong[] => [...(v.a > 1 ? [[v.n / v.b, `${Cap(wd(v.a))} of the ${v.b} outcomes count, not one.`] as Wrong] : []), [frac(v.n, 2), 'That would be for something that happens half of the time.'], [v.n - (v.n * v.a) / v.b, 'That’s how many would show something else.']],
    },
    {
      kind: 'more than expected', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, FAIR.length - 1), [did, what, a, b, tries] = FAIR[i], n = b * r.int(6, 30), e = (n * a) / b, off = r.int(2, Math.max(3, Math.round(e / 4))) * (r.bool() ? 1 : -1), k = e + off; return k < 1 ? null : { q: `${did} ${n} times, and ${k} of the ${tries} show ${what}. How many ${off > 0 ? 'more' : 'fewer'} is that than you’d expect?`, v: { i, n, a, b, k, e }, num: Math.abs(off) } }),
      steps: (v) => [`First, how many to expect. The chance each time is ${cut(v.a, v.b)}.`, `${low(v.a, v.b)} × ${v.n} = ${v.e}.`, `Compare with what happened: ${v.k > v.e ? `${v.k} − ${v.e}` : `${v.e} − ${v.k}`} = ${Math.abs(v.k - v.e)}`],
      slips: (v): Wrong[] => [[v.e, 'That’s how many to expect. Now compare it with what happened.'], ...(v.a > 1 ? [[Math.abs(v.k - v.n / v.b), `${Cap(wd(v.a))} of the ${v.b} outcomes count, so expect more.`] as Wrong] : []), [Math.abs(v.n - 2 * v.k), 'That compares it with the other results.']],
    },
    {
      kind: 'from a sample to more', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, TRIED.length - 1), n = r.pick([20, 25, 30, 40, 50, 60, 80]), k = r.int(3, n - 3), more = r.pick([100, 120, 150, 200, 300, 400, 500]), [did, unit, ok, tries] = TRIED[i], e = (k * more) / n; return !Number.isInteger(e) || more % n === 0 && r.bool(0.6) || 2 * k === n ? null : { q: `${did} ${n} ${unit}. ${they(i)} ${ok} ${k} times. At that rate, how many times would it happen in ${more} ${tries}?`, v: { i, n, k, more, e }, num: e } }),
      steps: (v) => [`From the results, the chance is about ${cut(v.k, v.n)}.`, `Take that much of ${v.more}: ${low(v.k, v.n)} × ${v.more} = ${S(v.e)}`],
      slips: (v): Wrong[] => [[v.k + v.more - v.n, 'That adds the extra tries to the count. Multiply by the rate instead.'], [v.more - v.e, 'That’s how many times it wouldn’t happen.'], [frac(v.more, 2), 'Go by the results. They don’t say that it’s half.']],
    },
    {
      kind: 'two sets of tries', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const i = r.int(0, TRIED.length - 1), [did, unit, ok] = TRIED[i], a = r.pick([10, 20, 30, 40, 50]), b = r.pick([50, 60, 70, 80, 90, 100, 120, 150, 160, 180]), j = r.int(2, a - 2), k = r.int(5, b - 5), n = a + b; return a === b || (100 * (j + k)) % n || Math.abs((100 * j) / a - (100 * k) / b) < 8 || Math.abs((100 * j) / a - (100 * k) / b) > 35 ? null : { q: `${did} ${a} ${unit}, and ${they(i).toLowerCase()} ${ok} ${j} times. Then came ${b} more, and it happened ${k} times. What is the experimental probability from all of them, as a percent?`, v: { a, b, j, k, n }, num: (100 * (j + k)) / n } }),
      steps: (v) => ['Put all the tries together first.', `It happened ${v.j} + ${v.k} = ${v.j + v.k} times in ${v.a} + ${v.b} = ${v.n} tries.`, `${v.j + v.k} ÷ ${v.n} × 100 = ${(100 * (v.j + v.k)) / v.n}`],
      slips: (v): Wrong[] => [[frac(100 * v.k, v.b), 'That uses only the second set. Use every try.'], [frac(100 * v.j, v.a), 'That uses only the first set. Use every try.'], [frac(50 * v.j * v.b + 50 * v.k * v.a, v.a * v.b), 'That averages the two percents, but one set has more tries. Add the counts first.']],
    },
    {
      kind: 'random digits', at: [0, 0, 5], told: true,
      make: (r) => until(() => {
        const days = 3, k = r.pick([2, 3, 4]), sets = range(8).map(() => range(days).map(() => r.int(0, 9))), rainy = (s: number[]) => s.filter((x) => x && x <= k).length, least = r.pick([1, 2]), n = sets.filter((s) => rainy(s) >= least).length
        const exact = sets.filter((s) => rainy(s) === least).length
        return n < 2 || n > 7 || n === exact || n === 4 || sets.some((s) => !s[0]) ? null : { q: `Random digits stand for days. ${Cap(words(range(k, 1).map(String)))} mean rain, and the others mean dry. Each set is 3 days: ${sets.map((s) => s.join('')).join(', ')}. What fraction of the sets have at least ${wd(least)} rainy day${least > 1 ? 's' : ''}, in lowest terms?`, v: with_({ k, n, least, exact }, { sets: sets.filter((s) => rainy(s) >= least).map((s) => s.join('')).join(', ') }), frac: frac(n, 8) }
      }),
      steps: (v) => [`A set counts if it has ${v.least === 1 ? 'at least one digit' : 'two or three digits'} from 1 to ${v.k}.`, `These do: ${text(v, 'sets')}. That’s ${v.n}.`, `There are 8 sets: ${cut(v.n, 8)}`],
      slips: (v): Wrong[] => [[frac(v.exact, 8), `That counts only the sets with exactly ${wd(v.least)}. “At least” takes more too.`], [frac(8 - v.n, 8), 'That’s the sets that don’t fit.'], [frac(v.k, 10), 'That’s the chance of rain on one day. Each set is 3 days.']],
    },
    {
      kind: 'more tries', at: [0, 0, 3], tells: true, told: true, same: (_, p) => ['more tries', p.prompt],
      make(r) {
        const i = r.int(0, FAIR.length - 1), [did, what, a, b, tries] = FAIR[i], all = r.pick([[10, 50, 200, 5000], [12, 60, 300, 6000], [20, 80, 400, 8000], [10, 40, 500, 4000], [15, 90, 600, 9000]]), best = all[3]
        return { q: `${did} many times. After how many ${tries} is the share of ${tries} showing ${what} most likely to be very close to ${low(a, b)}?`, v: { i, best }, right: { text: S(best), why: LONG }, wrong: all.slice(0, 3).map((n) => ({ text: S(n), why: `With only ${S(n)}, luck moves the share more than it would with ${S(best)}.` })) }
      },
      steps: (v) => { const [, , a, b] = FAIR[v.i]; return [`The real chance is ${low(a, b)} each time, however many tries there are.`, 'With few tries, one lucky or unlucky one changes the share a lot. With many, it hardly matters.', `So the most tries is the best choice: ${S(v.best)}`] },
    },
  ])

// ---------- 23.03 Tree diagrams and compound events ----------

const MEALS: readonly (readonly [string, readonly string[], readonly string[]])[] = [['meals', ['Soup', 'Salad', 'Wrap'], ['Rice', 'Bread', 'Fruit']], ['outfits', ['Coat', 'Vest', 'Hoodie'], ['Jeans', 'Shorts', 'Skirt']], ['trips', ['Bus', 'Train', 'Bike'], ['Lake', 'Park', 'Zoo']]]
const plain = (names: readonly string[], next?: Branch[]): Branch[] => names.map((n) => (next ? [n, '', next] : [n, '']))
/** Two stages with chances out of small numbers: each second stage can differ. */
const twoStage = (names: readonly [string, string], first: string[], next: string[][]): Tree => ({ kind: 'tree', of: names.map((n, i): Branch => [n, first[i], names.map((m, j): Branch => [m, next[i][j]])]) })
const SUMS = range(13).map((s) => range(6, 1).flatMap((a) => (s - a >= 1 && s - a <= 6 ? [`${a} and ${s - a}`] : [])))
/** What comes first, then what it leads to, and that in words. The last two are how likely it is after each first branch, lowest to highest: rain makes lateness likelier, and wind keeps an outdoor pool closed. */
const LATE = [
  ['Rain', 'Dry', 'Late', 'On time', 'being late, whether or not it rains', [40, 90], [5, 35]],
  ['Traffic', 'Clear', 'Late', 'On time', 'being late, whether or not there’s traffic', [40, 90], [5, 35]],
  ['Train', 'Bus', 'Seat', 'No seat', 'getting a seat, by train or by bus', [10, 90], [10, 90]],
  ['Windy', 'Calm', 'Open', 'Closed', 'an outdoor pool being open, windy or calm', [5, 40], [60, 95]],
] as const
/** The two chances of the same thing, by fives or tens, well apart. */
const after = (r: R, i: number, by: number): [number, number] => until(() => { const [q1, q2] = [LATE[i][5], LATE[i][6]].map(([lo, hi]) => by * r.int(Math.ceil(lo / by), Math.floor(hi / by))); return Math.abs(q1 - q2) < 15 ? null : [q1, q2] })
const S2303 = skill('ma.s23.03',
  'Working out the chances when two things happen, one after the other.',
  'A tree diagram has a branch for everything that can happen, and more branches after each one. A path from start to end is one full outcome. Multiply along a path to get its probability. When more than one path fits, add those paths. The branches from any one point always add to 1.',
  [
    {
      kind: 'one path', at: [5, 0, 0],
      make: (r) => until(() => { const b = r.int(3, 6), a = r.int(1, b - 1), c = r.int(3, 6), d1 = r.int(1, c - 1), d2 = r.int(1, c - 1), i = r.int(0, 1), j = r.int(0, 1), names = ['Red', 'Blue'] as const, p = [a, b - a][i], q = (i ? [d2, c - d2] : [d1, c - d1])[j]; return d1 === d2 ? null : { q: `What is the probability of ${names[i].toLowerCase()} and then ${names[j].toLowerCase()}${LOWEST}`, v: { p, b, q, c, i, j }, fig: twoStage(names, [low(a, b), low(b - a, b)], [[low(d1, c), low(c - d1, c)], [low(d2, c), low(c - d2, c)]]), frac: frac(p * q, b * c) } }),
      steps: (v) => { const [p, b, q, c] = [frac(v.p, v.b), frac(v.q, v.c)].flatMap((f) => [Number(f.p), Number(f.q)]); return [`Follow the path ${v.i ? 'Blue' : 'Red'}, then ${v.j ? 'Blue' : 'Red'}. Its branches say ${p}/${b} and ${q}/${c}.`, `Multiply along the path: ${p}/${b} × ${q}/${c} = ${cut(p * q, b * c)}`] },
      slips: (v): Wrong[] => [[frac(v.p * v.c + v.q * v.b, v.b * v.c), 'That adds the two branches. Along a path, multiply: it’s a part of a part.'], [frac(v.q, v.c), 'That’s only the second branch. The first one has to happen too.'], [frac(v.p, v.b), 'That’s only the first branch. The second one has to happen too.']],
    },
    {
      kind: 'count the ends', at: [4, 0, 0], same: (_, p) => ['ends', JSON.stringify(p.diagram)],
      make: (r) => until(() => { const [what, first, next] = r.pick(MEALS), a = first.slice(0, r.int(2, 3)), b = next.slice(0, r.int(2, 3)), ones = r.shuffle(a), n = a.length * b.length, w = r.pick(b); return r.bool() ? { q: `If each path is equally likely, what is the probability of ${w}${LOWEST}`, v: with_({ n, k: a.length, of: 0 }), fig: { kind: 'tree', of: plain(ones, plain(b)) }, frac: frac(a.length, n) } : { q: `How many different ${what} does the tree show?`, v: with_({ n, a: a.length, b: b.length, of: 1 }), fig: { kind: 'tree', of: plain(ones, plain(b)) }, num: n } }),
      steps: (v) => (v.of ? ['Each path from start to end is one of them, so count the ends on the right.', `${v.a} first branches, each with ${v.b} after it: ${v.a} × ${v.b} = ${v.n}`] : [`There are ${v.n} paths, one for each end on the right.`, `${v.k} of them end that way: ${cut(v.k, v.n)}`]),
      slips: (v): Wrong[] => (v.of ? [[v.a + v.b, 'That adds the two kinds of choice. Each first one can go with every second one.'], [v.a + v.n, 'That counts every branch. Only the ends count.']] : [[frac(1, v.n), 'That’s for one path. More than one ends that way.']]),
    },
    {
      kind: 'two dice', at: [0, 5, 0], told: true,
      make(r) { const s = r.int(3, 11), over = r.pick([0, 0, 1, 2]), sums = over === 1 ? range(13 - s, s) : over === 2 ? range(s - 1, 2) : [s], k = total(sums.map((x) => SUMS[x].length)); return over && (k < 3 || k > 15) ? this.make(r, 2) : { q: `Two fair dice are rolled. What is the probability that they add up to ${s}${over === 1 ? ' or more' : over === 2 ? ' or less' : ''}${LOWEST}`, v: { s, over, k }, frac: frac(k, 36) } },
      steps: (v) => (v.over ? ['Each die has 6 numbers, so there are 6 × 6 = 36 equally likely outcomes.', `Count each sum: ${(v.over === 1 ? range(13 - v.s, v.s) : range(v.s - 1, 2)).map((x) => `${SUMS[x].length} for ${x}`).join(', ')}.`, `That’s ${v.k} in all: ${cut(v.k, 36)}`] : ['Each die has 6 numbers, so there are 6 × 6 = 36 equally likely outcomes.', `These add up to ${v.s}: ${SUMS[v.s].join('; ')}. That’s ${v.k}.`, `${v.k} out of 36: ${cut(v.k, 36)}`]),
      slips: (v): Wrong[] => [...(v.over ? [[frac(v.k - SUMS[v.s].length, 36), `That leaves out ${v.s} itself.`] as Wrong] : [[frac(Math.ceil(v.k / 2), 36), `${Cap(SUMS[v.s][0])} is one outcome, and ${SUMS[v.s].at(-1)} is another. Count both.`] as Wrong, [frac(1, 11), 'The sums from 2 to 12 aren’t equally likely. Count the ways to make each.'] as Wrong]), [frac(v.k, 12), 'Two dice have 6 × 6 outcomes, not 6 + 6.'], [frac(36 - v.k, 36), 'That’s the chance of any other sum.']],
    },
    {
      kind: 'two paths', at: [0, 5, 0],
      make: (r) => until(() => { const b = r.int(3, 6), a = r.int(1, b - 1), c = r.int(3, 6), d1 = r.int(1, c - 1), d2 = r.int(1, c - 1), names = ['Red', 'Blue'] as const, same = r.bool(), t = same ? a * d1 + (b - a) * (c - d2) : a * (c - d1) + (b - a) * d2; return d1 === d2 || !some(t, b * c) ? null : { q: `What is the probability of ${same ? 'the same color twice' : 'one of each color, in either order'}${LOWEST}`, v: { a, b, c, d1, d2, same: Number(same), t }, fig: twoStage(names, [low(a, b), low(b - a, b)], [[low(d1, c), low(c - d1, c)], [low(d2, c), low(c - d2, c)]]), frac: frac(t, b * c) } }),
      steps(v) {
        const paths = v.same ? [[v.a, v.d1, 'Red, Red'], [v.b - v.a, v.c - v.d2, 'Blue, Blue']] as const : [[v.a, v.c - v.d1, 'Red, Blue'], [v.b - v.a, v.d2, 'Blue, Red']] as const
        const line = (p: number, q: number) => `${low(p, v.b)} × ${low(q, v.c)} = ${low(p * q, v.b * v.c)}`
        return ['Two paths fit. Multiply along each one.', ...paths.map(([p, q, name]) => `${name}: ${line(p, q)}.`), `Add the two paths: ${low(paths[0][0] * paths[0][1], v.b * v.c)} + ${low(paths[1][0] * paths[1][1], v.b * v.c)} = ${low(v.t, v.b * v.c)}`]
      },
      slips(v): Wrong[] { const one = v.same ? v.a * v.d1 : v.a * (v.c - v.d1), bc = v.b * v.c; return [[frac(one, bc), 'That’s only one path. Another one fits too.'], [frac(v.t - one, bc), 'That’s only one path. Another one fits too.'], [frac(bc - v.t, bc), `That’s the chance of ${v.same ? 'one of each' : 'the same color twice'}.`]] },
    },
    {
      kind: 'three flips', at: [0, 0, 4], told: true,
      make(r) { const n = r.pick([3, 3, 4]), side = r.bool() ? 'heads' : 'tails', k = r.int(1, n - 1), least = r.bool(), t = least ? total(range(n - k + 1, k).map((x) => choose(n, x))) : choose(n, k); return { q: `A fair coin is flipped ${wd(n)} times. What is the probability of ${least ? 'at least' : 'exactly'} ${faces(k, side)}${LOWEST}`, v: with_({ n, k, t, least: Number(least) }, { side }), frac: frac(t, 2 ** n) } },
      steps(v) {
        const H = text(v, 'side')[0].toUpperCase(), T = H === 'H' ? 'T' : 'H', all = range(2 ** v.n).map((x) => range(v.n).map((i) => ((x >> i) & 1 ? T : H)).join('')).filter((s) => { const c = [...s].filter((x) => x === H).length; return v.least ? c >= v.k : c === v.k }).sort()
        return [`Each flip doubles the paths, so there are ${again('2', v.n)} = ${2 ** v.n}, all equally likely.`, all.length <= 8 ? `These fit: ${all.join(', ')}. That’s ${v.t}.` : `It’s quicker to list the ones that don’t fit. There are ${2 ** v.n - v.t}, so ${2 ** v.n} − ${2 ** v.n - v.t} = ${v.t} fit.`, `${v.t} out of ${2 ** v.n}: ${cut(v.t, 2 ** v.n)}`]
      },
      slips: (v): Wrong[] => [[frac(choose(v.n, v.k), 2 ** v.n), 'That’s for exactly that many. “At least” takes more too.'], [frac(1, 2 ** v.n), 'That’s for one order. Others fit too.'], [frac(1, v.n + 1), 'Getting none, one, two and so on aren’t equally likely. Count the paths.'], [frac(v.k, v.n), 'That’s the share of the flips, not a chance.']],
    },
    {
      kind: 'missing branch', at: [0, 0, 4],
      make(r) { const i = r.int(0, LATE.length - 1), [a, b, c, d] = LATE[i], p = 10 * r.int(1, 9), [q1, q2] = after(r, i, 5), side = r.int(0, 1), hidden = side ? 100 - p : p, path = hidden * (side ? q2 : q1), fig: Tree = { kind: 'tree', of: [[a, side ? h(p) : '?', [[c, h(q1)], [d, h(100 - q1)]]], [b, side ? '?' : h(100 - p), [[c, h(q2)], [d, h(100 - q2)]]]] }; return { q: `What is the probability of ${(side ? b : a).toLowerCase()} and then ${c.toLowerCase()}, as a decimal?`, v: { i, p, q1, q2, side, path }, fig, num: scaled(path, 4) } },
      steps(v) { const hidden = v.side ? 100 - v.p : v.p, q = v.side ? v.q2 : v.q1; return ['Branches from one point add to 1.', `So the missing one is 1 − ${h(100 - hidden)} = ${h(hidden)}.`, `Multiply along the path: ${h(hidden)} × ${h(q)} = ${h(v.path, 4)}`] },
      slips(v): Wrong[] { const hidden = v.side ? 100 - v.p : v.p, q = v.side ? v.q2 : v.q1; return [[scaled((100 - hidden) * q, 4), 'That uses the other branch. Find the missing one first.'], [scaled(hidden, 2), 'That’s the missing branch. Now multiply along the path.'], [scaled(q, 2), 'That’s only the second branch.']] },
    },
    {
      kind: 'however it starts', at: [0, 0, 5],
      make: (r) => until(() => { const i = r.int(0, LATE.length - 1), [a, b, c, d, says] = LATE[i], p = 10 * r.int(1, 9), [q1, q2] = after(r, i, 10); return p === 50 ? null : { q: `What is the probability of ${says}, as a decimal?`, v: { i, p, q1, q2 }, fig: { kind: 'tree', of: [[a, h(p), [[c, h(q1)], [d, h(100 - q1)]]], [b, h(100 - p), [[c, h(q2)], [d, h(100 - q2)]]]] }, num: scaled(p * q1 + (100 - p) * q2, 4) } }),
      steps: (v) => { const [a, b, c] = LATE[v.i]; return [`Two paths end in “${c}”: one from ${a} and one from ${b}.`, `${a}: ${h(v.p)} × ${h(v.q1)} = ${h(v.p * v.q1, 4)}. ${b}: ${h(100 - v.p)} × ${h(v.q2)} = ${h((100 - v.p) * v.q2, 4)}.`, `Add them: ${h(v.p * v.q1, 4)} + ${h((100 - v.p) * v.q2, 4)} = ${h(v.p * v.q1 + (100 - v.p) * v.q2, 4)}`] },
      slips: (v): Wrong[] => [[scaled(v.p * v.q1, 4), 'That’s only one path. The other one can end that way too.'], [scaled((100 - v.p) * v.q2, 4), 'That’s only one path. The other one can end that way too.'], [scaled((v.q1 + v.q2) * 50, 4), 'That averages the two chances, but one first branch is likelier than the other.'], [scaled(v.q1 + v.q2, 2), 'Multiply along each path before you add.']],
    },
  ])

// ---------- 23.07 Independent and dependent events ----------

const BACK = 'One is picked at random and put back, and then another.', KEPT = 'Two are picked at random, one after the other, without putting the first back.'
const S2307 = skill('ma.s23.07',
  'Working out the chance that two things both happen.',
  'For “both”, multiply the chance of the first by the chance of the second. If the first changes nothing for the second, like two dice, or a marble that’s put back, they’re independent. If it does, like a marble that’s kept out, they’re dependent: the second chance has one fewer to pick from.',
  [
    {
      kind: 'separate things', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const n = r.int(5, 12), i = r.int(0, RULES.length - 1), k = ruled(n, i).length, coin = r.bool(); return k < 1 || k === n ? null : { q: `A fair ${coin ? 'coin is flipped' : 'die is rolled'}, and one of ${n} cards numbered 1 to ${n} is picked at random. What is the probability of ${coin ? 'heads' : 'a 6'} and ${RULES[i].says}${LOWEST}`, v: { n, i, k, b: coin ? 2 : 6 }, frac: frac(k, n * (coin ? 2 : 6)) } }),
      steps: (v) => [`Neither one changes the other, so multiply their chances.`, `${v.b === 2 ? 'Heads' : 'A 6'} is 1/${v.b}. ${Cap(RULES[v.i].says)} is ${v.k} of the ${v.n} cards.`, `1/${v.b} × ${v.k}/${v.n} = ${cut(v.k, v.b * v.n)}`],
      slips: (v): Wrong[] => [[frac(v.n + v.b * v.k, v.b * v.n), 'That adds the chances. Both have to happen, so multiply: it’s less likely than either one.'], [frac(v.k, v.n), 'That’s only the card.'], [frac(1 + v.k, v.b + v.n), 'Don’t add tops and bottoms. Multiply the two fractions.']],
    },
    {
      kind: 'put back', at: [5, 0, 0], told: true, same: (v) => ['back', v.a, v.b, v.n],
      make: (r) => until(() => { const { ns, cs } = bag(r, 2, 2, 8), n = total(ns), same = r.bool(); return ns[0] === ns[1] ? null : { q: `A bag has ${mix(ns.map((x, i) => [x, cs[i]]))} marbles. ${BACK} What is the probability that ${same ? `both are ${cs[0]}` : `the first is ${cs[0]} and the second is ${cs[1]}`}${LOWEST}`, v: { a: ns[0], b: same ? ns[0] : ns[1], n }, frac: frac(ns[0] * (same ? ns[0] : ns[1]), n * n) } }),
      steps: (v) => [`The first goes back, so there are ${v.n} marbles both times.`, `The first is ${v.a} out of ${v.n}, and the second ${v.b} out of ${v.n}.`, `${v.a}/${v.n} × ${v.b}/${v.n} = ${cut(v.a * v.b, v.n * v.n)}`],
      slips: (v): Wrong[] => [[frac(v.a * (v.a === v.b ? v.a - 1 : v.b), v.n * (v.n - 1)), 'That’s without putting the first one back. Here it goes back, so nothing changes.'], [frac(v.a + v.b, v.n), 'That adds the chances. Both have to happen, so multiply.'], [frac(v.a, v.n), 'That’s only one of the picks.']],
    },
    {
      kind: 'not put back', at: [0, 5, 0], told: true, same: (v) => ['kept', v.a, v.n],
      make: (r) => until(() => { const { ns, cs } = bag(r, 2, 2, 9), n = total(ns); return { q: `A bag has ${mix(ns.map((x, i) => [x, cs[i]]))} marbles. ${KEPT} What is the probability that both are ${cs[0]}${LOWEST}`, v: with_({ a: ns[0], n }, { c: cs[0] }), frac: frac(ns[0] * (ns[0] - 1), n * (n - 1)) } }),
      steps: (v) => [`First pick: ${v.a} out of ${v.n} are ${text(v, 'c')}.`, `One ${text(v, 'c')} marble is gone now, so the second is ${v.a - 1} out of ${v.n - 1}.`, `${v.a}/${v.n} × ${v.a - 1}/${v.n - 1} = ${cut(v.a * (v.a - 1), v.n * (v.n - 1))}`],
      slips: (v): Wrong[] => [[frac(v.a * v.a, v.n * v.n), 'That’s for putting the first one back. Here it stays out, so there’s one fewer for the second.'], [frac(v.a * v.a, v.n * (v.n - 1)), `One ${text(v, 'c')} marble is gone too, so the second top is one less.`], [frac(v.a * (v.a - 1), v.n * v.n), 'There’s one fewer marble in all for the second pick, so its bottom is one less.'], [frac(2 * v.a - 1, 2 * v.n - 1), 'Multiply the two fractions. Don’t add tops and bottoms.']],
    },
    {
      kind: 'one, then the other', at: [0, 5, 0], told: true, same: (v) => ['then', v.a, v.b, v.n],
      make: (r) => until(() => { const { ns, cs } = bag(r, 3, 2, 7), n = total(ns); return ns[0] === ns[1] ? null : { q: `A bag has ${mix(ns.map((x, i) => [x, cs[i]]))} marbles. ${KEPT} What is the probability of ${cs[0]} first and ${cs[1]} second${LOWEST}`, v: with_({ a: ns[0], b: ns[1], n }, { c: cs[0], d: cs[1], add: ns.join(' + ') }), frac: frac(ns[0] * ns[1], n * (n - 1)) } }),
      steps: (v) => [`There are ${text(v, 'add')} = ${v.n} marbles, and ${v.a} are ${text(v, 'c')}.`, `One is gone now, but it wasn’t ${text(v, 'd')}. So the second is ${v.b} out of ${v.n - 1}.`, `${v.a}/${v.n} × ${v.b}/${v.n - 1} = ${cut(v.a * v.b, v.n * (v.n - 1))}`],
      slips: (v): Wrong[] => [[frac(v.a * v.b, v.n * v.n), 'That’s for putting the first one back. Here there’s one fewer marble for the second pick.'], [frac(v.a * (v.b - 1), v.n * (v.n - 1)), `The marble that’s gone was ${text(v, 'c')}, so there are still ${v.b} ${text(v, 'd')} ones.`], [frac(2 * v.a * v.b, v.n * (v.n - 1)), 'That’s for either order. Here the order is given.']],
    },
    {
      kind: 'either order', at: [0, 0, 5], told: true, same: (v) => ['either', v.a, v.b, v.n],
      make: (r) => until(() => { const { ns, cs } = bag(r, 2, 2, 9), n = total(ns), t = 2 * ns[0] * ns[1]; return { q: `A bag has ${mix(ns.map((x, i) => [x, cs[i]]))} marbles. ${KEPT} What is the probability of one of each color, in either order${LOWEST}`, v: with_({ a: ns[0], b: ns[1], n }, { c: cs[0], d: cs[1] }), frac: frac(t, n * (n - 1)) } }),
      steps: (v) => { const one = v.a * v.b, all = v.n * (v.n - 1), [c, d] = [text(v, 'c'), text(v, 'd')]; return [`It can go two ways: ${c} then ${d}, or ${d} then ${c}.`, `${Cap(c)} then ${d}: ${v.a}/${v.n} × ${v.b}/${v.n - 1} = ${S(one)}/${S(all)}. ${Cap(d)} then ${c}: ${v.b}/${v.n} × ${v.a}/${v.n - 1} = ${S(one)}/${S(all)}.`, `Add them: ${S(one)}/${S(all)} + ${S(one)}/${S(all)} = ${cut(2 * one, all)}`] },
      slips: (v): Wrong[] => [[frac(v.a * v.b, v.n * (v.n - 1)), 'That’s only one order. The other one counts too.'], [frac(2 * v.a * v.b, v.n * v.n), 'That’s for putting the first one back. Here there’s one fewer for the second pick.'], [frac(1, 2), 'One of each isn’t automatically half. Work out each order.']],
    },
    {
      kind: 'are they independent', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const a = 10 * r.int(2, 9), b = 10 * r.int(1, 9), ok = r.bool(), t = (a * b) / 100, x = ok ? t : t + r.pick([-10, -5, 5, 10, -4, 6]); return a === b || x <= 0 || x >= Math.min(a, b) || x < a + b - 100 ? null : { q: `The probability of A is ${h(a)}, of B is ${h(b)}, and of both A and B is ${h(x)}. Are A and B independent?`, v: { a, b, x }, yes: ok } }),
      steps: (v) => ['If they’re independent, the chance of both is the two chances multiplied.', `${h(v.a)} × ${h(v.b)} = ${h(v.a * v.b, 4)}.`, v.a * v.b === 100 * v.x ? `The chance of both really is ${h(v.x)}, so yes, they’re independent.` : `The chance of both is ${h(v.x)}, not that, so no: knowing that one happened changes the chance of the other.`],
    },
    {
      kind: 'three in a row', at: [0, 0, 4], told: true, same: (v) => ['three', v.a, v.n],
      make: (r) => until(() => { const n = r.int(6, 12), a = r.int(3, n - 2), c = r.pick(COLORS); return { q: `A bag has ${n} marbles, and ${a} of them are ${c}. Three are picked at random, without putting any back. What is the probability that all three are ${c}${LOWEST}`, v: with_({ a, n }, { c }), frac: frac(a * (a - 1) * (a - 2), n * (n - 1) * (n - 2)) } }),
      steps: (v) => { const t = v.a * (v.a - 1) * (v.a - 2), b = v.n * (v.n - 1) * (v.n - 2); return [`Each pick leaves one fewer ${text(v, 'c')} marble and one fewer in all.`, `So the chances are ${v.a}/${v.n}, then ${v.a - 1}/${v.n - 1}, then ${v.a - 2}/${v.n - 2}.`, `Multiply all three: ${cut(t, b)}`] },
      slips: (v): Wrong[] => [[frac(v.a ** 3, v.n ** 3), 'That’s for putting each one back. Here each pick leaves one fewer.'], [frac(v.a * (v.a - 1), v.n * (v.n - 1)), 'That’s only the first two picks.'], [frac(v.a, v.n), 'That’s only the first pick. All three have to be.']],
    },
  ])

// ---------- 23.08 Conditional probability ----------

const ROLLS: readonly { says: string; ok: (x: number) => boolean }[] = [
  { says: 'an even number', ok: (x) => x % 2 === 0 }, { says: 'an odd number', ok: (x) => x % 2 === 1 }, { says: 'more than 2', ok: (x) => x > 2 }, { says: 'more than 3', ok: (x) => x > 3 }, { says: 'less than 5', ok: (x) => x < 5 }, { says: 'less than 6', ok: (x) => x < 6 }, { says: 'a multiple of 3', ok: (x) => x % 3 === 0 }, { says: 'a prime number', ok: (x) => [2, 3, 5, 7, 11, 13, 17, 19].includes(x) },
]
const HAVE = [['a cat', 'a dog', 'people'], ['a bike', 'a skateboard', 'students'], ['a library card', 'a bus pass', 'students'], ['a tent', 'a kayak', 'campers']] as const
const bare = (s: string): string => Cap(s.replace(/^an? /, ''))
const vennOf = (names: readonly [string, string], a: number, both: number, b: number, none: number): Venn => ({ kind: 'venn', names: [bare(names[0]), bare(names[1])], parts: [a, both, b, none].map(String) as Venn['parts'] })
const S2308 = skill('ma.s23.08',
  'Working out a chance once you already know something.',
  'Knowing that something happened leaves fewer outcomes to pick from. Keep only those, and work out the chance among them. In a formula, the probability of A given B is the probability of both, divided by the probability of B. The word after “given” or “if” is what you already know.',
  [
    {
      kind: 'what’s left', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const n = r.pick([6, 6, 8, 10, 12, 20]), i = r.int(0, ROLLS.length - 1), j = r.int(0, ROLLS.length - 1), g = range(n, 1).filter(ROLLS[i].ok), b = g.filter(ROLLS[j].ok); return i === j || !some(b.length, g.length) || g.length === n || (n > 12 && g.length > 10) || g.length > 10 ? null : { q: `${n === 6 ? 'A fair die is rolled' : `One of ${n} cards numbered 1 to ${n} is picked at random`}, and it’s ${ROLLS[i].says}. What is the probability that it’s ${ROLLS[j].says}${LOWEST}`, v: { n, i, j, g: g.length, b: b.length }, frac: frac(b.length, g.length) } }),
      steps: (v) => { const g = range(v.n, 1).filter(ROLLS[v.i].ok), b = g.filter(ROLLS[v.j].ok); return [`It’s ${ROLLS[v.i].says}, so only these are left: ${words(g.map(String))}. That’s ${v.g}.`, `Of those, ${b.length === 1 ? `only ${b[0]} is` : `${words(b.map(String))} are`} ${ROLLS[v.j].says}.`, `${v.b} out of ${v.g}: ${cut(v.b, v.g)}`] },
      slips: (v): Wrong[] => [[frac(v.b, v.n), `That’s out of all ${v.n}. You already know that it’s ${ROLLS[v.i].says}, so use only those.`], [frac(range(v.n, 1).filter(ROLLS[v.j].ok).length, v.n), 'That’s the chance before you knew anything.'], [frac(v.g - v.b, v.g), 'That’s the chance that it isn’t.']],
    },
    {
      kind: 'two circles', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, HAVE.length - 1), [x, y, who] = HAVE[i], a = r.int(3, 20), both = r.int(2, 12), b = r.int(3, 20), none = r.int(2, 20), first = r.bool(), g = both + (first ? a : b); return a === b ? null : { q: `One of the ${who} with ${first ? x : y} is picked at random. What is the probability that they have ${first ? y : x} too${LOWEST}`, v: with_({ g, both, only: g - both, all: a + b + both + none, other: both + (first ? b : a) }, { x: first ? x : y }), fig: vennOf([x, y], a, both, b, none), frac: frac(both, g) } }),
      steps: (v) => [`Only the circle for ${text(v, 'x')} counts, both parts of it: ${v.only} + ${v.both} = ${v.g}.`, `The ones in both circles: ${v.both}.`, `${v.both} out of ${v.g}: ${cut(v.both, v.g)}`],
      slips: (v): Wrong[] => [[frac(v.both, v.all), 'That’s out of everyone. The pick is only from one circle.'], [frac(v.both, v.only), 'The circle includes the part where the two overlap.'], [frac(v.both, v.other), 'That’s out of the other circle. The question says which one the pick is from.']],
    },
    {
      kind: 'from a formula', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const b = 5 * r.int(4, 19), p = 5 * r.int(1, 19), x = (b * p) / 100, a = 5 * r.int(2, 19); return !Number.isInteger(x) || a < x || a + b - x > 100 || a === b || a === p ? null : { q: `The probability of A is ${h(a)}, of B is ${h(b)}, and of both is ${h(x)}. What is the probability of A given B, as a decimal?`, v: { a, b, x, p }, num: scaled(p, 2) } }),
      steps: (v) => ['Given B means that B happened, so B is the new whole.', 'Divide the probability of both by the probability of B.', `${h(v.x)} ÷ ${h(v.b)} = ${h(v.p)}`],
      slips: (v): Wrong[] => [[frac(v.x, v.a), 'That’s B given A. Divide by the one that’s known, after the word “given”.'], [scaled(v.a * v.b, 4), 'That multiplies A by B. The probability of both is given: divide it by B’s.'], [scaled(v.x * v.b, 4), 'Divide by B’s probability, not times it. Knowing B can’t make both less likely than before.'], [scaled(v.a, 2), 'That’s A’s chance before you knew about B.']],
    },
    {
      kind: 'from a table', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const [a, b, c, d] = range(4).map(() => r.int(3, 30)), row = r.int(0, 1), col = r.int(0, 1), byRow = r.bool(), g = [[a, b], [c, d]], hit = g[row][col], from = byRow ? g[row][0] + g[row][1] : g[0][col] + g[1][col], other = byRow ? g[0][col] + g[1][col] : g[row][0] + g[row][1]
        const rows = ['morning', 'evening'], cols = ['tea', 'coffee']
        return from === other ? null : { q: byRow ? `An order is picked at random, and it was in the ${rows[row]}. What is the probability that it was for ${cols[col]}${LOWEST}` : `An order is picked at random, and it was for ${cols[col]}. What is the probability that it was in the ${rows[row]}${LOWEST}`, v: with_({ hit, from, other, all: a + b + c + d }, { known: byRow ? `the ${rows[row]} row` : `the ${cols[col]} column` }), fig: { kind: 'counts', cols: ['Tea', 'Coffee', 'Total'], rows: [['Morning', S(a), S(b), S(a + b)], ['Evening', S(c), S(d), S(c + d)], ['Total', S(a + c), S(b + d), S(a + b + c + d)]] }, frac: frac(hit, from) } }),
      steps: (v) => [`What you know leaves only ${text(v, 'known')}. Its total is ${v.from}.`, `Of those, ${v.hit} fit.`, `${v.hit} out of ${v.from}: ${cut(v.hit, v.from)}`],
      slips: (v): Wrong[] => [[frac(v.hit, v.all), 'That’s out of every order. What you know leaves only some of them.'], [frac(v.hit, v.other), 'That’s the other way around. Divide by the total of what you know.'], [frac(v.from, v.all), 'That’s the chance of the part you already know.']],
    },
    {
      kind: 'both, from the parts', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const b = 5 * r.int(2, 19), p = 5 * r.int(2, 19), i = r.int(0, 3), [one, two] = [['a flight leaves late', 'it lands late'], ['a hiker packs a map', 'they pack a compass'], ['a train is full', 'it leaves on time'], ['a shop is open on Sunday', 'it’s open on Monday']][i]; return b === p ? null : { q: `The probability that ${one} is ${h(b)}. If that happens, the probability that ${two} is ${h(p)}. What is the probability of both, as a decimal?`, v: { b, p }, num: scaled(b * p, 4) } }),
      steps: (v) => [`The first happens ${h(v.b)} of the time.`, `The second happens in ${h(v.p)} of those times, so take that part of it.`, `${h(v.b)} × ${h(v.p)} = ${h(v.b * v.p, 4)}`],
      slips: (v): Wrong[] => [[scaled(v.p, 2), 'That’s the second one once the first has happened. The first has to happen too.'], [scaled(v.b + v.p, 2), 'That adds them. For both, multiply: it’s a part of a part.'], [frac(v.p, v.b), 'Dividing goes from both back to one. Here you need both.']],
    },
    {
      kind: 'dice, once you know the sum', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const s = r.int(4, 11), n = r.int(1, 6), pairs = range(6, 1).filter((a) => s - a >= 1 && s - a <= 6), hits = pairs.filter((a) => a === n || s - a === n).length; return !some(hits, pairs.length) ? null : { q: `Two fair dice are rolled, and they add up to ${s}. What is the probability that at least one of them is a ${n}${LOWEST}`, v: { s, n, k: hits, g: pairs.length }, frac: frac(hits, pairs.length) } }),
      steps: (v) => [`List the rolls that add up to ${v.s}: ${SUMS[v.s].join('; ')}. That’s ${v.g}.`, `${Cap(wd(v.k))} of them ${v.k === 1 ? 'has' : 'have'} a ${v.n}.`, `${v.k} out of ${v.g}: ${cut(v.k, v.g)}`],
      slips: (v): Wrong[] => [[frac(v.k, 36), `That’s out of all 36 rolls. You already know that they add up to ${v.s}.`], [frac(11, 36), 'That’s the chance before you knew the sum.'], [frac(1, v.g), `A ${v.n} can be on either die.`], [frac(v.g, 36), 'That’s the chance of the sum itself.']],
    },
    {
      kind: 'back to the known one', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const b = 5 * r.int(3, 19), p = 5 * r.int(3, 19), x = (b * p) / 100; return !Number.isInteger(x) || b === p ? null : { q: `The probability of both A and B is ${h(x)}, and the probability of A given B is ${h(p)}. What is the probability of B, as a decimal?`, v: { b, p, x }, num: scaled(b, 2) } }),
      steps: (v) => ['The probability of both is B’s probability times A given B.', `So something times ${h(v.p)} is ${h(v.x)}. Divide to undo it.`, `${h(v.x)} ÷ ${h(v.p)} = ${h(v.b)}`],
      slips: (v): Wrong[] => [[scaled(v.x * v.p, 4), 'That multiplies. Both is already B times A given B, so divide.'], [frac(v.p, v.x), 'That’s upside down. A probability is never more than 1.'], [scaled(v.p - v.x, 2), 'These multiply, so undo it by dividing, not by taking away.']],
    },
  ])

// ---------- 23.09 The addition rule ----------

const OR = 'Take away what’s counted twice.'
const S2309 = skill('ma.s23.09',
  'Working out the chance of one thing or another.',
  'In math, “A or B” includes both at once. Add the two chances, then take away the chance of both, since it got counted twice. When the two can’t happen together, there’s nothing to take away: just add. A picture of two overlapping circles shows why.',
  [
    {
      kind: 'can’t both happen', at: [5, 0, 0], told: true,
      make: (r) => until(() => {
        if (r.bool(0.4)) { const n = r.int(8, 20), [a, b] = someOf(r, 2, 1, n - 1); return n - b + 1 === n ? null : { q: `One of ${n} cards numbered 1 to ${n} is picked at random. What is the probability that it’s ${a} or more than ${b}${LOWEST}`, v: with_({ x: 1, y: n - b, n, a, b, card: 1 }), frac: frac(n - b + 1, n) } }
        const { ns, cs } = bag(r, 3, 2, 9), n = total(ns)
        return { q: `A bag has ${mix(ns.map((x, i) => [x, cs[i]]))} marbles. ${ONE} What is the probability that it’s ${cs[0]} or ${cs[1]}${LOWEST}`, v: with_({ x: ns[0], y: ns[1], n, a: 0, b: 0, card: 0 }, { c: cs[0], d: cs[1] }), frac: frac(ns[0] + ns[1], n) }
      }),
      steps: (v) => [v.card ? `A card can’t be ${v.a} and more than ${v.b} at once, so nothing is counted twice.` : 'One marble can’t be both colors, so nothing is counted twice.', `The chances are ${v.x}/${v.n} and ${v.y}/${v.n}.`, `Add them: ${v.x}/${v.n} + ${v.y}/${v.n} = ${cut(v.x + v.y, v.n)}`],
      slips: (v): Wrong[] => [[frac(v.x * v.y, v.n * v.n), 'That multiplies, which is for “and”. For “or”, add.'], [frac(v.y, v.n), 'That’s only one of the two. Either one counts.'], [frac(v.x, v.n), 'That’s only one of the two. Either one counts.'], [frac(v.x + v.y, 2 * v.n), 'Add the tops only. The bottom stays the same.']],
    },
    {
      kind: 'two circles', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, HAVE.length - 1), [x, y, who] = HAVE[i], a = r.int(3, 20), both = r.int(2, 12), b = r.int(3, 20), none = r.int(3, 20), all = a + b + both + none; return { q: `One of the ${who} is picked at random. What is the probability that they have ${x} or ${y} or both${LOWEST}`, v: { a, both, b, none, all }, fig: vennOf([x, y], a, both, b, none), frac: frac(a + both + b, all) } }),
      steps: (v) => [`Everyone inside either circle counts, each once: ${v.a} + ${v.both} + ${v.b} = ${v.a + v.both + v.b}.`, `In all, with the ones outside: ${v.a + v.both + v.b} + ${v.none} = ${v.all}.`, `${v.a + v.both + v.b} out of ${v.all}: ${cut(v.a + v.both + v.b, v.all)}`],
      slips: (v): Wrong[] => [[frac(v.a + 2 * v.both + v.b, v.all), `That counts the ${v.both} in the middle twice, once for each circle.`], [frac(v.a + v.b, v.all), 'That leaves out the ones with both. They count too.'], [frac(v.both, v.all), 'That’s only the ones with both.']],
    },
    {
      kind: 'counted twice', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const n = r.int(12, 30), i = r.int(0, 5), j = r.int(0, 5), A = ruled(n, i), B = ruled(n, j), both = A.filter((x) => B.includes(x)), t = A.length + B.length - both.length; return i === j || !both.length || both.length === A.length || both.length === B.length || both.length > 4 || !some(t, n) ? null : { q: `One of ${n} cards numbered 1 to ${n} is picked at random. What is the probability that it’s ${RULES[i].says} or ${RULES[j].says}${LOWEST}`, v: { n, i, j, a: A.length, b: B.length, both: both.length, t }, frac: frac(t, n) } }),
      steps: (v) => { const both = ruled(v.n, v.i).filter((x) => ruled(v.n, v.j).includes(x)); return [`${v.a} cards are ${RULES[v.i].says.replace(/^an? /, '')}s and ${v.b} are ${RULES[v.j].says.replace(/^an? /, '')}s.`.replace(/multiple of (\d)s/g, 'multiples of $1'), `Both lists have ${words(both.map(String))}, so ${both.length === 1 ? 'it’s' : 'they’re'} counted twice. Take ${v.both} away: ${v.a} + ${v.b} − ${v.both} = ${v.t}.`, `${v.t} out of ${v.n}: ${cut(v.t, v.n)}`] },
      slips: (v): Wrong[] => [[frac(v.a + v.b, v.n), 'Some cards are in both lists, so that counts them twice.'], [frac(v.t - v.both, v.n), 'Take the shared ones away once, not twice. They still count.'], [frac(v.both, v.n), 'That’s the chance of both at once. “Or” takes either one.']],
    },
    {
      kind: 'from three chances', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const a = 5 * r.int(3, 16), b = 5 * r.int(3, 16), x = r.int(3, 40), t = a + b - x; return a === b || x >= Math.min(a, b) || t >= 98 || x % 10 === 0 ? null : { q: `The probability of A is ${h(a)}, of B is ${h(b)}, and of both at once is ${h(x)}. What is the probability of A or B, as a decimal?`, v: { a, b, x }, num: scaled(t, 2) } }),
      steps: (v) => [`Add the two: ${h(v.a)} + ${h(v.b)} = ${h(v.a + v.b)}.`, 'That counts “both” twice, once in A and once in B, so take it away once.', `${h(v.a + v.b)} − ${h(v.x)} = ${h(v.a + v.b - v.x)}`],
      slips: (v): Wrong[] => [[scaled(v.a + v.b, 2), `That counts “both” twice. ${OR}`], [scaled(v.a + v.b - 2 * v.x, 2), 'That takes “both” away twice, which leaves it out. A or B includes both.'], [scaled(v.a * v.b, 4), 'That multiplies, which is for “and” when they’re independent.'], [scaled(v.a + v.b + v.x, 2), 'Take the overlap away. It’s in both numbers already.']],
    },
    {
      kind: 'find both', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const a = 5 * r.int(4, 16), b = 5 * r.int(4, 16), x = r.int(3, 40), t = a + b - x; return a === b || x >= Math.min(a, b) || t >= 98 || x % 10 === 0 ? null : { q: `The probability of A is ${h(a)}, of B is ${h(b)}, and of A or B is ${h(t)}. What is the probability of both at once, as a decimal?`, v: { a, b, x, t }, num: scaled(x, 2) } }),
      steps: (v) => [`Add A and B: ${h(v.a)} + ${h(v.b)} = ${h(v.a + v.b)}.`, `That’s more than ${h(v.t)}, because “both” is in there twice.`, `The extra is what was counted twice: ${h(v.a + v.b)} − ${h(v.t)} = ${h(v.x)}`],
      slips: (v): Wrong[] => [[scaled(v.a * v.b, 4), 'That works only if they’re independent, and nothing says so.'], [scaled(v.a + v.b, 2), 'That’s the two added. Take away A or B to find the part they share.'], [scaled(v.t - v.a, 2), 'That’s the part of B that’s outside A.'], [scaled(v.t - v.b, 2), 'That’s the part of A that’s outside B.']],
    },
    {
      kind: 'neither one', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const i = r.int(0, HAVE.length - 1), [x, y, who] = HAVE[i], n = 10 * r.int(4, 20), a = r.int(10, n - 10), b = r.int(10, n - 10), both = r.int(4, Math.min(a, b) - 3), t = a + b - both; return t > n - 5 || a === b ? null : { q: `Of ${n} ${who}, ${a} have ${x}, ${b} have ${y}, and ${both} have both. One is picked at random. What is the probability that they have neither${LOWEST}`, v: { n, a, b, both, t }, frac: frac(n - t, n) } }),
      steps: (v) => [`Count everyone with at least one: ${v.a} + ${v.b} − ${v.both} = ${v.t}. The ones with both were in both counts.`, `The rest have neither: ${v.n} − ${v.t} = ${v.n - v.t}.`, `${v.n - v.t} out of ${v.n}: ${cut(v.n - v.t, v.n)}`],
      slips: (v): Wrong[] => [[frac(v.t, v.n), 'That’s the chance of having at least one.'], ...(v.a + v.b < v.n ? [[frac(v.n - v.a - v.b, v.n), 'The ones with both were taken away twice. Add them back once.'] as Wrong] : []), [frac(v.n - v.both, v.n), 'That’s everyone who doesn’t have both. Some of them have one.']],
    },
    {
      kind: 'exactly one', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const a = 5 * r.int(4, 16), b = 5 * r.int(4, 16), x = r.int(3, 30), t = a + b - 2 * x; return a === b || x >= Math.min(a, b) || a + b - x > 100 || t < 5 ? null : { q: `The probability of A is ${h(a)}, of B is ${h(b)}, and of both at once is ${h(x)}. What is the probability of exactly one of them, as a decimal?`, v: { a, b, x }, num: scaled(t, 2) } }),
      steps: (v) => [`Only A is A without the overlap: ${h(v.a)} − ${h(v.x)} = ${h(v.a - v.x)}.`, `Only B: ${h(v.b)} − ${h(v.x)} = ${h(v.b - v.x)}.`, `Add the two: ${h(v.a - v.x)} + ${h(v.b - v.x)} = ${h(v.a + v.b - 2 * v.x)}`],
      slips: (v): Wrong[] => [[scaled(v.a + v.b - v.x, 2), 'That’s A or B with both included. Exactly one leaves both out.'], [scaled(v.a + v.b, 2), 'The overlap is in both numbers. Take it out of each one.'], [scaled(v.a - v.x, 2), 'That’s only A. Only B counts too.']],
    },
  ])

// ---------- 23.10 Complements and "at least one" ----------

/** What each try is, what it does or doesn't do, and the least and most likely it can sensibly be, in tens. */
const TRIES = [['free throw', 'goes in', 'misses', 3, 9], ['seed', 'sprouts', 'doesn’t sprout', 6, 9], ['light on a street', 'is green', 'isn’t green', 2, 8], ['message', 'gets an answer', 'goes unanswered', 1, 9]] as const
/** "twice", "three times". */
const times = (n: number): string => (n === 2 ? 'twice' : `${wd(n)} times`)
const S2310 = skill('ma.s23.10',
  'Finding a chance by way of its opposite.',
  'Something either happens or it doesn’t, so the two chances add to 1. That’s handy for “at least one”. Counting every way to get one, two or more is slow. The opposite is a single thing: none at all. Work out the chance of none, and take it from 1.',
  [
    {
      kind: 'the opposite', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const dec = r.bool(), i = r.int(0, 3), [one, two] = [['it rains tomorrow', 'it doesn’t'], ['a train is on time', 'it isn’t'], ['a game goes to overtime', 'it doesn’t'], ['a package comes today', 'it doesn’t']][i]; if (dec) { const p = r.int(3, 97); return p === 50 ? null : { q: `The probability that ${one} is ${h(p)}. What is the probability that ${two}, as a decimal?`, v: with_({ p, dec: 1 }), num: scaled(100 - p, 2) } } const b = r.int(5, 20), a = r.int(1, b - 1), f = frac(a, b); return Number(f.q) !== b || 2 * a === b ? null : { q: `The probability that ${one} is ${a}/${b}. What is the probability that ${two}${LOWEST}`, v: with_({ a, b, dec: 0 }), frac: frac(b - a, b) } }),
      steps: (v) => ['One or the other has to happen, so the two chances add to 1.', v.dec ? `1 − ${h(v.p)} = ${h(100 - v.p)}` : `1 is ${v.b}/${v.b}: ${v.b}/${v.b} − ${v.a}/${v.b} = ${v.b - v.a}/${v.b}`],
      slips: (v): Wrong[] => (v.dec ? [[scaled(v.p, 2), 'That’s the chance that it happens.'], [scaled(110 - v.p, 2), 'Check the taking away: the two have to add to exactly 1.'], [100 - v.p, 'Write it as a decimal between 0 and 1.']] : [[frac(v.a, v.b), 'That’s the chance that it happens.'], [frac(v.b, v.a), 'Take it from 1. Don’t turn it upside down.']]),
    },
    {
      kind: 'not all of them', at: [4, 0, 0], told: true,
      make(r) { const n = r.int(2, 5), side = r.bool() ? 'heads' : 'tails', none = r.bool(); return { q: `A fair coin is flipped ${times(n)}. What is the probability of ${none ? `at least one ${side === 'heads' ? 'head' : 'tail'}` : `not getting ${n === 2 ? 'two' : `all ${wd(n)}`} ${side}`}${LOWEST}`, v: with_({ n, none: Number(none) }, { side }), frac: frac(2 ** n - 1, 2 ** n) } },
      steps: (v) => { const other = text(v, 'side') === 'heads' ? 'tails' : 'heads'; return [v.none ? `The opposite of at least one is none: ${v.n === 2 ? 'both' : `all ${wd(v.n)}`} land on ${other}.` : `The opposite is that ${v.n === 2 ? 'both' : `all ${wd(v.n)}`} land on ${text(v, 'side')}.`, `That chance is ${again('1/2', v.n)} = 1/${2 ** v.n}.`, `Take it from 1: 1 − 1/${2 ** v.n} = ${2 ** v.n - 1}/${2 ** v.n}`] },
      slips: (v): Wrong[] => [[frac(1, 2 ** v.n), 'That’s the chance of the opposite. Take it from 1.'], [frac(1, 2), 'That’s one flip. Look at all of them together.'], [frac(v.n, 2 ** v.n), 'That’s for exactly one. More than one counts as well.'], [frac(2 * v.n - 1, 2 * v.n), 'The flips multiply: 2 × 2 and so on, not 2 + 2.']],
    },
    {
      kind: 'at least one', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const die = r.bool(0.4); if (die) { const n = r.int(2, 3), i = r.int(0, 4), [what, k] = ([['a 6', 1], ['a 1', 1], ['a 5 or a 6', 2], ['a 3', 1], ['a number less than 3', 2]] as const)[i]; return { q: `A fair die is rolled ${times(n)}. What is the probability that at least one roll is ${what}${LOWEST}`, v: with_({ die: 1, n, a: 6 - k, b: 6 }), frac: frac(6 ** n - (6 - k) ** n, 6 ** n) } } const i = r.int(0, 3), [one, does, , lo, hi] = TRIES[i], n = 2, p = 10 * r.int(lo, hi); return { q: `Each ${one} ${does} with probability ${h(p)}, independently of the others. What is the probability that at least one out of two ${does}, as a decimal?`, v: with_({ die: 0, i, n, p }), num: scaled(10000 - (100 - p) ** 2, 4) } }),
      steps(v) {
        if (v.die) { const f = frac(v.a, v.b), x = low(v.a, v.b), t = Number(f.p) ** v.n, u = Number(f.q) ** v.n; return ['The opposite of “at least one” is “none”.', `Each roll misses with probability ${cut(v.a, v.b)}. Missing every time: ${again(x, v.n)} = ${t}/${u}.`, `1 − ${t}/${u} = ${u - t}/${u}`] }
        const q = 100 - v.p
        return ['The opposite of “at least one” is “none”.', `Each one ${TRIES[v.i][2]} with probability 1 − ${h(v.p)} = ${h(q)}. None at all: ${h(q)} × ${h(q)} = ${h(q * q, 4)}.`, `1 − ${h(q * q, 4)} = ${h(10000 - q * q, 4)}`]
      },
      slips(v): Wrong[] {
        if (v.die) return [[frac(v.a ** v.n, v.b ** v.n), 'That’s the chance of none. Take it from 1.'], [frac((v.b - v.a) * v.n, v.b), 'Adding the chances counts the times when it happens twice.'], [frac((v.b - v.a) ** v.n, v.b ** v.n), 'That’s the chance that it happens every time.']]
        return [[scaled((100 - v.p) ** 2, 4), 'That’s the chance of none. Take it from 1.'], [scaled(v.p * v.p, 4), 'That’s the chance of both. One is enough.'], [scaled(2 * v.p, 2), 'Adding the chances counts the times when both happen twice.'], [scaled(2 * v.p * (100 - v.p), 4), 'That’s for exactly one. Both counts as well.']]
      },
    },
    {
      kind: 'at least one, kept out', at: [0, 5, 0], told: true, same: (v) => ['kept', v.o, v.n],
      make: (r) => until(() => { const { ns, cs } = bag(r, 2, 2, 9), n = total(ns), o = ns[1]; return { q: `A bag has ${mix(ns.map((x, i) => [x, cs[i]]))} marbles. Two are picked at random, without putting the first back. What is the probability that at least one is ${cs[0]}${LOWEST}`, v: with_({ o, n, a: ns[0] }, { c: cs[0], d: cs[1] }), frac: frac(n * (n - 1) - o * (o - 1), n * (n - 1)) } }),
      steps: (v) => { const t = v.o * (v.o - 1), b = v.n * (v.n - 1); return [`The opposite of at least one ${text(v, 'c')} is that both are ${text(v, 'd')}.`, `Both ${text(v, 'd')}: ${v.o}/${v.n} × ${v.o - 1}/${v.n - 1} = ${cut(t, b)}.`, `1 − ${low(t, b)} = ${low(b - t, b)}`] },
      slips: (v): Wrong[] => { const b = v.n * (v.n - 1); return [[frac(v.o * (v.o - 1), b), 'That’s the chance of none. Take it from 1.'], [frac(v.n * v.n - v.o * v.o, v.n * v.n), 'That’s for putting the first one back.'], [frac(2 * v.a * v.o, b), 'That’s for exactly one. Two counts as well.'], [frac(v.a * (v.a - 1), b), 'That’s the chance that both are. One is enough.']] },
    },
    {
      kind: 'different chances', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const p = 10 * r.int(2, 9), q = 10 * r.int(2, 9), i = r.int(0, 3), who = [['Two alarms work', 'at least one works'], ['Two buses arrive on time', 'at least one is on time'], ['Two printers are free', 'at least one is free'], ['Two friends answer a call', 'at least one answers']][i]; return p === q ? null : { q: `${who[0]} with probabilities ${h(p)} and ${h(q)}, independently. What is the probability that ${who[1]}, as a decimal?`, v: { p, q }, num: scaled(10000 - (100 - p) * (100 - q), 4) } }),
      steps: (v) => ['The opposite is that neither one does.', `The chances of not are 1 − ${h(v.p)} = ${h(100 - v.p)} and 1 − ${h(v.q)} = ${h(100 - v.q)}.`, `Neither: ${h(100 - v.p)} × ${h(100 - v.q)} = ${h((100 - v.p) * (100 - v.q), 4)}.`, `1 − ${h((100 - v.p) * (100 - v.q), 4)} = ${h(10000 - (100 - v.p) * (100 - v.q), 4)}`],
      slips: (v): Wrong[] => [[scaled((100 - v.p) * (100 - v.q), 4), 'That’s the chance of neither. Take it from 1.'], [scaled(v.p * v.q, 4), 'That’s the chance of both. One is enough.'], [scaled(10000 - v.p * v.q, 4), 'That’s the chance that they don’t both. The opposite of at least one is neither.'], [scaled(v.p + v.q, 2), 'Adding counts the times when both do twice.']],
    },
    {
      kind: 'how many tries', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const [what, a, b, thing] = r.pick([['coin is flipped', 1, 2, 'head'], ['die is rolled', 5, 6, '6'], ['spinner with 4 equal parts, 1 to 4, is spun', 3, 4, '4'], ['spinner with 3 equal parts, 1 to 3, is spun', 2, 3, '3'], ['spinner with 5 equal parts, 1 to 5, is spun', 4, 5, '5']] as const), goal = r.pick([50, 60, 70, 75, 80, 90, 95]); let n = 1; while (100 * a ** n >= (100 - goal) * b ** n) n++; return n < 2 || n > 7 || 100 * a ** (n - 1) === (100 - goal) * b ** (n - 1) ? null : { q: `A fair ${what} again and again. Use a calculator. What is the least number of times that makes the probability of at least one ${thing} more than ${goal}%?`, v: { a, b, goal, n }, num: n } }),
      steps: (v) => { const p = (k: number) => S(scaled(Math.round((10000 * (v.b ** k - v.a ** k)) / v.b ** k), 2)); return [`The chance of none is ${v.a}/${v.b} for each try, multiplied once for every try.`, `It has to get under ${100 - v.goal}%, so try numbers in turn.`, `With ${v.n - 1}, at least one has a chance of about ${p(v.n - 1)}%, which isn’t enough.`, `With ${v.n}, it’s about ${p(v.n)}%, so the least is ${v.n}`] },
      slips: (v): Wrong[] => [[v.n - 1, `Not quite: that’s still not more than ${v.goal}%.`], [v.n + 1, 'That works, but a smaller number already does.'], [Math.ceil((v.goal * v.b) / (100 * (v.b - v.a))), 'Adding up the chances counts the times when it happens twice. Work out the chance of none.']],
    },
  ])

// ---------- 23.12 Geometric probability ----------

const WAITS: readonly (readonly [what: string, come: string, gaps: readonly number[]])[] = [['A bus leaves', 'arrive at the stop', [10, 12, 15, 20, 24, 30, 40]], ['A ferry leaves', 'arrive at the dock', [20, 24, 30, 40, 45, 60]], ['A clock chimes', 'start listening', [15, 30, 60]], ['A sprinkler starts', 'walk past', [10, 12, 15, 20, 24, 30, 40]]]
const AIM = 'A point in the big shape is picked at random. What is the probability that it’s in the shaded part'
const aim = (outer: Shape, inner: Shape, shade: 'inside' | 'outside', unit = 'cm'): Target => ({ kind: 'target', outer, inner, shade, unit })
const S2312 = skill('ma.s23.12',
  'Finding chances by measuring instead of counting.',
  'A point picked at random is as likely to be in one place as in another of the same size. So the chance of landing in a part is the size of that part over the size of the whole. Use lengths on a line or for times, angles on a spinner, and areas in a flat shape.',
  [
    {
      kind: 'on a line', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const n = r.pick([8, 9, 10, 12, 15, 20]), a = r.int(1, n - 3), b = r.int(a + 1, n - 1), w = b - a; return 2 * w === n ? null : { q: `A point from 0 to ${n} is picked at random. What is the probability that it’s in the shaded part${LOWEST}`, v: { n, a, b, w }, fig: { kind: 'line', from: 0, to: n, tick: [1, 1], show: n > 12 ? range(Math.floor(n / 5) + 1).map((k) => 5 * k) : [...new Set([0, a, b, n])], spans: [{ from: a, to: b }] }, frac: frac(w, n) } }),
      steps: (v) => [`The shaded part goes from ${v.a} to ${v.b}: ${v.b} − ${v.a} = ${v.w} long.`, `The whole line is ${v.n} long.`, `${v.w} out of ${v.n}: ${cut(v.w, v.n)}`],
      slips: (v): Wrong[] => [[frac(v.w + 1, v.n), 'That counts the marks. Measure the length between them.'], [frac(v.w + 1, v.n + 1), 'That counts the marks. Measure the lengths.'], [frac(v.b, v.n), 'That measures from 0. The shaded part starts later.'], [frac(v.n - v.w, v.n), 'That’s the part that isn’t shaded.']],
    },
    {
      kind: 'spinner', at: [4, 0, 0], told: true,
      make: (r) => until(() => { const a = 10 * r.int(4, 18), b = 10 * r.int(4, 18), c = 360 - a - b, k = r.int(0, 2), parts = [b, c]; parts.splice(k, 0, a); return c < 40 || a === 180 || a === 120 ? null : { q: `The spinner is as likely to stop at one angle as another. What is the probability of the shaded part${LOWEST}`, v: { a }, fig: { kind: 'spinner', parts: parts.map((x) => [x, `${x}°`]), shade: [k] }, frac: frac(a, 360) } }),
      steps: (v) => ['A full turn is 360°.', `The shaded part takes up ${v.a}° of it: ${cut(v.a, 360)}`],
      slips: (v): Wrong[] => [[frac(1, 3), 'The three parts aren’t the same size. Compare the angle with the full turn.'], [frac(v.a, 180), 'A full turn is 360°, not 180°.'], [frac(360 - v.a, 360), 'That’s the chance of the other two parts.'], [frac(v.a, 100), 'That’s degrees out of 100. A full turn has 360 of them.']],
    },
    {
      kind: 'a wait', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, WAITS.length - 1), [what, come, gaps] = WAITS[i], n = r.pick(gaps), k = r.int(2, n - 2), more = r.bool(0.4), t = more ? n - k : k; return 2 * k === n ? null : { q: `${what} every ${n} minutes, and you ${come} at a random time. What is the probability that you wait ${more ? 'more' : 'less'} than ${k} minutes${LOWEST}`, v: { n, k, t, more: Number(more) }, frac: frac(t, n) } }),
      steps: (v) => [`Your wait is anywhere from 0 to ${v.n} minutes, all equally likely.`, v.more ? `More than ${v.k} is the stretch from ${v.k} to ${v.n}: ${v.n} − ${v.k} = ${v.t} minutes.` : `Less than ${v.k} is the stretch from 0 to ${v.k}: ${v.t} minutes.`, `${v.t} out of ${v.n}: ${cut(v.t, v.n)}`],
      slips: (v): Wrong[] => [[frac(v.n - v.t, v.n), `That’s the chance of waiting ${v.more ? 'less' : 'more'} than that.`], [frac(v.t, 60), `The wait is never longer than ${v.n} minutes, so compare with that, not with an hour.`], ...(v.n < 60 ? [[frac(v.n, 60), 'That compares the gap with an hour. Compare the wait with the gap.'] as Wrong] : [])],
    },
    {
      kind: 'one shape in another', at: [0, 5, 0], told: true, tight: true,
      make: (r) => until(() => { const w = r.int(6, 20), hh = r.int(6, 14), a = r.int(2, w - 2), b = r.int(2, hh - 2), out = r.bool(), t = out ? w * hh - a * b : a * b; return a / w > 0.75 || b / hh > 0.72 || a / w < 0.3 || b / hh < 0.35 || w / hh > 1.9 || w < hh || frac(t, w * hh).q > 60n ? null : { q: `${AIM}${LOWEST}`, v: { w, h: hh, a, b, out: Number(out), t }, fig: aim(['rectangle', w, hh], ['rectangle', a, b], out ? 'outside' : 'inside'), frac: frac(t, w * hh) } }),
      steps: (v) => [`The whole shape is ${v.w} × ${v.h} = ${v.w * v.h} square centimeters.`, v.out ? `The small one is ${v.a} × ${v.b} = ${v.a * v.b}, so the shaded part is ${v.w * v.h} − ${v.a * v.b} = ${v.t}.` : `The shaded part is ${v.a} × ${v.b} = ${v.t}.`, `${v.t} out of ${v.w * v.h}: ${cut(v.t, v.w * v.h)}`],
      slips: (v): Wrong[] => [[frac(v.w * v.h - v.t, v.w * v.h), 'That’s the part that isn’t shaded.'], [frac(v.a, v.w), 'That compares only the widths. Compare the areas.'], [frac(v.a * v.b, v.w * v.h - v.a * v.b), 'The bottom is the whole shape, the small one included.'], [frac(2 * (v.a + v.b), 2 * (v.w + v.h)), 'That compares the distances around. Compare the areas.']],
    },
    {
      kind: 'two circles', at: [0, 5, 0], told: true, tight: true,
      make: (r) => until(() => { const R1 = r.int(4, 15), r1 = r.int(2, R1 - 1), out = r.bool(), t = out ? R1 * R1 - r1 * r1 : r1 * r1; return r1 / R1 > 0.75 || r1 / R1 < 0.33 ? null : { q: `${AIM}${LOWEST}`, v: { R: R1, r: r1, out: Number(out), t }, fig: aim(['circle', R1], ['circle', r1], out ? 'outside' : 'inside'), frac: frac(t, R1 * R1) } }),
      steps: (v) => ['A circle’s area is π times its radius squared. Both areas have the π, so it cancels, and the squares are all you need.', `Big: ${v.R} × ${v.R} = ${v.R * v.R}. Small: ${v.r} × ${v.r} = ${v.r * v.r}.${v.out ? ` Between them: ${v.R * v.R} − ${v.r * v.r} = ${v.t}.` : ''}`, `${v.t} out of ${v.R * v.R}: ${cut(v.t, v.R * v.R)}`],
      slips: (v): Wrong[] => [[frac(v.out ? v.R - v.r : v.r, v.R), 'That compares the radiuses. Areas go by their squares.'], [frac(v.R * v.R - v.t, v.R * v.R), 'That’s the part that isn’t shaded.'], ...(v.out ? [[frac((v.R - v.r) ** 2, v.R * v.R), 'Square each radius first, then take one from the other.'] as Wrong] : [])],
    },
    {
      kind: 'circle and square', at: [0, 0, 5], told: true, tight: true,
      make: (r) => until(() => { const out = r.bool(), fit = r.bool(0.4), s = r.int(3, 10), side = fit ? 2 * s : 2 * s + r.int(2, 8), f: Frac = frac(314 * s * s, 100 * side * side), g = out ? frac(f.q - f.p, f.q) : f, p = wholePercent(g); return !p || (2 * s) / side < 0.4 ? null : { q: `Use 3.14 for π. ${AIM}, to the nearest whole percent?`, v: { s, side, out: Number(out) }, fig: aim(['rectangle', side, side], ['circle', s], out ? 'outside' : 'inside'), raw: p.raw, places: 0 } }),
      steps(v) { const c = 314 * v.s * v.s, all = v.side * v.side, t = v.out ? 100 * all - c : c; return [`The square is ${v.side} × ${v.side} = ${all}. The circle is 3.14 × ${v.s} × ${v.s} = ${h(c)}.`, ...(v.out ? [`The shaded part is outside the circle: ${all} − ${h(c)} = ${h(t)}.`] : []), `Divide by the whole, ${h(t)} by ${all}, and turn it into a percent: about ${wholePercent(frac(t, 100 * all))!.shown}`] },
      slips(v): Wrong[] { const all = v.side * v.side, pc = (x: Frac): Wrong[1] | null => wholePercent(x)?.shown ?? null, out: Wrong[] = []; const add = (f: Frac, note: string) => { const p = f.p > 0n && f.p < f.q ? pc(f) : null; if (p) out.push([scaled(Number(p), 0), note]) }; add(frac(v.out ? 314 * v.s * v.s : 100 * all - 314 * v.s * v.s, 100 * all), 'That’s the part that isn’t shaded.'); add(frac(314 * 2 * v.s, 100 * all), 'That’s the distance around the circle. Its area is π times the radius squared.'); add(frac(v.s * v.s, all), 'The circle’s area needs π.'); return out },
    },
    {
      kind: 'rectangle in a circle', at: [0, 0, 3], told: true, tight: true,
      make: (r) => until(() => { const R1 = r.int(5, 12), a = 2 * r.int(2, 6), b = r.int(3, 8), p = wholePercent(frac(100 * a * b, 314 * R1 * R1)); return !p || a * a + b * b > 3 * R1 * R1 || a === b || a / R1 < 0.6 || b / R1 < 0.6 || (a / 2) ** 2 + (b / 2) ** 2 >= R1 * R1 * 0.92 ? null : { q: `Use 3.14 for π. ${AIM}, to the nearest whole percent?`, v: { w: a, h: b, R: R1 }, fig: aim(['circle', R1], ['rectangle', a, b], 'inside'), raw: p.raw, places: 0 } }),
      steps(v) { const c = 314 * v.R * v.R; return [`The circle is the whole: 3.14 × ${v.R} × ${v.R} = ${h(c)}.`, `The shaded rectangle is ${v.w} × ${v.h} = ${v.w * v.h}.`, `Divide ${v.w * v.h} by ${h(c)}, and turn it into a percent: about ${wholePercent(frac(100 * v.w * v.h, c))!.shown}`] },
      slips(v): Wrong[] { const out: Wrong[] = [], add = (f: Frac, note: string) => { const p = f.p > 0n && f.p < f.q ? wholePercent(f) : null; if (p) out.push([scaled(Number(p.shown), 0), note]) }; add(frac(v.w * v.h, v.R * v.R), 'The circle’s area needs π.'); add(frac(100 * v.w * v.h, 628 * v.R), 'That’s the distance around the circle. Its area is π times the radius squared.'); add(frac(314 * v.R * v.R - 100 * v.w * v.h, 314 * v.R * v.R), 'That’s the part that isn’t shaded.'); return out },
    },
    {
      kind: 'work back to a size', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const k = r.int(2, 6), s = r.int(2, 9), a = r.int(1, k - 1), circle = r.bool(0.4); return low(a, k) !== `${a}/${k}` ? null : { q: circle ? `A round target has a radius of ${s * k} inches, with a round center. A point on the target is picked at random, and the probability that it’s in the center is ${a * a}/${k * k}. What is the center’s radius, in inches?` : `A square board has sides of ${s * k} inches, with a smaller square painted on it. A point on the board is picked at random, and the probability that it’s painted is ${a * a}/${k * k}. How long is the small square’s side, in inches?`, v: { k, s, a, circle: Number(circle) }, num: s * a } }),
      steps: (v) => [`The probability compares areas, and areas go by the square of the ${v.circle ? 'radius' : 'side'}.`, `${v.a * v.a}/${v.k * v.k} is ${v.a}/${v.k} × ${v.a}/${v.k}, so the small ${v.circle ? 'radius' : 'side'} is ${v.a}/${v.k} of the big one.`, `${v.a}/${v.k} × ${v.s * v.k} = ${v.s * v.a}`],
      slips: (v): Wrong[] => [[frac(v.s * v.a * v.a, v.k), `That takes the probability of the length. It’s for areas, so find what multiplies by itself to give it.`], [v.s * v.a * v.s * v.a, 'That’s an area. The question asks for a length.'], [v.s * v.k - v.s * v.a, `That’s how much ${v.circle ? 'radius' : 'side'} is left over.`]],
    },
  ])

export const CHANCE_BASICS: Readonly<Record<string, FullMaker>> = { 'ma.s23.01': S2301, 'ma.s23.02': S2302, 'ma.s23.03': S2303, 'ma.s23.07': S2307, 'ma.s23.08': S2308, 'ma.s23.09': S2309, 'ma.s23.10': S2310, 'ma.s23.12': S2312 }
