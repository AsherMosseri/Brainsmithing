// 2.20 Percent change, discount, tax and tip; 2.21 Simple interest.
// Money is kept in cents, so every amount is exact.

import { an, at, cash, fr, Q, S, sol, usd, type Frame, type Rng, type Solved, type Tier } from './kit.ts'

/** Percents a person can work with, by tier. */
const NICE = [10, 20, 25, 30, 40, 50], USUAL = [15, 20, 25, 30, 35, 40, 45, 60], ODD = [12, 15, 18, 35, 45, 55, 65]
const pct = (r: Rng, t: Tier) => r.pick(at(t, NICE, USUAL, ODD))
/** p% of an amount, when it comes out in whole cents. */
const of = (p: number, cents: number) => (p * cents) / 100
/** A price in whole dollars with p% of it a whole number of cents (and of dollars at tier 1). */
const price = (lo: number, hi: number, ps: (r: Rng, t: Tier) => number = pct): Frame['pick'] => (r, t) => {
  const p = ps(r, t), c = r.int(lo, hi) * 100
  return of(p, c) % (t === 1 ? 100 : 5) === 0 ? { p, c } : null
}
/** "20% of $45 is 0.2 × 45 = 9." with cents where they're needed. */
const D = (cents: number) => usd(cents).slice(1)
const take = (p: number, cents: number) => `${p}% of ${D(cents)} = ${D(of(p, cents))}.`
/** A mistake's answer, to the nearest cent: nobody types more. */
const cents = (x: number) => Math.round(x)

const offBy = (v: Record<string, number>, why: string): Solved => cash(v.c - of(v.p, v.c), [`${why} ${take(v.p, v.c)}`, `Take it off the price: ${D(v.c)} − ${D(of(v.p, v.c))} = ${D(v.c - of(v.p, v.c))}.`], [
  [of(v.p, v.c), 'That’s how much comes off. The question asks what’s left to pay.'], [v.c + of(v.p, v.c), 'That adds the discount. It should come off.'], [v.c - v.p * 100, `That takes off $${v.p}. It’s ${v.p} percent of the price, not ${v.p} dollars.`],
])
const onTop = (c: number, p: number, why: string, what: string): Solved => cash(c + of(p, c), [`${why} ${take(p, c)}`, `Add it on: ${D(c)} + ${D(of(p, c))} = ${D(c + of(p, c))}.`], [
  [of(p, c), what], [c - of(p, c), 'That takes the extra part away. It goes on top.'], [c + p * 100, `That adds $${p}. It’s ${p} percent of the amount, not ${p} dollars.`],
])

/** From a to b as a whole percent of a. */
const change = (up: boolean, lo: number, hi: number): Frame['pick'] => (r, t) => {
  const p = r.pick(at(t, NICE, [10, 15, 20, 25, 30, 35, 40, 60], [5, 12, 15, 18, 24, 35, 45, 65])), a = r.int(lo, hi), d = (p * a) / 100
  return Number.isInteger(d) && d > 0 ? { a, b: up ? a + d : a - d, p } : null
}
const changed = (v: Record<string, number>, start: string): Solved => {
  const d = Math.abs(v.b - v.a), up = v.b > v.a
  return sol(v.p, [`Find the change: ${up ? `${S(v.b)} − ${S(v.a)}` : `${S(v.a)} − ${S(v.b)}`} = ${S(d)}.`, `A percent change is out of where it started, ${start}: ${S(d)}/${S(v.a)} = ${v.p}%.`], [
    [Q(100 * d, v.b), `That’s out of the ${up ? 'new, bigger' : 'new, smaller'} number. The change is compared with where it started.`],
    [d, 'That’s the change itself. As a percent, it’s out of the starting number.'], [Q(100 * v.b, v.a), 'That’s the new number as a percent of the old one, not the change.'],
  ])
}

