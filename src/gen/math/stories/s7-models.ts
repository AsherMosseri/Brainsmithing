// 7.09 Building linear models.

import { an, as, at, cash, fr, m, model, Q, S, Say, sol, sum, term, usd, type Frame, type Rng, type Solved, type Tier } from './kit.ts'

type Slips = Solved['slips']
const D = (n: number) => usd(n * 100)
const right = (rate: number, start: number) => `y = ${sum([[rate, 'x'], [start, '']])}`

/** Start b, change a each time: numbers for a story that asks for the equation. */
const steady = (a: [number, number], b: [number, number]): Frame['pick'] => (r) => { const v = { a: r.int(...a), b: r.int(...b) }; return v.a !== v.b ? v : null }
const equation = (gives: string) => () => `What equation, starting with y =, gives ${gives}?`
/** Start first, as it's said, and then the way it's usually written. */
const startPlus = (a: number, b: number) => `Start plus rate times x: ${m(`y = ${S(b)} ${a < 0 ? '−' : '+'} ${term(Math.abs(a), 'x')}`)}, which is the same as ${m(right(a, b))}`
/** The equation y = ax + b (a below 0 when it goes down). */
function build(a: number, b: number, rate: string, start: string): Solved {
  const s = Math.abs(a)
  return model(a, b, [start, `${rate}, so the rate is ${m(S(a))}.`, startPlus(a, b)], [
    [right(b, a), `The ${S(b)} is there at the start, so it stands alone. What repeats is the ${S(s)}, so that goes with x.`], [right(-a, b), a < 0 ? 'It goes down, so the rate is negative.' : 'It goes up, so the rate is positive.'], [right(a, -b), `The ${S(b)} at the start is added, not taken away.`],
    [`y = ${term(a, 'x')}`, `That starts from 0. It starts from ${S(b)}.`],
  ])
}
/** The same when the amount is known after some time, not at the start. */
function later(a: number, k: number, now: number, rate: string, time: string): Solved {
  const b = now - a * k
  return model(a, b, [`${rate}, so the rate is ${m(S(a))}.`, `Work back to the start: ${S(k)} ${time} ${a < 0 ? 'took away' : 'added'} ${S(Math.abs(a * k))}, so it began at ${S(now)} ${a < 0 ? '+' : '−'} ${S(Math.abs(a * k))} = ${S(b)}.`, startPlus(a, b)], [
    [right(a, now), `The ${S(now)} is after ${S(k)} ${time}, not at the start. Work back to the start.`], [right(b, a), 'Those are swapped. The rate goes with x.'], [right(a, now + a * k), 'That works forward. Go back in time to find the start.'], [right(-a, b), a < 0 ? 'It goes down, so the rate is negative.' : 'It goes up, so the rate is positive.'],
  ])
}
/** How much after k steps. */
function after(a: number, b: number, k: number, why: string, money = false): Solved {
  const v = b + a * k, s = Math.abs(a), steps = [why, `${S(k)} × ${S(s)} = ${S(k * s)}.`, `${S(b)} ${a < 0 ? '−' : '+'} ${S(k * s)} = ${S(v)}.`]
  const slips: [number, string][] = [[k * s, `That’s only the change. It started at ${S(b)}.`], [b - a * k > 0 ? b - a * k : b + s, a < 0 ? 'It goes down, so take the change away.' : 'It goes up, so add the change.'], [(b + s) * k, `Only the ${S(s)} repeats. The ${S(b)} is there once.`]]
  return money ? cash(v * 100, steps, slips.map(([x, note]) => [x * 100, note])) : sol(v, steps, slips)
}

