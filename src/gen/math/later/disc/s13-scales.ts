// 13.12, log scales: earthquakes, acids, sounds and axes where equal steps
// multiply. The pages behind the figures are in data/math/sources.json.

import { again, Cap, choice, four, JUDGED, judged, mixOf, S, skill, until, wd, type Claim, type FullMaker, type R } from './kit.ts'
import type { NumberLine } from '../../../../diagram/types.ts'

const ten = (k: number): number => 10 ** k
/** A number with one decimal place, from tenths. */
const dot = (t: number): string => (t % 10 ? `${Math.floor(t / 10)}.${t % 10}` : `${t / 10}`)
/** How loud a few things usually are, in decibels. */
const LOUD: readonly (readonly [string, number])[] = [['a soft whisper', 40], ['people talking', 60], ['a chatty classroom', 70], ['a boiler room', 90], ['a construction site', 100]]
const RULE = ['On the magnitude scale, one step more is 10 times the shaking on a recorder.', 'On the pH scale, one step less is 10 times as acidic.', 'On the decibel scale, 10 more is 10 times the intensity.'] as const

/** Two readings some whole steps apart: which scale, the higher and the lower one in tenths, and how many steps. */
function readings(r: R, most: number): { i: number; hi: number; lo: number; k: number; a: string; b: string } {
  const i = r.int(0, 2), k = r.int(2, most)
  if (i === 0) { const lo = r.int(20, 90 - 10 * k); return { i, k, lo, hi: lo + 10 * k, a: '', b: '' } }
  if (i === 1) { const lo = r.int(15, 125 - 10 * k); return { i, k, lo, hi: lo + 10 * k, a: '', b: '' } }
  const [[a, x], [b, y]] = until(() => { const p = r.shuffle(LOUD).slice(0, 2).sort((c, d) => d[1] - c[1]); return p[0][1] - p[1][1] >= 20 && p[0][1] - p[1][1] <= 10 * most ? p : null })
  return { i, k: (x - y) / 10, hi: x * 10, lo: y * 10, a, b }
}
/** A line whose equal spaces multiply: `each` for a tick, a number on every second one. */
const axis = (from: number, each: number, at: number): NumberLine => ({ kind: 'line', from: 0, to: 6, tick: [1, 1], show: [0, 2, 4, 6], names: [0, 2, 4, 6].map((t) => S(from * each ** t)), points: [{ at }] })