export const S220: Frame[] = [
  // ----- one percent of one amount -----
  fr('jacket', '12', price(24, 120), (v) => `A jacket costs ${usd(v.c)}. This week it’s on sale for ${v.p}% off.`, () => 'What is the sale price, in dollars?', (v) => offBy(v, 'The discount is a percent of the old price, so find that first.')),
  fr('saved', '12', price(20, 150), (v) => `A pair of headphones normally costs ${usd(v.c)}. A coupon takes ${v.p}% off the price.`, () => 'How much money does the coupon save, in dollars?',
    (v) => cash(of(v.p, v.c), [`The coupon saves a part of the price, so find that part: ${v.p}% of ${D(v.c)}.`, `${v.p}/100 × ${D(v.c)} = ${D(of(v.p, v.c))}.`], [[v.c - of(v.p, v.c), 'That’s the price after the coupon. The question asks how much it saves.'], [v.p * 100, `That’s $${v.p}. It’s ${v.p} percent of the price.`]])),
  fr('tip', '12', price(18, 90, (r) => r.pick([10, 15, 20, 25])), (v) => `Lunch for a table costs ${usd(v.c)}. ${v.who} wants to leave a ${v.p}% tip.`, () => 'How much is the tip, in dollars?',
    (v) => cash(of(v.p, v.c), [`The tip is a percent of the bill, so find ${v.p}% of ${D(v.c)}.`, `${v.p}/100 × ${D(v.c)} = ${D(of(v.p, v.c))}.`], [[v.c + of(v.p, v.c), 'That’s the bill with the tip added. The question asks for the tip alone.'], [v.p * 100, `That’s $${v.p}. A ${v.p}% tip is ${v.p} percent of the bill.`]])),
  fr('dinner', '12', price(24, 120, (r) => r.pick([10, 15, 20, 25])), (v) => `A family’s dinner bill is ${usd(v.c)}. They add a ${v.p}% tip.`, () => 'How much do they pay altogether, in dollars?', (v) => onTop(v.c, v.p, 'The tip is a percent of the bill, so find that first.', 'That’s the tip alone. The question asks for the bill and the tip together.')),
  fr('tax', '12', price(15, 80, (r, t) => r.pick(t === 1 ? [5, 10] : [4, 6, 7, 8])), (v) => `A video game is priced at ${usd(v.c)}. Sales tax of ${v.p}% is added at the register.`, () => 'What is the total to pay, in dollars?', (v) => onTop(v.c, v.p, 'The tax is a percent of the price, so find that first.', 'That’s the tax alone. The question asks for the price with tax.')),
  fr('markup', '12', price(16, 90), (v) => `A shop buys skateboards for ${usd(v.c)} each. It marks up that price by ${v.p}% to sell them.`, () => 'What does the shop charge for a skateboard, in dollars?', (v) => onTop(v.c, v.p, 'A markup is a percent of what the shop paid.', 'That’s the markup alone. The question asks for the price in the shop.')),
  fr('raise', '12', price(12, 28, (r, t) => r.pick(t === 1 ? [10, 20, 25] : [4, 5, 8, 15])), (v) => `${v.who} earns ${usd(v.c)} an hour at a print shop. Next month the pay goes up by ${v.p}%.`, () => 'What will the new pay be for an hour, in dollars?', (v) => onTop(v.c, v.p, 'The raise is a percent of the pay now, so find that first.', 'That’s the raise alone. The question asks for the new pay.')),
  fr('club', '12', (r, t) => { const p = pct(r, t), n = r.int(16, 160); return (p * n) % 100 === 0 ? { p, n } : null },
    (v) => `A chess club had ${v.n} members last year. This year the number is ${v.p}% higher.`, () => 'How many members does the club have this year?',
    (v) => { const d = (v.p * v.n) / 100; return sol(v.n + d, [`Find how many more: ${v.p}% of ${v.n} = ${d}.`, `“Higher” adds them to last year’s number: ${v.n} + ${d} = ${v.n + d}.`], [[d, 'That’s how many more there are. The question asks for all of this year’s members.'], [v.n - d, 'That makes the club smaller. The number is higher this year.'], [v.n + v.p, `That adds ${v.p} members. It’s ${v.p} percent of last year’s number.`]]) }),
  fr('visitors', '12', (r, t) => { const p = pct(r, t), n = r.int(12, 95) * 10; return (p * n) % 100 === 0 ? { p, n } : null },
    (v) => `A trail had ${v.n} visitors in October. In November it had ${v.p}% fewer.`, () => 'How many visitors did the trail have in November?',
    (v) => { const d = (v.p * v.n) / 100; return sol(v.n - d, [`Find how many fewer: ${v.p}% of ${v.n} = ${d}.`, `Take them away from October’s number: ${v.n} − ${d} = ${v.n - d}.`], [[d, 'That’s how many fewer there were. The question asks how many came in November.'], [v.n + d, 'That adds them. November had fewer.'], [v.n - v.p, `That takes away ${v.p} visitors. It’s ${v.p} percent of October’s number.`]]) }),
  fr('download', '12', (r, t) => { const p = r.pick(at(t, [10, 25, 40, 50, 60, 75], [15, 35, 45, 55, 65, 85], [15])), n = r.int(8, 90) * 20; return (p * n) % 100 === 0 ? { p, n } : null },
    (v) => `A file is ${S(v.n)} MB in size. So far ${v.p}% of it has downloaded.`, () => 'How many MB are still to come?',
    (v) => { const d = (v.p * v.n) / 100; return sol(v.n - d, [`If ${v.p}% has downloaded, the rest is 100% − ${v.p}% = ${100 - v.p}% of the file.`, `${100 - v.p}% of ${S(v.n)} = ${S(v.n - d)}.`], [[d, 'That’s how much has downloaded already.'], [100 - v.p, 'That’s the percent still to come. The question asks for the MB.']]) }),
  fr('bakesale', '12', price(40, 360), (v) => `A bake sale takes in ${usd(v.c)}. The class gives ${v.p}% of it to an animal shelter and keeps the rest for a trip.`, () => 'How much money goes toward the trip, in dollars?',
    (v) => cash(v.c - of(v.p, v.c), [`The class keeps what isn’t given: 100% − ${v.p}% = ${100 - v.p}%.`, `${100 - v.p}% of ${D(v.c)} = ${D(v.c - of(v.p, v.c))}.`], [[of(v.p, v.c), 'That’s what the shelter gets.'], [v.c + of(v.p, v.c), 'That adds the part that’s given away.']])),
  fr('service', '12', price(20, 140, (r, t) => r.pick(t === 1 ? [5, 10, 20] : [6, 8, 12, 15])), (v) => `A concert ticket costs ${usd(v.c)}. Buying it online adds a fee of ${v.p}% of the ticket price.`, () => 'How much does the ticket cost online, in dollars?', (v) => onTop(v.c, v.p, 'The fee is a percent of the ticket price, so find that first.', 'That’s the fee alone. The question asks for the ticket with the fee.')),
  fr('sixgames', '12', (r, t) => { const k = r.int(3, 6), a = r.int(12, 40), p = r.pick(t === 1 ? [10, 20, 25] : [5, 15, 30]); return (p * a * k) % 5 === 0 && (t > 1 || (p * a * k) % 100 === 0) ? { k, a, p } : null },
    (v) => `A store sells puzzles for $${v.a} each. Anyone who buys ${v.k} of them gets ${v.p}% off the whole order.`, (v) => `How much do ${v.k} puzzles cost, in dollars?`,
    (v) => { const all = v.k * v.a * 100, d = of(v.p, all); return cash(all - d, [`The discount is on the whole order, so find that first: ${v.k} × ${v.a} = ${v.k * v.a}.`, take(v.p, all), `Take it off: ${D(all)} − ${D(d)} = ${D(all - d)}.`], [[all, 'That’s the order before the discount.'], [d, 'That’s how much comes off.'], [v.a * 100 - of(v.p, v.a * 100), 'That’s one puzzle at the lower price.']]) }),
  fr('plastic', '12', (r, t) => { const p = pct(r, t), n = r.int(6, 60) * 5; return (p * n) % 100 === 0 ? { p, n } : null },
    (v) => `A lab uses ${v.n} kilograms of plastic a month for 3D printing. It wants to cut that by ${v.p}%.`, () => 'How many kilograms a month would the lab use then?',
    (v) => { const d = (v.p * v.n) / 100; return sol(v.n - d, [`What’s still used is the part that isn’t cut: 100% − ${v.p}% = ${100 - v.p}%.`, `${100 - v.p}% of ${v.n} = ${v.n - d}.`], [[d, 'That’s how much is cut, not how much is used.'], [v.n - v.p, `That cuts ${v.p} kilograms. It’s ${v.p} percent of the amount.`]]) }),
  fr('commission', '12', price(120, 900, (r, t) => r.pick(t === 1 ? [5, 10, 20] : [4, 6, 8, 12, 15])), (v) => `${v.who} sells handmade lamps through a website that keeps ${v.p}% of every sale. This month the lamps sold for ${usd(v.c)} in all.`, (v) => `How much of that does ${v.who} get, in dollars?`,
    (v) => cash(v.c - of(v.p, v.c), [`The website keeps its part first. ${take(v.p, v.c)}`, `The rest goes to ${v.who}: ${D(v.c)} − ${D(of(v.p, v.c))} = ${D(v.c - of(v.p, v.c))}.`], [[of(v.p, v.c), 'That’s what the website keeps.'], [v.c + of(v.p, v.c), 'That adds the website’s part. It comes out of the sales.']])),

  // ----- how much something changed, as a percent -----
  fr('pass', '23', change(true, 20, 120), (v) => `The price of a bus pass goes from $${v.a} to $${v.b}.`, () => 'By what percent does the price go up?', (v) => changed(v, `$${v.a}`), [2, 9, (x) => `The bus has ${x} stops downtown.`]),
  fr('views', '23', change(false, 120, 900), (v) => `A video channel had ${v.a} views last week and ${v.b} views this week.`, () => 'By what percent did the number of views go down?', (v) => changed(v, `last week’s ${v.a}`), [3, 12, (x) => `The channel has ${x} videos.`]),
  fr('sapling', '23', change(true, 40, 180), (v) => `A young tree was ${v.a} cm tall in spring. By fall it was ${v.b} cm tall.`, () => 'By what percent did its height increase?', (v) => changed(v, `${v.a} cm`), [3, 9, (x) => `The tree is ${x} years old.`]),
  fr('lap', '23', change(false, 60, 240), (v) => `${v.who}’s robot used to finish a maze in ${v.a} seconds. After a new program, it takes ${v.b} seconds.`, () => 'By what percent did the time go down?', (v) => changed(v, `the old ${v.a} seconds`), [4, 9, (x) => `The maze has ${x} turns.`]),
  fr('battery', '23', change(true, 10, 40), (v) => `A tablet’s battery lasted ${v.a} hours before an update. Now it lasts ${v.b} hours.`, () => 'By what percent did the battery life go up?', (v) => changed(v, `${v.a} hours`), [2, 4, (x) => `The update took ${x} minutes to install.`, 5]),
  fr('clearance', '23', change(false, 20, 160), (v) => `A backpack was $${v.a}. In a clearance sale it costs $${v.b}.`, () => 'What percent off the old price is that?', (v) => changed(v, `the old price of $${v.a}`), [2, 6, (x) => `The backpack has ${x} pockets.`]),
  fr('resale', '23', change(true, 20, 160), (v) => `${v.who} buys an old guitar for $${v.a}, fixes it and sells it for $${v.b}.`, () => 'By what percent is the selling price higher than the price paid?', (v) => changed(v, `the $${v.a} paid`), [2, 9, (x) => `Fixing it takes ${x} days.`]),

  // ----- back to the start -----
  fr('original', '3', (r) => { const p = r.pick([10, 15, 20, 25, 30, 40, 60]), a = r.int(20, 160); return (p * a) % 100 === 0 ? { p, b: a - (p * a) / 100 } : null },
    (v) => `After a discount of ${v.p}%, a scooter costs $${v.b}.`, () => 'What did it cost before the discount, in dollars?',
    (v) => { const a = (v.b * 100) / (100 - v.p); return cash(a * 100, [`The discount came off the old price, so $${v.b} is 100% − ${v.p}% = ${100 - v.p}% of it.`, `Divide to get the whole old price: ${v.b} ÷ ${100 - v.p}% = ${a}.`], [[cents(v.b * (100 + v.p)), `That adds ${v.p}% of the sale price. The ${v.p}% was of the old price.`], [cents(v.b * (100 - v.p)), 'That takes the discount off again.']]) }),
  fr('beforetax', '3', (r) => { const p = r.pick([5, 6, 8, 10]), a = r.int(20, 220); return (p * a) % 5 === 0 ? { p, b: a * (100 + p) } : null },
    (v) => `With ${v.p}% sales tax included, a lamp costs ${usd(v.b)}.`, () => 'What is the price before tax, in dollars?',
    (v) => { const a = v.b / (100 + v.p); return cash(a * 100, [`The tax is ${v.p}% of the price before tax, so ${usd(v.b)} is 100% + ${v.p}% = ${100 + v.p}% of it.`, `Divide to get back to the price: ${D(v.b)} ÷ ${100 + v.p}% = ${a}.`], [[cents(v.b * (100 - v.p) / 100), `That takes ${v.p}% off the total. The tax was ${v.p}% of the price before tax, which is smaller.`], [cents((v.b * v.p) / 100), 'That’s a percent of the total, not the price before tax.']]) }),
  fr('town', '3', (r) => { const p = r.pick([4, 5, 10, 15, 20, 25]), a = r.int(20, 180) * 100; return { p, b: a + (p * a) / 100 } },
    (v) => `A town’s population grew by ${v.p}% in ten years. It is now ${S(v.b)}.`, () => 'What was the population ten years ago?',
    (v) => { const a = (v.b * 100) / (100 + v.p); return sol(a, [`The growth was ${v.p}% of the old number, so ${S(v.b)} is 100% + ${v.p}% = ${100 + v.p}% of it.`, `Divide to get back to it: ${S(v.b)} ÷ ${100 + v.p}% = ${S(a)}.`], [[Q(v.b * (100 - v.p), 100), `That takes ${v.p}% off today’s number. The growth was ${v.p}% of the old one, which is smaller.`], [Q(v.b * (100 + v.p), 100), 'That makes it grow again. The question looks back.']]) }),

  // ----- two in a row -----
  fr('saletax', '3', (r) => { const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([5, 6, 8, 10]), c = r.int(20, 160) * 100, s = c - of(p, c); return s % 100 === 0 && of(q, s) % 5 === 0 ? { p, q, c } : null },
    (v) => `A coat with a price of ${usd(v.c)} is ${v.p}% off. Then ${v.q}% sales tax is added to the sale price.`, () => 'What is the total to pay, in dollars?',
    (v) => { const s = v.c - of(v.p, v.c), t = of(v.q, s); return cash(s + t, [`The discount comes first: ${100 - v.p}% of ${D(v.c)} = ${D(s)}.`, `Tax is on what’s paid now, the sale price: ${v.q}% of ${D(s)} = ${D(t)}.`, `Add it on: ${D(s)} + ${D(t)} = ${D(s + t)}.`], [[cents(v.c * (100 - v.p + v.q) / 100), 'That combines the two percents into one. They’re percents of different amounts.'], [s, 'That’s the sale price without tax.'], [cents(s + (v.q * v.c) / 100), 'That takes the tax on the old price. Tax is on the sale price.']]) }),
  fr('coupon', '3', (r) => { const p = r.pick([10, 15, 20, 25, 30, 40]), c = r.int(30, 140) * 100, k = r.int(1, 4) * 500; return of(p, c) % 5 === 0 ? { p, c, k } : null },
    (v) => `A desk normally costs ${usd(v.c)}. It is ${v.p}% off, and after that a coupon takes another ${usd(v.k)} off.`, () => 'What is the final price, in dollars?',
    (v) => { const d = of(v.p, v.c), s = v.c - d; return cash(s - v.k, [`The percent is of the normal price: ${v.p}% of ${D(v.c)} = ${D(d)}.`, `That makes it ${D(v.c)} − ${D(d)} = ${D(s)}.`, `The coupon is plain dollars, so subtract it: ${D(s)} − ${D(v.k)} = ${D(s - v.k)}.`], [[cents(((v.c - v.k) * (100 - v.p)) / 100), 'That uses the coupon first. The percent comes off the normal price, then the coupon.'], [s, 'That leaves out the coupon.'], [d + v.k, 'That’s how much comes off in all.']]) }),
  fr('twooff', '3', (r) => { const p = r.pick([10, 20, 25, 40, 50]), q = r.pick([10, 20, 30]), c = r.int(20, 180) * 100, s = c - of(p, c); return s % 100 === 0 && of(q, s) % 5 === 0 && p !== q ? { p, q, c } : null },
    (v) => `A ${usd(v.c)} pair of boots is ${v.p}% off. A member’s card then takes ${v.q}% off the sale price.`, () => 'How much do the boots cost with the card, in dollars?',
    (v) => { const s = v.c - of(v.p, v.c), z = s - of(v.q, s); return cash(z, [`After the sale, ${100 - v.p}% is left: ${100 - v.p}% of ${D(v.c)} = ${D(s)}.`, `The card’s percent is of the sale price, so ${100 - v.q}% of that is left: ${100 - v.q}% of ${D(s)} = ${D(z)}.`], [[cents(v.c * (100 - v.p - v.q) / 100), `That takes ${v.p + v.q}% off at once. The second percent is of the smaller, sale price.`], [s, 'That’s before the card.'], [v.c - z, 'That’s how much comes off in all.']]) }),
  fr('updown', '3', (r) => { const p = r.pick([10, 20, 25, 40, 50]), n = r.int(8, 80) * 5, m = n + (p * n) / 100, z = m - (p * m) / 100; return Number.isInteger(m) && Number.isInteger(z) ? { p, n } : null },
    (v) => `A garden shop raises the price of ${an(v.n)} $${v.n} bench by ${v.p}%. Later it cuts the new price by ${v.p}%.`, () => 'What does the bench cost in the end, in dollars?',
    (v) => { const m = v.n + (v.p * v.n) / 100, z = m - (v.p * m) / 100; return cash(z * 100, [`First it goes up: ${100 + v.p}% of ${v.n} = ${m}.`, `The cut is ${v.p}% of the new, higher price: ${v.p}% of ${m} = ${m - z}.`, `So it ends at ${m} − ${m - z} = ${z}, which is less than it started.`], [[v.n * 100, 'Going up and then down by the same percent doesn’t end where it began: the cut is taken from a bigger price.'], [m * 100, 'That’s after the price goes up, before the cut.']]) }),
  fr('splittip', '3', (r) => { const k = r.int(3, 6), p = r.pick([15, 20, 25]), each = r.int(20, 44) * 50, all = k * each, c = (all * 100) / (100 + p); return Number.isInteger(c) && c % 100 === 0 ? { k, p, c } : null },
    (v) => `${v.k} friends have a restaurant bill of ${usd(v.c)}. They add a ${v.p}% tip, then split the total equally.`, () => 'How much does each friend pay, in dollars?',
    (v) => { const t = of(v.p, v.c), all = v.c + t; return cash(all / v.k, [`The tip is ${v.p}% of ${D(v.c)} = ${D(t)}.`, `The total to split is ${D(v.c)} + ${D(t)} = ${D(all)}.`, `Divide it equally: ${D(all)} ÷ ${v.k} = ${D(all / v.k)}.`], [[all, 'That’s the total. Each friend pays an equal part of it.'], [cents(v.c / v.k), 'That leaves out the tip.'], [cents(t / v.k), 'That’s each friend’s part of the tip alone.']]) }),
  fr('stores', '3', (r) => { const p = r.pick([10, 15, 20, 25, 30, 40]), c = r.int(30, 160) * 100, s = c - of(p, c), b = s + r.int(3, 20) * 100; return of(p, c) % 100 === 0 && b < c ? { p, c, b } : null },
    (v) => `One store sells a tent for ${usd(v.c)} with ${v.p}% off. Another store sells the same tent for ${usd(v.b)}.`, () => 'How much less does the tent cost at the first store, in dollars?',
    (v) => { const d = of(v.p, v.c), s = v.c - d; return cash(v.b - s, [`First store: ${take(v.p, v.c)}`, `So it costs ${D(v.c)} − ${D(d)} = ${D(s)} there.`, `Compare the two prices: ${D(v.b)} − ${D(s)} = ${D(v.b - s)}.`], [[s, 'That’s the price at the first store.'], [v.c - v.b, 'That compares the prices before the discount.'], [d, 'That’s how much the discount takes off.']]) }),
  fr('basepay', '3', (r) => { const p = r.pick([4, 5, 6, 8, 12]), c = r.int(12, 60) * 50 * 100, b = r.int(12, 45) * 1000; return of(p, c) % 100 === 0 ? { p, c, b } : null },
    (v) => `${v.who} earns ${usd(v.b)} a week plus ${v.p}% of what the store sells. This week the store sells ${usd(v.c)} worth of goods.`, (v) => `How much does ${v.who} earn this week, in dollars?`,
    (v) => { const m = of(v.p, v.c); return cash(v.b + m, [`The percent part is of the sales: ${v.p}% of ${D(v.c)} = ${D(m)}.`, `The weekly pay comes on top: ${D(v.b)} + ${D(m)} = ${D(v.b + m)}.`], [[m, 'That leaves out the weekly pay.'], [cents(v.b * (100 + v.p) / 100), `That takes ${v.p}% of the weekly pay. It’s ${v.p}% of the sales.`]]) }),
]

