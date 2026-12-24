// The skills of strands 1 to 4 that need a picture: number lines, tape
// diagrams and coordinate grids. Each problem carries its diagram as data
// (src/diagram); what the learner has to read off it is never in the prompt.

import type { Grid, NumberLine } from '../../diagram/types.ts'

import { drawn, end, endFraction, F, fr, frac, fraction, gcd, n, num, proper, S, say, scaled, showFrac, slip, spot, str, until } from './build.ts'
import type { MathGenerator, Slip } from './types.ts'

const LOWEST = 'as a fraction in lowest terms'
const spaces = (x: number) => `${x} ${x === 1 ? 'space' : 'spaces'}`

// ---------- 2.01 Fractions on a number line ----------

const S201: MathGenerator = {
  id: 'ma.s2.01', v: 1, softTime: [10, 14, 24],
  when: 'Seeing a fraction as a number with its own place.',
  idea: 'The bottom number says how many equal spaces each whole is cut into. The top says how many of those spaces to go from 0. Count the spaces, not the ticks, and check where the 1 is: the line may go past it.',
  gen(r, tier) {
    if (tier === 3) {
      // Only 0 and a fraction are marked, so what one space is worth has to be worked out.
      const [a, b, k, m] = until(() => {
        const [a, b] = proper(r, 2, 6), k = r.int(2, 5), m = r.int(1, 9)
        return m !== k && (a * m) % (b * k) !== 0 && b * k <= 24 ? [a, b, k, m] : null
      })
      return drawn(fraction(this.id, tier, { a, b, k, m }, `What number is at the point? Give it ${LOWEST}.`, frac(a * m, b * k)),
        { kind: 'line', from: 0, to: Math.max(k, m) + 1, tick: [a, b * k], show: [0, k], points: [{ at: m }] })
    }
    const [k, b, w, long] = until(() => {
      const b = r.int(3, 8), long = r.int(1, b > 6 ? 1 : 2), w = tier === 2 && r.bool() ? r.int(1, 4) : 0, k = r.int(1, b * long - 1)
      return gcd(k, b) === 1 && (tier === 1 || k + w * b > 1) ? [k, b, w, long] : null
    })
    const top = w * b + k, d: NumberLine = { kind: 'line', from: w * b, to: (w + long) * b, tick: [1, b], show: Array.from({ length: long + 1 }, (_, i) => (w + i) * b) }
    if (tier === 1) return drawn(spot(this.id, tier, { k, b, w, long }, `Mark ${fr(k, b)} on the number line.`, frac(k, b)), d)
    return drawn(fraction(this.id, tier, { k, b, w, long }, `What number is at the point? Give it ${LOWEST}.`, frac(top, b)), { ...d, points: [{ at: top }] })
  },
  steps(p) {
    if (p.tier === 3) {
      const [a, b, k, m] = ['a', 'b', 'k', 'm'].map((x) => n(p, x)), one = frac(a, b * k)
      return [say(`From 0 to ${fr(a, b)} is ${spaces(k)}, so one space is ${fr(a, b)} ÷ ${k} = ${showFrac(one)}.`), end(`The point is ${spaces(m)} from 0: ${m} × ${showFrac(one)} = ${showFrac(frac(a * m, b * k))}`, p)]
    }
    const [k, b, w] = ['k', 'b', 'w'].map((x) => n(p, x))
    const first = say(`Each whole is cut into ${b} equal spaces, so one space is 1/${b}.`)
    if (p.tier === 1) return [first, end(`Go ${spaces(k)} to the right from 0.${k > b ? ` That’s past 1, because ${fr(k, b)} is more than 1.` : ''}`, p)]
    if (w === 0) return [first, end(`The point is ${spaces(k)} from 0, so it’s ${fr(k, b)}.`, p)]
    return [first, say(`The line starts at ${w}, which is ${w * b}/${b}.`), end(`The point is ${spaces(k)} further: ${w * b}/${b} + ${k}/${b} = ${fr(w * b + k, b)}`, p)]
  },
  slips(p) {
    if (p.tier === 3) {
      const [a, b, k, m] = ['a', 'b', 'k', 'm'].map((x) => n(p, x))
      return [slip(frac(m, k), `That takes the second number on the line as 1. It’s ${fr(a, b)}.`), slip(frac(m, b), `That counts each space as 1/${b}. Work out what one space is worth from the numbers on the line.`), slip(frac(a * (m + 1), b * k), 'That counts the tick at 0 as the first. Count the spaces between the ticks.')]
    }
    const [k, b, w, long] = ['k', 'b', 'w', 'long'].map((x) => n(p, x)), top = w * b + k
    const count = 'That counts the tick at the start as the first. Count the spaces between the ticks.'
    if (p.tier === 1) return [slip(frac(k - 1, b), count), slip(frac(k * long, b), 'That takes the whole line as 1. Look for where the 1 is.'), slip(frac(b, k), 'That’s upside down.')]
    return [
      slip(frac(k, b), `The spaces are right, but the line starts at ${w}, not 0.`), slip(frac(top + 1, b), count), slip(frac(k + 1, b + 1), 'That counts the ticks. Count the spaces between them instead, for the top and for the bottom.'),
      slip(frac(k, b * long), 'That takes the whole line as 1. The bottom is the number of spaces in one whole.'), slip(frac(b - (k % b), b), 'That counts back from the next whole number. Count from the left.'),
    ]
  },
}

