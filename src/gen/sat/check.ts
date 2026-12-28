// Every made question of the SAT page, worked out again from what's printed: by
// putting numbers in until one fits, counting one at a time, or following the
// story a step at a time. Test code: it shares nothing with the makers.

import { type Checkers, type Printed } from '../plain/check/read.ts'

// ---------- reading an expression, and trying numbers in it ----------

/** "−3(x − 4)² + 7" at the letters given. Written from scratch, so it can't share a maker's slip. */
export function value(text: string, at: Readonly<Record<string, number>>): number {
  const s = text.replace(/[\s,$]/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'); let i = 0
  const sum = (): number => { let v = product(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + product() : v - product(); return v }
  const product = (): number => {
    if (s[i] === '-') { i++; return -product() }
    let v = power()
    for (;;) {
      if (s[i] === '*') { i++; v *= power() } else if (s[i] === '/') { i++; v /= power() } else if (i < s.length && /[a-z(\d]/.test(s[i])) v *= power(); else return v
    }
  }
  const power = (): number => { let v = atom(); for (;;) { if (s[i] === '²') { i++; v *= v } else if (s[i] === 'ˣ') { i++; v **= at.x } else return v } }
  const atom = (): number => {
    if (s[i] === '-') { i++; return -power() }
    if (s[i] === '(') { i++; const v = sum(); if (s[i++] !== ')') throw new Error(`no ) in ${text}`); return v }
    const d = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (d) { i += d[0].length; return Number(d[0]) }
    const c = s[i++]; if (!(c in at)) throw new Error(`what’s “${c}” in ${text}?`); return at[c]
  }
  const v = sum(); if (i !== s.length) throw new Error(`stopped at ${i} in ${text}`); return v
}
/** How far the two sides of an equation are apart. */
const gap = (eq: string, at: Readonly<Record<string, number>>): number => { const [l, r, more] = eq.split(' = '); if (r === undefined || more !== undefined) throw new Error(`not an equation: ${eq}`); return value(l, at) - value(r, at) }
const zero = (x: number): boolean => Math.abs(x) < 1e-7
/** The one whole number from −400 to 400 that will do. */
function only(ok: (x: number) => boolean, from = -400, to = 400): number {
  const all: number[] = []; for (let x = from; x <= to; x++) if (ok(x)) all.push(x)
  if (all.length !== 1) throw new Error(`${all.length} numbers fit: ${all.join()}`); return all[0]
}
/** The one choice that will do. */
function pick(q: Printed, ok: (o: string) => boolean): string { const all = q.options.filter(ok); if (all.length !== 1) throw new Error(`${all.length} choices fit: ${all.join(' / ')}`); return all[0] }
const said = (q: Printed, re: RegExp): RegExpExecArray => { const m = re.exec(q.all); if (!m) throw new Error(`no ${re} in ${q.all}`); return m }
const N = (s: string): number => Number(s.replace(/[$,%]/g, '').replace('−', '-'))
const total = (v: readonly number[]): number => { let t = 0; for (const x of v) t += x; return t }
/** A table with heads across and names down: the number at a row and a head. */
const at = (q: Printed, row: string, head: string): number => { const r = q.rows.find((x) => x[0] === row), c = q.rows[0].indexOf(head); if (!r || c < 1) throw new Error(`no ${row}, ${head}`); return N(r[c]) }

// ---------- words, typed a second time ----------

const VERBS_IN = /\b(whistled|went|barked|fell|was late|got|laughed|swung|was cold|cheered|left)\b/g
const JOINED = /^(?:When|Because|After|Although) .+, .+\.$|^[^,;]+, and .+\.$|^[^,;]+; [^,;]+\.$|^(?!When|Because|After|Although)[^,;]+\.$/
const TURNS = ['Even so', 'However', 'Nevertheless'], SO = ['As a result', 'Therefore', 'For this reason'], CASES = ['For example', 'For instance'], MORE = ['In addition', 'What’s more', 'Besides that']
const LINK_FOR: readonly (readonly [RegExp, readonly string[]])[] = [
  [/violin|bread looked|out of date|never practiced/, TURNS], [/closed for repairs|ten minutes fast|baking powder|watered the plants/, SO],
  [/berry|odd places|save a cook|strange ways/, CASES], [/new lamp|closed to cars|no heat|seats in the hall/, MORE],
]
/** Bars from the words that stand in for the chart: how many spaces up each one goes. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const bar = (q: Printed, name: string): number => { const t = said(q, new RegExp(`${name}, ([^;.]+)[;.]`))[1], k = Number(/^\d+/.exec(t)?.[0] ?? Math.max(0, WORDS.indexOf(t.split(' ')[0]))); return 10 * (k + (/half/.test(t) ? 0.5 : 0)) }
const MONTH: Readonly<Record<string, string>> = { January: 'Jan', February: 'Feb', March: 'Mar', April: 'Apr', May: 'May' }

/** Which row and column a phrase like "those who walk" stands for. */
const PLACE: readonly (readonly [RegExp, string])[] = [[/walk/, 'Walk'], [/ride/, 'Ride'], [/early/, 'Early'], [/late/, 'Late'], [/cats/, 'Cats'], [/dogs/, 'Dogs'], [/young/, 'Young'], [/old/, 'Old'], [/paper/, 'Paper'], [/screen/, 'Screen'], [/day/, 'Day'], [/night/, 'Night']]
const place = (s: string): string => { const all = PLACE.filter(([re]) => re.test(s)); if (all.length !== 1) throw new Error(`${all.length} places in “${s}”`); return all[0][1] }
/** Of one group, how many are also in another: that count, and the size of the group. */
function share(q: Printed, of: string, also: string): [number, number] {
  const inRow = q.rows.some((r) => r[0] === of), cell = inRow ? at(q, of, also) : at(q, also, of)
  return [cell, inRow ? total(q.rows[0].slice(1).map((h) => at(q, of, h))) : total(q.rows.slice(1).map((r) => at(q, r[0], of)))]
}
/** The line through the first two rows of a table of x and f(x). */
const through = (q: Printed): ((x: number) => number) => { const [[a, b], [c, d]] = q.rows.slice(1).map((r) => r.map(N)); return (x) => b + (x - a) * (d - b) / (c - a) }
const median = (v: readonly number[]): number => { const left = [...v]; while (left.length > 2) { left.splice(left.indexOf(Math.max(...left)), 1); left.splice(left.indexOf(Math.min(...left)), 1) } return total(left) / left.length }

export const CHECK_SAT: Checkers = {
  // ---------- the test ----------
  'sat.test/missing-half': (q) => { const [, all, has] = said(q, /total is ([\d,]+)\. .* score is (\d+)/); return only((x) => x + N(has) === N(all), 200, 800) },
  'sat.work/seconds-left': (q) => { const [, all, m, t, d] = said(q, /has (\d+) questions and (\d+) minutes\. After (\d+) minutes, (\d+) are done/).map(Number); let left = 0; for (let i = t; i < m; i++) left += 60; return only((s) => s * (all - d) === left, 1, 2000) },
  'sat.work/guesses': (q) => { const [, all, out] = said(q, /On (\d+) questions, you rule out (one|two)/), left = out === 'one' ? 3 : 2; return only((x) => x * left === N(all), 0, 100) },
  'sat.work/put-it-in': (q) => pick(q, (o) => zero(gap(q.code[0], { x: Number(o) }))),

  // ---------- tables ----------
  'sat.numbers/saved': (q) => { const [, a, b, row] = said(q, /less is “(.+?)” than “(.+?)” in the row “(.+?)”/); return only((x) => at(q, row, a) + x === at(q, row, b), 0, 100) },
  'sat.numbers/chart-gap': (q) => { const [, a, b] = said(q, /lent in (\w+) than in (\w+)/); return bar(q, MONTH[a]) - bar(q, MONTH[b]) },
  'sat.numbers/backs': (q) => {
    // Right is the one that gives each row's saving, and gives them to the right rows.
    const who = (s: string): string => (/Hill|Puzzle A|Kim/.test(s) ? q.rows[1][0] : /Mill|Puzzle B|Leo/.test(s) ? q.rows[2][0] : q.rows[3][0])
    const saved = (row: string): number => { const r = q.rows.find((x) => x[0] === row)!; return N(r[1]) - N(r[2]) }, most = who(said(q, /helps (.+?) the most/)[1])
    return pick(q, (o) => { const m = /^(.+) saved (\d+) minutes, and the others saved (\d+) and (\d+)\.$/.exec(o); if (!m) return false; const rest = q.rows.slice(1).map((r) => r[0]).filter((r) => r !== who(m[1])).map(saved).sort((a, b) => a - b); return who(m[1]) === most && saved(most) === Number(m[2]) && rest.join() === `${m[3]},${m[4]}` && rest[1] < Number(m[2]) })
  },
  'sat.numbers/true-of': (q) => q.options.filter((o) => {
    const less = /^In the row “(.+?)”, “(.+?)” takes less time than “(.+?)”/.exec(o), more = /^Under “(.+?)”, “(.+?)” takes longer than “(.+?)”/.exec(o), by = /^The two times for “(.+?)” differ by (\d+)/.exec(o)
    if (less) return at(q, less[1], less[2]) < at(q, less[1], less[3])
    if (more) return at(q, more[2], more[1]) > at(q, more[3], more[1])
    const [a, b] = q.row(by![1]); return a + Number(by![2]) === b || b + Number(by![2]) === a
  }),

  // ---------- sentences ----------
  // Each clause has a verb of its own in the list, and what leans ("when the bell rang") has one that isn't.
  'sat.ends/how-many': (q) => (said(q, /“(.+?)”/)[1].match(VERBS_IN) ?? []).length,
  'sat.ends/weak-join': (q) => pick(q, (o) => !JOINED.test(o)),
  'sat.verbs/owner': (q) => { const [, one, more] = said(q, /Type “(\w+)” or “(\w+)”/), head = said(q, /^The (\w+)/)[1]; return /(?:s|es)$/.test(head) ? more : one },
  'sat.pronouns/points': (q) => { const head = said(q, /^The (\w+)/)[1]; return /s$/.test(head) ? 'them' : 'it' },
  'sat.transitions/link': (q) => { const is = LINK_FOR.filter(([re]) => re.test(q.all)); if (is.length !== 1) throw new Error(`${is.length} links for ${q.all}`); return pick(q, (o) => is[0][1].includes(o)) },

  // ---------- lines and curves ----------
  'sat.linear/how-many-times': (q) => { const [, once, each, all] = said(q, /charges \$(\d+) .*?then \$(\d+) .*?bill is \$(\d+)/).map(Number); let paid = once, k = 0; while (paid < all) { paid += each; k++ } if (paid !== all) throw new Error('not whole'); return k },
  'sat.linear/both-sides': (q) => only((x) => zero(gap(q.code[0], { x }))),
  'sat.linear/straight-to-it': (q) => { const [eq, ask] = q.all.split('\n'), x = only((v) => zero(gap(eq, { x: v }))); return value(said({ ...q, all: ask }, /^What is (.+)\?$/)[1], { x }) },
  'sat.linear/never': (q) => only((k) => { const g = (x: number) => gap(q.code[0], { x, k }); return zero(g(0) - g(7)) && !zero(g(0)) }),
  'sat.linear/meaning': (q) => {
    const [, unit, f, asked] = said(q, /^For x (\w+), .* costs (.+?) dollars\.\nWhat does the (\d+) tell you/), p = (x: number): number => value(f, { x }), one = unit.slice(0, -1)
    return pick(q, (o) => (o === `Each ${one} adds $${asked}` ? p(5) - p(4) === Number(asked) : /^You pay \$\d+ once/.test(o) ? p(0) === Number(asked) : /^For one/.test(o) ? p(1) === N(/\$(\d+)/.exec(o)![1]) : /^For \d+/.test(o) ? p(N(/^For (\d+)/.exec(o)![1])) === N(/\$(\d+)/.exec(o)![1]) : false))
  },
  'sat.linear/follows': (q) => {
    // Each line's own solution, by the straight line through two tries. The first to differ from the one before it is off.
    const root = (o: string): number => { const eq = o.replaceAll('`', ''), a = gap(eq, { x: 0 }), b = gap(eq, { x: 1 }); return -a / (b - a) }, roots = [q.code[0], ...q.options].map(root), i = roots.findIndex((x, k) => k > 0 && Math.abs(x - roots[k - 1]) > 1e-9)
    if (i < 0 || roots.slice(i + 1).some((x) => Math.abs(x - roots[i]) > 1e-9)) throw new Error(`roots ${roots.join()}`); return q.options[i - 1]
  },
  'sat.linear/steps': (q) => { const f = q.code[0].slice(4), [, by, dir, much] = said(q, /goes up by (\d+), y goes (up|down) by (\d+)/), moved = value(f, { x: 3 + Number(by) }) - value(f, { x: 3 }); return moved === (dir === 'up' ? 1 : -1) * Number(much) ? 'True' : 'False' },
  'sat.systems/tickets': (q) => { const [, adult, child, all, paid] = said(q, /pay \$(\d+) and children pay \$(\d+)\. (\d+) people pay \$([\d,]+)/).map(N); return only((a) => a * adult + (all - a) * child === paid, 0, all) },
  'sat.systems/straight-to-sum': (q) => { const sums = new Set<number>(); for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) if (q.code.every((e) => zero(gap(e, { x, y })))) sums.add(x + y); if (sums.size !== 1) throw new Error('not one'); return [...sums][0] },
  'sat.systems/drop-y': (q) => { const xs = new Set<number>(); for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) if (q.code.every((e) => zero(gap(e, { x, y })))) xs.add(x); if (xs.size !== 1) throw new Error('not one'); return [...xs][0] },
  'sat.systems/how-many': (q) => {
    // Two points of the first line, tried in the second.
    const y = (x: number): number => { const a = gap(q.code[0], { x, y: 0 }), b = gap(q.code[0], { x, y: 1 }); return -a / (b - a) }, g = [0, 1].map((x) => gap(q.code[1], { x, y: y(x) }))
    return pick(q, (o) => (zero(g[0] - g[1]) ? (zero(g[0]) ? /^More/ : /^None$/) : /^One$/).test(o))
  },
  'sat.systems/fits': (q) => pick(q, (o) => { const [x, y] = o.replace(/[()]/g, '').split(', ').map(Number); return q.code.every((e) => zero(gap(e, { x, y }))) }),
  'sat.functions/go-on': (q) => { const f = through(q), [x, y] = q.rows[3].map(N); if (!zero(f(x) - y)) throw new Error('not a line'); return f(N(said(q, /What is f\((\d+)\)/)[1])) },
  'sat.functions/inside-first': (q) => { const g = value(q.code[1].slice(7), { x: N(said(q, /f\(g\((\d+)\)\)/)[1]) }); return value(q.code[0].slice(7), { x: g }) },
  'sat.functions/which-went-in': (q) => only((k) => value(q.code[0].slice(7), { x: k }) === N(q.code[1].slice(7))),
  'sat.functions/rule': (q) => pick(q, (o) => q.rows.slice(1).every(([x, y]) => zero(value(o.slice(7), { x: N(x) }) - N(y)))),
  'sat.functions/odd-row': (q) => {
    const pts = q.options.map((o) => /^x = (\S+), y = (\S+)$/.exec(o)!.slice(1).map(N)), on = (a: number[], b: number[], c: number[]): boolean => (b[1] - a[1]) * (c[0] - a[0]) === (c[1] - a[1]) * (b[0] - a[0])
    return pick(q, (o) => { const [a, b, c, d] = pts.filter((_, i) => q.options[i] !== o); return on(a, b, c) && on(a, b, d) })
  },
  'sat.quadratics/halfway': (q) => { const f = (x: number): number => value(q.code[0].slice(4), { x }); return only((x) => f(x) < f(x - 1) && f(x) < f(x + 1), -40, 40) },
  'sat.quadratics/top': (q) => { const h = (t: number): number => value(q.code[0].slice(4), { t }), t = only((x) => h(x) > h(x - 1) && h(x) > h(x + 1), -20, 20); return /platform, in meters/.test(q.all) ? h(0) : /how many seconds/i.test(q.all) ? t : h(t) },
  'sat.quadratics/larger-root': (q) => { for (let x = 100; x > -100; x--) if (zero(gap(q.code[0], { x }))) return x; throw new Error('none') },
  'sat.quadratics/just-one': (q) => only((c) => { let low = Infinity; for (let x = -30; x <= 30; x++) low = Math.min(low, gap(q.code[0], { x, c })); return low === 0 }, -10, 300),
  'sat.quadratics/same-as': (q) => pick(q, (o) => [0, 1, 2, 5].every((x) => zero(value(o, { x }) - value(q.code[0], { x })))),
  'sat.quadratics/true-of': (q) => {
    const f = (x: number): number => value(q.code[0].slice(4), { x })
    return q.options.filter((o) => {
      const m = /^(It’s 0 at x = |At x = 0, y is |Its lowest point is at x = )(\S+)$/.exec(o), v = m ? N(m[2]) : 0
      return !m ? /a lowest point and no highest/.test(o) === (f(1000) > f(0)) : m[1].startsWith('It’s') ? zero(f(v)) : m[1].startsWith('At') ? f(0) === v : f(v) < f(v - 1) && f(v) < f(v + 1)
    })
  },
  'sat.growth/doubling': (q) => { const [, start, word, every, hours] = said(q, /starts with (\d+) cells.*?(doubles|triples) every (\d+) hours.*?after (\d+) hours/s); let c = N(start); for (let t = N(every); t <= N(hours); t += N(every)) c += word === 'doubles' ? c : c + c; return c },
  'sat.growth/two-years': (q) => { const [, start, way, p] = said(q, /has \$([\d,]+)\. It (grows|shrinks) by (\d+)%/); let c = N(start) * 100; for (let y = 0; y < 2; y++) { const part = Math.round(c / 100 * N(p)); c += way === 'grows' ? part : -part } return c / 100 },
  'sat.growth/read-off': (q) => { const f = said(q, /years is (.+?)\.\n/)[1], a = value(f, { x: 0 }), b = value(f, { x: 1 }); return only((p) => Math.abs(Math.abs(b - a) * 100 - p * a) < 1e-4, 1, 100) },
  'sat.growth/which-rule': (q) => { const [, start, p, way] = said(q, /with ([\d,]+) frogs\. .*?are (\d+)% (more|fewer)/), s = N(start), sign = way === 'more' ? 1 : -1; let c = s; const years = [c]; for (let y = 0; y < 3; y++) { c += sign * c * N(p) / 100; years.push(c) } return pick(q, (o) => years.every((v, x) => Math.abs(value(o, { x }) - v) < 1e-6)) },
  'sat.growth/overtakes': (q) => { const [, add, start, weeks] = said(q, /gets \$(\d+) every week\. Plan B starts with \$(\d+).*?after (\d+) weeks/s).map(Number); let a = 0, b = start; for (let w = 0; w < weeks; w++) { a += add; b += b } if (a === b) throw new Error('a tie'); return a > b ? 'Plan A' : 'Plan B' },

  // ---------- ratios, data, shapes ----------
  'sat.ratios/share': (q) => { const [, all, , , a, b] = said(q, /^(\d+) .*?ratio of (\w+) to (\w+) is (\d+) to (\d+)/s); let left = N(all), got = 0; while (left > 0) { left -= N(a) + N(b); got += N(a) } if (left) throw new Error('left over'); return got },
  'sat.ratios/per-hour': (q) => { const [, k, m, h] = said(q, / (\d+) \w+ in (\d+) minutes\.\n.*? in (an hour|\d+ hours)/s), end = 60 * (h === 'an hour' ? 1 : parseInt(h, 10)); let made = 0; for (let t = N(m); t <= end; t += N(m)) made += N(k); return made },
  'sat.ratios/square-units': (q) => { const [, w, h, f] = said(q, /is (\d+) \w+ by (\d+) \w+\. One \w+ is (\d+)/).map(Number); let n = 0; for (let i = 0; i < w * f; i++) n += h * f; return n },
  'sat.ratios/there-and-back': (q) => { const [, d, a, b] = said(q, /drives (\d+) miles at (\d+) miles an hour, and comes back the same way at (\d+)/).map(Number); return only((v) => v * (d * b + d * a) === 2 * d * a * b, 1, 100) },
  'sat.ratios/set-up': (q) => { const [, p, m] = said(q, / (\d+) \w+ in (\d+) minutes/).map(Number); return pick(q, (o) => Math.abs(value(o, {}) * m - p * 60) < 1e-6) },
  'sat.percents/one-after-another': (q) => { let v = 100; for (const [, way, p] of q.all.matchAll(/goes (up|down) (\d+)%/g)) v += (way === 'up' ? 1 : -1) * v * Number(p) / 100; if (/higher/.test(q.all) !== v > 100) throw new Error('the wrong way'); return Math.abs(v - 100) },
  'sat.percents/before': (q) => { const off = /% off/.test(q.all), p = N(said(q, /(\d+)%/)[1]), now = N(said(q, /costs \$([\d,]+)/)[1]); return only((x) => zero(x * 100 + (off ? -1 : 1) * p * x - now * 100), 1, 2000) },
  'sat.percents/change': (q) => { const [, a, b] = said(q, /had (\d+) members last year\. It has (\d+)/).map(Number); if (/grow\?/.test(q.all) !== b > a) throw new Error('the wrong way'); return only((p) => p * a === Math.abs(b - a) * 100, 0, 1000) },
  'sat.percents/of-of': (q) => { const [, all, p, r] = said(q, /has ([\d,]+) students\. (\d+)% .*? (\d+)% play more/).map(N); return only((x) => x * 10000 === all * p * r, 0, 3000) },
  'sat.percents/multiplier': (q) => { const [, p, way] = said(q, /x is (\d+)% (less|more) than y/), y = 100, x = y + (way === 'more' ? 1 : -1) * N(p); return pick(q, (o) => zero(gap(o, { x, y }))) },
  'sat.data/of-those': (q) => { const [, of, also] = said(q, /Of (.+?), what percent (.+?)\?/), [some, group] = share(q, place(of), place(also)); return only((p) => p * group === some * 100, 0, 100) },
  'sat.data/fifth-score': (q) => { const s = said(q, /scores are ([\d, ]+)\./)[1].split(', ').map(Number), m = N(said(q, /average is (\d+)/)[1]); return only((x) => (total(s) + x) / 5 === m, 0, 200) },
  'sat.data/median-table': (q) => { const homes: number[] = []; for (const [pets, k] of q.rows.slice(1)) for (let i = 0; i < Number(k); i++) homes.push(Number(pets)); return median(homes) },
  'sat.data/chance': (q) => { const [, of, also] = said(q, /One of (.+?) is picked at random\. What’s the chance that this one (.+?)\?/), [some, group] = share(q, place(of), place(also)); return pick(q, (o) => o === `${some}/${group}`) },
  'sat.data/one-changes': (q) => { const v = said(q, /numbers: ([\d, ]+)\./)[1].split(', ').map(Number), [, was, to] = said(q, /The (\d+) was a mistake, and it’s changed to (\d+)/).map(Number), w = [...v]; w[w.indexOf(was)] = to; if (total(w) <= total(v)) throw new Error('not up'); return pick(q, (o) => (median(w) > median(v) ? /both go up/ : /^Only the average/).test(o)) },
  'sat.shapes/leg': (q) => { const long = N((/(\d+)-foot rope/.exec(q.all) ?? /corner to corner it’s (\d+) feet/.exec(q.all) ?? said(q, /slide is (\d+) feet/))[1]), short = q.nums.find((x) => x !== long)!; return only((x) => x * x + short * short === long * long, 1, 100) },
  'sat.shapes/circle-equation': (q) => {
    const on = (x: number, y: number): boolean => zero(gap(q.code[0], { x, y })), left = gap(q.code[0].replace(/ = \d+$/, ' = 0'), { x: 0, y: 0 })
    if (left < 0) throw new Error('no')
    // The center is the one crossing where the left side is 0; the edge is counted out from it.
    const L = q.code[0].split(' = ')[0], x0 = only((x) => { for (let y = -12; y <= 12; y++) if (zero(value(L, { x, y }))) return true; return false }, -12, 12), y0 = only((y) => zero(value(L, { x: x0, y })), -12, 12)
    let R = 0; while (!on(x0 + R, y0)) if (++R > 40) throw new Error('no edge'); return /x of its center/.test(q.all) ? x0 : /diameter/.test(q.all) ? 2 * R : R
  },
  'sat.shapes/bigger-copy': (q) => { const [, size] = said(q, /(?:holds|takes) (\d+)/), k = N(said(q, /each side (\d+) times/)[1]); let n = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) for (let h = 0; h < (/box/.test(q.all) ? k : 1); h++) n += N(size); return n },
  'sat.shapes/slice': (q) => { const [, all] = said(q, /area of (\d+)/), deg = N(said(q, /angle of (\d+)°/)[1]); return only((x) => x * 360 === N(all) * deg, 0, 400) },
  'sat.shapes/sin-cos': (q) => { const [, f, , g, a] = said(q, /(sin|cos) (x)° = (sin|cos) (\d+)°/), F = (n: string, d: number): number => Math[n as 'sin' | 'cos'](d * Math.PI / 180); return only((x) => Math.abs(F(f, x) - F(g, Number(a))) < 1e-9, 1, 89) },
  'sat.shapes/ratio': (q) => { const [a] = q.row('Across'), [b] = q.row('Next'), c = Math.hypot(a, b), A = Math.atan2(a, b), f = said(q, /What’s the (sine|cosine|tangent)/)[1], v = f === 'sine' ? Math.sin(A) : f === 'cosine' ? Math.cos(A) : Math.tan(A); if (c !== q.row('Hypotenuse')[0]) throw new Error('not square'); return pick(q, (o) => { const [x, y] = o.split('/').map(Number); return Math.abs(x / y - v) < 1e-9 }) },
}
