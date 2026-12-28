// Notes put to a goal: a small table about two things that are plainly made up,
// and four sentences that are all true to it. Only one does what the goal asks.

import { rng, type Rng } from '../../../engine/rng.ts'
import { good, opt } from '../../plain/kit.ts'
import type { Body, Item } from './kit.ts'

/** The two, what they share, how they differ, and a count of something each has. */
export interface Pair {
  a: string; b: string; heads: readonly [string, string]; both: string
  /** The row's name, what's in it, and the same as a verb with one of them, and with both. */
  shared: { row: string; cells: readonly [string, string]; one: readonly [string, string]; both: string }
  /** `of`: what the goal calls it, after “a difference in”. */
  differ: { of: string; row: string; cells: readonly [string, string]; one: readonly [string, string] }
  /** `of` goes after “a difference, but in”, and `goal` after “use numbers to show”. The bigger one is said to be “more” than the other. `mixed` has both numbers, and never says how they compare. */
  count: { of: string; row: string; n: readonly [number, number]; has: string; what: string; times: string; goal: string; more: string; mixed: string }
}
export const PAIRS: readonly Pair[] = [
  { a: 'the north garden', b: 'the south garden', heads: ['North garden', 'South garden'], both: 'both gardens',
    shared: { row: 'Started by', cells: ['students, in 2019', 'students, in 2021'], one: ['was started by students in 2019', 'was started by students in 2021'], both: 'were started by students' },
    differ: { of: 'how they’re watered', row: 'Watered', cells: ['by hand', 'by a timer'], one: ['is watered by hand', 'is watered by a timer'] },
    count: { of: 'how many beds they have', row: 'Beds', n: [8, 24], has: 'has', what: 'beds', times: 'three times', goal: 'how many more beds the south garden has', more: 'has more beds than', mixed: 'The north garden has 8 beds watered by hand, and the south garden has 24 watered by a timer.' } },
  { a: 'the lake film', b: 'the bridge film', heads: ['Lake film', 'Bridge film'], both: 'both films',
    shared: { row: 'Shot in', cells: ['one weekend, in May', 'one weekend, in July'], one: ['was shot in one weekend in May', 'was shot in one weekend in July'], both: 'were shot in one weekend' },
    differ: { of: 'their sound', row: 'Sound', cells: ['no talking', 'talking from start to end'], one: ['has no talking', 'has talking from start to end'] },
    count: { of: 'their length', row: 'Minutes', n: [18, 9], has: 'runs for', what: 'minutes', times: 'twice', goal: 'how much longer the lake film is', more: 'runs longer than', mixed: 'The lake film is 18 minutes with no talking, and the bridge film is 9 with talking from start to end.' } },
  { a: 'the red robot', b: 'the blue robot', heads: ['Red robot', 'Blue robot'], both: 'both robots',
    shared: { row: 'Built from', cells: ['an old printer', 'an old printer and a fan'], one: ['was built from an old printer', 'was built from an old printer and a fan'], both: 'were built from old printers' },
    differ: { of: 'how they get around', row: 'Moves on', cells: ['four wheels', 'two legs'], one: ['moves on four wheels', 'moves on two legs'] },
    count: { of: 'how heavy they are', row: 'Pounds', n: [12, 6], has: 'weighs', what: 'pounds', times: 'twice', goal: 'how much heavier the red robot is', more: 'is heavier than', mixed: 'The red robot moves its 12 pounds on four wheels, and the blue robot moves its 6 on two legs.' } },
  { a: 'the morning choir', b: 'the evening choir', heads: ['Morning choir', 'Evening choir'], both: 'both choirs',
    shared: { row: 'Meets in', cells: ['the library, on Mondays', 'the library, on Fridays'], one: ['meets in the library on Mondays', 'meets in the library on Fridays'], both: 'meet in the library' },
    differ: { of: 'how they learn a song', row: 'Learns songs', cells: ['by ear', 'from sheet music'], one: ['learns songs by ear', 'learns songs from sheet music'] },
    count: { of: 'their size', row: 'Singers', n: [20, 60], has: 'has', what: 'singers', times: 'three times', goal: 'how much bigger the evening choir is', more: 'has more singers than', mixed: 'The morning choir has 20 singers who learn by ear, and the evening choir has 60 who learn from sheet music.' } },
  { a: 'the hill trail', b: 'the shore trail', heads: ['Hill trail', 'Shore trail'], both: 'both trails',
    shared: { row: 'Opens', cells: ['at sunrise, all year', 'at sunrise, in summer'], one: ['opens at sunrise all year', 'opens at sunrise in summer'], both: 'open at sunrise' },
    differ: { of: 'their surface', row: 'Surface', cells: ['loose stones', 'wooden planks'], one: ['runs over loose stones', 'runs over wooden planks'] },
    count: { of: 'their length', row: 'Miles', n: [2, 8], has: 'is', what: 'miles long', times: 'four times', goal: 'how much longer the shore trail is', more: 'is longer than', mixed: 'The hill trail is 2 miles of loose stones, and the shore trail is 8 miles of wooden planks.' } },
  { a: 'the corner bakery', b: 'the station bakery', heads: ['Corner bakery', 'Station bakery'], both: 'both bakeries',
    shared: { row: 'Bakes at', cells: ['4 a.m., in a brick oven', '5 a.m., in a brick oven'], one: ['bakes in a brick oven at 4 a.m.', 'bakes in a brick oven at 5 a.m.'], both: 'bake in brick ovens' },
    differ: { of: 'what they’re known for', row: 'Known for', cells: ['dark bread', 'lemon buns'], one: ['is known for dark bread', 'is known for lemon buns'] },
    count: { of: 'how many people they serve', row: 'Buyers a day', n: [300, 150], has: 'serves', what: 'people a day', times: 'twice', goal: 'how many more people the corner bakery serves', more: 'serves more people than', mixed: 'The corner bakery serves dark bread to 300 people a day, and the station bakery serves lemon buns to 150.' } },
] as const
/** The period of “4 a.m.” ends the sentence too. */
const stop = (s: string): string => (s.endsWith('.') ? s : `${s}.`)
const up = (s: string): string => s[0].toUpperCase() + s.slice(1)

