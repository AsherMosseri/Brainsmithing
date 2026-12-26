// The contest banks (26.07, 26.09 and 26.10), worked out again from the words:
// shapes by placing their corners and measuring, counts by going through every
// case, chances by listing what can happen. Test code only.

import { frac, tidy, whole, type Checker, type Truth } from './read.ts'

const upTo = (n: number, from = 1): number[] => Array.from({ length: Math.max(0, n - from + 1) }, (_, i) => from + i)
const SAID = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const num = (s: string): number => (SAID.includes(s) ? SAID.indexOf(s) : s === 'twice' ? 2 : Number(s))
const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
type Rule = readonly [RegExp, (...m: string[]) => Truth]
const by = (rules: readonly Rule[]): Checker => (prompt) => {
  const s = tidy(prompt)
  for (const [re, f] of rules) { const m = re.exec(s); if (m) return f(...m.slice(1)) }
  throw new Error(`no idea here fits "${s}"`)
}
/** A rule whose pieces are all numbers, in figures or in words. */
const rule = (re: RegExp, f: (...m: number[]) => Truth): Rule => [re, (...m) => f(...m.map(num))]
/** A measured length or area as a whole number: it has to come out as one. */
const measured = (x: number): Truth => { if (Math.abs(x - Math.round(x)) > 1e-6) throw new Error(`${x} isn't whole`); return whole(Math.round(x)) }
/** The one whole number that does it. */
const only = (ok: (x: number) => boolean, most = 6000, from = 0): Truth => { const hits = upTo(most, from).filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} fit: ${hits.slice(0, 4).join(', ')}`); return whole(hits[0]) }
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-7

// ---------- 26.07 ----------

type P = readonly [x: number, y: number]
const far = (a: P, b: P): number => Math.hypot(a[0] - b[0], a[1] - b[1])
const area = (ps: readonly P[]): number => Math.abs(add(ps.map((p, i) => { const q = ps[(i + 1) % ps.length]; return p[0] * q[1] - p[1] * q[0] }))) / 2
const round = (ps: readonly P[]): number => add(ps.map((p, i) => far(p, ps[(i + 1) % ps.length])))
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
/** Where the line through a and b meets the line through c and d. */
const meet = (a: P, b: P, c: P, d: P): P => { const f = (p: P, q: P) => [q[1] - p[1], p[0] - q[0], p[0] * q[1] - p[1] * q[0]], [a1, b1, c1] = f(a, b), [a2, b2, c2] = f(c, d), t = a1 * b2 - a2 * b1; return [(c1 * b2 - c2 * b1) / t, (a1 * c2 - a2 * c1) / t] }
/** The smallest value of a curve with one low point, between two ends. */
const lowest = (f: (x: number) => number, a: number, b: number): number => { for (let i = 0; i < 200; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (f(u) < f(v)) b = v; else a = u } return f((a + b) / 2) }
const box = (w: number, h: number, x = 0, y = 0): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
/** A length found by closing in on it: f goes from below nought to above as it grows. */
const solve = (f: (x: number) => number, a: number, b: number): number => { for (let i = 0; i < 100; i++) { const c = (a + b) / 2; if (f(c) < 0) a = c; else b = c } return (a + b) / 2 }

const shapes = by([
  rule(/^A square lawn is (\d+) feet .+ path (\d+) (?:foot|feet) wide/, (a, w) => measured(area(box(a + 2 * w, a + 2 * w, -w, -w)) - area(box(a, a)))),
  rule(/^A room is (\d+) feet by (\d+) feet, .+ missing is (\d+) feet by (\d+) feet/, (W, H, w, h) => measured(area([[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]]))),
  rule(/^Two paper cards, each (\d+) inches by (\d+) inches.+ square (\d+) inches/, (a, b, s) => measured(add(upTo(a + a - s).map((x) => upTo(b + b - s).filter((y) => (x <= a && y <= b) || (x > a - s && y > b - s)).length)))),
  rule(/^A flat shape has a straight bottom (\d+) inches long and a straight left side (\d+) inches tall\. .+ (\w+) stairs/, (w, h, n) => { const at = upTo(n, 0).map((i): P => [(w * i * i) / (n * n), h * (1 - i / n)]), path: P[] = [[0, 0]]; at.forEach((p, i) => { path.push(p); if (i < n) path.push([at[i + 1][0], p[1]]) }); return measured(round(path)) }),
  rule(/^A wire is bent into a square (\d+) inches .+ that’s (\d+) inches wide/, (s, b) => only((x) => near(round(box(x / b, b)), round(box(s, s))) && x > 0)),
  rule(/^A square is cut into (\w+) strips, .+ Each strip is (\d+) inches around/, (n, p) => { const s = solve((x) => round(box(x, x / n)) - p, 0, p); return measured(s * s) }),
  rule(/^All four sides .+ corners are (\d+) feet and (\d+) feet long/, (a, b) => measured(round([[a / 2, 0], [0, b / 2], [-a / 2, 0], [0, -b / 2]]))),
  rule(/^A rectangle is (\d+) inches wide, and it’s (\d+) inches from one corner/, (a, c) => { const b = solve((x) => far([0, 0], [a, x]) - c, 0, c); return measured(area(box(a, b))) }),
  rule(/^Someone walks (\d+) blocks east, (\d+) blocks north, and then (\d+) blocks back west/, (e, n, w) => measured(far([0, 0], [e - w, n]))),
  rule(/^The middles of a square’s sides .+ done (\w+) times\. The first square’s area is (\d+)/, (k, A) => { let ps = box(Math.sqrt(A), Math.sqrt(A)); for (let i = 0; i < k; i++) ps = ps.map((p, j) => mid(p, ps[(j + 1) % 4])); return measured(area(ps)) }),
  // The point is found in a rectangle of any width that has these three areas.
  rule(/^A point inside a rectangle .+ areas of (\d+), (\d+) and (\d+) square inches/, (a, b, c) => { const w = 7, h = (2 * (a + c)) / w, y = (2 * a) / w, x = w - (2 * b) / h, p: P = [x, y], q = box(w, h); if (![[0, a], [1, b], [2, c]].every(([i, z]) => near(area([q[i], q[(i + 1) % 4], p]), z))) throw new Error('misplaced'); return measured(area([q[3], q[0], p])) }),
  rule(/until its area is (\d+) times what it was\. It was (\d+) inches around/, (k, p) => { const g = solve((x) => area(box((p / 2) * x * 0.3, (p / 2) * x * 0.7)) - k * area(box(p * 0.15, p * 0.35)), 0, k); return measured(round(box((p / 2) * g * 0.3, (p / 2) * g * 0.7))) }),
  rule(/^A triangle’s area is (\d+) square feet\. A point splits one of its sides into parts of (\d+)(?: foot)? and (\d+) feet/, (A, m, n) => { const top: P = [3, (2 * A) / (m + n)]; return measured(Math.max(area([[0, 0], [m, 0], top]), area([[m, 0], [m + n, 0], top]))) }),
  rule(/^Two poles stand (\d+) feet apart .+ One is (\d+) feet tall and the other (\d+)/, (d, a, b) => measured(far([0, a], [d, b]))),
  rule(/^A triangle has two sides of (\d+) inches and one of (\d+) inches/, (c, b) => { const h = solve((y) => far([0, 0], [b / 2, y]) - c, 0, c); return measured(area([[0, 0], [b, 0], [b / 2, h]])) }),
  rule(/^A box is (\d+) by (\d+) by (\d+) inches inside/, (x, y, z) => measured(Math.hypot(x, y, z))),
  rule(/inside is (\d+) inches long, and the circle’s radius is (\d+)/, (L, c) => measured(solve((d) => L / 2 - Math.sqrt(c * c - d * d), 0, c))),
  rule(/^Poles (\d+) feet and (\d+) feet tall stand (\d+) feet apart/, (a, b, d) => measured(meet([0, a], [d, 0], [0, 0], [d, b])[1])),
  rule(/They’re (\d+) and (\d+) miles? from it, and .+ river (\d+) miles apart/, (a, b, d) => measured(lowest((x) => far([0, a], [x, 0]) + far([x, 0], [d, b]), 0, d))),
  rule(/^A closed box is (\d+) by (\d+) by (\d+) inches/, (a, b, c) => measured(Math.min(...[[a, b, c], [a, c, b], [b, c, a], [b, a, c], [c, a, b], [c, b, a]].map(([p, q, z]) => lowest((t) => Math.hypot(p, t) + Math.hypot(q, z - t), 0, z))))),
  rule(/^A right triangle’s two shorter sides are (\d+) and (\d+) inches\. How far is the corner/, (a, b) => { const n = far([a, 0], [0, b]); if (!near(n, Math.round(n))) throw new Error('long side'); const d = lowest((t) => far([0, 0], [a * t, b * (1 - t)]), 0, 1), f = frac(a * b, Math.round(n)); if (!near(d, Number(f.p) / Number(f.q))) throw new Error(`${d}`); return f }),
  rule(/^A right triangle’s sides are (\d+), (\d+) and (\d+) inches/, (a, b, c) => { const gap = (r: number): number => { const [p, q]: P[] = [[a, 0], [0, b]], k: P = [r, r]; return (2 * area([p, q, k])) / c }; return measured(solve((r) => r - gap(r), 0, Math.min(a, b) / 2)) }),
  rule(/^A right triangle’s two shorter sides are (\d+) and (\d+) inches\. A square/, (a, b) => measured(meet([0, 0], [1, 1], [a, 0], [0, b])[0])),
  rule(/^A rectangle is (\d+) inches around, and (\d+) inches from corner/, (p, c) => { const w = solve((x) => c - far([0, 0], [x, p / 2 - x]), 0, p / 4); return measured(w * (p / 2 - w)) }),
  rule(/Their radii are (\d+) (?:foot|feet) and (\d+) feet/, (a, b) => measured(solve((d) => far([0, a], [d, b]) - a - b, 0, a + b))),
  rule(/^A triangle’s area is (\d+) square feet\. A point on its bottom splits that side (\d+) to (\d+), left to right/, (A, m, n) => { const top: P = [2, (2 * A) / (m + n)], p: P = [m, 0]; return measured(area([[0, 0], p, mid(p, top)])) }),
])

// ---------- 26.09 ----------

const digitsOf = (n: number | bigint): number[] => [...String(n)].map(Number)
const perms = <T,>(xs: readonly T[]): T[][] => (xs.length ? xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])) : [[]])
const picks = <T,>(xs: readonly T[], k: number): T[][] => (k === 0 ? [[]] : xs.flatMap((x, i) => picks(xs.slice(i + 1), k - 1).map((p) => [x, ...p])))
const CASH = new Map<string, Truth>()
const once = (key: string, f: () => Truth): Truth => { const had = CASH.get(key) ?? f(); CASH.set(key, had); return had }
const divides = (n: number): number[] => upTo(n).filter((d) => n % d === 0)

const firstSet = by([
  rule(/^There are (\d+) \w+ and \w+ altogether, with (\d) \w+ on each of the \w+ and (\d) on each of the \w+\. That makes (\d+)/, (n, a, b, t) => only((x) => x <= n && (n - x) * a + x * b === t)),
  rule(/does (\d+) pages a minute and another does (\d+)\. .+ job of (\d+) pages/, (a, b, n) => only((t) => t * a + t * b === n)),
  rule(/holds (\d+) coins, .+ worth (\d+) cents/, (n, t) => only((x) => x <= n && 10 * x + 5 * (n - x) === t)),
  rule(/^Add up (\w+) whole numbers in a row and you get (\d+)/, (k, t) => only((x) => add(upTo(x + k - 1, x)) === t)),
  rule(/^A straight path is (\d+) feet long\. .+ every (\d+) feet/, (L, d) => whole(2 * upTo(L, 0).filter((x) => x % d === 0).length)),
  rule(/is number (\d+)\. .+ is number (\d+)\. How many people/, (a, b) => only((n) => n >= a && n - a + 1 === b)),
  rule(/ is (\w+)(?: times)? as old as .+ add up to (\d+) years/, (k, t) => { const y = upTo(t).filter((x) => x + k * x === t); return whole(k * y[0] - y[0]) }),
  rule(/^After (\w+) quizzes, a student’s average is (\d+)\. One more quiz makes it (\d+)/, (n, a, b) => only((x) => (n * a + x) / (n + 1) === b)),
  rule(/^An open book shows two pages, and their numbers add up to (\d+)\. The next leaf is turned/, (t) => { const x = upTo(t).find((y) => y + y + 1 === t)!; return whole(x + 2 + x + 3) }),
  rule(/gets (\d+) grapes, (\d+) (?:is|are) left over\. To give everyone (\d+), (\d+) more/, (a, l, b, s) => only((n) => a * n + l === b * n - s)),
  rule(/^One hose fills a pool in (\d+) hours\. Another one takes (\d+) hours/, (a, b) => { const x = frac(a * b, a + b), t = Number(x.p) / Number(x.q); if (!near(t / a + t / b, 1)) throw new Error('not full'); return x }),
  rule(/^A truck goes up a hill at (\d+) miles an hour .+ at (\d+)\./, (a, b) => frac(2 * a * b, b + a)),
  rule(/^A train (\d+) feet long goes (\d+) feet a second\. .+ bridge (\d+) feet long/, (L, v, B) => only((t) => v * t - L === B)),
  rule(/go into (\d+) with nothing left over/, (n) => whole(divides(n).length)),
  rule(/^Multiply (\d+) by some whole number/, (n) => whole(upTo(6000).find((x) => Number.isInteger(Math.sqrt(n * x)))!)),
  // The smallest number with a digit sum, built one last digit at a time.
  rule(/^The digits of a whole number add up to (\d+)\. What is the smallest/, (s) => { const best = [0]; for (const t of upTo(s)) best.push(Math.min(...upTo(Math.min(9, t)).map((d) => best[t - d] * 10 + d))); return whole(best[s]) }),
  rule(/^In a chess contest.+ with (\d+) players/, (n) => { let left = n, games = 0; while (left > 1) { const g = Math.floor(left / 2); games += g; left -= g } return whole(games) }),
  [/^Cards spell ([A-Z]+),/, (w) => once(w, () => whole(new Set(perms([...w]).map((p) => p.join(''))).size))],
  [/^No number starts with 0\. How many (\w+)-digit numbers have all their digits different and are (even|odd|multiples of 5|more than half of (\d+))\?/, (k, what, half) => once(k + what, () => whole(upTo(10 ** num(k) - 1, 10 ** (num(k) - 1)).filter((n) => new Set(String(n)).size === num(k) && (half ? n > Number(half) / 2 : what === 'even' ? n % 2 === 0 : what === 'odd' ? n % 2 !== 0 : n % 5 === 0)).length))],
  rule(/^A jug has (\d+) cups? of a drink that’s (\d+)% juice\. .+ until it’s (\d+)% juice/, (a, p, q) => only((x) => a * p === (a + x) * q)),
  rule(/^Two candles .+ burns down in (\d+) hours, the other in (\d+)/, (a, b) => { const x = frac(a * b, 2 * b - a), t = Number(x.p) / Number(x.q); if (!near(1 - t / b, 2 * (1 - t / a)) || t > a) throw new Error('not twice'); return x }),
  rule(/^Eggs are put into boxes of (\d+), then boxes of (\d+), then boxes of (\d+)\. Each time the last box is (\d+) short/, (a, b, c, e) => whole(upTo(5000).find((n) => [a, b, c].every((k) => (n + e) % k === 0))!)),
  rule(/^A truck leaves town at (\d+) miles an hour\. A car leaves (\d+) hours? later on the same road at (\d+)/, (a, h, b) => { const t = solve((x) => b * x - a * (x + h), 0, 1e4); return measured(b * t) }),
  // Everyone but the winner loses all they can, and the winner all but one.
  rule(/out after losing (\w+)(?: times)?, .+ with (\d+) players/, (k, n) => whole(add(upTo(n).map((i) => (i === 1 ? k - 1 : k))))),
  [/from 1 to (\d+), leaving out every number with an? (\d)(?: or an? (\d))? in it/, (n, d, e) => whole(upTo(Number(n)).filter((x) => !String(x).includes(d) && !(e && String(x).includes(e))).length)],
  rule(/^A (\w+)-digit code uses digits from 1 to (\d), and each digit is bigger/, (k, n) => whole(picks(upTo(n), k).length)),
  rule(/^Each digit of a (\w+)-digit number is smaller/, (k) => once(`f${k}`, () => whole(upTo(10 ** k - 1, 10 ** (k - 1)).filter((x) => digitsOf(x).every((d, i, a) => !i || d < a[i - 1])).length))),
  [/^Use the digits (.+) once each to make/, (ds) => whole(add(perms(ds.match(/\d/g)!).map((p) => Number(p.join('')))))],
  rule(/^Write a 1 with (\d+) zeros after it, and take away (\d+)/, (n, k) => whole(add(digitsOf(10n ** BigInt(n) - BigInt(k))))),
  rule(/adds up every (?:odd|other whole) number from (\d+) to (\d+), both/, (a, b) => whole(add(upTo(b, a).filter((x) => (x - a) % 2 === 0)))),
  [/^A square table has (\d+) rows and \d+ columns\. In each box stands its row number (plus|times) its column/, (n, w) => whole(add(upTo(Number(n)).flatMap((i) => upTo(Number(n)).map((j) => (w === 'plus' ? i + j : i * j)))))],
])

// ---------- 26.10 ----------

const rolls = (n: number, k: number): number[][] => (k === 0 ? [[]] : rolls(n, k - 1).flatMap((x) => upTo(n).map((y) => [...x, y])))
/** The two numbers with a sum and a product, whole or not. */
const pair = (s: number, p: number): [number, number] => { const g = Math.sqrt(s * s - 4 * p); return [(s + g) / 2, (s - g) / 2] }
const secondSet = by([
  [/^Two numbers add up to (\d+), and multiplied they make (\d+)\. What (is the square of the gap|do their squares)/, (s, p, w) => { const [x, y] = pair(Number(s), Number(p)); return measured(w.startsWith('is') ? (x - y) ** 2 : x * x + y * y) }],
  rule(/^The squares of two numbers are (\d+) apart, and the numbers add up to (\d+)/, (g, s) => only((d) => Math.abs(((s + d) / 2) ** 2 - ((s - d) / 2) ** 2) === g)),
  rule(/take the square of (\d+) away from the square of (\d+)\?/, (a, b) => whole(b * b - a * a)),
  rule(/^Three boxes .+ weigh (\d+), (\d+) and (\d+) pounds/, (a, b, c) => { const x = upTo(200).filter((k) => a - k + (c - k) === b); if (x.length !== 1) throw new Error('no'); return whole(x[0] + (a - x[0]) + (c - x[0])) }),
  rule(/^A bag has (\d+) red marbles and (\d+) blue ones/, (a, b) => { const all = picks(upTo(a + b), 2); return frac(all.filter(([x, y]) => (x <= a) === (y <= a)).length, all.length) }),
  rule(/^Two number cubes .+ add up to at least (\d+),/, (k) => frac(rolls(6, 2).filter(([a, b]) => a + b >= k).length, 36)),
  rule(/^Two number cubes .+ exactly (\d+) apart,/, (k) => frac(rolls(6, 2).filter(([a, b]) => a - b === k || b - a === k).length, 36)),
  rule(/^Two number cubes .+ bigger number, or both, is (\d+),/, (k) => frac(rolls(6, 2).filter((x) => x.includes(k) && x.every((y) => y <= k)).length, 36)),
  rule(/^Two number cubes .+ product is a multiple of (\d+),/, (k) => frac(rolls(6, 2).filter(([a, b]) => (a * b) % k === 0).length, 36)),
  [/^A machine .+ gives back (their product less their sum|their product plus the first one|twice the first, less the second, plus 3)\. Give it (\d+) and (\d+), .+ the result and (\d+)/, (w, a, b, c) => { const f = (x: number, y: number) => (w.includes('less their') ? x * y - (x + y) : w.includes('plus the') ? x * y + x : x + x - y + 3); return whole(f(f(Number(a), Number(b)), Number(c))) }],
  rule(/have a square that’s more than (\d+) and less than (\d+)\?/, (a, b) => whole(upTo(b).filter((x) => x * x > a && x * x < b).length)),
  rule(/^A theater has (\d+) seats .+ has (\d+) more .+ There are (\d+) rows/, (a, d, n) => whole(add(upTo(n, 1).map((i) => a + d * (i - 1))))),
  rule(/two different whole numbers from 1 to (\d+) without looking/, (n) => { const all = picks(upTo(n), 2); return frac(all.filter(([a, b]) => b - a === 1).length, all.length) }),
  rule(/^In a row of (\d+) seats,/, (n) => { const all = upTo(n).flatMap((a) => upTo(n).filter((b) => b !== a).map((b) => [a, b])); return frac(all.filter(([a, b]) => Math.abs(a - b) === 1).length, all.length) }),
  rule(/^A number and 1 divided by that number add up to (\d+)\./, (k) => { const [x, y] = pair(k, 1); return measured(x * x + y * y) }),
  rule(/^A number is (\d+) more than 1 divided by that number\./, (k) => { const x = (k + Math.sqrt(k * k + 4)) / 2; return measured(x * x + 1 / (x * x)) }),
  rule(/^A rectangle is made from (\d+) feet of rope/, (L) => measured(Math.max(...upTo(L).map((w) => w * (L / 2 - w))))),
  rule(/built against a long wall.+ There are (\d+) feet of fence/, (L) => measured(Math.max(...upTo(L).map((w) => w * (L - 2 * w))))),
  rule(/splits it in two\. There are (\d+) feet of fence/, (L) => measured(Math.max(...upTo(L).map((w) => (w * (L - 3 * w)) / 2)))),
  [/^Add 1\/\((\d+)[·×](\d+)\), 1\/\(\d+[·×]\d+\) and so on, up to 1\/\((\d+)[·×](\d+)\)/, (a, _b, n) => { let t = frac(0, 1); for (const k of upTo(Number(n), Number(a))) t = frac(t.p * BigInt(k * (k + 1)) + t.q, t.q * BigInt(k * (k + 1))); return t }],
  [/cut into (\d+) × \d+ × \d+ small cubes\. How many of them have paint on (none|exactly one side|exactly two sides)/, (N, w) => { const n = Number(N), k = w === 'none' ? 0 : w === 'exactly one side' ? 1 : 2, on = (x: number) => (x === 1 ? 1 : 0) + (x === n ? 1 : 0); let t = 0; for (const x of upTo(n)) for (const y of upTo(n)) for (const z of upTo(n)) if (on(x) + on(y) + on(z) === k) t++; return whole(t) }],
  rule(/^Two whole numbers above zero have a sum and a product\. Those two results add up to (\d+)/, (t) => { const s = new Set(upTo(t).flatMap((x) => upTo(t).filter((y) => x + y + x * y === t).map((y) => x + y))); if (s.size !== 1) throw new Error(`${s.size} sums`); return whole([...s][0]) }),
  rule(/^A list of numbers starts with (\d+) and (\d+)\. .+ What is number (\d+) on/, (a, b, n) => { let [x, y] = [a, b]; for (let i = 1; i < n; i++) [x, y] = [y, y - x]; return whole(x) }),
  [/^Whole numbers from 1 to (\d+) are written down\. How many are (neither|a square)/, (n, w) => { const hit = new Set([...upTo(80).map((x) => x * x), ...upTo(20).map((x) => x * x * x)].filter((x) => x <= Number(n))); return whole(upTo(Number(n)).filter((x) => hit.has(x) === (w !== 'neither')).length) }],
  rule(/puts (\d+) grains? of rice .+ first (\d+) squares/, (a, n) => { let t = 0, x = a; for (let i = 0; i < n; i++) { t += x; x += x } return whole(t) }),
  rule(/^In a board game you roll (\w+) fair dice, each numbered 1 to (\d+), .+ highest one shows/, (k, n) => once(`d${k},${n}`, () => { const all = rolls(n, k); return frac(add(all.map((x) => Math.max(...x))), all.length) })),
  rule(/^In a board game you roll (\w+) fair dice, each numbered 1 to (\d+), .+ lowest one shows/, (k, n) => once(`l${k},${n}`, () => { const all = rolls(n, k); return frac(add(all.map((x) => Math.min(...x))), all.length) })),
  rule(/^The average of (\w+) scores is (\d+), and no score is over (\d+)/, (n, a, top) => { let left = n * a; for (let i = 1; i < n; i++) left -= top; return whole(left) }),
  [/^In how many ways can (\d+) identical stickers be shared among (\w+) children, if (some may get none|everyone gets)/, (n, k, w) => { const go = (left: number, c: number): number => (c === 1 ? (left >= (w.startsWith('some') ? 0 : 1) ? 1 : 0) : add(upTo(left, w.startsWith('some') ? 0 : 1).map((x) => go(left - x, c - 1)))); return whole(go(Number(n), num(k))) }],
  // Counted on a fine grid of midpoints, where the slanted line cuts exactly half of the squares it crosses.
  rule(/anywhere from 0 to (\d+), fractions and all\. .+ less than (\d+),/, (a, b) => { const g = 4, n = a * g, t = b * g; let twice = 0; for (const x of upTo(n)) for (const y of upTo(n)) twice += x + y <= t ? 2 : x + y - 1 === t ? 1 : 0; return frac(twice, 2 * n * n) }),
  rule(/^The equation x² − (\d+)x \+ (\d+) = 0 has two solutions\. Add (\d+) to each/, (b, c, k) => { const [x, y] = pair(b, c); return measured((x + k) * (y + k)) }),
  rule(/areas of (\d+), (\d+) and (\d+) square inches\. What is the volume/, (p, q, r) => { for (const x of divides(p)) { const y = p / x, z = q / y; if (Number.isInteger(z) && x * z === r) return whole(x * y * z) } throw new Error('no box') }),
  rule(/^All the whole numbers from 1 to (\d+) are multiplied together\. How many times can the result be divided by (\d+)/, (n, p) => { let x = upTo(n).reduce((a, b) => a * BigInt(b), 1n), k = 0; while (x % BigInt(p) === 0n) { x /= BigInt(p); k++ } return whole(k) }),
  [/at blocks (.+?)\. They meet/, (s) => { const xs = s.match(/\d+/g)!.map(Number); return whole(Math.min(...upTo(60, 0).map((m) => add(xs.map((x) => Math.abs(x - m)))))) }],
  rule(/^The fraction \(?n \+ (\d+)\)?\/\(?n − (\d+)\)? comes out/, (a, b) => whole(upTo(400, b + 1).filter((n) => (n + a) % (n - b) === 0).length)),
  rule(/(?:from the numbers 1 to|^Lights numbered 1 to) (\d+)[, ]/, (n) => once(`s${n}`, () => { let t = 0; for (let m = 0; m < 2 ** n; m++) for (let i = 0; i < n; i++) if ((m >> i) & 1) t += i + 1; return whole(t) })),
  rule(/^A total of (\d+) is split into (\w+) whole numbers/, (s, k) => { const go = (left: number, c: number, from: number): number => (c === 1 ? left * left : Math.min(...upTo(Math.floor(left / c), from).map((x) => x * x + go(left - x, c - 1, x)))); return whole(go(s, k, 0)) }),
  rule(/^Cards numbered 1 to (\d+) are shuffled/, (n) => { const all = once(`o${n}`, () => { const ps = perms(upTo(n)); return frac(ps.filter((p) => p.indexOf(1) < p.indexOf(2) && p.indexOf(2) < p.indexOf(3)).length, ps.length) }); return all }),
  rule(/^In a game, (\d+) people each write .+ exactly (\w+) of them/, (n, k) => once(`m${n}`, () => { const ps = perms(upTo(n)); return frac(ps.filter((p) => p.filter((x, i) => x === i + 1).length === k).length, ps.length) })),
])

export const CHECK_CONTEST: Readonly<Record<string, Checker>> = { 'ma.s26.07': shapes, 'ma.s26.09': firstSet, 'ma.s26.10': secondSet }
