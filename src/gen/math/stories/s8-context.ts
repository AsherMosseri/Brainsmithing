// 8.11 Slope and intercept in context.

import { as, fr, m, model, Q, S, Say, sol, sum, usd, type Frame, type Rng, type Solved } from './kit.ts'

type Slips = Solved['slips']
const D = (n: number) => usd(n * 100)
/** "1 hour", "3 hours", "1 class". */
const of = (n: number, unit: string) => `${n} ${n === 1 ? unit.replace(/(?<=ss)es$|s$/, '') : unit}`
/** "21 degrees each minute". */
const per = (n: number, things: string, unit: string) => `${S(n)} ${n === 1 ? things.replace(/s$/, '') : things} each ${of(1, unit).slice(2)}`
const right = (a: number, b: number) => `y = ${sum([[a, 'x'], [b, '']])}`

/** Slope a, intercept b, and two readings at x = p and x = q. */
const seen = (a: [number, number], b: [number, number], p: [number, number], gap: [number, number], falls = false, step = 1): Frame['pick'] => (r: Rng) => {
  const s = r.int(...a) * step, k = r.int(...b), i = r.int(...p), j = i + r.int(...gap), v = { s, a: falls ? -s : s, b: k, p: i, q: j, u: k + (falls ? -s : s) * i, w: k + (falls ? -s : s) * j }
  return v.u > 0 && v.w > 0 && s !== k && v.u !== s && v.w !== s ? v : null
}
/** What an equation's rate means. */
function rateIn(v: Record<string, number>, line: string, start: string): Solved {
  return sol(v.s, [`In ${m('y = mx + b')}, the number beside x is how much y changes for each 1 of x.`, `${line} ${S(v.s)}.`], [[v.b, start], [Math.abs(v.b + v.a), 'That’s y when x is 1. The question asks how much it changes each time.']])
}
/** What an equation's plain number means. */
function startIn(v: Record<string, number>, line: string, rate: string): Solved {
  return sol(v.b, [`At the start x is 0, so only the plain number is left.`, `${line} ${S(v.b)}.`], [[v.s, rate], [Math.abs(v.b + v.a), 'That’s y when x is 1. At the start x is 0.']])
}
/** The rate from two readings. */
function rate(v: Record<string, number>, unit: string, each: string): Solved {
  const { p, q, u, w, s } = v, up = w > u, d = Math.abs(w - u)
  return sol(s, ['The rate is the slope: the change in one thing over the change in the other.', `From ${S(p)} to ${S(q)} ${unit} is ${q - p}. ${/class|cart/.test(unit) ? 'With those,' : 'In that time'} it ${up ? 'went up' : 'went down'} by ${S(up ? w : u)} − ${S(up ? u : w)} = ${S(d)}.`, `${S(d)} ÷ ${q - p} = ${S(s)} ${each}.`], [
    [Q(w, q), `That divides one reading by its ${unit}, as if it started from 0.`], [d, `That’s the change over ${of(q - p, unit)}. Divide by ${q - p}.`], [Q(u, p || 1), `That divides one reading by its ${unit}, as if it started from 0.`], [Q(q - p, d), 'That’s upside down.'],
  ])
}
/** The value at 0 from two readings. */
function begin(v: Record<string, number>, unit: string, things: string): Solved {
  const { p, q, u, w, s, b } = v, up = w > u, d = Math.abs(w - u)
  return sol(b, [`First the rate: ${S(d)} in ${of(q - p, unit)}, so ${S(d)} ÷ ${q - p} = ${per(s, things, unit)}.`, `The start is ${of(p, unit)} before the first reading. That’s a change of ${p} × ${S(s)} = ${S(p * s)}.`, `Go back that far: ${S(u)} ${up ? '−' : '+'} ${S(p * s)} = ${S(b)}.`], [
    [u, `That’s the first reading, after ${of(p, unit)}. The question asks about the start.`], [s, 'That’s how much it changes each time.'], [Math.abs(up ? u + p * s : u - p * s) || s, 'That goes forward in time. The start is before the first reading.'], [Math.abs(up ? u - d : u + d) || s, `That goes back ${of(q - p, unit)}. The start is only ${p} before the first reading.`],
  ])
}
/** The equation from two readings. */
function both(v: Record<string, number>, unit: string): Solved {
  const { p, q, u, w, s, a, b } = v, d = Math.abs(w - u)
  return model(a, b, [`The slope is the change in y over the change in x: ${m(`(${S(w)} − ${S(u)})/(${S(q)} − ${S(p)}) = ${S(a)}`)}`, `Go back ${of(p, unit)}, to where x is 0. Each ${of(1, unit).slice(2)} takes y ${a > 0 ? 'up' : 'down'} by ${S(s)}, so y was ${a > 0 ? 'less' : 'more'} there: ${S(u)} ${a > 0 ? '−' : '+'} ${p === 1 ? '' : `${S(p)} × `}${S(s)} = ${S(b)}.`, `So it’s ${m(right(a, b))}.`], [
    [right(a, u), `The rate is right. ${S(u)} is after ${of(p, unit)}, not at the start.`], [right(-a, b), a < 0 ? 'It goes down, so the slope is negative.' : 'It goes up, so the slope is positive.'], [right(b, a), 'Those are swapped. The rate goes with x.'], [right(a > 0 ? d : -d, b), `That’s the change over ${of(q - p, unit)}. The slope is for one.`], [right(a, w), `The rate is right. ${S(w)} is after ${of(q, unit)}, not at the start.`], [right(a, b + 2 * a * p), 'That works forward. Go back to x = 0 for the y-intercept.'],
  ])
}
/** A later reading, from two. */
function ahead(v: Record<string, number>, n: number, unit: string, things: string): Solved {
  const { p, q, u, w, s, a } = v, d = Math.abs(w - u), z = w + a * (n - q)
  return sol(z, [`First the rate: ${S(d)} in ${of(q - p, unit)}, so ${S(d)} ÷ ${q - p} = ${per(s, things, unit)}.`, `From ${q} to ${n} is ${n - q} more. That’s ${n - q} × ${S(s)} = ${S((n - q) * s)}.`, `${S(w)} ${a > 0 ? '+' : '−'} ${S((n - q) * s)} = ${S(z)}.`], [
    [Math.abs(w + a * n), `The ${S(w)} is already after ${of(q, unit)}. Only the time since then counts.`], [Q(w * n, q), 'That multiplies as if it started from 0.'], [Math.abs(w - a * (n - q)), a > 0 ? 'It’s still going up.' : 'It’s still going down.'], [w + (w - u), 'That adds the same change again. Check how much time goes by.'],
  ].filter(([x]) => typeof x !== 'number' || x > 0) as Slips)
}
const equation = (gives: string) => () => `What equation, starting with y =, gives ${gives}?`