// ---------- 2.21 Simple interest ----------

/** Principal in dollars, a yearly rate and whole years; the interest is whole dollars at tier 1, whole cents above. */
const loan = (lo: number, hi: number, step: number, years: [number, number] = [2, 6]): Frame['pick'] => (r, t) => {
  const P = r.int(Math.ceil(lo / step), Math.floor(hi / step)) * step, p = r.int(2, t === 1 ? 6 : 9), y = r.int(...years)
  return (P * p) % (t === 1 ? 100 : 5) === 0 ? { P, p, y } : null
}
/** The same for a number of months that isn't a whole year. */
const months = (lo: number, hi: number, step: number): Frame['pick'] => (r) => {
  const P = r.int(Math.ceil(lo / step), Math.floor(hi / step)) * step, p = r.int(2, 9), m = r.pick([3, 4, 6, 8, 9, 15, 18, 30])
  return (P * p * m) % 12 === 0 ? { P, p, m } : null
}
const dollars = (n: number) => `$${S(n)}`
const earned = (v: Record<string, number>, lead = 'Simple interest is the same amount every year.'): Solved => cash(v.P * v.p * v.y, [`${lead} One year is ${v.p}% of ${S(v.P)} = ${D(v.P * v.p)}.`, `Over ${v.y} years: ${v.y} × ${D(v.P * v.p)} = ${D(v.P * v.p * v.y)}.`], [
  [v.P * v.p, `That’s one year. There are ${v.y}.`], [v.P * 100 + v.P * v.p * v.y, 'That’s the interest together with the starting amount. The question asks for the interest alone.'],
])
const withStart = (v: Record<string, number>, lead: string): Solved => cash(v.P * 100 + v.P * v.p * v.y, [`${lead} One year is ${v.p}% of ${S(v.P)} = ${D(v.P * v.p)}.`, `Over ${v.y} years: ${v.y} × ${D(v.P * v.p)} = ${D(v.P * v.p * v.y)}.`, `Add the starting amount: ${S(v.P)} + ${D(v.P * v.p * v.y)} = ${D(v.P * 100 + v.P * v.p * v.y)}.`], [
  [v.P * v.p * v.y, 'That’s the interest alone. The starting amount is part of it too.'], [v.P * 100 + v.P * v.p, `That’s after one year. There are ${v.y}.`],
])
const partYear = (v: Record<string, number>, lead: string, withP = false): Solved => {
  const y = v.P * v.p, i = (y * v.m) / 12, all = v.P * 100 + i
  return cash(withP ? all : i, [
    `${lead} One year is ${v.p}% of ${S(v.P)} = ${D(y)}.`, `${v.m} months is ${v.m}/12 of a year: ${v.m}/12 × ${D(y)} = ${D(i)}.`,
    ...(withP ? [`Add the starting amount: ${S(v.P)} + ${D(i)} = ${D(all)}.`] : []),
  ], [
    [withP ? v.P * 100 + y * v.m : y * v.m, `That uses ${v.m} years. It’s ${v.m} months, and the percent is for a year.`], [withP ? v.P * 100 + y : y, 'That’s a whole year.'],
    withP ? [i, 'That’s the interest alone. The starting amount is part of it too.'] : [all, 'That’s the interest together with the starting amount.'],
  ])
}
const YEAR = 'The percent is for a full year.'

