// Strand 22: reading data and summing it up. Quartiles are the middles of the
// lower and upper halves, leaving out the middle number when the count is odd;
// 22.04 says so. Charts are drawn from the same numbers (src/diagram).

import { TICKS_PER_LABEL } from '../../diagram/say.ts'
import type { Chart } from '../../diagram/types.ts'
import type { Rng } from '../../engine/rng.ts'
import { drawn, end, frac, list, n, num, S, say, scaled, slip, str, until, words } from './build.ts'
import { lateAll } from './late.ts'
import type { MathGenerator, Problem, Slip, Step } from './types.ts'

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
const sorted = (xs: readonly number[]): number[] => [...xs].sort((a, b) => a - b)
/** A sum written out: "4 + 9 + 11 = 24". */
const adding = (xs: readonly number[]): string => `${xs.join(' + ')} = ${S(sum(xs))}`
/** Halves come up in medians; everything is kept as tenths so it stays exact. */
const half = (x: number): string => S(scaled(x * 10, 1))
const middle = (xs: readonly number[]): number => { const s = sorted(xs), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2 }
const quartiles = (xs: readonly number[]): [number, number] => { const s = sorted(xs), k = s.length >> 1; return [middle(s.slice(0, k)), middle(s.slice(-k))] }
/** An answer that may end in .5. */
const mid = (x: number) => scaled(x * 10, 1)
const nums = (p: Problem, k = 'xs'): number[] => list(p, k).map(Number)
const some = (r: Rng, k: number, lo: number, hi: number): number[] => Array.from({ length: k }, () => r.int(lo, hi))
const spreadOut = (r: Rng, k: number, lo: number, hi: number): number[] => until(() => { const xs = some(r, k, lo, hi); return new Set(xs).size === k && sorted(xs).join() !== xs.join() ? xs : null })

// ---------- 22.01 Bar, line and dot plots ----------

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const COUNTED = [['Books borrowed', 'books were borrowed'], ['Cups sold', 'cups were sold'], ['Bikes parked', 'bikes were parked'], ['Miles walked', 'miles were walked'], ['Letters mailed', 'letters were mailed']] as const
const DOTTED = [['Pets each student has', 'students have', 'pets', 'How many pets do they have in all?'], ['Goals scored in each game', 'games had', 'goals', 'How many goals were scored in all?'], ['Eggs in each nest', 'nests have', 'eggs', 'How many eggs are there in all?']] as const

