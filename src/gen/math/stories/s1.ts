// Strand 1's stories: what a remainder means, and problems with several steps.

import { an, fr, pl, S, sol, type Frame, type Solved, type Told } from './kit.ts'

// ---------- 1.07 What a remainder means ----------

type Kind = 'up' | 'down' | 'left' | 'short'
const divided = (v: Told) => `${v.q} × ${v.k} = ${S(v.q * v.k)}, and ${S(v.n)} − ${S(v.q * v.k)} = ${v.r}. That’s ${v.q} full groups of ${v.k}, with ${v.r} left over.`
function remainder(kind: Kind, v: Told, why: string): Solved {
  const { k, q, r } = v
  if (kind === 'up') {
    return sol(q + 1, [divided(v), `${why}: ${q} + 1 = ${q + 1}.`], [
      [q, `That’s only the full ones. The last ${r} still ${r === 1 ? 'has' : 'have'} to go somewhere.`],
      [r, 'That’s what’s left over after the full groups, not how many groups it takes.'],
    ])
  }
  if (kind === 'down') {
    return sol(q, [divided(v), `${why}, so the answer is ${q}.`], [
      [q + 1, `That counts one that isn’t full: only ${r} ${r === 1 ? 'is' : 'are'} left for it, and it takes ${k}.`],
      [r, 'That’s what’s left over. The question asks how many full ones there are.'],
    ])
  }
  if (kind === 'left') {
    return sol(r, [divided(v), `${why}, so the answer is ${r}.`], [
      [q, 'That’s how many full groups there are. The question asks for the part after them.'],
      [k - r, `That’s how many more would make another full ${k}.`],
    ])
  }
  return sol(k - r, [divided(v), `${why}: ${k} − ${r} = ${k - r}.`], [
    [r, 'That’s how many are in the last one already. The question asks how many it still has room for.'],
    [q, 'That’s how many are full.'],
  ])
}
/** Groups of one of `ks`; q full groups, never exactly. */
const split = (ks: readonly number[], qs: readonly [number, number][]): Frame['pick'] => (r, tier) => {
  const k = r.pick(ks), [lo, hi] = qs[Math.min(tier, qs.length) - 1], q = r.int(lo, hi), left = r.int(1, k - 1)
  return { k, q, r: left, n: k * q + left }
}
const STEPS: [number, number][] = [[3, 8], [6, 12], [11, 24]]
const rem = (kind: Kind, key: string, tiers: string, ks: readonly number[], qs: [number, number][], story: Frame['story'], ask: Frame['ask'], why: string, extra?: Parameters<typeof fr>[6]): Frame =>
  fr(key, tiers, split(ks, qs), story, ask, (v) => remainder(kind, v, why), extra)