export const S221: Frame[] = [
  // ----- the interest -----
  fr('savings', '12', loan(100, 900, 50), (v) => `${v.who} puts ${dollars(v.P)} in a savings account that pays ${v.p}% simple interest a year.`, (v) => `How much interest does it earn in ${v.y} years, in dollars?`, (v) => earned(v)),
  fr('bikeloan', '12', loan(200, 1200, 100), (v) => `${v.who} borrows ${dollars(v.P)} from an aunt to buy a bike. The loan has ${v.p}% simple interest a year and is paid back after ${v.y} years, all at once.`, () => 'How much interest is there to pay, in dollars?', (v) => earned(v, 'Simple interest is charged on the amount borrowed, the same every year.')),
  fr('clubfund', '12', loan(300, 2000, 100), (v) => `A robotics club keeps a grant of ${dollars(v.P)} in an account for ${v.y} years. The account earns ${v.p}% simple interest a year.`, () => 'How much interest does the club earn, in dollars?', (v) => earned(v)),
  fr('certificate', '12', loan(500, 5000, 250), (v) => `A bank certificate pays ${v.p}% simple interest a year for ${v.y} years. ${v.who} buys one for ${dollars(v.P)}.`, () => 'How much interest will it pay over that whole time, in dollars?', (v) => earned(v)),
  fr('oven', '12', loan(1000, 9000, 500), (v) => `A bakery takes out a ${v.y}-year loan of ${dollars(v.P)} for a new oven, at ${v.p}% simple interest a year.`, () => 'How much interest will the bakery pay in all, in dollars?', (v) => earned(v, 'Simple interest is charged on the amount borrowed, the same every year.')),
  fr('library', '12', loan(2000, 12_000, 1000), (v) => `Someone gives a library ${dollars(v.P)} to invest. Every year it earns ${v.p}% simple interest, and the library spends that interest on books.`, (v) => `How much money for books is that over ${v.y} years, in dollars?`, (v) => earned(v, 'The same gift earns the same interest every year.')),
  // ----- the interest and the start together -----
  fr('camerafund', '12', loan(100, 900, 50), (v) => `${v.who} opens an account with ${dollars(v.P)} to save for a camera. It earns ${v.p}% simple interest a year, and nothing is taken out.`, (v) => `How much money is in the account after ${v.y} years, in dollars?`, (v) => withStart(v, 'Find the interest first.')),
  fr('payback', '12', loan(200, 2400, 100), (v) => `${v.who} lends ${v.pal} ${dollars(v.P)} for ${v.y} years at ${v.p}% simple interest a year. ${v.pal} pays back the loan and the interest together at the end.`, (v) => `How much does ${v.pal} pay back in all, in dollars?`, (v) => withStart(v, 'Find the interest first.')),
  fr('truck', '12', loan(2000, 15_000, 500), (v) => `A farm borrows ${dollars(v.P)} to buy a used truck. The loan charges ${v.p}% simple interest a year.`, (v) => `What is the total to repay after ${v.y} years, in dollars?`, (v) => withStart(v, 'Find the interest first.')),
  fr('youngsaver', '12', loan(400, 3000, 200), (v) => `A credit union pays ${v.p}% simple interest a year. ${v.who} deposits ${dollars(v.P)} and leaves it there for ${v.y} years.`, () => 'What is the balance at the end, in dollars?', (v) => withStart(v, 'Find the interest first.')),
  fr('stage', '12', loan(600, 6000, 300), (v) => `A theater borrows ${dollars(v.P)} for new stage lights at ${v.p}% simple interest a year. It repays everything in one payment after ${v.y} years.`, () => 'How big is that payment, in dollars?', (v) => withStart(v, 'Find the interest first.')),
  // ----- one year at a time, and equal payments -----
  fr('eachyear', '12', loan(1000, 9000, 500), (v) => `${v.who} has ${dollars(v.P)} in an account with ${v.p}% simple interest a year. The bank sends the interest as a check once a year.`, (v) => `After ${v.y} checks, how much money has the bank sent, in dollars?`, (v) => earned(v, 'Every check is the same.')),
  fr('installments', '123', (r, t) => { const y = r.int(2, 4), P = r.int(5, 40) * 120, p = r.int(2, t === 1 ? 6 : 9), all = P * 100 + P * p * y; return all % (12 * y) === 0 && (all / (12 * y)) % (t === 1 ? 100 : 5) === 0 ? { P, p, y } : null },
    (v) => `${v.who} borrows ${dollars(v.P)} for ${v.y} years at ${v.p}% simple interest a year. The loan and its interest are paid back in ${12 * v.y} equal monthly payments.`, () => 'How much is each payment, in dollars?',
    (v) => { const i = v.P * v.p * v.y, all = v.P * 100 + i, k = 12 * v.y; return cash(all / k, [`Interest: ${v.y} years at ${v.p}% of ${S(v.P)} is ${v.y} × ${D(v.P * v.p)} = ${D(i)}.`, `Everything to pay back: ${S(v.P)} + ${D(i)} = ${D(all)}.`, `Split it into equal payments: ${D(all)} ÷ ${k} = ${D(all / k)}.`], [[cents((v.P * 100) / k), 'That leaves out the interest.'], [all, 'That’s the whole amount. It’s split into payments.'], [cents(all / v.y), 'That’s what’s paid in a year. The payments are monthly.']]) },
    [2, 9, (x) => `The bank takes ${x} days to answer.`]),
  fr('comparebanks', '123', (r, t) => { const P = r.int(4, 30) * 100, p = r.int(4, 8), q = r.int(2, p - 1), y = r.int(2, t === 1 ? 3 : 6); return { P, p, q, y } },
    (v) => `One bank pays ${v.p}% simple interest a year and another pays ${v.q}%. ${v.who} has ${dollars(v.P)} to put in one of them for ${v.y} years.`, () => 'How much more interest does the first bank pay, in dollars?',
    (v) => { const a = v.P * v.p * v.y, b = v.P * v.q * v.y; return cash(a - b, [`First bank: ${v.p}% of ${S(v.P)}, ${v.y} times, is ${v.y} × ${D(v.P * v.p)} = ${D(a)}.`, `Second bank: ${v.y} × ${D(v.P * v.q)} = ${D(b)}.`, `Compare them: ${D(a)} − ${D(b)} = ${D(a - b)}.`], [[a, 'That’s what the first bank pays. The question asks how much more it is.'], [v.P * (v.p - v.q), 'That’s the difference in one year.']]) },
    [2, 9, (x) => `The first bank is ${x} miles away.`]),
  fr('twoaccounts', '123', (r, t) => { const P = r.int(2, 15) * 100, R = r.int(2, 15) * 100, p = r.int(2, 5), q = r.int(3, 8), y = t === 1 ? 1 : r.int(2, 4); return P !== R && p !== q ? { P, R, p, q, y } : null },
    (v) => `${v.who} puts ${dollars(v.P)} in an account at ${v.p}% simple interest a year and ${dollars(v.R)} in another at ${v.q}%.`, (v) => `How much interest do the two earn together in ${v.y === 1 ? 'one year' : `${v.y} years`}, in dollars?`,
    (v) => { const a = v.P * v.p * v.y, b = v.R * v.q * v.y; return cash(a + b, [`Each account has its own percent, so work them out one at a time.`, `First: ${v.y} × ${v.p}% of ${S(v.P)} = ${D(a)}. Second: ${v.y} × ${v.q}% of ${S(v.R)} = ${D(b)}.`, `Together: ${D(a)} + ${D(b)} = ${D(a + b)}.`], [[(v.P + v.R) * v.p * v.y, `That uses ${v.p}% for all the money.`], [(v.P + v.R) * v.q * v.y, `That uses ${v.q}% for all the money.`], [(v.P + v.R) * (v.p + v.q) * v.y, 'That adds the percents. Each one is only for its own account.'], ...(v.y > 1 ? [[(a + b) / v.y, 'That’s one year.'] as [number, string]] : [])]) },
    [3, 9, (x) => `Opening the accounts takes ${x} minutes.`, 5]),
  // ----- part of a year -----
  fr('summerloan', '23', months(200, 2400, 100), (v) => `${v.who} borrows ${dollars(v.P)} for ${v.m} months at ${v.p}% simple interest a year.`, () => 'How much interest is there to pay, in dollars?', (v) => partYear(v, YEAR), [2, 6, (x) => `The money buys ${x} used amplifiers.`]),
  fr('shortsave', '23', months(400, 6000, 200), (v) => `An account pays ${v.p}% simple interest a year. ${v.who} leaves ${dollars(v.P)} in it for ${v.m} months.`, () => 'How much interest does the money earn, in dollars?', (v) => partYear(v, YEAR), [3, 9, (x) => `The bank has ${x} branches.`]),
  fr('foodtruck', '23', months(1200, 12_000, 600), (v) => `A food truck owner borrows ${dollars(v.P)} for repairs at ${v.p}% simple interest a year. The loan is paid back in full after ${v.m} months.`, () => 'What is the total amount paid back, in dollars?', (v) => partYear(v, YEAR, true), [3, 9, (x) => `The repairs take ${x} days.`]),
  fr('triptotal', '23', months(300, 3600, 100), (v) => `A class saves ${dollars(v.P)} for a trip and puts it in an account with ${v.p}% simple interest a year. The trip is ${v.m} months away.`, () => 'How much money will be in the account by then, in dollars?', (v) => partYear(v, YEAR, true), [18, 32, (x) => `There are ${x} students in the class.`]),
  fr('kiln', '23', months(600, 4800, 200), (v) => `A pottery studio pays for a kiln with ${an(v.m)} ${v.m}-month loan of ${dollars(v.P)}. The rate is ${v.p}% simple interest a year.`, () => 'How much does the loan cost the studio in interest, in dollars?', (v) => partYear(v, YEAR), [2, 6, (x) => `The kiln fires ${x} shelves of pots at once.`]),
  // ----- finding the rate, the time or the start -----
  fr('findrate', '23', (r) => { const P = r.int(2, 40) * 100, p = r.int(2, 9), y = r.int(2, 6); return { P, y, i: (P * p * y) / 100 } },
    (v) => `In ${v.y} years, ${dollars(v.P)} in an account earned ${dollars(v.i)} of simple interest.`, () => 'What percent interest does the account pay each year?',
    (v) => { const e = v.i / v.y, p = (100 * e) / v.P; return sol(p, [`Simple interest is the same every year, so one year is ${S(v.i)} ÷ ${v.y} = ${S(e)}.`, `As a part of the starting amount, that’s ${S(e)}/${S(v.P)} = ${p}%.`], [[Q(100 * v.i, v.P), `That’s for all ${v.y} years together. The question asks for each year.`], [e, 'That’s how many dollars a year. The question asks for the percent.']]) },
    [2, 9, (x) => `The bank has ${x} branches in town.`]),
  fr('loanrate', '23', (r) => { const P = r.int(3, 60) * 100, p = r.int(3, 12), y = r.int(2, 5); return { P, y, a: P + (P * p * y) / 100 } },
    (v) => `${v.who} borrowed ${dollars(v.P)} and paid back ${dollars(v.a)} in all after ${v.y} years. The loan had simple interest.`, () => 'What was the interest rate, as a percent for each year?',
    (v) => { const i = v.a - v.P, e = i / v.y, p = (100 * e) / v.P; return sol(p, [`The interest is what was paid on top of the loan: ${S(v.a)} − ${S(v.P)} = ${S(i)}.`, `It’s the same every year, so one year is ${S(i)} ÷ ${v.y} = ${S(e)}.`, `As a part of the loan: ${S(e)}/${S(v.P)} = ${p}%.`], [[Q(100 * i, v.P), `That’s for all ${v.y} years together. The question asks for each year.`], [Q(100 * e, v.a), 'That’s out of the total paid back. The rate is a percent of the loan.'], [Q(100 * v.a, v.P * v.y), 'That uses the whole amount paid back. Only the part on top of the loan is interest.']]) },
    [3, 9, (x) => `The bank answered in ${x} days.`]),
  fr('howlong', '23', (r) => { const P = r.int(2, 40) * 100, p = r.int(2, 8), y = r.int(3, 12); return { P, p, i: (P * p * y) / 100 } },
    (v) => `${v.who} puts ${dollars(v.P)} in an account with ${v.p}% simple interest a year.`, (v) => `How many years does it take to earn ${dollars(v.i)} of interest?`,
    (v) => { const e = (v.P * v.p) / 100, y = v.i / e; return sol(y, [`One year earns ${v.p}% of ${S(v.P)} = ${S(e)}.`, `See how many of those make the interest: ${S(v.i)} ÷ ${S(e)} = ${y}.`], [[e, 'That’s how many dollars one year earns, not how many years.'], [Q(v.i, v.p), 'That divides by the percent alone. Find what one year earns first.']]) },
    [2, 9, (x) => `Opening the account takes ${x} minutes.`]),
  fr('grownto', '23', (r) => { const P = r.int(2, 40) * 100, p = r.int(2, 10), y = r.int(3, 10); return { P, p, a: P + (P * p * y) / 100 } },
    (v) => `An account starts with ${dollars(v.P)} and earns ${v.p}% simple interest a year. Nothing else goes in or out.`, (v) => `After how many years does it hold ${dollars(v.a)}?`,
    (v) => { const i = v.a - v.P, e = (v.P * v.p) / 100; return sol(i / e, [`The interest has to make up the difference: ${S(v.a)} − ${S(v.P)} = ${S(i)}.`, `One year earns ${v.p}% of ${S(v.P)} = ${S(e)}.`, `So it takes ${S(i)} ÷ ${S(e)} = ${i / e} years.`], [[Q(v.a, e), 'That makes interest cover the starting amount too. It was there already.'], [e, 'That’s how many dollars one year earns, not how many years.']]) },
    [3, 9, (x) => `The bank is open ${x} hours a day.`]),
  fr('startfrom', '3', (r) => { const P = r.int(2, 50) * 100, p = r.int(2, 9), y = r.int(2, 6); return { p, y, i: (P * p * y) / 100 } },
    (v) => `At ${v.p}% simple interest a year, ${v.who}’s savings earned ${dollars(v.i)} of interest in ${v.y} years.`, () => 'How much money was saved at the start, in dollars?',
    (v) => { const e = v.i / v.y, P = (100 * e) / v.p; return sol(P, [`One year earned ${S(v.i)} ÷ ${v.y} = ${S(e)}.`, `That is ${v.p}% of the starting amount, so divide to get the whole: ${S(e)} ÷ ${v.p}% = ${S(P)}.`], [[Q(100 * v.i, v.p), `That treats all ${v.y} years of interest as one year’s.`], [Q(v.i * v.p * v.y, 100), 'That takes interest on the interest. The starting amount is much more than what it earned.']]) }),
  fr('scholarship', '3', (r) => { const p = r.pick([2, 4, 5, 8]), a = r.int(4, 30) * 100; return { p, a } },
    (v) => `A school wants to give a prize of ${dollars(v.a)} every year, paid only from interest. The money will sit in an account with ${v.p}% simple interest a year.`, () => 'How much must be in the account, in dollars?',
    (v) => sol((100 * v.a) / v.p, [`One year’s interest has to be the prize, so ${S(v.a)} is ${v.p}% of the account.`, `Divide to get the whole: ${S(v.a)} ÷ ${v.p}% = ${S((100 * v.a) / v.p)}.`], [[Q(v.a * v.p, 100), `That’s ${v.p}% of the prize. The prize is ${v.p}% of the account.`], [v.a * v.p, 'That multiplies by the percent without turning it into a part of 100.']])),
  // ----- several steps -----
  fr('ratechange', '3', (r) => { const P = r.int(4, 40) * 100, p = r.int(2, 5), q = p + r.int(1, 4), y = r.int(2, 4), z = r.int(2, 4); return y !== z ? { P, p, q, y, z } : null },
    (v) => `An account with ${dollars(v.P)} in it pays ${v.p}% simple interest a year for ${v.y} years, then ${v.q}% a year for the next ${v.z} years.`, () => 'How much interest does it pay in all, in dollars?',
    (v) => { const a = v.P * v.p * v.y, b = v.P * v.q * v.z; return cash(a + b, [`First part: ${v.y} × ${v.p}% of ${S(v.P)} = ${D(a)}.`, `Second part, on the same starting amount: ${v.z} × ${v.q}% of ${S(v.P)} = ${D(b)}.`, `Add them: ${D(a)} + ${D(b)} = ${D(a + b)}.`], [[v.P * v.p * (v.y + v.z), 'That uses the first percent the whole time.'], [v.P * v.q * (v.y + v.z), 'That uses the second percent the whole time.'], [v.P * (v.p + v.q) * (v.y + v.z), 'That adds the percents. They’re for different years.']]) }),
  fr('moreadded', '3', (r) => { const P = r.int(3, 20) * 100, R = r.int(2, 15) * 100, p = r.int(2, 8), y = r.int(1, 3), z = r.int(2, 4); return y + 1 !== z ? { P, R, p, y: y + 1, z } : null },
    (v) => `${v.who} opens an account with ${dollars(v.P)} at ${v.p}% simple interest a year. After ${v.y} years ${v.who} adds ${dollars(v.R)} more, and then waits another ${v.z} years.`, () => 'How much interest does the account earn in all, in dollars?',
    (v) => { const a = v.P * v.p * (v.y + v.z), b = v.R * v.p * v.z; return cash(a + b, [`The first ${dollars(v.P)} is there for all ${v.y} + ${v.z} = ${v.y + v.z} years: ${v.y + v.z} × ${v.p}% of ${S(v.P)} = ${D(a)}.`, `The added money is there for only ${v.z} years: ${v.z} × ${v.p}% of ${S(v.R)} = ${D(b)}.`, `Add them: ${D(a)} + ${D(b)} = ${D(a + b)}.`], [[(v.P + v.R) * v.p * (v.y + v.z), 'That has all the money in the account from the start.'], [a, 'That leaves out the interest on the money that was added.'], [v.P * v.p * v.y + v.R * v.p * v.z, `That stops the first ${dollars(v.P)} from earning after ${v.y} years. It stays in.`]]) }),
  fr('costofcar', '3', (r) => { const c = r.int(30, 90) * 100, d = r.int(5, 20) * 100, p = r.int(3, 9), y = r.int(2, 5); return c - d >= 2000 ? { c, d, p, y } : null },
    (v) => `A used car costs ${dollars(v.c)}. ${v.who} pays ${dollars(v.d)} now and borrows the rest for ${v.y} years at ${v.p}% simple interest a year.`, () => 'How much interest is there to pay, in dollars?',
    (v) => { const P = v.c - v.d, i = P * v.p * v.y; return cash(i, [`Only the rest is borrowed: ${S(v.c)} − ${S(v.d)} = ${S(P)}.`, `One year of interest on that is ${v.p}% of ${S(P)} = ${D(P * v.p)}.`, `Over ${v.y} years: ${v.y} × ${D(P * v.p)} = ${D(i)}.`], [[v.c * v.p * v.y, 'That charges interest on the whole price. Part of it was paid right away.'], [P * v.p, `That’s one year. There are ${v.y}.`], [v.d * v.p * v.y, 'That charges interest on the part that was paid right away.']]) }),
  fr('goal', '3', (r) => { const P = r.int(5, 30) * 100, p = r.int(2, 6), y = r.int(2, 5), short = r.int(4, 30) * 10; return { P, p, y, g: P + (P * p * y) / 100 + short } },
    (v) => `${v.who} wants ${dollars(v.g)} for a drum set. An account now holds ${dollars(v.P)} and earns ${v.p}% simple interest a year.`, (v) => `After ${v.y} years, how much money will still be missing, in dollars?`,
    (v) => { const i = (v.P * v.p * v.y) / 100, all = v.P + i; return sol(v.g - all, [`Interest: ${v.y} × ${v.p}% of ${S(v.P)} = ${S(i)}.`, `The account will hold ${S(v.P)} + ${S(i)} = ${S(all)}.`, `Compare that with the goal: ${S(v.g)} − ${S(all)} = ${S(v.g - all)}.`], [[v.g - v.P, 'That leaves out the interest.'], [all, 'That’s how much there will be. The question asks what’s missing.'], [v.g - v.P - (v.P * v.p) / 100, `That counts one year of interest. There are ${v.y}.`]]) }),
  fr('earlypay', '3', (r) => { const P = r.int(6, 60) * 100, p = r.int(3, 9), y = r.int(4, 8), z = r.int(1, y - 2); return { P, p, y, z } },
    (v) => `A shop has ${an(v.y)} ${v.y}-year loan of ${dollars(v.P)} at ${v.p}% simple interest a year. It pays everything back ${v.z === 1 ? 'a year' : `${v.z} years`} early.`, () => 'How much interest does it pay, in dollars?',
    (v) => { const k = v.y - v.z, i = v.P * v.p * k; return cash(i, [`The loan lasts only ${v.y} − ${v.z} = ${k} years.`, `One year of interest is ${v.p}% of ${S(v.P)} = ${D(v.P * v.p)}.`, `Over ${k} years: ${k} × ${D(v.P * v.p)} = ${D(i)}.`], [[v.P * v.p * v.y, 'That’s for the full loan. It was paid back early.'], [v.P * v.p * v.z, 'That’s the interest the shop doesn’t have to pay.']]) }),
]
