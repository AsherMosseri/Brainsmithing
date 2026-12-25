// Every made question of Money, worked out again from what's printed: in whole
// cents, by counting up, or backward from the answer. Test code.

import { mulDiv, toCents, type Checkers, type Printed } from '../plain/check/read.ts'

const c = toCents
/** The option that says so. */
const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** The smallest whole number from `from` that will do. */
const least = (ok: (n: number) => boolean, from = 0): number => { let n = from; while (!ok(n)) { n++; if (n > 1e7) throw new Error('none') } return n }
/** Cents growing by a yearly percent, kept in millionths of a cent as whole numbers. */
function grow(cents: number, pct: number, years: number): number {
  const K = 1_000_000n, by = BigInt(Math.round((100 + pct) * 1000))
  let v = BigInt(cents) * K
  for (let i = 0; i < years; i++) v = (v * by + 50_000n) / 100_000n
  return Number((v + K / 2n) / K)
}
/** A year of tax for 2026, one dollar at a time, from Revenue Procedure 2025-32 as read there and typed in here again. */
const TABLE: readonly (readonly [number, number])[] = [[12_400, 10], [50_400, 12], [105_700, 22], [201_775, 24]]
function tax(taxable: number): number { let cents = 0; for (let d = 1; d <= taxable; d++) cents += TABLE.find(([top]) => d <= top)![1]; return cents / 100 }