export const S107: Frame[] = [
  rem('up', 'vans', '12', [5, 6, 7, 8], [[3, 6], [5, 9]],
    (v) => `${v.n} students are going to a robotics meet by van. Each van has room for ${v.k} students.`,
    () => 'How many vans do they need?', 'Every student needs a seat, so the ones left over take one more van'),
  rem('up', 'screws', '12', [10, 12, 20, 25], [[3, 6], [6, 11]],
    (v) => `${v.who} needs ${v.n} screws to build some shelves. The screws are sold only in packs of ${v.k}.`,
    (v) => `How many packs does ${v.who} have to buy?`, 'The last few screws have to come from another pack'),
  rem('up', 'eggs', '123', [12, 18], [[3, 7], [6, 12], [9, 20]],
    (v) => `A farm stand has ${v.n} eggs to pack. Each carton holds ${v.k} eggs.`,
    () => 'How many cartons does it take to hold every egg?', 'The eggs left over still need a carton, even one that isn’t full',
    [4, 7, (x) => `A full carton sells for $${x}.`]),
  rem('up', 'chairs', '23', [9, 11, 14, 16], [[3, 6], [5, 9], [8, 15]],
    (v) => `A band needs ${v.n} chairs set out for a concert. One row fits ${v.k} chairs.`,
    () => 'How many rows does it take to fit all the chairs?', 'The chairs left over go in a row of their own',
    [6, 12, (x) => `The concert lasts ${x} minutes.`, 5]),
  rem('up', 'videos', '12', [8, 9, 12, 15], STEPS,
    (v) => `${v.who} has ${v.n} videos to save. One memory card holds ${v.k} of them.`,
    (v) => `How many memory cards does ${v.who} need?`, 'The videos left over need a card too'),
  rem('up', 'pages', '12', [12, 15, 20, 25], [[3, 8], [6, 14]],
    (v) => `${v.who} has ${v.n} pages left in a book and reads ${v.k} pages a day.`,
    () => 'How many days will it take to finish the book?', 'The pages left over take part of one more day'),
  rem('up', 'ferry', '23', [14, 16, 18, 24], [[3, 6], [5, 9], [8, 15]],
    (v) => `A small ferry carries ${v.k} bikes on each trip. ${v.n} bikes are waiting to cross.`,
    () => 'How many trips will it take to carry them all?', 'The bikes left over still have to cross, so there’s one more trip',
    [2, 7, (x) => `Each crossing takes ${x} minutes.`, 5]),
  rem('up', 'lights', '23', [12, 15, 16], [[3, 6], [4, 9], [8, 14]],
    (v) => `A stage crew needs ${v.n} feet of light strip. The strip comes only in ${v.k}-foot rolls.`,
    () => 'How many rolls should the crew buy?', 'The last few feet have to come from another roll',
    [9, 24, (x) => `Each roll costs $${x}.`]),
  rem('up', 'tents', '12', [3, 4, 6], [[4, 9], [8, 15]],
    (v) => `${v.n} campers are sleeping in tents. Each tent fits ${v.k} campers.`,
    () => 'How many tents do they need?', 'The campers left over need a tent as well'),
  rem('up', 'skateboard', '23', [12, 14, 15, 18], [[3, 6], [4, 8], [7, 12]],
    (v) => `${v.who} is saving for a skateboard that costs $${v.n}. Starting from nothing, ${v.who} saves $${v.k} each week.`,
    () => 'After how many weeks will there be enough money to buy it?', 'After the full weeks there’s still a little to go, and it takes one more week',
    [3, 9, (x) => `The shop has ${x} of them in stock.`]),
  rem('down', 'beads', '12', [15, 18, 20, 24], [[3, 6], [5, 12]],
    (v) => `${v.who} has ${v.n} beads. One bracelet takes ${v.k} beads.`,
    (v) => `How many whole bracelets can ${v.who} make?`, 'The beads left over aren’t enough for another bracelet'),
  rem('down', 'arcade', '12', [3, 4, 6, 7], [[4, 9], [8, 15]],
    (v) => `${v.who} has ${v.n} tokens at an arcade. Every game takes ${v.k} tokens.`,
    (v) => `How many games can ${v.who} play?`, 'The tokens left over don’t pay for another game'),
  rem('down', 'cord', '123', [14, 16, 18, 22], [[3, 6], [4, 9], [8, 15]],
    (v) => `A cord is ${v.n} inches long. ${v.who} cuts it into laces that are each ${v.k} inches long.`,
    (v) => `How many full-length laces can ${v.who} cut?`, 'The piece left over is too short for another lace',
    [3, 8, (x) => `The cord is ${x} millimeters thick.`]),
  rem('down', 'quiz', '12', [5, 6, 7, 8], STEPS,
    (v) => `${v.n} people signed up for a quiz night. A team must have exactly ${v.k} people.`,
    () => 'How many full teams can they make?', 'The people left over aren’t enough for another team'),
  rem('down', 'songs', '23', [4, 5, 6, 7], [[4, 8], [6, 11], [9, 16]],
    (v) => `A band has ${v.n} minutes on stage. Every one of its songs takes ${v.k} minutes.`,
    () => 'How many whole songs can the band play?', 'The minutes left over are too few for a whole song',
    [3, 6, (x) => `The band has ${x} members.`]),
  rem('down', 'pancakes', '12', [3, 4, 6], [[3, 7], [5, 12]],
    (v) => `${v.who} has ${v.n} eggs. Each batch of pancakes takes ${v.k} eggs.`,
    (v) => `How many full batches can ${v.who} make?`, 'The eggs left over aren’t enough for another batch'),
  rem('down', 'batteries', '23', [4, 6, 8], [[5, 9], [7, 14], [12, 24]],
    (v) => `Each robot in a lab runs on ${v.k} batteries. The lab has ${v.n} charged batteries.`,
    () => 'How many robots can run at the same time?', 'The batteries left over can’t run another robot',
    [2, 5, (x) => `A battery takes ${x} hours to charge.`]),
  rem('down', 'planters', '23', [8, 9, 12, 15], [[3, 6], [6, 11], [10, 18]],
    (v) => `It takes ${v.k} scoops of soil to fill a planter. ${v.who} has a bag with ${v.n} scoops in it.`,
    (v) => `How many planters can ${v.who} fill?`, 'The scoops left over don’t fill another planter',
    [2, 6, (x) => `Each planter gets ${x} flowers.`]),
  rem('left', 'stickers', '12', [4, 5, 6, 7, 8, 9], [[4, 9], [8, 15]],
    (v) => `${v.who} shares ${v.n} stickers equally among ${v.k} friends, giving each friend as many as possible.`,
    () => 'How many stickers are left over?', 'Another round would need one more sticker for every friend, and there aren’t enough'),
  rem('left', 'ribbon', '12', [8, 9, 12, 15], STEPS,
    (v) => `${v.who} cuts ${an(v.n)} ${v.n} cm ribbon into as many ${v.k} cm pieces as possible.`,
    () => 'How many centimeters of ribbon are left over?', 'The question asks for the bit after the last full piece'),
  rem('left', 'seedlings', '123', [11, 13, 15, 18], [[3, 6], [5, 9], [9, 15]],
    (v) => `A gardener plants ${v.n} seedlings in rows of ${v.k}, filling each row before starting the next. The last row isn’t full.`,
    () => 'How many seedlings are in the last row?', 'What’s left after the full rows is the last row',
    [6, 12, (x) => `The rows are ${x} inches apart.`]),
  rem('left', 'cards', '12', [5, 6, 7, 8], [[4, 9], [7, 14]],
    (v) => `${v.n} cards are dealt out equally to ${v.k} players, as many cards each as possible.`,
    () => 'How many cards are not dealt?', 'Too few are left to give every player one more'),
  rem('left', 'seconds', '23', [60], [[2, 3], [2, 6], [5, 14]],
    (v) => `A video is ${v.n} seconds long. The player shows its length as minutes and seconds.`,
    () => 'What number does it show for the seconds?', 'A minute is 60 seconds, and the seconds shown are what’s left after the full minutes',
    [2, 9, (x) => `The video has ${x} chapters.`]),
  rem('left', 'program', '12', [7], [[3, 7], [6, 14]],
    (v) => `A summer program lasts ${v.n} days. ${v.who} counts it as some full weeks and a few more days.`,
    () => 'How many days are left over after the full weeks?', 'A week is 7 days, and the question asks for the days after the last full one'),
  rem('left', 'notebooks', '23', [3, 4, 6, 7], [[3, 7], [5, 11], [8, 15]],
    (v) => `Notebooks cost $${v.k} each. ${v.who} has $${v.n} and buys as many as possible.`,
    () => 'How much money is left over, in dollars?', 'The money left isn’t enough for another notebook',
    [6, 12, (x) => `Each notebook has ${x} pages.`, 10]),
  rem('left', 'bulbs', '123', [5, 6, 7, 8], [[3, 7], [6, 14], [12, 24]],
    (v) => `Lights on a string follow a pattern of ${v.k} colors that repeats in the same order. The pattern starts at light 1.`,
    (v) => `Light number ${v.n} has the same color as which one of lights 1 to ${v.k}?`, 'The pattern starts over after every full one, and the lights left over count on from there',
    [8, 20, (x) => `The string is ${x} feet long.`]),
  rem('short', 'mugs', '23', [6, 8, 12], [[3, 7], [5, 11], [9, 18]],
    (v) => `${v.who} packs ${v.n} mugs into boxes of ${v.k}, filling each box before starting the next.`,
    () => 'How many more mugs would fill the last box?', 'The last box has the mugs left over in it, so find what it still needs',
    [5, 14, (x) => `Each mug sells for $${x}.`]),
  rem('short', 'album', '23', [6, 8, 9], [[3, 7], [5, 11], [9, 18]],
    (v) => `Every page of a photo album holds ${v.k} photos. ${v.who} puts in ${v.n} photos, filling each page before starting the next.`,
    () => 'How many empty spots are there on the last page used?', 'The last page has the photos left over on it, and the rest of its spots are empty',
    [3, 8, (x) => `The album cost $${x + 9}.`]),
  fr('rent', '3', (r) => { const k = r.pick([5, 6, 7, 8]), q = r.int(3, 9), left = r.int(1, k - 1); return { k, q, r: left, n: k * q + left, c: r.int(8, 18) * 5 } },
    (v) => `${v.n} musicians need rides to a show. Each van seats ${v.k} of them and costs $${v.c} to rent.`,
    () => 'How much will it cost to rent enough vans for everyone, in dollars?',
    (v) => sol((v.q + 1) * v.c, [divided(v), `The musicians left over need a van too: ${v.q} + 1 = ${v.q + 1} vans.`, `Each van costs the same, so multiply: ${v.q + 1} × ${v.c} = ${S((v.q + 1) * v.c)}.`], [
      [v.q * v.c, `That pays for ${v.q} vans, which leaves out the last ${pl(v.r, 'musician')}.`], [v.q + 1, 'That’s how many vans they need. The question asks for the cost.'],
    ])),
  fr('candles', '3', (r) => { const k = r.pick([6, 7, 8, 9]), q = r.int(6, 14), left = r.int(1, k - 1); return { k, q, r: left, n: k * q + left, c: r.int(7, 16) } },
    (v) => `${v.who} has ${v.n} ounces of wax, and every candle takes ${v.k} ounces. The candles sell for $${v.c} each.`,
    (v) => `If ${v.who} makes and sells as many candles as possible, how much money do they bring in, in dollars?`,
    (v) => sol(v.q * v.c, [divided(v), `The wax left over isn’t enough for another candle, so there are ${v.q} candles.`, `Each one sells for the same price, so multiply: ${v.q} × ${v.c} = ${S(v.q * v.c)}.`], [
      [(v.q + 1) * v.c, `That sells one candle too many: only ${pl(v.r, 'ounce')} of wax ${v.r === 1 ? 'is' : 'are'} left for it.`], [v.q, 'That’s how many candles there are. The question asks for the money.'],
    ])),
  fr('shelves', '3', (r) => { const k = r.pick([14, 16, 18, 22]), q = r.int(5, 11), left = r.int(1, k - 1); return { k, q, r: left, n: k * q + left, h: r.int(2, q - 2) } },
    (v) => `A classroom has ${v.n} books to put away and ${v.h} empty shelves. Each shelf holds ${v.k} books.`,
    () => 'How many more shelves does it take to fit every book?',
    (v) => sol(v.q + 1 - v.h, [divided(v), `The books left over need a shelf too, so it takes ${v.q} + 1 = ${v.q + 1} shelves in all.`, `Take away the ones already there: ${v.q + 1} − ${v.h} = ${v.q + 1 - v.h}.`], [
      [v.q - v.h, 'That leaves out the books after the last full shelf.'], [v.q + 1, 'That’s all the shelves it takes. Some are there already.'],
    ])),
  fr('rafts', '3', (r) => { const k = r.pick([6, 7, 8, 9]), a = r.int(23, 58), b = r.int(21, 57), n = a + b; return n % k ? { k, a, b, n, q: Math.floor(n / k), r: n % k } : null },
    (v) => `${v.a} seventh graders and ${v.b} eighth graders are going rafting together. Each raft holds ${v.k} students.`,
    () => 'What is the smallest number of rafts that fits everyone?',
    (v) => sol(v.q + 1, [`They share the rafts, so add first: ${v.a} + ${v.b} = ${v.n} students.`, divided(v), `The ones left over need a raft: ${v.q} + 1 = ${v.q + 1}.`], [
      [v.q, `That leaves ${pl(v.r, 'student')} without a raft.`], [v.r, 'That’s how many students are left after the full rafts.'],
    ])),
]

