// Strand 3: ratios. The number skills are made here; the story skills' frames
// are in stories/. Checkers that never see this code are in check/s3.ts.

import { end, endFraction, frac, fraction, gcd, n, num, S, say, scaled, slip, str, until } from './build.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

// ---------- 3.01 Ratio language and tables ----------

/** Two kinds of thing to compare, and the short name for each. */
const KINDS = [
  ['red beads', 'blue beads', 'red', 'blue'], ['cats', 'dogs', 'cats', 'dogs'], ['forks', 'spoons', 'forks', 'spoons'], ['gray tiles', 'white tiles', 'gray', 'white'],
  ['drums', 'guitars', 'drums', 'guitars'], ['oak trees', 'pine trees', 'oaks', 'pines'], ['short bolts', 'long bolts', 'short', 'long'],
] as const

const S301: MathGenerator = {
  id: 'ma.s3.01', v: 1, softTime: [14, 20, 28],
  when: 'Comparing two amounts, and keeping the comparison the same as they grow.',
  idea: 'A ratio compares two amounts in order: 3 to 5 is not 5 to 3. Multiplying or dividing both numbers by the same thing keeps the ratio the same. Adding the same number to both changes it.',
  gen(r, tier) {
    if (tier < 3 && r.bool()) {
      const [i, a, b] = until(() => {
        const k = r.int(2, tier === 1 ? 5 : 9), a = r.int(2, 9) * k, b = r.int(2, 9) * k
        return a !== b && a % b && b % a ? [r.int(0, KINDS.length - 1), a, b] : null
      })
      // Tier 2 asks for them the other way around from how they're listed.
      const [x, y, xs, ys] = KINDS[i], back = tier === 2 && r.bool(0.7)
      const [top, bottom] = back ? [b, a] : [a, b]
      return fraction(this.id, tier, { ask: 'write', top, bottom, first: back ? ys : xs, second: back ? xs : ys }, `${a} ${x} and ${b} ${y}: what is the ratio of ${back ? ys : xs} to ${back ? xs : ys}, as a fraction in lowest terms?`, frac(top, bottom))
    }
    if (tier === 3 && r.bool()) {
      const [a, b, c, k] = until(() => {
        const a = r.int(1, 7), b = r.int(1, 9), c = r.int(1, 9)
        return new Set([a, b, c]).size === 3 && gcd(gcd(a, b), c) === 1 && c > 1 ? [a, b, c, r.int(3, 12)] : null
      })
      return num(this.id, tier, { ask: 'three', a, b, c, k }, `A ratio of three numbers is ${a} : ${b} : ${c}. If the third number is ${c * k}, what is the second?`, b * k)
    }
    if (tier === 2) {
      // A table whose pairs are related by the same multiplier; each row is some number of the smallest pair.
      const [p, q, i, j, k] = until(() => {
        const p = r.int(2, 5), q = r.int(2, 9), i = r.int(2, 4), j = r.int(2, 6), k = r.int(5, 12)
        return p !== q && gcd(p, q) === 1 && i !== j && j !== k ? [p, q, i, j, k] : null
      })
      return num(this.id, tier, { ask: 'table', a: p * i, b: q * i, c: p * j, d: q * j, x: p * k }, `A ratio table pairs ${p * i} with ${q * i} and ${p * j} with ${q * j}. What does it pair with ${p * k}?`, q * k)
    }
    // Tier 3's multiplier isn't whole until the ratio is simplified: 6 : 9 = 10 : ?.
    const [a, b, i, k] = until(() => {
      const a = r.int(2, 9), b = r.int(2, 9), i = tier === 1 ? 1 : r.int(2, 6), k = r.int(tier === 1 ? 2 : 3, 12)
      return a !== b && gcd(a, b) === 1 && k !== i && (tier === 1 || k % i) ? [a, b, i, k] : null
    })
    return num(this.id, tier, { ask: 'missing', a: a * i, b: b * i, c: a * k }, `${a * i} : ${b * i} = ${a * k} : ?. What number is missing?`, b * k)
  },
  steps(p) {
    const ask = str(p, 'ask')
    if (ask === 'write') {
      const a = n(p, 'top'), b = n(p, 'bottom')
      return [say(`The order counts: ${str(p, 'first')} first, then ${str(p, 'second')}. That’s ${a} to ${b}.`), ...endFraction(`As a fraction it’s ${a}/${b}.`, a, b, p)]
    }
    if (ask === 'three') {
      const b = n(p, 'b'), c = n(p, 'c'), k = n(p, 'k')
      return [say(`The third number went from ${c} to ${c * k}: ${c * k} ÷ ${c} = ${k}, so everything is ${k} times as big.`), end(`The second number is ${k} × ${b} = ${k * b}.`, p)]
    }
    const a = n(p, 'a'), b = n(p, 'b'), x = n(p, ask === 'table' ? 'x' : 'c'), g = gcd(a, b), u = a / g, w = b / g, k = x / u
    return [
      ...(g > 1 ? [say(`Simplify the pair first: ${a} : ${b} is ${u} : ${w}, dividing both by ${g}.`)] : []),
      say(`${u} was multiplied by ${k} to make ${x}, since ${u} × ${k} = ${x}.`),
      end(`Do the same to the other number: ${w} × ${k} = ${S(w * k)}.`, p),
    ]
  },
  slips(p) {
    const ask = str(p, 'ask')
    if (ask === 'write') {
      const a = n(p, 'top'), b = n(p, 'bottom')
      return [slip(frac(b, a), `That’s the other way around. The question puts ${str(p, 'first')} first.`), slip(frac(a, a + b), 'That compares one kind with everything. The ratio compares the two kinds.')]
    }
    if (ask === 'three') return [slip(n(p, 'a') * n(p, 'k'), 'That’s the first number. The question asks for the second.'), slip(n(p, 'c') * n(p, 'k') + n(p, 'b') - n(p, 'c'), 'That adds the same amount to each. A ratio grows by multiplying.')]
    const a = n(p, 'a'), b = n(p, 'b'), x = n(p, ask === 'table' ? 'x' : 'c')
    return [slip(b + x - a, 'That adds the same amount to both numbers. A ratio grows by multiplying.'), slip(frac(x * a, b), 'That uses the pair the other way around.')]
  },
}

