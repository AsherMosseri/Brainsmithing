// 5.10 Word problems with equations.

import { as, at, fr, m, Q, S, Say, sol, sum, term, usd, type Frame, type Rng, type Solved, type Tier } from './kit.ts'

type Slips = Solved['slips']
const D = (n: number) => usd(n * 100)

/** a·x + b = c: a letter that repeats and a part that happens once (b can be negative). */
function line(l: string, what: string, a: number, b: number, c: number, lead: string, more: Slips = []): Solved {
  const x = (c - b) / a, once = Math.abs(b)
  return sol(x, [
    `Let ${m(l)} be ${what}. ${lead} ${m(`${sum([[a, l], [b, '']])} = ${S(c)}`)}`,
    `${b < 0 ? `Add ${S(once)} to` : `Take ${S(b)} from`} both sides: ${m(`${term(a, l)} = ${S(c - b)}`)}`,
    ...(a === 1 ? [] : [`Divide both sides by ${S(a)}: ${m(`${l} = ${S(x)}`)}`]),
  ], [
    ...(a === 1 ? [] : [[Q(c + b, a), b > 0 ? `That adds the ${S(b)}. It’s part of the ${S(c)}, so take it away first.` : `That takes the ${S(once)} away again. Undo it by adding.`], [Q(c, a), `That leaves out the ${S(once)}, which happens once.`], [c - b, `That’s before dividing by ${S(a)}.`]] as Slips), ...more,
  ])
}
/** a(x + b) = c. */
function group(l: string, what: string, a: number, b: number, c: number, lead: string): Solved {
  const x = c / a - b
  return sol(x, [
    `Let ${m(l)} be ${what}. ${lead} ${m(`${a}(${l} ${b < 0 ? '−' : '+'} ${S(Math.abs(b))}) = ${S(c)}`)}`, `Divide both sides by ${a}: ${m(`${sum([[1, l], [b, '']])} = ${S(c / a)}`)}`, `${b < 0 ? `Add ${S(-b)} to` : `Take ${S(b)} from`} both sides: ${m(`${l} = ${S(x)}`)}`,
  ], [[c / a, `That’s with the ${S(Math.abs(b))} still ${b < 0 ? 'taken off' : 'in it'}.`], [Q(c - b, a), `The ${S(Math.abs(b))} is there ${a} times, so divide by ${a} first.`], [c / a + b, `That undoes the ${S(Math.abs(b))} the wrong way.`]])
}
/** Two amounts, one d more than the other, that make a total together: the smaller, or the bigger. */
function apart(l: string, small: string, total: number, d: number, big: string | null, lead: string): Solved {
  const x = (total - d) / 2
  return sol(big ? x + d : x, [
    `Let ${m(l)} be ${small}. ${lead} ${m(`${l} + (${l} + ${d}) = ${S(total)}`)}`, `That’s ${m(`2${l} + ${d} = ${S(total)}`)}, so ${m(`2${l} = ${S(total - d)}`)} and ${m(`${l} = ${S(x)}`)}.`, ...(big ? [`${big} is ${d} more: ${S(x)} + ${d} = ${S(x + d)}.`] : []),
  ], [[big ? x : x + d, `That’s the other one. Read again which one the question asks for.`], [Q(total, 2), `That would be equal shares. One is ${d} more than the other.`], [total - d, 'That takes off the difference, but there are still two equal parts in what’s left.']])
}
/** x and k times x make a total. */
function fold(l: string, small: string, total: number, k: number, big: string | null, lead: string): Solved {
  const x = total / (k + 1)
  return sol(big ? x * k : x, [
    `Let ${m(l)} be ${small}. ${lead} ${m(`${l} + ${k}${l} = ${S(total)}`)}`, `Together that’s ${m(`${k + 1}${l} = ${S(total)}`)}, so ${m(`${l} = ${S(x)}`)}.`, ...(big ? [`${big} is ${k} times that: ${k} × ${S(x)} = ${S(k * x)}.`] : []),
  ], [[big ? x : x * k, 'That’s the other one. Read again which one the question asks for.'], [Q(total, k), `There are ${k + 1} equal parts, not ${k}: the one, and ${k} more like it.`], [Q(total, 2), `They aren’t equal. One is ${k} times the other.`]])
}
/** c0 − a·x = c: something used up evenly. */
function down(l: string, what: string, start: number, a: number, left: number, lead: string): Solved {
  const x = (start - left) / a
  return sol(x, [
    `Let ${m(l)} be ${what}. ${lead} ${m(`${S(start)} − ${term(a, l)} = ${S(left)}`)}`, `What’s gone is ${S(start)} − ${S(left)} = ${S(start - left)}, so ${m(`${term(a, l)} = ${S(start - left)}`)}.`, `Divide both sides by ${a}: ${m(`${l} = ${S(x)}`)}`,
  ], [[Q(start, a), `That uses everything up. ${S(left)} is still left.`], [Q(left, a), `That only uses the ${S(left)} that’s left.`], [start - left, `That’s how much is gone. Divide by ${a}.`]])
}
/** Numbers for a·x + b, bigger at higher tiers. */
const lin = (a: [number, number], b: [number, number], x: [number, number], step = 1): Frame['pick'] => (r: Rng, t: Tier) => {
  const v = { a: r.int(...a), b: r.int(b[0], b[1]) * step, x: r.int(x[0], Math.round(x[1] * at(t, 0.7, 1, 1.3))) }
  return v.a !== v.b ? v : null
}
const halves = (small: [number, number], d: [number, number]): Frame['pick'] => (r) => ({ x: r.int(...small), d: r.int(...d) })
const folds = (small: [number, number], k: [number, number]): Frame['pick'] => (r) => ({ x: r.int(...small), k: r.int(...k) })