export const CHECK_MONEY: Checkers = {
  'mo.pay/shift': ({ nums: [h, m, rate] }) => mulDiv(c(rate), h * 60 + m, 60) / 100,
  'mo.pay/break': (q) => { const [ih] = q.row('In'), [oh] = q.row('Out'), [b] = q.row('Unpaid'), [rate] = q.row('Rate'); const mins = (oh < ih ? oh + 12 : oh) * 60 - ih * 60 - b; return mulDiv(c(rate), mins, 60) / 100 },
  'mo.pay/hours-for': ({ nums: [cost, rate] }) => least((h) => h * rate >= cost),
  'mo.overtime/week': ({ nums: [h, rate] }) => { let cents = 0; for (let i = 1; i <= h; i++) cents += i > 40 ? c(rate) * 3 / 2 : c(rate); return cents / 100 },
  'mo.overtime/two-weeks': (q) => ['Week 1', 'Week 2'].reduce((s, w) => s + Math.max(0, q.row(w)[0] - 40), 0),
  'mo.overtime/rate': ({ nums: [rate] }) => mulDiv(c(rate), 3, 2) / 100,
  'mo.tips/gap': ({ nums }) => { const [h, wage, tips, , min] = nums; return (c(min) * h - c(wage) * h - c(tips)) / 100 },
  'mo.tips/hourly': ({ nums: [h, wage, tips] }) => (wage * h + tips) / h,
  'mo.tips/leave': ({ nums: [bill, pct] }) => mulDiv(c(bill), pct, 100) / 100,
  'mo.stub/net': (q) => (c(q.row('Gross')[0]) - c(q.row('Social')[0]) - c(q.row('Medicare')[0]) - c(q.row('Federal')[0])) / 100,
  'mo.stub/gross': (q) => (c(q.row('Net')[0]) + c(q.row('Deductions')[0])) / 100,
  'mo.stub/ytd': (q) => least((n) => n * q.row('Gross this')[0] === q.row('Gross YTD')[0]),
  'mo.fica/both': ({ nums: [gross] }) => mulDiv(c(gross), 765, 10_000) / 100,
  'mo.fica/one': (q) => mulDiv(c(q.nums[0]), /Social Security line/.test(q.all) ? 620 : 145, 10_000) / 100,
  'mo.fica/sent': ({ nums: [pay] }) => (mulDiv(c(pay), 765, 10_000) * 2) / 100,
  'mo.brackets/two': (q) => Math.round(tax(q.nums.at(-1)!)),
  'mo.brackets/taxable': ({ nums }) => nums[0] - nums[2],
  'mo.brackets/raise': ({ nums }) => { const [, start, more] = nums; return tax(start + more) - tax(start) },
  'mo.brackets/teen': ({ nums: [job, , interest, add] }) => Math.max(0, job + interest - Math.min(16_100, Math.max(1350, job + add))),
  'mo.refund/back': (q) => q.row('Federal income tax withheld')[0] - q.row('Federal income tax owed')[0],
  'mo.refund/pay': (q) => q.row('Federal income tax owed')[0] - q.row('Federal income tax withheld')[0],
  'mo.refund/per-check': ({ nums: [back, n] }) => least((x) => x * n >= c(back)) / 100,
  'mo.forms/self-tax': ({ nums: [profit] }) => mulDiv(c(profit), 9235 * 153, 10_000 * 1000) / 100,
  'mo.forms/profit': (q) => q.row('Paid')[0] - q.row('Supplies')[0] - q.row('Website')[0],
  'mo.forms/aside': ({ nums: [pay, pct] }) => mulDiv(c(pay), pct, 100) / 100,
  'mo.unit-price/one': ({ nums: [size, price] }) => mulDiv(c(price), 10, size) / 10,
  'mo.unit-price/saves': (q) => { const [a, b] = q.row('Pounds'), [x, y] = q.row('Price'); return (c(x) * (b / a) - c(y)) / 100 },
  'mo.unit-price/cheapest': (q) => { const each = (o: string) => { const [n, , ...rest] = o.split(' '); return c(Number(rest.at(-1)!.slice(1))) / Number(n) }; return [...q.options].sort((a, b) => each(a) - each(b))[0] },
  'mo.sales-tax/total': ({ nums: [price, pct] }) => mulDiv(c(price), 100 + pct, 100) / 100,
  'mo.sales-tax/back': ({ nums: [total, pct] }) => least((p) => mulDiv(p, 100 + pct, 100) >= c(total)) / 100,
  'mo.sales-tax/most': ({ nums: [have, pct] }) => { let p = c(have); while (mulDiv(p, 100 + pct, 100) > c(have)) p--; return p / 100 },
  'mo.discounts/stack': ({ nums: [price, a, b] }) => mulDiv(c(price), (100 - a) * (100 - b), 10_000) / 100,
  'mo.discounts/percent': ({ nums: [a, b] }) => a + b - a * b / 100,
  'mo.discounts/bogo': (q) => { const price = q.nums[0]; return /free/.test(q.all) ? price / 2 : (price + price / 2) / 2 },
  'mo.discounts/up-down': (q) => { const [from, p] = q.nums, up = c(from) * (100 + p) / 100, end = up * (100 - p) / 100; return one(q, end < c(from) ? /^Below/ : end > c(from) ? /^Above/ : /^Back/) },
  'mo.discounts/order': (q) => { const [price, a, b] = q.nums, x = price * (100 - a) * (100 - b), y = price * (100 - b) * (100 - a); return one(q, x === y ? /no difference/ : /%$/) },
  'mo.subscriptions/year': (q) => { let sum = 0; for (let m = 0; m < 12; m++) sum += q.row('Music')[0] + q.row('Video')[0]; return sum },
  'mo.subscriptions/annual': ({ nums: [month, year] }) => least((n) => n * month > year),
  'mo.subscriptions/trial': ({ nums: [price, n] }) => price * n,
  'mo.budget/left': (q) => q.row('Comes')[0] - q.row('Has')[0] - q.row('Savings')[0],
  'mo.budget/months': ({ nums: [goal, have, each] }) => least((n) => have + n * each >= goal),
  'mo.budget/each': ({ nums: [cost, n, have = 0] }) => (cost - have) / n,
  'mo.interest/years': ({ nums }) => grow(c(nums[0]), nums[1], nums.at(-1)!) / 100,
  'mo.interest/extra': (q) => (c(q.row('Interest on')[0]) - c(q.row('Plain')[0])) / 100,
  'mo.interest/double': ({ nums }) => 72 / nums[1],
  'mo.interest/early': (q) => {
    const [each, , , , rate] = q.nums, run = (years: (y: number) => boolean) => { let v = 0; for (let y = 1; y <= 40; y++) { if (years(y)) v += each; v += v * rate / 100 } return v }
    return one(q, run((y) => y <= 10) > run((y) => y > 10) ? /stopped/ : /paid in for 30/)
  },
  'mo.interest/half': (q) => { const [rate, n] = q.nums, a = grow(1e6, rate, n) - 1e6, b = grow(1e6, rate, 2 * n) - 1e6; return one(q, b > 2 * a ? /^More/ : b < 2 * a ? /^Less/ : /^Twice/) },
  'mo.apy/apy': (q) => { const each = q.nums[1], n = /every month/.test(q.all) ? 12 : /twice/.test(q.all) ? 2 : 4; let v = 1; for (let i = 0; i < n; i++) v += v * each / 100; return Math.round((v - 1) * 10_000) / 100 },
  'mo.apy/month': ({ nums: [apr, owe] }) => mulDiv(c(owe), apr, 1200) / 100,
  'mo.apy/earn': ({ nums: [apy, have] }) => mulDiv(c(have), Math.round(apy * 100), 10_000) / 100,
  'mo.inflation/later': ({ nums: [cost, rate, n] }) => grow(c(cost), rate, n) / 100,
  'mo.inflation/real': ({ nums: [earn, up] }) => earn - up,
  'mo.inflation/raise': ({ nums: [pay, up] }) => mulDiv(c(pay), 100 + up, 100) / 100,
  'mo.inflation/drawer': (q) => { const [, n, rate] = q.nums; let v = 100; for (let i = 0; i < n; i++) v /= 1 + rate / 100; return one(q, new RegExp(`^About \\$${Math.round(v)} `)) },
  'mo.inflation/level': (q) => { const [, earn, up] = q.nums; return one(q, earn > up ? /more/ : earn < up ? /less/ : /same/) },
  'mo.card/next': (q) => { const owe = c(q.row('Owed')[0]), apr = q.row('APR')[0]; return (owe + mulDiv(owe, apr, 1200) - c(q.row('Payment')[0])) / 100 },
  'mo.card/toward': ({ nums: [owe, apr, , pay] }) => c(pay - mulDiv(c(owe), apr, 1200) / 100) / 100,
  'mo.card/months': ({ nums: [owe, , , pay] }) => { let left = c(owe), n = 0; while (left > 0) { left = mulDiv(left, 102, 100) - c(pay); n++ } return n },
  'mo.card/minimum': (q) => { const [owe, apr, pay, slow, twice] = q.nums, run = (p: number) => { let left = c(owe), n = 0; while (left > 0) { left += mulDiv(left, apr, 1200) - c(p); n++ } return n }; if (run(pay) !== slow) throw new Error(`${run(pay)} months, not ${slow}`); return one(q, run(twice) < slow * 0.47 ? /^Well under/ : /^Half/) },
  'mo.card/stuck': (q) => { const [owe, apr, pay] = q.nums, i = mulDiv(c(owe), apr, 1200); return one(q, i === c(pay) ? /never/ : i > c(pay) ? /grows/ : /shrinks/) },
  'mo.score/used': ({ nums: [limit, owe] }) => owe * 100 / limit,
  'mo.score/loan': (q) => q.row('Length')[0] * q.row('Payment')[0] - q.row('Borrowed')[0],
  'mo.score/longer': (q) => { const [a, b] = q.row('Months'), [x, y] = q.row('Each'); return b * y - a * x },
  'mo.accounts/balance': (q) => q.rows.reduce((s, r) => s + Number(r[1].replace(/[$,+]/g, '').replace('−', '-')), 0),
  'mo.accounts/insured': ({ nums: [a, b] }) => [a, b].reduce((s, x) => s + (x > 250_000 ? 250_000 : x), 0),
  'mo.accounts/fee': ({ nums: [have, buy, fee] }) => have - (buy + fee),
  'mo.funds/piece': ({ nums: [all, own] }) => 100 / (all / own),
  'mo.funds/bond': ({ nums: [n, lent, rate] }) => { let got = lent; for (let y = 0; y < n; y++) got += lent * rate / 100; return got },
  'mo.funds/spread': ({ nums: [n, put] }) => mulDiv(c(put), 1, n) / 100,
  'mo.fees/grow': ({ nums }) => { const [put, g, fee] = nums, n = nums.at(-1)!; let v = put; for (let y = 0; y < n; y++) v += v * (g - fee) / 100; return Math.round(v) },
  'mo.fees/first': ({ nums: [fee, have] }) => mulDiv(c(have), Math.round(fee * 100), 10_000) / 100,
  'mo.fees/back': ({ nums: [put, down] }) => Math.round((100 * 100 / (100 - down) - 100) * 10 + (put ? 0 : 1)) / 10,
  'mo.margin/profit': (q) => { const n = Number(q.rows[0][1]); let s = -q.row('Table')[0]; for (let i = 0; i < n; i++) s += q.row('Price')[0] - q.row('Cost')[0]; return s },
  'mo.margin/margin': ({ nums: [price, cost] }) => 100 - cost * 100 / price,
  'mo.margin/price': ({ nums: [cost, m] }) => least((p) => p - p * m / 100 >= cost, 1),
  'mo.break-even/units': (q) => { const f = q.row('One-time')[0], p = q.row('Price')[0], k = q.row('Cost')[0]; return least((n) => n * p >= f + n * k) },
  'mo.break-even/after': (q) => { const n = Number(q.rows.at(-1)![1]); return n * q.row('Price')[0] - n * q.row('Cost')[0] - q.row('One-time')[0] },
  'mo.break-even/invoice': (q) => { const [h, rate] = q.row('Website'); return h * rate + q.row('Stock')[0] + q.row('Paid')[0] },
  'mo.break-even/cut': (q) => { const [price, cost, fixed, cut] = q.nums, before = least((n) => n * (price - cost) >= fixed), after = least((n) => n * (price - cut - cost) >= fixed); return one(q, after === 2 * before ? /^Twice/ : /^The same/) },
  'mo.break-even/below': (q) => { const [cost, price] = q.nums; return one(q, price < cost ? /bigger/ : /breaks/) },
}
