// Every made question of Clear thinking, worked out again from what's printed:
// by counting one at a time, by trying answers, or backward. Test code.

import { type Checkers, type Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** The first number that will do, stepping up from `from`. */
const find = (ok: (n: number) => boolean, from = 0, step = 1): number => { for (let i = 0; i < 2e6; i++) if (ok(from + i * step)) return from + i * step; throw new Error('none') }
const sum = (v: readonly number[]): number => { let s = 0; for (const x of v) s += x; return s }
/** The two bars of a chart, from the words that stand in for it: where the side starts, how far apart its lines are, and how many spaces up each bar goes. */
function bars(q: Printed): { base: number; ups: number[]; values: number[] } {
  const [, step, base] = /are ([\d,]+) apart, starting from ([\d,]+)\./.exec(q.all)!.map((x) => Number(x.replace(/,/g, '')))
  const ups = [...q.all.matchAll(/(?:Last|This) year, ([^;.]+)/g)].map(([, said]) => (/^half/.test(said) ? 0.5 : (Number(/^\d+/.exec(said)?.[0]) || WORDS.indexOf(said.split(' ')[0])) + (/and a half/.test(said) ? 0.5 : 0)))
  return { base, ups, values: ups.map((u) => base + u * step) }
}
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
/** 72 × 38 by adding 72 up. */
const times = (a: number, b: number): number => sum(Array<number>(b).fill(a))

export const CHECK_THINKING: Checkers = {
  'logic.sample/reach': ({ nums: [, sent, back] }) => find((p) => p * sent === back * 100),
  'logic.sample/tagged': ({ nums: [tag, caught, per] }) => find((fish) => fish * per === tag * caught, 1),
  'logic.missing/all-tries': ({ nums: [won, all] }) => find((p) => p * all === won * 100),
  'logic.missing/finish': ({ nums: [start, , happy] }) => find((p) => Math.abs(p * start - happy * 100) < 1e-6, 0, 0.5),
  'logic.average/pull': ({ nums }) => nums.slice(0, 5).find((x, _, v) => v.filter((y) => y < x).length === 2)!,
  'logic.average/join': ({ all }) => {
    const [, n, avg, add] = /^(\d+) friends.*of (\d+)\. Someone who is (\d+)/.exec(all)!.map(Number)
    // Level it out a year at a time: the newcomer hands one to each friend until all are the same.
    let old = add, each = avg; while (old > each) { old -= n; each++ } return each
  },
  'logic.average/mix': (q) => { const e = q.row('Easy'), h = q.row('Hard'), a = e[0] + h[0], b = e[2] + h[2]; return a > b ? 'Shop A' : a < b ? 'Shop B' : 'The same number' },
  'logic.base-rate/false-ones': ({ nums: [all, has, pct] }) => { let n = 0; for (let i = has; i < all; i++) n += pct; return n / 100 },
  'logic.base-rate/beeps': (q) => { const [hit] = q.row('Broken, and'), [no] = q.row('Fine'); return Math.round(100 - no / (hit + no) * 100) },
  'logic.base-rate/which': (q) => {
    const m = /has (\d+) (.+?) and (\d+) (.+?)\. That description fits (\d+)% of the (.+?) and (\d+)% of the (.+?)\./.exec(q.all)!
    const fits = (who: string): number => Number(m[2] === who ? m[1] : m[3]) * Number(m[6] === who ? m[5] : m[7])
    return one(q, new RegExp((fits(m[2]) > fits(m[4]) ? m[2] : m[4]).replace(/s$/, ''), 'i'))
  },
  'logic.regression/usual': ({ nums }) => sum(nums.slice(0, 4)) / 4,
  'logic.regression/skill-part': ({ nums: [avg, keep, got] }) => got - (got - avg) * (100 - keep) / 100,
  'logic.regression/next': (q) => one(q, /nearer/),
  'logic.compare/credit': (q) => { const [a, b] = q.row('Took'), [c, d] = q.row('Didn’t'); return (b - d) - (a - c) },
  'logic.compare/percent': ({ nums: [n, x, m, y] }) => (x * m - y * n) * 100 / (n * m),
  'logic.compare/cold': (q) => { const [tea, , , water] = q.nums; return one(q, tea - water > 9 ? /help/ : water - tea > 9 ? /harm/ : /close/) },
  'logic.cherry/since': (q) => { const v = q.rows[1].slice(1).map((x) => Number(x.replace(/,/g, ''))), up = Number(/Up (\d+)%/.exec(q.all)![1]), at = v.findIndex((x) => Math.abs(x * (100 + up) - v[4] * 100) < 1e-6); return q.rows[0][at + 1] },
  'logic.cherry/drawer': ({ all }) => { const [, per, n] = /about 1 test in (\d+) .*They run (\d+) tests/.exec(all)!.map(Number); return find((x) => x * per >= n) },
  'logic.cherry/true-change': (q) => { const v = q.rows[1].slice(1).map((x) => Number(x.replace(/,/g, ''))); return find((p) => v[0] * (100 - p) === v[4] * 100) },
  'logic.charts/really': (q) => { const { values: [a, b] } = bars(q); return find((p) => a * (100 + p + 0.5) > b * 100) },
  'logic.charts/looks': (q) => { const { ups: [a, b] } = bars(q); return find((k) => a * k === b) },
  'logic.charts/picture': ({ all }) => { const k = Number(/picture (\d+) times as tall/.exec(all)![1]); let n = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) n++; return n },
  'logic.charts/zero': (q) => { const { values: [a, b] } = bars(q); if (b / a > 1.25 || b <= a) throw new Error('not close'); return one(q, /same height/) },
  'logic.two-ways/chain': ({ nums: [n, p] }) => { let left = 1000; for (let i = 0; i < n; i++) left -= left * (100 - p) / 100; return left / 10 },
  'logic.two-ways/long-chain': ({ nums: [n, p] }) => Math.round((p / 100) ** n * 100),
  'logic.sunk/from-here': ({ nums: [gone, a, b] }) => (gone + a) - (gone + b),
  'logic.sunk/resell': ({ nums: [paid, offer] }) => (offer - paid) - (0 - paid),
  'logic.sunk/go-on': (q) => { const [gone, more, back] = q.nums; return one(q, back - more - gone > -gone ? /^Put/ : /^Stop/) },
  'logic.anchor/real-save': (q) => q.row('Same')[0] - q.row('Now')[0],
  'logic.anchor/pulled': ({ nums: [own, , said] }) => find((x) => own + x === said),
  'logic.anchor/two-groups': (q) => { const [a, b] = q.nums; return a > b ? 'Group A' : 'Group B' },
  'logic.confirm/count-all': ({ all }) => { const [, n, hit] = /friend (\d+) times, and (\d+) times/.exec(all)!.map(Number); return find((p) => p * n === hit * 100) },
  'logic.confirm/same-rate': (q) => { const [n, x] = q.row('Didn’t'); return find((p) => p * n === x * 100) },
  'logic.choose/next-best': (q) => Math.max(...q.rows.slice(1).filter((r) => r[0] !== 'Mow lawns').map((r) => Number(r[1].slice(1)))),
  'logic.choose/free-thing': ({ nums: [gift, line, pay] }) => times(pay, line) - gift,
  'logic.sure/product': ({ nums: [a, b, line] }) => (times(a, b) > line ? 'True' : 'False'),
  'logic.sure/days': ({ nums: [h, d] }) => { let left = h; for (let i = 0; i < d; i++) left -= 24; return left > 0 ? 'True' : 'False' },
  'logic.sure/percent-of': ({ nums: [p, n, line] }) => (p * n < line * 100 ? 'True' : 'False'),
  'logic.sure/expect': ({ nums: [pct, n] }) => find((x) => x * 100 === pct * n),
  'logic.sure/gap': (q) => q.row('Said')[0] - q.row('Right')[0] * 100 / q.row('Times')[0],
}
