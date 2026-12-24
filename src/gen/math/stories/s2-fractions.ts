// 2.12 Fraction word problems.

import { fadd, fcmp, fdiv, fmul, fsub, showFrac } from '../../frac.ts'
import { at, fr, lowest, mx, parts, Q, S, times, type Frac, type Frame, type Rng, type Tier } from './kit.ts'

/** "3/4 mile", "2 1/2 miles". */
const unit = (x: Frac, one: string, many = `${one}s`) => `${mx(x)} ${fcmp(x, Q(1)) > 0 ? many : one}`
const cup = (x: Frac) => unit(x, 'cup')
const isWhole = (f: Frac) => f.q === 1n
/** A proper fraction in lowest terms with one of these bottoms. */
function part(r: Rng, bottoms: readonly number[]): [number, number] {
  for (;;) { const b = r.pick(bottoms), a = r.int(1, b - 1); if (Q(a, b).q === BigInt(b)) return [a, b] }
}
const f = (v: Record<string, unknown>, a: string, b: string): Frac => Q(v[a] as number, v[b] as number)

/** Two amounts to add or compare, as tops and bottoms: under 1 at tier 1, then mixed numbers that need regrouping. */
const EASY = [2, 3, 4, 6], WIDE = [2, 3, 4, 5, 6, 8, 10]
function two(bottoms: (t: Tier) => readonly number[], whole: (t: Tier) => [number, number], ok: (x: Frac, y: Frac, t: Tier) => boolean): Frame['pick'] {
  return (r, t) => {
    const [a, b] = part(r, bottoms(t)), [c, d] = part(r, bottoms(t)), [lo, hi] = whole(t)
    const v = { a: a + b * r.int(lo, hi), b, c: c + d * r.int(lo, hi), d }
    return b !== d && ok(Q(v.a, v.b), Q(v.c, v.d), t) ? v : null
  }
}
const bigger = (x: Frac, y: Frac) => fcmp(x, y) > 0

/** Lines for x + y or x − y, over the bottom they share. */
function combine(x: Frac, y: Frac, op: '+' | '−'): string {
  const q = Number(x.q), k = Number(y.q)
  let m = q; while (m % k) m += q
  const up = (z: Frac) => `${S(Number(z.p) * (m / Number(z.q)))}/${m}`, v = op === '+' ? fadd(x, y) : fsub(x, y)
  return `Over ${m}, that’s ${up(x)} ${op} ${up(y)} = ${mx(v)}.`
}
const HARDER = 'That adds the tops and the bottoms. Write both over the same bottom number first.'
const across = (v: Record<string, unknown>) => Q((v.a as number) + (v.c as number), (v.b as number) + (v.d as number))

/** p/q of a whole amount n that it divides into. */
const some = (bottoms: readonly number[], n: (r: Rng, t: Tier) => number): Frame['pick'] => (r, t) => {
  const [a, b] = part(r, bottoms), total = n(r, t)
  return total % b === 0 && total / b > 1 ? { a, b, n: total } : null
}
const ofLines = (a: number, b: number, n: number, unit = '') => [`Split ${S(n)} into ${b} equal parts: ${S(n)} ÷ ${b} = ${S(n / b)}.`, `Take ${a} of them: ${a} × ${S(n / b)} = ${S((a * n) / b)}${unit}.`]

