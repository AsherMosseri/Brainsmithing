// Strand 23, second part: counting without listing. Choices that multiply,
// putting things in order, choosing when order doesn't matter, the same with
// rules on it, Pascal's triangle, and how likely each number of successes is.
// A question always says whether something can repeat and whether order counts.

import {
  again, Cap, choose, chooseLine, cut, down, faces, factorial, frac, h, LOWEST, m, orders, plural, range, S, scaled, skill, some, total, until, wd, wholePercent, words,
  type Frac, type FullMaker, type Vals, type Wrong,
} from './kit.ts'

const text = (v: Vals, k: string): string => String((v as Readonly<Record<string, unknown>>)[k])
const with_ = (nums: Record<string, number>, names: Record<string, string> = {}): Vals => ({ ...nums, ...names }) as unknown as Vals

// ---------- 23.04 The counting principle ----------

const PICKS = [['A lunch is', 'sandwich', 'fruit', 'drink', 'lunches'], ['An outfit is', 'shirt', 'pair of pants', 'hat', 'outfits'], ['A robot has', 'base', 'arm', 'sensor', 'robots'], ['A poster has', 'color', 'font', 'border', 'posters'], ['A bike has', 'frame', 'seat', 'bell', 'bikes']] as const
const many = (s: string): string => (s === 'pair of pants' ? 'pairs of pants' : s === 'sandwich' ? 'sandwiches' : s === 'fruit' ? 'fruits' : `${s}s`)
const EXTRAS = [['A sandwich can have', 'toppings', 'on it', 'sandwiches'], ['A phone case can have', 'stickers', 'on it', 'cases'], ['A game can be set up with', 'bonus rules', 'used', 'setups'], ['A bracelet can have', 'charms', 'on it', 'bracelets']] as const
const S2304 = skill('ma.s23.04',
  'Counting how many ways something can go, without listing them.',
  'When something is made of several choices, multiply how many ways each one can go. It works because every way of making the first choice goes with every way of making the next. Watch whether something used once can be used again. If it can’t, the next choice has one fewer.',
  [
    {
      kind: 'one of each', at: [6, 0, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, PICKS.length - 1), [has, a, b, c, all] = PICKS[i], three = r.bool(0.7), xs = [r.int(2, 7), r.int(2, 6), ...(three ? [r.int(2, 5)] : [])]; return { q: `${has} one ${a}${three ? `, one ${b} and one ${c}` : ` and one ${b}`}. There are ${three ? `${xs[0]} ${many(a)}, ${xs[1]} ${many(b)} and ${xs[2]} ${many(c)}` : `${xs[0]} ${many(a)} and ${xs[1]} ${many(b)}`} to choose from. How many different ${all} are possible?`, v: { i, a: xs[0], b: xs[1], c: xs[2] ?? 1 }, num: xs.reduce((x, y) => x * y, 1) } }),
      steps: (v) => ['Every first choice goes with every second one, and so on, so multiply.', `${v.a} × ${v.b}${v.c > 1 ? ` × ${v.c}` : ''} = ${v.a * v.b * v.c}`],
      slips: (v): Wrong[] => [[v.a + v.b + (v.c > 1 ? v.c : 0), 'That adds the choices. Each one goes with every one of the others, so multiply.'], ...(v.c > 1 ? [[v.a * v.b, 'That leaves out the last choice.'] as Wrong] : [])],
    },
    {
      kind: 'can repeat', at: [0, 5, 0], told: true, same: (v) => ['repeat', v.l, v.d, v.L, v.D],
      make(r) {
        const l = r.int(0, 2), d = r.int(l ? 1 : 3, l === 2 ? 2 : l ? 3 : 5), L = r.pick([26, 26, 5, 6, 8]), D = d > 4 ? 10 : r.pick([10, 10, 5, 6, 8, 9])
        const what = `${l ? `${wd(l)} letter${l > 1 ? 's' : ''} from A to ${String.fromCharCode(64 + L)} and then ` : ''}${wd(d)} digit${d > 1 ? 's' : ''} from ${D === 10 ? '0 to 9' : `1 to ${D}`}`
        return { q: `A code is ${what}. ${l + d === 2 ? 'Any letter and any digit will do.' : l ? 'Letters and digits can repeat.' : 'Digits can repeat.'} How many codes are possible?`, v: { l, d, L, D }, num: L ** l * D ** d }
      },
      steps: (v) => [`There are ${v.l ? `${v.L} choices for ${v.l > 1 ? 'each' : 'the'} letter and ${v.D}` : `${v.D} choices`} for ${v.d > 1 ? 'each' : 'the'} digit${v.D === 10 ? ', since 0 counts too' : ''}.`, v.l + v.d > 2 ? 'Repeats are allowed, so no place has fewer.' : 'Every letter goes with every digit.', `${[...range(v.l).map(() => String(v.L)), ...range(v.d).map(() => String(v.D))].join(' × ')} = ${S(v.L ** v.l * v.D ** v.d)}`],
      slips: (v): Wrong[] => [...(v.D === 10 ? [[v.L ** v.l * 9 ** v.d, 'There are 10 digits, counting 0.'] as Wrong] : []), [v.L * v.l + v.D * v.d, 'Multiply the choices for each place. Don’t add them.'], ...(v.l > 1 || v.d > 1 ? [[orders(v.L, v.l) * orders(v.D, v.d), 'That’s for no repeats. Here the same one can be used again.'] as Wrong] : []), ...(v.l ? [[v.D ** v.d, 'That’s only the digits.'] as Wrong] : [])],
    },
    {
      kind: 'no repeats', at: [0, 5, 0], told: true,
      make(r) { const letters = r.bool(0.4), k = letters ? 2 + Number(r.bool(0.3)) : r.int(3, 5), n = letters ? r.pick([5, 6, 7, 8, 26]) : r.pick([10, 10, 9, 8]), kk = n === 26 ? 2 : k, last = letters ? String.fromCharCode(64 + n) : n === 10 ? '' : String(n); return { q: `A code is ${wd(kk)} different ${letters ? `letters from A to ${last}` : n === 10 ? 'digits from 0 to 9' : `digits from 1 to ${last}`}. None can be used twice. How many codes are possible?`, v: { n, k: kk }, num: orders(n, kk) } },
      steps: (v) => [`The first place has ${v.n} choices.`, 'Whatever goes there can’t be used again, so each place has one fewer than the one before.', `${down(v.n, v.k)} = ${S(orders(v.n, v.k))}`],
      slips: (v): Wrong[] => [[v.n ** v.k, 'That lets one be used again. Each place should have one fewer choice.'], [choose(v.n, v.k), 'A code in another order is another code, so there’s nothing to divide by.'], [orders(v.n, v.k - 1), 'One place is missing.']],
    },
    {
      kind: 'a rule for one place', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const k = r.int(3, 4), i = r.int(0, 4), again_ = r.bool(), [rule, first, last] = ([['The first digit can’t be 0', 9, 10], ['The last digit has to be even', 10, 5], ['The last digit has to be 0 or 5', 10, 2], ['The first digit has to be 7', 1, 10], ['The first digit can’t be 0 or 1', 8, 10]] as const)[i]; const rest = again_ ? 10 ** (k - (last < 10 ? 1 : first < 10 ? 1 : 0)) : orders(9, k - 1), t = Math.min(first, last) * rest; return { q: `A code is ${wd(k)} digits from 0 to 9. ${rule}, and digits ${again_ ? 'can' : 'can’t'} repeat.${last < 10 ? ' The first digit can be 0.' : ''} How many codes are possible?`, v: with_({ k, i, few: Math.min(first, last), rep: Number(again_), t }, { place: last < 10 ? 'last' : 'first' }), num: t } }),
      steps: (v) => [`Start with the place that has the rule. The ${text(v, 'place')} digit has ${v.few} choice${v.few > 1 ? 's' : ''}.`, v.rep ? 'Each of the others can be any of the 10 digits.' : 'One digit is used up now, so the others have 9, then 8, and so on.', `${[v.few, ...(v.rep ? range(v.k - 1).map(() => 10) : range(v.k - 1).map((x) => 9 - x))].join(' × ')} = ${S(v.t)}`],
      slips: (v): Wrong[] => [[v.rep ? 10 ** v.k : orders(10, v.k), 'That leaves out the rule for one of the places.'], [v.rep ? v.few * orders(9, v.k - 1) : v.few * 10 ** (v.k - 1), v.rep ? 'Digits can repeat here, so the other places all have 10 choices.' : 'Digits can’t repeat here, so each place has fewer choices than the one before.'], [v.rep ? v.few * 9 ** (v.k - 1) : v.few * orders(10, v.k - 1), v.rep ? 'There are 10 digits, counting 0.' : 'One digit is already used in the place with the rule, so start the others from 9.']],
    },
    {
      kind: 'yes or no for each', at: [0, 0, 4], told: true,
      make(r) { const i = r.int(0, EXTRAS.length - 1), [has, what, on, all] = EXTRAS[i], n = r.int(3, 9), least = r.bool(0.5); return { q: `There are ${n} different ${what}. ${has} any number of them, ${least ? 'but at least one' : 'or none at all'}. Only which ${what} are ${on} matters. How many different ${all} are possible?`, v: { n, least: Number(least) }, num: 2 ** n - Number(least) } },
      steps: (v) => ['Each one is its own choice with two ways to go: on or off.', `So multiply a 2 for each of the ${v.n}: ${again('2', v.n)} = ${2 ** v.n}${v.least ? '.' : ''}`, ...(v.least ? [`One of those has none at all, and that isn’t allowed: ${2 ** v.n} − 1 = ${2 ** v.n - 1}`] : [])],
      slips: (v): Wrong[] => [v.least ? [2 ** v.n, 'That includes the one with none at all.'] : [2 ** v.n - 1, 'Having none is allowed here, so it counts too.'], [2 * v.n, 'The twos multiply: every choice doubles the count.'], [v.n * v.n, `It’s ${v.n} twos multiplied, not ${v.n} times itself.`], [factorial(v.n), 'Order doesn’t matter here. Each one is only on or off.']],
    },
    {
      kind: 'two lengths', at: [0, 0, 4], told: true, same: (v) => ['lengths', v.n, v.a],
      make(r) { const n = r.pick([4, 5, 6, 7, 8, 9, 10, 26]), a = 1 + Number(n < 11 && r.bool()), b = a + 1, last = String.fromCharCode(64 + n); return { q: `A label is ${wd(a)} or ${wd(b)} letters from A to ${last}, and a letter can repeat. How many labels are possible?`, v: { n, a, b }, num: n ** a + n ** b } },
      steps: (v) => [`A label has one length or the other, so count each and add.`, `${Cap(wd(v.a))} letter${v.a > 1 ? 's' : ''}: ${v.a > 1 ? `${again(String(v.n), v.a)} = ` : ''}${v.n ** v.a}. ${Cap(wd(v.b))} letters: ${again(String(v.n), v.b)} = ${S(v.n ** v.b)}.`, `${S(v.n ** v.a)} + ${S(v.n ** v.b)} = ${S(v.n ** v.a + v.n ** v.b)}`],
      slips: (v): Wrong[] => [[v.n ** v.b, 'That’s only the longer ones.'], [v.n ** (v.a + v.b), 'That’s one label and then the other. Here it’s one or the other, so add.'], [orders(v.n, v.a) + orders(v.n, v.b), 'Letters can repeat, so every place has all the choices.']],
    },
  ])