// ---------- 2.10 A fraction of an amount ----------

const S210: MathGenerator = {
  id: 'ma.s2.10', v: 1, softTime: [10, 15, 22],
  when: 'Finding part of an amount, or the whole from a part.',
  idea: 'Think of the amount as a bar cut into equal boxes, as many as the bottom number. Divide to find what one box is worth, then multiply by how many boxes you want. 3/4 of 20: one box is 20 ÷ 4 = 5, so three are 15.',
  gen(r, tier) {
    const [a, b] = until(() => { const b = r.int([3, 5, 4][tier - 1], [6, 12, 10][tier - 1]), a = r.int(tier === 1 ? 1 : 2, b - 1); return gcd(a, b) === 1 ? [a, b] : null })
    const one = r.int([2, 3, 3][tier - 1], [10, 12, 12][tier - 1]), rest = tier > 1 && r.bool()
    const ask = tier === 3 ? (rest ? 'rest' : 'whole') : rest ? 'rest' : 'part'
    const q = { part: 'What is the shaded part worth?', rest: 'What is the part that isn’t shaded worth?', whole: 'What is the whole bar worth?' }[ask]
    return drawn(num(this.id, tier, { a, b, one, ask }, q, one * (ask === 'whole' ? b : ask === 'rest' ? b - a : a)),
      { kind: 'tape', rows: [{ boxes: b, shaded: a, ...(tier === 3 ? { part: S(a * one), ...(ask === 'whole' ? { whole: '?' } : {}) } : { whole: S(b * one), ...(ask === 'part' ? { part: '?' } : {}) }) }] })
  },
  steps(p) {
    const [a, b, one] = ['a', 'b', 'one'].map((k) => n(p, k)), ask = str(p, 'ask'), want = ask === 'whole' ? b : ask === 'rest' ? b - a : a
    return [
      say(p.tier === 3 ? `${a} boxes are worth ${a * one}, so one box is ${a * one} ÷ ${a} = ${one}.` : `${b} boxes are worth ${b * one}, so one box is ${b * one} ÷ ${b} = ${one}.`),
      end(`${ask === 'whole' ? `The whole bar is ${b} boxes` : ask === 'rest' ? `${b} − ${a} = ${want} ${want === 1 ? 'box isn’t' : 'boxes aren’t'} shaded` : `${a} ${a === 1 ? 'box is' : 'boxes are'} shaded`}: ${want} × ${one} = ${want * one}`, p),
    ]
  },
  slips(p) {
    const [a, b, one] = ['a', 'b', 'one'].map((k) => n(p, k)), ask = str(p, 'ask')
    return [
      slip(one, 'That’s one box. Multiply by how many boxes there are.'),
      ...(ask === 'rest' ? [slip(a * one, 'That’s the shaded part. The question is about the boxes that aren’t shaded.')] : ask === 'part' ? [slip((b - a) * one, 'That’s the part that isn’t shaded.')] : [slip((b - a) * one, 'That’s the part that isn’t shaded. The whole bar is all the boxes.')]),
      ...(p.tier === 3 ? [slip(frac(a * one * a, b), 'That takes a fraction of the shaded part. The shaded part is already some of the boxes, so find one box first.')] : [slip(frac(b * one, a), `That shares the whole among the ${a} shaded boxes. It fills all ${b}.`)]),
    ]
  },
}

