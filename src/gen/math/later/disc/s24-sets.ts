// Strand 24, first part: sets, counting two or three sets that overlap, and
// truth tables. In the notation `A and B` is drawn with ∩, `A or B` with ∪ and
// `not A` with a dash, so a question reads as words wherever the signs can't show.

import type { Counts, Venn } from '../../../../diagram/types.ts'
import {
  choice, four, frac, judged, judgedSlips, judgedSteps, keep, lcm, list, m, mixOf, nums, pl, range, S, skill, someOf, txt, txts, until, wd, words,
  type Claim, type FullMaker, type R, type Vals, type Wrong,
} from './kit.ts'

const text = (o: Record<string, unknown>): Vals => o as unknown as Vals

// ---------- sets, as expressions ----------

/** A set made from two: whether something in A or not, and in B or not, is in it. */
type Two = (a: boolean, b: boolean) => boolean
/** Written with X and Y, which stand for whichever two letters the question uses. */
const EXPR: Readonly<Record<string, readonly [Two, string]>> = {
  'X and Y': [(a, b) => a && b, 'what’s in both'], 'X or Y': [(a, b) => a || b, 'what’s in either one, or both'], X: [(a) => a, 'everything in X, shared or not'],
  'not X': [(a) => !a, 'everything outside X'], 'not Y': [(_, b) => !b, 'everything outside Y'], 'X and not Y': [(a, b) => a && !b, 'what’s in X and outside Y'], 'not X and Y': [(a, b) => !a && b, 'what’s in Y and outside X'],
  'not (X or Y)': [(a, b) => !(a || b), 'what’s outside both circles'], 'not (X and Y)': [(a, b) => !(a && b), 'everything but the shared part'], 'X or not Y': [(a, b) => a || !b, 'what’s in X, and everything outside Y'], 'not X or Y': [(a, b) => !a || b, 'what’s in Y, and everything outside X'],
  'not X and not Y': [(a, b) => !a && !b, 'what’s outside X and outside Y too'], 'not X or not Y': [(a, b) => !a || !b, 'whatever is outside at least one of them'], 'not (X and not Y)': [(a, b) => !(a && !b), 'everything but the part that’s only in X'], 'not (not X)': [(a) => a, 'outside the outside of X, which is X'],
}
const PAIRS = ['AB', 'PQ', 'ST', 'MN', 'CD'] as const
const named = (e: string, two: string): string => e.replace(/X/g, two[0]).replace(/Y/g, two[1])
/** The four parts of the picture: only the first, both, only the second, neither. */
const PARTS = [[true, false], [true, true], [false, true], [false, false]] as const
const partsOf = (e: string): number[] => PARTS.flatMap(([a, b], i) => (EXPR[e][0](a, b) ? [i] : []))