/** Two amounts, b + ax and d + cx, that are the same at a whole x. */
const even = (a: [number, number], c: [number, number], b: [number, number], x: [number, number], step = 1): Frame['pick'] => (r: Rng, t: Tier) => {
  const v = { a: r.int(...a), c: r.int(...c), b: r.int(...b) * step, x: r.int(x[0], Math.round(x[1] * at(t, 1, 1, 1.4))) }, d = v.b + (v.a - v.c) * v.x
  return v.a > v.c && d > 0 && d !== v.b ? { ...v, d } : null
}
/** When b + ax = d + cx. `then` asks for the amount at that point, not the time. */
function meets(l: string, what: string, v: Record<string, number>, lead: string, then?: string): Solved {
  const { a, b, c, d, x } = v, big = b + a * x
  const steps = [`Let ${m(l)} be ${what}. ${lead} ${m(`${sum([[a, l], [b, '']])} = ${sum([[c, l], [d, '']])}`)}`]
  if (c > 0) steps.push(`Take ${m(term(c, l))} from both sides: ${m(`${sum([[a - c, l], [b, '']])} = ${S(d)}`)}`)
  else steps.push(`Add ${m(term(-c, l))} to both sides: ${m(`${sum([[a - c, l], [b, '']])} = ${S(d)}`)}`)
  steps.push(b ? `Take ${S(b)} from both sides: ${m(`${term(a - c, l)} = ${S(d - b)}`)}${a - c === 1 ? '' : `, so ${m(`${l} = ${S(x)}`)}`}` : `Divide both sides by ${S(a - c)}: ${m(`${l} = ${S(x)}`)}`)
  if (!b && a - c === 1) steps.pop()
  if (then) steps.push(`${then} ${S(b)} + ${S(a)} × ${S(x)} = ${S(big)}.`)
  const slips: Slips = [
    [then ? x : big, then ? 'That’s when they’re the same. The question asks how much it is then.' : 'That’s how much it is at that point. The question asks when.'],
    [Q(d - b, a + c || 1), c > 0 ? 'Both change, so what matters is the difference between the two rates.' : 'One goes up while the other goes down, so they close in by both rates together.'], [Q(d + b, a - c), 'What matters is how far apart they start, so subtract the two starts.'], [d - b, 'That’s how far apart they start. Divide by how fast the gap closes.'],
  ]
  return sol(then ? big : x, steps, slips.filter(([s]) => typeof s !== 'number' || s > 0))
}