// ---------- 3.02 Equivalent ratios and tape diagrams ----------

const PAIRS = [['Red beads', 'Blue beads', 'beads'], ['Cats', 'Dogs', 'cats and dogs'], ['Roses', 'Tulips', 'flowers'], ['Apples', 'Pears', 'apples and pears'], ['Nickels', 'Dimes', 'coins'], ['Drummers', 'Singers', 'people']] as const

const S302: MathGenerator = {
  id: 'ma.s3.02', v: 1, softTime: [12, 18, 24],
  when: 'Finding amounts from a ratio, when you know one of them or the total.',
  idea: 'Draw each part of the ratio as that many boxes, all the same size. Find what one box is worth from the amount you know: divide it by the number of boxes it covers. Then every other amount is boxes times that.',
  gen(r, tier) {
    const [a, b] = until(() => { const a = r.int(1, 7), b = r.int(1, 8); return a !== b && gcd(a, b) === 1 && (tier === 1 ? a > 1 : true) ? [a, b] : null })
    const one = r.int(2, tier === 1 ? 9 : 12), pair = r.int(0, PAIRS.length - 1), [x, y, both] = PAIRS[pair], flip = r.bool(), rows = [{ name: x, boxes: a }, { name: y, boxes: b }]
    const many = (i: number) => rows[i].name.toLowerCase()
    if (tier === 1) {
      const known = flip ? 1 : 0, sought = 1 - known
      return drawn(num(this.id, tier, { a, b, one, pair, known, sought }, `How many ${many(sought)} are there?`, one * rows[sought].boxes),
        { kind: 'tape', rows: rows.map((w, i) => ({ ...w, whole: i === known ? S(w.boxes * one) : '?' })) })
    }
    if (tier === 2) {
      const sought = flip ? 1 : 0
      return drawn(num(this.id, tier, { a, b, one, pair, known: 'total', sought }, `How many ${many(sought)} are there?`, one * rows[sought].boxes), { kind: 'tape', rows, total: S((a + b) * one) })
    }
    return drawn(num(this.id, tier, { a, b, one, pair, known: 'more', sought: 'total' }, `How many ${both} are there altogether?`, one * (a + b)), { kind: 'tape', rows, more: S(Math.abs(a - b) * one) })
  },
  steps(p) {
    const [a, b, one, pair] = ['a', 'b', 'one', 'pair'].map((k) => n(p, k)), [x, y] = PAIRS[pair], { known, sought } = p.params
    const boxes = known === 'total' ? a + b : known === 'more' ? Math.abs(a - b) : known === 0 ? a : b, amount = boxes * one, want = sought === 'total' ? a + b : sought === 0 ? a : b
    const what = known === 'total' ? `Both bars together are ${a} + ${b} = ${boxes} boxes` : known === 'more' ? `The longer bar has ${Math.max(a, b)} − ${Math.min(a, b)} = ${boxes} more ${boxes === 1 ? 'box' : 'boxes'}` : `${known === 0 ? x : y} fill ${boxes} ${boxes === 1 ? 'box' : 'boxes'}`
    return [
      say(`${what}, and that’s ${amount}. So one box is ${amount} ÷ ${boxes} = ${one}.`),
      end(`${sought === 'total' ? `Altogether there are ${a} + ${b} = ${want} boxes` : `${sought === 0 ? x : y} fill ${want} ${want === 1 ? 'box' : 'boxes'}`}: ${want} × ${one} = ${want * one}`, p),
    ]
  },
  slips(p) {
    const [a, b, one] = ['a', 'b', 'one'].map((k) => n(p, k)), { known, sought } = p.params
    if (known === 'more') return [slip(Math.max(a, b) * one, 'That’s the longer bar on its own. Add the shorter one.'), slip(Math.min(a, b) * one, 'That’s the shorter bar on its own. Add the longer one.'), slip(one, 'That’s one box.')]
    const [want, other] = sought === 0 ? [a, b] : [b, a]
    if (known === 'total') return [slip(other * one, 'That’s the other bar.'), slip(one, 'That’s one box. Count the boxes in the bar and multiply.'), slip(frac((a + b) * one, want), 'That divides by the boxes in one bar. The total fills the boxes in both.')]
    return [slip(other * one + (want - other), `That keeps the same difference, ${Math.abs(want - other)}. In a ratio every box grows by the same amount, so multiply instead.`), slip(one, 'That’s one box. Count the boxes in the bar and multiply.')]
  },
}