// ---------- 3.04 Solving proportions ----------

const S304: MathGenerator = {
  id: 'ma.s3.04', v: 1, softTime: [14, 25, 35],
  when: 'Finding the missing number when two ratios are equal.',
  idea: 'A proportion says two ratios are equal. If one bottom is a whole number of times the other, multiply the top by the same number. If not, cross multiply: each top times the other bottom gives the same answer. Then divide to get x alone.',
  gen(r, tier) {
    // a/b = c/d with one of the four missing.
    const [a, b, c, d, at] = until(() => {
      const a = r.int(2, tier === 1 ? 9 : 15), b = r.int(2, tier === 1 ? 12 : 15), at = r.pick(tier === 1 ? ['c'] : ['a', 'b', 'c', 'd'] as const)
      if (a === b) return null
      if (tier === 1) { const k = r.int(2, 9); return gcd(a, b) === 1 ? [a, b, a * k, b * k, at] : null }
      if (a % b === 0 || b % a === 0) return null
      // The answer is whole at tier 2 and ends after one or two places at tier 3; neither ratio is a whole number of times the other.
      const other = r.int(3, tier === 2 ? 40 : 20), top = at === 'a' || at === 'c'
      const x = (top ? a * other : b * other) / (top ? b : a), hundred = Math.round(x * 100)
      if (Math.abs(x * 100 - hundred) > 1e-9 || other % (top ? b : a) === 0 || x < 2) return null
      if ((tier === 2) !== Number.isInteger(x) || hundred % (tier === 3 && r.bool(0.8) ? 10 : 1)) return null
      return top ? [a, b, 0, other, at === 'a' ? 'a' : 'c'] : [a, b, other, 0, at === 'b' ? 'b' : 'd']
    })
    // The missing one is always worked out from the known ratio a/b and the other number.
    const top = at === 'a' || at === 'c', known = top ? d : c, first = at === 'a' || at === 'b', v = tier === 1 ? c * 100 : (100 * (top ? a : b) * known) / (top ? b : a)
    const other = top ? `x/${known}` : `${known}/x`, given = `${a}/${b}`, flip = tier === 1 ? r.bool() : first
    return num(this.id, tier, { a, b, known, top: top ? 1 : 0, v }, `Solve for x: ${flip ? `${other} = ${given}` : `${given} = ${other}`}${v % 100 ? ', as a decimal' : ''}`, scaled(v, 2))
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), k = n(p, 'known'), top = n(p, 'top') === 1, v = S(scaled(n(p, 'v'), 2))
    const [from, to] = top ? [b, a] : [a, b]
    if (k % from === 0) {
      return [say(`${from} × ${k / from} = ${k}, so the ${top ? 'bottom' : 'top'} was multiplied by ${k / from}.`), end(`Do the same to the ${top ? 'top' : 'bottom'}: ${to} × ${k / from} = ${v}, so x is ${v}.`, p)]
    }
    return [
      say(`Cross multiply. The products are equal, so ${from} times x is the same as ${to} times ${k}.`),
      say(`${to} × ${k} = ${S(to * k)}.`),
      end(`Divide by ${from} to get x alone: ${S(to * k)} ÷ ${from} = ${v}.`, p),
    ]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b'), k = n(p, 'known'), [from, to] = n(p, 'top') === 1 ? [b, a] : [a, b]
    return [
      slip(k + to - from, 'That adds the same amount to the top and the bottom. Equal ratios multiply.'), slip(frac(from * k, to), 'That uses the known ratio upside down.'),
      slip(to * k, `That’s the cross product. Divide it by ${from} to get x alone.`),
    ]
  },
}