export const S709: Frame[] = [
  // ----- the equation of something steady -----
  ...as('equation', [
  fr('poolfill', '123', steady([8, 25], [60, 240]), (v) => `A pool has ${v.b} gallons of water in it. A hose adds ${v.a} gallons every minute.`, equation('the gallons `y` after `x` minutes'), (v) => build(v.a, v.b, `Every minute adds ${v.a} gallons`, `There are ${v.b} gallons at the start.`), [4, 9, (x) => `The pool is ${x} feet deep.`]),
  fr('candle2', '12', steady([2, 3], [18, 30]), (v) => `A candle is ${v.b} centimeters tall. It burns down ${v.a} centimeters every hour.`, equation('its height `y`, in centimeters, after `x` hours'), (v) => build(-v.a, v.b, `Every hour takes ${v.a} centimeters off`, `It’s ${v.b} centimeters tall at the start.`)),
  fr('plumber', '123', steady([45, 90], [25, 60]), (v) => `A plumber charges ${D(v.b)} to come to the house, plus ${D(v.a)} for every hour of work.`, equation('the cost `y`, in dollars, of `x` hours'), (v) => build(v.a, v.b, `Every hour adds ${v.a} dollars`, `The visit alone costs ${v.b} dollars, before any work.`), [2, 9, (x) => `The plumber has worked there ${x} times before.`]),
  fr('hiker', '12', (r) => ({ a: 10 * r.int(20, 40), b: 50 * r.int(24, 52) }), (v) => `A trail starts ${S(v.b)} feet above sea level and climbs ${v.a} feet every mile.`, equation('the height `y`, in feet, after `x` miles'), (v) => build(v.a, v.b, `Every mile adds ${v.a} feet`, `It’s ${S(v.b)} feet up at the start.`)),
  fr('blanket', '1', steady([3, 8], [10, 24]), (v) => `${v.who} is knitting a blanket that’s ${v.b} inches long so far, and adds ${v.a} inches every day.`, equation('its length `y`, in inches, after `x` more days'), (v) => build(v.a, v.b, `Every day adds ${v.a} inches`, `It’s ${v.b} inches long now, before any more days.`)),
  fr('savings2', '123', steady([10, 30], [40, 150]), (v) => `${v.who} has ${D(v.b)} in the bank and adds ${D(v.a)} each month.`, equation('the dollars `y` in the bank after `x` months'), (v) => build(v.a, v.b, `Every month adds ${v.a} dollars`, `There are ${v.b} dollars at the start.`), [2, 9, (x) => `The bank is ${x} miles away.`]),
  fr('tankdrain', '123', steady([4, 15], [150, 400]), (v) => `A rain tank holds ${v.b} liters. A garden uses ${v.a} liters of it every day, and it doesn’t rain.`, equation('the liters `y` left after `x` days'), (v) => build(-v.a, v.b, `Every day takes ${v.a} liters`, `There are ${v.b} liters at the start.`), [6, 20, (x) => `The garden has ${x} plants.`]),
  fr('giftcard2', '12', (r) => { const v = { a: r.int(4, 8), b: 10 * r.int(4, 12) }; return v.b % v.a === 0 ? v : null }, (v) => `${v.who} gets ${an(v.b)} ${D(v.b)} gift card and spends ${D(v.a)} of it at each visit to a bakery.`, equation('the dollars `y` left after `x` visits'), (v) => build(-v.a, v.b, `Every visit takes ${v.a} dollars`, `The card has ${v.b} dollars at the start.`)),
  fr('snowfall', '1', steady([1, 3], [4, 15]), (v) => `There are ${v.b} inches of snow on the ground. Then a storm adds ${v.a} more ${v.a === 1 ? 'inch' : 'inches'} every hour.`, equation('the inches of snow `y` after `x` hours'), (v) => build(v.a, v.b, v.a === 1 ? 'Every hour adds 1 inch' : `Every hour adds ${v.a} inches`, `There are ${v.b} inches at the start.`)),
  fr('banquet', '12', steady([12, 25], [150, 400]), (v) => `Renting a hall for a banquet costs ${D(v.b)}. Dinner costs ${D(v.a)} for each guest.`, equation('the whole cost `y`, in dollars, for `x` guests'), (v) => build(v.a, v.b, `Every guest adds ${v.a} dollars`, `The hall costs ${v.b} dollars, even with no guests.`)),
  fr('descent', '12', (r) => ({ a: 100 * r.int(2, 6), b: 1000 * r.int(9, 30) }), (v) => `A plane is ${S(v.b)} feet up. It comes down ${v.a} feet every minute.`, equation('its height `y`, in feet, after `x` minutes'), (v) => build(-v.a, v.b, `Every minute takes ${v.a} feet off`, `It’s ${S(v.b)} feet up at the start.`)),
  fr('reading2', '12', steady([12, 30], [180, 420]), (v) => `A book has ${v.b} pages. ${v.who} reads ${v.a} pages every night.`, equation('the pages `y` left after `x` nights'), (v) => build(-v.a, v.b, `Every night takes ${v.a} pages off what’s left`, `All ${v.b} pages are left at the start.`)),
  ]),

  // ----- known later on, not at the start -----
  ...as('later', [
  fr('tree', '3', (r) => ({ a: r.int(2, 4), k: r.int(3, 8), b: r.int(3, 9) }), (v) => `A tree grows ${v.a} feet every year. ${Say(v.k)} years after it was planted, it’s ${v.b + v.a * v.k} feet tall.`, equation('its height `y`, in feet, `x` years after it was planted'), (v) => later(v.a, v.k, v.b + v.a * v.k, `Every year adds ${v.a} feet`, 'years'), [10, 40, (x) => `It stands ${x} feet from a fence.`]),
  fr('fund', '3', (r) => ({ a: r.int(15, 40), k: r.int(3, 9), b: r.int(20, 90) }), (v) => `A class adds ${D(v.a)} to its trip fund every week. After ${v.k} weeks the fund has ${D(v.b + v.a * v.k)}.`, equation('the dollars `y` in the fund after `x` weeks'), (v) => later(v.a, v.k, v.b + v.a * v.k, `Every week adds ${v.a} dollars`, 'weeks'), [18, 32, (x) => `The class has ${x} students.`]),
  fr('drain3', '3', (r) => ({ a: r.int(3, 9), k: r.int(4, 12), b: r.int(120, 260) }), (v) => `A tank loses ${v.a} gallons every minute through an open valve. ${Say(v.k)} minutes after the valve was opened, ${v.b - v.a * v.k} gallons are left.`, equation('the gallons `y` left `x` minutes after it was opened'), (v) => later(-v.a, v.k, v.b - v.a * v.k, `Every minute takes ${v.a} gallons`, 'minutes')),
  fr('drive3', '3', (r) => ({ a: 5 * r.int(8, 13), k: r.int(2, 4), b: r.int(120, 300) }), (v) => `A bus drives toward a city at ${v.a} miles per hour. After ${v.k} hours it’s ${v.b} miles from the city.`, equation('the miles `y` to the city after `x` hours'), (v) => later(-v.a, v.k, v.b, `Every hour takes ${v.a} miles off`, 'hours'), [20, 50, (x) => `The bus has ${x} seats.`]),
  ]),

  // ----- how much after a while -----
  ...as('after', [
  fr('typed', '1', (r) => ({ a: r.int(25, 60), b: r.int(120, 400), k: r.int(4, 12) }), (v) => `${v.who} has ${v.b} words of an essay done and types ${v.a} more every minute.`, (v) => `How many words will there be after ${v.k} minutes?`, (v) => after(v.a, v.b, v.k, 'The words already there, plus the new ones.')),
  fr('drone', '1', (r) => ({ a: r.int(3, 8), b: r.int(60, 120), k: r.int(4, 7) }), (v) => `A drone is ${v.b} meters up. It comes down ${v.a} meters every second.`, (v) => `How many meters up is it after ${v.k} seconds?`, (v) => after(-v.a, v.b, v.k, 'The height at the start, without what it has come down.')),
  fr('gymcost', '1', (r) => ({ a: r.int(15, 35), b: r.int(20, 60), k: r.int(3, 11) }), (v) => `A gym costs ${D(v.b)} to join and ${D(v.a)} a month.`, (v) => `What do ${v.k} months cost altogether, in dollars?`, (v) => after(v.a, v.b, v.k, 'Joining is paid once, and the month’s price is paid every month.', true)),
  fr('library', '1', (r) => ({ a: r.int(6, 20), b: r.int(150, 400), k: r.int(4, 9) }), (v) => `A school library has ${v.b} graphic novels and buys ${v.a} more every year.`, (v) => `How many will it have in ${v.k} years?`, (v) => after(v.a, v.b, v.k, 'The ones it has now, plus the new ones.')),
  ]),

  // ----- when two are the same -----
  ...as('same', [
  fr('gyms', '23', even([12, 20], [6, 10], [10, 30], [4, 9]), (v) => `Gym A charges ${D(v.b)} to join and ${D(v.a)} a visit. Gym B charges ${D(v.d)} to join and ${D(v.c)} a visit.`, () => 'For how many visits do they cost the same?', (v) => meets('v', 'the number of visits', v, 'The two costs are equal:'), [2, 9, (x) => `Gym B is ${x} miles closer.`]),
  fr('race', '23', even([5, 8], [2, 4], [0, 0], [10, 24]), (v) => `${v.pal} starts a race ${v.d} meters ahead and runs ${v.c} meters a second. ${v.who} starts at the line and runs ${v.a} meters a second.`, (v) => `After how many seconds does ${v.who} catch up?`, (v) => meets('t', 'the number of seconds', v, 'They’re at the same place when their distances from the line are equal:')),
  fr('saverace', '23', even([14, 25], [5, 11], [10, 40], [4, 10]), (v) => `${v.who} has ${D(v.b)} and saves ${D(v.a)} a week. ${v.pal} has ${D(v.d)} and saves ${D(v.c)} a week.`, () => 'After how many weeks do they have the same amount?', (v) => meets('w', 'the number of weeks', v, 'The two amounts are equal:'), [12, 60, (x) => `They live ${x} minutes apart.`]),
  fr('printers2', '2', even([18, 30], [8, 14], [2, 12], [5, 12]), (v) => `One printer has printed ${v.b} pages and prints ${v.a} more a minute. Another has printed ${v.d} and prints ${v.c} more a minute.`, () => 'After how many minutes have they printed the same number?', (v) => meets('m', 'the number of minutes', v, 'The two counts are equal:')),
  fr('plants2', '2', even([4, 7], [1, 3], [3, 12], [2, 6]), (v) => `A bean plant is ${v.b} inches tall and grows ${v.a} inches a week. A sunflower is ${v.d} inches tall and grows ${v.c} ${v.c === 1 ? 'inch' : 'inches'} a week.`, () => 'After how many weeks are they the same height?', (v) => meets('w', 'the number of weeks', v, 'The two heights are equal:')),
  fr('tanks', '23', (r) => { const a = r.int(4, 12), c = r.int(3, 11), b = r.int(20, 80), x = r.int(5, 14); return { a, c: -c, b, x, d: b + (a + c) * x } }, (v) => `Tank A has ${v.b} liters in it and gains ${v.a} liters a minute. Tank B has ${v.d} liters and loses ${-v.c} liters a minute.`, () => 'After how many minutes do they hold the same amount?', (v) => meets('t', 'the number of minutes', v, 'The two amounts are equal:')),
  fr('phones', '3', even([9, 15], [4, 7], [15, 30], [3, 9]), (v) => `Plan A costs ${D(v.b)} a month plus ${D(v.a)} for each gigabyte of data. Plan B costs ${D(v.d)} a month plus ${D(v.c)} for each gigabyte.`, () => 'What is the monthly cost when the two plans cost the same, in dollars?', (v) => meets('g', 'the number of gigabytes', v, 'The two costs are equal:', 'Put that into plan A:'), [2, 4, (x) => `Both plans come with a ${x}-day free trial.`, 7]),
  fr('bikes', '23', even([9, 14], [4, 7], [3, 12], [3, 8]), (v) => `A shop rents bikes for ${D(v.b)} plus ${D(v.a)} an hour. Another shop charges ${D(v.d)} plus ${D(v.c)} an hour.`, () => 'For how many hours do they cost the same?', (v) => meets('h', 'the number of hours', v, 'The two costs are equal:'), [10, 40, (x) => `The first shop has ${x} bikes.`]),
  fr('balloons', '3', (r) => { const a = r.int(4, 9), c = r.int(3, 8), b = 10 * r.int(1, 8), x = r.int(8, 20); return { a, c: -c, b, x, d: b + (a + c) * x } }, (v) => `One balloon is ${v.b} feet up and rises ${v.a} feet a second. Another is ${v.d} feet up and comes down ${-v.c} feet a second.`, () => 'How many feet up are they when they’re at the same height?', (v) => meets('t', 'the number of seconds', v, 'The two heights are equal:', 'Put that into the first one:')),
  fr('shirts2', '3', even([8, 12], [4, 6], [15, 40], [6, 14]), (v) => `Making shirts at home costs ${D(v.b)} for supplies plus ${D(v.a)} a shirt. A print shop charges ${D(v.d)} to set up plus ${D(v.c)} a shirt.`, () => 'For how many shirts is the cost the same?', (v) => meets('s', 'the number of shirts', v, 'The two costs are equal:'), [2, 6, (x) => `The shirts come in ${x} colors.`]),
  fr('profit', '3', (r) => { const c = r.int(2, 6), a = c + r.int(3, 9), x = r.int(8, 25); return { a, c, b: 0, x, d: (a - c) * x } }, (v) => `A club spends ${D(v.d)} on a button machine and ${D(v.c)} on the parts for each set of buttons. It sells the sets for ${D(v.a)} each.`, () => 'How many sets must it sell to make back what it spent?', (v) => meets('s', 'the number of sets', v, 'What comes in has to equal what was spent:'), [3, 8, (x) => `Each set has ${x} buttons.`]),
  ]),
]