// ---------- 23.05 Permutations ----------

const LINES = [['books', 'on a shelf'], ['people', 'in a line'], ['songs', 'on a playlist'], ['photos', 'in a row'], ['flags', 'on a rope'], ['posters', 'along a wall']] as const
const PLACES3 = [['runners', 'first, second and third place', 3], ['swimmers', 'first and second place', 2], ['club members', 'president, vice president and treasurer', 3], ['players', 'captain and co-captain', 2], ['bakers', 'gold, silver and bronze', 3], ['actors', 'the lead, the villain, the narrator and the clown', 4], ['students', 'speaker, timer, writer and reader', 4]] as const
const WORDS_ = ['LEVEL', 'BANANA', 'COFFEE', 'KAYAK', 'PEPPER', 'ROTOR', 'CANAL', 'TOTEM', 'PAPAYA', 'SELL', 'NOON', 'BOOK', 'TREE', 'GEESE', 'MOMMA', 'COCOA', 'ERASER', 'PUPPET', 'BEEKEEPER', 'LLAMA', 'TATTOO', 'BALLOON'] as const
/** How often each repeated letter comes. */
const repeats = (w: string): [string, number][] => [...new Set(w)].map((c): [string, number] => [c, [...w].filter((x) => x === c).length]).filter(([, n]) => n > 1)
const S2305 = skill('ma.s23.05',
  'Counting orders: who’s first, second and third.',
  'A permutation is an order. Fill the places one at a time: the first has every choice, the next one fewer, and so on, then multiply. Putting all 5 of something in order is 5 × 4 × 3 × 2 × 1, written 5! and read “5 factorial”. If only 3 places get filled, stop after 3 numbers.',
  [
    {
      kind: 'all in order', at: [5, 0, 0], told: true,
      make(r) { const i = r.int(0, LINES.length - 1), [what, where] = LINES[i], n = r.int(4, 8); return { q: `There are ${n} different ${what}. In how many orders can all of them go ${where}?`, v: { n }, num: factorial(n) } },
      steps: (v) => [`The first place has ${v.n} choices, the next has ${v.n - 1}, and so on down to 1.`, `That’s ${v.n} factorial: ${down(v.n, v.n)} = ${S(factorial(v.n))}`],
      slips: (v): Wrong[] => [[(v.n * (v.n + 1)) / 2, 'That adds the choices. Multiply them.'], [v.n ** v.n, 'Once one is placed, it can’t go anywhere else, so each place has one fewer choice.'], [v.n * v.n, 'Each place has one fewer choice than the one before. Multiply all of those.'], [factorial(v.n - 1), 'That starts one too low.']],
    },
    {
      kind: 'factorials', at: [4, 0, 0],
      make: (r) => { const n = r.int(4, 12), k = r.int(1, 3); return n - k < 2 ? { q: 'What is 4! ÷ 2!?', v: { n: 4, k: 2 }, num: 12 } : { q: `What is ${n}! ÷ ${n - k}!?`, v: { n, k }, num: orders(n, k) } },
      steps: (v) => [`${v.n}! means ${v.n} × ${v.n - 1} × … × 1, and ${v.n - v.k}! is the end part of that.`, `So the end part cancels, and what’s left is ${v.k === 1 ? 'the first number' : `the first ${wd(v.k)} numbers`}.`, v.k === 1 ? `That leaves ${v.n}` : `${down(v.n, v.k)} = ${S(orders(v.n, v.k))}`],
      slips: (v): Wrong[] => [[frac(v.n, v.n - v.k), 'A factorial is a whole string of numbers multiplied, not the number itself.'], [factorial(v.k), 'Don’t take one from the other. Write both out and cancel what they share.'], [orders(v.n, v.k + 1), 'That goes one number too far. The next one down cancels.']],
    },
    {
      kind: 'fill the places', at: [0, 6, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, PLACES3.length - 1), [who, places, k] = PLACES3[i], n = r.int(k + 2, k === 4 ? 9 : 14); return { q: `There are ${n} ${who}. Nobody can take two places. In how many ways can they fill ${places}?`, v: { n, k }, num: orders(n, k) } }),
      steps: (v) => [`Fill one place at a time: ${v.n} choices, then one fewer each time.`, `There are ${wd(v.k)} places, so stop after ${wd(v.k)} numbers.`, `${down(v.n, v.k)} = ${S(orders(v.n, v.k))}`],
      slips: (v): Wrong[] => [[v.n ** v.k, 'That lets the same one take two places. Each place has one fewer choice.'], [choose(v.n, v.k), 'The places are different, so the order matters. There’s nothing to divide by.'], [factorial(v.n), `Only ${wd(v.k)} places get filled, so stop after ${wd(v.k)} numbers.`], [v.n * v.k, 'Multiply the choices for each place, not how many there are by how many places.']],
    },
    {
      kind: 'P(n, k)', at: [0, 4, 0], told: true,
      make: (r) => { const n = r.int(5, 12), k = r.int(2, Math.min(4, n - 2)); return { q: `P(${n}, ${k}) is how many ways ${k} things can be taken from ${n} and put in order. What is P(${n}, ${k})?`, v: { n, k }, num: orders(n, k) } },
      steps: (v) => [`Start at ${v.n} and go down one each time.`, `Take ${v.k} numbers, one for each place.`, `${down(v.n, v.k)} = ${S(orders(v.n, v.k))}`],
      slips: (v): Wrong[] => [[choose(v.n, v.k), 'That’s C, where order doesn’t matter. P counts each order.'], [orders(v.n, v.k + 1), `That’s ${v.k + 1} numbers. Take ${v.k}.`], [v.n * v.k, 'P isn’t one number times the other.'], [v.n ** v.k, 'Each place has one fewer to take from.']],
    },
    {
      kind: 'letters that repeat', at: [0, 0, 6], told: true, same: (_, p) => ['letters', p.prompt],
      make: (r) => until(() => { const w = r.pick(WORDS_), reps = repeats(w), n = w.length, t = reps.reduce((x, [, k]) => x / factorial(k), factorial(n)); return n > 7 ? null : { q: `The letters of ${w} are put in every possible order, making sense or not. How many different orders are there?`, v: with_({ n, t }, { w }), num: t } }),
      steps(v) { const reps = repeats(text(v, 'w')), by = reps.map(([, k]) => factorial(k)); return [`If all ${v.n} letters were different, there would be ${down(v.n, v.n)} = ${S(factorial(v.n))}.`, `${reps.map(([c, k], i) => `${i ? '' : 'The '}${i ? 'the ' : ''}${k} ${c}s ${i ? '' : 'can be swapped around '}in ${factorial(k)} ways`).join(reps.length > 2 ? ', ' : ' and ')}, and nobody could tell.`, `So divide by ${by.length > 1 ? `each of those: ${by.join(' × ')} = ${by.reduce((a, b) => a * b, 1)}, and ` : `${by[0]}: `}${S(factorial(v.n))} ÷ ${by.reduce((a, b) => a * b, 1)} = ${S(v.t)}`] },
      slips(v): Wrong[] { const reps = repeats(text(v, 'w')); return [[factorial(v.n), 'That counts orders that look the same more than once. Divide for each letter that repeats.'], ...(reps.length > 1 ? [[factorial(v.n) / factorial(reps[0][1]), `Only one of the repeated letters is dealt with. ${reps.length} of them repeat.`] as Wrong] : []), [frac(factorial(v.n), total(reps.map(([, k]) => k))), 'Divide by how many ways the repeated letters can swap, not by how many there are.'], [factorial(new Set(text(v, 'w')).size), 'That uses each letter only once. All of them get placed.']] },
    },
    {
      kind: 'work back', at: [0, 0, 4], told: true,
      make(r) { const n = r.int(4, 20), i = r.int(0, 2), [who, places] = [['runners', 'first and second place'], ['players', 'captain and co-captain'], ['singers', 'the lead and the backup']][i]; return { q: `In a group of ${who}, ${places} can be filled in ${n * (n - 1)} ways. Nobody can take both. How many ${who} are there?`, v: { n }, num: n } },
      steps: (v) => ['The first place can go to anyone, and the second to one fewer.', `So two whole numbers, one apart, multiply to ${v.n * (v.n - 1)}.`, `Try some: ${v.n} × ${v.n - 1} = ${v.n * (v.n - 1)}, so there are ${v.n}`],
      slips: (v): Wrong[] => [[v.n - 1, 'That’s the smaller of the two numbers. The first place has every choice.'], [frac(v.n * (v.n - 1), 2), 'Halving undoes doubling. Here two numbers, one apart, were multiplied.']],
    },
  ])

