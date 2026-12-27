// Strand 24, statements about whole numbers: a statement and its converse
// (24.04), "every" and "some" (24.05), and arguments from odd and even and what
// divides what (24.08). A statement is put together from kinds of numbers, so
// that a checker can try it on every number up to a few hundred.

import { Cap, choice, four, frac, judged, judgedSlips, judgedSteps, m, mixOf, pl, range, S, skill, until, wd, words, type Claim, type FullMaker, type Wrong } from './kit.ts'

// ---------- kinds of numbers ----------

/** A kind of whole number: how one is named, how several are, and the test. */
type Kind = readonly [one: string, many: string, is: (x: number) => boolean]
const prime = (x: number): boolean => x > 1 && range(Math.floor(Math.sqrt(x)) - 1, 2).every((d) => x % d !== 0)
const of = (k: number): Kind => [`a multiple of ${k}`, `multiples of ${k}`, (x) => x % k === 0]
const EVEN: Kind = ['even', 'even numbers', (x) => x % 2 === 0], ODD: Kind = ['odd', 'odd numbers', (x) => x % 2 === 1]
const ends = (k: number): Kind => [`a number that ends in ${k}`, `numbers that end in ${k}`, (x) => x % 10 === k]
const over = (k: number): Kind => [`over ${k}`, `numbers over ${k}`, (x) => x > k]
const SQUARE: Kind = ['a square number', 'square numbers', (x) => Number.isInteger(Math.sqrt(x))], PRIME: Kind = ['a prime over 2', 'primes over 2', (x) => x > 2 && prime(x)]
const UP = 400
const every = (a: Kind, b: Kind): boolean => range(UP, 1).every((x) => !a[2](x) || b[2](x))
const breaks = (a: Kind, b: Kind): number => range(UP, 1).find((x) => a[2](x) && !b[2](x)) ?? 0
/** Pairs where the first kind is always the second, and not the other way round. */
const ONE_WAY: readonly (readonly [Kind, Kind])[] = ([[of(6), EVEN], [of(4), EVEN], [of(9), of(3)], [of(12), of(4)], [of(10), of(5)], [ends(5), of(5)], [ends(0), EVEN], [PRIME, ODD], [of(15), of(3)], [over(20), over(12)], [ends(5), ODD], [of(8), of(4)], [of(14), of(7)], [ends(4), EVEN], [of(6), of(3)], [of(20), ends(0)]] as const)
const sayIf = (a: string, b: string): string => `If ${a}, then ${b}.`
/** "is a multiple of 6", "isn’t even", "ends in 5", "doesn’t end in 5". */
const does = ([one]: Kind, yes = true): string => { const e = /^a number that ends (in .+)$/.exec(one), d = /^a number whose digits (add up .+)$/.exec(one); return e ? (yes ? `ends ${e[1]}` : `doesn’t end ${e[1]}`) : d ? (yes ? `has digits that ${d[1]}` : `doesn’t have digits that ${d[1]}`) : `${yes ? 'is' : 'isn’t'} ${one}` }
const also = (k: Kind): string => does(k).replace(/^is /, 'is also ').replace(/^(ends|has)/, 'also $1')
/** The same after "to" and after "without": "end in 5", "being even". */
const todo = (k: Kind): string => does(k).replace(/^is /, 'be ').replace(/^ends/, 'end').replace(/^has/, 'have')
const being = (k: Kind): string => does(k).replace(/^is /, 'being ').replace(/^ends/, 'ending').replace(/^has/, 'having')
const n_ = (k: Kind, yes = true): string => `n ${does(k, yes)}`
/** At the start of a line, where an "N" would be another letter. */
const N_ = (k: Kind): string => `${m('n')} ${does(k)}`

// ---------- 24.04 Converse, inverse and contrapositive ----------