export const S212: Frame[] = [
  // ----- adding and comparing amounts -----
  fr('hike', '12', two((t) => at(t, EASY, WIDE, WIDE), (t) => at(t, [0, 1], [1, 4], [1, 4]), () => true),
    (v) => `${v.who} hikes ${unit(f(v, 'a', 'b'), 'mile')} in the morning and ${unit(f(v, 'c', 'd'), 'mile')} in the afternoon.`,
    (v) => `How many miles is that in all${lowest(fadd(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'); return parts(fadd(x, y), [`“In all” puts the two walks together, so add ${mx(x)} and ${mx(y)}.`, combine(x, y, '+')], [[across(v), HARDER], [bigger(x, y) ? fsub(x, y) : fsub(y, x), 'That’s the difference between the walks. The question asks for both together.']]) }),
  fr('smoothie', '12', two((t) => at(t, EASY, WIDE, WIDE), () => [0, 0], () => true),
    (v) => `A smoothie recipe calls for ${mx(f(v, 'a', 'b'))} cup of yogurt and ${mx(f(v, 'c', 'd'))} cup of juice.`,
    (v) => `How many cups of yogurt and juice is that together${lowest(fadd(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'); return parts(fadd(x, y), [`They go into the same smoothie, so add ${mx(x)} and ${mx(y)}.`, combine(x, y, '+')], [[across(v), HARDER], [fmul(x, y), 'That multiplies the two amounts. Putting them together adds.']]) }),
  fr('boards', '12', two((t) => at(t, [2, 4, 8], [2, 4, 8, 16], [4, 8, 16]), (t) => at(t, [0, 0], [0, 1], [0, 1]), () => true),
    (v) => `${v.who} glues a board that is ${unit(f(v, 'a', 'b'), 'inch', 'inches')} thick onto a board that is ${unit(f(v, 'c', 'd'), 'inch', 'inches')} thick.`,
    (v) => `How thick are the two boards together, in inches${lowest(fadd(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'); return parts(fadd(x, y), [`One board sits on top of the other, so add ${mx(x)} and ${mx(y)}.`, combine(x, y, '+')], [[across(v), HARDER], [bigger(x, y) ? fsub(x, y) : fsub(y, x), 'That’s how much thicker one board is than the other.']]) }),
  fr('flour', '12', two((t) => at(t, EASY, WIDE, WIDE), (t) => at(t, [0, 1], [1, 4], [1, 4]), (x, y) => bigger(x, y)),
    (v) => `A bread recipe needs ${cup(f(v, 'a', 'b'))} of flour. ${v.who} has only ${cup(f(v, 'c', 'd'))}.`,
    (v) => `How many more cups of flour does ${v.who} need${lowest(fsub(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'); return parts(fsub(x, y), [`“How many more” is the gap between them, so subtract: ${mx(x)} − ${mx(y)}.`, combine(x, y, '−')], [[fadd(x, y), 'That adds the two amounts. The question asks for the gap between them.']]) }),
  fr('wire', '12', two((t) => at(t, EASY, WIDE, WIDE), (t) => at(t, [0, 2], [1, 6], [1, 6]), (x, y) => bigger(x, y) && bigger(x, Q(1))),
    (v) => `A wire is ${mx(f(v, 'a', 'b'))} feet long. ${v.who} cuts off a piece that is ${unit(f(v, 'c', 'd'), 'foot', 'feet')} long.`,
    (v) => `How many feet of the wire are left${lowest(fsub(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'); return parts(fsub(x, y), [`Cutting takes a piece away, so subtract: ${mx(x)} − ${mx(y)}.`, combine(x, y, '−')], [[fadd(x, y), 'That adds the piece that was cut off.'], [y, 'That’s the piece that was cut off, not what’s left.']]) }),
  fr('runners', '12', two((t) => at(t, EASY, WIDE, WIDE), (t) => at(t, [1, 1], [2, 5], [2, 5]), (x, y) => bigger(x, y)),
    (v) => `${v.who} runs ${mx(f(v, 'a', 'b'))} miles. ${v.pal} runs ${mx(f(v, 'c', 'd'))} miles.`,
    (v) => `How many miles farther does ${v.who} run than ${v.pal}${lowest(fsub(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'); return parts(fsub(x, y), [`“Farther than” compares the two runs, so subtract: ${mx(x)} − ${mx(y)}.`, combine(x, y, '−')], [[fadd(x, y), 'That’s both runs together. The question compares them.']]) }),
  fr('reading', '23', two(() => [3, 4, 5, 6, 8], () => [0, 0], (x, y) => fcmp(fadd(x, y), Q(1)) < 0),
    (v) => `${v.who} reads ${mx(f(v, 'a', 'b'))} of a book on Monday and ${mx(f(v, 'c', 'd'))} of the same book on Tuesday.`,
    (v) => `What part of the book is left${lowest(fsub(Q(1), fadd(f(v, 'a', 'b'), f(v, 'c', 'd'))))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fadd(x, y); return parts(fsub(Q(1), z), [`Both parts are of the whole book, so add them to see how much is read.`, combine(x, y, '+'), `The whole book is 1, so what’s left is 1 − ${mx(z)} = ${mx(fsub(Q(1), z))}.`], [[z, 'That’s how much has been read, not what’s left.'], [fsub(Q(1), x), 'That leaves out Tuesday.'], [fmul(fsub(Q(1), x), fsub(Q(1), y)), 'That takes Tuesday’s part of what was left. It says it’s part of the same book.']]) },
    [18, 42, (x) => `The book has ${x} chapters.`]),
  fr('garden', '23', two(() => [3, 4, 5, 6, 8, 10], () => [0, 0], (x, y) => fcmp(fadd(x, y), Q(1)) < 0),
    (v) => `Beans fill ${mx(f(v, 'a', 'b'))} of a garden and peppers fill ${mx(f(v, 'c', 'd'))} of it. Tomatoes fill the rest.`,
    (v) => `What part of the garden is tomatoes${lowest(fsub(Q(1), fadd(f(v, 'a', 'b'), f(v, 'c', 'd'))))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fadd(x, y); return parts(fsub(Q(1), z), ['The three parts make the whole garden, so add the two that are given.', combine(x, y, '+'), `The rest of the garden is 1 − ${mx(z)} = ${mx(fsub(Q(1), z))}.`], [[z, 'That’s the beans and the peppers. Tomatoes are the rest.'], [fsub(Q(1), x), 'That leaves out the peppers.']]) },
    [12, 30, (x) => `The garden is ${x} feet long.`]),

  // ----- a part of an amount -----
  fr('band', '12', some([3, 4, 5, 6, 8], (r, t) => r.int(3, t === 1 ? 7 : 24) * 4),
    (v) => `A music camp has ${v.n} students, and ${v.a}/${v.b} of them play the piano.`,
    () => 'How many of the students play the piano?',
    (v) => parts(Q((v.a * v.n) / v.b), ofLines(v.a, v.b, v.n), [[v.n / v.b, `That’s 1/${v.b} of the students. The question needs ${v.a}/${v.b}.`], [v.n - (v.a * v.n) / v.b, 'That’s how many don’t play it.']])),
  fr('intro', '12', (r, t) => { const [a, b] = part(r, [5, 6, 8, 10, 12, 15]), n = r.int(12, t === 1 ? 24 : 30) * 10; return 3 * a < b && n % b === 0 && (t === 1) === (a === 1) ? { a, b, n } : null },
    (v) => `A song is ${v.n} seconds long. The part before the singing starts is ${v.a}/${v.b} of the song.`,
    () => 'How many seconds go by before the singing starts?',
    (v) => parts(Q((v.a * v.n) / v.b), ofLines(v.a, v.b, v.n), [[v.n / v.b, `That’s 1/${v.b} of the song. The question needs ${v.a}/${v.b}.`], [v.n - (v.a * v.n) / v.b, 'That’s the rest of the song, after the singing starts.']])),
  fr('watertank', '12', some([3, 4, 5, 6, 8], (r, t) => r.int(3, t === 1 ? 10 : 30) * 12),
    (v) => `A tank holds ${v.n} gallons of water. ${v.who} uses ${v.a}/${v.b} of the water on a garden.`,
    () => 'How many gallons of water are left?',
    (v) => parts(Q(v.n - (v.a * v.n) / v.b), [`What’s used and what’s left make the whole tank, so 1 − ${v.a}/${v.b} = ${mx(Q(v.b - v.a, v.b))} of it is left.`, `1/${v.b} of it is ${v.n} ÷ ${v.b} = ${v.n / v.b} gallons.`, `So what’s left is ${v.b - v.a} × ${v.n / v.b} = ${((v.b - v.a) * v.n) / v.b}.`], [[(v.a * v.n) / v.b, 'That’s how much is used, not how much is left.'], [v.n / v.b, `That’s just 1/${v.b} of the water.`]])),
  fr('bikeshop', '12', some([3, 4, 5, 6, 8], (r, t) => r.int(4, t === 1 ? 10 : 30) * (t === 1 ? 5 : 6)),
    (v) => `A bike shop starts the month with ${v.n} bikes and sells ${v.a}/${v.b} of them.`,
    () => 'How many bikes are not sold?',
    (v) => parts(Q(v.n - (v.a * v.n) / v.b), [`Find how many are sold. 1/${v.b} of them is ${v.n} ÷ ${v.b} = ${v.n / v.b}, so ${v.a}/${v.b} is ${v.a} × ${v.n / v.b} = ${(v.a * v.n) / v.b}.`, `The rest aren’t sold: ${v.n} − ${(v.a * v.n) / v.b} = ${v.n - (v.a * v.n) / v.b}.`], [[(v.a * v.n) / v.b, 'That’s how many are sold. The question asks for the others.'], [v.n / v.b, `That’s just 1/${v.b} of the bikes.`]])),
  fr('drone', '23', (r) => { const [a, b] = part(r, [3, 4, 5, 8]), u = r.int(9, 35); return a > 1 ? { a, b, s: a * u } : null },
    (v) => `${v.who} has saved $${v.s} for a drone. That is ${v.a}/${v.b} of its price.`,
    () => 'What does the drone cost, in dollars?',
    (v) => parts(Q((v.s / v.a) * v.b), [`$${v.s} is ${v.a} of the ${v.b} equal parts of the price, so one part is ${v.s} ÷ ${v.a} = ${v.s / v.a}.`, `The whole price is all ${v.b} parts: ${v.b} × ${v.s / v.a} = ${(v.b * v.s) / v.a}.`], [[Q(v.a * v.s, v.b), `That takes ${v.a}/${v.b} of the money saved. The money saved is ${v.a}/${v.b} of the price.`], [(v.s / v.a) * v.b - v.s, 'That’s how much is still missing. The question asks for the whole price.']]),
    [15, 35, (x) => `The drone flies for ${x} minutes on a charge.`]),
  fr('pagesread', '23', (r) => { const [a, b] = part(r, [3, 4, 5, 6, 8]), u = r.int(14, 48); return a > 1 ? { a, b, s: a * u } : null },
    (v) => `${v.who} has read ${v.s} pages of a book, which is ${v.a}/${v.b} of the whole book.`,
    () => 'How many pages are in the book?',
    (v) => parts(Q((v.s / v.a) * v.b), [`${v.s} pages are ${v.a} of the ${v.b} equal parts of the book, so one part is ${v.s} ÷ ${v.a} = ${v.s / v.a} pages.`, `The book is all ${v.b} parts: ${v.b} × ${v.s / v.a} = ${(v.b * v.s) / v.a}.`], [[Q(v.a * v.s, v.b), `That takes ${v.a}/${v.b} of the pages read. Those pages are ${v.a}/${v.b} of the book.`], [(v.s / v.a) * v.b - v.s, 'That’s how many pages are left to read.']]),
    [4, 12, (x) => `Reading that much took ${x} days.`]),

  // ----- a part of a part -----
  fr('sugar', '12', (r, t) => { const [a, b] = part(r, at(t, [2, 3, 4], [2, 3, 4, 8], [2, 3, 4])), [c, d] = part(r, at(t, [2, 3], [2, 3, 4], [2, 3])); return { a: a + b * (t === 1 ? 0 : r.int(1, 3)), b, c, d } },
    (v) => `A muffin recipe uses ${cup(f(v, 'a', 'b'))} of sugar. ${v.who} makes only ${v.c}/${v.d} of the recipe.`,
    (v) => `How many cups of sugar does ${v.who} need${lowest(fmul(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fmul(x, y); return parts(z, [`Making ${mx(y)} of the recipe takes ${mx(y)} of the sugar, and “of” multiplies.`, `${showFrac(y)} × ${showFrac(x)} = ${mx(z)}.`], [[fdiv(x, y), 'That divides, which makes more than a full recipe’s sugar. It’s only part of the recipe.'], [fsub(x, y), 'That subtracts. A part of an amount multiplies.']]) }),
  fr('herbs', '23', (r) => { const [a, b] = part(r, [2, 3, 4, 5, 6]), [c, d] = part(r, [2, 3, 4, 5]); return { a, b, c, d } },
    (v) => `${v.a}/${v.b} of a garden is planted. Herbs grow in ${v.c}/${v.d} of the planted part.`,
    (v) => `What part of the whole garden is herbs${lowest(fmul(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fmul(x, y); return parts(z, ['The herbs are a part of a part, and “of” multiplies.', `${showFrac(y)} × ${showFrac(x)} = ${showFrac(z)}.`], [[y, 'That’s the herbs’ part of the planted area, not of the whole garden.'], [fsub(x, y), 'That subtracts. A part of a part multiplies.'], [fadd(x, y), 'That adds. A part of a part multiplies.']]) },
    [6, 18, (x) => `The garden is ${x} feet wide.`]),
  fr('lawn', '12', (r, t) => { const [a, b] = part(r, at(t, [2, 3, 4], [3, 4, 5, 8], [3, 4, 5])), [c, d] = part(r, at(t, [2, 3, 4], [3, 4, 5], [3, 4, 5])); return { a, b, c, d } },
    (v) => `A lawn covers ${v.a}/${v.b} acre. Before it rains, ${v.who} mows ${v.c}/${v.d} of the lawn.`,
    (v) => `How many acres does ${v.who} mow${lowest(fmul(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fmul(x, y); return parts(z, [`The part mowed is ${showFrac(y)} of the lawn, and a part “of” something multiplies.`, `${showFrac(y)} × ${showFrac(x)} = ${showFrac(z)}.`], [[y, 'That’s the part of the lawn, not the acres.'], [fsub(x, y), 'That subtracts. A part of an amount multiplies.'], [fsub(x, z), 'That’s what’s left to mow.']]) }),
  fr('panel', '23', (r) => { const [a, b] = part(r, [2, 3, 4]), [c, d] = part(r, [2, 3, 4, 5]); return { a: a + b * r.int(1, 3), b, c, d } },
    (v) => `${v.who} cuts a rectangle of wood that is ${mx(f(v, 'a', 'b'))} feet long and ${v.c}/${v.d} foot wide.`,
    (v) => `What is its area, in square feet${lowest(fmul(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fmul(x, y); return parts(z, ['The area of a rectangle is its length times its width.', `Write the length as one fraction: ${mx(x)} = ${showFrac(x)}.`, `${showFrac(x)} × ${showFrac(y)} = ${mx(z)}.`], [[fadd(x, y), 'That adds the two sides. Area multiplies them.'], [times(fadd(x, y), 2), 'That’s the distance around it. Area is the length times the width.']]) },
    [2, 9, (x) => `The wood costs $${x} a foot.`]),

  // ----- how many fit, and equal shares -----
  fr('pitcher', '12', (r, t) => { const [a, b] = part(r, at(t, [2, 3, 4], [3, 4, 5, 8], [4])), k = r.int(4, t === 1 ? 12 : 20), n = (k * a) / b; return Number.isInteger(n) && n > 1 && a > (t === 1 ? 0 : 1) ? { a, b, n } : null },
    (v) => `A pitcher holds ${v.n} cups of iced tea. ${v.who} pours ${v.a}/${v.b} cup into each glass.`,
    () => 'How many glasses can be poured from the pitcher?',
    (v) => parts(Q((v.n * v.b) / v.a), [`The question is how many groups of ${v.a}/${v.b} are in ${v.n}, so divide: ${v.n} ÷ ${v.a}/${v.b}.`, `Dividing by a fraction multiplies by it upside down: ${v.n} × ${v.b}/${v.a} = ${(v.n * v.b) / v.a}.`], [[Q(v.n * v.a, v.b), `That takes ${v.a}/${v.b} of ${v.n}. The question asks how many groups of ${v.a}/${v.b} fit in it.`], ...(v.a > 1 ? [[v.n * v.b, `That’s how many pours of 1/${v.b} cup there are.`] as [number, string]] : [])])),
  fr('rope', '12', (r, t) => { const [a, b] = part(r, at(t, [2, 3, 4], [3, 4, 5, 8], [4])), k = r.int(5, t === 1 ? 16 : 30), n = (k * a) / b; return Number.isInteger(n) && n > 2 && a > (t === 1 ? 0 : 1) ? { a, b, n } : null },
    (v) => `${v.who} has ${v.n} feet of rope and cuts all of it into pieces that are each ${v.a}/${v.b} foot long.`,
    () => 'How many pieces are there?',
    (v) => parts(Q((v.n * v.b) / v.a), [`Count how many lengths of ${v.a}/${v.b} foot fit in ${v.n} feet, so divide: ${v.n} ÷ ${v.a}/${v.b}.`, `Dividing by a fraction multiplies by it upside down: ${v.n} × ${v.b}/${v.a} = ${(v.n * v.b) / v.a}.`], [[Q(v.n * v.a, v.b), 'That multiplies. Pieces shorter than a foot mean there are more pieces than feet.'], ...(v.a > 1 ? [[v.n * v.b, `That’s how many pieces of 1/${v.b} foot there are.`] as [number, string]] : [])])),
  fr('scanner', '23', (r) => { const [a, b] = part(r, [3, 4, 5, 6, 8]), k = r.int(12, 48), n = (k * a) / b; return Number.isInteger(n) && a > 1 && n > 5 ? { a, b, n } : null },
    (v) => `An old scanner takes ${v.a}/${v.b} minute to scan one page.`,
    (v) => `How many pages can it scan in ${v.n} minutes?`,
    (v) => parts(Q((v.n * v.b) / v.a), [`See how many times ${v.a}/${v.b} minute fits in ${v.n} minutes, so divide: ${v.n} ÷ ${v.a}/${v.b}.`, `Dividing by a fraction multiplies by it upside down: ${v.n} × ${v.b}/${v.a} = ${(v.n * v.b) / v.a}.`], [[Q(v.n * v.a, v.b), 'That multiplies. A page takes less than a minute, so there are more pages than minutes.'], [v.n * v.b, `That’s the count if a page took 1/${v.b} minute.`]]),
    [4, 9, (x) => `The scanner is ${x} years old.`]),
  fr('pace', '23', (r) => { const [a, b] = part(r, [2, 3, 4]), [c, d] = part(r, [2, 3, 4]), v = { a: a + b * r.int(0, 2), b, c, d }, z = fdiv(Q(v.a, b), Q(c, d)); return fcmp(z, Q(2)) >= 0 && fcmp(z, Q(4)) <= 0 ? v : null },
    (v) => `${v.who} walks ${unit(f(v, 'a', 'b'), 'mile')} in ${v.c}/${v.d} hour without stopping.`,
    (v) => `At that speed, how many miles does ${v.who} walk in one hour${lowest(fdiv(f(v, 'a', 'b'), f(v, 'c', 'd')))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fdiv(x, y); return parts(z, ['Miles in one hour is miles divided by hours.', `${showFrac(x)} ÷ ${showFrac(y)} = ${showFrac(x)} × ${v.d}/${v.c}.`, `That comes to ${mx(z)}.`], [[fmul(x, y), 'That multiplies, which gives fewer miles in a whole hour than in part of one.'], [fdiv(y, x), 'That’s hours for each mile. The question asks for miles in each hour.']]) },
    [6, 14, (x) => `The path is ${x} feet wide.`]),
  fr('trailmix', '12', (r, t) => { const [a, b] = part(r, at(t, [2, 3, 4], [2, 3, 4, 5], [2, 4])); return { a: a + b * (t === 1 ? 0 : r.int(1, 5)), b, k: r.int(2, t === 1 ? 5 : 8) } },
    (v) => `${v.k} friends share ${unit(f(v, 'a', 'b'), 'pound')} of trail mix equally.`,
    (v) => `How many pounds does each friend get${lowest(fdiv(f(v, 'a', 'b'), Q(v.k)))}?`,
    (v) => { const x = f(v, 'a', 'b'), z = fdiv(x, Q(v.k)); return parts(z, [`Equal shares, so divide: ${showFrac(x)} ÷ ${v.k}.`, `Dividing by ${v.k} is the same as taking 1/${v.k} of it: ${showFrac(x)} × 1/${v.k} = ${mx(z)}.`], [[times(x, v.k), `That multiplies by ${v.k}. Each friend’s share is smaller than the whole amount.`], [fsub(Q(v.k), x), 'That subtracts. Sharing equally divides.']]) }),
  fr('relay', '23', (r) => { const [a, b] = part(r, [2, 3, 4, 5]), x = Q(a + b * r.int(3, 9), b), k = r.int(3, 6); return isWhole(fdiv(x, Q(k))) ? null : { a: Number(x.p), b, k } },
    (v) => `A relay race is ${mx(f(v, 'a', 'b'))} miles long. It’s split into ${v.k} legs of the same length.`,
    (v) => `How many miles long is each leg${lowest(fdiv(f(v, 'a', 'b'), Q(v.k)))}?`,
    (v) => { const x = f(v, 'a', 'b'), z = fdiv(x, Q(v.k)); return parts(z, [`Splitting into equal legs divides: ${mx(x)} ÷ ${v.k}.`, `Write the distance as one fraction: ${mx(x)} = ${showFrac(x)}.`, `${showFrac(x)} × 1/${v.k} = ${mx(z)}.`], [[times(x, v.k), `That multiplies by ${v.k}. Each leg is shorter than the race.`]]) },
    [12, 30, (x) => `There are ${x} teams.`]),

  // ----- two steps -----
  fr('spending', '3', (r) => { const [a, b] = part(r, [3, 4, 5, 6]), [c, d] = part(r, [2, 3, 4]), n = r.int(4, 20) * 12, left = (n * (b - a)) / b; return Number.isInteger(left) && Number.isInteger(left / d) ? { a, b, c, d, n } : null },
    (v) => `${v.who} has $${v.n} and spends ${v.a}/${v.b} of it on a jacket. Then ${v.who} spends ${v.c}/${v.d} of what’s left on a hat.`,
    () => 'How much money is left after that, in dollars?',
    (v) => { const j = (v.n * v.a) / v.b, left = v.n - j, h = (left * v.c) / v.d; return parts(Q(left - h), [`Jacket: ${v.a}/${v.b} × ${v.n} = ${j}, which leaves ${v.n} − ${j} = ${left}.`, `The hat is ${v.c}/${v.d} of what’s left, not of the start: ${v.c}/${v.d} × ${left} = ${h}.`, `Take that off too: ${left} − ${h} = ${left - h}.`], [[Q(v.n * (v.b * v.d - v.a * v.d - v.c * v.b), v.b * v.d), 'That takes the hat’s part of the money there was at the start. It’s a part of what’s left.'], [left, 'That’s before buying the hat.'], [h, 'That’s what the hat costs.']]) }),
  fr('paintcan', '3', (r) => { const [a, b] = part(r, [2, 3, 4, 5, 6]), [c, d] = part(r, [2, 3, 4, 5]); return { a, b, c, d } },
    (v) => `${v.who} uses ${v.a}/${v.b} of a full can of paint on a fence. Then ${v.who} uses ${v.c}/${v.d} of the paint that’s left on a gate.`,
    (v) => `What part of the full can is left now${lowest(fmul(Q(v.b - v.a, v.b), Q(v.d - v.c, v.d)))}?`,
    (v) => { const l = Q(v.b - v.a, v.b), k = Q(v.d - v.c, v.d), z = fmul(l, k); return parts(z, [`After the fence, 1 − ${v.a}/${v.b} = ${showFrac(l)} of the can is left.`, `The gate uses ${v.c}/${v.d} of that, so ${showFrac(k)} of it stays.`, `${showFrac(k)} × ${showFrac(l)} = ${showFrac(z)}.`], [[fsub(l, Q(v.c, v.d)), 'That takes the gate’s part of a full can. It’s a part of what’s left.'], [l, 'That’s before painting the gate.'], [fmul(l, Q(v.c, v.d)), 'That’s the paint used on the gate.']]) }),
  fr('jug', '3', (r) => { const [a, b] = part(r, [2, 4]), [c, d] = part(r, [3, 4, 5]), k = r.int(3, 6), x = Q(a + b * r.int(2, 4), b), u = times(Q(c, d), k); return fcmp(x, u) > 0 ? { a: Number(x.p), b, c, d, k } : null },
    (v) => `A jug holds ${mx(f(v, 'a', 'b'))} liters of juice. ${v.who} fills ${v.k} cups from it with ${v.c}/${v.d} liter each.`,
    (v) => `How many liters of juice are left in the jug${lowest(fsub(f(v, 'a', 'b'), times(f(v, 'c', 'd'), v.k)))}?`,
    (v) => { const x = f(v, 'a', 'b'), u = times(f(v, 'c', 'd'), v.k); return parts(fsub(x, u), [`The cups all hold the same, so multiply: ${v.k} × ${v.c}/${v.d} = ${mx(u)}. That’s how many liters are poured.`, `Take that out of the jug: ${mx(x)} − ${mx(u)} = ${mx(fsub(x, u))}.`], [[u, 'That’s how much was poured out.'], [fsub(x, f(v, 'c', 'd')), 'That takes away only one cup.']]) }),
  fr('drums', '3', (r) => { const [a, b] = part(r, [2, 3, 4]), [c, d] = part(r, [2, 3, 4]); return b !== d ? { a, b, c: c + d * r.int(1, 2), d, k: r.int(3, 5) } : null },
    (v) => `${v.who} practices drums for ${v.a}/${v.b} hour on each of ${v.k} days and for ${mx(f(v, 'c', 'd'))} hours on Saturday.`,
    (v) => `How many hours of practice is that in all${lowest(fadd(times(f(v, 'a', 'b'), v.k), f(v, 'c', 'd')))}?`,
    (v) => { const u = times(f(v, 'a', 'b'), v.k), s = f(v, 'c', 'd'), z = fadd(u, s); return parts(z, [`The ${v.k} days are the same, so multiply: ${v.k} × ${v.a}/${v.b} = ${mx(u)}.`, `Saturday is different, so add it: ${mx(u)} + ${mx(s)} = ${mx(z)}.`], [[fadd(f(v, 'a', 'b'), s), `That counts only one of the ${v.k} days.`], [u, 'That leaves out Saturday.']]) }),
  fr('servings', '23', (r) => { const [a, b] = part(r, [2, 3, 4]), d = r.pick([4, 6, 8]), e = r.pick([6, 9, 10, 12, 15, 18, 20]); return e > d && e % d ? { a: a + b * r.int(0, 2), b, d, e } : null },
    (v) => `A soup recipe for ${v.d} people uses ${cup(f(v, 'a', 'b'))} of rice. ${v.who} is cooking the same soup for ${v.e} people.`,
    (v) => `How many cups of rice does ${v.who} need${lowest(fmul(f(v, 'a', 'b'), Q(v.e, v.d)))}?`,
    (v) => { const x = f(v, 'a', 'b'), one = fdiv(x, Q(v.d)), z = times(one, v.e); return parts(z, [`Find the rice for one person: ${showFrac(x)} ÷ ${v.d} = ${showFrac(one)} cup.`, `Then multiply by the ${v.e} people: ${v.e} × ${showFrac(one)} = ${mx(z)}.`], [[times(x, v.e), `That uses a whole recipe’s rice for every person. The recipe already feeds ${v.d}.`], [fmul(x, Q(v.d, v.e)), 'That makes less than the recipe. More people need more rice.'], [fadd(x, Q(v.e - v.d)), 'That adds the extra people. The amount grows by multiplying.']]) },
    [25, 55, (x) => `The soup cooks for ${x} minutes.`]),
  fr('refill', '3', (r) => { const [a, b] = part(r, [3, 4, 5, 6]), [c, d] = part(r, [2, 3, 4, 5, 6]), gap = fsub(Q(c, d), Q(a, b)), n = r.int(4, 24) * 5; if (gap.p <= 0n || b === d) return null; const g = times(gap, n); return isWhole(g) && Number(g.p) >= 4 ? { a, b, c, d, g: Number(g.p) } : null },
    (v) => `A water tank is ${v.a}/${v.b} full. After ${v.who} adds ${v.g} gallons, it is ${v.c}/${v.d} full.`,
    () => 'How many gallons does the tank hold when it’s full?',
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), gap = fsub(y, x), n = fdiv(Q(v.g), gap); return parts(n, [`The ${v.g} gallons fill the gap between the two levels: ${showFrac(y)} − ${showFrac(x)} = ${showFrac(gap)} of the tank.`, `If ${v.g} gallons is ${showFrac(gap)} of it, divide to get the whole: ${v.g} ÷ ${showFrac(gap)} = ${mx(n)}.`], [[fdiv(Q(v.g), y), `That treats the ${v.g} gallons as ${showFrac(y)} of the tank. Some water was there already.`], [fmul(Q(v.g), gap), 'That multiplies. The whole tank holds more than what was added.']]) }),
  fr('tests', '3', (r) => { const [a, b] = part(r, [3, 4, 5, 6]), [c, d] = part(r, [2, 3, 4, 5]), n = r.int(4, 20) * 12, p = (n * a) / b, q = (p * c) / d; return Number.isInteger(p) && Number.isInteger(q) && q > 2 ? { a, b, c, d, n } : null },
    (v) => `Of ${v.n} toy robots, ${v.a}/${v.b} pass a speed test. Of the ones that pass it, ${v.c}/${v.d} also pass a turning test.`,
    () => 'How many of the robots pass both tests?',
    (v) => { const p = (v.n * v.a) / v.b; return parts(Q((p * v.c) / v.d), [`Speed test: ${v.a}/${v.b} × ${v.n} = ${p} robots pass.`, `The second part is of those, not of all the robots: ${v.c}/${v.d} × ${p} = ${(p * v.c) / v.d}.`], [[Q(v.n * v.c, v.d), `That takes ${v.c}/${v.d} of all the robots. It’s of the ones that passed the speed test.`], [p, 'That’s how many pass the speed test. Some of them don’t pass the turning test.']]) }),
  fr('bolt', '3', (r) => { const [a, b] = part(r, [2, 4, 8]), [c, d] = part(r, [4, 8, 16]), z = fadd(Q(a, b), Q(c, d)), l = r.int(2, 3); return b !== d && fcmp(z, Q(l)) < 0 ? { a, b, c, d, l } : null },
    (v) => `A ${v.l}-inch bolt goes straight through a plate ${v.a}/${v.b} inch thick and a board ${v.c}/${v.d} inch thick.`,
    (v) => `How many inches of the bolt’s length are not inside the plate or the board${lowest(fsub(Q(v.l), fadd(f(v, 'a', 'b'), f(v, 'c', 'd'))))}?`,
    (v) => { const x = f(v, 'a', 'b'), y = f(v, 'c', 'd'), z = fadd(x, y); return parts(fsub(Q(v.l), z), ['Add the two thicknesses to see how much of the bolt they cover.', combine(x, y, '+'), `The rest of the bolt is ${v.l} − ${mx(z)} = ${mx(fsub(Q(v.l), z))}.`], [[z, 'That’s how much of the bolt is inside.'], [fsub(Q(v.l), y), 'That leaves out the plate.'], [fsub(Q(v.l), x), 'That leaves out the board.']]) }),
]
