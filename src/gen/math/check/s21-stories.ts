// The story lines of 21.14, read by check/story.ts: what a printed story says,
// and another way to its answer. A rule is stepped through in small bits of
// time and watched, for its highest, its lowest and when it gets somewhere.
// Test code only.

import { frac, type Frac } from '../../frac.ts'
import type { Truth } from './read.ts'
import { agree } from './value.ts'

type Line = readonly [words: string, solution: string | ((...n: number[]) => number | Frac | Truth)]

type Go = (x: number) => number
const go = (f: 'sin' | 'cos', k: number, a: number, h: number): Go => (x) => k + a * Math[f]((Math.PI * x) / h)
const steps = (h: number) => Array.from({ length: 24 * h + 1 }, (_, i) => i / 12)
const round = (x: number) => { const y = Math.round(x * 1e6) / 1e6; if (!Number.isInteger(y)) throw new Error(`${x} isn't whole`); return y }
const top = (w: Go, h: number) => round(Math.max(...steps(h).map(w))), low = (w: Go, h: number) => round(Math.min(...steps(h).map(w)))
/** How long until it does the same again: the first step after which the next whole turn matches. */
const again = (w: Go, most = 60) => { for (let p = 1; p <= most; p++) if (Array.from({ length: 200 }, (_, i) => i * 0.37).every((x) => Math.abs(w(x) - w(x + p)) < 1e-9)) return p; throw new Error('never') }
/** The first time it's at a height. */
const when = (w: Go, y: number) => { for (let i = 0; i < 5000; i++) if (Math.abs(w(i / 12) - y) < 1e-9) return round(i / 12); throw new Error('never') }
/** How long it's over a height in each turn, by counting very short times. */
const over = (w: Go, p: number, y: number) => { let n = 0; const d = p / 60_000; for (let i = 0; i < 60_000; i++) if (w((i + 0.5) * d) > y) n++; return frac(Math.round(n * d * 1000), 1000) }
/** An equation that goes through the start, half a turn on and a whole one, the way the story says. */
const same = (y: string): Truth => (a) => a.startsWith('y = ') && agree(a.slice(4), y, {}, [0.3, 1.1, 2.7, 4.9, 7.2])
const middle = (lo: number, hi: number, p: number, f: string): Truth => same(`(${lo} + ${hi})/2 ${f.startsWith('-') ? '−' : '+'} (${hi} − ${lo})/2 ${f.replace('-', '')}((2πx)/${p})`)