// ---------- 23.06 Combinations ----------

const TEAMS = [['players', 'a team of', ''], ['students', 'a committee of', ''], ['books', 'a stack of', ' to take home'], ['songs', 'a set of', ' for a mix'], ['photos', 'a group of', ' to print'], ['colors', 'a set of', ' for a mural']] as const
const DUO = [['teams', 'plays every other team once', 'games', 'are played'], ['friends', 'shakes hands with every other one once', 'handshakes', 'are there'], ['towns', 'is joined to every other one by its own road', 'roads', 'are there'], ['computers', 'is linked to every other one by its own cable', 'cables', 'are there']] as const
const MIXED: readonly { ordered: boolean; ask: (n: number, k: string) => string }[] = [
  { ordered: true, ask: (n, k) => `From ${n} singers, ${k} are picked to sing one after another. A different order is a different program. How many different programs are possible?` }, { ordered: false, ask: (n, k) => `From ${n} singers, ${k} are picked to form a group. How many different groups are possible?` },
  { ordered: true, ask: (n, k) => `From ${n} paintings, ${k} are hung in a row. How many different rows are possible?` }, { ordered: false, ask: (n, k) => `From ${n} paintings, ${k} are lent to a school, all together. How many different sets are possible?` },
  { ordered: false, ask: (n, k) => `A pizza gets ${k} different toppings out of ${n}. How many different pizzas are possible?` }, { ordered: true, ask: (n, k) => `A path visits ${k} different stops out of ${n}, one after another. How many different paths are possible?` },
]
const S2306 = skill('ma.s23.06',
  'Counting groups, when order doesn’t matter.',
  'A combination is a group, and the same people in another order are the same group. So count the orders first, then divide by how many orders each group can be put in. To choose 3 from 8: (8 × 7 × 6) ÷ (3 × 2 × 1) = 56. It’s written C(8, 3).',
  [
    {
      kind: 'every pair', at: [5, 0, 0], told: true,
      make(r) { const i = r.int(0, DUO.length - 1), [who, does, what, are] = DUO[i], n = r.int(4, 14); return { q: `There are ${n} ${who}, and each one ${does}. How many ${what} ${are}?`, v: { n }, num: choose(n, 2) } },
      steps: (v) => [`Each of the ${v.n} goes with ${v.n - 1} others: ${v.n} × ${v.n - 1} = ${v.n * (v.n - 1)}.`, 'That counts every pair twice, once from each side.', `Halve it: ${v.n * (v.n - 1)} ÷ 2 = ${choose(v.n, 2)}`],
      slips: (v): Wrong[] => [[v.n * (v.n - 1), 'That counts every pair twice, once from each side.'], [frac(v.n * v.n, 2), 'Nobody is paired with themselves, so each one has one fewer.'], [choose(v.n + 1, 2), 'Nobody is paired with themselves.'], [frac(v.n, 2), 'That’s for pairing off once. Here each one meets all the others.']],
    },
    {
      kind: 'C(n, k)', at: [4, 0, 0], told: true,
      make: (r) => until(() => { const n = r.int(4, 9), k = r.int(2, 3); return n - k < 2 ? null : { q: `C(${n}, ${k}) is how many ways ${k} things can be chosen from ${n} when order doesn’t matter. What is C(${n}, ${k})?`, v: { n, k }, num: choose(n, k) } }),
      steps: (v) => [`With order, there would be ${down(v.n, v.k)} = ${orders(v.n, v.k)}.`, `Each group of ${v.k} can be put in ${down(v.k, v.k)} = ${factorial(v.k)} orders, so divide by that.`, `${orders(v.n, v.k)} ÷ ${factorial(v.k)} = ${choose(v.n, v.k)}`],
      slips: (v): Wrong[] => [[orders(v.n, v.k), 'That’s P, which counts every order. Divide by the orders of one group.'], [frac(orders(v.n, v.k), v.k), `Divide by all the orders of ${v.k} things, ${factorial(v.k)}, not by ${v.k}.`], [v.n * v.k, 'C isn’t one number times the other.']],
    },
    {
      kind: 'choose a group', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, TEAMS.length - 1), [what, group, why] = TEAMS[i], n = r.int(6, 12), k = r.int(3, 5); return n - k < 2 || choose(n, k) > 800 ? null : { q: `From ${n} different ${what}, ${group} ${k} is chosen${why}. Order doesn’t matter. How many different choices are possible?`, v: { n, k }, num: choose(n, k) } }),
      steps: (v) => [`With order, there would be ${down(v.n, v.k)} = ${S(orders(v.n, v.k))}.`, `But each group of ${v.k} has been counted in ${down(v.k, v.k)} = ${factorial(v.k)} orders.`, `${S(orders(v.n, v.k))} ÷ ${factorial(v.k)} = ${S(choose(v.n, v.k))}`],
      slips: (v): Wrong[] => [[orders(v.n, v.k), `That counts each group once for every order. Divide by ${factorial(v.k)}.`], [frac(orders(v.n, v.k), v.k), `A group of ${v.k} can be ordered in ${factorial(v.k)} ways, not ${v.k}.`], [v.n * v.k, 'Multiply down from the top number, then divide.'], [v.n ** v.k, 'Nothing can be chosen twice, and order doesn’t matter.']],
    },
    {
      kind: 'does order matter', at: [0, 5, 0], told: true,
      make(r) { const i = r.int(0, MIXED.length - 1), n = r.int(5, 10), k = r.int(2, 3), o = MIXED[i].ordered; return { q: MIXED[i].ask(n, wd(k)), v: { i, n, k, o: Number(o) }, num: o ? orders(n, k) : choose(n, k) } },
      steps: (v) => (v.o ? ['Would swapping two of them make something different? Here it would, so order matters.', `So don’t divide: ${down(v.n, v.k)} = ${orders(v.n, v.k)}`] : ['Would swapping two of them make something different? Here it wouldn’t, so order doesn’t matter.', `So divide by the ${factorial(v.k)} orders of each group: ${chooseLine(v.n, v.k)}`]),
      slips: (v): Wrong[] => [v.o ? [choose(v.n, v.k), 'That’s for groups. Here another order is something different, so don’t divide.'] : [orders(v.n, v.k), 'That counts each group once for every order. Here order makes no difference, so divide.'], [v.n * v.k, 'Multiply down from the top number, one step for each pick.'], [v.n ** v.k, 'Nothing is used twice, so each pick has one fewer choice.']],
    },
    {
      kind: 'some from each', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const a = r.int(4, 8), b = r.int(4, 8), j = r.int(1, 3), k = r.int(1, 3), [one, two, all] = r.pick([['singers', 'drummers', 'band'], ['ninth graders', 'tenth graders', 'team'], ['novels', 'comics', 'reading list'], ['red tiles', 'blue tiles', 'pattern set']] as const); return j + k < 3 || a === b ? null : { q: `A ${all} takes ${j} of ${a} ${one} and ${k} of ${b} ${two}. Order doesn’t matter. How many different choices are possible?`, v: with_({ a, b, j, k }, { one, two }), num: choose(a, j) * choose(b, k) } }),
      steps: (v) => [`Choose the ${text(v, 'one')}: ${v.j === 1 ? `${v.a} ways` : chooseLine(v.a, v.j)}.`, `Choose the ${text(v, 'two')}: ${v.k === 1 ? `${v.b} ways` : chooseLine(v.b, v.k)}.`, `Every choice of one goes with every choice of the other: ${choose(v.a, v.j)} × ${choose(v.b, v.k)} = ${S(choose(v.a, v.j) * choose(v.b, v.k))}`],
      slips: (v): Wrong[] => [[choose(v.a, v.j) + choose(v.b, v.k), 'Both choices get made, so multiply. Adding would be for one or the other.'], [choose(v.a + v.b, v.j + v.k), 'That lets any mix through. The number from each group is fixed.'], [orders(v.a, v.j) * orders(v.b, v.k), 'That counts different orders. Divide each part by its orders.']],
    },
    {
      kind: 'chance of a group', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const n = r.int(6, 10), g = r.int(3, n - 2), k = r.int(2, 3), t = choose(g, k), all = choose(n, k); return !some(t, all) ? null : { q: `Of ${n} students, ${g} play chess. A group of ${k} is chosen at random. What is the probability that ${k === 2 ? 'both of them' : `all ${wd(k)}`} play chess${LOWEST}`, v: { n, g, k }, frac: frac(t, all) } }),
      steps: (v) => [`All the groups of ${v.k} from ${v.n}: ${chooseLine(v.n, v.k)}.`, `The groups with only chess players: ${chooseLine(v.g, v.k)}.`, `${choose(v.g, v.k)} out of ${choose(v.n, v.k)}: ${cut(choose(v.g, v.k), choose(v.n, v.k))}`],
      slips: (v): Wrong[] => [[frac(v.g, v.n), `That’s the chance for one student. Everyone in the group has to play.`], [frac(v.k, v.g), 'Count groups: the ones that fit over all of them.'], [frac(v.g ** v.k, v.n ** v.k), 'The same student can’t be chosen twice, so the chances change with each pick.'], [frac(v.k, v.n), 'Count groups: the ones that fit over all of them.']],
    },
    {
      kind: 'choose who’s left out', at: [0, 0, 4], told: true,
      make(r) { const n = r.int(8, 20), k = r.int(1, 2), i = r.int(0, 2), [who, does] = [['players', 'start the game'], ['students', 'go on the trip'], ['books', 'go in the box']][i]; return { q: `Of ${n} ${who}, ${n - k} ${does}. How many different choices of ${n - k} are possible?`, v: { n, k }, num: choose(n, k) } },
      steps: (v) => [`Choosing ${v.n - v.k} to go is the same as choosing ${v.k} to stay, and that’s far less work.`, v.k === 1 ? `Any one of the ${v.n} could be the one that stays: ${v.n}` : `${chooseLine(v.n, v.k)}`],
      slips: (v): Wrong[] => [[v.n * (v.n - v.k), 'Multiplying the two numbers doesn’t count groups.'], ...(v.k > 1 ? [[orders(v.n, v.k), 'The ones that stay have no order, so divide by 2.'] as Wrong] : []), [v.n - v.k, 'That’s how many go. The question is in how many ways they can be chosen.']],
    },
  ])