const S2201: MathGenerator = {
  id: 'ma.s22.01', v: 1, softTime: [9, 14, 24],
  when: 'Reading numbers off a chart, and comparing them.',
  idea: 'Check the scale first: how much is one space up the side worth? Then see how high a bar or a point reaches. Halfway between two lines is half a space. On a dot plot each dot is one thing, stacked over its number.',
  gen(r, tier) {
    if (tier > 1 && r.bool(0.45)) {
      const what = r.int(0, DOTTED.length - 1), [title, have, things, all] = DOTTED[what], from = r.int(0, 2), k = r.int(5, 6)
      const xs = until(() => { const xs = some(r, k, 0, 6); return sum(xs) >= 8 && xs.filter(Boolean).length >= 4 ? xs : null }), d: Chart = { kind: 'chart', form: 'dots', title, along: xs.map((_, i) => String(from + i)), values: xs }
      if (tier === 3) return drawn(num(this.id, tier, { ask: 'all', what, from, xs: xs.map(String) }, all, sum(xs.map((x, i) => x * (from + i)))), d)
      const at = r.int(2, k - 2), more = r.bool(), v = sum(more ? xs.slice(at) : xs.slice(0, at))
      return drawn(num(this.id, tier, { ask: more ? 'more' : 'fewer', what, from, at, xs: xs.map(String) }, `How many ${have} ${from + at} or more ${things}?`.replace(/(\d+) or more/, (_, x: string) => (more ? `${x} or more` : `fewer than ${x}`)), v), d)
    }
    const step = r.pick(tier === 1 ? [2, 10, 20] as const : [2, 4, 10, 20] as const), form = r.bool(0.6) ? 'bars' : 'trend', what = r.int(0, COUNTED.length - 1), [title, did] = COUNTED[what]
    const xs = until(() => { const xs = Array.from({ length: 5 }, () => (r.int(1, 12) * step) / 2); return new Set(xs).size >= 4 && xs.some((x) => x % step) && Math.max(...xs) >= 3 * step ? xs : null })
    const d: Chart = { kind: 'chart', form, title, along: DAYS, values: xs, step }, params = { what, step, xs: xs.map(String) }
    if (tier === 1) { const i = r.int(0, 4); return drawn(num(this.id, tier, { ...params, ask: 'one', i }, `How many ${did} on ${DAYS[i]}?`, xs[i]), d) }
    if (tier === 2) { const [i, j] = until(() => { const i = r.int(0, 4), j = r.int(0, 4); return xs[i] > xs[j] ? [i, j] : null }); return drawn(num(this.id, tier, { ...params, ask: 'gap', i, j }, `How many more ${did} on ${DAYS[i]} than on ${DAYS[j]}?`, xs[i] - xs[j]), d) }
    return drawn(num(this.id, tier, { ...params, ask: 'week' }, `How many ${did} in all, over the five days?`, sum(xs)), d)
  },
  steps(p) {
    const ask = str(p, 'ask'), xs = nums(p)
    if (ask === 'all') { const from = n(p, 'from'), at = xs.flatMap((x, i) => (x && from + i ? [[x, from + i]] : [])); return [say('Each dot counts for the number under it, so multiply each stack by its number.'), say(at.map(([x, v]) => `${x} × ${v} = ${x * v}`).join(', ')), end(adding(at.map(([x, v]) => x * v)), p)] }
    if (ask === 'more' || ask === 'fewer') { const at = n(p, 'at'), from = n(p, 'from'), part = ask === 'more' ? xs.slice(at) : xs.slice(0, at); return [say(`Count the dots over ${words(xs.map((_, i) => String(from + i)).filter((_, i) => (ask === 'more' ? i >= at : i < at)))}.`), end(adding(part), p)] }
    const step = n(p, 'step'), scale = say(`Each space up the side is ${step}, so half a space is ${step / 2}.`)
    if (ask === 'one') { const x = xs[n(p, 'i')], k = Math.floor(x / step); return [scale, end(`${DAYS[n(p, 'i')]} reaches ${k} ${k === 1 ? 'space' : 'spaces'}${x % step ? ' and a half' : ''}: ${k} × ${step}${x % step ? ` + ${step / 2}` : ''} = ${x}`, p)] }
    if (ask === 'gap') { const i = n(p, 'i'), j = n(p, 'j'); return [scale, say(`${DAYS[i]} is ${xs[i]} and ${DAYS[j]} is ${xs[j]}.`), end(`${xs[i]} − ${xs[j]} = ${xs[i] - xs[j]}`, p)] }
    return [scale, say(`From left to right: ${words(xs.map(String))}.`), end(adding(xs), p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), xs = nums(p)
    if (ask === 'all') return [slip(sum(xs), 'That counts the dots. Each dot stands for the number under it.'), slip(sum(xs.map((_, i) => n(p, 'from') + i)), 'That adds the numbers along the bottom. Each one counts once for every dot over it.')]
    if (ask === 'more' || ask === 'fewer') { const at = n(p, 'at'); return ask === 'more' ? [slip(sum(xs.slice(at + 1)), 'That leaves out the number itself. “Or more” includes it.'), slip(sum(xs.slice(0, at)), 'That’s the ones with fewer.')] : [slip(sum(xs.slice(0, at + 1)), 'That includes the number itself. “Fewer than” leaves it out.'), slip(sum(xs.slice(at)), 'That’s the ones with that many or more.')] }
    const step = n(p, 'step'), off = `Check the scale: each space up the side is ${step}.`
    if (ask === 'one') { const x = xs[n(p, 'i')]; return [slip(frac(x, step), 'That counts the spaces. Multiply by what each one is worth.'), slip(Math.floor(x / step) + (x % step ? 1 : 0), off), slip(x + step / 2, off), slip(x - step / 2, off)] }
    if (ask === 'gap') { const [a, b] = [xs[n(p, 'i')], xs[n(p, 'j')]]; return [slip(a, `That’s ${DAYS[n(p, 'i')]} on its own. Take away ${DAYS[n(p, 'j')]}.`), slip(a + b, 'That adds them. “How many more” is a difference.'), slip(frac(a - b, step), 'That counts spaces. Multiply by what each one is worth.')] }
    return [slip(frac(sum(xs), step), 'That counts spaces. Multiply by what each one is worth.'), slip(frac(sum(xs), 5), 'That’s the mean for a day. The question asks for all five together.')]
  },
}

// ---------- 22.02 Mean, median, mode and range ----------

const MEDIAN = 'Put them in order first. The median is the middle of the ordered list.'

const S2202: MathGenerator = {
  id: 'ma.s22.02', v: 1, softTime: [11, 18, 24],
  when: 'Describing a list of numbers with one number.',
  idea: 'The mean is the total shared out evenly: add them up and divide by how many. The median is the middle one once they’re in order, or halfway between the middle two. The mode is the one that comes up most. The range is the biggest minus the smallest.',
  gen(r, tier) {
    if (tier === 3) {
      const [xs, mean] = until(() => { const mean = r.int(6, 30), xs = some(r, r.int(3, 4), 2, 45), x = mean * (xs.length + 1) - sum(xs); return x > 0 && x <= 60 && x !== mean ? [[...xs, x], mean] : null }) as [number[], number]
      const x = xs.at(-1)!, shown = xs.slice(0, -1).map(String)
      return num(this.id, tier, { ask: 'missing', xs: shown, mean }, `The mean of ${shown.join(', ')} and one more number is ${mean}. What is the other number?`, x)
    }
    const ask = tier === 1 ? r.pick(['median', 'median', 'mode', 'range'] as const) : r.pick(['mean', 'mean', 'median'] as const)
    const xs = until(() => {
      const k = ask === 'median' ? (tier === 1 ? r.pick([5, 7]) : r.pick([4, 6])) : r.int(5, 6), xs = some(r, k, 2, tier === 1 ? 25 : 40), order = sorted(xs)
      if (order.join() === xs.join() || (ask === 'median' && order[k >> 1] === xs[k >> 1])) return null
      if (ask === 'mode') { xs[r.int(1, k - 1)] = xs[0]; const twice = xs.filter((x, i) => xs.indexOf(x) !== i); return new Set(xs).size === k - 1 && twice.length === 1 ? r.shuffle(xs) : null }
      if (ask === 'mean') return sum(xs) % k === 0 && middle(xs) !== sum(xs) / k ? xs : null
      return new Set(xs).size === k && Number.isInteger(middle(xs)) ? xs : null
    })
    const v = ask === 'median' ? middle(xs) : ask === 'mode' ? xs.find((x, i) => xs.indexOf(x) !== i)! : ask === 'range' ? Math.max(...xs) - Math.min(...xs) : sum(xs) / xs.length
    return num(this.id, tier, { ask, xs: xs.map(String) }, `What is the ${ask} of ${words(xs.map(String))}?`, v)
  },
  steps(p) {
    const ask = str(p, 'ask'), xs = nums(p), order = sorted(xs), k = xs.length
    if (ask === 'missing') { const mean = n(p, 'mean'); return [say(`${k + 1} numbers with a mean of ${mean} add up to ${k + 1} × ${mean} = ${(k + 1) * mean}.`), say(`The ones shown add up to ${adding(xs)}.`), end(`${(k + 1) * mean} − ${sum(xs)} = ${(k + 1) * mean - sum(xs)}`, p)] }
    if (ask === 'mean') return [say(`Add them: ${adding(xs)}`), end(`Share it among ${k}: ${sum(xs)} ÷ ${k} = ${sum(xs) / k}`, p)]
    if (ask === 'mode') return [end(`${xs.find((x, i) => xs.indexOf(x) !== i)} comes up twice, and the others once.`, p)]
    if (ask === 'range') return [end(`Biggest minus smallest: ${order.at(-1)} − ${order[0]} = ${order.at(-1)! - order[0]}`, p)]
    const line = say(`In order: ${order.join(', ')}.`), a = order[(k >> 1) - 1], b = order[k >> 1]
    return k % 2 ? [line, end(`The middle one is ${b}.`, p)] : [line, end(`The middle two are ${a} and ${b}, and halfway is (${a} + ${b}) ÷ 2 = ${(a + b) / 2}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), xs = nums(p), order = sorted(xs), k = xs.length, m = k >> 1
    if (ask === 'missing') { const mean = n(p, 'mean'); return [slip(k * mean - sum(xs), `That uses ${k} numbers. With the missing one there are ${k + 1}.`), slip(mean, 'That’s the mean. The other number has to bring the total up to the mean times how many there are.'), slip(Math.abs(mean - sum(xs)), 'Turn the mean into a total first: multiply it by how many numbers there are.')] }
    if (ask === 'mean') return [slip(sum(xs), `That’s the total. Divide it by ${k}.`), slip(mid(middle(xs)), 'That’s the median. The mean is the total divided by how many.'), slip(frac(sum(xs), k - 1), `There are ${k} numbers, so divide by ${k}.`), slip(frac(sum(xs), k + 1), `There are ${k} numbers, so divide by ${k}.`)]
    if (ask === 'range') return [slip(order.at(-1)!, 'That’s the biggest one. Take away the smallest.'), slip(Math.abs(xs.at(-1)! - xs[0]), 'That uses the first and last as written. Find the biggest and the smallest.')]
    if (ask === 'mode') return [slip(2, 'That’s how many times it comes up. The mode is the number itself.'), slip(mid(middle(xs)), 'That’s the median. The mode is the one that comes up most.')]
    return k % 2 ? [slip(xs[m], MEDIAN), slip(frac(sum(xs), k), 'That’s the mean. The median is the middle one in order.')] : [slip(frac(xs[m - 1] + xs[m], 2), MEDIAN), slip(order[m], 'That’s one of the middle two. Go halfway between them.'), slip(order[m - 1], 'That’s one of the middle two. Go halfway between them.'), slip(frac(sum(xs), k), 'That’s the mean. The median is the middle in order.')]
  },
}

// ---------- 22.03 Histograms ----------

const GROUPED = [['Ages at a pool', 'people', 10, 0], ['Minutes of practice', 'players', 15, 0], ['Heights in inches', 'plants', 5, 10], ['Scores on a quiz', 'students', 20, 0]] as const

const S2203: MathGenerator = {
  id: 'ma.s22.03', v: 1, softTime: [9, 16, 28],
  when: 'Seeing how a lot of numbers are spread out.',
  idea: 'A histogram sorts numbers into equal ranges side by side, and each bar counts how many fall in its range. A number right on an edge goes in the bar to its right. You can add bars together, but you can’t see the single numbers inside one.',
  gen(r, tier) {
    const what = r.int(0, GROUPED.length - 1), [title, who, wide, from] = GROUPED[what], step = r.pick(tier === 3 ? [2, 4] as const : [2, 4, 10] as const), edges = Array.from({ length: 6 }, (_, i) => from + i * wide)
    const side = r.bool() ? 'above' : 'under', at = tier === 1 ? r.int(0, 4) : side === 'above' ? r.int(1, 3) : r.int(2, 4)
    const xs = until(() => {
      const xs = Array.from({ length: 5 }, () => (r.int(1, 10) * step) / 2), part = sum(side === 'above' ? xs.slice(at) : xs.slice(0, at))
      return Math.max(...xs) >= 3 * step && new Set(xs).size > 2 && (tier === 1 || part < sum(xs)) && (tier < 3 || (part * 100) % sum(xs) === 0) ? xs : null
    })
    const d: Chart = { kind: 'chart', form: 'histogram', title, along: edges.map(String), values: xs, step }, params = { what, at, side, step, xs: xs.map(String) }, part = sum(side === 'above' ? xs.slice(at) : xs.slice(0, at)), range = side === 'above' ? `${edges[at]} or more` : `less than ${edges[at]}`
    if (tier === 1) return drawn(num(this.id, tier, { ...params, ask: 'one' }, `How many ${who} are in the bar from ${edges[at]} to ${edges[at + 1]}?`, xs[at]), d)
    if (tier === 2) return drawn(num(this.id, tier, { ...params, ask: 'part' }, `How many ${who} are at ${range}?`, part), d)
    return drawn(num(this.id, tier, { ...params, ask: 'percent' }, `What percent of the ${who} are at ${range}?`, (100 * part) / sum(xs)), d)
  },
  steps(p) {
    const ask = str(p, 'ask'), xs = nums(p), step = n(p, 'step'), at = n(p, 'at'), scale = say(`Each space up the side is ${step}, so half a space is ${step / 2}.`)
    if (ask === 'one') { const x = xs[at], k = Math.floor(x / step); return [scale, end(`That bar reaches ${k} ${k === 1 ? 'space' : 'spaces'}${x % step ? ' and a half' : ''}: ${k} × ${step}${x % step ? ` + ${step / 2}` : ''} = ${x}`, p)] }
    const part = str(p, 'side') === 'above' ? xs.slice(at) : xs.slice(0, at), add = `Add the bars to the ${str(p, 'side') === 'above' ? 'right' : 'left'} of that edge: ${adding(part)}`
    return ask === 'part' ? [scale, end(add, p)] : [scale, say(add), say(`All the bars: ${adding(xs)}`), end(`${sum(part)} out of ${sum(xs)}: ${sum(part)} ÷ ${sum(xs)} × 100 = ${(100 * sum(part)) / sum(xs)}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), xs = nums(p), step = n(p, 'step'), at = n(p, 'at'), above = str(p, 'side') === 'above', part = sum(above ? xs.slice(at) : xs.slice(0, at)), all = sum(xs)
    if (ask === 'one') return [slip(frac(xs[at], step), 'That counts the spaces. Multiply by what each one is worth.'), slip(xs[at] + step / 2, `Half a space is ${step / 2}. Check where the top of the bar is.`), slip(xs[at] - step / 2, `Half a space is ${step / 2}. Check where the top of the bar is.`), ...(at < 4 ? [slip(xs[at + 1], 'That’s the next bar over.')] : []), ...(at > 0 ? [slip(xs[at - 1], 'That’s the bar before it.')] : [])]
    const other = above ? 'That’s the bars on the other side, under the edge.' : 'That’s the bars on the other side, over the edge.', one = above ? xs[at] : xs[at - 1]
    if (ask === 'part') return [slip(all - part, other), slip(one, 'That’s one bar. Add all the ones on that side.'), slip(part - one, 'One bar is missing.'), slip(frac(part, step), 'That counts the spaces. Multiply by what each one is worth.')]
    return [slip(part, `That’s how many. For the percent, compare it with all ${all}.`), slip(frac(100 * (all - part), all), other), slip(frac(100 * one, all), 'That’s one bar’s percent. Add all the ones on that side.')]
  },
}

// ---------- 22.04 Quartiles and box plots ----------

const BOXED = ['Minutes to get to school', 'Points in each game', 'Songs on each playlist', 'Pages in each book'] as const
const FIVE = ['the least value', 'the lower quartile', 'the median', 'the upper quartile', 'the greatest value'] as const

const S2204: MathGenerator = {
  id: 'ma.s22.04', v: 1, softTime: [10, 16, 26],
  when: 'Splitting data into four equal groups, to see where the middle half is.',
  idea: 'The median cuts the ordered list in half. The quartiles are the middles of each half, leaving out the median itself if it’s one of the numbers. A box plot draws the box from quartile to quartile with a line at the median, and whiskers out to the ends.',
  gen(r, tier) {
    if (tier === 3) {
      const upper = r.bool(), xs = until(() => { const xs = spreadOut(r, r.int(7, 9), 2, 40), q = quartiles(xs)[upper ? 1 : 0]; return Number.isInteger(q) ? xs : null })
      return num(this.id, tier, { ask: upper ? 'upper' : 'lower', xs: xs.map(String) }, `What is the ${upper ? 'upper' : 'lower'} quartile of ${words(xs.map(String))}?`, quartiles(xs)[upper ? 1 : 0])
    }
    const each = r.pick([1, 2, 4] as const), title = r.int(0, BOXED.length - 1), from = r.int(0, 2) * each * TICKS_PER_LABEL, along = Array.from({ length: 5 }, (_, i) => String(from + i * each * TICKS_PER_LABEL))
    const five = until(() => { const xs = sorted(some(r, 5, 0, 20)); return xs.slice(1).every((x, i) => x - xs[i] >= 2) && xs[3] - xs[1] !== xs[1] ? xs.map((x) => from + x * each) : null })
    const d: Chart = { kind: 'chart', form: 'box', title: BOXED[title], along, values: five }, params = { each, xs: five.map(String) }
    if (tier === 1) { const i = r.int(0, 4); return drawn(num(this.id, tier, { ...params, ask: 'read', i }, `What is ${FIVE[i]}?`, five[i]), d) }
    const ask = r.bool(0.65) ? 'iqr' : 'range'
    return drawn(num(this.id, tier, { ...params, ask }, `What is the ${ask === 'iqr' ? 'interquartile range' : 'range'}?`, ask === 'iqr' ? five[3] - five[1] : five[4] - five[0]), d)
  },
  steps(p) {
    const ask = str(p, 'ask'), xs = nums(p)
    if (ask === 'upper' || ask === 'lower') {
      const order = sorted(xs), k = xs.length >> 1, odd = xs.length % 2 === 1, part = ask === 'upper' ? order.slice(-k) : order.slice(0, k), m = middle(part)
      return [say(`In order: ${order.join(', ')}.`), say(`The ${ask} half is ${words(part.map(String))}${odd ? `, leaving out the median, ${order[k]}` : ''}.`), end(k % 2 ? `Its middle is ${m}.` : `Halfway between its middle two: (${part[k / 2 - 1]} + ${part[k / 2]}) ÷ 2 = ${m}`, p)]
    }
    const each = n(p, 'each'), scale = say(`Each small space on the scale is ${each}.`)
    if (ask === 'read') { const i = n(p, 'i'); return [scale, end(`${['The left whisker’s end is the least value', 'The box’s left side is the lower quartile', 'The line inside the box is the median', 'The box’s right side is the upper quartile', 'The right whisker’s end is the greatest value'][i]}: ${xs[i]}.`, p)] }
    const [a, b] = ask === 'iqr' ? [xs[1], xs[3]] : [xs[0], xs[4]]
    return [scale, say(ask === 'iqr' ? `The box goes from ${a} to ${b}, the two quartiles.` : `The whiskers go from ${a} to ${b}.`), end(`${b} − ${a} = ${b - a}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), xs = nums(p)
    if (ask === 'upper' || ask === 'lower') {
      const order = sorted(xs), k = xs.length >> 1, up = ask === 'upper', raw = up ? xs.slice(-k) : xs.slice(0, k), out: Slip[] = [slip(mid(middle(raw)), 'Put them in order first, then split them.'), slip(mid(middle(order)), `That’s the median. The ${ask} quartile is the middle of the ${ask} half.`), slip(mid(quartiles(xs)[up ? 0 : 1]), `That’s the ${up ? 'lower' : 'upper'} quartile.`)]
      if (xs.length % 2) out.push(slip(mid(middle(up ? order.slice(-k - 1) : order.slice(0, k + 1))), 'That keeps the median in the half. Leave it out before finding the middle.'))
      return out
    }
    if (ask === 'read') { const i = n(p, 'i'); return [...xs.flatMap((x, j) => (j === i ? [] : [slip(x, `That’s ${FIVE[j]}.`)])), slip(xs[i] + n(p, 'each'), 'One small space off.'), slip(xs[i] - n(p, 'each'), 'One small space off.')] }
    return ask === 'iqr' ? [slip(xs[4] - xs[0], 'That’s the whole range, whisker to whisker. The interquartile range is only the box.'), slip(xs[3], 'That’s the upper quartile. Take away the lower one.'), slip(xs[3] - xs[2], 'That goes from the median. Start at the box’s left side.')] : [slip(xs[3] - xs[1], 'That’s only the box. The range goes from whisker to whisker.'), slip(xs[4], 'That’s the greatest value. Take away the least.')]
  },
}

// ---------- 22.05 Outliers ----------

const fences = (q1: number, q3: number): [number, number] => [q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)]

const S2205: MathGenerator = {
  id: 'ma.s22.05', v: 1, softTime: [9, 16, 45],
  when: 'Deciding whether a number is unusually far from the rest.',
  idea: 'Take the interquartile range, the distance between the quartiles, and multiply it by 1.5. A number is an outlier if it’s more than that below the lower quartile or above the upper one. The rule is a habit people agreed on, not a proof that something is wrong.',
  gen(r, tier) {
    if (tier === 3) {
      const xs = until(() => {
        const base = r.int(10, 30), xs = [...some(r, 5, base, base + 8), ...some(r, 2, 1, 60)], [lo, hi] = fences(...quartiles(xs)), out = xs.filter((x) => x < lo || x > hi).length
        return new Set(xs).size === 7 && quartiles(xs).every(Number.isInteger) && xs.every((x) => x !== lo && x !== hi) && (out > 0 || r.bool(0.25)) ? r.shuffle(xs) : null
      }), [lo, hi] = fences(...quartiles(xs))
      return num(this.id, tier, { ask: 'count', xs: xs.map(String) }, `How many outliers are in ${words(xs.map(String))}?`, xs.filter((x) => x < lo || x > hi).length)
    }
    const [q1, q3] = until(() => { const q1 = r.int(10, 60), q3 = q1 + 2 * r.int(2, 12); return tier === 1 || q1 - 1.5 * (q3 - q1) >= 1 ? [q1, q3] : null }), [lo, hi] = fences(q1, q3)
    if (tier === 1) return num(this.id, tier, { ask: 'reach', q1, q3 }, `The quartiles are ${q1} and ${q3}. What is 1.5 times the interquartile range?`, 1.5 * (q3 - q1))
    const up = r.bool()
    return num(this.id, tier, { ask: up ? 'above' : 'below', q1, q3 }, `The quartiles are ${q1} and ${q3}. ${up ? 'Above' : 'Below'} what number is a value an outlier?`, up ? hi : lo)
  },
  steps(p) {
    const ask = str(p, 'ask'), reach = (q1: number, q3: number): Step[] => [say(`The interquartile range is ${q3} − ${q1} = ${q3 - q1}.`), say(`1.5 × ${q3 - q1} = ${1.5 * (q3 - q1)}`)]
    if (ask === 'count') {
      const xs = nums(p), order = sorted(xs), [q1, q3] = quartiles(xs), [lo, hi] = fences(q1, q3), out = order.filter((x) => x < lo || x > hi)
      return [say(`In order: ${order.join(', ')}. The quartiles are ${q1} and ${q3}.`), ...reach(q1, q3), say(`So outliers are below ${q1} − ${1.5 * (q3 - q1)} = ${S(scaled(lo * 10, 1))} or above ${q3} + ${1.5 * (q3 - q1)} = ${half(hi)}.`), end(out.length ? `That’s ${words(out.map(String))}, so ${out.length}.` : 'None of them is, so 0.', p)]
    }
    const q1 = n(p, 'q1'), q3 = n(p, 'q3'), w = 1.5 * (q3 - q1)
    if (ask === 'reach') return [reach(q1, q3)[0], end(`1.5 × ${q3 - q1} = ${w}`, p)]
    return [...reach(q1, q3), end(ask === 'above' ? `Go that far above the upper quartile: ${q3} + ${w} = ${q3 + w}` : `Go that far below the lower quartile: ${q1} − ${w} = ${q1 - w}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask')
    if (ask === 'count') { const xs = nums(p), [q1, q3] = quartiles(xs); return [slip(xs.filter((x) => x < q1 || x > q3).length, 'That counts everything outside the quartiles. An outlier is more than 1.5 interquartile ranges beyond them.'), slip(xs.filter((x) => x < q1 - (q3 - q1) || x > q3 + (q3 - q1)).length, 'That leaves out the 1.5.')] }
    const q1 = n(p, 'q1'), q3 = n(p, 'q3'), w = q3 - q1
    if (ask === 'reach') return [slip(w, 'That’s the interquartile range. Multiply it by 1.5.'), slip(mid(1.5 * q3), 'That uses only the upper quartile. Take the difference first.'), slip(2 * w, 'That doubles it. Use 1.5.')]
    return ask === 'above' ? [slip(q3 + w, 'That leaves out the 1.5.'), slip(q1 + 1.5 * w, 'That starts from the lower quartile. Go up from the upper one.'), slip(1.5 * w, 'That’s how far to go. Add it to the upper quartile.'), slip(q1 - 1.5 * w, 'That’s the lower limit.')] : [slip(q1 - w, 'That leaves out the 1.5.'), slip(q3 - 1.5 * w, 'That starts from the upper quartile. Go down from the lower one.'), slip(1.5 * w, 'That’s how far to go. Take it from the lower quartile.'), slip(q3 + 1.5 * w, 'That’s the upper limit.')]
  },
}

// ---------- 22.06 Average distance and standard deviation ----------

const S2206: MathGenerator = {
  id: 'ma.s22.06', v: 1, softTime: [16, 28, 40],
  when: 'Saying how spread out numbers are around their mean.',
  idea: 'Find how far each number is from the mean. The mean absolute deviation is the average of those distances. The standard deviation squares them first, averages the squares, then takes the square root, so far-off numbers count for more.',
  gen(r, tier) {
    const [xs, mean] = until(() => {
      const k = r.int(tier === 1 ? 3 : 4, tier === 1 ? 4 : 5), off = some(r, k - 1, -7, 7), last = -sum(off), all = [...off, last], mean = r.int(8, 30), xs = all.map((x) => x + mean)
      const sq = sum(all.map((x) => x * x)), size = sum(all.map(Math.abs))
      if (Math.abs(last) > 7 || new Set(all.map(Math.abs)).size < 2 || sq === 0) return null
      return (tier === 3 ? sq % k === 0 && Number.isInteger(Math.sqrt(sq / k)) : size % k === 0) ? [xs, mean] : null
    }) as [number[], number], k = xs.length, params = { xs: xs.map(String), mean }
    if (tier === 1) return num(this.id, tier, { ...params, ask: 'known' }, `The mean of ${words(xs.map(String))} is ${mean}. What is their average distance from it?`, sum(xs.map((x) => Math.abs(x - mean))) / k)
    if (tier === 2) return num(this.id, tier, { ...params, ask: 'mad' }, `What is the mean absolute deviation of ${words(xs.map(String))}?`, sum(xs.map((x) => Math.abs(x - mean))) / k)
    return num(this.id, tier, { ...params, ask: 'sd' }, `What is the standard deviation of ${words(xs.map(String))}? Divide by ${k}, not ${k - 1}.`, Math.sqrt(sum(xs.map((x) => (x - mean) ** 2)) / k))
  },
  steps(p) {
    const ask = str(p, 'ask'), xs = nums(p), mean = n(p, 'mean'), k = xs.length, far = xs.map((x) => Math.abs(x - mean))
    const first = ask === 'known' ? [] : [say(`The mean: ${adding(xs)}, and ${sum(xs)} ÷ ${k} = ${mean}.`)], dist = say(`Distances from ${mean}: ${far.join(', ')}.`)
    if (ask !== 'sd') return [...first, dist, end(`Their mean: (${far.join(' + ')}) ÷ ${k} = ${sum(far) / k}`, p)]
    const sq = far.map((x) => x * x)
    return [...first, dist, say(`Square them: ${sq.join(', ')}. Their mean is ${sum(sq)} ÷ ${k} = ${sum(sq) / k}.`), end(`Take the square root: √${sum(sq) / k} = ${Math.sqrt(sum(sq) / k)}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), xs = nums(p), mean = n(p, 'mean'), k = xs.length, far = xs.map((x) => Math.abs(x - mean)), sq = sum(far.map((x) => x * x))
    if (ask !== 'sd') return [slip(sum(far), `That adds the distances. Divide by ${k}.`), slip(0, 'With their signs, the distances always cancel. Count each one as positive.'), slip(mean, 'That’s the mean of the numbers themselves.'), slip(frac(sq, k), 'That squares the distances, which is for the standard deviation.'), slip(Math.max(...xs) - Math.min(...xs), 'That’s the range.')]
    return [slip(frac(sq, k), 'That’s the mean of the squares. Take its square root.'), slip(frac(sum(far), k), 'That’s the mean absolute deviation. Here the distances get squared first.'), slip(sq, `That adds the squares. Divide by ${k}, then take the square root.`), slip(mean, 'That’s the mean of the numbers themselves.')]
  },
}

// ---------- 22.17 Weighted averages ----------

const S2217: MathGenerator = {
  id: 'ma.s22.17', v: 1, softTime: [14, 20, 32],
  when: 'Averages where some numbers count for more, like most class grades.',
  idea: 'Give each number its share. If tests are 80% of a grade, take 80% of the test score, 20% of the rest, and add. The answer lands nearer to whatever counts for more, not halfway between.',
  gen(r, tier) {
    if (tier === 1) {
      const [a, x, b, y] = until(() => { const a = r.int(2, 6), b = r.int(1, 5), x = r.int(50, 100), y = r.int(50, 100); return a !== b && Math.abs(x - y) >= 4 && (a * x + b * y) % (a + b) === 0 ? [a, x, b, y] : null })
      return num(this.id, tier, { ask: 'counts', a, x, b, y }, `${a} quizzes have a score of ${x} and ${b === 1 ? '1 has' : `${b} have`} a score of ${y}. What is the mean score?`, (a * x + b * y) / (a + b))
    }
    const [a, x, y] = until(() => { const a = 5 * r.int(tier === 2 ? 11 : 10, 18), x = r.int(60, 100), y = r.int(60, 100); return a !== 50 && Math.abs(x - y) >= 4 && (a * x + (100 - a) * y) % 100 === 0 ? [a, x, y] : null }), b = 100 - a, g = (a * x + b * y) / 100
    if (tier === 2) return num(this.id, tier, { ask: 'grade', a, x, b, y }, `Tests are ${a}% of a grade and homework is ${b}%. Tests are at ${x} and homework at ${y}. What is the grade?`, g)
    return num(this.id, tier, { ask: 'need', a, x, b, y }, `Class work is ${a}% of a grade and the final is ${b}%. Class work is at ${x}. What final score makes the grade ${g}?`, y)
  },
  steps(p) {
    const ask = str(p, 'ask'), [a, x, b, y] = ['a', 'x', 'b', 'y'].map((k) => n(p, k)), h = (v: number) => S(scaled(v, 2))
    if (ask === 'counts') return [say(`All the points: ${a} × ${x} + ${b} × ${y} = ${a * x + b * y}`), end(`Share them among ${a} + ${b} = ${a + b} quizzes: ${a * x + b * y} ÷ ${a + b} = ${(a * x + b * y) / (a + b)}`, p)]
    const g = (a * x + b * y) / 100
    if (ask === 'grade') return [say(`${a}% of ${x} is ${h(a)} × ${x} = ${h(a * x)}.`), say(`${b}% of ${y} is ${h(b)} × ${y} = ${h(b * y)}.`), end(`${h(a * x)} + ${h(b * y)} = ${g}`, p)]
    return [say(`Class work gives ${a}% of ${x}: ${h(a)} × ${x} = ${h(a * x)}`), say(`The final has to bring the rest: ${g} − ${h(a * x)} = ${h(b * y)}`), end(`That’s ${b}% of the final’s score, so ${h(b * y)} ÷ ${h(b)} = ${y}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), [a, x, b, y] = ['a', 'x', 'b', 'y'].map((k) => n(p, k)), g = frac(a * x + b * y, 100)
    if (ask === 'counts') return [slip(frac(x + y, 2), `That goes halfway, as if there were as many of each. There are ${a} of one and ${b} of the other.`), slip(a * x + b * y, 'That’s all the points together. Divide by how many quizzes there are.')]
    if (ask === 'grade') return [slip(frac(x + y, 2), 'That goes halfway, as if both counted the same.'), slip(frac(b * x + a * y, 100), 'The shares are swapped.'), slip(frac(a * x, 100), 'That’s only the tests’ share. Add the homework’s.')]
    const v = Number(g.p) / Number(g.q)
    return [slip(2 * v - x, 'That treats the two as counting the same. The final counts for less or more than half, so work with its share.'), slip(v, 'That’s the grade itself.'), slip(frac(b * y, 100), `That’s the points the final has to bring. Divide by its share, ${b}%.`)]
  },
}

// The rest of the strand loads with a session (later/chance/s22.ts).
export const S22: readonly MathGenerator[] = [
  S2201, S2202, S2203, S2204, S2205, S2206,
  lateAll('ma.s22.07', 1, [16, 45, 50], [['shape', 'one value moves'], ['mean and median', 'without the far one'], ['which numbers', 'where the mean is', 'two sets']]),
  lateAll('ma.s22.08', 1, [12, 22, 40], [['one count', 'missing count'], ['percent of all', 'percent of a group'], ['the other way around', 'two groups compared', 'if there were no link']]),
  lateAll('ma.s22.09', 1, [12, 20, 25], [['what pattern', 'one dot', 'how many past'], ['two dots', 'the odd one out', 'in one corner'], ['how strong', 'in words']]),
  lateAll('ma.s22.10', 1, [18, 28, 35], [['predict', 'read the line'], ['residual', 'residual from the plot'], ['back to the actual', 'from two points', 'which line', 'what it means']]),
  lateAll('ma.s22.14', 1, [15, 25, 45], [['z-score', 'around the middle'], ['decimal z-score', 'back from z', 'one side'], ['between two values', 'how many', 'which is higher', 'find the spread']]),
  S2217,
]