const WANT = ['converse', 'inverse', 'contrapositive'] as const
const DOES = { converse: 'swaps the two parts', inverse: 'puts “not” in both parts', contrapositive: 'swaps the two parts and puts “not” in both' } as const
/** A rule about everyday things: what it's about, each part, and each part's opposite. */
const RULES: readonly { p: string; q: string; notP: string; notQ: string; aboutP: string; aboutQ: string }[] = [
  { p: 'it rained', q: 'the path is wet', notP: 'it didn’t rain', notQ: 'the path is dry', aboutP: 'the rain', aboutQ: 'the path' },
  { p: 'the library is open', q: 'its sign is lit', notP: 'the library is closed', notQ: 'its sign is dark', aboutP: 'the library', aboutQ: 'the sign' },
  { p: 'the battery is dead', q: 'the lamp is off', notP: 'the battery still works', notQ: 'the lamp is on', aboutP: 'the battery', aboutQ: 'the lamp' },
  { p: 'the bell rang', q: 'the hall is full', notP: 'the bell hasn’t rung', notQ: 'the hall isn’t full', aboutP: 'the bell', aboutQ: 'the hall' },
  { p: 'the oven is on', q: 'its door is warm', notP: 'the oven is off', notQ: 'its door is cool', aboutP: 'the oven', aboutQ: 'the door' },
  { p: 'the gate is locked', q: 'the red light is on', notP: 'the gate is unlocked', notQ: 'the red light is off', aboutP: 'the gate', aboutQ: 'the light' },
  { p: 'the file is saved', q: 'its name is in the list', notP: 'the file isn’t saved', notQ: 'its name isn’t in the list', aboutP: 'the file', aboutQ: 'the list' },
  { p: 'the train is late', q: 'the platform is crowded', notP: 'the train is on time', notQ: 'the platform isn’t crowded', aboutP: 'the train', aboutQ: 'the platform' },
]
const S2404 = skill('ma.s24.04',
  'Telling what an “if … then” says, and what it doesn’t.',
  'Take “if p, then q”. Its converse swaps the parts: if q, then p. Its inverse puts “not” in both. Its contrapositive does both of those. Only the contrapositive always says the same thing as the original. The converse can be false even when the original is true.',
  [
    {
      kind: 'name the turned one', at: [6, 0, 0], told: true, same: (v) => ['name', v.i, v.w],
      make(r) {
        const i = r.int(0, ONE_WAY.length - 1), [a, b] = ONE_WAY[i], w = r.int(0, 2), all: Record<string, string> = { converse: sayIf(n_(b), n_(a)), inverse: sayIf(n_(a, false), n_(b, false)), contrapositive: sayIf(n_(b, false), n_(a, false)), other: sayIf(n_(a), n_(b, false)) }, right = WANT[w]
        return { q: `Here is a statement. ${sayIf(n_(a), n_(b))} Which is its ${right}?`, v: { i, w }, ...four([all[right], `The ${right} ${DOES[right]}.`], ...Object.keys(all).filter((k) => k !== right).map((k) => [all[k], k === 'other' ? 'That only puts “not” in the second part. It contradicts the original.' : `That’s the ${k}. It ${DOES[k as typeof right]}.`] as const)) }
      },
      steps: (v, p) => [`The ${WANT[v.w]} ${DOES[WANT[v.w]]}.`, `The first part is “${n_(ONE_WAY[v.i][0])}” and the second is “${n_(ONE_WAY[v.i][1])}”.`, `So it’s: ${choice(p)}`],
    },
    {
      kind: 'is the converse true', at: [5, 0, 0], told: true, same: (v) => ['true', v.i, v.w],
      make: (r) => { const pool = [...ONE_WAY, ...BOTH_WAYS], i = r.bool(0.65) ? r.int(0, ONE_WAY.length - 1) : ONE_WAY.length + r.int(0, BOTH_WAYS.length - 1), [a, b] = pool[i], w = r.int(0, 1); return { q: `This is true for every whole number n from 1 up. ${sayIf(n_(a), n_(b))} Is its ${WANT[w]} true for all of them too?`, v: { i, w }, yes: i >= ONE_WAY.length } },
      steps(v) { const [a, b] = [...ONE_WAY, ...BOTH_WAYS][v.i], x = breaks(b, a), said = v.w ? sayIf(n_(a, false), n_(b, false)) : sayIf(n_(b), n_(a)); return [`The ${WANT[v.w]} is “${said.slice(0, -1)}”.`, ...(x ? [`Look for a number that breaks it. Try ${x}: it ${does(b)}, and it ${does(a, false)}.`, 'One number like that is enough: no'] : [`A number that ${does(a)} always ${does(b)}, and the other way round.`, 'So it’s true for all of them: yes'])] },
    },
    {
      kind: 'break the converse', at: [0, 5, 0], told: true, same: (v) => ['break', v.i],
      make(r) { const i = r.int(0, ONE_WAY.length - 1), [a, b] = ONE_WAY[i]; return { q: `This is true for every whole number n from 1 up. ${sayIf(n_(a), n_(b))} What is the smallest n that makes its converse false?`, v: { i }, num: breaks(b, a) } },
      steps(v) { const [a, b] = ONE_WAY[v.i], x = breaks(b, a), first = range(UP, 1).filter(b[2]).slice(0, 4); return [`The converse is “${sayIf(n_(b), n_(a)).slice(0, -1)}”.`, `It’s false for a number that ${does(b)} and ${does(a, false)}.`, `Go through the ${b[1]}: ${first.join(', ')} and so on. The first that ${does(a, false)}: ${x}`] },
      slips(v): Wrong[] { const [a, b] = ONE_WAY[v.i], both = range(UP, 1).find((x) => a[2](x) && b[2](x))!; return [[both, `That number fits both parts, so the converse is true for it. Find one that ${does(a, false)}.`], [range(UP, 1).find((x) => !b[2](x))!, `That number ${does(b, false)}, so the converse says nothing about it.`]] },
    },
    {
      kind: 'which say the same', at: [0, 7, 0], told: true, same: (_, p) => ['same', p.prompt],
      make(r) {
        const i = r.int(0, ONE_WAY.length - 1), [a, b] = ONE_WAY[i], x = breaks(b, a), no = `Try ${x}: it ${does(b)}, and it ${does(a, false)}.`
        const all: Claim[] = [
          [sayIf(n_(b, false), n_(a, false)), true, 'It’s the contrapositive.'], [`${N_(a)} only if ${N_(b)}.`, true, '“Only if” gives what has to be true too.'], [`All ${a[1]} ${plural(b)}.`, true, 'It says that being the first kind makes a number the second.'], [`No number ${does(a)} without ${being(b)}.`, true, 'It rules out the one thing the original rules out.'],
          [sayIf(n_(b), n_(a)), false, `It’s the converse. ${no}`], [sayIf(n_(a, false), n_(b, false)), false, `It’s the inverse. ${no}`], [`${N_(b)} only if ${N_(a)}.`, false, `It’s the converse in other words. ${no}`], [`All ${b[1]} ${plural(a)}.`, false, `That’s the other way round. ${no}`],
        ]
        return until(() => { const j = judged(`Here is a statement about whole numbers. ${sayIf(n_(a), n_(b))}`, mixOf(r, all, 4), 'Which of these say the same thing?', { i }); return j.q.length > 370 ? null : j })
      },
      steps: (v) => [`The statement forbids just one thing: a number that ${does(ONE_WAY[v.i][0])} and ${does(ONE_WAY[v.i][1], false)}. Which ones forbid exactly that?`, ...judgedSteps(v, 'the same', 'not the same')], slips: judgedSlips,
    },
    {
      kind: 'what follows', at: [0, 0, 6], told: true, same: (v) => ['follows', v.i, v.c],
      make(r) {
        const i = r.int(0, RULES.length - 1), x = RULES[i], c = r.int(0, 3), given = [x.p, x.notQ, x.q, x.notP][c], [yes, no, about] = c % 2 === (c < 2 ? 0 : 1) ? [x.q, x.notQ, x.aboutQ] : [x.p, x.notP, x.aboutP]
        const says = (t: string) => `${Cap(t)}`, none = `Nothing certain about ${about}`
        const right = c === 0 ? says(x.q) : c === 1 ? says(x.notP) : none
        const why: Record<string, string> = c === 0 ? { [says(yes)]: 'That’s what the rule says.', [says(no)]: 'That breaks the rule.', [none]: 'The first part is true, so the rule gives you the second.' }
          : c === 1 ? { [says(no)]: 'If the first part were true, the second would be too, and it isn’t.', [says(yes)]: 'Then the second part would be true as well, and it isn’t.', [none]: 'The second part is false, so the first can’t be true.' }
            : c === 2 ? { [says(yes)]: 'That’s the converse. Something else could have done it.', [says(no)]: 'The rule fits with either.', [none]: 'The rule doesn’t say that this is the only way it can happen.' }
              : { [says(yes)]: 'The rule only speaks about when the first part is true.', [says(no)]: 'That’s the inverse. Something else could have done it.', [none]: 'The rule only says what happens when the first part is true.' }
        return { q: `The rule always holds: if ${x.p}, ${x.q}. Right now, ${given}. What follows?`, v: { i, c }, ...four([right, why[right]], ...Object.keys(why).filter((t) => t !== right).map((t) => [t, why[t]] as const), ['The rule must be false', c < 2 ? 'The rule always holds, and this fits it.' : 'What you see fits the rule. It’s only broken when the first part is true and the second is false.']) }
      },
      steps: (v, p) => [['The first part of the rule is true, so the second is too.', 'The second part is false. If the first were true, the second would be true.', 'The second part is true. The rule doesn’t say that only this could make it so.', 'The first part is false, and the rule says nothing about that case.'][v.c], ['You can read a rule forward.', 'So the first part can’t be true. That’s the contrapositive.', 'Going backward from the second part would use the converse.', 'Going from “not” to “not” would use the inverse.'][v.c], `So: ${choice(p)}`],
    },
    {
      kind: 'needed or enough', at: [0, 0, 5], told: true, same: (v) => ['need', v.i, v.f],
      make: (r) => {
        const pool = [...ONE_WAY, ...BOTH_WAYS, ...APART], i = r.int(0, pool.length - 1), f = r.int(0, 1), [a, b] = f ? [pool[i][1], pool[i][0]] : pool[i], e = every(a, b), d = every(b, a), t = (x: boolean, y: boolean) => (x && y ? 'Both enough and needed' : x ? 'Enough, but not needed' : y ? 'Needed, but not enough' : 'Neither one'), x = breaks(a, b), y = breaks(b, a)
        const why = (g: boolean, h: boolean) => (g !== e ? (g ? `It isn’t enough: ${x} ${does(a)} and ${does(b, false)}.` : 'It is enough. Every number of the first kind is also the second.') : h ? `It isn’t needed: ${y} ${does(b)} without ${being(a)}.` : 'It is needed. Every number of the second kind is also the first.')
        return { q: `Think of a whole number from 1 up. To ${todo(b)}, is it enough to ${todo(a)}, or is it needed, or both?`, v: { i, f }, ...four([t(e, d), e && d ? 'The two come to the same thing.' : 'That’s what the two tests show.'], ...[[true, true], [true, false], [false, true], [false, false]].filter(([g, h]) => g !== e || h !== d).map(([g, h]) => [t(g, h), why(g, h)] as const)) }
      },
      steps(v, p) { const pool = [...ONE_WAY, ...BOTH_WAYS, ...APART], [a, b] = v.f ? [pool[v.i][1], pool[v.i][0]] : pool[v.i], x = breaks(a, b), y = breaks(b, a); return [`Enough? ${x ? `${x} ${does(a)} and ${does(b, false)}, so it isn’t enough.` : `Every number that ${does(a)} ${also(b)}, so it is.`}`, `Needed? ${y ? `${y} ${does(b)} and ${does(a, false)}, so it isn’t needed.` : `Every number that ${does(b)} ${also(a)}, so it is.`}`, `So: ${choice(p)}`] },
    },
    {
      kind: 'true both ways', at: [0, 0, 4], told: true, same: (_, p) => ['iff', p.prompt],
      make(r) {
        const yes = BOTH_WAYS.map(([a, b]): Claim => [`${N_(a)} if and only if ${N_(b)}.`, true, 'Each one gives you the other.']), no = r.shuffle(ONE_WAY).slice(0, 6).map(([a, b]): Claim => [`${N_(a)} if and only if ${N_(b)}.`, false, `Only one way is true. ${breaks(b, a)} ${does(b)} and ${does(a, false)}.`])
        return judged('“If and only if” means that each part gives you the other. Here n is a whole number from 1 up.', mixOf(r, [...yes, ...no], 3), 'Which are true for every n?')
      },
      steps: (v) => judgedSteps(v, 'true', 'false'), slips: judgedSlips,
    },
  ])