// ---------- 1.15 Word problems with several steps ----------

/** Two of a name's things, added or compared: "4 × 6 = 24". */
const mul = (a: number, b: number) => `${S(a)} × ${S(b)} = ${S(a * b)}`

export const S115: Frame[] = [
  fr('shirts', '12', (r, t) => { const n = r.int(12, t === 1 ? 30 : 60), p = r.int(8, 18), c = r.int(4, 15) * 10 + (t === 1 ? 0 : r.int(1, 9)); return n * p - c >= 40 ? { n, p, c } : null },
    (v) => `${v.who} prints ${v.n} shirts and sells them for $${v.p} each. The supplies cost $${v.c} in all.`,
    () => 'How much money is left after paying for the supplies, in dollars?',
    (v) => sol(v.n * v.p - v.c, [`Every shirt brings in the same amount, so multiply: ${mul(v.n, v.p)}.`, `The supplies come out of that, so subtract: ${S(v.n * v.p)} − ${v.c} = ${S(v.n * v.p - v.c)}.`], [
      [v.n * v.p, 'That’s before paying for the supplies.'], [v.n * v.p + v.c, 'That adds the cost of the supplies. Paying for them takes money away.'],
    ])),
  fr('aisle', '12', (r, t) => { const a = r.int(8, t === 1 ? 14 : 28), b = r.int(11, t === 1 ? 18 : 26); return { a, b, c: r.int(6, 2 * b) } },
    (v) => `A hall has ${v.a} rows with ${v.b} chairs in each row. To make space for a stage, ${v.c} chairs are taken out.`,
    () => 'How many chairs are left?',
    (v) => sol(v.a * v.b - v.c, [`Equal rows, so multiply: ${mul(v.a, v.b)} chairs.`, `Some are taken out, so subtract: ${S(v.a * v.b)} − ${v.c} = ${S(v.a * v.b - v.c)}.`], [
      [v.a * v.b, 'That’s how many there were before any were taken out.'], [v.a * v.b + v.c, 'That adds the chairs that were taken out.'],
    ])),
  fr('tickets', '12', (r, t) => ({ a: r.int(3, t === 1 ? 9 : 18) * 10, p: r.int(4, 8), b: r.int(12, t === 1 ? 40 : 95), q: r.int(9, 15) }),
    (v) => `A school play sells ${v.a} student tickets at $${v.p} each and ${v.b} adult tickets at $${v.q} each.`,
    () => 'How much money does the play take in, in dollars?',
    (v) => sol(v.a * v.p + v.b * v.q, [`The two kinds have different prices, so work out each one: ${mul(v.a, v.p)} and ${mul(v.b, v.q)}.`, `Then add them: ${S(v.a * v.p)} + ${S(v.b * v.q)} = ${S(v.a * v.p + v.b * v.q)}.`], [
      [(v.a + v.b) * v.p, 'That charges everyone the student price.'], [(v.a + v.b) * v.q, 'That charges everyone the adult price.'], [v.a * v.p, 'That’s the student tickets only.'],
    ])),
  fr('supplies', '12', (r, t) => ({ a: r.int(3, t === 1 ? 6 : 12), p: r.int(3, 9), b: r.int(12, 48) }),
    (v) => `${v.who} buys ${v.a} notebooks at $${v.p} each and one calculator for $${v.b}.`,
    () => 'What is the total cost, in dollars?',
    (v) => sol(v.a * v.p + v.b, [`The notebooks all cost the same, so multiply: ${mul(v.a, v.p)}.`, `There’s one calculator, so add it once: ${v.a * v.p} + ${v.b} = ${v.a * v.p + v.b}.`], [
      [v.a * (v.p + v.b), 'That buys a calculator with every notebook. There’s only one.'], [v.p + v.b, 'That counts only one notebook.'],
    ])),
  fr('novel', '12', (r, t) => { const a = r.int(12, t === 1 ? 25 : 38), d = r.int(4, t === 1 ? 8 : 12), left = r.int(18, 140); return { a, d, n: a * d + left } },
    (v) => `A novel has ${v.n} pages. ${v.who} has read ${v.a} pages a day for ${v.d} days.`,
    () => 'How many pages are left to read?',
    (v) => sol(v.n - v.a * v.d, [`The same number of pages every day, so multiply: ${mul(v.a, v.d)} pages read.`, `What’s left is the rest of the novel: ${v.n} − ${v.a * v.d} = ${v.n - v.a * v.d}.`], [
      [v.a * v.d, 'That’s how many pages have been read already.'], [v.n - v.a, 'That takes away only one day of reading.'],
    ])),
  fr('pizza', '12', (r, t) => { const k = r.int(3, t === 1 ? 6 : 9), each = r.int(6, 14), total = k * each, b = r.int(7, 18); return total - b >= 18 ? { k, a: total - b, b } : null },
    (v) => `${v.k} friends order pizza for $${v.a} and drinks for $${v.b}. They split the whole cost equally.`,
    () => 'How much does each friend pay, in dollars?',
    (v) => sol((v.a + v.b) / v.k, [`They share the whole cost, so add first: ${v.a} + ${v.b} = ${v.a + v.b}.`, `Then divide it equally: ${v.a + v.b} ÷ ${v.k} = ${(v.a + v.b) / v.k}.`], [
      [v.a + v.b, 'That’s the whole cost. Each friend pays an equal part of it.'], ...(v.a % v.k ? [] : [[v.a / v.k, 'That splits the pizza but leaves out the drinks.'] as [number, string]]),
    ])),
  fr('guitar', '12', (r, t) => ({ a: r.int(3, t === 1 ? 7 : 11) * 5, b: r.int(8, t === 1 ? 12 : 21) * 5 }),
    (v) => `${v.who} practices guitar for ${v.a} minutes on each of the 5 weekdays and for ${v.b} minutes on Saturday. Sunday is a day off.`,
    () => 'How many minutes of practice is that in a week?',
    (v) => sol(5 * v.a + v.b, [`The 5 weekdays are the same, so multiply: ${mul(5, v.a)}.`, `Saturday is different, so add it on its own: ${5 * v.a} + ${v.b} = ${5 * v.a + v.b}.`], [
      [v.a + v.b, 'That counts only one weekday. There are 5.'], [5 * v.a, 'That leaves out Saturday.'], [6 * v.a, 'That gives Saturday the same time as a weekday.'],
    ])),
  fr('oranges', '12', (r, t) => { const a = r.int(4, t === 1 ? 9 : 16), b = r.pick([24, 30, 36, 40, 45, 48]), c = r.pick([5, 6, 8, 9, 12]); return (a * b) % c === 0 && a * b !== c * b ? { a, b, c } : null },
    (v) => `${v.a} crates arrive with ${v.b} oranges in each one. The oranges are repacked into bags of ${v.c}.`,
    () => 'How many full bags does that make?',
    (v) => sol((v.a * v.b) / v.c, [`Find how many oranges there are: ${mul(v.a, v.b)}.`, `Then see how many groups of ${v.c} are in that: ${S(v.a * v.b)} ÷ ${v.c} = ${S((v.a * v.b) / v.c)}.`], [
      [v.a * v.b, 'That’s how many oranges there are, not how many bags.'], [v.a * v.b * v.c, 'That multiplies by the bag size. Putting things into groups divides.'],
    ])),
  fr('keyboard', '12', (r, t) => { const w = r.int(6, t === 1 ? 12 : 24), k = r.int(4, t === 1 ? 9 : 14), a = r.int(15, 80); return { w, a, n: w * k + a } },
    (v) => `${v.who} wants a keyboard that costs $${v.n} and already has $${v.a}. From now on, ${v.who} saves $${v.w} every week.`,
    () => 'How many weeks of saving will it take to have enough?',
    (v) => sol((v.n - v.a) / v.w, [`Some of the money is there already, so subtract to find what’s missing: ${v.n} − ${v.a} = ${v.n - v.a}.`, `It comes in equal amounts, so divide: ${v.n - v.a} ÷ ${v.w} = ${(v.n - v.a) / v.w}.`], [
      [v.n - v.a, 'That’s how many dollars are still missing, not how many weeks.'], ...(v.n % v.w ? [] : [[v.n / v.w, 'That starts from nothing. Some of the money is there already.'] as [number, string]]),
    ])),
  fr('tulips', '123', (r, t) => { const a = r.int(5, t === 1 ? 9 : 18), b = r.int(12, t === 1 ? 20 : 34), c = r.int(4, 14), d = r.int(8, 24); return a * b - c * d >= 9 && a !== c ? { a, b, c, d } : null },
    (v) => `A park has ${v.a} rows of ${v.b} tulips and ${v.c} rows of ${v.d} daffodils.`,
    () => 'How many more tulips than daffodils are there?',
    (v) => sol(v.a * v.b - v.c * v.d, [`Count each kind first: ${mul(v.a, v.b)} tulips and ${mul(v.c, v.d)} daffodils.`, `“How many more” compares them, so subtract: ${v.a * v.b} − ${v.c * v.d} = ${v.a * v.b - v.c * v.d}.`], [
      [v.a * v.b + v.c * v.d, 'That’s how many flowers there are together. The question compares them.'], [Math.abs(v.b - v.d), 'That compares one row of each.'],
    ]), [3, 9, (x) => `The park has ${x} gardeners.`]),
  fr('printing', '12', (r, t) => { const p = r.int(6, t === 1 ? 12 : 24), m = r.int(5, t === 1 ? 12 : 20), a = r.int(20, 90); return p * m - a >= 20 ? { p, a, b: p * m - a } : null },
    (v) => `A printer makes ${v.p} posters a minute. ${v.who} needs ${v.a} posters for a science fair and ${v.b} for a concert.`,
    () => 'How many minutes will all the posters take?',
    (v) => sol((v.a + v.b) / v.p, [`One printer makes them all, so add first: ${v.a} + ${v.b} = ${v.a + v.b} posters.`, `It makes ${v.p} each minute, so divide: ${v.a + v.b} ÷ ${v.p} = ${(v.a + v.b) / v.p}.`], [
      [v.a + v.b, 'That’s how many posters there are, not how many minutes.'], [v.a + v.b - v.p, 'That takes away one minute of printing.'],
    ])),
  fr('games', '12', (r, t) => { const a = r.int(9, 24), b = a + r.int(4, 15); return { n: r.int(12, t === 1 ? 30 : 75), a, b } },
    (v) => `A shop buys ${v.n} board games for $${v.a} each. It sells all of them for $${v.b} each.`,
    () => 'How much more money comes in than the games cost, in dollars?',
    (v) => sol(v.n * (v.b - v.a), [`Each game brings in more than it cost: ${v.b} − ${v.a} = ${v.b - v.a} dollars.`, `That happens with every game, so multiply: ${mul(v.n, v.b - v.a)}.`], [
      [v.b - v.a, 'That’s the difference on one game.'], [v.n * v.b, 'That’s all the money that comes in, before what the games cost.'],
    ])),
  fr('teams', '12', (r, t) => ({ a: r.int(8, t === 1 ? 15 : 34), b: r.int(8, t === 1 ? 15 : 34), h: r.int(3, t === 1 ? 6 : 9) }),
    (v) => `One team builds ${v.a} kits an hour and another team builds ${v.b} kits an hour. Both teams work for ${v.h} hours.`,
    () => 'How many kits do they build in all?',
    (v) => sol((v.a + v.b) * v.h, [`Together they build ${v.a} + ${v.b} = ${v.a + v.b} kits an hour.`, `They do that every hour, so multiply: ${mul(v.a + v.b, v.h)}.`], [
      [v.a + v.b, 'That’s one hour of work.'], [v.a * v.h + v.b, 'That multiplies only the first team’s kits by the hours.'],
    ])),
  fr('points', '12', (r, t) => { const xs = [r.int(8, 30), r.int(8, 30), r.int(8, 30)], total = xs[0] + xs[1] + xs[2] + r.int(6, 28); return { a: xs[0], b: xs[1], c: xs[2], n: t === 1 ? Math.ceil(total / 10) * 10 : total } },
    (v) => `A team scores ${v.a}, ${v.b} and ${v.c} points in its first three games.`,
    (v) => `How many points must it score in the fourth game to reach ${v.n} points in all?`,
    (v) => sol(v.n - v.a - v.b - v.c, [`Add what it has so far: ${v.a} + ${v.b} + ${v.c} = ${v.a + v.b + v.c}.`, `The fourth game has to make up the rest: ${v.n} − ${v.a + v.b + v.c} = ${v.n - v.a - v.b - v.c}.`], [
      [v.a + v.b + v.c, 'That’s what the team has after three games.'], [v.n - v.c, 'That takes away only the third game.'],
    ])),
  fr('stamps', '123', (r, t) => ({ a: r.int(12, 48), k: r.int(4, t === 1 ? 8 : 15), b: r.int(6, t === 1 ? 12 : 24) }),
    (v) => `${v.who} gives ${v.a} stamps to ${v.pal}. The rest go into ${v.k} envelopes, with ${v.b} stamps in each one and none left over.`,
    (v) => `How many stamps did ${v.who} have at the start?`,
    (v) => sol(v.k * v.b + v.a, [`Work backward. The envelopes hold ${mul(v.k, v.b)} stamps.`, `Before that, ${v.a} were given away, so put them back: ${v.k * v.b} + ${v.a} = ${v.k * v.b + v.a}.`], [
      [v.k * v.b, 'That’s what was left after giving some away.'], [v.k * v.b - v.a, 'That takes away the stamps that were given away. At the start they were still there.'],
    ]), [3, 9, (x) => `${x} of the stamps in the envelopes are from Japan.`]),
  fr('busline', '12', (r, t) => { const a = r.int(20, t === 1 ? 40 : 58), b = r.int(6, a - 6), c = r.int(4, 22), d = r.int(3, a - b + c - 3); return { a, b, c, d } },
    (v) => `A bus leaves the station with ${v.a} riders. At the first stop ${v.b} get off and ${v.c} get on. At the second stop ${v.d} get off.`,
    () => 'How many riders are on the bus after the second stop?',
    (v) => sol(v.a - v.b + v.c - v.d, [`At the first stop, take away those who get off and add those who get on: ${v.a} − ${v.b} + ${v.c} = ${v.a - v.b + v.c}.`, `At the second stop more get off: ${v.a - v.b + v.c} − ${v.d} = ${v.a - v.b + v.c - v.d}.`], [
      [v.a - v.b + v.c, 'That’s after the first stop only.'], [v.a + v.b - v.c - v.d, 'That adds the riders who got off at the first stop and takes away the ones who got on.'],
    ])),
  fr('bolts', '23', (r) => { const a = r.int(4, 12), b = r.pick([12, 15, 20, 24, 25, 30]), c = r.int(5, 40), d = r.int(35, 160); return a * b + c - d >= 10 ? { a, b, c, d } : null },
    (v) => `A robot kit comes with ${v.a} bags of ${v.b} bolts and ${v.c} loose bolts. Building the robot takes ${v.d} bolts.`,
    () => 'How many bolts are left after it’s built?',
    (v) => sol(v.a * v.b + v.c - v.d, [`Count the bolts in bags: ${mul(v.a, v.b)}.`, `Add the loose ones: ${v.a * v.b} + ${v.c} = ${v.a * v.b + v.c}.`, `Building uses some up, so subtract: ${v.a * v.b + v.c} − ${v.d} = ${v.a * v.b + v.c - v.d}.`], [
      [v.a * v.b - v.d, 'That leaves out the loose bolts.'], [v.a * v.b + v.c, 'That’s how many there were before building.'],
    ]), [4, 11, (x) => `The robot has ${x} motors.`]),
  fr('lemonade', '23', (r) => { const n = r.int(30, 95), p = r.int(2, 4), c = r.int(12, 38), d = r.int(8, 25); return n * p - c - d >= 15 ? { n, p, c, d } : null },
    (v) => `${v.who} sells ${v.n} cups of lemonade at $${v.p} a cup. The ingredients cost $${v.c}, and renting a table costs $${v.d}.`,
    (v) => `How much money does ${v.who} have left after paying both costs, in dollars?`,
    (v) => sol(v.n * v.p - v.c - v.d, [`Money in: ${mul(v.n, v.p)}.`, `Money out: ${v.c} + ${v.d} = ${v.c + v.d}.`, `What’s left is the difference: ${v.n * v.p} − ${v.c + v.d} = ${v.n * v.p - v.c - v.d}.`], [
      [v.n * v.p, 'That’s the money that came in, before paying any costs.'], [v.n * v.p - v.c, 'That leaves out the cost of the table.'], [v.n * v.p - v.d, 'That leaves out the cost of the ingredients.'],
    ]), [3, 6, (x) => `The stand is open for ${x} hours.`]),
  fr('roadtrip', '23', (r) => { const s = r.int(45, 65), h = r.int(2, 5), left = r.int(35, 180); return { s, h, n: s * h + left } },
    (v) => `A family is driving ${v.n} miles. Before lunch they drive for ${v.h} hours at ${v.s} miles per hour.`,
    () => 'How many miles are left after lunch?',
    (v) => sol(v.n - v.s * v.h, [`${v.s} miles every hour, so multiply to see how far they got: ${mul(v.s, v.h)} miles.`, `Take that from the whole drive: ${v.n} − ${v.s * v.h} = ${v.n - v.s * v.h}.`], [
      [v.s * v.h, 'That’s how far they drove before lunch.'], [v.n - v.s, 'That takes away only one hour of driving.'],
    ]), [6, 11, (x) => `Lunch takes ${x} minutes.`, 5]),
  fr('drive', '23', (r) => { const a = r.int(6, 24), b = r.int(3, 9), c = r.int(12, 60), n = r.pick([128, 256, 500, 512]); return n - a * b - c >= 20 ? { a, b, c, n } : null },
    (v) => `A drive can hold ${v.n} GB. It already has ${v.a} videos of ${v.b} GB each and ${v.c} GB of photos on it.`,
    () => 'How many gigabytes are still free?',
    (v) => sol(v.n - v.a * v.b - v.c, [`The videos take up ${mul(v.a, v.b)} GB.`, `With the photos, that’s ${v.a * v.b} + ${v.c} = ${v.a * v.b + v.c} GB used.`, `The rest is free: ${v.n} − ${v.a * v.b + v.c} = ${v.n - v.a * v.b - v.c}.`], [
      [v.a * v.b + v.c, 'That’s how much is used, not how much is free.'], [v.n - v.a * v.b, 'That leaves out the photos.'], [v.n - v.b - v.c, 'That counts only one video.'],
    ]), [4, 15, (x) => `The drive is ${x} months old.`]),
  fr('necklaces', '23', (r) => { const a = r.int(8, 18), b = r.int(5, 14), n = r.int(6, 15), left = r.int(12, 70); return a !== b ? { a, b, n, t: (a + b) * n + left } : null },
    (v) => `Each necklace takes ${v.a} red beads and ${v.b} blue beads. ${v.who} has ${v.t} beads, enough of both colors, and makes ${v.n} necklaces.`,
    () => 'How many beads are left?',
    (v) => sol(v.t - (v.a + v.b) * v.n, [`One necklace takes ${v.a} + ${v.b} = ${v.a + v.b} beads.`, `All of them take ${mul(v.a + v.b, v.n)} beads.`, `Subtract what was used: ${v.t} − ${(v.a + v.b) * v.n} = ${v.t - (v.a + v.b) * v.n}.`], [
      [(v.a + v.b) * v.n, 'That’s how many beads were used.'], [v.t - v.a * v.n, 'That leaves out the blue beads.'],
    ]), [16, 22, (x) => `Each necklace is ${x} inches long.`]),
  fr('mowing', '23', (r) => { const a = r.int(12, 19), h = r.int(3, 6), k = r.int(2, 5); return h !== k ? { a, h, k, c: r.int(9, 28) } : null },
    (v) => `${v.who} earns $${v.a} an hour mowing lawns and works ${v.h} hours on Saturday and ${v.k} hours on Sunday. Gas for the mower costs $${v.c}.`,
    () => 'How much of the money is left after paying for gas, in dollars?',
    (v) => sol(v.a * (v.h + v.k) - v.c, [`The pay is the same on both days, so add the hours: ${v.h} + ${v.k} = ${v.h + v.k}.`, `Pay for every hour: ${mul(v.a, v.h + v.k)}.`, `Then take off the gas: ${v.a * (v.h + v.k)} − ${v.c} = ${v.a * (v.h + v.k) - v.c}.`], [
      [v.a * (v.h + v.k), 'That’s the pay before the gas comes out.'], [v.a * v.h - v.c, 'That leaves out Sunday.'], [v.a * v.h + v.k - v.c, 'Sunday’s hours have to be multiplied by the pay too.'],
    ]), [4, 9, (x) => `There are ${x} lawns.`]),
  fr('tables', '23', (r) => { const n = r.int(3, 9), a = r.pick([4, 5, 6]), b = r.pick([8, 10, 12]), m = r.int(3, 9); return n !== m ? { n, a, b, p: n * a + m * b } : null },
    (v) => `${v.p} guests are coming to a dinner. ${v.n} round tables seat ${v.a} guests each, and the other guests sit at long tables that seat ${v.b} each.`,
    () => 'If every table is full, how many long tables are there?',
    (v) => { const m = (v.p - v.n * v.a) / v.b; return sol(m, [`The round tables take ${mul(v.n, v.a)} guests.`, `The others need long tables: ${v.p} − ${v.n * v.a} = ${v.p - v.n * v.a} guests.`, `Divide them into tables of ${v.b}: ${v.p - v.n * v.a} ÷ ${v.b} = ${m}.`], [
      [v.p - v.n * v.a, 'That’s how many guests sit at long tables, not how many tables.'], [m + v.n, 'That counts the round tables too.'],
    ]) }, [6, 8, (x) => `Dinner starts at ${x} in the evening.`]),
  fr('camera', '23', (r) => ({ a: r.int(25, 48), b: r.int(9, 20), d: r.int(4, 10) }),
    (v) => `Renting a camera costs $${v.a} for the first day and $${v.b} for each day after that. ${v.who} rents it for ${v.d} days in all.`,
    () => 'What is the total cost, in dollars?',
    (v) => sol(v.a + (v.d - 1) * v.b, [`The first day has its own price, which leaves ${v.d} − 1 = ${v.d - 1} days at the lower one.`, `Those cost ${mul(v.d - 1, v.b)}.`, `Add the first day: ${v.a} + ${(v.d - 1) * v.b} = ${v.a + (v.d - 1) * v.b}.`], [
      [v.a + v.d * v.b, 'That charges the first day twice. The lower price starts on day 2.'], [v.d * v.b, 'That charges the lower price for every day.'], [v.d * v.a, 'That charges the first day’s price for every day.'],
    ]), [12, 24, (x) => `The camera takes ${x}-megapixel photos.`]),
  fr('bricks', '23', (r) => { const a = r.int(12, 24), b = r.int(20, 40), d = r.pick([30, 40, 45, 50, 60]), h = r.int(4, 12), c = a * b - d * h; return c >= 40 ? { a, b, c, d } : null },
    (v) => `A wall needs ${v.a} rows of ${v.b} bricks, and ${v.c} bricks are already laid. The builder lays ${v.d} bricks an hour.`,
    () => 'How many more hours will it take to finish the wall?',
    (v) => { const all = v.a * v.b, more = all - v.c; return sol(more / v.d, [`The whole wall takes ${mul(v.a, v.b)} bricks.`, `Some are laid, so subtract: ${all} − ${v.c} = ${more} to go.`, `At ${v.d} an hour, divide: ${more} ÷ ${v.d} = ${more / v.d}.`], [
      [more, 'That’s how many bricks are left to lay, not how many hours.'], ...(all % v.d ? [] : [[all / v.d, 'That’s the time for the whole wall. Part of it is done.'] as [number, string]]),
    ]) }, [4, 9, (x) => `The wall is ${x} inches thick.`]),
  fr('plans', '3', (r) => { const c = r.int(7, 14), a = c + r.int(4, 9), m = r.int(8, 24), b = r.int(12, 40); return (a - c) * m - b >= 10 ? { a, b, c, m } : null },
    (v) => `A gym’s first plan costs $${v.a} a month. Its second plan costs $${v.b} once to join, then $${v.c} a month.`,
    (v) => `Over ${v.m} months, how much less does the second plan cost, in dollars?`,
    (v) => sol(v.a * v.m - v.b - v.c * v.m, [`First plan: ${mul(v.a, v.m)}.`, `Second plan: the monthly part is ${mul(v.c, v.m)}, and joining adds ${v.b}, so ${S(v.c * v.m)} + ${v.b} = ${S(v.c * v.m + v.b)}.`, `Compare them: ${S(v.a * v.m)} − ${S(v.c * v.m + v.b)} = ${S(v.a * v.m - v.b - v.c * v.m)}.`], [
      [(v.a - v.c) * v.m, 'That leaves out what it costs to join the second plan.'], [v.a - v.c, 'That’s the difference in one month’s price.'],
    ])),
  fr('spool', '23', (r) => { const a = r.int(12, 35), b = r.int(18, 45), g = r.int(4, 12), w = r.int(3, 9), n = r.pick([500, 750, 1000]); return a !== b && n - a * g - b * w >= 25 ? { a, b, g, w, n } : null },
    (v) => `A 3D printer uses ${v.a} grams of plastic for a gear and ${v.b} grams for a wheel. ${v.who} prints ${v.g} gears and ${v.w} wheels from a new spool with ${S(v.n)} grams on it.`,
    () => 'How many grams of plastic are left on the spool?',
    (v) => { const g = v.a * v.g, w = v.b * v.w; return sol(v.n - g - w, [`Gears: ${mul(v.a, v.g)} grams. Wheels: ${mul(v.b, v.w)} grams.`, `Together that’s ${g} + ${w} = ${g + w} grams used.`, `Subtract from the full spool: ${S(v.n)} − ${g + w} = ${v.n - g - w}.`], [
      [g + w, 'That’s how much was used.'], [v.n - g, 'That leaves out the wheels.'], [v.n - w, 'That leaves out the gears.'],
    ]) }, [2, 6, (x) => `Printing takes ${x} hours.`]),
  fr('cookies', '23', (r) => { const a = r.int(4, 9), b = r.pick([12, 15, 16, 18, 20, 24]), d = r.pick([4, 5, 6, 8]), c = r.int(4, 24); return (a * b - c) % d === 0 && a * b - c > 30 ? { a, b, c, d } : null },
    (v) => `${v.who} bakes ${v.a} trays of ${v.b} cookies and keeps ${v.c} at home. The rest are sold in bags of ${v.d}.`,
    () => 'How many bags are there to sell?',
    (v) => { const all = v.a * v.b; return sol((all - v.c) / v.d, [`Count the cookies: ${mul(v.a, v.b)}.`, `Take away the ones kept: ${all} − ${v.c} = ${all - v.c}.`, `Divide the rest into bags: ${all - v.c} ÷ ${v.d} = ${(all - v.c) / v.d}.`], [
      [all - v.c, 'That’s how many cookies there are to sell, not how many bags.'], ...(all % v.d ? [] : [[all / v.d, 'That bags the cookies that were kept too.'] as [number, string]]),
    ]) }, [9, 14, (x) => `Each tray bakes for ${x} minutes.`]),
  fr('track', '23', (r) => ({ l: r.pick([200, 250, 300, 400]), n: r.int(4, 12), d: r.int(3, 6) }),
    (v) => `One lap of a track is ${v.l} meters. ${v.who} runs ${v.n} laps on each of ${v.d} days.`,
    () => 'How many meters is that in all?',
    (v) => sol(v.l * v.n * v.d, [`One day is ${mul(v.l, v.n)} meters.`, `Every day is the same, so multiply again: ${mul(v.l * v.n, v.d)}.`], [
      [v.l * v.n, 'That’s one day of running.'], [v.l * (v.n + v.d), 'That adds the laps and the days. There are that many laps on every day.'],
    ]), [4, 8, (x) => `The track has ${x} lanes.`]),
  fr('tank', '3', (r) => { const a = r.int(14, 40), b = r.int(2, 8), m = r.int(12, 40); return { a, b, n: (a - b) * m } },
    (v) => `A pump puts ${v.a} liters of water a minute into an empty tank that holds ${S(v.n)} liters. A leak lets out ${v.b} liters a minute the whole time.`,
    () => 'How many minutes does it take to fill the tank?',
    (v) => sol(v.n / (v.a - v.b), [`The leak works against the pump, so each minute adds ${v.a} − ${v.b} = ${v.a - v.b} liters.`, `See how many of those fill the tank: ${S(v.n)} ÷ ${v.a - v.b} = ${v.n / (v.a - v.b)}.`], [
      ...(v.n % v.a ? [] : [[v.n / v.a, 'That leaves out the leak.'] as [number, string]]), ...(v.n % (v.a + v.b) ? [] : [[v.n / (v.a + v.b), 'That adds the leak. It lets water out.'] as [number, string]]), [v.a - v.b, 'That’s how much the tank gains each minute.'],
    ])),
  fr('photos', '23', (r) => { const a = r.pick([12, 16, 18, 20, 24]), b = r.int(5, 14), c = r.int(4, 9), d = r.int(4, 12); return a * b - c * d >= 10 && c !== d ? { a, b, c, d } : null },
    (v) => `Each printed sheet has ${v.a} photos on it. ${v.who} prints ${v.b} sheets, then gives ${v.c} photos to each of ${v.d} friends.`,
    () => 'How many photos are left?',
    (v) => sol(v.a * v.b - v.c * v.d, [`Printed: ${mul(v.a, v.b)} photos.`, `Given away: ${mul(v.c, v.d)} photos.`, `Subtract: ${v.a * v.b} − ${v.c * v.d} = ${v.a * v.b - v.c * v.d}.`], [
      [v.a * v.b - v.c, 'That gives photos to only one friend.'], [v.c * v.d, 'That’s how many were given away.'], [v.a * v.b, 'That’s how many were printed.'],
    ]), [2, 6, (x) => `Printing a sheet costs $${x}.`]),
]