// ---------- 23.13 Binomial probability ----------

/** What each try is, with its chance; the tries; what most of them do, what one is expected to do, and the least percent that makes sense. */
const SHOTS: readonly { each: (p: number) => string; what: string; does: string; to: string; least: number }[] = [
  { each: (p) => `A player makes ${p}% of their free throws`, what: 'free throws', does: 'go in', to: 'go in', least: 30 }, { each: (p) => `A seed sprouts with probability ${p}%`, what: 'seeds', does: 'sprout', to: 'sprout', least: 60 },
  { each: (p) => `A bus is on time with probability ${p}%`, what: 'buses', does: 'are on time', to: 'be on time', least: 60 }, { each: (p) => `An email gets a reply with probability ${p}%`, what: 'emails', does: 'get a reply', to: 'get a reply', least: 20 },
]
const EACH = 'Each time is independent of the others.'
/** One chance of n and k at top/bottom: how many ways, and the top once it's all over bottom to the n. */
const tops = (n: number, k: number, a: number, b: number): number => choose(n, k) * a ** k * (b - a) ** (n - k)
const SPIN = [['A fair die is rolled', 'a 6', 1, 6], ['A fair spinner with 3 equal parts, 1 to 3, is spun', 'a 1', 1, 3], ['A fair spinner with 4 equal parts, 1 to 4, is spun', 'a 4', 1, 4], ['A fair die is rolled', 'a 5 or a 6', 1, 3], ['A fair spinner with 5 equal parts, 1 to 5, is spun', 'a 5', 1, 5], ['A fair spinner with 4 equal parts, 1 to 4, is spun', 'a number less than 4', 3, 4]] as const
/** "1/3 × 1/3 × 2/3": the chance of one order. */
const oneWay = (n: number, k: number, a: number, b: number): string => [...range(k).map(() => `${a}/${b}`), ...range(n - k).map(() => `${b - a}/${b}`)].join(' × ')