const BOTH_WAYS: readonly (readonly [Kind, Kind])[] = [
  [of(10), ends(0)], [of(6), ['a multiple of both 2 and 3', 'multiples of both 2 and 3', (x) => x % 2 === 0 && x % 3 === 0]], [of(12), ['a multiple of both 3 and 4', 'multiples of both 3 and 4', (x) => x % 3 === 0 && x % 4 === 0]], [of(5), ['a number that ends in 0 or 5', 'numbers that end in 0 or 5', (x) => /[05]$/.test(String(x))]],
  [EVEN, ['one more than an odd number', 'numbers one more than an odd number', (x) => x % 2 === 0]], [of(9), ['a number whose digits add up to a multiple of 9', 'numbers whose digits add up to a multiple of 9', (x) => [...String(x)].reduce((s, d) => s + Number(d), 0) % 9 === 0]],
]
const APART: readonly (readonly [Kind, Kind])[] = [[of(4), of(6)], [ODD, over(9)], [of(3), ODD], [ends(3), PRIME], [SQUARE, EVEN], [of(10), of(4)]]
/** "All multiples of 6 are even", "are multiples of 3", "end in 0". */
function plural(k: Kind): string { return /^(even|odd|over)/.test(k[0]) ? `are ${k[0]}` : /^numbers that/.test(k[1]) ? k[1].replace('numbers that ', '') : `are ${k[1]}` }

// ---------- 24.05 Quantifiers and negation ----------