const S2401 = skill('ma.s24.01',
  'Sorting things that can belong to more than one group.',
  `A set is a collection of things. ${m('A and B')} is what’s in both sets. ${m('A or B')} is what’s in either one, or in both. ${m('not A')} is everything outside A. In a picture each set is a circle. Where two circles overlap is ${m('A and B')}.`,
  [
    {
      kind: 'in both, or in either', at: [6, 0, 0], same: (v) => ['lists', txt(v, 'a'), txt(v, 'b'), v.both],
      make: (r) => until(() => {
        const [A, B] = r.pick(PAIRS), hi = r.pick([9, 12, 15]), a = someOf(r, r.int(4, 5), 1, hi), b = someOf(r, r.int(3, 4), 1, hi), shared = a.filter((x) => b.includes(x)), both = r.bool()
        if (shared.length < 1 || shared.length > 3 || shared.length === b.length) return null
        const got = both ? shared : [...new Set([...a, ...b])]
        return { q: `${m(`${A} = {${a.join(', ')}}`)} and ${m(`${B} = {${b.join(', ')}}`)}. What’s in ${m(`${A} ${both ? 'and' : 'or'} ${B}`)}? List every one.`, v: text({ two: A + B, a: keep(a), b: keep(b), both: Number(both) }), text: list(got), form: 'set' }
      }),
      steps(v) {
        const [A, B] = txt(v, 'two'), a = nums(v, 'a'), b = nums(v, 'b'), sh = a.filter((x) => b.includes(x)), new_ = b.filter((x) => !a.includes(x))
        return v.both ? [`Go through ${A}, and keep each number that’s in ${B} too.`, `The ones in both: ${m(list(sh))}`]
          : [`Start with all of ${A}: ${a.join(', ')}.`, `Add what ${B} has that ${A} doesn’t: ${new_.join(', ')}.`, `Nothing is listed twice: ${m(list([...a, ...new_]))}`]
      },
      slips(v): Wrong[] { const a = nums(v, 'a'), b = nums(v, 'b'), sh = a.filter((x) => b.includes(x)), all = [...new Set([...a, ...b])]; return [v.both ? [list(all), 'That’s everything in either one. This asks for what’s in both.'] : [list(sh), 'That’s only what they share. This asks for what’s in either one.'], ...(v.both ? [] : [[list(all.filter((x) => !sh.includes(x))), 'The ones in both count too.'] as Wrong])] },
    },
    {
      kind: 'read the circles', at: [5, 6, 0],
      make: (r, tier) => until(() => {
        const two = r.pick(PAIRS), n = [r.int(3, 19), r.int(2, 14), r.int(3, 19), r.int(2, 15)], e = r.pick(tier === 1 ? ['X and Y', 'X', 'X and not Y'] : ['X or Y', 'not X', 'not Y', 'not (X or Y)', 'X and not Y'])
        if (new Set(n).size < 4) return null
        const at = partsOf(e), v: Venn = { kind: 'venn', names: [two[0], two[1]], parts: n.map(String) as Venn['parts'] }
        return { q: `The numbers say how many things are in each part. How many are in ${m(named(e, two))}?`, v: text({ two, e, n: keep(n) }), fig: v, num: at.reduce((s, i) => s + n[i], 0) }
      }),
      steps(v) { const two = txt(v, 'two'), e = txt(v, 'e'), n = nums(v, 'n'), at = partsOf(e); return [`${m(named(e, two))} is ${named(EXPR[e][1], two)}.`, at.length === 1 ? `That’s one part of the picture: ${n[at[0]]}` : `Add those parts: ${at.map((i) => n[i]).join(' + ')} = ${at.reduce((s, i) => s + n[i], 0)}`] },
      slips(v): Wrong[] {
        const e = txt(v, 'e'), n = nums(v, 'n'), two = txt(v, 'two'), sum = (x: string) => partsOf(x).reduce((s, i) => s + n[i], 0)
        const near: Record<string, readonly [string, string][]> = {
          'X and Y': [['X or Y', 'That’s everything in either circle. This asks for the part they share.']], X: [['X and not Y', `The shared part is in ${two[0]} too, so add it.`]], 'X and not Y': [['X', `That has the shared part in it, and that part is in ${two[1]}.`], ['X and Y', 'That’s the shared part. This asks for the part outside the other circle.']],
          'X or Y': [['X and Y', 'That’s only the shared part.']], 'not X': [['not X and Y', 'The things outside both circles are outside this one too.'], ['X', 'That’s what’s inside. This asks for what’s outside.']], 'not Y': [['X and not Y', 'The things outside both circles are outside this one too.'], ['Y', 'That’s what’s inside. This asks for what’s outside.']], 'not (X or Y)': [['not (X and Y)', 'That’s everything but the shared part. This one is outside both circles.'], ['X or Y', 'That’s what’s inside the circles. This asks for what’s outside.']],
        }
        const all = near[e].map(([x, why]): Wrong => [x === 'Y' ? n[1] + n[2] : sum(x), why])
        return e === 'X or Y' ? [...all, [n[0] + 2 * n[1] + n[2], 'That counts the shared part twice.'], [n[0] + n[2], 'The shared part counts too. “Or” includes both.']] : all
      },
    },
    {
      kind: 'from two rules', at: [0, 6, 0], told: true,
      make: (r) => until(() => {
        const hi = r.pick([12, 14, 15, 16, 18, 20]), [i, j] = r.shuffle(range(RULES.length)).slice(0, 2), e = r.pick(['X and Y', 'X and not Y', 'not (X or Y)', 'not X and Y']), got = range(hi, 1).filter((x) => EXPR[e][0](RULES[i][1](x), RULES[j][1](x)))
        return got.length < 2 || got.length > 5 ? null : { q: `Sort the whole numbers from 1 to ${hi}. A is ${RULES[i][0]} and B is ${RULES[j][0]}. What’s in ${m(named(e, 'AB'))}? List every one.`, v: text({ hi, i, j, e }), text: list(got), form: 'set' }
      }),
      steps(v) { const { hi, i, j } = v, e = txt(v, 'e'), all = range(hi, 1), a = all.filter(RULES[i][1]), b = all.filter(RULES[j][1]); return [`A is ${a.join(', ')}.`, `B is ${b.join(', ')}.`, `${m(named(e, 'AB'))} is ${named(EXPR[e][1], 'AB').replace('circles', 'sets')}: ${m(list(all.filter((x) => EXPR[e][0](RULES[i][1](x), RULES[j][1](x)))))}`] },
      slips(v): Wrong[] { const all = range(v.hi, 1), e = txt(v, 'e'), of = (x: string) => list(all.filter((k) => EXPR[x][0](RULES[v.i][1](k), RULES[v.j][1](k)))); return ([['X and Y', 'That’s what’s in both.'], ['X', 'That’s all of A.'], ['not X and Y', 'That’s in B and outside A.'], ['X and not Y', 'That’s in A and outside B.'], ['X or Y', 'That’s in at least one of them.'], ['not (X and Y)', 'That’s everything but what they share.']] as const).filter(([x]) => x !== e && of(x)).map(([x, why]): Wrong => [of(x), why]) },
    },
    {
      kind: 'the same set', at: [0, 0, 6], same: (v) => ['same', txt(v, 'e')],
      make: (r) => until(() => {
        const two = r.pick(PAIRS), e = r.pick(['not (X or Y)', 'not (X and Y)', 'not (X and not Y)', 'not X and not Y', 'not X or not Y', 'not X or Y', 'not (not X)']), same = (x: string) => partsOf(x).join() === partsOf(e).join()
        const right = r.pick(Object.keys(EXPR).filter((x) => x !== e && same(x))), wrong = r.shuffle(Object.keys(EXPR).filter((x) => !same(x))).sort((x, y) => miss(e, x) - miss(e, y)).slice(0, 3), t = (x: string) => m(named(x, two))
        return { q: `Which is always the same set as ${t(e)}?`, v: text({ two, e, right }), ...four([t(right), 'They’re the same parts of the picture, whatever is in the sets.'], ...wrong.map((x) => [t(x), `That’s ${named(EXPR[x][1], two)}.`] as const)) }
      }),
      steps(v, p) { const two = txt(v, 'two'), e = txt(v, 'e'); return ['Think of the four parts of the picture: only one circle, both, only the other, and outside.', `${m(named(e, two))} is ${named(EXPR[e][1], two)}.`, `That’s also ${named(EXPR[txt(v, 'right')][1], two)}: ${choice(p)}`] },
    },
    {
      kind: 'mark the parts', at: [0, 0, 5], same: (v) => ['parts', txt(v, 'e')],
      make(r) {
        const two = r.pick(PAIRS), e = r.pick(['not (X and Y)', 'X or not Y', 'not X or Y', 'not X', 'not Y', 'not (X and not Y)', 'not (X or Y)'])
        return { q: `The picture’s four parts are numbered. Which are in ${m(named(e, two))}? List every one.`, v: text({ two, e }), fig: { kind: 'venn', names: [two[0], two[1]], parts: ['1', '2', '3', '4'] }, text: partsOf(e).map((i) => i + 1).join(', '), form: 'set' }
      },
      steps(v) { const two = txt(v, 'two'), e = txt(v, 'e'), at = partsOf(e); return [`Part 1 is only in ${two[0]}, 2 is in both, 3 is only in ${two[1]}, and 4 is in neither.`, `${m(named(e, two))} is ${named(EXPR[e][1], two)}.`, `So it’s these parts: ${m(at.map((i) => i + 1).join(', '))}`] },
      slips(v): Wrong[] { const at = partsOf(txt(v, 'e')).map((i) => i + 1), out = [1, 2, 3, 4].filter((i) => !at.includes(i)); return [[list(out), 'Those are the parts outside it.'], ...(at.includes(4) && at.length > 1 ? [[list(at.filter((i) => i !== 4)), 'Part 4 is outside both circles, and it counts here.'] as Wrong] : []), ...(at.includes(2) && at.length > 1 ? [[list(at.filter((i) => i !== 2)), 'Look at part 2 again. It’s in both circles.'] as Wrong] : [])] },
    },
    {
      kind: 'how many subsets', at: [0, 0, 3], told: true, same: (v) => ['subsets', v.n, v.i],
      make(r) { const n = r.int(3, 9), i = r.int(0, 2); return { q: `A set has ${n} things in it. A subset is any of them put together: all of them, some of them, or none. ${['How many subsets does it have?', 'How many subsets leave at least one thing out?', 'How many subsets have at least one thing in them?'][i]}`, v: { n, i }, num: 2 ** n - Number(i > 0) } },
      steps: (v) => ['Each thing is either in a subset or not. That’s 2 choices for each.', `So there are ${range(v.n).map(() => '2').join(' × ')} = ${2 ** v.n}${v.i ? '.' : ''}`, ...(v.i ? [`${v.i === 1 ? 'One of those leaves nothing out' : 'One of those is empty'}: ${2 ** v.n} − 1 = ${2 ** v.n - 1}`] : [])],
      slips: (v): Wrong[] => [[v.n * 2, 'The twos multiply. Each new thing doubles the count.'], [v.n ** 2, `It’s ${v.n} twos multiplied, not ${v.n} times itself.`], [v.i ? 2 ** v.n : 2 ** v.n - 1, v.i ? 'One of those doesn’t fit. Take it away.' : 'The one with everything and the one with nothing both count here.'], [v.n, 'That’s only the subsets with one thing in them.']],
    },
  ])