const S2313 = skill('ma.s23.13',
  'Working out the chance of exactly so many successes in a number of tries.',
  'Say there are several tries, all alike and independent, and you want exactly so many to work. First find the chance of one order, multiplying along it. Then count the orders: choose which of the tries are the ones that work. Every order has the same chance, so multiply the two.',
  [
    {
      kind: 'how many orders', at: [5, 0, 0], told: true,
      make(r) { const n = r.int(3, 7), k = r.int(1, n - 1), side = r.bool() ? 'heads' : 'tails'; return { q: `A coin is flipped ${wd(n)} times. In how many orders can it land with exactly ${faces(k, side)}?`, v: with_({ n, k }, { side }), num: choose(n, k) } },
      steps: (v) => { const j = Math.min(v.k, v.n - v.k); return [`Choose which ${wd(v.k)} of the ${wd(v.n)} flips ${v.k === 1 ? 'is' : 'are'} ${text(v, 'side')}. The rest have to be the other side.`, j === 1 ? `${v.k === 1 ? 'It' : 'The other side'} can be any one of the ${wd(v.n)}: ${v.n}` : `${j < v.k ? `Choosing the ${j} others is the same thing: ` : ''}${chooseLine(v.n, j)}`] },
      slips: (v): Wrong[] => [[orders(v.n, v.k), 'Swapping two flips that landed the same way changes nothing, so divide by their orders.'], [2 ** v.n, 'That’s every result. Only some have exactly that many.'], [v.n * v.k, 'Choose which flips they are. Multiplying the two numbers doesn’t count that.'], [v.k + 1, 'Count the orders, not the numbers of heads.']],
    },
    {
      kind: 'one exact order', at: [5, 0, 0], told: true,
      make: (r) => until(() => { const [did, what, a, b] = r.pick(SPIN), n = 3, one = did.includes('die') ? 'roll' : 'spin', marks = range(n).map(() => r.bool()), k = marks.filter(Boolean).length; return k === 0 || k === n ? null : { q: `${did} three times. What is the probability of ${what} on the ${words(marks.flatMap((x, i) => (x ? [['first', 'second', 'third'][i]] : [])))} ${one}${k > 1 ? 's' : ''} but not the ${words(marks.flatMap((x, i) => (x ? [] : [['first', 'second', 'third'][i]])))}${LOWEST}`, v: { a, b, k, o: marks.reduce((s, x) => s * 2 + Number(x), 0) }, frac: frac(a ** k * (b - a) ** (n - k), b ** n) } }),
      steps: (v) => { const row = [4, 2, 1].map((bit) => (v.o & bit ? `${v.a}/${v.b}` : `${v.b - v.a}/${v.b}`)), t = v.a ** v.k * (v.b - v.a) ** (3 - v.k); return [`It happens with probability ${v.a}/${v.b}, and doesn’t with ${v.b - v.a}/${v.b}.`, `This is one exact order, so multiply along it: ${row.join(' × ')} = ${cut(t, v.b ** 3)}`] },
      slips: (v): Wrong[] => [[frac(v.a ** v.k, v.b ** v.k), 'The tries when it doesn’t happen count too. Multiply by their chances.'], [frac(3 * v.a ** v.k * (v.b - v.a) ** (3 - v.k), v.b ** 3), 'That’s for any order. Here the order is given.'], [frac(v.a ** (3 - v.k) * (v.b - v.a) ** v.k, v.b ** 3), 'That mixes up the two chances.']],
    },
    {
      kind: 'coin, exactly', at: [0, 5, 0], told: true,
      make(r) { const n = r.int(4, 7), k = r.int(1, n - 1), side = r.bool() ? 'heads' : 'tails'; return { q: `A fair coin is flipped ${wd(n)} times. What is the probability of exactly ${faces(k, side)}${LOWEST}`, v: with_({ n, k }, { side }), frac: frac(choose(n, k), 2 ** n) } },
      steps: (v) => { const j = Math.min(v.k, v.n - v.k), c = choose(v.n, v.k); return [`Every order is equally likely, and there are ${again('2', v.n)} = ${2 ** v.n}.`, j === 1 ? `The odd one out can be any of the ${wd(v.n)} flips, so ${c} of them fit.` : `Choose which ${wd(j)} flips are ${j === v.k ? text(v, 'side') : 'the other side'}: ${chooseLine(v.n, j)}.`, `${c} out of ${2 ** v.n}: ${cut(c, 2 ** v.n)}`] },
      slips: (v): Wrong[] => [[frac(1, 2 ** v.n), 'That’s one order. Others have just as many.'], [frac(v.k, v.n), 'That’s the share of the flips, not a probability.'], [frac(1, 2), 'Even an even split isn’t a sure half. Count the orders.'], [frac(1, v.n + 1), 'The numbers of heads aren’t equally likely.']],
    },
    {
      kind: 'exactly so many', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const [did, what, a, b] = r.pick(SPIN), n = r.int(3, b < 5 ? 4 : 3), k = r.int(1, n - 1); return { q: `${did} ${wd(n)} times. What is the probability that exactly ${wd(k)} of the ${wd(n)} ${did.includes('die') ? 'rolls' : 'spins'} ${k === 1 ? `is ${what}` : `are ${plural(what)}`}${LOWEST}`, v: { a, b, n, k }, frac: frac(tops(n, k, a, b), b ** n) } }),
      steps: (v) => { const one = v.a ** v.k * (v.b - v.a) ** (v.n - v.k), c = choose(v.n, v.k); return [`One order that fits: ${oneWay(v.n, v.k, v.a, v.b)} = ${one}/${v.b ** v.n}.`, `Choose which ${wd(v.k)} of the ${wd(v.n)} tries ${v.k === 1 ? 'it is' : 'they are'}: ${c} orders, all with that same chance.`, `${c} × ${one}/${v.b ** v.n} = ${cut(c * one, v.b ** v.n)}`] },
      slips: (v): Wrong[] => { const one = v.a ** v.k * (v.b - v.a) ** (v.n - v.k); return [[frac(one, v.b ** v.n), `That’s one order. There are ${choose(v.n, v.k)}.`], [frac(choose(v.n, v.k) * v.a ** v.k, v.b ** v.k), 'The tries when it doesn’t happen have a chance too. Multiply by it.'], [frac(v.k * v.a, v.b), 'Adding the chances doesn’t give exactly that many.'], [frac(v.a ** v.k, v.b ** v.k), 'That leaves out the other tries, and the different orders.']] },
    },
    {
      kind: 'at least', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const n = r.int(4, 7), least = r.bool(), k = least ? r.int(n - 2, n - 1) : r.int(1, 2), side = r.bool() ? 'heads' : 'tails', t = total((least ? range(n - k + 1, k) : range(k + 1)).map((x) => choose(n, x))); return { q: `A fair coin is flipped ${wd(n)} times. What is the probability of at ${least ? 'least' : 'most'} ${faces(k, side)}${LOWEST}`, v: with_({ n, k, t, least: Number(least) }, { side }), frac: frac(t, 2 ** n) } }),
      steps: (v) => { const xs = v.least ? range(v.n - v.k + 1, v.k) : range(v.k + 1), said_ = xs.map((x) => (x ? wd(x) : 'none')); return [`At ${v.least ? 'least' : 'most'} ${faces(v.k, text(v, 'side'))} means ${words(said_).replace(' and ', ' or ')}.`, `Count the orders for each: ${xs.map((x, i) => `${choose(v.n, x)} for ${said_[i]}`).join(', ')}. That’s ${xs.map((x) => choose(v.n, x)).join(' + ')} = ${v.t}.`, `There are ${again('2', v.n)} = ${2 ** v.n} in all: ${cut(v.t, 2 ** v.n)}`] },
      slips: (v): Wrong[] => [[frac(choose(v.n, v.k), 2 ** v.n), `That’s exactly ${wd(v.k)}. ${v.least ? 'More' : 'Fewer'} counts too.`], [frac(v.t - choose(v.n, v.k), 2 ** v.n), `That leaves out ${wd(v.k)} itself. “At ${v.least ? 'least' : 'most'}” includes it.`], [frac(2 ** v.n - v.t, 2 ** v.n), 'That’s the chance of the opposite.'], ...(v.least ? [] : [[frac(v.t - 1, 2 ** v.n), 'None at all counts too.'] as Wrong])],
    },
    {
      kind: 'to a percent', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const x = r.pick(SHOTS), p = 10 * r.int(x.least / 10, 9), n = r.int(3, 6), k = r.int(1, n - 1), f = frac(tops(n, k, p / 10, 10), 10 ** n), w = wholePercent(f); return !w || p === 50 ? null : { q: `${x.each(p)}. ${EACH} Use a calculator. What is the probability that exactly ${k} of ${n} ${x.what} ${k === 1 ? x.does.replace(/^are /, 'is ').replace(/^(go|get|sprout)\b/, (w) => (w === 'go' ? 'goes' : `${w}s`)) : x.does}, to the nearest whole percent?`, v: { p, n, k }, raw: w.raw, places: 0 } }),
      steps: (v) => { const q = 100 - v.p, c = choose(v.n, v.k), one = (v.p / 10) ** v.k * (q / 10) ** (v.n - v.k); return [`One order that fits: ${[...range(v.k).map(() => h(v.p)), ...range(v.n - v.k).map(() => h(q))].join(' × ')} = ${S(scaled(Math.round(one), v.n), v.n)}.`, `There are ${c} orders, one for each way to choose which ${v.k} of the ${v.n}.`, `${c} × ${S(scaled(Math.round(one), v.n), v.n)} = ${S(scaled(Math.round(c * one), v.n))}. As a whole percent, that’s ${wholePercent(frac(tops(v.n, v.k, v.p / 10, 10), 10 ** v.n))!.shown}`] },
      slips(v): Wrong[] { const out: Wrong[] = [], add = (f: Frac, note: string) => { const w = f.p > 0n && f.p < f.q ? wholePercent(f) : null; if (w) out.push([scaled(Number(w.shown), 0), note]) }, a = v.p / 10; add(frac(a ** v.k * (10 - a) ** (v.n - v.k), 10 ** v.n), `That’s one order. There are ${choose(v.n, v.k)}.`); add(frac(a ** v.k, 10 ** v.k), 'That leaves out the ones that don’t, and the different orders.'); add(frac(choose(v.n, v.k) * a ** v.k, 10 ** v.k), 'The ones that don’t have a chance too. Multiply by it.'); add(frac(v.k, v.n), 'That’s the share, not a probability.'); return out },
    },
    {
      kind: 'how many to expect', at: [0, 0, 3], told: true,
      make: (r) => until(() => { const x = r.pick(SHOTS), p = 5 * r.int(x.least / 5, 19), n = 10 * r.int(2, 30); return (p * n) % 100 || p === 50 ? null : { q: `${x.each(p)}. Of ${n} ${x.what}, how many should be expected to ${x.to}?`, v: { p, n }, num: (p * n) / 100 } }),
      steps: (v) => ['On average, that percent of all the tries work.', `${v.p}/100 × ${v.n} = ${(v.p * v.n) / 100}`],
      slips: (v): Wrong[] => [[((100 - v.p) * v.n) / 100, 'That’s how many you’d expect not to.'], [v.p, 'That’s the percent. Take that percent of all the tries.'], [frac(v.n, 2), 'That would be for a chance of one half.']],
    },
  ])