export const S811: Frame[] = [
  // ----- what the numbers in an equation mean -----
  ...as('meaning', [
  fr('bamboo', '12', seen([2, 9], [10, 40], [1, 1], [1, 1]), (v) => `The height of a bamboo plant, in inches, after \`x\` days is \`${right(v.a, v.b)}\`.`, () => 'How many inches does it grow each day?', (v) => rateIn(v, 'Here x counts days, so each day adds', 'That’s how tall it is at the start.')),
  fr('trainto', '12', seen([5, 9], [150, 400], [1, 1], [1, 1], true, 10), (v) => `A train is heading for a station. Its distance from the station, in miles, after \`x\` hours is \`${right(v.a, v.b)}\`.`, () => 'How many miles from the station was it at the start?', (v) => startIn(v, 'So at the start it was', 'That’s how fast it’s getting closer.')),
  fr('courier', '12', seen([2, 6], [7, 20], [1, 1], [1, 1]), (v) => `The price in dollars for sending a package that travels \`x\` zones is \`${right(v.a, v.b)}\`.`, () => 'How much does each zone add, in dollars?', (v) => rateIn(v, 'Here x counts zones, so each one adds', 'That’s what every package costs before any zones.')),
  fr('waterheater', '1', seen([3, 9], [50, 80], [1, 1], [1, 1]), (v) => `The temperature of water in a heater, in degrees, after \`x\` minutes is \`${right(v.a, v.b)}\`.`, () => 'How many degrees was the water when the heater was turned on?', (v) => startIn(v, 'So when it was turned on the water was at', 'That’s how much it warms up each minute.')),
  fr('ink', '12', seen([2, 6], [70, 100], [1, 1], [1, 1], true), (v) => `A printer’s ink level, in percent, after \`x\` hundred pages is \`${right(v.a, v.b)}\`.`, () => 'How many percent does it drop for every hundred pages?', (v) => rateIn(v, 'Here x counts hundreds of pages, so each hundred takes off', 'That’s the percent at the start.')),
  fr('subs', '1', seen([15, 60], [100, 400], [1, 1], [1, 1]), (v) => `The number of people following a cooking channel after \`x\` weeks is \`${right(v.a, v.b)}\`.`, () => 'How many people followed it at the start?', (v) => startIn(v, 'So at the start there were', 'That’s how many more there are each week.')),
  fr('diver', '1', seen([6, 15], [60, 120], [1, 1], [1, 1], true), (v) => `A diver swims up from a reef. The depth in feet after \`x\` minutes is \`${right(v.a, v.b)}\`.`, () => 'How many feet does the diver come up each minute?', (v) => rateIn(v, 'Here x counts minutes, so each minute takes off', 'That’s how deep the reef is.')),
  fr('booth', '12', seen([3, 9], [20, 90], [1, 1], [1, 1]), (v) => `Renting a photo booth for \`x\` hours costs \`${sum([[v.a * 10, 'x'], [v.b, '']])}\` dollars.`, () => 'What does it cost before any hours are added, in dollars?', (v) => { const { b } = v, a = v.a * 10; return sol(b, ['With no hours, x is 0, so only the plain number is left.', `That’s ${b} dollars.`], [[a, 'That’s what each hour adds.'], [a + b, 'That’s the price of one hour, everything included.']]) }),
  ]),

  // ----- the rate, from two readings -----
  ...as('rate', [
  fr('trip', '123', seen([8, 13], [10, 60], [1, 3], [2, 4], false, 5), (v) => `A car trip was going at a steady speed. After ${v.p} ${v.p === 1 ? 'hour' : 'hours'} the car had gone ${v.u} miles in all that day, and after ${v.q} hours, ${v.w} miles.`, () => 'How many miles per hour is that?', (v) => rate(v, 'hours', 'miles each hour'), [2, 5, (x) => `There were ${x} people in the car.`]),
  fr('snowmelt', '12', seen([1, 4], [18, 40], [1, 4], [2, 6], true), (v) => `Snow on a hill melted by the same amount every day. After ${v.p} ${v.p === 1 ? 'day' : 'days'} it was ${v.u} inches deep, and after ${v.q} days, ${v.w} ${v.w === 1 ? 'inch' : 'inches'}.`, () => 'How many inches melted each day?', (v) => rate(v, 'days', v.s === 1 ? 'inch each day' : 'inches each day')),
  fr('pottery', '12', seen([6, 15], [15, 40], [1, 3], [2, 5]), (v) => `A pottery studio charges one fee to join and the same price for every class. ${Say(v.p)} ${v.p === 1 ? 'class' : 'classes'} and the fee to join cost ${D(v.u)} together. With the same fee, ${v.q} classes cost ${D(v.w)} in all.`, () => 'How many dollars does each class add?', (v) => rate(v, 'classes', 'dollars for each class')),
  fr('battery2', '12', seen([5, 12], [90, 100], [1, 3], [2, 4], true), (v) => `A laptop’s battery runs down at a steady rate. It was at ${v.u} percent after ${v.p} ${v.p === 1 ? 'hour' : 'hours'} and at ${v.w} percent after ${v.q} hours.`, () => 'How many percent does it lose each hour?', (v) => rate(v, 'hours', 'percent each hour')),
  fr('stacked', '1', seen([8, 12], [26, 32], [2, 5], [2, 6]), (v) => `Shopping carts are pushed together in a line. ${Say(v.p)} carts make a line ${v.u} inches long, and ${v.q} carts make one ${v.w} inches long.`, () => 'How many inches does each extra cart add?', (v) => rate(v, 'carts', 'inches for each one')),
  fr('podlisten', '1', seen([20, 70], [50, 300], [1, 4], [2, 6]), (v) => `A podcast gains the same number of listeners every week. It had ${v.u} after ${v.p} ${v.p === 1 ? 'week' : 'weeks'} and ${v.w} after ${v.q} weeks.`, () => 'How many listeners does it gain each week?', (v) => rate(v, 'weeks', 'listeners each week')),
  fr('elevator', '123', seen([4, 9], [90, 200], [2, 5], [3, 8], true), (v) => `An elevator comes down at a steady speed. It’s ${v.u} feet up after ${v.p} seconds and ${v.w} feet up after ${v.q} seconds.`, () => 'How many feet does it come down each second?', (v) => rate(v, 'seconds', 'feet each second'), [6, 18, (x) => `It can carry ${x} people.`]),
  fr('knit', '1', seen([2, 6], [3, 15], [1, 4], [2, 6]), (v) => `${v.who} adds the same length to a scarf every evening. It’s ${v.u} inches long after ${v.p} ${v.p === 1 ? 'evening' : 'evenings'} and ${v.w} inches after ${v.q} evenings.`, () => 'How many inches does it grow each evening?', (v) => rate(v, 'evenings', 'inches each evening')),
  ]),

  // ----- the start, from two readings -----
  ...as('start', [
  fr('rental', '23', seen([6, 14], [15, 45], [2, 4], [2, 4]), (v) => `Renting a paddle board costs a set fee plus the same amount for each hour. ${Say(v.p)} hours cost ${D(v.u)}, and ${v.q} hours cost ${D(v.w)}.`, () => 'What is the set fee, in dollars?', (v) => begin(v, 'hours', 'dollars'), [7, 12, (x) => `The board is ${x} feet long.`]),
  fr('tankstart', '23', seen([4, 15], [120, 300], [2, 5], [2, 6], true), (v) => `Water drains from a tank at a steady rate. After ${v.p} minutes it holds ${v.u} gallons, and after ${v.q} minutes, ${v.w} gallons.`, () => 'How many gallons were in it at the start?', (v) => begin(v, 'minutes', 'gallons'), [3, 9, (x) => `The tank is ${x} feet tall.`]),
  fr('savings3', '23', seen([8, 25], [20, 90], [2, 5], [2, 5]), (v) => `${v.who} saves the same amount every week. After ${v.p} weeks there’s ${D(v.u)} in the jar, and after ${v.q} weeks, ${D(v.w)}.`, () => 'How much was in the jar before the first week, in dollars?', (v) => begin(v, 'weeks', 'dollars')),
  fr('seedling', '2', seen([1, 4], [2, 9], [2, 4], [2, 5]), (v) => `A seedling grows at a steady rate after it’s moved outside. It’s ${v.u} ${v.u === 1 ? 'centimeter' : 'centimeters'} tall after ${v.p} days and ${v.w} centimeters after ${v.q} days.`, () => 'How many centimeters tall was it when it was moved?', (v) => begin(v, 'days', 'centimeters')),
  fr('oven', '23', seen([12, 30], [60, 80], [2, 4], [2, 5]), (v) => `An oven heats up at a steady rate. ${Say(v.p)} minutes after it’s turned on, it’s at ${v.u} degrees. After ${v.q} minutes it’s at ${v.w} degrees.`, () => 'What was the oven’s temperature when it was turned on, in degrees?', (v) => begin(v, 'minutes', 'degrees'), [15, 40, (x) => `The bread bakes for ${x} minutes.`]),
  fr('candle4', '2', seen([1, 3], [18, 30], [2, 4], [2, 4], true), (v) => `A candle burns down evenly. After ${v.p} hours it’s ${v.u} centimeters tall, and after ${v.q} hours, ${v.w} centimeters.`, () => 'How many centimeters tall was the new candle?', (v) => begin(v, 'hours', 'centimeters')),
  ]),

  // ----- the whole equation -----
  ...as('equation', [
  fr('eqplumb', '23', seen([5, 9], [20, 70], [1, 3], [1, 3], false, 10), (v) => `A repair shop charges a set fee plus the same price for each hour. ${Say(v.p)} ${v.p === 1 ? 'hour costs' : 'hours cost'} ${D(v.u)}, and ${v.q} hours cost ${D(v.w)}.`, equation('the cost `y`, in dollars, of `x` hours'), (v) => both(v, 'hours')),
  fr('eqhike', '3', seen([2, 5], [900, 2400], [1, 3], [2, 4], false, 100), (v) => `A trail climbs at a steady rate. After ${v.p} ${v.p === 1 ? 'mile' : 'miles'} it’s ${S(v.u)} feet above sea level, and after ${v.q} miles, ${S(v.w)} feet.`, equation('the height `y`, in feet, after `x` miles'), (v) => both(v, 'miles'), [2, 6, (x) => `The hike takes ${x} hours.`]),
  fr('eqpool', '23', seen([10, 40], [200, 600], [1, 5], [2, 5], true), (v) => `A pool is being emptied at a steady rate. It holds ${v.u} gallons after ${v.p} ${v.p === 1 ? 'minute' : 'minutes'} and ${v.w} gallons after ${v.q} minutes.`, equation('the gallons `y` after `x` minutes'), (v) => both(v, 'minutes')),
  fr('eqplant', '23', seen([1, 4], [3, 12], [1, 4], [2, 4]), (v) => `A vine grows at a steady rate. It’s ${v.u} feet long after ${v.p} ${v.p === 1 ? 'week' : 'weeks'} and ${v.w} feet after ${v.q} weeks.`, equation('its length `y`, in feet, after `x` weeks'), (v) => both(v, 'weeks')),
  fr('eqprint', '3', seen([6, 15], [25, 80], [4, 10], [5, 10]), (v) => `Printing yearbooks costs a set fee plus the same amount for each book. ${Say(v.p)} books cost ${D(v.u)}, and ${v.q} books cost ${D(v.w)}.`, equation('the cost `y`, in dollars, of `x` books'), (v) => both(v, 'books'), [80, 160, (x) => `Each book has ${x} pages.`]),
  ]),

  // ----- later on -----
  ...as('ahead', [
  fr('bakery', '3', seen([6, 18], [10, 50], [1, 3], [2, 3]), (v) => `A bakery makes rolls at a steady rate, on top of some left from yesterday. It has ${v.u} after ${v.p} ${v.p === 1 ? 'hour' : 'hours'} and ${v.w} after ${v.q} hours.`, (v) => `How many will it have after ${v.q + 3} hours, if none are sold?`, (v) => ahead(v, v.q + 3, 'hours', 'rolls'), [2, 6, (x) => `The bakery has ${x} ovens.`]),
  fr('kite', '3', seen([2, 6], [100, 160], [2, 4], [3, 6], true), (v) => `A kite comes down at a steady rate. It’s ${v.u} feet up after ${v.p} seconds and ${v.w} feet up after ${v.q} seconds.`, (v) => `How many feet up is it after ${v.q + 5} seconds?`, (v) => ahead(v, v.q + 5, 'seconds', 'feet')),
  fr('ticketsale', '3', seen([15, 40], [30, 120], [1, 3], [2, 4]), (v) => `Tickets for a show sell at a steady rate, after some were given out early. After ${v.p} ${v.p === 1 ? 'day' : 'days'}, ${v.u} are gone, and after ${v.q} days, ${v.w}.`, (v) => `How many are gone after ${v.q + 4} days?`, (v) => ahead(v, v.q + 4, 'days', 'tickets')),
  fr('streaming', '3', seen([9, 16], [20, 45], [2, 4], [2, 4]), (v) => `A streaming box costs one price to buy, plus the same amount every month. It has cost ${v.who} ${D(v.u)} after ${v.p} months and ${D(v.w)} after ${v.q} months.`, (v) => `What will it have cost in all after ${v.q + 6} months, in dollars?`, (v) => ahead(v, v.q + 6, 'months', 'dollars')),
  ]),
]