export const rowsOf = (p: Pair): string[][] => [['', ...p.heads], [p.shared.row, ...p.shared.cells], [p.differ.row, ...p.differ.cells], [p.count.row, ...p.count.n.map(String)]]
const says = (p: Pair) => {
  const [x, y] = p.count.n, big = x > y, [more, less, m, l] = big ? [p.a, p.b, x, y] : [p.b, p.a, y, x]
  return {
    differ: `${up(p.a)} ${p.differ.one[0]}, while ${p.b} ${p.differ.one[1]}.`,
    count: `${up(p.a)} ${p.count.has} ${x} ${p.count.what}, while ${p.b} ${p.count.has} ${y}.`,
    shared: `${up(p.both)} ${p.shared.both}.`,
    vague: `${up(more)} ${p.count.more} ${less}.`,
    times: `${up(more)} ${p.count.has} ${m} ${p.count.what}, ${p.count.times} ${less}’s ${l}.`,
  }
}
const one = (p: Pair, i: 0 | 1, of: 'shared' | 'differ'): string => `${up(i ? p.b : p.a)} ${p[of].one[i]}`
/** All there is to say of one of them. */
const alone = (p: Pair, i: 0 | 1): string => `${one(p, i, 'shared')}, ${p.differ.one[i]}, and ${p.count.has} ${p.count.n[i]} ${p.count.what}.`

type Goal = (p: Pair, r: Rng) => Body
const body = (p: Pair, goal: string, options: Body['options'], why: string): Body => ({ text: ['Someone has these notes.'], rows: rowsOf(p), ask: `The goal: ${goal}. Which sentence does that?`, options, why: [why] })
const difference: Goal = (p, r) => {
  const s = says(p), i = r.int(0, 1) as 0 | 1
  return body(p, `show a difference in ${p.differ.of}`, [good(s.differ), opt(s.count, `That’s a difference, but in ${p.count.of}.`), opt(s.shared, 'That’s something they share.'), opt(alone(p, i), 'It’s only about one of the two. A difference needs both.')], `The goal names the kind of difference: ${p.differ.of}. The sentence has to tell you that about each one.`)
}
const likeness: Goal = (p, r) => {
  const s = says(p), i = r.int(0, 1) as 0 | 1, k = r.int(0, 1) as 0 | 1
  return body(p, 'show something the two have in common', [good(s.shared), r.bool() ? opt(s.differ, `That’s a difference in ${p.differ.of}.`) : opt(s.count, `That’s a difference in ${p.count.of}.`), opt(`${one(p, k, 'differ')}.`, 'That’s about one of them. Something in common needs both.'), opt(stop(one(p, i, 'shared')), 'What they share is in there, but the sentence never says that they share it.')], 'Look for the row where the two cells nearly agree. The sentence has to say it about both.')
}
const howMuch: Goal = (p, r) => {
  const s = says(p), i = r.int(0, 1) as 0 | 1
  return body(p, `use numbers to show ${p.count.goal}`, [good(s.times), opt(p.count.mixed, 'Both numbers are there, but it never sets one against the other.'), opt(s.vague, 'That says which has more. It gives no numbers.'), opt(alone(p, i), 'That has one of the numbers. To compare, it takes two.')], '“How much more” sets one number against the other. The sentence has to have both, and say how they compare.')
}
const bothHalves: Goal = (p) => {
  const both = up(p.both), [x, y] = p.count.n
  return body(p, `say what the two have in common, and then a difference in ${p.differ.of}`, [
    good(`${both} ${p.shared.both}, but ${p.a} ${p.differ.one[0]} and ${p.b} ${p.differ.one[1]}.`),
    opt(`${both} ${p.shared.both}, but ${p.a} ${p.count.has} ${x} ${p.count.what} and ${p.b} ${p.count.has} ${y}.`, `The first half is right. The second is about ${p.count.of}.`),
    opt(`${up(p.a)} ${p.differ.one[0]} and ${p.count.has} ${x} ${p.count.what}, but ${p.b} ${p.differ.one[1]} and ${p.count.has} ${y}.`, 'That’s two differences. Where’s what they share?'),
    opt(`${up(p.a)} ${p.shared.one[0]}, and ${p.b} ${p.shared.one[1]}, so the two have a lot in common.`, 'That stops at what they share.'),
  ], 'A goal with two halves needs a sentence with two halves, in that order.')
}

const item = (name: string, level: 2 | 3, goal: Goal): Item => ({
  from: `new.notes-${name}`, lesson: 'sat.notes', area: 'shape', level, types: false, same: false, v: 1,
  make: (seed) => { const r = rng(`sat.set.notes-${name}:${seed}`), at = r.int(0, PAIRS.length - 1), b = goal(PAIRS[at], r); return { ...b, options: r.shuffle(b.options!), mark: `new.notes-${name}.${at}` } },
})
export const NOTES: readonly Item[] = [item('differ', 2, difference), item('share', 2, likeness), item('how-much', 3, howMuch), item('halves', 3, bothHalves)]