const THINGS = [['seat', 'taken'], ['light', 'on'], ['window', 'open'], ['answer', 'right'], ['tile', 'blue'], ['bike', 'locked'], ['page', 'numbered'], ['ticket', 'sold'], ['cup', 'clean'], ['door', 'painted'], ['shelf', 'full'], ['photo', 'blurry']] as const
const FORMS = [(x: string, y: string) => `Every ${x} is ${y}.`, (x: string, y: string) => `No ${x} is ${y}.`, (x: string, y: string) => `At least one ${x} is ${y}.`, (x: string, y: string) => `At least one ${x} isn’t ${y}.`] as const
const OPPOSITE = [3, 2, 1, 0] as const
/** What x and y have to do with each other, in words, with the test. */
const REL: readonly (readonly [string, (x: number, y: number) => boolean])[] = [
  ['x + y = 6', (x, y) => x + y === 6], ['x + y = 5', (x, y) => x + y === 5], ['x < y', (x, y) => x < y], ['x ≤ y', (x, y) => x <= y], ['x + y > 5', (x, y) => x + y > 5], ['x + y > 6', (x, y) => x + y > 6], ['xy < 6', (x, y) => x * y < 6], ['xy > 9', (x, y) => x * y > 9], ['x + y = 8', (x, y) => x + y === 8], ['y = 2x', (x, y) => y === 2 * x], ['x + y < 10', (x, y) => x + y < 10], ['x − y = 1', (x, y) => x - y === 1],
]
const FIVE = [1, 2, 3, 4, 5] as const
const QUANT: readonly (readonly [(rel: string) => string, (f: (x: number, y: number) => boolean) => boolean, (f: (x: number, y: number) => boolean, rel: string) => string])[] = [
  [(t) => `For every x there’s a y with ${t}.`, (f) => FIVE.every((x) => FIVE.some((y) => f(x, y))), (f) => { const x = FIVE.find((a) => !FIVE.some((y) => f(a, y))); return x ? `When x is ${x}, no y works.` : `Each x has a y that works: ${FIVE.map((a) => `${FIVE.find((y) => f(a, y))} for ${a}`).join(', ')}.` }],
  [(t) => `At least one y has ${t} with every x.`, (f) => FIVE.some((y) => FIVE.every((x) => f(x, y))), (f) => { const y = FIVE.find((b) => FIVE.every((x) => f(x, b))); return y ? `The number ${y} works for every x.` : `No single y does it: ${FIVE.slice(0, 2).map((b) => `y = ${b} fails when x is ${FIVE.find((x) => !f(x, b))}`).join(', ')}, and so on.` }],
  [(t) => `Every x and every y have ${t}.`, (f) => FIVE.every((x) => FIVE.every((y) => f(x, y))), (f) => { const bad = FIVE.flatMap((x) => FIVE.map((y) => [x, y])).find(([x, y]) => !f(x, y)); return bad ? `Not when x is ${bad[0]} and y is ${bad[1]}.` : 'Even the most awkward pair fits.' }],
  [(t) => `There’s an x and a y with ${t}.`, (f) => FIVE.some((x) => FIVE.some((y) => f(x, y))), (f) => { const ok = FIVE.flatMap((x) => FIVE.map((y) => [x, y])).find(([x, y]) => f(x, y)); return ok ? `Take x as ${ok[0]} and y as ${ok[1]}.` : 'No pair fits.' }],
]
const LIST_KINDS: readonly Kind[] = [EVEN, ODD, of(3), of(4), of(5), over(10), over(20), SQUARE, ['under 30', 'numbers under 30', (x) => x < 30], ['prime', 'prime numbers', prime]]
const S2405 = skill('ma.s24.05',
  'Saying exactly when “every” and “some” are wrong.',
  'One exception makes an “every” false. So the opposite of “every one is” isn’t “none is”. It’s “at least one isn’t”. The opposite of “at least one is” is “none is”. With two of them, order matters: “every door has a key” isn’t “one key opens every door”.',
  [
    {
      kind: 'the opposite', at: [6, 0, 0], told: true, same: (v) => ['opp', v.i, v.f],
      make(r) {
        const i = r.int(0, THINGS.length - 1), [x, y] = THINGS[i], f = r.int(0, 3), t = (k: number) => FORMS[k](x, y), right = OPPOSITE[f], rest = [0, 1, 2, 3].filter((k) => k !== f && k !== right)
        const both = (k: number): string => (k + f === 1 ? `Both could be false, when some are ${y} and some aren’t.` : `Both could be true, when some are ${y} and some aren’t.`)
        const why = (k: number): string => ((k < 2 && f < 2) || (k > 1 && f > 1) ? both(k) : 'The two could both be true, or both be false.')
        return { q: `Someone says: “${t(f)}” Which is true exactly when that’s false?`, v: { i, f }, ...four([t(right), 'Whatever happens, one of the two is true and the other is false.'], ...rest.map((k) => [t(k), why(k)] as const), [`Most of them aren’t ${y}.`.replace(f === 3 ? 'aren’t' : '\u0000', 'are'), 'How many doesn’t matter here. One can be enough to settle it.']) }
      },
      steps(v, p) { const [x, y] = THINGS[v.i]; return [[`Ask what it takes to make it false. One ${x} that isn’t ${y} is enough.`, `Ask what it takes to make it false. One ${x} that is ${y} is enough.`, `Ask what it takes to make it false. Not a single ${x} can be ${y}.`, `Ask what it takes to make it false. There can’t be a single exception, so all of them are ${y}.`][v.f], `So the opposite is: ${choice(p)}`] },
    },
    {
      kind: 'true of a list', at: [6, 5, 0], told: true, same: (_, p) => ['list', p.prompt],
      make: (r, tier) => until(() => {
        const xs = r.shuffle(range(39, 2)).slice(0, tier === 1 ? 4 : 5).sort((a, b) => a - b), all = r.shuffle(LIST_KINDS).flatMap((k): Claim[] => { const yes = xs.filter(k[2]), no = xs.filter((x) => !k[2](x)); return [[`Every one is ${k[0]}.`, !no.length, no.length ? `${no[0]} isn’t.` : 'All of them are.'], [`At least one is ${k[0]}.`, !!yes.length, yes.length ? `${yes[0]} is.` : 'None of them is.'], [`None is ${k[0]}.`, !yes.length, yes.length ? `${yes[0]} is.` : 'You can check them one by one.'], [`At least one isn’t ${k[0]}.`, !!no.length, no.length ? `${no[0]} isn’t.` : 'All of them are.']] })
        const cs = mixOf(r, all, 4)
        return new Set(cs.map((c) => c[0].split(' is ').at(-1)!.split('isn’t ').at(-1))).size < 3 ? null : judged(`Look at the numbers ${words(xs.map(String))}.`, cs, 'Which are true?')
      }),
      steps: (v) => judgedSteps(v, 'true', 'false'), slips: judgedSlips,
    },
    {
      kind: 'the first exception', at: [0, 6, 0], told: true, same: (v) => ['first', v.f, v.a, v.b],
      make: (r) => until(() => {
        const f = r.int(0, 1), a = f ? 1 : r.int(2, 10), b = f ? r.pick([3, 5, 11, 17]) : r.int(1, 13), at = (n: number) => (f ? n * n + n + b : a * n + b), x = range(60, 1).find((n) => !prime(at(n)))!
        return x < 3 || x > 20 ? null : { q: `Someone claims that ${m(f ? `n^2 + n + ${b}` : `${a}n + ${b}`)} is prime for every whole number n from 1 up. What is the smallest n that proves them wrong?`, v: { f, a, b, x }, num: x }
      }),
      steps(v) { const at = (n: number) => (v.f ? n * n + n + v.b : v.a * n + v.b), y = at(v.x), d = range(y, 2).find((k) => y % k === 0)!; return [`Try n = 1, 2, 3 and so on. ${v.x > 6 ? `It gives ${range(4, 1).map(at).join(', ')}, and more primes` : `It gives ${range(v.x - 1, 1).map(at).join(', ')}, all prime`}.`, `At n = ${v.x} it’s ${y}, and ${d} × ${y / d} = ${y}.`, `One exception is enough, and this is the first: ${v.x}`] },
      slips(v): Wrong[] { const at = (n: number) => (v.f ? n * n + n + v.b : v.a * n + v.b), next = range(80, v.x + 1).find((n) => !prime(at(n)))!; return [[next, 'That one breaks it too, but a smaller n does already.'], [at(v.x), 'That’s what the expression comes to. The question asks for n.'], ...(v.b > 1 ? [[v.b, `That does break it, since ${v.b} divides everything. Look for a smaller one.`] as Wrong] : [])] },
    },
    {
      kind: 'how many have a partner', at: [0, 5, 0], told: true, same: (v) => ['partner', v.i, v.hi],
      make: (r) => { const i = r.int(0, REL.length - 1), hi = r.int(4, 7), [t, f] = REL[i], ds = range(hi, 1), n = ds.filter((x) => ds.some((y) => f(x, y))).length; return { q: `Here x and y can each be any whole number from 1 to ${hi}, and they can be the same. For how many values of x is there a y with ${t.replace('xy', 'x × y').replace('2x', '2 × x')}?`, v: { i, hi, n }, num: n } },
      steps(v) { const [, f] = REL[v.i], ds = range(v.hi, 1), ok = ds.filter((x) => ds.some((y) => f(x, y))), no = ds.filter((x) => !ok.includes(x)); return ['Take each x in turn and look for a y that fits. One is enough.', ...(ok.length ? [`It works for ${ok.map((x) => `${x} (with ${ds.find((y) => f(x, y))})`).join(', ')}.`] : []), ...(no.length ? [`For ${words(no.map(String))}, no y works.`] : []), `So the number of values is: ${ok.length}`] },
      slips(v): Wrong[] { const [, f] = REL[v.i], ds = range(v.hi, 1); return [[ds.flatMap((x) => ds.filter((y) => f(x, y))).length, 'That counts pairs. Each x counts once, however many partners it has.'], [ds.filter((x) => ds.every((y) => f(x, y))).length, 'That’s how many work with every y. Here one y is enough.'], [v.hi - v.n, 'Those are the ones with no partner.']] },
    },
    {
      kind: 'which one comes first', at: [0, 0, 7], told: true, same: (_, p) => ['order', p.prompt],
      make: (r) => until(() => {
        const rels = r.shuffle(range(REL.length)).slice(0, 2), all = rels.flatMap((i) => QUANT.map(([t, test, why]): Claim => [t(REL[i][0].replace(/xy/, 'x × y').replace(/2x/, '2 × x')), test(REL[i][1]), why(REL[i][1], REL[i][0])])), cs = mixOf(r, all, 4)
        return judged('Here x and y can each be any of 1, 2, 3, 4 and 5, and they can be the same.', cs, 'Which are true?')
      }),
      steps: (v) => judgedSteps(v, 'true', 'false'), slips: judgedSlips,
    },
    {
      kind: 'the opposite of two', at: [0, 0, 5], told: true, same: (v) => ['two', v.i, v.f],
      make(r) {
        const i = r.int(0, KEYS.length - 1), f = r.int(0, 1), [who, does, what] = KEYS[i], t = [`Every ${who} ${does} at least one ${what}.`, `At least one ${who} ${does} every ${what}.`, `At least one ${who} ${does} no ${what}.`, `Every ${who} ${does} no ${what}.`, `For every ${who}, there’s a ${what} the ${who} ${not_(does)}.`, `At least one ${who} ${does} at least one ${what}.`]
        const right = f ? 4 : 2, wrong = f ? [3, 0, 2] : [3, 1, 4], why: Record<number, string> = { 0: 'Both of those could be true at once.', 1: 'Both of those could be true at once.', 2: f ? `It takes more than one ${who} to settle it. Not a single one can manage every ${what}.` : '', 3: 'That goes too far. The first statement can be false without it.', 4: `Each ${who} could miss one ${what} and not the others.` }
        return { q: `Someone says: “${t[f]}” Which is true exactly when that’s false?`, v: { i, f }, ...four([t[right], 'Whatever happens, one of the two is true and the other is false.'], ...wrong.map((k) => [t[k], why[k]] as const)) }
      },
      steps: (v, p) => { const [who, verb, what] = KEYS[v.i]; return [v.f ? `To make it false, no ${who} can do that. Each one has to miss some ${what}.` : `To make it false, find one ${who} that misses out completely.`.replace('that', PEOPLE.has(who) ? 'who' : 'that'), `“At least one” turns into “every”, “every” into “at least one”, and “${verb}” into “${not_(verb)}”.`, `So: ${choice(p)}`] },
    },
  ])
