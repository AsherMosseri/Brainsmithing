// The hardest math of a mixed set (top.ts), worked out again from what's
// printed. Where the answer is in letters, numbers go in for the letters, the
// story is worked through with those, and one choice alone has to come out the
// same every time. Test code: it shares nothing with the makers.

import type { Check, Seen } from './check.ts'

// ---------- reading ----------

type At = Readonly<Record<string, number>>
const RAD = Math.PI / 180
/** "2√(49 − (k − 2)^2)", "x^((2a)/3)", "4th root of (x^b)" at these letters. A reader of its own. */
export function read(text: string, at: At): number {
  const s = text.replace(/`/g, '').replace(/square root of/g, 'R2').replace(/cube root of/g, 'R3').replace(/(\d)th root of/g, 'R$1').replace(/√/g, 'R2').replace(/[\s,]/g, '').replace(/−/g, '-').replace(/[·×]/g, '*'); let i = 0
  const take = (c: string) => { if (s[i++] !== c) throw new Error(`no ${c} at ${i} in ${text}`) }
  const sum = (): number => { let v = s[i] === '-' ? (i++, -product()) : product(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + product() : v - product(); return v }
  const product = (): number => { let v = power(); for (;;) { if (s[i] === '*') { i++; v *= power() } else if (s[i] === '/') { i++; v /= power() } else if (i < s.length && /[a-z\d(R]/.test(s[i])) v *= power(); else return v } }
  const power = (): number => { const v = atom(); if (s[i] !== '^') return v; i++; return v ** (s[i] === '-' ? (i++, -atom()) : atom()) }
  const atom = (): number => {
    if (s[i] === '(') { i++; const v = sum(); take(')'); return v }
    if (s[i] === 'R') { const k = Number(s[i + 1]); i += 2; return atom() ** (1 / k) }
    const d = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (d) { i += d[0].length; return Number(d[0]) }
    const c = s[i++]; if (!(c in at)) throw new Error(`what’s “${c}” in ${text}?`); return at[c]
  }
  const v = sum(); if (i !== s.length) throw new Error(`stopped at ${i} in ${text}`); return v
}
const N = (s: string): number => Number(s.replace(/,/g, '').replace('−', '-'))
const says = (q: Seen, re: RegExp): string[] => { const m = re.exec(q.all); if (!m) throw new Error(`no ${re} in ${q.all}`); return m.slice(1) }
const nums = (q: Seen, re: RegExp): number[] => says(q, re).map(N)
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b))
const eq = (s: string): [string, string] => { const [l, r, x] = s.split(' = '); if (!r || x) throw new Error(`not an equation: ${s}`); return [l, r] }
const the = (all: readonly number[]): number => { if (all.length !== 1) throw new Error(`${all.length} fit: ${all.slice(0, 5).join(', ')}`); return all[0] }
const upTo = (lo: number, hi: number, by = 1): number[] => Array.from({ length: Math.round((hi - lo) / by) + 1 }, (_, i) => lo + i * by)
/** Where something straight is 0. */
const flat = (f: (x: number) => number): number => { const a = f(0), b = f(1); if (!near(f(7), a + 7 * (b - a)) || near(a, b)) throw new Error('not straight'); return a / (a - b) }
const between = (f: (x: number) => number, lo: number, hi: number): number => { const up = f(hi) > 0; if (up === f(lo) > 0) throw new Error(`no 0 from ${lo} to ${hi}`); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) > 0 === up) hi = m; else lo = m } return (lo + hi) / 2 }
/** Its a, b and c, from three places on it, with a fourth to make sure. */
const curve = (f: (x: number) => number): [number, number, number] => { const [l, m, r] = [f(-1), f(0), f(1)], a = (l + r) / 2 - m, b = (r - l) / 2; if (!near(f(4), 16 * a + 4 * b + m)) throw new Error('not a curve of that kind'); return [a, b, m] }

/** The one choice that says so much, whatever the letters are. No two choices may ever come to the same. */
const inLetters = (tries: readonly At[], truth: (q: Seen, at: At) => number): Check => (q) => {
  const all = q.options.map((o) => tries.map((at) => read(o, at))), is = tries.map((at) => truth(q, at))
  for (const [i, x] of all.entries()) for (const y of all.slice(i + 1)) if (x.every((v, k) => near(v, y[k]))) throw new Error(`two choices are the same: ${q.options.join(' / ')}`)
  const fit = q.options.filter((_, i) => all[i].every((v, k) => near(v, is[k])))
  if (fit.length !== 1) throw new Error(`${fit.length} choices fit: ${fit.join(' / ')}, for ${is.join()}`)
  return fit[0]
}
/** Numbers for letters, none of them round. */
const some = (...letters: string[]): At[] => [[1.7, 2.3, 3.1], [2.9, 1.3, 4.7], [5.3, 6.1, 1.9]].map((v) => Object.fromEntries(letters.map((l, i) => [l, v[i]])))

// ---------- lines, systems and stories ----------

const everyX: Check = (q) => {
  const [L, R] = eq(q.all.split('\n')[0]), gap = (x: number, a: number, b: number) => read(L, { x, a, b }) - read(R, { x })
  // The gap is as wide at 1 as at 0 for one a alone. Then it's 0 for one b alone.
  const a = flat((a) => gap(1, a, 5) - gap(0, a, 5)), b = flat((b) => gap(0, a, b)); if (!near(gap(9, a, b), 0) || near(gap(9, a, b + 1), 0)) throw new Error('not every x')
  if (!/no solution|every x/.test(q.all)) throw new Error('which is it?'); return b
}
const leaning = inLetters(some('c'), (q, at) => {
  const [p, u, t] = says(q, /through \(0, (.+?)\) and \((.+?), 0\)[^]+goes through \(0, (.+?)\)\./).map((s) => read(s, at))
  // A quarter turn takes (u, −p) to (p, u). Along that from (0, t) till y is 0.
  return -t / u * p
})
const turnAbout = inLetters(some('a'), (q, { a }) => {
  const [f, g] = q.all.split('\n').map((l) => (/ = /.test(l) ? eq(l) : null)), xOf = (y: number) => flat((x) => read(g![0], { a, x, y }) - N(g![1])), y = flat((y) => read(f![0], { a, x: xOf(y), y }) - N(f![1]))
  return read(says(q, /What’s (.+) in terms/)[0], { x: xOf(y), y })
})
const minutes = (s: string): number => { const h = /(\d+) hours?/.exec(s), m = /(\d+) minutes/.exec(s); return 60 * Number(h?.[1] ?? 0) + Number(m?.[1] ?? 0) }
const sameRoad: Check = (q) => {
  const [a, b] = [...q.all.matchAll(/(\d+) miles an hour/g)].map((m) => N(m[1])), [s] = nums(q, /(\d+) minutes/), longer = /took (.+) longer than/.exec(q.all)
  if (longer) return between((d) => d / a * 60 - d / b * 60 - minutes(longer[1]), 0, 5000)
  const [all] = says(q, /takes ((?:\d+ hours?)(?: and \d+ minutes)?|\d+ minutes)\.\n/); return between((d) => d / a * 60 + s + d / b * 60 - minutes(all), 0, 5000)
}
/** Some goes out, with its share in it, and as much of the other comes in. */
const refill: Check = (q) => { const [V, a, b, c] = [...q.all.matchAll(/\d+/g)].map((m) => N(m[0])), good = (x: number) => (V * a - x * a + x * b) / V - c; return between(good, 0, V) }
const afterThat: Check = (q) => {
  const [F] = nums(q, /\$(\d+)/), [k] = nums(q, /first (\d+)/), x = /more than/.test(q.all) && says(q, /(?:for|uses|drives it) ([hgm]) /)[0], [want] = says(q, /What’s ([hgmp]) in terms/)
  if (!x) throw new Error('no letter')
  return inLetters([{ p: 2, [x]: k + 3 }, { p: 7, [x]: k + 1 }, { p: 3, [x]: k + 11 }].map((at) => { let c = F; for (let i = k; i < at[x]!; i++) c += at.p!; return { ...at, c } as At }), (_, at) => at[want])(q)
}

/** Every k from a hundredth up, by quarters: at which do both steps climb alike? */
const threaded: Check = (q) => {
  const at = says(q, /through \(0, (\S+)\), \((\d+), k\) and \(k, (\S+)\), and k is a positive constant/).map(N), [b, p, top] = at, k = the(upTo(0.25, 250, 0.25).filter((k) => k !== p && near((k - b) / p, (top - k) / (k - p)))); return /slope/.test(q.all) ? (top - b) / k : k
}

// ---------- curves, powers and functions ----------

const threeOf: Check = (q) => {
  const [[l, v], [m, w]] = [...q.all.matchAll(/f\((−?\d+)\) = (−?\d+)/g)].map((x) => [N(x[1]), N(x[2])]), [how, k] = says(q, /The (least|greatest) that f\(x\) can be is (\S+)\./)
  // Every h that's in between, and the one a that goes through the first point: which goes through the second?
  const fits = upTo(Math.min(l, m), Math.max(l, m), 0.5).filter((h) => h !== l && h !== m).map((h) => ({ h, a: (v - N(k)) / (l - h) ** 2 })).filter(({ h, a }) => near(a * (m - h) ** 2 + N(k), w) && a > 0 === (how === 'least'))
  const h = the(fits.map((x) => x.h)); return fits[0].a + h + N(k)
}
const endInA: Check = (q) => {
  const [rule] = says(q, /^y = (.+)\n/), [sign, , y] = says(q, /a and c are constants, and a is (positive|negative)\. The (least|greatest) possible value of y is (\S+)\./), s = sign === 'positive' ? 1 : -1
  return inLetters([1.5, 2, 4.3].map((a) => ({ a: a * s })), (_, { a }) => { const [A, B, C] = curve((x) => read(rule, { a, x, c: 0 })); return N(y) - (C - B * B / 4 / A) })(q)
}
const twoRoots = inLetters([{ k: 0.7 }, { k: -3.1 }, { k: -11 }], (q, { k }) => {
  const [rule] = says(q, /^(.+) = 0 has two/), [a, b, c] = curve((x) => read(rule, { x, k })), root = Math.sqrt(b * b - 4 * a * c), [r, s] = [(-b + root) / 2 / a, (-b - root) / 2 / a]
  if (!near(read(rule, { x: r, k }), 0) || !near(read(rule, { x: s, k }), 0)) throw new Error('not its solutions')
  return read(says(q, /What’s (.+) in terms/)[0], { r, s })
})
const twoClues: Check = (q) => {
  const [rule, factor, s, v, want] = says(q, /^p\(x\) = (.+), where a and b are constants\.\n(.+) is a factor of p\(x\), and p\((\S+)\) = (\S+)\.\nWhat’s ([ab])\?/), t = flat((x) => read(factor, { x })), fits: number[] = []
  for (const a of upTo(-15, 15)) { const b = flat((b) => read(rule, { x: t, a, b })); if (near(read(rule, { x: N(s), a, b }), N(v))) fits.push(want === 'a' ? a : b) }
  return the(fits)
}
/** Three letters from three things that have to be 0, each straight in all of them. */
const threeOut = (gaps: readonly ((a: number, b: number, c: number) => number)[]): [number, number, number] => {
  const rows = gaps.map((g) => { const o = g(0, 0, 0); return [g(1, 0, 0) - o, g(0, 1, 0) - o, g(0, 0, 1) - o, -o] })
  const det = (c: number[]) => { const [p, q, r] = rows.map((w) => c.map((i) => w[i])); return p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]) }, D = det([0, 1, 2]); if (near(D, 0)) throw new Error('no one answer')
  return [det([3, 1, 2]) / D, det([0, 3, 2]) / D, det([0, 1, 3]) / D]
}
const leftOver: Check = (q) => {
  const [L, R] = eq(q.all.split('\n')[0]), [not] = nums(q, /every x except (\S+),/), [ask] = says(q, /What’s (.+)\?/), gap = (x: number, a: number, b: number, k: number) => read(L, { x, a, b }) - read(R, { x, k })
  // Straight in a, b and k: three places give three equations, and a fourth makes sure.
  const [a, b, k] = threeOut([1, 2, -1].map((d) => (...at: [number, number, number]) => gap(not + d, ...at)))
  if (!near(gap(not + 5, a, b, k), 0)) throw new Error('not for every x'); return Math.round(read(ask, { a, b, k }) * 1e6) / 1e6
}
const rootPowers = inLetters(some('a'), (q, { a }) => { const [L, R] = eq(q.all.split('\n')[0]), x = 1.1; return between((b) => Math.log(read(L, { x, a, b })) - Math.log(read(R, { x })), -200, 200) })
const LONG: Readonly<Record<string, number>> = { 'minutes hours': 60, 'months years': 12, 'days weeks': 7, 'seconds hours': 3600, 'minutes days': 1440 }
/** Told one step after another: at each, so many percent of what's there. */
const everySo: Check = (q) => {
  const [way, K, small] = says(q, /goes (up|down) by p% every (\d+) (\w+)\./), [x, big] = says(q, /after ([a-z]) (\w+)/), [start] = says(q, /(?:starts with|worth|has) (\S+) (?:cells|dollars|geese)/)
  const tries = [[1, 10], [2, 35], [5, 4]].map(([steps, p]) => ({ n: 90, p, steps, [x]: steps * Number(K) / LONG[`${small} ${big}`] }))
  return inLetters(tries, (_, { p, n, steps }) => { let now = start === 'n' ? n : N(start); for (let i = 0; i < steps; i++) now += (way === 'up' ? 1 : -1) * now * p / 100; return now })(q)
}
const twiceOver: Check = (q) => {
  const [says1, twice, ask] = says(q, /a is (positive|negative)\.\nf\(f\(x\)\) = (.+) for every x\.\nWhat’s (.+)\?/), fits: number[] = [], t = /^f\((.+)\)$/.exec(ask)
  for (const a of upTo(-12, 12)) if (a && a > 0 === (says1 === 'positive')) for (const b of upTo(-40, 40)) { const f = (x: number) => a * x + b; if ([0, 1, 5].every((x) => near(f(f(x)), read(twice, { x })))) fits.push(t ? f(N(t[1])) : b) }
  return the(fits)
}

/** The one k that leaves the gap between them a square, and then the place where that gap is 0. */
const oneTouch: Check = (q) => {
  const [f, g] = q.all.split('\n').map((l) => l.replace('y = ', '')), gap = (k: number) => curve((x) => read(f, { x, k }) - read(g, { x, k })), k = flat((k) => { const [a, b, c] = gap(k); return b * b - 4 * a * c }), [a, b] = gap(k), x = -b / 2 / a
  if (!/exactly one solution, \(x, y\)\./.test(q.all) || !near(read(f, { x, k }), read(g, { x, k })) || near(gap(k + 1)[1] ** 2, 4 * a * gap(k + 1)[2])) throw new Error('they don’t just touch')
  return Math.round(read(says(q, /What’s (.+)\?/)[0], { x, y: read(g, { x, k }) }) * 1e6) / 1e6
}
/** Every whole number and half that could be the letter, both solutions worked out for each. */
const farApart: Check = (q) => {
  const [rule, letter, d] = says(q, /^(.+) = 0\n([bc]) is a .*constant\. The equation has two solutions, and one of them is (\d+) more than the other\./), above = /positive/.test(q.all)
  return the(upTo(-500, 500, 0.5).filter((v) => { if (above && v <= 0) return false; const [a, b, c] = curve((x) => read(rule, { x, [letter]: v })), under = b * b - 4 * a * c; return under > 0 && near((-b + Math.sqrt(under)) / 2 / a - (-b - Math.sqrt(under)) / 2 / a, N(d)) }))
}
const matched: Check = (q) => {
  const [L, R] = eq(q.all.split('\n')[0]), gap = (x: number, a: number, b: number, c: number) => read(L, { x, a, c }) - read(R, { x, b }), [a, b, c] = threeOut([1, 2, -1].map((x) => (...at: [number, number, number]) => gap(x, ...at)))
  if (!/true for every x/.test(q.all) || !near(gap(7, a, b, c), 0)) throw new Error('not for every x'); return Math.round(read(says(q, /What’s (.+)\?/)[0], { a, b, c }) * 1e6) / 1e6
}
/** The step that takes the first count to the second, found by trying, and then undone one at a time. */
const twoTimes: Check = (q) => {
  if (!/multiplied by the same number every (hour|week|year)/.test(q.all)) throw new Error('grows how?')
  const when = [...q.all.matchAll(/(\d+) (?:hours?|weeks?|years?) (?:after|old)/g)].map((m) => N(m[1])), much = [...q.all.matchAll(/(?:\$([\d,]+)|([\d,]+) (?:cells|people))/g)].map((m) => N(m[1] ?? m[2])); if (when.length !== 2 || much.length !== 2) throw new Error('two times, and two counts')
  const go = (b: number, from: number, steps: number) => { let x = from; for (let i = 0; i < steps; i++) x *= b; return x }, b = between((b) => go(b, much[0], when[1] - when[0]) - much[1], 0, 100); let x = much[0]; for (let i = 0; i < when[0]; i++) x /= b; return Math.round(x * 1e4) / 1e4
}

// ---------- surveys, percents and averages ----------

/** Every whole percent the survey allows, and how many of those it asked among that is. One end is printed, and has to be right too. */
const giveOrTake: Check = (q) => {
  const [, G] = nums(q, /has ([\d,]+) \w+, and ([\d,]+) of them/), [p] = nums(q, /(\d+)%/), [e] = nums(q, /margin of error is (\d+) percentage points/), [asked] = nums(q, /(?:picks|goes to) (\d+) /), all = upTo(p - e, p + e).map((x) => G / 100 * x), ends = [Math.min(...all), Math.max(...all)]
  if (Math.abs(e - 100 / Math.sqrt(asked)) > 0.51) throw new Error(`${asked} asked, and a margin of ${e}`)
  const [below, given] = says(q, /plausibly between (what number and )?([\d,]+)(?: and what number)?\?/), at = below ? 1 : 0
  if (!near(ends[at], N(given))) throw new Error(`${given} isn’t an end`); return ends[1 - at]
}
const backToAll: Check = (q) => { const [a, b] = [...q.all.matchAll(/(\d+)%/g)].map((m) => N(m[1])), [left] = nums(q, /(?:leaves|other) ([\d,]+) /); return the(upTo(10, 4000).filter((X) => { const some = X * a / 100, out = some * b / 100; return near(some - out, left) })) }
const pulled = inLetters([{ m: 50 }, { m: 12.5 }, { m: -7 }], (q, { m }) => {
  const [k] = nums(q, /average of (\d+) numbers/), [one] = says(q, /(m [+−] \d+)/).map((s) => read(s, { m })), out = /taken out/.test(q.all), all = out ? [one, ...Array<number>(k - 2).fill(m)] : Array<number>(k).fill(m)
  // The last of them makes up for the first, so that the average is m.
  if (out) all.push(2 * m - one)
  if (!near(all.reduce((s, x) => s + x, 0) / k, m)) throw new Error('not that average')
  const now = out ? all.slice(1) : [...all, one]; return now.reduce((s, x) => s + x, 0) / now.length
})
const rateInLetters: Check = (q) => {
  const [n, s, small] = says(q, /([a-z]) (?:bottles|gallons of water|rows of a scarf) every ([a-z]) (\w+)\./), [big] = says(q, /How many (\w+) do/), [all] = nums(q, /(?:fill|move|do) ([\d,]+) /), by = LONG[`${small} ${big}`]
  return inLetters([{ [n]: 5, [s]: 3 }, { [n]: 3, [s]: 8 }, { [n]: 12, [s]: 7 }], (_, at) => { let done = 0, t = 0; while (done + at[n] <= all) { done += at[n]; t += at[s] } return (t + at[s] * (all - done) / at[n]) / by })(q)
}

// ---------- circles and triangles ----------

const touching: Check = (q) => {
  const [rule, x, y] = says(q, /equation (.+)\. A line touches the circle at \((\S+), (\S+)\) /), [L, R] = eq(rule), F = (x: number, y: number) => read(L, { x, y }) - N(R), [X, Y] = [N(x), N(y)], e = 1e-3
  if (!near(F(X, Y), 0)) throw new Error('not on it')
  // How fast it grows across and up says which way it goes.
  const slope = -(F(X + e, Y) - F(X - e, Y)) / (F(X, Y + e) - F(X, Y - e)), v = /cross the y-axis/.test(q.all) ? Y - slope * X : slope; return Math.round(v * 5040) / 5040
}
/** Along the axis the circle’s equation has one solution, for the one c. */
const axisTouch: Check = (q) => {
  const [rule, axis] = says(q, /equation (.+), and c is a constant\. The circle touches the ([xy])-axis at exactly one point/), [L, R] = eq(rule), on = (c: number) => curve((u) => read(L, { x: axis === 'x' ? u : 0, y: axis === 'x' ? 0 : u, c }) - read(R, { c })), c = flat((c) => { const [p, q, r] = on(c); return q * q - 4 * p * r })
  // And it’s a circle: at its center, the left side is under the right.
  const mid = (x: boolean) => { const [p, q] = curve((u) => read(L, { x: x ? u : 0, y: x ? 0 : u, c })); return -q / 2 / p }; if (read(L, { x: mid(true), y: mid(false), c }) >= read(R, { c })) throw new Error('no circle'); return c
}
const across: Check = (q) => {
  const [rule, letter] = says(q, /equation (.+)\. The line ([xy]) = k /), [L, R] = eq(rule), other = letter === 'x' ? 'y' : 'x'
  // Halfway between where it would be as wide on either side: that's the center.
  const wide = (v: number) => read(L, { [letter]: v, [other]: 0 }), at0 = (() => { const [a, b] = curve(wide); return -b / 2 / a })()
  return inLetters([0.7, -1.3, 1.1].map((d) => ({ k: at0 + d })), (_, { k }) => { const [a, b, c] = curve((u) => read(L, { [letter]: k, [other]: u }) - N(R)); return Math.sqrt(b * b - 4 * a * c) / a })(q)
}
const roundSlice: Check = (q) => {
  const [angle] = says(q, /center is (\S+) radian/).map((s) => read(s, {})), [P] = nums(q, /perimeter of the slice \(its two straight edges and its curved edge\) is (\d+) inches/), r = between((r) => r + r + r * angle - P, 0, 1000)
  // Thin slivers, each a triangle as tall as the radius.
  let area = 0; for (let i = 0; i < 1000; i++) area += r * (r * angle / 1000) / 2; return Math.round(area * 1e6) / 1e6
}
const toNinety: Check = (q) => {
  const [one, two, which] = says(q, /^sin\(\((.+)\)°\) = cos\(\((.+)\)°\)\n[^]+measure of the (larger|smaller) angle/), fits = upTo(-40, 60, 0.25).map((x) => [read(one, { x }), read(two, { x })]).filter(([a, b]) => a > 0 && a < 90 && b > 0 && b < 90 && near(Math.sin(a * RAD), Math.cos(b * RAD)))
  the(fits.map(([a]) => a)); return which === 'larger' ? Math.max(...fits[0]) : Math.min(...fits[0])
}
/** Set down with C at the corner, and the foot of the height found along AB. */
const dropped = inLetters(some('k'), (q, { k }) => {
  const [p] = nums(q, /AC is (\d+) and BC is k/), t = p * p / (p * p + k * k), D = [k * t, p * (1 - t)], AD = Math.hypot(D[0], D[1] - p), DB = Math.hypot(D[0] - k, D[1]), CD = Math.hypot(...D)
  if (!near(D[0] * k - D[1] * p, 0) || !near(AD + DB, Math.hypot(k, p))) throw new Error('not the foot of it')
  return /DB divided by AD/.test(q.all) ? DB / AD : /area of triangle CBD divided/.test(q.all) ? k * D[1] / (p * D[0]) : /length of CD/.test(q.all) ? CD : /length of AD/.test(q.all) ? AD : NaN
})

/** By the name after "new.". The typed ones are asked with choices too. */
export const TOP_CHECKS: { typed: Readonly<Record<string, Check>>; letters: Readonly<Record<string, Check>> } = {
  typed: { 'every-x': everyX, 'same-road': sameRoad, refill, 'three-of': threeOf, 'two-clues': twoClues, 'left-over': leftOver, 'twice-over': twiceOver, 'give-or-take': giveOrTake, 'back-to-all': backToAll, touching, 'round-slice': roundSlice, 'to-ninety': toNinety, threaded, 'one-touch': oneTouch, 'far-apart': farApart, matched, 'two-times': twoTimes, 'axis-touch': axisTouch },
  letters: { leaning, 'turn-about': turnAbout, 'after-that': afterThat, 'end-in-a': endInA, 'two-roots': twoRoots, 'root-powers': rootPowers, 'every-so': everySo, pulled, 'in-letters': rateInLetters, across, dropped },
}