// ---------- 23.15 Counting with restrictions ----------

const ROWS = [['friends', 'stand in a line', 'friend'], ['books', 'go on a shelf', 'book'], ['singers', 'stand in a row', 'singer'], ['cars', 'park in a row', 'car']] as const
/** Who gets a share. Friends are different people as it is; boxes have to be said to be. */
const SHARE = [['identical stickers', 'friends'], ['identical apples', 'different baskets'], ['identical coins', 'different jars'], ['identical tickets', 'different classes'], ['identical marbles', 'different boxes']] as const
const S2315 = skill('ma.s23.15',
  'Counting when there’s a rule about what’s allowed.',
  'Deal with the rule first. If two must be together, treat them as one. If two must be apart, take the ways they’re together from all the ways. To share identical things, draw them in a row with dividers between the shares: 7 things for 3 people is 7 dots and 2 dividers, so choose which 2 of the 9 places are dividers.',
  [
    {
      kind: 'one place fixed', at: [5, 0, 0], told: true,
      make(r) { const i = r.int(0, ROWS.length - 1), [who, go, a] = ROWS[i], n = r.int(4, 8), ends = r.bool(0.4); return { q: `${Cap(wd(n))} ${who} ${go}. One particular ${a} has to be ${ends ? 'at one end or the other' : r.pick(['first', 'last', 'in the second place'])}. How many orders are possible?`, v: { n, ends: 1 + Number(ends) }, num: (1 + Number(ends)) * factorial(n - 1) } },
      steps: (v) => [`Place that one first. It has ${v.ends === 1 ? 'only 1 place' : '2 places'} it can go.`, `The other ${v.n - 1} can go in any order: ${down(v.n - 1, v.n - 1)} = ${S(factorial(v.n - 1))}${v.ends > 1 ? '.' : ''}`, ...(v.ends > 1 ? [`2 × ${S(factorial(v.n - 1))} = ${S(2 * factorial(v.n - 1))}`] : [])],
      slips: (v): Wrong[] => [[factorial(v.n), 'That leaves out the rule.'], v.ends > 1 ? [factorial(v.n - 1), 'That’s for one end. It could be the other end too.'] : [2 * factorial(v.n - 1), 'It has only one place to go.'], [v.ends * factorial(v.n - 2), `There are ${v.n - 1} others to put in order.`]],
    },
    {
      kind: 'side by side', at: [5, 0, 0], told: true,
      make(r) { const i = r.int(0, ROWS.length - 1), [who, go] = ROWS[i], n = r.int(4, 8); return { q: `${Cap(wd(n))} ${who} ${go}. Two particular ${who} have to be next to each other. How many orders are possible?`, v: { n }, num: 2 * factorial(n - 1) } },
      steps: (v) => [`Treat the two as one block. Then there are ${v.n - 1} things to put in order: ${down(v.n - 1, v.n - 1)} = ${S(factorial(v.n - 1))}.`, 'Inside the block, either one can come first: 2 ways.', `2 × ${S(factorial(v.n - 1))} = ${S(2 * factorial(v.n - 1))}`],
      slips: (v): Wrong[] => [[factorial(v.n - 1), 'The two can swap inside their block, so there are twice as many.'], [factorial(v.n), 'That leaves out the rule.'], [2 * factorial(v.n - 2), `The block counts as one thing, so there are ${v.n - 1} to put in order.`], [factorial(v.n) - 2 * factorial(v.n - 1), 'That’s how many keep them apart.']],
    },
    {
      kind: 'kept apart', at: [0, 5, 0], told: true,
      make(r) { const i = r.int(0, ROWS.length - 1), [who, go] = ROWS[i], n = r.int(4, 8); return { q: `${Cap(wd(n))} ${who} ${go}. Two particular ${who} can’t be next to each other. How many orders are possible?`, v: { n }, num: factorial(n) - 2 * factorial(n - 1) } },
      steps: (v) => [`All the orders: ${down(v.n, v.n)} = ${S(factorial(v.n))}.`, `The ones with the two side by side: treat them as a block that can go two ways around, 2 × ${S(factorial(v.n - 1))} = ${S(2 * factorial(v.n - 1))}.`, `Take those away: ${S(factorial(v.n))} − ${S(2 * factorial(v.n - 1))} = ${S(factorial(v.n) - 2 * factorial(v.n - 1))}`],
      slips: (v): Wrong[] => [[2 * factorial(v.n - 1), 'That’s how many have them side by side. Take it from all the orders.'], [factorial(v.n) - factorial(v.n - 1), 'The block of two can go either way around, so there are twice as many to take away.'], [factorial(v.n), 'That leaves out the rule.']],
    },
    {
      kind: 'must be in or out', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const n = r.int(7, 13), k = r.int(3, 5), inn = r.bool(), [who, group] = r.pick([['students', 'committee'], ['players', 'team'], ['dancers', 'group']] as const), t = inn ? choose(n - 1, k - 1) : choose(n - 1, k); return t > 800 || n - k < 3 ? null : { q: `A ${group} of ${k} is chosen from ${n} ${who}. One particular person ${inn ? 'has to be on it' : 'can’t be on it'}, and order doesn’t matter. How many different ${group}s are possible?`, v: { n, k, inn: Number(inn) }, num: t } }),
      steps: (v) => (v.inn ? [`That person takes one of the ${v.k} places, so ${v.k - 1} are left, to choose from the other ${v.n - 1}.`, `${chooseLine(v.n - 1, v.k - 1)}`] : [`Leave that person out. All ${v.k} come from the other ${v.n - 1}.`, `${chooseLine(v.n - 1, v.k)}`]),
      slips: (v): Wrong[] => [[choose(v.n, v.k), 'That leaves out the rule.'], [v.inn ? choose(v.n - 1, v.k) : choose(v.n - 1, v.k - 1), v.inn ? 'That person already has a place, so there’s one fewer to fill.' : 'That’s for when that person has to be on it.'], [v.inn ? choose(v.n, v.k - 1) : choose(v.n - 2, v.k), v.inn ? 'That person can’t be chosen twice, so there’s one fewer to choose from.' : 'Only one person is left out.'], [v.inn ? orders(v.n - 1, v.k - 1) : orders(v.n - 1, v.k), 'Order doesn’t matter here, so divide by the orders.']],
    },
    {
      kind: 'share them out', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const i = r.int(0, SHARE.length - 1), [what, who] = SHARE[i], n = r.int(4, 12), k = r.int(3, 4), t = choose(n + k - 1, k - 1); return t > 400 ? null : { q: `${Cap(wd(n))} ${what} are shared among ${wd(k)} ${who}. Some may get none. How many ways are there, if all that matters is how many each gets?`, v: { n, k }, num: t } }),
      steps: (v) => [`Picture ${v.n} dots in a row, with ${v.k - 1} dividers to split them into ${v.k} shares.`, `That’s ${v.n} + ${v.k - 1} = ${v.n + v.k - 1} places, and choosing which are dividers fixes the shares.`, chooseLine(v.n + v.k - 1, v.k - 1)],
      slips: (v): Wrong[] => [[choose(v.n + v.k, v.k), `${v.k} shares need only ${v.k - 1} dividers.`], [choose(v.n - 1, v.k - 1), 'That’s for giving everyone at least one. Here some may get none.'], [v.k ** v.n, 'That’s for things that are all different. These are identical, so only how many each gets matters.'], [choose(v.n, v.k), 'That chooses some of the things. All of them get shared out here.']],
    },
    {
      kind: 'at least one each', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const i = r.int(0, SHARE.length - 1), [what, who] = SHARE[i], n = r.int(6, 14), k = r.int(3, 4), t = choose(n - 1, k - 1); return t > 400 ? null : { q: `${Cap(wd(n))} ${what} are shared among ${wd(k)} ${who}, and each has to get at least one. How many ways are there, if all that matters is how many each gets?`, v: { n, k }, num: t } }),
      steps: (v) => [`Give each one first. That uses ${v.k}, and leaves ${v.n} − ${v.k} = ${v.n - v.k} to share any way at all.`, `Picture ${v.n - v.k} dots and ${v.k - 1} dividers: ${v.n - v.k} + ${v.k - 1} = ${v.n - 1} places.`, `Choose which are dividers: ${chooseLine(v.n - 1, v.k - 1)}`],
      slips: (v): Wrong[] => [[choose(v.n + v.k - 1, v.k - 1), 'That lets some get none. Give each one first.'], [choose(v.n - v.k, v.k - 1), 'The dividers take up places too. Count dots and dividers together.'], [choose(v.n, v.k), 'That chooses some of the things. All of them get shared out here.']],
    },
    {
      kind: 'at least one of a kind', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const a = r.int(2, 5), b = r.int(4, 8), k = r.int(2, 4), [one, two] = r.pick([['guitarists', 'drummers'], ['juniors', 'seniors'], ['novels', 'comics'], ['roses', 'tulips']] as const), t = choose(a + b, k) - choose(b, k); return b < k + 1 || t > 700 ? null : { q: `There are ${a} ${one} and ${b} ${two}. A group of ${k} is chosen, with at least one of the ${one}. Order doesn’t matter. How many different groups are possible?`, v: with_({ a, b, k }, { one, two }), num: t } }),
      steps: (v) => [`Any group at all: ${chooseLine(v.a + v.b, v.k)}.`, `Groups with none of the ${text(v, 'one')} are all ${text(v, 'two')}: ${chooseLine(v.b, v.k)}.`, `Every other group has at least one: ${choose(v.a + v.b, v.k)} − ${choose(v.b, v.k)} = ${choose(v.a + v.b, v.k) - choose(v.b, v.k)}`],
      slips: (v): Wrong[] => [[choose(v.a + v.b, v.k), 'That includes the groups with none of them.'], [choose(v.b, v.k), 'That’s the groups with none of them. Take it from all the groups.'], [v.a * choose(v.a + v.b - 1, v.k - 1), 'Choosing one first and then the rest counts some groups more than once.'], [v.a * choose(v.b, v.k - 1), 'That’s for exactly one of them. More than one is fine too.']],
    },
  ])

