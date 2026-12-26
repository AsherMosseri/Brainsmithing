// Every made question of Business, worked out again from what's printed: by
// counting up, by going day by day, or backward from the answer. Test code.

import { mulDiv, toCents, type Checkers, type Printed } from '../plain/check/read.ts'

const c = toCents
/** The option that says so. */
const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** The smallest whole number from `from` that will do. */
const least = (ok: (n: number) => boolean, from = 0): number => { let n = from; while (!ok(n)) { n++; if (n > 1e7) throw new Error('none') } return n }
/** Add `x` to itself, `n` times over. */
const times = (x: number, n: number): number => { let sum = 0; for (let i = 0; i < n; i++) sum += x; return sum }
/** The last number in a row: the amount, where the row starts with a date. */
const end = (q: Printed, starts: string): number => q.row(starts).at(-1)!
const truth = (is: boolean): string => (is ? 'True' : 'False')
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const CHECK_BUSINESS: Checkers = {
  'biz.problem/hours-lost': ({ nums: [m, n, w] }) => { let minutes = 0; for (let week = 0; week < w; week++) minutes += times(m, n); return minutes / 60 },
  'biz.problem/small-often': (q) => { const count = q.row('Counting')[0], [m, n, d] = q.row('Hunting'); return one(q, times(times(m, n), d) > count ? /^Hunting/ : /^Counting/) },
  'biz.past/said-did': ({ nums: [, said, did] }) => mulDiv(did, 100, said),
  'biz.past/chairs': ({ nums: [yes, , k, chairs] }) => truth(chairs * k >= yes),
  'biz.start-small/worst-case': (q) => least((x) => x + q.row('Jars you')[0] - q.row('A table')[0] === q.row('Candles')[0]),
  'biz.start-small/how-many-tries': ({ nums: [pot, each] }) => { let n = 0, left = pot; while (left >= each) { left -= each; n++ } return n },
  'biz.first-version/cut-to-core': (q) => q.rows.filter(([name]) => name !== 'Take an order').reduce((s, [name]) => s + q.row(name)[0], 0),
  'biz.test/bar': ({ nums: [pct, n, got] }) => least((more) => (got + more) * 100 >= pct * n),
  'biz.test/rate': (q) => least((p) => p * q.row('Flyers')[0] >= 100 * q.row('People')[0]),
  'biz.test/pass': (q) => { const [a, x] = q.row('Old'), [b, y] = q.row('New'); return one(q, x * b > y * a ? /old/ : /new/) },
  'biz.worth/saves': (q) => { const [h, rate] = q.nums; return times(rate, /in half/.test(q.all) ? h / 2 : h) },
  'biz.worth/they-keep': (q) => { const w = q.row('Worth')[0], p = q.row('Your price')[0], k = q.row('Costs')[0]; return /buyer each/.test(q.all) ? least((x) => x + p === w) : least((x) => x + k === p) },
  'biz.worth/fair-range': (q) => { const [cost, worth] = q.nums, fits = q.options.filter((o) => { const p = Number(o.replace(/[$,]/g, '')); return p > cost && p < worth }); if (fits.length !== 1) throw new Error(`${fits.length} fit`); return fits[0] },
  'biz.customer/cost-each': (q) => least((x) => x * q.row('New')[0] === q.row('Ads')[0] + q.row('Free')[0]),
  'biz.customer/brings': (q) => { let left = -q.row('Cost of winning')[0]; for (let i = 0; i < q.row('Orders')[0]; i++) left += q.row('Price')[0] - q.row('Cost of making')[0]; return left },
  'biz.customer/pay-back': ({ nums: [won, m] }) => { let left = won, n = 0; while (left > 0) { left -= m; n++ } return n },
  'biz.customer/grow': (q) => { const nums = q.nums, won = nums[0], once = /buy once/.test(q.all), n = once ? 1 : nums[1], each = once ? nums[1] : nums[2]; return one(q, times(each, n) > won ? /up/ : /down/) },
  'biz.cash/lowest': (q) => { let now = q.row('In the')[0], low = now; for (const [name, move] of q.rows.slice(1)) { now += Number(move.replace(/[$,]/g, '').replace('−', '-')); if (!/^June/.test(name)) throw new Error(name); low = Math.min(low, now) } return low },
  'biz.cash/deposit': ({ nums: [, need, have] }) => least((x) => have + x >= need),
  'biz.cash/can-pay': (q) => { const have = q.row('In the')[0], [sale, comes] = q.row('A sale'), [bill, due] = q.row('A bill'); return one(q, have + (comes <= due ? sale : 0) >= bill ? /^Yes$/ : /^No$/) },
  'biz.agree/by-hours': ({ nums: [total, costs, jun, ada] }) => mulDiv(c(total - costs), jun, jun + ada) / 100,
  'biz.agree/keep-in': (q) => { const n = { Two: 2, Three: 3, Four: 4 }[q.all.split(' ')[0]]!, [keep, profit] = q.nums; return least((x) => (x * n) * 100 >= profit * (100 - keep)) },
  'biz.contract/end-early': (q) => { let paid = q.row('Ending')[0]; for (let m = 0; m < q.nums.at(-1)!; m++) paid += q.row('Price')[0]; return paid },
  'biz.contract/notice': ({ nums: [last, n] }) => { let day = last; for (let i = 0; i < n; i++) day--; return day },
  'biz.meeting/people-hours': ({ nums: [n, m] }) => times(m, n) / 60,
  'biz.meeting/time-left': (q) => least((x) => x + q.row('News')[0] + q.row('Budget')[0] + q.row('Who does')[0] === q.row('Meeting')[0]),
  'biz.pitch/clock': (q) => least((x) => x + q.row('Problem')[0] + q.row('Who has')[0] + q.row('Our answer')[0] + q.row('Why us')[0] === q.nums.at(-1)!),
  'biz.cold-email/replies': ({ nums: [n, a, more, b] }) => { if (n !== more) throw new Error('two sizes'); return mulDiv(n, b, 100) - mulDiv(n, a, 100) },
  'biz.follow-up/asks-needed': ({ nums: [yes, , , , real] }) => { let asked = 0, got = 0; while (got < yes) { asked++; if (asked % real === 0) got++ } return asked },
  'biz.follow-up/which-day': (q) => { let day = WEEK.findIndex((d) => q.all.includes(`on a ${d}`)), left = q.nums[0]; while (left > 0) { day = (day + 1) % 7; if (day < 5) left-- } return WEEK[day] },
  'biz.walk-away/room': ({ nums: [shop, , price] }) => least((x) => shop + x === price),
  'biz.walk-away/least': ({ nums: [h, rate, bus] }) => least((x) => x - bus >= times(rate, h)),
  'biz.walk-away/deal': (q) => { const lo = q.row('The seller')[0], hi = q.row('The buyer')[0]; let any = false; for (let p = 0; p <= 1000; p++) any ||= p >= lo && p <= hi; return one(q, any ? /^Yes$/ : /^No$/) },
  'biz.trade/both-gain': ({ nums: [cost, worth, pay] }) => (pay - cost) + (worth - pay),
  'biz.trade/points': (q) => ['Yuki', 'Femi'].reduce((s, who) => s + Math.max(...q.row(who)), 0),
  'biz.trade/give-which': (q) => { const gap = (o: string) => { const [you, them] = q.row(o); return them - you }, sorted = [...q.options].sort((a, b) => gap(b) - gap(a)); if (gap(sorted[0]) - gap(sorted[1]) < 10) throw new Error('too close'); return sorted[0] },
  'biz.reasons/back-up': (q) => { const [n, k] = q.nums; return truth(/“Most of/.test(q.all) ? k > n - k : /3 in 4/.test(q.all) ? k > 3 * (n - k) : k >= 9 * (n - k)) },
  'biz.crowd/small-many': ({ nums: [homes, use, pct] }) => mulDiv(homes * use, pct, 100),
  'biz.crowd/seats': (q) => least((x) => x + q.row('Signed')[0] + q.row('Saved')[0] === q.row('Seats')[0]),
  'biz.push/drip': (q) => { let sum = c(q.row('Page 4')[0]); for (let i = 0; i < q.nums.at(-2)!; i++) sum += c(q.row('Page 3')[0]); return sum / 100 },
  'biz.push/steps': (q) => { const each = q.row('Each')[0]; return times(each, q.row('To leave')[0]) - times(each, q.row('To join')[0]) },
  'biz.push/name-it': (q) => (/are looking/.test(q.all) ? 'crowd' : /ends in/.test(q.all) ? 'clock' : /is checked/.test(q.all) ? 'box' : 'shame'),
  'biz.word/over-hundred': (q) => ['Nia', 'Sven', 'Paolo'].reduce((s, who) => s + end(q, who), -100),
  'biz.word/slack': ({ nums }) => { const guess = nums[0], over = nums.find((x) => x === 50 || x === 100)!; return guess + mulDiv(guess, over, 100) },
}