// ---------- 3.07 Converting units ----------

/** One big unit is `by` small ones. */
const UNITS: readonly (readonly [big: string, small: string, by: number])[] = [
  ['feet', 'inches', 12], ['yards', 'feet', 3], ['meters', 'centimeters', 100], ['kilometers', 'meters', 1000], ['centimeters', 'millimeters', 10],
  ['kilograms', 'grams', 1000], ['pounds', 'ounces', 16], ['liters', 'milliliters', 1000], ['gallons', 'quarts', 4], ['hours', 'minutes', 60], ['minutes', 'seconds', 60], ['days', 'hours', 24],
]
/** Speeds a person can picture: a number of `from`, times `top` over `bottom`, is a number of `to`. */
const RATES: readonly (readonly [from: string, to: string, top: number, bottom: number, multiples: number, why: string])[] = [
  ['kilometers per hour', 'meters per second', 1000, 3600, 18, 'A kilometer is 1,000 meters and an hour is 3,600 seconds.'],
  ['meters per second', 'kilometers per hour', 3600, 1000, 5, 'An hour is 3,600 seconds and a kilometer is 1,000 meters.'],
  ['feet per second', 'feet per minute', 60, 1, 1, 'A minute is 60 seconds, so it goes 60 times as far in one.'],
  ['meters per minute', 'meters per hour', 60, 1, 1, 'An hour is 60 minutes, so it goes 60 times as far in one.'],
  ['inches per minute', 'feet per hour', 60, 12, 1, 'An hour is 60 minutes, and 12 inches make a foot.'],
  ['liters per minute', 'liters per hour', 60, 1, 1, 'An hour is 60 minutes, so 60 times as much flows in one.'],
]