/** How unlike two expressions' parts are: a wrong choice that's one part off is the most tempting. */
function miss(e: string, x: string): number { const a = partsOf(e), b = partsOf(x); return range(4).filter((i) => a.includes(i) !== b.includes(i)).length }
const RULES: readonly (readonly [string, (x: number) => boolean])[] = [
  ['the even numbers', (x) => x % 2 === 0], ['the multiples of 3', (x) => x % 3 === 0], ['the numbers over 9', (x) => x > 9], ['the primes', (x) => [2, 3, 5, 7, 11, 13, 17, 19].includes(x)], ['the square numbers', (x) => [1, 4, 9, 16].includes(x)], ['the multiples of 4', (x) => x % 4 === 0], ['the factors of 12', (x) => 12 % x === 0], ['the odd numbers', (x) => x % 2 === 1], ['the numbers under 8', (x) => x < 8],
]

// ---------- 24.02 Inclusion and exclusion ----------

const GROUPS = [['students', 'play a sport', 'play music', 'chess'], ['hikers', 'have water', 'have a map', 'a hat'], ['readers', 'like mysteries', 'like comics', 'poetry'], ['houses', 'have a porch', 'have a garage', 'a garden'], ['apps', 'have a search box', 'have a dark mode', 'a widget'], ['robots', 'have an arm', 'have a camera', 'a light'], ['songs', 'have drums', 'have a piano', 'a violin'], ['shops', 'sell bread', 'sell fruit', 'soup']] as const
const S2402 = skill('ma.s24.02',
  'Counting groups that overlap without counting anything twice.',
  'Add two groups that overlap, and everything they share gets counted twice. So take the shared part away once. For three groups, take away what each pair shares. Then add back what all three share.',
  [
    {
      kind: 'at least one', at: [6, 0, 0], told: true, same: (v) => ['one', v.a, v.b, v.c],
      make: (r) => until(() => { const i = r.int(0, GROUPS.length - 1), [who, x, y] = GROUPS[i], c = r.int(3, 15), a = c + r.int(4, 25), b = c + r.int(4, 25); return a === b ? null : { q: `Of some ${who}, ${a} ${x}, ${b} ${y}, and ${c} ${verb(x)} both. How many ${verb(x)} at least one?`, v: { i, a, b, c }, num: a + b - c } }),
      steps: (v) => [`Add the two groups: ${v.a} + ${v.b} = ${v.a + v.b}.`, `The ${v.c} in both were counted twice, so take them away once.`, `${v.a + v.b} − ${v.c} = ${v.a + v.b - v.c}`],
      slips: (v): Wrong[] => [[v.a + v.b, `That counts the ${v.c} in both groups twice.`], [v.a + v.b - 2 * v.c, 'That leaves out the ones in both. They count once.'], [v.a + v.b + v.c, 'The ones in both are in those two numbers already.']],
    },
    {
      kind: 'only one of them', at: [5, 0, 0], told: true, same: (v) => ['only', v.a, v.b, v.c, v.first],
      make: (r) => until(() => { const i = r.int(0, GROUPS.length - 1), [who, x, y] = GROUPS[i], c = r.int(3, 15), a = c + r.int(4, 25), b = c + r.int(4, 25), first = r.bool(); return a === b ? null : { q: `Of some ${who}, ${a} ${x}, ${b} ${y}, and ${c} ${verb(x)} both. How many ${first ? x : y} but don’t ${first ? y : x}?`, v: { i, a, b, c, first: Number(first) }, num: (first ? a : b) - c } }),
      steps: (v) => { const n = v.first ? v.a : v.b; return [`The ${n} includes the ${v.c} in both groups.`, `Take those away: ${n} − ${v.c} = ${n - v.c}`] },
      slips: (v): Wrong[] => [[v.first ? v.a : v.b, `The ${v.c} in both are in that number too.`], [(v.first ? v.b : v.a) - v.c, 'That’s the other group.'], [v.a + v.b - v.c, 'That’s everything in either group.']],
    },
    {
      kind: 'how many in both', at: [0, 6, 0], told: true, same: (v) => ['both', v.n, v.a, v.b, v.z],
      make: (r) => until(() => { const i = r.int(0, GROUPS.length - 1), [who, x, y] = GROUPS[i], c = r.int(3, 18), a = c + r.int(4, 22), b = c + r.int(4, 22), z = r.int(2, 12), n = a + b - c + z; return a === b || c === z ? null : { q: `Of ${n} ${who}, ${a} ${x} and ${b} ${y}. Another ${z} ${verb(x)} neither. How many ${verb(x)} both?`, v: { i, n, a, b, z }, num: c } }),
      steps: (v) => [`Leave out the ${v.z} in neither group: ${v.n} − ${v.z} = ${v.n - v.z} are in at least one.`, `The two groups add up to more than that: ${v.a} + ${v.b} = ${v.a + v.b}.`, `What’s extra was counted twice: ${v.a + v.b} − ${v.n - v.z} = ${v.a + v.b - v.n + v.z}`],
      slips: (v): Wrong[] => [[v.a + v.b - v.n, `That forgets the ${v.z} in neither group.`], [v.n - v.z, 'That’s how many are in at least one group.'], [Math.abs(v.a - v.b), 'The difference of the groups doesn’t say what they share.']],
    },
    {
      kind: 'multiples of either', at: [0, 6, 0], told: true,
      make: (r) => until(() => { const n = r.int(4, 20) * 10, a = r.int(2, 9), b = r.int(a + 1, 12), l = lcm(a, b); return b % a === 0 || l > n ? null : { q: `Look at the whole numbers from 1 to ${n}. How many are multiples of ${a}, of ${b}, or of both?`, v: { n, a, b }, num: Math.floor(n / a) + Math.floor(n / b) - Math.floor(n / l) } }),
      steps: (v) => { const l = lcm(v.a, v.b), f = (k: number) => Math.floor(v.n / k); return [`One in every ${v.a} numbers is a multiple of ${v.a}, so there are ${f(v.a)}. For ${v.b} there are ${f(v.b)}.`, `Multiples of both are multiples of ${l}, and there ${f(l) === 1 ? 'is 1' : `are ${f(l)}`}.`, `Count those once: ${f(v.a)} + ${f(v.b)} − ${f(l)} = ${f(v.a) + f(v.b) - f(l)}`] },
      slips: (v): Wrong[] => { const f = (k: number) => Math.floor(v.n / k); return [[f(v.a) + f(v.b), 'The multiples of both were counted twice.'], ...(lcm(v.a, v.b) < v.a * v.b ? [[f(v.a) + f(v.b) - f(v.a * v.b), `The first multiple of both is ${lcm(v.a, v.b)}. It comes before ${v.a} × ${v.b} = ${v.a * v.b}.`] as Wrong] : []), [f(v.a) + f(v.b) - 2 * f(lcm(v.a, v.b)), 'The multiples of both count once.']] },
    },
    {
      kind: 'three groups', at: [0, 0, 6], told: true, same: (v) => ['three', v.a, v.b, v.c, v.ab, v.ac, v.bc, v.all],
      make: (r) => until(() => {
        const i = r.int(0, GROUPS.length - 1), [who, x, y, z] = GROUPS[i], all = r.int(1, 6), [p, q, s] = [r.int(1, 7), r.int(1, 7), r.int(1, 7)], ab = all + p, ac = all + q, bc = all + s, a = ab + q + r.int(2, 14), b = ab + s + r.int(2, 14), c = ac + s + r.int(2, 14)
        return new Set([ab, ac, bc]).size < 3 ? null : { q: `In a list of ${who}, ${a} ${x}, ${b} ${y} and ${c} ${verb(x)} ${z}. In pairs, ${ab} are in the first two groups, ${ac} in the first and third, and ${bc} in the last two. In all three: ${all}. How many are in at least one group?`, v: { i, a, b, c, ab, ac, bc, all }, num: a + b + c - ab - ac - bc + all }
      }),
      steps: (v) => { const one = v.a + v.b + v.c, two = v.ab + v.ac + v.bc; return [`Add the three groups: ${v.a} + ${v.b} + ${v.c} = ${one}.`, `Each shared pair was counted twice, so take the pairs away: ${v.ab} + ${v.ac} + ${v.bc} = ${two}, and ${one} − ${two} = ${one - two}.`, `The ${v.all} in all three went in three times and came out three times. Put them back: ${one - two} + ${v.all} = ${one - two + v.all}`] },
      slips: (v): Wrong[] => { const one = v.a + v.b + v.c, two = v.ab + v.ac + v.bc; return [[one - two, `The ${v.all} in all three came out as often as they went in. Add them back once.`], [one, 'That counts everything shared more than once.'], [one - two - v.all, 'The ones in all three get added back, not taken away again.']] },
    },
    {
      kind: 'multiples of neither', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const n = r.int(5, 30) * 10, a = r.int(2, 9), b = r.int(a + 1, 12), l = lcm(a, b); return b % a === 0 || l > n ? null : { q: `Look at the whole numbers from 1 to ${n}. How many are not multiples of ${a} and not multiples of ${b}?`, v: { n, a, b }, num: n - Math.floor(n / a) - Math.floor(n / b) + Math.floor(n / l) } }),
      steps: (v) => { const l = lcm(v.a, v.b), f = (k: number) => Math.floor(v.n / k), t = f(v.a) + f(v.b) - f(l); return [`Count the ones that are: ${f(v.a)} multiples of ${v.a} and ${f(v.b)} of ${v.b}.`, `A multiple of both is a multiple of ${l}, and there ${f(l) === 1 ? 'is 1' : `are ${f(l)}`}: ${f(v.a)} + ${f(v.b)} − ${f(l)} = ${t}.`, `The rest are neither: ${v.n} − ${t} = ${v.n - t}`] },
      slips: (v): Wrong[] => { const l = lcm(v.a, v.b), f = (k: number) => Math.floor(v.n / k); return [[f(v.a) + f(v.b) - f(l), 'Those are the ones that are multiples. Take them from the total.'], [v.n - f(v.a) - f(v.b), 'That takes the multiples of both away twice.'], [v.n - f(l), 'That only leaves out the multiples of both.']] },
    },
    {
      kind: 'the least they can share', at: [0, 0, 5], told: true, same: (v) => ['least', v.n, v.a, v.b, v.most],
      make: (r) => until(() => { const i = r.int(0, GROUPS.length - 1), [who, x, y] = GROUPS[i], n = r.int(20, 60), a = r.int(Math.ceil(n / 2), n - 2), b = r.int(Math.ceil(n / 2) - 4, n - 2), most = r.bool(0.35); return a + b - n < 2 || a === b ? null : { q: `Of ${n} ${who}, ${a} ${x} and ${b} ${y}. What is the ${most ? 'greatest' : 'smallest'} number that could ${verb(x)} both?`, v: { i, n, a, b, most: Number(most) }, num: most ? Math.min(a, b) : a + b - n } }),
      steps: (v) => (v.most ? ['They share the most when the smaller group sits inside the bigger one.', `So the most is the smaller group, all of it: ${Math.min(v.a, v.b)}`] : [`They share the least when the groups are spread out over all ${v.n}.`, `The groups add up to ${v.a} + ${v.b} = ${v.a + v.b}, and there are only ${v.n} to go round.`, `So at least this many are in both: ${v.a + v.b} − ${v.n} = ${v.a + v.b - v.n}`]),
      slips: (v): Wrong[] => [v.most ? [v.a + v.b - v.n, 'That’s the smallest number they could share.'] : [Math.min(v.a, v.b), 'That’s the greatest number they could share.'], [0, `They have to share some: the two groups add up to more than ${v.n}.`], [Math.abs(v.a - v.b), 'The difference of the groups doesn’t say what they share.']],
    },
  ])