// ---------- 3.05 Proportional relationships ----------

const S305: MathGenerator = {
  id: 'ma.s3.05', v: 1, softTime: [12, 18, 28],
  when: 'Reading a constant rate from a graph, like dollars for each hour.',
  idea: 'When y is always the same number of times x, the graph is a straight line through the origin and y = kx. Pick a point on it and divide: k = y ÷ x. That k is how far the line goes up for each 1 across, and it gives y for any x.',
  gen(r, tier) {
    const wy = tier === 1 ? r.pick([1, 2, 5, 10] as const) : tier === 3 ? r.pick([1, 2, 5] as const) : 1, wx = tier === 1 ? 1 : r.pick([1, 1, 2] as const)
    const [px, py] = until(() => { const px = r.int(tier === 1 ? 1 : 2, 8), py = r.int(1, 8), whole = (py * wy) % (px * wx) === 0; return (tier === 1 ? whole && py * wy > px : !whole) && gcd(px, py) <= 2 ? [px, py] : null })
    const x = px * wx, y = py * wy, d: Grid = { kind: 'grid', x: [0, 9], y: [0, 9], worth: [wx, wy], through: [px, py], points: [{ x: px, y: py, name: 'P' }] }
    if (tier === 3) {
      const at = until(() => { const at = r.int(2, 40); return at !== x && (at * y) % x === 0 && at > 9 * wx ? at : null })
      return drawn(num(this.id, tier, { x, y, at }, `The line goes on past the picture. What is y when x is ${at}?`, F((at * y) / x)), d)
    }
    if (tier === 1) return drawn(num(this.id, tier, { x, y }, 'The line is y = kx. What is k?', y / x), d)
    return drawn(fraction(this.id, tier, { x, y }, `The line is y = kx. What is k, ${LOWEST}?`, frac(y, x)), d)
  },
  steps(p) {
    const x = n(p, 'x'), y = n(p, 'y'), read = say(`At P, x is ${x} and y is ${y}.`)
    if (p.tier === 2) return [read, ...endFraction(`k = y ÷ x, so k is ${fr(y, x)}.`, y, x, p)]
    if (p.tier === 1) return [read, end(`k = y ÷ x, and ${y} ÷ ${x} = ${y / x}`, p)]
    const at = n(p, 'at'), k = frac(y, x)
    return [read, say(`k = y ÷ x, so k is ${showFrac(k)}.`), end(`When x is ${at}, y is k times that: ${showFrac(k)} × ${at} = ${(at * y) / x}`, p)]
  },
  slips(p) {
    const x = n(p, 'x'), y = n(p, 'y')
    if (p.tier === 3) { const at = n(p, 'at'); return [slip(frac(at * x, y), 'That divides x by y to get k. It’s y ÷ x.'), slip(at + y - x, 'That adds the same amount to both. Here y is always the same number of times x.'), slip(y, 'That’s y at P.')] }
    return [slip(frac(x, y), 'That’s x ÷ y. The line goes up y for x across, so k is y ÷ x.'), slip(y, 'That’s how high P is. Divide by how far across it is.'), slip(y - x, 'That subtracts. k is how many times x fits into y, so divide.')]
  },
}