const S307: MathGenerator = {
  id: 'ma.s3.07', v: 1, softTime: [12, 18, 35],
  when: 'Saying the same measurement in another unit.',
  idea: 'Going to a smaller unit takes more of them, so multiply. Going to a bigger unit takes fewer, so divide. With a rate like miles per hour, change one unit at a time. Square units change by the number times itself.',
  gen(r, tier) {
    if (tier === 3 && r.bool(0.65)) {
      const i = r.int(0, RATES.length - 1), [from, to, , , m] = RATES[i], x = m * r.int(m === 1 ? 4 : 1, m === 18 ? 7 : m === 5 ? 9 : 45), v = (x * RATES[i][2]) / RATES[i][3]
      return num(this.id, tier, { ask: 'rate', i, x, v }, `Change ${x} ${from} to ${to}.`, v)
    }
    if (tier === 3) {
      const i = r.pick([0, 1, 2, 4]), [big, small, by] = UNITS[i], x = r.int(2, 9), down = r.bool(0.6)
      return down ? num(this.id, tier, { ask: 'square', i, x, down: 1 }, `How many square ${small} are in ${x} square ${big}?`, x * by * by)
        : num(this.id, tier, { ask: 'square', i, x, down: 0 }, `How many square ${big} are in ${S(x * by * by)} square ${small}?`, x)
    }
    const i = r.int(0, UNITS.length - 1), [big, small, by] = UNITS[i]
    if (tier === 1) {
      const x = r.int(2, 12)
      return r.bool(0.6) ? num(this.id, tier, { ask: 'down', i, x: x * 100 }, `How many ${small} are in ${x} ${big}?`, x * by)
        : num(this.id, tier, { ask: 'up', i, x: x * 100 }, `How many ${big} are in ${S(x * by)} ${small}?`, x)
    }
    // Two units together ("3 feet 5 inches"), or a part of a unit.
    if ([0, 6, 9, 10, 11].includes(i) && r.bool()) {
      const x = r.int(2, 9), y = r.int(1, by - 1)
      return num(this.id, tier, { ask: 'both', i, x, y }, `How many ${small} are in ${x} ${big} and ${y} ${y === 1 ? singular(small) : small}?`, x * by + y)
    }
    const x = until(() => { const x = r.int(105, 990); return x % 100 && (by === 3 ? x % 50 : x * by % 100) === 0 ? x : null })
    return r.bool() ? num(this.id, tier, { ask: 'down', i, x }, `How many ${small} are in ${S(scaled(x, 2))} ${big}${(x * by) % 100 ? ', as a decimal' : ''}?`, scaled(x * by, 2))
      : num(this.id, tier, { ask: 'up', i, x }, `How many ${big} are in ${S(scaled(x * by, 2))} ${small}, as a decimal?`, scaled(x, 2))
  },
  steps(p) {
    const ask = str(p, 'ask'), i = n(p, 'i'), x = n(p, 'x')
    if (ask === 'rate') {
      const [, , top, bottom, , why] = RATES[i], v = n(p, 'v')
      return [say(why), ...(bottom === 1 ? [] : [say(`So multiply by ${S(top)} and divide by ${S(bottom)}: ${x} × ${S(top)} = ${S(x * top)}.`)]), end(bottom === 1 ? `${x} × ${top} = ${S(v)}.` : `${S(x * top)} ÷ ${S(bottom)} = ${S(v)}.`, p)]
    }
    const [big, small, by] = UNITS[i], fact = `There are ${S(by)} ${small} in 1 ${singular(big)}`
    if (ask === 'square') {
      const sq = `1 square ${singular(big)} is ${S(by)} by ${S(by)} ${small}, which is ${S(by)} × ${S(by)} = ${S(by * by)} square ${small}.`
      return [say(sq), end(n(p, 'down') ? `${x} × ${S(by * by)} = ${S(x * by * by)}.` : `Going to the bigger unit divides: ${S(x * by * by)} ÷ ${S(by * by)} = ${x}.`, p)]
    }
    if (ask === 'both') return [say(`${fact}, so ${x} ${big} is ${x} × ${by} = ${x * by} ${small}.`), end(`Add the rest: ${x * by} + ${n(p, 'y')} = ${x * by + n(p, 'y')}.`, p)]
    const q = S(scaled(x, 2)), m = S(scaled(x * by, 2))
    return ask === 'down' ? [say(`${fact}, and going to a smaller unit takes more of them, so multiply.`), end(`${q} × ${S(by)} = ${m}.`, p)]
      : [say(`${fact}, and going to a bigger unit takes fewer of them, so divide.`), end(`${m} ÷ ${S(by)} = ${q}.`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), i = n(p, 'i'), x = n(p, 'x')
    if (ask === 'rate') { const [, , top, bottom] = RATES[i]; return [slip(frac(x * bottom, top), 'That goes the wrong way: it multiplies where it should divide.'), slip(x * top, 'That changes only one of the two units.'), ...(bottom === 1 ? [slip(frac(x, 60), 'That divides by 60. In a longer time there’s more, so multiply.')] : [])] }
    const by = UNITS[i][2]
    if (ask === 'square') return [slip(n(p, 'down') ? x * by : x * by, `That uses ${S(by)} once. A square unit changes in both directions, so use it twice.`)]
    if (ask === 'both') return [slip(Number(`${x}${n(p, 'y')}`), `That writes the two numbers side by side. 1 ${singular(UNITS[i][0])} is ${by} ${UNITS[i][1]}.`), slip(x + n(p, 'y'), 'That adds two different units. Change one of them first.'), slip(x * by, `That leaves out the last ${n(p, 'y')}.`)]
    return ask === 'down' ? [slip(frac(x, 100 * by), 'That divides. A smaller unit takes more of them, so multiply.'), slip(scaled(x + 100 * by, 2), 'That adds. Changing units multiplies or divides.')]
      : [slip(frac(x * by * by, 100), 'That multiplies. A bigger unit takes fewer of them, so divide.'), ...(by === 60 ? [slip(frac(x * by, 10_000), 'That divides by 100. There are 60 in one, not 100.')] : [])]
  },
}
const singular = (unit: string): string => (unit === 'feet' ? 'foot' : unit === 'inches' ? 'inch' : unit.replace(/s$/, ''))

// ---------- the story skills ----------

const S303 = storySkill({
  id: 'ma.s3.03', v: 1, softTime: [22, 32, 45],
  when: 'Finding what one of something costs or does, and using it to compare.',
  idea: 'A unit rate is for one: one pound, one minute, one mile. Divide the total by how many there are. Once you know what one is, multiply for any other number, or compare two deals fairly even when the sizes are different.',
})
const S306 = storySkill({
  id: 'ma.s3.06', v: 1, softTime: [22, 30, 45],
  when: 'Going between a drawing, a map or a model and the real thing.',
  idea: 'A scale says what one unit on the drawing stands for in real life. From the drawing to real life, multiply by it. From real life to the drawing, divide by it. Every length changes by the same number, so an area changes by that number twice.',
})
const S308 = storySkill({
  id: 'ma.s3.08', v: 1, softTime: [25, 35, 50],
  when: 'Finding how many of each kind there are from a ratio.',
  idea: 'A ratio like 2 to 3 compares two parts, so the whole is 2 + 3 = 5 equal parts. Find what one part is by dividing the number you know by how many parts it covers. Then multiply to get the parts you want.',
})
const S309 = storySkill({
  id: 'ma.s3.09', v: 1, softTime: [20, 35, 55],
  when: 'Working out how far, how fast or how long.',
  idea: 'Distance is speed times time. So speed is distance divided by time, and time is distance divided by speed. The units have to match: with a speed in miles per hour, the time has to be in hours. When the speed changes, do each part on its own.',
})
const S310 = storySkill({
  id: 'ma.s3.10', v: 1, softTime: [40, 50, 70],
  when: 'Putting together two things with different prices or strengths.',
  idea: 'Keep track of the thing that adds up: the dollars, or the amount of juice, salt or dye. Find it in each part, add those, and divide by the whole amount. The answer is always between the two you started with, closer to the one there’s more of.',
})

export const S3: readonly MathGenerator[] = [S301, S303, S304, S306, S307, S308, S309, S310]