// ---------- 23.16 Pascal's triangle ----------

const row = (n: number): number[] => range(n + 1).map((k) => choose(n, k))
const said = (n: number): string => row(n).join(', ')
const TOP = 'The 1 at the top is row 0.'
const S2316 = skill('ma.s23.16',
  'Getting a whole row of combinations at once.',
  'Each row starts and ends with 1, and every other number is the sum of the two right above it. The 1 at the top is row 0, and each row counts its places from 0 as well. The number in row 5, place 2 is C(5, 2): how many ways 2 can be chosen from 5.',
  [
    {
      kind: 'missing number', at: [5, 0, 0],
      make(r) { const n = r.int(3, 8), k = r.int(1, n - 1), from = n < 6 ? 0 : n - 2, rows = range(n - from + 1, from).map((i) => row(i).map((x, j) => (i === n && j === k ? '?' : String(x)))); return { q: 'What number is missing from Pascal’s triangle?', v: { n, k }, fig: { kind: 'pascal', from, rows }, num: choose(n, k) } },
      steps: (v) => ['Each number is the sum of the two right above it.', `Those are ${choose(v.n - 1, v.k - 1)} and ${choose(v.n - 1, v.k)}: ${choose(v.n - 1, v.k - 1)} + ${choose(v.n - 1, v.k)} = ${choose(v.n, v.k)}`],
      slips: (v): Wrong[] => [[choose(v.n - 1, v.k - 1) * choose(v.n - 1, v.k), 'Add the two above it. Don’t multiply them.'], [choose(v.n - 1, v.k), 'That’s one of the two above it. Add the other one.'], [choose(v.n - 1, v.k - 1), 'That’s one of the two above it. Add the other one.'], ...(v.k > 1 ? [[choose(v.n - 1, v.k - 2) + choose(v.n - 1, v.k - 1), 'Those are the two above the place to its left.'] as Wrong] : [])],
    },
    {
      kind: 'next row', at: [4, 0, 0], told: true,
      make(r) { const n = r.int(4, 9), k = r.int(1, n >> 1); return { q: `Row ${n} of Pascal’s triangle is ${said(n)}. In the next row, what is the ${['second', 'third', 'fourth', 'fifth'][k - 1]} number?`, v: { n, k }, num: choose(n + 1, k) } },
      steps: (v) => [`The next row starts with 1. After that, each number adds two neighbors from row ${v.n}.`, `The ${['second', 'third', 'fourth', 'fifth'][v.k - 1]} number adds ${choose(v.n, v.k - 1)} and ${choose(v.n, v.k)}: ${choose(v.n, v.k - 1)} + ${choose(v.n, v.k)} = ${choose(v.n + 1, v.k)}`],
      slips: (v): Wrong[] => [[choose(v.n, v.k) + choose(v.n, v.k + 1), 'That’s one place too far along. The row starts with a 1 of its own.'], [choose(v.n, v.k), `That’s from row ${v.n} itself.`], [v.k > 1 ? choose(v.n, v.k - 2) + choose(v.n, v.k - 1) : v.n, 'That’s one place too early.']],
    },
    {
      kind: 'as combinations', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const n = r.int(5, 11), k = r.int(2, n - 2), plus = r.bool(0.6), a = choose(n, k - 1), b = choose(n, k); return a === b ? null : { q: plus ? `C(${n}, ${k - 1}) is ${a}, and C(${n}, ${k}) is ${b}. Using Pascal’s triangle, what is C(${n + 1}, ${k})?` : `C(${n}, ${k - 1}) is ${a}, and C(${n + 1}, ${k}) is ${a + b}. Using Pascal’s triangle, what is C(${n}, ${k})?`, v: { n, k, plus: Number(plus) }, num: plus ? a + b : b } }),
      steps: (v) => { const a = choose(v.n, v.k - 1), b = choose(v.n, v.k); return [`C(${v.n}, ${v.k - 1}) and C(${v.n}, ${v.k}) are neighbors in row ${v.n}, and C(${v.n + 1}, ${v.k}) is right below them.`, v.plus ? `A number is the sum of the two above it: ${a} + ${b} = ${a + b}` : `The two above add up to the one below, so take one away: ${a + b} − ${a} = ${b}`] },
      slips: (v): Wrong[] => { const a = choose(v.n, v.k - 1), b = choose(v.n, v.k); return v.plus ? [[a * b, 'Add the two. Don’t multiply them.'], [Math.abs(a - b), 'The one below is the sum of the two above it.'], [b + 1, 'Going down a row adds the neighbor, not 1.']] : [[2 * a + b, 'The bigger one is already the sum. Take the one you know away from it.'], [a, 'That’s the one you’re given.']] },
    },
    {
      kind: 'a whole row', at: [0, 5, 0], told: true,
      make(r) { const n = r.int(5, 14), i = r.int(0, 1); return { q: i ? `${TOP} What do all the numbers in row ${n} of Pascal’s triangle add up to?` : `${TOP} Row ${n} counts the ways to choose 0, 1, 2 and so on from ${n} things. How many ways is that in all?`, v: { n }, num: 2 ** n } },
      steps: (v) => ['The rows add up to 1, 2, 4, 8 and so on. Each one is double the row before it, since every number is used twice in the next row.', `Row 0 adds up to 1, so row ${v.n} is 1 doubled ${v.n} times: ${again('2', v.n)} = ${S(2 ** v.n)}`],
      slips: (v): Wrong[] => [[2 ** (v.n - 1), 'That’s one row too early. The top is row 0.'], [2 ** (v.n + 1), 'That’s one row too late. The top is row 0.'], [2 * v.n, 'The rows double each time. They don’t go up by 2.'], [v.n * v.n, `It’s ${v.n} twos multiplied.`]],
    },
    {
      kind: 'expand a power', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const n = r.int(4, 9), k = r.int(2, n - 1), pow = n - k; return { q: `${m(`(x + 1)^${n}`)} is multiplied out. What number goes in front of ${m(pow === 1 ? 'x' : `x^${pow}`)}?`, v: { n, k, pow }, num: choose(n, k) } }),
      steps: (v) => [`The numbers in front are row ${v.n} of Pascal’s triangle: ${said(v.n)}.`, `They go with the powers of x from ${v.n} down to 0. The power ${v.pow} is number ${v.k + 1} in the row.`, `So the number is ${choose(v.n, v.k)}`],
      slips: (v): Wrong[] => [[choose(v.n, v.k - 1), 'That’s one place too early in the row. The first number goes with the highest power.'], [choose(v.n, v.k + 1), 'That’s one place too far along the row.'], [v.n * v.pow, 'Use the row of Pascal’s triangle.'], [choose(v.n - 1, v.k), 'That’s from the row before. The top is row 0.'], [1, 'Only the first and last ones are 1.']],
    },
    {
      kind: 'coins from a row', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const n = r.int(4, 8), k = r.int(1, n - 1), side = r.bool() ? 'heads' : 'tails'; return { q: `Row ${n} of Pascal’s triangle is ${said(n)}. A fair coin is flipped ${wd(n)} times. What is the probability of exactly ${faces(k, side)}${LOWEST}`, v: with_({ n, k }, { side }), frac: frac(choose(n, k), 2 ** n) } }),
      steps: (v) => [`The row counts the orders with no ${text(v, 'side')}, then with one, two and so on. For ${wd(v.k)}, it’s ${choose(v.n, v.k)}.`, `The whole row adds up to ${again('2', v.n)} = ${2 ** v.n}, which is every order.`, `${choose(v.n, v.k)} out of ${2 ** v.n}: ${cut(choose(v.n, v.k), 2 ** v.n)}`],
      slips: (v): Wrong[] => [[frac(choose(v.n, v.k - 1), 2 ** v.n), `The first number in the row is for no ${text(v, 'side')}, so count from 0.`], [frac(choose(v.n, v.k), 2 ** (v.n - 1)), 'That’s the sum of the row before.'], [frac(v.k, v.n), 'That’s the share of the flips, not a probability.'], [frac(1, 2 ** v.n), 'That’s one order. Others fit too.']],
    },
    {
      kind: 'paths on a grid', at: [0, 0, 4],
      make: (r) => until(() => { const x = r.int(2, 6), y = r.int(2, 4), t = choose(x + y, y); return { q: 'Going only right or up along the lines, how many paths go from A to B?', v: { x, y }, fig: { kind: 'grid', frame: true, x: [0, 7], y: [0, 5], points: [{ x: 1, y: 1, name: 'A' }, { x: x + 1, y: y + 1, name: 'B' }] }, num: t } }),
      steps: (v) => { const j = Math.min(v.x, v.y); return [`Every path has ${v.x} steps right and ${v.y} up: ${v.x} + ${v.y} = ${v.x + v.y} steps.`, `A path is fixed by which of the steps go ${v.y <= v.x ? 'up' : 'right'}, so choose ${j} of ${v.x + v.y}.`, `That’s in row ${v.x + v.y} of Pascal’s triangle: ${chooseLine(v.x + v.y, j)}`] },
      slips: (v): Wrong[] => [[v.x * v.y, 'That counts the squares, not the paths.'], [v.x + v.y, 'That’s how many steps each path has.'], [2 ** (v.x + v.y), 'Not every mix of right and up ends at B.'], [choose(v.x + v.y + 1, Math.min(v.x, v.y)), `Count the steps, not the corners: there are ${v.x + v.y}.`]],
    },
  ])

export const COUNTING_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s23.04': S2304, 'ma.s23.05': S2305, 'ma.s23.06': S2306, 'ma.s23.13': S2313, 'ma.s23.15': S2315, 'ma.s23.16': S2316 }