const KEYS = [['student', 'has read', 'book'], ['player', 'has beaten', 'team'], ['key', 'opens', 'door'], ['cook', 'can make', 'soup'], ['robot', 'finished', 'course'], ['singer', 'knows', 'song'], ['guide', 'speaks', 'language'], ['store', 'sells', 'brand'], ['bus', 'stops at', 'station'], ['editor', 'checked', 'page']] as const
const PEOPLE = new Set(['student', 'player', 'cook', 'singer', 'guide', 'editor'])
function not_(does: string): string { return ({ 'has read': 'hasn’t read', 'has beaten': 'hasn’t beaten', opens: 'doesn’t open', 'can make': 'can’t make', finished: 'didn’t finish', knows: 'doesn’t know', speaks: 'doesn’t speak', sells: 'doesn’t sell', 'stops at': 'doesn’t stop at', checked: 'didn’t check' } as Record<string, string>)[does] }

// ---------- 24.08 Parity and divisibility arguments ----------

/** Expressions in n, how each is worth, and the biggest number that always divides it, with why. */
const ALWAYS: readonly { t: string; f: (n: number) => number; d: number; why: string; so?: string }[] = [
  { t: 'n(n + 1)', f: (n) => n * (n + 1), d: 2, why: 'Of two numbers in a row, one is even.' },
  { t: 'n(n + 1)(n + 2)', f: (n) => n * (n + 1) * (n + 2), d: 6, why: 'Of three in a row, at least one is even and one is a multiple of 3.', so: 'A 2 and a 3 make 6.' },
  { t: 'n(n + 1)(n + 2)(n + 3)', f: (n) => n * (n + 1) * (n + 2) * (n + 3), d: 24, why: 'Of four in a row, two are even, one of those is a multiple of 4, and one of the four is a multiple of 3.', so: 'A 2, a 4 and a 3 make 24.' },
  { t: 'n^3 − n', f: (n) => n ** 3 - n, d: 6, why: 'It factors as (n − 1)n(n + 1): three numbers in a row.', so: 'One of the three is even and one is a multiple of 3, so 6 always divides it.' },
  { t: 'n^3 + 5n', f: (n) => n ** 3 + 5 * n, d: 6, why: 'It’s (n − 1)n(n + 1), three numbers in a row, plus 6n.', so: 'One of the three is even and one is a multiple of 3, so 6 divides both parts.' },
  { t: 'n^2 + n', f: (n) => n * n + n, d: 2, why: 'It factors as n(n + 1), and one of those is even.' },
  { t: 'n + (n + 1) + (n + 2)', f: (n) => 3 * n + 3, d: 3, why: 'It comes to 3n + 3, which is 3(n + 1).' },
  { t: 'n + (n + 1) + (n + 2) + (n + 3) + (n + 4)', f: (n) => 5 * n + 10, d: 5, why: 'It comes to 5n + 10, which is 5(n + 2).' },
  { t: '(2n + 1)^2 − 1', f: (n) => (2 * n + 1) ** 2 - 1, d: 8, why: 'It comes to 4n(n + 1), and one of n and n + 1 is even.', so: 'A 4 and a 2 make 8.' },
  { t: '(n + 1)^2 − (n − 1)^2', f: (n) => 4 * n, d: 4, why: 'Multiplied out, it comes to 4n.' },
  { t: '(n + 5)^2 − n^2', f: (n) => 10 * n + 25, d: 5, why: 'It comes to 10n + 25, which is 5(2n + 5).' },
  { t: '(n + 3)^2 − n^2', f: (n) => 6 * n + 9, d: 3, why: 'It comes to 6n + 9, which is 3(2n + 3).' },
  { t: '10n − n', f: (n) => 9 * n, d: 9, why: 'It comes to 9n.' },
  { t: '2n(2n + 2)', f: (n) => 2 * n * (2 * n + 2), d: 8, why: 'It’s 4n(n + 1), and one of n and n + 1 is even.', so: 'A 4 and a 2 make 8.' },
  { t: '3n(n + 1)', f: (n) => 3 * n * (n + 1), d: 6, why: 'There’s a 3 in front, and one of n and n + 1 is even.', so: 'A 3 and a 2 make 6.' },
  { t: 'n^2 + 3n', f: (n) => n * n + 3 * n, d: 2, why: 'It factors as n(n + 3). One of those is odd and the other is even.' },
]
/** A number times an expression: 3n(n + 1), 3(n^2 + n). */
const times = (k: number, t: string): string => (k === 1 ? t : / [+−] /.test(t.replace(/\([^()]*\)/g, '')) ? `${k}(${t})` : `${k}${t}`)
/** A sentence with the algebra in it marked for the display. A letter given a number ("Try n = 1") stays as it is. */
const marked = (s: string): string => s.replace(/(?<![\w’])[\dnk()^]+(?: [+−] [\dnk()^]+)*(?![\w’])(?! =)/g, (x) => (/[nk]/.test(x) ? m(x) : x))
/** What's always even, for any whole n and k: its text, its test, and why. */
const PAR: readonly (readonly [string, (n: number, k: number) => number, string])[] = [
  ['n + n', (n) => 2 * n, 'It’s 2n.'], ['n(n + 1)', (n) => n * (n + 1), 'One of two numbers in a row is even.'], ['n^2 + n', (n) => n * n + n, 'It’s n(n + 1), and one of those is even.'], ['n^2 − n', (n) => n * n - n, 'It’s n(n − 1), and one of those is even.'], ['4n + 6', (n) => 4 * n + 6, 'Both parts are even.'], ['(n + k) + (n − k)', (n) => 2 * n, 'It comes to 2n.'], ['2nk', (n, k) => 2 * n * k, 'There’s a 2 in it.'], ['n + 3n', (n) => 4 * n, 'It’s 4n.'], ['(n + 1) + (n + 3)', (n) => 2 * n + 4, 'It comes to 2n + 4.'],
  ['2n + 1', (n) => 2 * n + 1, 'It’s one more than an even number.'], ['3n', (n) => 3 * n, 'Try n = 1. It’s 3.'], ['n^2 + 1', (n) => n * n + 1, 'Try n = 2. It’s 5.'], ['n + k', (n, k) => n + k, 'Try n = 1 and k = 2. It’s 3.'], ['nk', (n, k) => n * k, 'Try n = 1 and k = 1. It’s 1.'], ['n^2 + n + 1', (n) => n * n + n + 1, 'It’s one more than n(n + 1), which is even.'], ['3n + 5', (n) => 3 * n + 5, 'Try n = 2. It’s 11.'], ['n + (n + 1)', (n) => 2 * n + 1, 'It comes to 2n + 1.'], ['n(n + 2)', (n) => n * (n + 2), 'Try n = 1. It’s 3.'], ['5n + n + 3', (n) => 6 * n + 3, 'It’s 6n + 3, and 3 is odd.'],
]
/** Puzzles that can't be done, with the reason that settles it and three that don't. */
const CANT: readonly { tell: string; right: string; wrong: readonly (readonly [string, string])[]; steps: readonly string[] }[] = [
  { tell: 'Seven light switches are all off. Each move flips exactly two of them. You can never have all seven on.', right: 'The number that’s on is always even', wrong: [['There aren’t enough moves', 'You can make as many moves as you like.'], ['Seven is a prime number', 'It wouldn’t work with nine either, and 9 isn’t prime.'], ['Each switch has to be flipped twice', 'Nothing says that. Some can be flipped once.']], steps: ['Each move changes how many are on by 2, by 0, or by −2.', 'It starts at 0, so it stays even, and 7 is odd.'] },
  { tell: 'Two opposite corners are cut off an 8 by 8 checkerboard. Dominoes that each cover two squares side by side can’t cover what’s left.', right: 'Each domino covers one square of each color', wrong: [['31 is odd', 'That many dominoes cover 62 squares, which is how many are left.'], ['There are too many squares', '62 squares and 31 dominoes match exactly.'], ['The corners are too far apart', 'How far doesn’t matter. Their color does.']], steps: ['Opposite corners have the same color, so 32 squares of one color are left and 30 of the other.', 'Dominoes always cover as many of one color as of the other.'] },
  { tell: 'Someone writes a plus or a minus sign in front of each of the numbers from 1 to 10 and works it out. The result can’t be 0.', right: 'Changing a sign never changes odd to even', wrong: [['There are more pluses than minuses', 'There can be as many of each as you like.'], ['The bigger numbers can’t be canceled', '10 can be canceled by 4 and 6.'], ['Ten numbers can’t be split into two groups', 'They can be split in many ways. The two sides never match.']], steps: ['With all pluses it’s 55, which is odd.', 'Changing a sign changes the result by an even number, so it stays odd.'] },
  { tell: 'At a party, some people shake hands. The number of people who shook an odd number of hands can’t be five.', right: 'The handshakes counted by everyone add up to an even number', wrong: [['Five people can’t all shake hands', 'They can. The total is what goes wrong.'], ['Nobody shakes their own hand', 'That’s true, but it doesn’t settle it.'], ['Some people shook no hands', 'They could, and it wouldn’t change this.']], steps: ['Each handshake is counted twice, once by each person, so the total is even.', 'Five odd numbers add up to an odd number. Everyone else’s counts are even, so the total would be odd.'] },
  { tell: 'A path on square paper moves one square at a time, up, down, left or right. It can’t come back to where it started after 15 moves.', right: 'Each move switches the color of the square, as on a checkerboard', wrong: [['15 moves are too few', 'Four moves are enough to come back. The count is what matters.'], ['It can’t cross itself', 'Nothing says that it can’t.'], ['15 is a multiple of 3', 'It wouldn’t work with 11 either.']], steps: ['Color the squares like a checkerboard. Each move changes the color.', 'After 15 moves you’re on the other color, and the start isn’t.'] },
  { tell: 'Three whole numbers add up to an even number. Their product can’t be odd.', right: 'At least one of the three has to be even', wrong: [['Three numbers can’t add up to an even number', 'They can: 1 + 1 + 2 = 4.'], ['The numbers have to be different', 'They don’t, and it wouldn’t matter.'], ['An odd product needs a prime', 'Any odd numbers have an odd product, such as 9 × 15.']], steps: ['Three odd numbers add up to an odd number, so they can’t all be odd.', 'One even number makes the whole product even.'] },
  { tell: 'A machine shows the number 12. One button doubles its number, and the other takes away 6. It can never show 25.', right: 'Both buttons keep an even number even', wrong: [['25 is a square number', 'It can’t reach 21 either.'], ['Doubling 12 goes past 25', 'You can take away 6 first. That isn’t what stops it.'], ['Taking away 6 makes the number too small', 'You can double it again.']], steps: ['Twice any number is even, and an even number minus 6 is even.', 'It starts even, so it stays even, and 25 is odd.'] },
  { tell: 'Four coins are heads up and one is tails up. Each move turns over exactly two coins. They can’t all end up heads.', right: 'The number of tails always stays odd', wrong: [['There are more heads than tails', 'That can change with each move.'], ['Two moves cancel each other', 'Only if they turn over the same two coins.'], ['Five coins can’t be paired', 'It’s about what each move does to the number of tails.']], steps: ['Turning over two coins changes the number of tails by 2, 0 or −2.', 'It starts at 1, so it’s never 0.'] },
]
const S2408 = skill('ma.s24.08',
  'Settling a question with odd and even, or with what always divides.',
  'Odd plus odd is even. A product is even if any number in it is. Of two numbers in a row, one is even. Of three in a row, one is a multiple of 3. If every move keeps something odd, then it can never become 0. That can rule a thing out without trying it.',
  [
    {
      kind: 'always even?', at: [6, 0, 0], told: true, same: (v) => ['par', v.a, v.b, v.c, v.pa, v.pb],
      make: (r) => { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(0, 9), pa = r.int(0, 1), pb = r.int(0, 1), odd = (a * pa + b * pb + c) % 2; return { q: `The number n is ${pa ? 'odd' : 'even'} and k is ${pb ? 'odd' : 'even'}. Is ${m(`${a === 1 ? '' : a}n + ${b === 1 ? '' : b}k${c ? ` + ${c}` : ''}`)} always even?`, v: { a, b, c, pa, pb }, yes: !odd } },
      steps(v) { const w = (x: number) => (x % 2 ? 'odd' : 'even'), one = (k: number, p: number, l: string) => `${m(`${k === 1 ? '' : k}${l}`)} is ${w(k * p)}${k === 1 ? '' : k * p % 2 ? ', since both numbers in it are odd' : ', since one number in it is even'}`, t = v.a * v.pa + v.b * v.pb + v.c; return [`${Cap(one(v.a, v.pa, 'n'))}.`, `${one(v.b, v.pb, 'k')}.`, `${Cap([w(v.a * v.pa), w(v.b * v.pb), ...(v.c ? [w(v.c)] : [])].join(' plus '))} is ${w(t)}: ${t % 2 ? 'no' : 'yes'}`] },
    },
    {
      kind: 'which are always even', at: [5, 6, 0], told: true, same: (_, p) => ['evens', p.prompt],
      make: (r) => judged('Here n and k can be any whole numbers from 1 up.', mixOf(r, PAR.map(([t, f, why]): Claim => [`${m(t)}.`, range(6, 1).every((n) => range(6, 1).every((k) => f(n, k) % 2 === 0)), marked(why)]), 4), 'Which are even every time?'),
      steps: (v) => judgedSteps(v, 'always even', 'not always'), slips: judgedSlips,
    },
    {
      kind: 'what always divides it', at: [0, 7, 0], told: true, same: (v) => ['div', v.i, v.k],
      make(r) { const i = r.int(0, ALWAYS.length - 1), a = ALWAYS[i], k = /^\d+n\(/.test(a.t) ? 1 : r.pick([1, 1, 2, 3]); return { q: `Put any whole number from 1 up in for n. What is the biggest number that always divides ${m(times(k, a.t))}?`, v: { i, k }, num: a.d * k } },
      steps(v) { const a = ALWAYS[v.i], xs = range(3, 2).map((n) => a.f(n) * v.k); return [`Try a few: n = 2, 3 and 4 give ${words(xs.map((x) => S(x)))}.`, marked(a.why), ...(a.so ? [marked(a.so)] : []), ...(v.k > 1 ? [`There’s a ${v.k} in front too: ${v.k} × ${a.d} = ${v.k * a.d}.`] : []), `Nothing bigger divides them all: ${a.d * v.k}`] },
      slips(v): Wrong[] { const a = ALWAYS[v.i], d = a.d * v.k, small = range(d - 1, 1).filter((x) => d % x === 0 && x > 1).at(-1); return [...(small ? [[small, 'That always divides it, but something bigger does too.'] as Wrong] : []), [a.f(2) * v.k, 'That’s what it comes to for one n. Check it against another.'], [2 * d, `Try a few more numbers. That doesn’t divide all of them.`], [1, 'Something bigger always divides it. Try a few numbers and see what they share.']] },
    },
    {
      kind: 'can it be done', at: [0, 0, 6], told: true, same: (v) => ['can', v.i, v.a, v.b],
      make: (r) => until(() => {
        const i = r.int(0, 1)
        if (i) { const a = r.int(4, 11), b = r.int(15, 104); return b < a + 6 ? null : { q: `Someone picks ${wd(a)} odd numbers, and any of them can be the same. Can they add up to ${b}?`, v: { i, a, b, up: 0 }, yes: a % 2 === b % 2 } }
        const a = r.int(5, 12), b = r.int(2, 4), up = r.int(1, 3), can = flips(a, b, up) !== null
        return a <= b + 1 || (b % 2 === 0 && (a - up) % 2 === 0 && r.bool(0.4)) ? null : { q: `There are ${wd(a)} cards on a table, and ${wd(up)} of them ${up === 1 ? 'is' : 'are'} face up. Each move turns over exactly ${wd(b)} cards. Can you get all of them face up?`, v: { i, a, b, up }, yes: can }
      }),
      steps(v) {
        if (v.i === 1) return [v.a % 2 ? `An odd number of odd numbers adds up to something odd.` : 'Odd numbers pair off into even sums, so an even number of them adds up to something even.', ...(v.a % 2 === v.b % 2 ? [`The total, ${v.b}, is ${v.b % 2 ? 'odd' : 'even'} too, so nothing rules it out.`, `And here’s a way: ${wd(v.a - 1)} 1s and one ${v.b - v.a + 1} make ${v.b}. So: yes`] : [`The total, ${v.b}, is ${v.b % 2 ? 'odd' : 'even'}: no`])]
        const down = v.a - v.up, way = flips(v.a, v.b, v.up)
        return [`At the start, ${down} ${down === 1 ? 'is' : 'are'} face down.`, v.b % 2 ? `Turning over ${wd(v.b)}, an odd number, changes that between odd and even, so nothing is ruled out.` : `Turning over ${wd(v.b)}, an even number, never changes whether that’s odd or even.${way ? ' It’s even, and so is 0.' : ''}`, ...(!way ? ['It’s odd and has to get to 0, which is even: no'] : down % v.b === 0 ? [`Turn over ${wd(v.b)} that are face down each time. That takes ${pl(down / v.b, 'move')}: yes`] : ['A move can turn some back down as well as some up.', `So the number face down can go ${way.join(', ')}: yes`])]
      },
    },
    {
      kind: 'why it can’t be done', at: [0, 0, 5], told: true, same: (v) => ['why', v.i],
      make(r) { const i = r.int(0, CANT.length - 1), c = CANT[i]; return { q: `${c.tell} What shows it?`, v: { i }, ...four([c.right, 'That settles it for every way of trying.'], ...c.wrong) } },
      steps: (v, p) => [...CANT[v.i].steps, `What shows it: ${choice(p)}`],
    },
    {
      kind: 'jumps left and right', at: [0, 0, 5], told: true, same: (v) => ['frog', v.b, v.n, v.t],
      make: (r) => until(() => { const b = r.int(2, 7), n = r.int(4, 10), right = r.int(Math.ceil(n / 2), n), t = b * (2 * right - n); return t <= 0 || right === n ? null : { q: `A frog on a number line starts at 0. Each jump is ${b} to the right or ${b} to the left. After ${wd(n)} jumps it’s at ${t}. How many of the jumps were to the right?`, v: { b, n, t, right }, num: right } }),
      steps: (v) => [`Count in jumps: ${v.t} ÷ ${v.b} = ${v.t / v.b}. So ${v.t / v.b === 1 ? 'one more went' : `${v.t / v.b} more went`} right than left.`, `The other ${v.n} − ${v.t / v.b} = ${v.n - v.t / v.b} jumps cancel in pairs, so ${(v.n - v.t / v.b) / 2} of those went right.`, `${v.t / v.b} + ${(v.n - v.t / v.b) / 2} = ${v.right}`],
      slips: (v): Wrong[] => [[v.t / v.b, 'That’s how many more went right than left. Some jumps canceled out.'], [v.n - v.right, 'Those are the jumps to the left.'], [frac(v.n, 2), 'Then it would be back at 0.']],
    },
  ])
/** The fewest moves that turn b of a cards at a time until all are face up, as how many are face down after each. Null when nothing does it. */
function flips(a: number, b: number, up: number): number[] | null {
  const seen = new Set([a - up]), todo = [[a - up]]
  for (const way of todo) { const d = way.at(-1)!; if (d === 0) return way; for (let k = Math.min(b, d); k >= Math.max(0, b - (a - d)); k--) { const next = d - k + (b - k); if (!seen.has(next)) { seen.add(next); todo.push([...way, next]) } } }
  return null
}
export const LOGIC_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s24.04': S2404, 'ma.s24.05': S2405, 'ma.s24.08': S2408 }