/** What goes with a group's two things: "play", "have", "like", "sell". */
function verb(x: string): string { return x.split(' ')[0] }

// ---------- 24.03 Truth tables ----------

/** A statement about p, q and r: how it's said, and whether it's true. */
type St = { k: 'v'; s: 'p' | 'q' | 'r' } | { k: 'not'; x: St } | { k: 'and' | 'or' | 'if'; a: St; b: St }
const V = (s: 'p' | 'q' | 'r'): St => ({ k: 'v', s }), p = V('p'), q = V('q'), r_ = V('r'), not = (x: St): St => ({ k: 'not', x }), and = (a: St, b: St): St => ({ k: 'and', a, b }), or = (a: St, b: St): St => ({ k: 'or', a, b }), iff = (a: St, b: St): St => ({ k: 'if', a, b })
type Row = Readonly<Record<string, boolean>>
const holds = (x: St, at: Row): boolean => (x.k === 'v' ? at[x.s] : x.k === 'not' ? !holds(x.x, at) : x.k === 'and' ? holds(x.a, at) && holds(x.b, at) : x.k === 'or' ? holds(x.a, at) || holds(x.b, at) : !holds(x.a, at) || holds(x.b, at))
const said = (x: St): string => { const w = (y: St) => (y.k === 'v' || y.k === 'not' ? said(y) : `(${said(y)})`); return x.k === 'v' ? x.s : x.k === 'not' ? `not ${w(x.x)}` : x.k === 'if' ? `if ${w(x.a)}, then ${w(x.b)}` : `${w(x.a)} ${x.k} ${w(x.b)}` }
const quote = (x: St): string => `“${said(x)}”`
const ROWS: readonly Row[] = [{ p: true, q: true }, { p: true, q: false }, { p: false, q: true }, { p: false, q: false }]
const EIGHT: readonly Row[] = range(8).map((i) => ({ p: i < 4, q: i % 4 < 2, r: i % 2 === 0 }))
const trueIn = (x: St, rows: readonly Row[] = ROWS): number[] => rows.flatMap((w, i) => (holds(x, w) ? [i + 1] : []))
const FIRST: readonly St[] = [and(p, q), or(p, q), and(p, not(q)), or(p, not(q)), and(not(p), q), or(not(p), q), not(or(p, q)), not(and(p, q)), and(not(p), not(q)), not(p), not(q)]
const SECOND: readonly St[] = [iff(p, q), iff(q, p), iff(p, not(q)), iff(not(p), q), iff(not(p), not(q)), iff(not(q), not(p)), or(not(p), not(q)), not(iff(p, q)), not(and(p, not(q))), iff(not(q), p), or(q, not(p))]
const ALWAYS: readonly St[] = [or(p, not(p)), iff(p, p), iff(and(p, q), p), iff(p, or(p, q)), iff(and(p, q), or(p, q)), or(iff(p, q), iff(q, p)), not(and(p, not(p))), iff(and(p, not(p)), q)]
const SOMETIMES: readonly St[] = [or(p, q), iff(p, q), iff(or(p, q), p), iff(p, and(p, q)), and(p, not(p)), iff(p, not(p)), not(and(p, q)), or(p, not(q)), iff(iff(p, q), p)]
const THREE: readonly St[] = [and(p, and(q, r_)), or(p, or(q, r_)), or(p, and(q, r_)), and(p, or(q, r_)), and(or(p, q), not(r_)), or(and(p, q), r_), iff(and(p, q), r_), iff(p, or(q, r_)), iff(p, and(q, r_)), and(not(p), or(q, r_)), or(not(p), and(q, r_)), iff(or(p, q), r_), and(iff(p, q), r_), not(or(p, or(q, r_))), or(iff(p, q), r_)]
const table = (): Counts => ({ kind: 'counts', cols: ['p', 'q'], rows: ROWS.map((w, i): [string, ...string[]] => [String(i + 1), w.p ? 'T' : 'F', w.q ? 'T' : 'F']) })
/** What each word asks for. */
const RULE: Record<string, string> = { and: '“And” is true only when both sides are.', or: '“Or” is false only when both sides are.', if: '“If … then” is false only when the first part is true and the second is false.', not: '“Not” swaps true and false.', v: '' }
const outer = (x: St): string => (x.k === 'not' && x.x.k !== 'v' ? `${RULE[x.x.k]} Then “not” swaps it.` : RULE[x.k])
/** The two sides of a statement where they aren't plain letters, worked out row by row. */
const inside = (x: St, rows = ROWS): string[] => { const ys = x.k === 'v' || x.k === 'not' ? (x.k === 'not' && x.x.k !== 'v' ? [x.x] : []) : [x.a, x.b].filter((y) => y.k !== 'v'); return ys.map((y) => { const t = trueIn(y, rows); return `${quote(y)} is true in ${t.length === 0 ? 'no row' : t.length === rows.length ? 'every row' : `row${t.length > 1 ? 's' : ''} ${words(t.map(String))}`}.` }) }
/** A statement with one letter on its own, by whether that letter is true: how many of each four rows it holds in, and why. */
function halves(x: St): { say: string; n: number }[] {
  const top = x.k === 'not' ? x.x : x, sides = top.k === 'v' || top.k === 'not' ? [] : [top.a, top.b], alone = (y: St): string => (y.k === 'v' ? y.s : y.k === 'not' && y.x.k === 'v' ? y.x.s : ''), l = alone(sides.find(alone)!), part = sides.find((y) => !alone(y))!
  return [true, false].map((on) => {
    const rows = EIGHT.filter((w) => w[l] === on), n = trueIn(x, rows).length, like = rows.every((w) => holds(x, w) === holds(part, w)), four = `When ${l} is ${tf(on)}, that’s ${on ? '4' : 'the other 4'} rows.`
    return { n, say: `${four} ${n === 4 ? 'It’s true in all of them.' : n === 0 ? 'It’s false in all of them.' : `There it’s true when ${quote(part)} is ${tf(like)}, and that’s ${n}.`}` }
  })
}
const find = (pool: readonly St[], i: number): St => pool[i]
const tf = (b: boolean): string => (b ? 'true' : 'false')