export const LINES_2114: readonly Line[] = [
  ['A Ferris wheel turns at a steady speed. After x minutes, a seat on it is y = # − # cos((πx)/#) feet', (k, a, h) => top(go('cos', k, -a, h), h)],
  ['A Ferris wheel turns at a steady speed. After x minutes, a seat on it is y = # − # cos(πx) feet', (k, a) => top(go('cos', k, -a, 1), 1)],
  ['The water at a pier rises and falls. Its depth is y = # + # sin((πx)/#) feet', (k, a, h) => low(go('sin', k, a, h), h)],
  ['In one town, week x after the first day of spring has about y = # + # sin((πx)/#) hours', (k, a, h) => top(go('sin', k, a, h), h)],
  ['A toy bird hangs from the ceiling.. it’s y = # + # cos((πx)/#) inches', (k, a, h) => again(go('cos', k, a, h))],
  ['A toy bird hangs from the ceiling.. it’s y = # + # cos(πx) inches', (k, a) => again(go('cos', k, a, 1))],
  ['One blade of a windmill has a red tip. After x seconds, the tip is y = # + # sin((πx)/#) feet', (k, a, h) => low(go('sin', k, a, h), h)],
  ['A buoy rides the waves by a harbor wall. After x seconds, it’s y = # + # sin((πx)/#) feet', (k, a, h) => top(go('sin', k, a, h), h) - low(go('sin', k, a, h), h)],
  ['The end of a long pendulum in a museum swings left and right. After x seconds, it’s y = # cos((πx)/#) inches', (a, h) => top(go('cos', 0, a, h), h) - low(go('cos', 0, a, h), h)],
  ['The end of a long pendulum in a museum swings left and right. After x seconds, it’s y = # cos(πx) inches', (a) => 2 * a],
  ['A machine makes waves in a pool. After x seconds, the water by the ladder is y = # + # sin((πx)/#) feet deep.. in # seconds', (k, a, h, s) => { const p = again(go('sin', k, a, h)); let n = 0; for (let x = p; x <= s; x += p) n++; return n }],
  ['A model bridge in a shop window goes up and down all day. After x seconds, its deck is y = # + # cos((πx)/#) centimeters', (k, a, h) => again(go('cos', k, a, h))],
  ['A long rope swing hangs over a lake. After x seconds, it’s y = # cos((πx)/#) feet.. after # second', (a, h, t) => round(Math.abs(go('cos', 0, a, h)(t)))],
  ['One spring day, the temperature x hours after # in the morning is about y = # − # cos((πx)/#) degrees Fahrenheit. How many degrees is it # hours', (_, k, a, h, t) => round(go('cos', k, -a, h)(t))],
  ['Part of an old pump slides up and down. After x seconds, its top is y = # + # cos((πx)/#) inches.. after # second', (k, a, h, t) => round(go('cos', k, a, h)(t))],
  ['A bucket on a water wheel goes around and around. After x seconds, it’s y = # + # sin((πx)/#) feet.. after # seconds', (k, a, h, t) => round(go('sin', k, a, h)(t))],
  ['A carousel horse goes up and down as the ride turns. Its saddle is y = # − # cos((πx)/#) inches.. after # second', (k, a, h, t) => round(go('cos', k, -a, h)(t))],
  ['An ice rink is busiest in January.. it sells about y = # + # cos((πx)/#) tickets a day. How many tickets a day does it sell # months', (k, a, h, t) => round(go('cos', k, a, h)(t))],
  ['A robot arm waves a flag up and down. After x seconds, the flag is y = # + # sin((πx)/#) centimeters.. after # second', (k, a, h, t) => round(go('sin', k, a, h)(t))],
  ['A sprinkler sweeps from side to side by a fence. After x seconds, its water lands y = # + # cos((πx)/#) feet.. after # seconds', (k, a, h, t) => round(go('cos', k, a, h)(t))],
  ['At a dock, the water is # feet deep at high tide and # feet deep at low tide', '(A + B) ÷ 2'],
  ['On a clear day in the desert, it’s # degrees at the warmest and # at the coldest', '(A − B) ÷ 2'],
  ['Two friends turn a long jump rope. Its middle goes from its highest place to its lowest in # tenths', 'A + A'],
  ['A Ferris wheel is # feet across. Its lowest seat is # feet above the ground', (d, g) => (g + g + d) / 2],
  ['A Ferris wheel seat starts at its lowest, # feet up. At the top it’s # feet up, and a turn takes # minutes', (lo, hi, p) => middle(lo, hi, p, '-cos')],
  ['At midnight it’s high tide at a dock, and the water is # feet deep. It’s # feet deep at low tide, and high tide comes every # hours', (hi, lo, p) => middle(lo, hi, p, 'cos')],
  ['A bell on a spring bobs between # and # inches above a table. It passes the middle on its way up as a timer starts, and a full bounce takes # seconds', (lo, hi, p) => middle(lo, hi, p, 'sin')],
  ['Waves lift a buoy from # to # feet above the sea floor and back every # seconds. It’s at the bottom', (lo, hi, p) => middle(lo, hi, p, '-cos')],
  ['A town has from # to # hours of daylight. In late March it’s halfway between and growing, and the pattern takes # months', (lo, hi, p) => middle(lo, hi, p, 'sin')],
  ['A bucket on a water wheel starts at the top, # feet above the stream. Its lowest place is # .. above it, and the wheel turns once in # seconds', (hi, lo, p) => middle(lo, hi, p, 'cos')],
  ['in the morning it’s at its coldest, # degrees. Twelve hours later it’s at its warmest, # degrees', (lo, hi) => middle(lo, hi, 24, '-cos')],
  ['A dot of paint on a slow fan is at the height of the fan’s center, # inches up, and rising. It gets as high as # inches, and it goes around every # seconds', (k, hi, p) => middle(2 * k - hi, hi, p, 'sin')],
  ['A toy whale on a mobile goes up and down between # and # centimeters above a crib rail, once every # seconds. It starts all the way up', (lo, hi, p) => middle(lo, hi, p, 'cos')],
  ['A Ferris wheel seat is y = # − # cos((πx)/#) feet up.. is it first # feet up', (k, a, h, y) => when(go('cos', k, -a, h), y)],
  ['The water by a boat ramp is y = # + # cos((πx)/#) feet deep.. is the water first down to # feet', (k, a, h, y) => when(go('cos', k, a, h), y)],
  ['A paper lantern floats on a windy lake. It’s y = # + # sin((πx)/#) inches above a rope after x seconds. How many seconds does it take to get to # inches', (k, a, h, y) => when(go('sin', k, a, h), y)],
  ['On a day in May, it’s about y = # + # sin((πx)/#) degrees outside, x hours after # in the morning. .. while it’s warmer than # degrees', (k, a, h, _, y) => over(go('sin', k, a, h), 2 * h, y)],
  ['The tip of a wind turbine’s blade is y = # + # sin((πx)/#) meters up.. only when it’s over # meters up', (k, a, h, y) => over(go('sin', k, a, h), 2 * h, y)],
  ['A stand sells about y = # + # cos((πx)/#) cups of lemonade a day, x months after July. .. once sales are down to # cups a day', (k, a, h, y) => when(go('cos', k, a, h), y)],
  ['At a fair, a toy crane swings its hook in and out. The hook is y = # + # cos((πx)/#) centimeters from a wall after x seconds. How many seconds does it take until the hook is first # centimeters', (k, a, h, y) => when(go('cos', k, a, h), y)],
  ['In a northern town, the days have about y = # + # sin((πx)/#) hours of light, x months after late March. How many months after late March are the days first down to # hours', (k, a, h, y) => when(go('sin', k, a, h), y)],
]