export const S510: Frame[] = [
  // ----- a part that repeats and a part that happens once -----
  ...as('repeats', [
  fr('climb', '123', lin([6, 14], [5, 20], [3, 10]), (v) => `A climbing gym charges ${D(v.b)} to join and ${D(v.a)} for each visit. ${v.who} has paid ${D(v.a * v.x + v.b)} so far.`, (v) => `How many visits has ${v.who} made?`, (v) => line('v', 'the number of visits', v.a, v.b, v.a * v.x + v.b, 'The visits and the joining fee make the total:'), [8, 25, (x) => `The gym has ${x} walls.`]),
  fr('headset', '12', lin([8, 20], [15, 45], [3, 9]), (v) => `${v.who} has ${D(v.b)} and saves ${D(v.a)} a week for a headset that costs ${D(v.a * v.x + v.b)}.`, () => 'How many weeks will it take to have enough?', (v) => line('w', 'the number of weeks', v.a, v.b, v.a * v.x + v.b, 'The savings have to reach the price:')),
  fr('taxiride', '123', lin([2, 4], [3, 7], [4, 12]), (v) => `A taxi charges ${D(v.b)} to start and ${D(v.a)} for every mile. A ride costs ${D(v.a * v.x + v.b)}.`, () => 'How many miles long is the ride?', (v) => line('m', 'the number of miles', v.a, v.b, v.a * v.x + v.b, 'The miles and the starting charge make the price:'), [8, 30, (x) => `The ride takes ${x} minutes.`]),
  fr('candles', '12', lin([4, 9], [2, 6], [3, 9]), (v) => `${v.who} made ${S(v.a * v.x + v.b)} candles. They fill ${v.x} boxes, with ${v.b} candles left over.`, () => 'How many candles are in each full box?', (v) => line('c', 'the candles in one box', v.x, v.b, v.a * v.x + v.b, 'The boxes and the extra candles make them all:')),
  fr('concert', '12', lin([11, 24], [9, 18], [2, 6]), (v) => `${v.who} buys ${v.x} concert tickets and one ${D(v.b)} poster, and pays ${D(v.a * v.x + v.b)} in all.`, () => 'How much does one ticket cost, in dollars?', (v) => line('t', 'the price of a ticket', v.x, v.b, v.a * v.x + v.b, 'The tickets and the poster make the total:')),
  fr('plant', '12', lin([2, 5], [4, 15], [3, 9]), (v) => `A plant is ${v.b} inches tall and grows ${v.a} inches every week.`, (v) => `How many weeks until it’s ${v.a * v.x + v.b} inches tall?`, (v) => line('w', 'the number of weeks', v.a, v.b, v.a * v.x + v.b, 'The height now and the growing make the new height:')),
  fr('coupon', '12', lin([8, 16], [3, 9], [2, 6]), (v) => `${v.who} buys ${v.x} books at the same price and uses a coupon for ${D(v.b)} off the whole order. The total is ${D(v.a * v.x - v.b)}.`, () => 'What was the price of one book, in dollars?', (v) => line('b', 'the price of a book', v.x, -v.b, v.a * v.x - v.b, 'The books without the coupon’s amount make the total:')),
  fr('levels', '123', lin([20, 40], [10, 50], [3, 9]), (v) => `A game gives ${v.a} coins for every level. ${v.who} spent ${v.b} coins on a map and has ${v.a * v.x - v.b} left.`, (v) => `How many levels has ${v.who} finished?`, (v) => line('n', 'the number of levels', v.a, -v.b, v.a * v.x - v.b, 'The coins earned without the ones spent are what’s left:'), [10, 40, (x) => `The game has ${x} levels in all.`]),
  fr('dogwalk', '123', lin([9, 18], [6, 25], [3, 9]), (v) => `${v.who} earns ${D(v.a)} for each dog walk, and got a tip of ${D(v.b)} this month. That made ${D(v.a * v.x + v.b)} in all.`, () => 'How many dog walks was that?', (v) => line('d', 'the number of dog walks', v.a, v.b, v.a * v.x + v.b, 'The walks and the tip make the total:'), [20, 45, (x) => `Each walk lasts ${x} minutes.`]),
  fr('printer', '1', lin([5, 14], [6, 30], [3, 9]), (v) => `A 3D printer has already made ${v.b} parts. It makes ${v.a} more every hour.`, (v) => `How many hours until it has made ${S(v.a * v.x + v.b)} parts?`, (v) => line('h', 'the number of hours', v.a, v.b, v.a * v.x + v.b, 'The parts already made and the new ones make the total:')),
  fr('think3', '12', lin([3, 9], [4, 20], [3, 12]), (v) => `${v.who} picks a number, multiplies it by ${v.a} and adds ${v.b}. The result is ${v.a * v.x + v.b}.`, () => 'What was the number?', (v) => line('x', 'the number', v.a, v.b, v.a * v.x + v.b, 'Do to it what the story says:')),
  fr('pool', '12', lin([12, 30], [40, 120], [4, 12]), (v) => `A pool already has ${v.b} gallons in it, and a hose adds ${v.a} gallons a minute.`, (v) => `After how many minutes does it hold ${S(v.a * v.x + v.b)} gallons?`, (v) => line('t', 'the number of minutes', v.a, v.b, v.a * v.x + v.b, 'What’s there and what’s added make the new amount:')),
  fr('chairs', '12', lin([2, 4], [30, 36], [3, 12]), (v) => `The first chair in a stack is ${v.b} inches tall. Each chair added on top makes the stack ${v.a} inches taller, and now it’s ${v.a * v.x + v.b} inches.`, () => 'How many chairs were added on top of the first one?', (v) => line('c', 'the chairs added', v.a, v.b, v.a * v.x + v.b, 'The first chair and the ones added make the height:', [[v.x + 1, 'That counts the first chair too. The question asks how many were added.']])),
  fr('podcast', '12', lin([2, 6], [7, 30], [3, 9]), (v) => `${v.who} has heard ${v.b} episodes of a podcast and plays ${v.a} more every week.`, (v) => `After how many weeks will that be ${v.a * v.x + v.b} episodes?`, (v) => line('w', 'the number of weeks', v.a, v.b, v.a * v.x + v.b, 'The episodes already heard and the new ones make the total:')),
  ]),

  // ----- something that goes down -----
  ...as('goes down', [
  fr('giftcard', '123', (r, t) => { const v = lin([3, 7], [2, 12], [3, 9])(r, t); return v && (v.a * v.x + v.b) % 5 === 0 ? v : null }, (v) => `A gift card starts with ${D(v.a * v.x + v.b)}. ${v.who} buys drinks that cost ${D(v.a)} each until ${D(v.b)} is left.`, (v) => `How many drinks does ${v.who} buy?`, (v) => down('d', 'the number of drinks', v.a * v.x + v.b, v.a, v.b, 'The card without the drinks leaves the rest:'), [4, 11, (x) => `The shop is ${x} blocks away.`]),
  fr('candle', '12', lin([2, 3], [3, 8], [2, 6]), (v) => `A candle is ${v.a * v.x + v.b} centimeters tall, and burns down ${v.a} centimeters every hour.`, (v) => `How many hours until it’s ${v.b} centimeters tall?`, (v) => down('h', 'the number of hours', v.a * v.x + v.b, v.a, v.b, 'The height goes down by the same amount every hour:')),
  fr('data', '23', lin([2, 6], [3, 15], [4, 12]), (v) => `A phone plan comes with ${v.a * v.x + v.b} gigabytes of data. ${v.who} uses ${v.a} gigabytes a day.`, (v) => `After how many days are ${v.b} gigabytes left?`, (v) => down('d', 'the number of days', v.a * v.x + v.b, v.a, v.b, 'The data goes down by the same amount every day:'), [25, 60, (x) => `The plan costs ${D(x)}.`]),
  fr('ribbon', '23', lin([4, 9], [3, 20], [4, 10]), (v) => `A ribbon is ${v.a * v.x + v.b} inches long. ${v.who} cuts ${v.x} equal pieces from it, and ${v.b} inches are left.`, () => 'How many inches long is each piece?', (v) => down('p', 'the length of a piece', v.a * v.x + v.b, v.x, v.b, 'The ribbon without the pieces is what’s left:')),
  ]),

  // ----- a whole group, several times -----
  ...as('groups', [
  fr('lunch', '23', (r) => ({ a: r.int(3, 6), b: r.int(2, 5), x: r.int(6, 13) }), (v) => `${Say(v.a)} friends each order a sandwich and a ${D(v.b)} drink. Everyone’s sandwich costs the same, and the bill is ${D(v.a * (v.x + v.b))}.`, () => 'How much is one sandwich, in dollars?', (v) => group('s', 'the price of a sandwich', v.a, v.b, v.a * (v.x + v.b), 'Each friend pays for both, and there are that many friends:'), [10, 40, (x) => `They wait ${x} minutes for the food.`]),
  fr('sale', '23', (r) => ({ a: r.int(2, 5), b: r.int(3, 9), x: r.int(14, 38) }), (v) => `A store takes ${D(v.b)} off every hoodie. ${v.who} buys ${v.a} of them at the sale price and pays ${D(v.a * (v.x - v.b))}.`, () => 'What does one hoodie cost without the sale, in dollars?', (v) => group('p', 'the price without the sale', v.a, -v.b, v.a * (v.x - v.b), 'Each one costs less by the same amount:')),
  fr('stalls', '23', (r) => ({ a: r.int(3, 8), b: r.int(2, 6), x: r.int(5, 14) }), (v) => `A fair has ${v.a} booths with the same number of volunteers. Then ${v.b} more join each booth, which makes ${v.a * (v.x + v.b)} in all.`, () => 'How many volunteers were at each booth at first?', (v) => group('n', 'the number at each booth at first', v.a, v.b, v.a * (v.x + v.b), 'Every booth gets the same number more:')),
  fr('average', '3', (r) => { const v = { a: r.int(72, 95), b: r.int(72, 95), c: r.int(78, 92) }, x = 3 * v.c - v.a - v.b; return x >= 65 && x <= 100 && x !== v.a && x !== v.b ? { ...v, x } : null }, (v) => `${v.who} got ${v.a} and ${v.b} on the first two quizzes.`, (v) => `What score on the third quiz makes the average of all three ${v.c}?`, (v) => sol(v.x, [`Let ${m('x')} be the third score. The average is the sum shared over 3 quizzes: ${m(`(${v.a} + ${v.b} + x)/3 = ${v.c}`)}`, `Multiply both sides by 3: ${m(`${v.a + v.b} + x = ${3 * v.c}`)}`, `Take ${v.a + v.b} from both sides: ${m(`x = ${v.x}`)}`], [[v.c, 'That’s the average you want. The third score has to make up for the other two.'], [Math.abs(2 * v.c - v.a - v.b) || 1, 'There are three quizzes, so the sum has to be 3 times the average.'], [3 * v.c, 'That’s what all three have to add up to.']])),
  ]),

  // ----- around the edge of a rectangle -----
  ...as('around', [
  fr('frame', '3', (r) => ({ a: 2, b: r.int(3, 9), x: r.int(5, 20) }), (v) => `A picture frame is ${v.b} inches longer than it is wide. The distance around it is ${2 * (2 * v.x + v.b)} inches.`, () => 'How many inches wide is it?', (v) => { const P = 2 * (2 * v.x + v.b); return sol(v.x, [`Let ${m('w')} be the width, so the length is ${m(`w + ${v.b}`)}. Around the edge there are two widths and two lengths: ${m(`2w + 2(w + ${v.b}) = ${P}`)}`, `That’s ${m(`4w + ${2 * v.b} = ${P}`)}, so ${m(`4w = ${P - 2 * v.b}`)}.`, `Divide both sides by 4: ${m(`w = ${v.x}`)}`], [[v.x + v.b, 'That’s the length. The question asks for the width.'], [Q(P - v.b, 4), `Both long sides are ${v.b} inches longer, so take that away twice.`], [Q(P - v.b, 2), 'That uses one long side and one short side. The distance around has two of each.']]) }, [12, 40, (x) => `It costs ${D(x)}.`]),
  fr('banner', '3', (r) => ({ b: r.int(3, 9), x: r.int(2, 9) }), (v) => `A banner is ${v.b} feet wider than it is tall. The ribbon all the way around its edge is ${2 * (2 * v.x + v.b)} feet long.`, () => 'How many feet wide is the banner?', (v) => { const P = 2 * (2 * v.x + v.b); return sol(v.x + v.b, [`Let ${m('h')} be the height, so the width is ${m(`h + ${v.b}`)}. Around the edge there are two heights and two widths: ${m(`2h + 2(h + ${v.b}) = ${P}`)}`, `That’s ${m(`4h + ${2 * v.b} = ${P}`)}, so ${m(`4h = ${4 * v.x}`)} and ${m(`h = ${v.x}`)}.`, `The width is ${v.b} more: ${v.x} + ${v.b} = ${v.x + v.b}.`], [[v.x, 'That’s the height. The question asks for the width.'], [Q(P, 4), `That would be right for a square. This one is ${v.b} feet wider than it is tall.`], [Q(P + v.b, 4), `Both long sides are ${v.b} feet longer, so that counts twice.`]]) }, [2, 9, (x) => `It hangs ${x} feet above the floor.`]),
  ]),

  // ----- two amounts that make a total -----
  ...as('two amounts', [
  fr('boards', '23', halves([14, 50], [4, 18]), (v) => `A board ${2 * v.x + v.d} inches long is cut into two pieces. One piece is ${v.d} inches longer than the other.`, () => 'How many inches long is the shorter piece?', (v) => apart('s', 'the shorter piece', 2 * v.x + v.d, v.d, null, 'The two pieces make the whole board:'), [2, 9, (x) => `The board is ${x} inches wide.`]),
  fr('seats', '23', halves([80, 240], [12, 60]), (v) => `A theater has ${2 * v.x + v.d} seats on two floors. The main floor has ${v.d} more seats than the balcony.`, () => 'How many seats are on the main floor?', (v) => apart('b', 'the seats in the balcony', 2 * v.x + v.d, v.d, 'The main floor', 'The two floors make them all:')),
  fr('election', '3', halves([90, 260], [8, 50]), (v) => `In all, ${S(2 * v.x + v.d)} students voted for class president. ${v.who} beat ${v.pal} by ${v.d} votes, and nobody else ran.`, (v) => `How many votes did ${v.who} get?`, (v) => apart('p', `${v.pal}’s votes`, 2 * v.x + v.d, v.d, v.who, 'The two of them got every vote:')),
  fr('songs', '23', folds([12, 60], [2, 6]), (v) => `${v.who} and ${v.pal} have ${S(v.x * (v.k + 1))} songs saved between them. ${v.who} has ${v.k} times as many as ${v.pal}.`, (v) => `How many songs does ${v.pal} have saved?`, (v) => fold('s', `${v.pal}’s songs`, v.x * (v.k + 1), v.k, null, 'The two lists make them all:'), [2, 9, (x) => `They share ${x} playlists.`]),
  fr('garden', '23', folds([5, 30], [2, 5]), (v) => `A garden has ${v.x * (v.k + 1)} plants, all of them tomatoes or peppers. There are ${v.k} times as many tomatoes as peppers.`, () => 'How many tomato plants are there?', (v) => fold('p', 'the number of pepper plants', v.x * (v.k + 1), v.k, 'The number of tomatoes', 'The two kinds make the whole garden:')),
  fr('threeday', '3', (r) => ({ x: r.int(4, 14), a: r.int(2, 6), b: r.int(2, 6) }), (v) => `${v.who} hiked for three days. Day two was ${v.a} miles longer than day one, and day three was ${v.b} miles longer than day two. That made ${3 * v.x + 2 * v.a + v.b} miles in all.`, (v) => `How many miles did ${v.who} hike on day one?`, (v) => { const T = 3 * v.x + 2 * v.a + v.b, e = 2 * v.a + v.b; return sol(v.x, [`Let ${m('d')} be day one. Day two is ${m(`d + ${v.a}`)}, and day three is ${v.b} more than that, ${m(`d + ${v.a + v.b}`)}.`, `All three make the total: ${m(`3d + ${e} = ${T}`)}, so ${m(`3d = ${T - e}`)}.`, `Divide both sides by 3: ${m(`d = ${v.x}`)}`], [[Q(T - v.a - v.b, 3), 'Day three is longer than day two, so it has both extra parts in it.'], [Q(T, 3), 'That would be three equal days.'], [T - e, 'That’s three times day one. Divide by 3.']]) }, [6, 20, (x) => `The backpack holds ${x} liters.`]),
  fr('halfof', '2', (r) => { const x = 2 * r.int(12, 60), b = r.int(3, 14); return x / 2 - b > 1 ? { x, b } : null }, (v) => `${v.who} gave half of a stamp collection to ${v.pal}, then gave ${v.b} more stamps to a friend. That left ${v.x / 2 - v.b} stamps.`, () => 'How many stamps were in the collection at first?', (v) => { const left = v.x / 2 - v.b; return sol(v.x, [`Let ${m('s')} be the stamps at first. Half are kept, and then ${v.b} more go: ${m(`s/2 − ${v.b} = ${left}`)}`, `Add ${v.b} to both sides: ${m(`s/2 = ${left + v.b}`)}`, `Multiply both sides by 2: ${m(`s = ${v.x}`)}`], [[left + v.b, 'That’s half of them. Double it.'], [2 * left + v.b, `Add the ${v.b} back before you double.`], [2 * left, `The ${v.b} stamps were given away too.`]]) }),
  fr('share', '2', (r) => ({ a: r.int(3, 6), b: r.int(3, 12), y: r.int(8, 25) }), (v) => `${v.who} and ${v.a - 1} friends split the cost of a gift equally. ${v.who} pays one share, plus ${D(v.b)} for a card, for a total of ${D(v.y + v.b)}.`, () => 'How much does the gift cost, in dollars?', (v) => sol(v.a * v.y, [`Let ${m('g')} be the price of the gift. ${v.who} and ${v.a - 1} friends make ${v.a} people, so one share is ${m(`g/${v.a}`)}.`, `One share and the card make the total: ${m(`g/${v.a} + ${v.b} = ${v.y + v.b}`)}`, `Take ${v.b} from both sides: ${m(`g/${v.a} = ${v.y}`)}`, `Multiply both sides by ${v.a}: ${m(`g = ${v.a * v.y}`)}`], [[v.y, 'That’s one share. The gift costs all of them together.'], [(v.a - 1) * v.y, `Count ${v.who} too: that makes ${v.a} shares.`], [v.a * (v.y + v.b), 'The card isn’t part of the gift. Take it off before you multiply.'], [v.a * (v.y + 2 * v.b), `That adds the ${v.b}. It’s part of the total already, so take it away.`]])),
  ]),
]