const S2403 = skill('ma.s24.03',
  'Working out when a statement built from smaller ones is true.',
  'The statement “p and q” is true only when both are. “p or q” is true when at least one is. “Not p” is true when p is false. “If p, then q” makes a promise, and only p true with q false breaks it. A truth table checks every way the parts can be true (T) or false (F).',
  [
    {
      kind: 'one case', at: [5, 0, 0], same: (v) => ['case', v.i, v.w],
      make(r) { const i = r.int(0, FIRST.length - 1), w = r.int(0, 3), x = FIRST[i]; return { q: `p is ${tf(ROWS[w].p)} and q is ${tf(ROWS[w].q)}. Is ${quote(x)} true?`, v: { i, w }, yes: holds(x, ROWS[w]) } },
      steps(v) { const x = FIRST[v.i], w = ROWS[v.w], sides = x.k === 'and' || x.k === 'or' ? [x.a, x.b].filter((y) => y.k === 'not') : []; return [...sides.map((y) => `${quote(y)} is ${tf(holds(y, w))}, since ${said((y as { x: St }).x)} is ${tf(!holds(y, w))}.`), ...(x.k === 'not' && x.x.k !== 'v' ? [`${quote(x.x)} is ${tf(holds(x.x, w))}.`] : []), outer(x), holds(x, w) ? 'So the whole statement is true: yes' : 'So the whole statement is false: no'] },
    },
    {
      kind: 'every row', at: [6, 6, 0], same: (v) => ['rows', v.hard, v.i],
      make(r, tier) { const hard = Number(tier === 2), i = r.int(0, (hard ? SECOND : FIRST).length - 1), x = find(hard ? SECOND : FIRST, i); return { q: `In which rows is ${quote(x)} true? List every one.`, v: { hard, i }, fig: table(), text: trueIn(x).join(', '), form: 'set' } },
      steps: (v) => { const x = find(v.hard ? SECOND : FIRST, v.i); return [...inside(x), outer(x), `So it’s true in these rows: ${m(trueIn(x).join(', '))}`] },
      slips(v): Wrong[] {
        const x = find(v.hard ? SECOND : FIRST, v.i), at = trueIn(x), out = [1, 2, 3, 4].filter((i) => !at.includes(i)), swap = x.k === 'if' ? iff(x.b, x.a) : null
        return [[list(out), 'Those are the rows where it’s false.'], ...(x.k === 'if' ? [[list(trueIn(and(x.a, x.b))), 'When the first part is false, the promise isn’t broken. So “if … then” is true there too.'] as Wrong, [list(trueIn(swap!)), 'That’s the promise the other way round.'] as Wrong] : []), ...(x.k === 'or' ? [[list(at.filter((i) => !(holds(x.a, ROWS[i - 1]) && holds(x.b, ROWS[i - 1])))), 'In math, “or” is true when both sides are, too.'] as Wrong] : [])].filter(([t]) => t !== '') as Wrong[]
      },
    },
    {
      kind: 'how many rows', at: [0, 5, 0], told: true, same: (v) => ['eight', v.i],
      make(r) { const i = r.int(0, THREE.length - 1), x = THREE[i]; return { q: `Each of p, q and r can be true or false, so a table has 8 rows. In how many rows is ${quote(x)} true?`, v: { i }, num: trueIn(x, EIGHT).length } },
      steps(v) { const x = THREE[v.i], [first, second] = halves(x); return [outer(x), first.say, second.say, `${first.n} + ${second.n} = ${first.n + second.n}`] },
      slips(v): Wrong[] { const x = THREE[v.i], n = trueIn(x, EIGHT).length; return [[8 - n, 'That’s how many rows make it false.'], ...(x.k === 'if' ? [[EIGHT.filter((w) => holds(x.a, w) && holds(x.b, w)).length, 'Whenever its first part is false, “if … then” is true.'] as Wrong] : []), [4, 'Count row by row. It isn’t half.']] },
    },
    {
      kind: 'says the same', at: [0, 0, 6], same: (v) => ['same', v.i],
      make: (r) => until(() => {
        const pool = [...FIRST, ...SECOND], i = r.int(0, pool.length - 1), x = pool[i], key = trueIn(x).join(), t = (y: St) => `“${said(y)}”`
        const right = r.shuffle(pool.filter((y) => y !== x && trueIn(y).join() === key)), wrong = r.shuffle(pool.filter((y) => trueIn(y).join() !== key && y.k !== 'v')).filter((y, j, all) => all.findIndex((z) => trueIn(z).join() === trueIn(y).join()) === j)
        if (!right.length || wrong.length < 3) return null
        const gap = (y: St) => { const row = ROWS.findIndex((w) => holds(x, w) !== holds(y, w)), w = ROWS[row]; return `Try p ${tf(w.p)} and q ${tf(w.q)}: this one is ${tf(holds(y, w))} and the other is ${tf(holds(x, w))}.` }
        return { q: `Which is true in exactly the same rows as ${quote(x)}?`, v: { i, at: keep(trueIn(right[0])) as unknown as number }, ...four([t(right[0]), 'They match in all four rows.'], ...wrong.slice(0, 3).map((y) => [t(y), gap(y)] as const)) }
      }),
      steps: (v, pr) => { const x = [...FIRST, ...SECOND][v.i], at = trueIn(x); return [`Go through the four rows: both true, only p, only q, neither.`, `${quote(x)} is true in ${pl(at.length, 'row')}: ${words(at.map((i) => ['both true', 'only p', 'only q', 'neither'][i - 1]))}.`, `The other one with exactly those rows: ${choice(pr)}`] },
    },
    {
      kind: 'true whatever happens', at: [0, 0, 5], told: true, same: (_, pr) => ['always', pr.prompt],
      make(r) {
        const say = (x: St): Claim => { const at = trueIn(x), out = ROWS.findIndex((w) => !holds(x, w)); return at.length === 4 ? [`${quote(x)}.`, true, 'It comes out true in all four rows.'] : [`${quote(x)}.`, false, `It’s false when p is ${tf(ROWS[out].p)} and q is ${tf(ROWS[out].q)}.`] }
        return judged('Some statements are true whatever p and q are.', mixOf(r, [...ALWAYS, ...SOMETIMES].map(say)), 'Which of these are?')
      },
      steps: (v) => judgedSteps(v, 'always true', 'not always'), slips: judgedSlips,
    },
  ])

export const SET_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s24.01': S2401, 'ma.s24.02': S2402, 'ma.s24.03': S2403 }
export { frac, S, txts, wd }
export type { R }