// ---------- 4.01 Integers and absolute value ----------

const S401: MathGenerator = {
  id: 'ma.s4.01', v: 1, softTime: [8, 12, 20],
  when: 'Numbers below zero, and how far a number is from zero.',
  idea: 'Left of 0 the numbers are negative, and they get smaller the further left you go: −7 is less than −2. Absolute value is the distance from 0, so it’s never negative: |−7| = 7 and |7| = 7.',
  gen(r, tier) {
    const each = tier === 1 ? 1 : r.pick(tier === 2 ? [2, 5, 10] as const : [1, 2, 5, 10] as const), half = tier === 1 ? r.int(7, 9) : 8, gap = tier === 1 ? 5 : r.int(3, 5)
    const d: NumberLine = { kind: 'line', from: -half, to: half, tick: [each, 1], show: [-gap, 0, gap] }
    const place = () => until(() => { const t = r.int(-half + 1, half - 1); return t % gap !== 0 ? t : null })
    if (tier === 1) {
      const t = until(() => { const t = place(); return t < 0 || r.bool(0.3) ? t : null })
      return r.bool() ? drawn(spot(this.id, tier, { t, ask: 'mark' }, `Mark ${S(t)} on the number line.`, t), d) : drawn(num(this.id, tier, { t, ask: 'read' }, 'What number is at the point?', t), { ...d, points: [{ at: t }] })
    }
    if (tier === 2) {
      const t = until(() => { const t = place(); return t < 0 || r.bool(0.35) ? t : null }), ask = r.pick(['size', 'size', 'opposite', 'read'] as const)
      const q = { size: 'What is the absolute value of the number at the point?', opposite: 'What is the opposite of the number at the point?', read: 'What number is at the point?' }[ask]
      return drawn(num(this.id, tier, { t: t * each, each, gap, ask }, q, ask === 'size' ? Math.abs(t) * each : ask === 'opposite' ? -t * each : t * each), { ...d, points: [{ at: t }] })
    }
    const [a, b] = until(() => { const a = place(), b = place(); return a !== b && Math.abs(a - b) > 1 && Math.min(a, b) < 0 ? [a, b] : null }), x = a * each, y = b * each
    const ask = r.pick(['apart', 'sum', 'less'] as const)
    const q = { apart: 'How far apart are A and B?', sum: 'A is the number a, and B is the number b. What is |a| + |b|?', less: 'A is the number a, and B is the number b. What is |a| − |b|?' }[ask]
    return drawn(num(this.id, tier, { x, y, each, ask }, q, ask === 'apart' ? Math.abs(x - y) : ask === 'sum' ? Math.abs(x) + Math.abs(y) : Math.abs(x) - Math.abs(y)), { ...d, points: [{ at: a, name: 'A' }, { at: b, name: 'B' }] })
  },
  steps(p) {
    const ask = str(p, 'ask'), side = (v: number) => (v < 0 ? 'left' : 'right')
    if (p.tier === 1) { const t = n(p, 't'); return [end(`${S(t)} is ${spaces(Math.abs(t))} to the ${side(t)} of 0${t < 0 ? ', where the numbers are negative' : ''}.`, p)] }
    if (p.tier === 2) {
      const t = n(p, 't'), each = n(p, 'each'), k = Math.abs(t) / each, read = `${spaces(k)} to the ${side(t)} of 0, ${each} each: the number is ${S(t)}.`
      if (ask === 'read') return [say(`Each space is worth ${each}.`), end(read, p)]
      return [say(read), end(ask === 'size' ? `Its distance from 0 is ${S(Math.abs(t))}.` : `The opposite is as far from 0 on the other side: ${S(-t)}.`, p)]
    }
    const x = n(p, 'x'), y = n(p, 'y'), [X, Y] = [Math.abs(x), Math.abs(y)], read = say(`Each space is worth ${n(p, 'each')}, so A is ${S(x)} and B is ${S(y)}.`)
    if (ask === 'apart') return [read, end(x * y < 0 ? `They’re on opposite sides of 0, so add their distances from it: ${X} + ${Y} = ${X + Y}` : `They’re on the same side of 0, so subtract: ${Math.max(X, Y)} − ${Math.min(X, Y)} = ${Math.abs(X - Y)}`, p)]
    return [read, say(`|a| is ${X} and |b| is ${Y}.`), end(ask === 'sum' ? `${X} + ${Y} = ${X + Y}` : `${X} − ${Y} = ${S(X - Y)}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask')
    if (p.tier === 1) { const t = n(p, 't'); return [slip(-t, `That’s ${S(-t)}, on the other side of 0.`), slip(t + 1, 'One space off.'), slip(t - 1, 'One space off.')] }
    if (p.tier === 2) {
      const t = n(p, 't'), each = n(p, 'each'), sign = ask === 'size' ? 'Absolute value is a distance, so it’s never negative.' : ask === 'opposite' ? 'That’s the number itself. Its opposite is on the other side of 0.' : 'The distance is right, but it’s on the other side of 0.', right = ask === 'read' ? t : ask === 'size' ? Math.abs(t) : -t
      return [slip(-right, sign), slip(right / each, `That counts the spaces. Each one is worth ${each}.`), slip(-right / each, `Each space is worth ${each}, and the sign isn’t right.`)]
    }
    const x = n(p, 'x'), y = n(p, 'y'), X = Math.abs(x), Y = Math.abs(y)
    if (ask === 'apart') return [slip(x * y < 0 ? Math.abs(X - Y) : X + Y, x * y < 0 ? 'That subtracts. They’re on opposite sides of 0, so the distances add.' : 'That adds. They’re on the same side of 0, so subtract.'), slip(-Math.abs(x - y), 'A distance is never negative.')]
    const o = ask === 'sum' ? 1 : -1
    return [slip(x + o * y, 'That uses the numbers with their signs. Make each one positive first.')]
  },
}

// ---------- 4.06 The coordinate plane ----------

const pair = (x: number, y: number) => `(${S(x)}, ${S(y)})`
const PLANE: Grid = { kind: 'grid', x: [-5, 5], y: [-5, 5] }

const S406: MathGenerator = {
  id: 'ma.s4.06', v: 1, softTime: [8, 9, 14],
  when: 'Naming a place with two numbers, as graphs and maps do.',
  idea: 'Start at the origin, where the axes cross. The first number says how far right to go, or left when it’s negative. The second says how far up, or down when it’s negative. Across first, then up: (3, −2) is 3 right and 2 down.',
  gen(r, tier) {
    const [x, y] = until(() => { const x = r.int(-5, 5), y = r.int(-5, 5); return x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y) ? [x, y] : null })
    if (tier === 1) return drawn(spot(this.id, tier, { x, y, ask: 'mark' }, `Mark the point ${pair(x, y)}.`, x, y), PLANE)
    if (tier === 2) { const ask = r.pick(['x', 'y'] as const); return drawn(num(this.id, tier, { x, y, ask }, `What is the ${ask}-coordinate of point P?`, ask === 'x' ? x : y), { ...PLANE, points: [{ x, y, name: 'P' }] }) }
    const ask = r.pick(['x', 'y', 'far'] as const)
    if (ask === 'far') {
      const along = r.pick(['x', 'y'] as const), to = until(() => { const t = r.int(-5, 5), from = along === 'x' ? x : y; return t * from < 0 && Math.abs(t - from) > 2 ? t : null }), q = along === 'x' ? { x: to, y } : { x, y: to }
      return drawn(num(this.id, tier, { x, y, ask, along, to }, 'How many units is it from P to Q?', Math.abs(to - (along === 'x' ? x : y))), { ...PLANE, points: [{ x, y, name: 'P' }, { ...q, name: 'Q' }] })
    }
    return drawn(spot(this.id, tier, { x, y, ask }, `Mark where P lands when it’s flipped over the ${ask}-axis.`, ask === 'x' ? x : -x, ask === 'x' ? -y : y), { ...PLANE, points: [{ x, y, name: 'P' }] })
  },
  steps(p) {
    const x = n(p, 'x'), y = n(p, 'y'), ask = str(p, 'ask'), go = (v: number, more: string, less: string) => `${Math.abs(v)} ${v > 0 ? more : less}`
    if (ask === 'mark') return [say(`The first number is across: ${go(x, 'right', 'left')}.`), end(`The second is up or down: ${go(y, 'up', 'down')}.`, p)]
    if (ask === 'far') {
      const along = str(p, 'along'), to = n(p, 'to'), from = along === 'x' ? x : y, [a, b] = [Math.abs(from), Math.abs(to)]
      return [say(`P is ${pair(x, y)} and Q is ${along === 'x' ? pair(to, y) : pair(x, to)}, so only ${along} changes.`), end(`They’re on opposite sides of 0, ${a} and ${b} from it: ${a} + ${b} = ${a + b}`, p)]
    }
    if (p.tier === 2) return [say(`P is ${go(x, 'right', 'left')} and ${go(y, 'up', 'down')} from the origin, so it’s ${pair(x, y)}.`), end(`The ${ask}-coordinate is the ${ask === 'x' ? 'first' : 'second'} number, ${S(ask === 'x' ? x : y)}.`, p)]
    return [say(`P is ${pair(x, y)}.`), end(`Flipping over the ${ask}-axis keeps ${ask} and changes the sign of ${ask === 'x' ? 'y' : 'x'}: ${ask === 'x' ? pair(x, -y) : pair(-x, y)}`, p)]
  },
  slips(p) {
    const x = n(p, 'x'), y = n(p, 'y'), ask = str(p, 'ask'), at = (a: number, b: number, note: string): Slip => ({ ...slip(a, note), up: F(b) })
    if (ask === 'mark') return [at(y, x, 'Those are swapped. The first number is across, the second is up or down.'), at(-x, y, 'The first number’s sign says left or right: negative is left.'), at(x, -y, 'The second number’s sign says up or down: negative is down.')]
    if (ask === 'far') { const to = n(p, 'to'), from = str(p, 'along') === 'x' ? x : y; return [slip(Math.abs(Math.abs(from) - Math.abs(to)), 'That subtracts the sizes. P and Q are on opposite sides of an axis, so add them.'), slip(-Math.abs(from - to), 'A distance is never negative.')] }
    if (p.tier === 2) { const [v, other] = ask === 'x' ? [x, y] : [y, x]; return [slip(other, `That’s the ${ask === 'x' ? 'y' : 'x'}-coordinate. ${ask === 'x' ? 'x is across.' : 'y is up or down.'}`), slip(-v, `The distance is right, but the sign isn’t: ${ask === 'x' ? 'left of' : 'below'} the origin is negative.`)] }
    return [at(ask === 'x' ? -x : x, ask === 'x' ? y : -y, `That flips it over the other axis. The ${ask}-axis is the one that goes ${ask === 'x' ? 'across' : 'up and down'}.`), at(-x, -y, 'That changes both signs. Only one of them changes.'), at(y, x, 'That swaps the two numbers. A flip changes a sign instead.')]
  },
}

// ---------- 4.09 Estimating square roots ----------

const isSquare = (x: number) => Number.isInteger(Math.sqrt(x))
const under = (x: number) => { let k = 0; while ((k + 1) ** 2 <= x) k++; return k }
/** Tenths in a square root, rounded: √40 is 63 tenths. Whole-number arithmetic only. */
export const rootTenths = (x: number) => { const k = under(100 * x); return (2 * k + 1) ** 2 < 400 * x ? k + 1 : k }

const S409: MathGenerator = {
  id: 'ma.s4.09', v: 1, softTime: [12, 25, 35],
  when: 'Knowing about how big √40 is without a calculator.',
  idea: 'Find the perfect squares on each side. 36 < 40 < 49, so √40 is between 6 and 7. 40 is nearer to 36, so √40 is nearer to 6. To get closer, square a decimal in between and see if it’s over or under: 6.3 × 6.3 = 39.69.',
  gen(r, tier) {
    if (tier === 3) {
      // Every other whole number's root lands in a different half of a space, so the point settles it.
      const x = until(() => { const x = r.int(2, 60), h = (v: number) => under(400 * v); return !isSquare(x) && h(x) !== h(x + 1) && h(x) !== h(x - 1) ? x : null }), k = under(x)
      return drawn(num(this.id, tier, { x }, 'The point is at the square root of a whole number. Which whole number?', x), { kind: 'line', from: k * 10, to: k * 10 + 10, tick: [1, 10], decimal: true, show: [k * 10, k * 10 + 5, k * 10 + 10], root: x })
    }
    const x = until(() => { const x = r.int(2, tier === 1 ? 140 : 130); return !isSquare(x) && (tier === 1 || rootTenths(x) % 10 !== 0) ? x : null }), k = under(x)
    if (tier === 1) return drawn(spot(this.id, tier, { x }, `Mark the whole number closest to √${x}.`, x > k * k + k ? k + 1 : k), { kind: 'line', from: 0, to: 12, tick: [1, 1], show: [0, 2, 4, 6, 8, 10, 12] })
    return drawn(num(this.id, tier, { x }, `√${x} is somewhere on this line. What is it to the nearest tenth, as a decimal?`, scaled(rootTenths(x), 1)), { kind: 'line', from: k * 10, to: k * 10 + 10, tick: [1, 10], decimal: true, show: [k * 10, k * 10 + 10] })
  },
  steps(p) {
    const x = n(p, 'x'), k = under(x), t = (v: number) => S(scaled(v, 1)), sq = (v: number) => S(scaled(v * v, 2))
    const first = say(`${k}² = ${k * k} and ${k + 1}² = ${(k + 1) ** 2}, so √${x} is between ${k} and ${k + 1}.`)
    if (p.tier === 1) { const near = x > k * k + k ? k + 1 : k; return [first, end(`${x} is ${x - k * k} from ${k * k} and ${(k + 1) ** 2 - x} from ${(k + 1) ** 2}, so √${x} is closer to ${near}.`, p)] }
    if (p.tier === 2) {
      const lo = under(100 * x), ans = rootTenths(x), mid = scaled(lo * 10 + 5, 2), midSq = S(scaled((lo * 10 + 5) ** 2, 4))
      return [first, say(`Try tenths: ${t(lo)} × ${t(lo)} = ${sq(lo)} is under ${x}, and ${t(lo + 1)} × ${t(lo + 1)} = ${sq(lo + 1)} is over.`), end(`Halfway, ${S(mid)} × ${S(mid)} = ${midSq}, is ${ans > lo ? 'under' : 'over'} ${x}, so √${x} is closer to ${t(ans)}.`, p)]
    }
    const a = under(100 * x), near = rootTenths(x)
    return [say(`The point is between ${t(a)} and ${t(a + 1)}, closer to ${t(near)}.`), end(`Square that: ${t(near)} × ${t(near)} = ${sq(near)}. The whole number that fits is ${x}.`, p)]
  },
  slips(p) {
    const x = n(p, 'x'), k = under(x)
    if (p.tier === 1) { const near = x > k * k + k ? k + 1 : k; return [slip(near === k ? k + 1 : k, `√${x} is between ${k} and ${k + 1}, but it’s closer to the other one.`)] }
    if (p.tier === 2) { const lo = under(100 * x), ans = rootTenths(x); return [slip(scaled(ans === lo ? lo + 1 : lo, 1), 'Very near. Square the number halfway between the two tenths to see which is closer.'), slip(scaled(x * 5, 1), `That’s half of ${x}. A square root times itself makes the number.`)] }
    return [slip(rootTenths(x) / 1, 'That reads the point without its decimal point. Then square it.'), slip(x + 1, 'One off. Square the number at the point to check.'), slip(x - 1, 'One off. Square the number at the point to check.')]
  },
}

export const PICTURES: readonly MathGenerator[] = [S201, S210, S302, S305, S401, S406, S409]
