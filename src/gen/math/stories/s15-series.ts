// 15.08 Sequences and series in context: things that change by the same amount
// each time, or by the same number of times. The first choice is whether the
// question wants one term or all of them together.

import { as, fr, m, Q, S, sol, usd, type Frame, type Rng, type Solved } from './kit.ts'

type V = Record<string, number>
const draw = (f: (r: Rng) => V | null): Frame['pick'] => (r) => f(r)
/** "7th", "22nd". */
const nth = (n: number): string => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`

// ---------- the same amount each time ----------

const lastOf = (v: V): number => v.a + (v.n - 1) * v.d
const sumOf = (v: V): number => (v.n * (v.a + lastOf(v))) / 2
/** a, then d more each time, n times in all, added together. `what` is one of them: "row". */
const allOf = (v: V, what: string, ends: readonly [string, string] = ['first', 'last']): Solved => {
  const z = lastOf(v), o = v.d < 0 ? '−' : '+', d = Math.abs(v.d)
  return sol(sumOf(v), [`From one ${what} to the next, the change is always the same. The question wants all of them together.`, `The ${ends[1]} ${what} is ${v.n - 1} steps from the ${ends[0]}: ${S(v.a)} ${o} ${v.n - 1} × ${d} = ${S(z)}.`, `The two ends add to ${S(v.a)} + ${S(z)} = ${S(v.a + z)}, and so does every pair between them.`, `${v.n} × ${S(v.a + z)} ÷ 2 = ${S(sumOf(v))}`], [
    [z, `That’s only the ${ends[1]} ${what}. The question wants all of them.`], [v.n * (v.a + z), 'That counts everything twice. Halve it.'], [Q(v.n * (2 * v.a + v.n * v.d), 2), `From the ${ends[0]} to the ${ends[1]} is ${v.n - 1} steps, not ${v.n}.`], [v.n * v.a, 'That leaves out how it changes.'],
  ])
}
/** Only the last of them. */
const oneOf = (v: V, what: string): Solved => {
  const z = lastOf(v), o = v.d < 0 ? '−' : '+', d = Math.abs(v.d)
  return sol(z, [`The question wants one ${what}, not all of them added up.`, `The first takes no steps, so the ${nth(v.n)} takes ${v.n - 1}.`, `${S(v.a)} ${o} ${v.n - 1} × ${d} = ${S(z)}`], [
    [v.a + v.n * v.d, `The first one takes no steps, so there are only ${v.n - 1}.`], [sumOf(v), 'That adds them all up. The question wants one of them.'], [Math.abs((v.n - 1) * v.d), 'That leaves out where it starts.'],
  ])
}
const up = (a: [number, number], d: [number, number], n: [number, number], k = 1): Frame['pick'] => draw((r) => { const v = { a: r.int(...a) * k, d: r.int(...d) * k, n: r.int(...n) }; return v.a === v.d ? null : v })
const down = (z: [number, number], d: [number, number], n: [number, number], k = 1): Frame['pick'] => draw((r) => { const n_ = r.int(...n), d_ = r.int(...d) * k; return { a: r.int(...z) * k + (n_ - 1) * d_, d: -d_, n: n_ } })

const TOGETHER: Frame[] = as('add them up', [
  fr('seats', '12', up([12, 24], [2, 4], [8, 25]), (v) => `A theater has ${v.n} rows of seats. The front row has ${v.a} seats, and every row after it has ${v.d} more than the one in front of it.`, () => 'How many seats does the theater have?', (v) => allOf(v, 'row')),
  fr('cans', '12', down([1, 4], [1, 3], [6, 12]), (v) => `Cans are stacked in ${v.n} rows for a display. The bottom row has ${v.a} cans, and each row above it has ${-v.d} fewer than the row below.`, () => 'How many cans are in the display?', (v) => allOf(v, 'row', ['bottom', 'top'])),
  fr('saving', '12', up([5, 20], [2, 5], [8, 20]), (v) => `${v.who} saves ${usd(v.a * 100)} in the first week. Every week after that, ${v.who} saves ${usd(v.d * 100)} more than the week before.`, (v) => `How much is saved in the first ${v.n} weeks altogether, in dollars?`, (v) => allOf(v, 'week')),
  fr('piano', '12', up([10, 20], [2, 5], [7, 14]), (v) => `${v.who} plays the piano for ${v.a} minutes on the first day of a challenge. Each day after that is ${v.d} minutes longer than the day before.`, (v) => `How many minutes is that in the first ${v.n} days, all together?`, (v) => allOf(v, 'day')),
  fr('pages', '12', up([6, 14], [2, 3], [5, 9]), (v) => `A class reads a long book aloud. They read ${v.a} pages on the first day, and ${v.d} more pages every day than the day before.`, (v) => `How many pages have they read after ${v.n} days?`, (v) => allOf(v, 'day')),
  fr('tiles', '12', up([3, 9], [2, 4], [8, 18]), (v) => `A fan-shaped patio is laid in ${v.n} curved rows. The smallest row takes ${v.a} tiles, and each row after it takes ${v.d} more than the last.`, () => 'How many tiles does the patio take?', (v) => allOf(v, 'row')),
  fr('laps', '1', up([6, 14], [2, 2], [5, 9]), (v) => `A team runs ${v.a} laps at its first practice. Each practice after that has ${v.d} laps more than the one before.`, (v) => `How many laps has the team run after ${v.n} practices?`, (v) => allOf(v, 'practice')),
  fr('chimes', '1', draw((r) => ({ a: 1, d: 1, n: r.int(5, 12) })), () => 'A clock chimes once at one o’clock, twice at two o’clock, and so on through the day. It makes no sound between the hours.', (v) => `How many chimes are there from one o’clock through ${v.n} o’clock?`, (v) => allOf(v, 'hour')),
  fr('prizes', '12', down([1, 5], [1, 4], [4, 9], 25), (v) => `A robot race gives prizes to the first ${v.n} places. First place wins ${usd(v.a * 100)}, and each place after it wins ${usd(-v.d * 100)} less than the one above.`, () => 'How much is given in prizes altogether, in dollars?', (v) => allOf(v, 'prize')),
])

const LATER: Frame[] = as('one of them', [
  fr('sunflower', '12', up([10, 25], [4, 9], [6, 14]), (v) => `A sunflower is ${v.a} centimeters tall when a class first measures it. They measure it once a week, and it’s ${v.d} centimeters taller every time.`, (v) => `How tall is it the ${nth(v.n)} time, in centimeters?`, (v) => oneOf(v, 'height')),
  fr('garage', '12', up([5, 12], [2, 4], [4, 12]), (v) => `A parking garage charges ${usd(v.a * 100)} for the first hour and ${usd(v.d * 100)} for every hour after that. ${v.who} parks for ${v.n} hours.`, () => 'What does it cost, in dollars?', (v) => { const z = lastOf(v); return sol(z, [`The first hour has its own price. The other ${v.n - 1} hours cost ${v.d} dollars each.`, `Those come to ${v.n - 1} × ${v.d} = ${(v.n - 1) * v.d}.`, `${v.a} + ${(v.n - 1) * v.d} = ${z}`], [[v.a + v.n * v.d, `The first hour is already paid for, so only ${v.n - 1} are left.`], [v.n * v.a, 'Only the first hour costs that much.'], [sumOf(v), 'That adds up the cost of every shorter stay too.']]) }),
  fr('markers', '12', up([50, 95], [6, 12], [6, 15], 5), (v) => `Along a trail, the first marker is ${S(v.a)} yards from the gate. After that, there’s a marker every ${v.d} yards.`, (v) => `How far from the gate is the ${nth(v.n)} marker, in yards?`, (v) => oneOf(v, 'distance')),
  fr('row', '12', up([10, 22], [2, 5], [7, 24]), (v) => `In a stadium, the front row of one section has ${v.a} seats. Each row behind it has ${v.d} more seats than the row in front.`, (v) => `How many seats are in the ${nth(v.n)} row?`, (v) => oneOf(v, 'row')),
  fr('buses', '12', up([2, 9], [10, 20], [4, 12]), (v) => `The first bus of the afternoon leaves ${v.a} minutes after noon. Then a bus leaves every ${v.d} minutes.`, (v) => `How many minutes after noon does the ${nth(v.n)} bus leave?`, (v) => oneOf(v, 'time')),
])

/** The first number is from before anything has changed, so n hours are n steps. `left` is what the change alone comes to. */
const fromStart = (v: V, first: string, unit: string, left: string): Solved => {
  const o = v.d < 0 ? '−' : '+', d = Math.abs(v.d), z = v.a + v.n * v.d
  return sol(z, [`${first} is from before any ${unit} has gone by.`, `So ${v.n} ${unit}s take ${v.n} full steps: ${v.n} × ${d} = ${v.n * d}.`, `${v.a} ${o} ${v.n * d} = ${z}`], [
    [v.a + (v.n - 1) * v.d, `It starts at ${v.a} before the first ${unit}, so all ${v.n} ${unit}s count.`], [v.a - v.n * v.d, v.d < 0 ? 'It goes down, so take away.' : 'It goes up, so add.'], [v.n * d, left],
  ])
}
const sinks = (d: [number, number], n: [number, number], z: [number, number]): Frame['pick'] => draw((r) => { const v = { d: -r.int(...d), n: r.int(...n), z: r.int(...z) }; return v.z === -v.n * v.d ? null : { ...v, a: v.z - v.n * v.d } })

const WHOLE: Frame[] = as('from the very start', [
  fr('candle', '12', sinks([2, 4], [3, 8], [2, 8]), (v) => `A new candle is ${v.a} centimeters tall. While it’s lit, it gets ${-v.d} centimeters shorter every hour.`, (v) => `How tall is it after ${v.n} hours, in centimeters?`, (v) => fromStart(v, 'The new candle’s height', 'hour', 'That’s how much has burned away.')),
  fr('barrel', '12', sinks([3, 8], [4, 12], [6, 40]), (v) => `A rain barrel has ${v.a} gallons in it when a gardener opens its tap. Every minute, ${-v.d} gallons run out.`, (v) => `How many gallons are in the barrel after ${v.n} minutes?`, (v) => fromStart(v, `The ${v.a} gallons`, 'minute', 'That’s how much has run out.')),
  fr('snow', '12', draw((r) => { const v = { a: r.int(5, 40), d: r.int(2, 4), n: r.int(3, 9) }; return v.a === v.n * v.d ? null : v }), (v) => `There are ${v.a} centimeters of snow on the ground when a storm begins. Every hour of the storm adds ${v.d} more.`, (v) => `How deep is the snow ${v.n} hours into the storm, in centimeters?`, (v) => fromStart(v, `The ${v.a} centimeters`, 'hour', 'That’s only the new snow.')),
])

// ---------- times the same number ----------

const grown = (v: V): number => (v.a * (v.r ** v.n - 1)) / (v.r - 1)
/** a, then r times as many each time, n times in all, added together. */
const manyOf = (v: V, what: string): Solved => {
  const next = v.a * v.r ** v.n, all = grown(v), last = v.a * v.r ** (v.n - 1)
  return sol(all, [`Each ${what} is ${v.r} times the one before, and the question wants all ${v.n} together.`, `One more ${what} would be ${v.a === 1 ? '' : `${v.a} times `}${m(`${v.r}^${v.n}`)}, which is ${S(next)}.`, ...(v.r === 2 ? ['Twice the sum, less the sum, is that number less the first. And it’s also the sum itself.', `${S(next)} − ${v.a} = ${S(all)}`] : [`${v.r} times the sum, less the sum, is that number less the first: ${S(next)} − ${v.a} = ${S(next - v.a)}.`, `That’s ${v.r - 1} times the sum: ${S(next - v.a)} ÷ ${v.r - 1} = ${S(all)}`])], [
    [last, `That’s only the last ${what}. The question wants all of them.`], [all + next, `That’s one ${what} too many.`], [all - last, `That’s one ${what} short.`], [v.r === 2 ? next : next - v.a, v.r === 2 ? 'Take the first one away.' : `That’s ${v.r - 1} times the total. Divide by ${v.r - 1}.`], [v.a * v.r * v.n, 'Multiplying again and again is a power, not one product.'],
  ])
}
const fast = (a: [number, number], r_: readonly number[], n: [number, number], top: number): Frame['pick'] => draw((r) => { const v = { a: r.int(...a), r: r.pick(r_), n: r.int(...n) }; return grown(v) > top || grown(v) < 40 ? null : v })
/** One term, after n full steps from the start. */
const after = (v: V, what: string): Solved => {
  const z = v.a * v.r ** v.n
  return sol(z, [`Each ${what} multiplies by ${v.r}, starting from ${v.a}. The question wants what there is at the end, not a sum.`, `${m(`${v.r}^${v.n} = ${v.r ** v.n}`)}, since that’s ${v.n} ${what}s.`, v.a === 1 ? `Starting from 1, that makes ${S(z)}` : `${v.a} × ${v.r ** v.n} = ${S(z)}`], [
    [z / v.r, `That’s one ${what} short.`], [v.a * v.r * v.n, 'Multiplying again and again is a power, not one product.'], [z * v.r, `That’s one ${what} too many.`], [grown({ ...v, n: v.n + 1 }), 'That adds up every step along the way.'],
  ])
}
const TIMES = ['', '', 'twice', 'three times', 'four times', 'five times']

const GROWS: Frame[] = as('it multiplies', [
  fr('calls', '23', fast([2, 5], [2, 3, 4], [3, 6], 1000), (v) => `School is closed for snow. ${v.who} calls ${v.a} people, each of them calls ${v.r} others, and so on. Nobody gets two calls.`, (v) => `Counting ${v.who}’s calls as the first round, how many people have been called after ${v.n} rounds?`, (v) => manyOf(v, 'round'), [2, 5, (x) => `Each call takes about ${x} minutes.`, 1, 'minutes']),
  fr('video', '23', fast([5, 60], [2, 3], [4, 8], 20_000), (v) => `A video gets ${v.a} views on its first day. Every day after that, it gets ${TIMES[v.r]} as many views as the day before.`, (v) => `How many views does it have after ${v.n} days?`, (v) => manyOf(v, 'day'), [30, 90, (x) => `The video is ${x} seconds long.`, 1, 'seconds']),
  fr('jar', '23', fast([1, 5], [2, 3], [5, 9], 700), (v) => `${v.who} drops ${v.a === 1 ? 'a single coin' : `${v.a} coins`} into an empty jar on the first day of the month. Each day after that, ${v.who} drops in ${TIMES[v.r]} as many coins as the day before.`, (v) => `How many coins are in the jar after ${v.n} days?`, (v) => manyOf(v, 'day')),
  fr('dots', '23', fast([3, 6], [2, 3, 4], [3, 7], 5000), (v) => `A pattern grows in steps. The first step draws ${v.a} dots, and every step after it adds ${TIMES[v.r]} as many dots as the step before added.`, (v) => `How many dots does the pattern have after ${v.n} steps?`, (v) => manyOf(v, 'step')),
  fr('lights', '23', fast([2, 8], [2, 3], [4, 8], 6000), (v) => `A light show starts in the dark. In the first second ${v.a} bulbs come on, and in every second after that, ${TIMES[v.r]} as many come on as in the second before. None go off.`, (v) => `How many bulbs are on after ${v.n} seconds?`, (v) => manyOf(v, 'second'), [30, 80, (x) => `The stage is ${x} feet wide.`, 1, 'feet']),
  fr('robots', '23', fast([2, 6], [2, 3, 4], [3, 6], 6000), (v) => `A factory in a game builds ${v.a} robots on the first day. Each new robot builds ${v.r} more the next day, and then stops building.`, (v) => `How many robots are there after ${v.n} days?`, (v) => manyOf(v, 'day'), [3, 9, (x) => `Each robot has ${x} arms.`, 1, 'arms']),
  fr('pond', '23', fast([2, 9], [2, 3], [4, 7], 4000), (v) => `Water lilies cover ${v.a} square feet of a pond in the first week. In each week after that, they spread over ${TIMES[v.r]} as many new square feet as in the week before.`, (v) => `How many square feet do they cover after ${v.n} weeks?`, (v) => manyOf(v, 'week')),
  fr('paper', '23', draw((r) => { const v = { a: r.int(1, 5), r: r.int(2, 5), n: r.int(3, 7) }; return v.a * v.r ** v.n > 1000 || v.a * v.r ** v.n < 30 ? null : v }), (v) => `${v.who} has ${v.a === 1 ? 'one sheet' : `${v.a} sheets`} of paper and cuts ${v.a === 1 ? 'it' : 'each'} into ${v.r} pieces. Then each of those is cut into ${v.r} pieces, and so on.`, (v) => `How many pieces are there after ${v.n} rounds of cutting?`, (v) => after(v, 'round')),
  fr('yeast', '23', draw((r) => { const v = { a: r.int(2, 9) * 10, r: r.pick([2, 2, 3]), n: r.int(3, 8) }; return v.a * v.r ** v.n > 20_000 ? null : v }), (v) => `A baker’s dough has ${v.a} yeast cells in one small drop. Every ${v.r === 2 ? 'two' : 'four'} hours, there are ${TIMES[v.r]} as many cells in the drop as before.`, (v) => `How many cells are in the drop after ${v.n * (v.r === 2 ? 2 : 4)} hours?`, (v) => { const h = v.r === 2 ? 2 : 4, z = v.a * v.r ** v.n; return sol(z, [`First find how many times it multiplies: ${v.n * h} ÷ ${h} = ${v.n}.`, `Then it’s multiplied by ${v.r} each of those times, and ${m(`${v.r}^${v.n} = ${v.r ** v.n}`)}.`, `${v.a} × ${v.r ** v.n} = ${S(z)}`], [[v.a * v.r * v.n, 'Multiplying again and again is a power, not one product.'], [v.a * v.r ** (v.n - 1), 'That’s one time short. The drop starts before any time has gone by.'], [v.a * v.r ** Math.min(v.n * h, 16), `It multiplies every ${h} hours, not every hour.`]]) }),
  fr('cup', '3', draw((r) => { const n = r.int(4, 9); return { n, p: 2 ** n } }), (v) => `A chess tournament starts with ${v.p} players. Everyone plays one game in each round, and only the winners go on to the next.`, () => 'How many games are played in all, until one player is left?', (v) => sol(v.p - 1, [`The first round has ${v.p} ÷ 2 = ${v.p / 2} games, and each round after it has half as many, down to 1.`, `So the games are 1, 2, 4 and so on up to ${v.p / 2}. The one after that would be ${v.p}.`, 'Doubling the sum and taking the sum away leaves that number, less the first.', `${v.p} − 1 = ${v.p - 1}`], [[v.p / 2, 'That’s only the first round.'], [v.p, 'Every game sends one player home, and the winner is never sent home.'], [v.n, 'That’s how many rounds there are.'], [(v.p * v.n) / 2, 'Each round has only half as many games as the one before.']])),
  fr('bounce', '3', draw((r) => { const n = r.int(3, 6), h = 2 ** (n - 1) * r.int(1, n > 4 ? 2 : 4); return h < 8 ? null : { n, h, t: 3 * h - (4 * h) / 2 ** n } }), (v) => `A ball is dropped from ${v.h} feet. Every bounce takes it back up half as high as it fell.`, (v) => `How many feet has it traveled, down and up together, when it hits the ground for the ${nth(v.n)} time?`, (v) => { const ups = Array.from({ length: v.n - 1 }, (_, i) => v.h / 2 ** (i + 1)), t = ups.reduce((a, b) => a + b, 0); return sol(v.t, [`It falls ${v.h} feet. Then between one hit and the next it goes up and comes down the same height.`, `Before hit ${v.n} there are ${v.n - 1} bounces, with heights ${ups.join(', ')}. They add to ${t}.`, `Each height is traveled twice: 2 × ${t} = ${2 * t}.`, `${v.h} + ${2 * t} = ${v.t}`], [[v.h + t, 'Each bounce goes up and then down again, so its height counts twice.'], [2 * (v.h + t), 'The first drop is only down, so it counts once.'], [2 * t, 'That leaves out the first drop.'], [v.t + v.h / 2 ** (v.n - 1), 'That goes on past the hit, to the top of the next bounce.']]) }, [3, 9, (x) => `The ball has ${x} stripes.`, 1, 'stripes']),
])

// ---------- from the total ----------

const COUNT: Frame[] = as('how many does it take', [
  fr('rows', '3', draw((r) => { const v = { a: r.int(10, 20), d: r.int(1, 4), n: r.int(8, 20) }; return { ...v, t: sumOf(v) } }), (v) => `A new theater will have ${v.t} seats. The front row has ${v.a}, and each row after it has ${v.d} more than the one in front of it.`, () => 'How many rows will it have?', (v) => howMany(v, 'rows', 'seats'), [12, 40, (x) => `A ticket costs $${x}.`, 1, 'the price of a ticket']),
  fr('helmet', '3', draw((r) => { const v = { a: r.int(4, 12), d: r.int(1, 4), n: r.int(6, 14) }; return { ...v, t: sumOf(v) } }), (v) => `${v.who} saves ${usd(v.a * 100)} in the first week, and each week saves ${usd(v.d * 100)} more than the week before. A used guitar costs ${usd(v.t * 100)}.`, () => 'How many weeks does it take to save that much?', (v) => howMany(v, 'weeks', 'dollars'), [6, 12, (x) => `The guitar is ${x} years old.`, 1, 'years']),
  fr('pyramid', '3', draw((r) => { const v = { a: r.int(1, 3), d: r.int(1, 3), n: r.int(6, 14) }; return v.a === v.d ? null : { ...v, t: sumOf(v) } }), (v) => `${v.who} has ${v.t} cups to stack in a flat tower. The top row gets ${v.a === 1 ? 'one cup' : `${v.a} cups`}, and each row below gets ${v.d} more than the row above. Every cup is used.`, () => 'How many rows does the tower have?', (v) => howMany(v, 'rows', 'cups')),
  fr('trending', '3', draw((r) => { const v = { a: r.int(3, 30), r: r.pick([2, 2, 3]), n: r.int(4, 8) }; return grown(v) > 9000 ? null : { ...v, t: grown(v) } }), (v) => `A song is played ${v.a} times on the day it comes out. Every day after that, it’s played ${TIMES[v.r]} as many times as the day before. Now it has been played ${S(v.t)} times in all.`, () => 'How many days has it been out, counting the first?', (v) => { const k = v.r - 1; return sol(v.n, [`Each day is ${v.r} times the one before, so this is a geometric sum. ${v.r === 2 ? 'Doubling it and taking it away' : `Taking the sum from ${v.r} times itself`} leaves the next day’s plays, less the first day’s.`, `So the next day would have ${k > 1 ? `${k} × ${S(v.t)}` : S(v.t)} + ${v.a} = ${S(v.t * k + v.a)}.`, `That’s ${S(v.t * k + v.a)} ÷ ${v.a} = ${v.r ** v.n} times the first day, and ${m(`${v.r}^${v.n} = ${v.r ** v.n}`)}.`, `The next day is ${v.n} steps past the first, so there have been ${v.n}`], [[v.n - 1, 'That’s the steps from the first day to the last. The first day counts too.'], [v.n + 1, 'That’s the day after. It hasn’t come yet.'], [Q(v.t, v.a * v.r), 'Each day has more plays than the one before, so dividing doesn’t count the days.']]) }, [2, 5, (x) => `The song is ${x} minutes long.`, 1, 'minutes']),
])
/** How many terms of an arithmetic sequence add to a total, by trying. */
function howMany(v: V, what: string, unit: string): Solved {
  const two = (n: number) => n * (2 * v.a + (n - 1) * v.d)
  return sol(v.n, [`Try some numbers of ${what}. For each, add the first and the last, multiply by how many, and halve.`, `With ${v.n - 1}, the last is ${v.a} + ${v.n - 2} × ${v.d} = ${v.a + (v.n - 2) * v.d}.`, `That makes ${v.n - 1} × ${2 * v.a + (v.n - 2) * v.d} ÷ 2 = ${two(v.n - 1) / 2} ${unit}, which is too few.`, `With ${v.n}, the last is ${lastOf(v)}, and that makes ${v.n} × ${v.a + lastOf(v)} ÷ 2 = ${v.t}.`, `That fits, so it’s ${v.n}`], [
    [v.n - 1, `That comes to only ${two(v.n - 1) / 2}.`], [lastOf(v), 'That’s how many are in the last one.'], [Q(v.t, v.a), 'They aren’t all the same size as the first.'], [Q(v.t - v.a, v.d), 'That treats the total as the last one. It’s all of them together.'],
  ])
}

const BACK: Frame[] = as('back to the first', [
  fr('front', '3', draw((r) => { const v = { a: r.int(8, 24), d: r.int(2, 5), n: r.int(6, 15) }; return { ...v, t: sumOf(v) } }), (v) => `A concert hall has ${S(v.t)} seats in ${v.n} rows. Every row has ${v.d} more seats than the row in front of it.`, () => 'How many seats are in the front row?', (v) => { const g = v.d * (v.n - 1); return sol(v.a, [`Double the total and share it among the ${v.n} rows: 2 × ${S(v.t)} ÷ ${v.n} = ${2 * v.a + g}. That’s the front row and the back row together.`, `The back row has ${v.n - 1} × ${v.d} = ${g} more than the front.`, `Without those, the two would be the same: ${2 * v.a + g} − ${g} = ${2 * v.a}.`, `${2 * v.a} ÷ 2 = ${v.a}`], [[Q(v.t, v.n), 'That’s the average row. The front row is smaller.'], [v.a + g, 'That’s the back row.'], [2 * v.a, 'That’s for two rows. Halve it.'], [v.a + v.d, 'That’s the second row.']]) }, [15, 45, (x) => `A seat costs $${x}.`, 1, 'the price of a seat']),
  fr('winner', '3', draw((r) => { const n = r.int(3, 8), d = r.int(1, 4) * 5, z = r.int(2, 12) * 5, a = z + (n - 1) * d; return { n, d, z, a, t: (n * (a + z)) / 2 } }), (v) => `An art contest shares ${usd(v.t * 100)} among ${v.n} winners. Each winner gets ${usd(v.d * 100)} less than the one above.`, () => 'How much does first place get, in dollars?', (v) => { const g = v.d * (v.n - 1); return sol(v.a, [`Double the total and share it among the ${v.n}: 2 × ${v.t} ÷ ${v.n} = ${v.a + v.z}. That’s first place and last place together.`, `First place gets ${v.n - 1} × ${v.d} = ${g} more than last place.`, `Add that, and it’s twice first place: ${v.a + v.z} + ${g} = ${2 * v.a}.`, `${2 * v.a} ÷ 2 = ${v.a}`], [[Q(v.t, v.n), 'That’s the average prize. First place gets more.'], [v.z, 'That’s last place.'], [v.a + v.z, 'That’s first place and last place together.'], [v.a - v.d, 'That’s second place.']]) }),
  fr('coins', '3', draw((r) => { const v = { a: r.int(2, 25), r: r.pick([2, 2, 3, 4]), n: r.int(3, 7) }; return grown(v) > 5000 ? null : { ...v, t: grown(v) } }), (v) => `In a game, each level gives ${TIMES[v.r]} as many coins as the level before. After ${v.n} levels, ${v.who} has ${S(v.t)} coins from them in all.`, () => 'How many coins did the first level give?', (v) => { const k = grown({ a: 1, r: v.r, n: v.n }), xs = Array.from({ length: v.n }, (_, i) => v.r ** i); return sol(v.a, ['Count in first levels. The first level is 1 of them, and each one after is worth more.', `The levels are worth ${xs.join(', ')} of them, and that adds to ${k}.`, `So ${k} times the first level is ${S(v.t)}.`, `${S(v.t)} ÷ ${k} = ${v.a}`], [[Q(v.t, v.n), 'The levels don’t all give the same.'], [Q(v.t, v.r ** v.n), `All ${v.n} levels together are ${k} times the first, not ${v.r ** v.n}.`], [Q(v.t, v.r ** (v.n - 1)), 'That’s for the last level alone. The total has all of them.']]) }, [3, 9, (x) => `Each level takes about ${x} minutes.`, 1, 'minutes']),
])

export const S1508: readonly Frame[] = [...LATER, ...WHOLE, ...TOGETHER, ...GROWS, ...COUNT, ...BACK]