const CLAIMS: readonly Claim[] = [
  ['A magnitude 6 quake shakes a recorder twice as much as a magnitude 3.', false, 'Three steps is 10 × 10 × 10, so it’s 1,000 times as much.'],
  ['A magnitude 6 quake shakes a recorder 1,000 times as much as a magnitude 3.', true, 'It’s 10 times for each of the three steps.'],
  ['Water at pH 4 is ten times as acidic as water at pH 5.', true, 'One step down is 10 times as acidic.'],
  ['Water at pH 2 is twice as acidic as water at pH 4.', false, 'Two steps down is 10 × 10, so it’s 100 times as acidic.'],
  ['Something 100 times less acidic than pH 3 has pH 5.', true, 'A hundred is two steps of ten, and less acidic goes up.'],
  ['A sound of 80 decibels is twice as intense as one of 40.', false, 'That’s four steps of 10, so it’s 10,000 times as intense.'],
  ['Going from 60 to 70 decibels multiplies the intensity by as much as going from 90 to 100.', true, 'Both are one step, and every step is 10 times.'],
  ['At 0 decibels there’s no sound at all.', false, 'Zero is one certain faint level, about the least that people can hear. Fainter sounds are below 0.'],
  ['Two motors of 70 decibels make 140 together.', false, 'The intensity doubles, and that adds only about 3 decibels.'],
  ['Ten motors of 70 decibels make 80 together.', true, 'Ten times the intensity is 10 decibels more.'],
  ['A magnitude 5 quake gives off about 32 times the energy of a magnitude 4.', true, 'Energy grows by about 32 times a step, and shaking by 10.'],
  ['A magnitude 7 quake gives off about 64 times the energy of a magnitude 5.', false, 'Two steps multiply: 32 × 32 is about 1,000.'],
  ['A magnitude can’t be below 0.', false, 'A tenth of the shaking of magnitude 0 is one step lower, and that’s −1.'],
  ['On a log axis, from 1 to 10 is as far as from 10 to 100.', true, 'Both multiply by 10.'],
  ['On a log axis, from 10 to 20 is as far as from 20 to 30.', false, 'The first multiplies by 2 and the second by only 1.5.'],
  ['On a log axis, from 10 to 20 is as far as from 300 to 600.', true, 'Both multiply by 2.'],
  ['A log axis can start at 0.', false, 'Dividing by 10 again and again gets closer to 0, but never there.'],
  ['On a log axis, the middle between 1 and 100 is 50.', false, 'It’s 10: ten times 1, and a tenth of 100.'],
  ['Something that doubles every year climbs by the same distance each year on a log axis.', true, 'Every year multiplies by 2, and equal multiplications are equal distances.'],
  ['On a log axis, something that grows by 50 every year makes a straight line.', false, 'Adding 50 is a smaller and smaller multiplication, so the line bends and flattens.'],
]
const S1312 = skill('ma.s13.12',
  'Reading scales where each step multiplies: earthquakes, acids, loudness.',
  'Some things range from tiny to enormous. A log scale turns each multiplication by 10 into one equal step. So two steps apart isn’t twice as much, it’s 10 × 10. To compare two readings, subtract to get the steps. Then multiply by 10 that many times.',
  [
    {
      kind: 'how many times as strong', at: [7, 0, 0], told: true, same: (v) => ['times', v.i, v.hi, v.lo],
      make: (r) => { const { i, hi, lo, k, a, b } = readings(r, 5); return { q: `${RULE[i]} ${[`One quake is a magnitude ${dot(hi)} and another a ${dot(lo)}, recorded from equally far away. How many times as much does the first one shake the recorder?`, `One liquid has a pH of ${dot(lo)} and another a pH of ${dot(hi)}. How many times as acidic is the first one?`, `Take ${a} at ${dot(hi)} decibels, and ${b} at ${dot(lo)}. How many times as intense is the first one?`][i]}`, v: { i, hi, lo, k }, num: ten(k) } },
      steps: ({ i, hi, lo, k }) => [`Find how far apart they are: ${dot(hi)} − ${dot(lo)} = ${dot(hi - lo)}.${i === 2 ? ` That’s ${wd(k)} steps of 10.` : ''}`, `Each step is 10 times: ${again('10', k)} = ${S(ten(k))}`],
      slips: ({ i, hi, lo, k }) => [[10 * k, 'Steps multiply. Two of them are 10 × 10, not 10 + 10.'], [k, 'That’s how many steps apart they are. Each one is 10 times.'], ...(i === 2 ? [[(hi - lo) / 10, 'That’s the gap in decibels. Every 10 of them is 10 times the intensity.'] as [number, string]] : []), [ten(k - 1), 'That’s one step too few.']],
    },
    {
      kind: 'read the axis', at: [6, 0, 0], same: (v) => ['axis', v.a, v.e, v.t],
      make: (r) => { const e = r.pick([10, 10, 10, 2, 3, 5]), a = r.pick(e === 10 ? [1, 2, 3, 5, 10] : [1, 2, 3, 5, 10, 4]), t = r.pick([1, 3, 5]); return a * e ** 6 > 9e6 && t === 5 && a > 5 ? { q: 'Every equal space on this axis multiplies by the same number. What number is at the point?', v: { a: 1, e, t }, num: e ** t, fig: axis(1, e, t) } : { q: 'Every equal space on this axis multiplies by the same number. What number is at the point?', v: { a, e, t }, num: a * e ** t, fig: axis(a, e, t) } },
      steps: ({ a, e, t }) => { const lo = a * e ** (t - 1), hi = a * e ** (t + 1); return [`From ${S(lo)} to ${S(hi)} is 2 spaces, and that multiplies by ${S(hi)} ÷ ${S(lo)} = ${e * e}.`, `So one space multiplies by ${e}, since ${e} × ${e} = ${e * e}.`, `${S(lo)} × ${e} = ${S(lo * e)}`] },
      slips: ({ a, e, t }) => { const lo = a * e ** (t - 1), hi = a * e ** (t + 1); return [...((lo + hi) % 2 ? [] : [[(lo + hi) / 2, 'That’s the middle by adding. Here equal spaces multiply.'] as [number, string]]), [hi - lo, 'That’s the gap between the two numbers. Look for what each space multiplies by.']] },
    },
    {
      kind: 'from times to steps', at: [0, 6, 0], told: true, same: (v) => ['back', v.i, v.lo, v.k],
      make: (r) => { const i = r.int(0, 2), k = r.int(2, 6), lo = i === 0 ? r.int(1, 8 - k > 1 ? 8 - k : 1) : i === 1 ? r.int(k, 12) : r.int(1, 12 - k) * 10; return { q: `${RULE[i]} ${[`A quake is a magnitude ${lo}. Another one shakes the same recorder ${S(ten(k))} times as much. What’s its magnitude?`, `One liquid has a pH of ${lo + 1}. Another is ${S(ten(k))} times as acidic. What’s its pH?`, `One sound is ${lo} decibels. Another is ${S(ten(k))} times as intense. How many decibels is it?`][i]}`, v: { i, lo: i === 1 ? lo + 1 : lo, k }, num: i === 0 ? lo + k : i === 1 ? lo + 1 - k : lo + 10 * k } },
      steps: ({ i, lo, k }) => [`How many tens multiply to ${S(ten(k))}? ${Cap(wd(k))} of them: ${again('10', k)} = ${S(ten(k))}.`, `So it’s ${wd(k)} steps ${i === 1 ? 'down, since more acidic is lower' : i === 2 ? 'up, of 10 decibels each' : 'up'}.`, i === 1 ? `${lo} − ${k} = ${lo - k}` : `${lo} + ${i === 2 ? 10 * k : k} = ${lo + (i === 2 ? 10 * k : k)}`],
      slips: ({ i, lo, k }) => [i === 1 ? [lo + k, 'More acidic means a lower pH.'] : [lo * k, 'Steps are added to the reading, not multiplied.'], ...(i === 2 ? [[lo + k, 'Each step of 10 times is 10 decibels, not 1.'] as [number, string]] : []), [i === 1 ? lo - k + 1 : lo + (k - 1) * (i === 2 ? 10 : 1), 'That’s one step too few. Count the zeros.']],
    },
    {
      kind: 'halfway on the axis', at: [0, 5, 0], same: (v) => ['half', v.a, v.b],
      make: (r) => { const a = r.pick([1, 2, 3, 4, 5, 7, 10, 20, 30]), e = r.pick([2, 3, 4, 5, 6, 10, 10, 10, 20, 100]), i = r.int(0, 1), b = a * e * e; return { q: i ? `On a log axis, what number is exactly halfway between ${a} and ${S(b)}?` : `On an axis where equal steps multiply, what number is in the middle between ${a} and ${S(b)}?`, v: { a, e, b }, num: a * e } },
      steps: ({ a, e, b }) => [`From ${a} to ${S(b)} multiplies by ${S(b)} ÷ ${a} = ${S(e * e)}.`, `Two equal steps do that together, so each multiplies by ${e}: ${e} × ${e} = ${S(e * e)}.`, `${a} × ${e} = ${S(a * e)}`],
      slips: ({ a, b, e }) => [...((a + b) % 2 ? [] : [[(a + b) / 2, 'That’s the middle by adding. On a log axis it’s the middle by multiplying.'] as [number, string]]), [e, 'That’s what one step multiplies by. Start from the smaller number.']],
    },
    {
      kind: 'the energy in it', at: [0, 4, 0], told: true, same: (v) => ['energy', v.a, v.k, v.i],
      make: (r) => { const k = r.int(1, 3), a = r.int(2, 9 - k), i = r.int(0, 1); return { q: `Energy grows faster than shaking. One step of magnitude is about 32 times the energy. ${i ? `Using 32 for each step, how many quakes of magnitude ${a} give off as much energy as one of magnitude ${a + k}?` : `Using 32 for each step, how many times the energy of a magnitude ${a} does a magnitude ${a + k} give off?`}`, v: { a, k, i }, num: 32 ** k } },
      steps: ({ a, k }) => [`From ${a} to ${a + k} is ${k === 1 ? 'one step' : `${wd(k)} steps`}.`, k === 1 ? 'One step is 32 times the energy: 32' : `Each one multiplies by 32: ${again('32', k)} = ${S(32 ** k)}`],
      slips: ({ k }) => [[32 * k, 'Steps multiply. Two of them are 32 × 32.'], [ten(k), 'That’s how much more it shakes the recorder. Energy grows by 32 for each step.']],
    },
    {
      kind: 'many at once', at: [0, 0, 5], told: true, same: (v) => ['many', v.a, v.n],
      make: (r) => { const two = r.bool(0.55), k = two ? r.int(1, 5) : r.int(1, 3), n = two ? 2 ** k : ten(k), a = r.int(31, 78), [one, many] = r.pick([['fan', 'fans'], ['pump', 'pumps'], ['printer', 'printers'], ['violin', 'violins'], ['beehive', 'beehives']]); return { q: two ? `Doubling a sound’s intensity adds 3 decibels, near enough. One ${one} makes ${a} decibels on its own. How many decibels do ${n} of the same ${many} make together?` : `One ${one} makes ${a} decibels on its own. Ten times the intensity adds 10 decibels. How many decibels do ${S(n)} of the same ${many} make together?`, v: { a, n, k, two: Number(two) }, num: a + k * (two ? 3 : 10) } },
      steps: ({ a, n, k, two }) => [two ? `Going from 1 to ${n} is doubling ${k === 1 ? 'once' : k === 2 ? 'twice' : `${wd(k)} times`}: ${again('2', k)}${k > 1 ? ` = ${n}` : ''}.` : `${S(n)} is ${k === 1 ? 'one step of ten times' : `${wd(k)} steps of ten times: ${again('10', k)} = ${S(n)}`}.`, `Each one adds ${two ? 3 : 10} decibels, so that’s ${k} × ${two ? 3 : 10} = ${k * (two ? 3 : 10)}.`, `${a} + ${k * (two ? 3 : 10)} = ${a + k * (two ? 3 : 10)}`],
      slips: ({ a, n, k, two }) => [[a * n, 'Intensities add up, not decibels.'], ...(two ? [[a + 3 * (n - 1), 'Each doubling adds 3, not each new one.'] as [number, string]] : [[a + n, 'It isn’t 1 decibel for each. Count the steps of ten times.'] as [number, string]]), [a + k, `Each step adds ${two ? 3 : 10} decibels, not 1.`]],
    },
    {
      kind: 'twice the number', at: [0, 0, 5], told: true, same: (v) => ['twice', v.i, v.a],
      make: (r) => {
        const i = r.int(0, 2), a = i === 2 ? r.int(2, 5) * 10 : r.int(2, 4), k = i === 2 ? a / 10 : a, z = S(ten(k)), say = ['shakes a recorder', 'is', 'is'][i], what = ['as much', 'as acidic', 'as intense'][i]
        return { q: [`Someone reads that one quake was a magnitude ${2 * a} and another a ${a}. “So the first one ${say} twice ${what},” they say. How does it really compare?`, `Someone reads that one liquid has a pH of ${2 * a} and another a ${a}. “So the first one ${say} twice ${what},” they say. How does it really compare?`, `Someone reads that one sound is ${2 * a} decibels and another ${a}. “So the first one ${say} twice ${what},” they say. How does it really compare?`][i], v: { i, a, k }, ...four(
          i === 1 ? [`It’s less acidic: the other one is ${z} times as acidic`, 'Higher pH is less acid, and each step is 10 times.'] : [`It’s ${z} times ${what}`, `They’re ${k} steps apart, and each one is 10 times.`],
          [i === 1 ? 'It’s twice as acidic, as they said' : `It’s twice ${what}, as they said`, `The number is doubled, but it’s a log scale. Count the steps between them.`],
          [`It’s ${10 * k} times ${what}`, i === 1 ? 'A higher pH is less acidic, and steps multiply.' : 'That adds 10 for each step. Steps multiply.'],
          i === 1 ? [`It’s ${z} times as acidic`, 'The size is right, but a higher pH is less acidic, not more.'] : [`It’s ${S(ten(k + 1))} times ${what}`, 'That’s one step too many. Take one reading from the other.']) }
      },
      steps: ({ i, a, k }, p) => [`The readings are ${2 * a} − ${a} = ${a} apart${i === 2 ? `, and that’s ${k} steps of 10` : ''}.`, `Each step is 10 times: ${again('10', k)} = ${S(ten(k))}.`, ...(i === 1 ? ['On the pH scale, higher is less acidic.'] : []), `So the right one is: ${choice(p)}`],
    },
    { kind: 'true of log scales', at: [0, 0, 5], ...JUDGED, same: (_, p) => ['so', p.prompt], make: (r) => judged('Think of steps that multiply.', mixOf(r, CLAIMS, 3), 'Which of these are true?') },
  ])

export const SCALE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s13.12': S1312 }
