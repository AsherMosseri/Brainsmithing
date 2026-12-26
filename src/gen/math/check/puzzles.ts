// The contest skills with numbers of their own (26.01 to 26.06, and 26.08),
// worked out again from the words by trying everything: every start, every
// code, every sorting into knights and knaves. Test code only.

import { frac, tidy, whole, type Checker, type Truth } from './read.ts'
import { every, lines, pickOne } from './words.ts'

const upTo = (n: number, from = 1): number[] => Array.from({ length: Math.max(0, n - from + 1) }, (_, i) => from + i)
const SAID = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const num = (s: string): number => (SAID.includes(s.toLowerCase()) ? SAID.indexOf(s.toLowerCase()) : Number(s.replace(/,/g, '')))
/** Every number in the words, in figures or spelled out. */
const ints = (s: string): number[] => (s.match(/\d+(?:,\d{3})*/g) ?? []).map(num)
/** The one start, of all the ones tried, that ends where it should. */
function only(ends: (x: number) => boolean, most = 3000, from = 0): Truth {
  const hits = upTo(most, from).filter(ends)
  if (hits.length !== 1) throw new Error(`${hits.length} starts fit: ${hits.slice(0, 5).join(', ')}`)
  return whole(hits[0])
}
const cases = (s: string, rules: readonly [RegExp, (...m: string[]) => Truth][]): Truth => {
  for (const [re, f] of rules) { const m = re.exec(s); if (m) return f(...m.slice(1)) }
  throw new Error(`can't read "${s}"`)
}
/** Every list of k things out of n, in order, with repeats. */
const lists = (n: number, k: number): number[][] => (k === 0 ? [[]] : lists(n, k - 1).flatMap((x) => upTo(n).map((y) => [...x, y])))
/** Every group of k out of the numbers from 1 to n. */
const groups = (n: number, k: number, from = 1): number[][] => (k === 0 ? [[]] : upTo(n, from).flatMap((x) => groups(n, k - 1, x + 1).map((g) => [x, ...g])))

// ---------- 26.01 ----------

const STEP: Readonly<Record<string, (x: number, k: number) => number>> = { double: (x) => x + x, triple: (x) => x + x + x, halve: (x) => x / 2, 'multiply by': (x, k) => x * k, 'divide by': (x, k) => x / k, add: (x, k) => x + k, 'take away': (x, k) => x - k }
const PART: Readonly<Record<string, number>> = { half: 2, 'a third': 3, 'a quarter': 4, 'a fifth': 5 }
const back: Checker = (prompt) => {
  const s = tidy(prompt)
  return cases(s, [
    [/^Think of a number\. (.+), then (.+), and then (.+)\. You end up with (\d+)\./, (a, b, c, y) => only((x) => { let z = x; for (const t of [a, b, c]) { const m = /^(double|triple|halve|multiply by|divide by|add|take away) (it|\d+)$/i.exec(t)!; z = STEP[m[1].toLowerCase()](z, Number(m[2])) } return z === Number(y) })],
    [/^Some people are on a bus\. At the first stop (\d+) get off, and at the next (\d+) get on\. Now there are (\d+)\./, (a, b, c) => only((x) => x - Number(a) + Number(b) === Number(c))],
    [/^Half of the books on a cart go back on the shelves\. Then (\d+) more go back, and (\d+) are left\./, (a, c) => only((x) => x / 2 - Number(a) === Number(c))],
    [/^From a roll of stamps, (\d+) are used\. Then half of the rest are used, and (\d+) are left\./, (a, c) => only((x) => (x - Number(a)) / 2 === Number(c))],
    [/^A third of the runners .+ with (\d+) volunteers .+ That makes (\d+) people/, (a, c) => only((x) => x / 3 + Number(a) === Number(c))],
    [/^A \w+ (?:crosses|visits|stops at) (\w+) \w+\. .+ half of the \w+ (?:they have|it has), and 1 more\. After the last one, (no|\d+) /, (k, e) => only((x) => { let z = x; for (let i = 0; i < num(k); i++) z = z / 2 - 1; return z === (e === 'no' ? 0 : Number(e)) })],
    [/^(?!Given: ).*?(half|a third|a quarter|a fifth) .+?(half|a third|a quarter|a fifth) .+?(\d+)/, (a, b, c) => only((x) => { const rest = x - x / PART[a]; return Math.abs(rest - rest / PART[b] - Number(c)) < 1e-9 }, 2000, 1)],
    [/^(\w+) gives (\w+) as many \w+ as \2 has, and then \2 gives \1 as many as \1 has now\.( Then \1 does it once more\.)? They end with (\d+) and (\d+), in that order\. How many did \1 have at first\?$/, (_a, _b, more, e, f) => {
      const all = Number(e) + Number(f)
      return only((x) => { let a = x, b = all - x; if (a < b || b < 1) return false; [a, b] = [a - b, 2 * b]; if (b < a) return false; [a, b] = [2 * a, b - a]; if (more) { if (a < b) return false; [a, b] = [a - b, 2 * b] } return a === Number(e) && b === Number(f) }, all)
    }],
    [/(\d+) (?:stones|coins|matches).* from 1 to (\d+)\. Whoever takes the last one wins\./, (n, k) => {
      const lost = [true]
      for (const i of upTo(Number(n))) lost.push(!upTo(Number(k)).some((t) => t <= i && lost[i - t]))
      return only((t) => t > 0 && t <= Number(k) && lost[Number(n) - t], Number(k))
    }],
  ])
}

// ---------- 26.02 ----------

/** Sticks round shapes in a row, neighbors sharing one, counted as they're laid. */
const laid = (sides: number, n: number): number => { let t = 0; for (const i of upTo(n)) t += i === 1 ? sides : sides - 1; return t }
/** Pairs of grid lines, across and down, that a rule accepts. */
const boxes = (w: number, h: number, ok: (dx: number, dy: number) => boolean): number => { let t = 0; for (const [a, b] of groups(w + 1, 2)) for (const [c, d] of groups(h + 1, 2)) if (ok(b - a, d - c)) t++; return t }
const patterns: Checker = (prompt) => cases(tidy(prompt), [
  [/^(Squares|Triangles|Hexagons) are made from sticks.+ How many sticks do (\d+) /, (w, n) => whole(laid({ Squares: 4, Triangles: 3, Hexagons: 6 }[w]!, Number(n)))],
  [/^Square tables .+ How many people do (\d+) tables/, (n) => whole(upTo(Number(n)).reduce((t, i) => t + 2 + (i === 1 ? 1 : 0) + (i === Number(n) ? 1 : 0), 0))],
  [/^A fence starts with 1 post, .+ another post and 3 rails\. .+ do (\d+) sections/, (n) => whole(1 + upTo(Number(n)).map(() => 1 + 3).reduce((a, b) => a + b, 0))],
  [/^Cubes are glued in a row.+ do (\d+) cubes/, (n) => whole(6 * Number(n) - 2 * (Number(n) - 1))],
  [/ in this order: ([a-z, ]+)\. .+ How many of the first (\d+) are (\w+)\?$/, (p, n, w) => { const ps = p.split(', '); return whole(upTo(Number(n)).filter((i) => ps[(i - 1) % ps.length] === w).length) }],
  [/^Cans are stacked .+ stack (\d+) rows/, (n) => whole(upTo(Number(n)).reduce((a, b) => a + b, 0))],
  [/^A straight line is drawn from every corner .+ shape with (\d+) corners/, (n) => { const k = Number(n); return whole(groups(k, 2).filter(([a, b]) => b - a !== 1 && b - a !== k - 1).length) }],
  [/plays every other player twice.+ with (\d+) players/, (n) => whole(upTo(Number(n)).flatMap((a) => upTo(Number(n)).filter((b) => b !== a)).length)],
  [/^Square floor designs .+ The first design is 3 tiles by 3.+ in design (\d+)\?$/, (n) => { const side = 3 + Number(n) - 1; return whole(upTo(side).flatMap((x) => upTo(side).filter((y) => x > 1 && y > 1 && x < side && y < side)).length) }],
  [/plenty of (\d+)-cent and (\d+)-cent coins\..+ exactly (\d+) cents/, (a, b, t) => ways(a, b, t)],
  [/packs of (\d+) and packs of (\d+)\..+ exactly (\d+) tickets/, (a, b, t) => ways(a, b, t)],
  [/^A wall is (\d+) feet long.+ panels (\d+) feet and (\d+) feet wide/, (t, a, b) => ways(a, b, t)],
  [/^Whole numbers are written in rows of (\d+), starting with 1\. (Row 1|Every row).+ which column is (\d+) in\?$/, (k, how, n) => {
    const w = Number(k); let x = 1, dx = 1
    for (let i = 1; i < Number(n); i++) { if (how === 'Every row') x = x === w ? 1 : x + 1; else if (x + dx < 1 || x + dx > w) dx = -dx; else x += dx }
    return whole(x)
  }],
  [/^A square grid is (\d+) small squares/, (n) => whole(boxes(Number(n), Number(n), (a, b) => a === b))],
  [/^A line is marked with (\d+) points/, (n) => whole(groups(Number(n), 2).length)],
  [/^A grid is 2 small squares tall and (\d+) long/, (n) => whole(boxes(Number(n), 2, () => true))],
])
const ways = (a: string, b: string, t: string): Truth => whole(upTo(Number(t), 0).flatMap((x) => upTo(Number(t), 0).filter((y) => y <= Number(t) / Number(b) && x * Number(a) + y * Number(b) === Number(t))).length)

// ---------- 26.03 ----------

const COUNTED = new Map<string, number>()
/** Counts lists or groups by going through them, once for each question. */
const tally = (key: string, all: () => number[][], ok: (x: number[]) => boolean): Truth => { const had = COUNTED.get(key) ?? all().filter(ok).length; COUNTED.set(key, had); return whole(had) }
const orderings = (n: number): number[][] => (n === 0 ? [[]] : orderings(n - 1).flatMap((x) => upTo(n, 1).map((i) => [...x.slice(0, i - 1), n, ...x.slice(i - 1)])))
const walks = (a: number, b: number, x: number, y: number): number => { const at = upTo(a, 0).map(() => upTo(b, 0).map(() => 0)); for (const i of upTo(a, 0)) for (const j of upTo(b, 0)) at[i][j] = i === x && j === y ? 0 : i + j === 0 ? 1 : (at[i - 1]?.[j] ?? 0) + (at[i][j - 1] ?? 0); return at[a][b] }
const unwanted: Checker = (prompt) => cases(tidy(prompt), [
  [/^A code is (\w+) letters from A to Z.+ at least one ([A-Z]) in/, (k, c) => { const ls = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']; if (k !== 'two') throw new Error('two only'); return whole(ls.flatMap((a) => ls.map((b) => a + b)).filter((x) => x.includes(c)).length) }],
  [/^A code is (\w+) digits from (\d) to (\d+), and they can repeat\. .+ at least one (\d) in/, (k, a, b, d) => tally(`c${k}${a}${b}`, () => lists(Number(b) - Number(a) + 1, num(k)), (x) => x.includes(Number(d) - Number(a) + 1))],
  [/^A coin is flipped (\d+) times/, (k) => tally(`h${k}`, () => lists(2, Number(k)), (x) => x.includes(1))],
  [/^A number cube is rolled (\d+) times.+ at least one 6\?/, (k) => tally(`6${k}`, () => lists(6, Number(k)), (x) => x.includes(6))],
  [/^A test has (\d+) true-or-false/, (k) => tally(`h${k}`, () => lists(2, Number(k)), (x) => x.includes(1))],
  [/^A number cube is rolled (\d+) times.+ at least one even/, (k) => tally(`e${k}`, () => lists(6, Number(k)), (x) => x.some((y) => y % 2 === 0))],
  [/^A [a-z ]+ of (\d+)(?: pieces of fruit)? is chosen from (\d+) .+ and (\d+) .+ at least one of the/, (k, a, b) => tally(`g${k},${a},${b}`, () => groups(Number(a) + Number(b), Number(k)), (x) => x.some((y) => y <= Number(a)))],
  [/^A list is (\w+) (?:digits|letters|rolls).+ more than once\?$/, (k) => { const s = tidy(prompt), n = s.includes('number cube') ? 6 : s.includes('A to E') ? 5 : (([a, b]) => b - a + 1)(ints(s)); return tally(`t${k}${n}`, () => lists(n, num(k)), (x) => new Set(x).size < x.length) }],
  [/(?:row of|line of|has) (\d+) (?:different|friends|cousins)/, (n) => tally(`o${n}`, () => orderings(Number(n)), (x) => Math.abs(x.indexOf(1) - x.indexOf(2)) > 1)],
  [/^A walk goes (\d+) blocks east and (\d+) blocks north.+ corner (\d+) east and (\d+) north/, (...m) => { const [a, b, x, y] = m.map(Number); return whole(walks(a, b, x, y)) }],
])

// ---------- 26.04 ----------

/** What the letters can stand for, trying every digit for every letter. */
function cracks(eq: string, given: Readonly<Record<string, number>>): Record<string, number>[] {
  const ls = [...new Set(eq.match(/[A-Z]/g))], out: Record<string, number>[] = []
  const go = (i: number, at: Record<string, number>, used: Set<number>): void => {
    if (i === ls.length) {
      if (/(^|[^\d])0\d/.test(eq.replace(/[A-Z]/g, (c) => String(at[c]))) || /(^| )0( |$)/.test(eq.replace(/[A-Z]/g, (c) => String(at[c])))) return
      const [l, r] = eq.replace(/[A-Z]/g, (c) => String(at[c])).split(' = '), v = (t: string) => { const w = t.split(' '); let x = Number(w[0]); for (let j = 1; j < w.length; j += 2) { const y = Number(w[j + 1]); x = w[j] === '+' ? x + y : w[j] === '−' || w[j] === '-' ? x - y : w[j] === '×' ? x * y : x / y } return x }
      if (v(l) === v(r)) out.push({ ...at })
      return
    }
    for (const d of upTo(9, 0)) if (!used.has(d) && (given[ls[i]] ?? d) === d) go(i + 1, { ...at, [ls[i]]: d }, new Set([...used, d]))
  }
  go(0, {}, new Set())
  return out
}
const CRACKED = new Map<string, Record<string, number>[]>()
const digits: Checker = (prompt) => {
  const s = tidy(prompt), two = upTo(99, 10), sum = (n: number) => [...String(n)].reduce((a, b) => a + Number(b), 0), turn = (n: number) => Number([...String(n)].reverse().join(''))
  return cases(s, [
    [/^The digits of a two-digit number add up to (\d+)\. .+ that’s (\d+) bigger/, (t, d) => { const x = two.filter((n) => sum(n) === Number(t) && turn(n) - n === Number(d)); if (x.length !== 1) throw new Error('not one'); return whole(x[0]) }],
    [/^The number (\w+) is a multiple of (\d+), where N/, (n, k) => only((d) => Number(n.replace('N', String(d))) % Number(k) === 0, 9)],
    [/^How many two-digit numbers are exactly (\d+) times/, (k) => whole(two.filter((n) => n === Number(k) * sum(n)).length)],
    [/^How many two-digit numbers have digits that differ by (\d+)\?/, (k) => whole(two.filter((n) => [n % 10 + Number(k), n % 10 - Number(k)].includes((n - (n % 10)) / 10)).length)],
    [/^How many two-digit numbers have digits that add up to (\d+)\?/, (k) => whole(two.filter((n) => sum(n) === Number(k)).length)],
    [/^In (.+ = \S+), each letter.+ starts with 0\.(?: The letter ([A-Z]) is (\d)\.)? What number is ([A-Z]+)\?$/, (eq, l, d, ask) => {
      const key = `${eq}${l ?? ''}${d ?? ''}`, had = CRACKED.get(key) ?? cracks(eq, l ? { [l]: Number(d) } : {})
      CRACKED.set(key, had)
      const x = new Set(had.map((at) => Number([...ask].map((c) => at[c]).join(''))))
      if (x.size !== 1) throw new Error(`${x.size} answers to ${eq}`)
      return whole([...x][0])
    }],
    [/from 1 to (\d+), one digit at a time\. .+ paint an? (\d)\?/, (n, d) => whole(upTo(Number(n)).join('').split(d).length - 1)],
    [/numbered from 1 to (\d+)\. How many times is the digit (\d) printed\?/, (n, d) => whole(upTo(Number(n)).join('').split(d).length - 1)],
  ])
}

// ---------- 26.05 ----------

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const step = (from: string, k: number, dir: 1 | -1): string => { let i = DAYS.indexOf(from); if (i < 0) throw new Error(from); for (let j = 0; j < k; j++) i = (i + dir + 7) % 7; return DAYS[i] }
const clocks: Checker = (prompt, _pic, choices) => {
  const s = tidy(prompt)
  return cases(s, [
    [/says (\d+) o’clock\. What hour did it say (\d+) hours ago/, (h, k) => { let x = Number(h); for (let i = 0; i < Number(k); i++) x = x === 1 ? 12 : x - 1; return whole(x) }],
    [/says (\d+) o’clock\. What hour does it say (\d+) hours from now/, (h, k) => { let x = Number(h); for (let i = 0; i < Number(k); i++) x = x === 12 ? 1 : x + 1; return whole(x) }],
    [/^Today is (\w+)\. What day was it (\d+) days ago/, (d, k) => pickOne(choices, (c) => c === step(d, Number(k), -1))],
    [/^Today is (\w+)\. What day will it be (\d+) days from now/, (d, k) => pickOne(choices, (c) => c === step(d, Number(k), 1))],
    [/^The (\d+)\w\w of a month is a (\w+)\. What date is the (second|third|fourth) (\w+) of that month/, (a, on, n, d) => {
      const all = upTo(28).filter((x) => (x >= Number(a) ? step(on, x - Number(a), 1) : step(on, Number(a) - x, -1)) === d)
      return whole(all[{ second: 1, third: 2, fourth: 3 }[n]!])
    }],
    // Half a degree is 1 here, so that everything is whole.
    [/clock show (\d+):(\d\d),/, (h, mm) => { const hour = ((Number(h) * 60 + Number(mm)) % 720), min = Number(mm) * 12, gap = (hour - min + 720) % 720; return frac(Math.min(gap, 720 - gap), 2) }],
    [/^(?:One|A bus) .*?every (\d+) .+ every (\d+) |takes (\d+) minutes for a lap, and another takes (\d+)/, (a, b, c, d) => { const [p, q] = [Number(a ?? c), Number(b ?? d)]; let x = p, y = q; while (x !== y) { if (x < y) x += p; else y += q } return whole(x) }],
    [/^A clock (gains|loses) (\d+) minutes every hour\. .+ shows (\d+):(\d\d)\. How many hours/, (w, k, h, mm) => only((x) => x * (60 + (w === 'gains' ? 1 : -1) * Number(k)) === Number(h) * 60 + Number(mm), 12)],
    [/birthday is on a (\w+)\. From now to that birthday (\w+) years on, (no February 29 comes|February 29 comes (?:once|(\w+) times))\. What day/, (d, y, l, k) => pickOne(choices, (c) => c === step(d, 365 * num(y) + (l.startsWith('no') ? 0 : l.endsWith('once') ? 1 : num(k)), 1))],
    // The hands cross zero, or half a turn, as the minutes go by.
    [/hands of a clock (lie exactly on top|point exactly opposite).+? (\d+) hours/, (w, t) => { const goal = w.startsWith('point') ? 360 : 0; let n = 0, was = (0 - goal) / 720; for (let i = 1; i <= Number(t) * 60; i++) { const now = (11 * i - goal) / 720; if (Math.floor(now) > Math.floor(was)) n++; was = now } return whole(n) }],
  ])
}

// ---------- 26.06 ----------

const big = (s: string): bigint => { const m = /^(\d+)\^\(?(\d+)\)?$/.exec(s.trim()); if (!m) throw new Error(`no power in ${s}`); return BigInt(m[1]) ** BigInt(m[2]) }
const small = (x: bigint): Truth => whole(Number(x))
const ends: Checker = (prompt) => {
  const s = tidy(prompt)
  return cases(s, [
    [/last digit of (\d+) × (\d+) \+ (\d+)\?/, (a, b, c) => small((BigInt(a) * BigInt(b) + BigInt(c)) % 10n)],
    [/last digit of (\d+) × (\d+) × (\d+)\?/, (a, b, c) => small((BigInt(a) * BigInt(b) * BigInt(c)) % 10n)],
    [/last digit of `?(\d+\^\(?\d+\)?)`?\?/, (a) => small(big(a) % 10n)],
    [/last digit of `?(\d+\^\(?\d+\)?) ([+·×]) (\d+\^\(?\d+\)?)`?\?/, (a, o, b) => small((o === '+' ? big(a) + big(b) : big(a) * big(b)) % 10n)],
    [/remainder when `?(\d+\^\(?\d+\)?)`? is divided by (\d+)\?/, (a, n) => small(big(a) % BigInt(n))],
    [/(?:from 1 to (\d+) together|^The number (\d+)! is)/, (a, b) => whole(/0*$/.exec(String(upTo(Number(a ?? b)).reduce((x, y) => x * BigInt(y), 1n)))![0].length)],
    [/^Dividing a number by (\d+) leaves (\d+), and dividing it by (\d+) leaves (\d+)/, (...m) => first(m)],
    [/packed (\d+) to a tray with (\d+) left over, or (\d+) to a tray with (\d+) left over/, (...m) => first(m)],
    [/rows of (\d+) leave (\d+) without a row\. In rows of (\d+) they leave (\d+)/, (...m) => first(m)],
  ])
}
const first = (m: readonly string[]): Truth => { const [p, a, q, b] = m.map(Number); for (const n of upTo(5000)) if (n % p === a && n % q === b) return whole(n); throw new Error('none') }

// ---------- 26.08 ----------

/** What an islander says, for one way of sorting everyone. `me` is who's speaking, from 0. */
function holds(said: string, k: readonly boolean[], me: number): boolean {
  const t = said.replace(/[“”]/g, '').trim(), kind = (w: string) => w.includes('knight'), up = k.filter(Boolean).length, other = k.length === 2 ? k[1 - me] : undefined
  const hit = (re: RegExp) => re.exec(t)
  let m
  if ((m = hit(/^We’re both (knights|knaves)\.$/))) return k.every((x) => x === kind(m![1]))
  if ((m = hit(/^At least one of us is a (knight|knave)\.$/))) return k.some((x) => x === kind(m![1]))
  if (t === 'We’re different kinds.') return up === 1
  if (t === 'We’re the same kind.') return up !== 1
  if ((m = hit(/^The other one is a (knight|knave)\.$/))) return other === kind(m[1])
  if ((m = hit(/^Exactly one of us is a knight\.$/))) return up === 1
  if ((m = hit(/^Exactly (\w+) of us are knights\.$/))) return up === num(m[1])
  if ((m = hit(/^Number (\d) is a (knight|knave)\.$/))) return k[Number(m[1]) - 1] === kind(m[2])
  if ((m = hit(/^Numbers (\d) and (\d) are the same kind\.$/))) return k[Number(m[1]) - 1] === k[Number(m[2]) - 1]
  if ((m = hit(/^At least one of numbers (\d) and (\d) is a (knight|knave)\.$/))) return [m[1], m[2]].some((i) => k[Number(i) - 1] === kind(m![3]))
  if ((m = hit(/^Number (\d) and I are (the same|different) kinds?\.$/))) return (k[Number(m[1]) - 1] === k[me]) === (m[2] === 'the same')
  if ((m = hit(/^If number (\d) is a knight, so (?:am I|is number (\d))\.$/))) return k[Number(m[1]) - 1] ? k[m[2] ? Number(m[2]) - 1 : me] : true
  if ((m = hit(/^There are more (knights|knaves) than/))) return m[1] === 'knights' ? up > k.length - up : up < k.length - up
  throw new Error(`can't read “${t}”`)
}
const sorted = (says: readonly (string | null)[]): boolean[][] => upTo(2 ** says.length - 1, 0).map((i) => says.map((_, j) => ((i >> j) & 1) === 1)).filter((k) => says.every((x, me) => x === null || holds(x, k, me) === k[me]))
const islanders: Checker = (prompt, _pic, choices) => {
  const s = tidy(prompt), two = /The first says: “(.+?)” The second says(?: nothing|: “(.+?)”)/.exec(s)
  const ok = sorted(two ? [two[1], two[2] ?? null] : lines(s))
  if (ok.length !== 1) throw new Error(`${ok.length} ways to sort them: ${s}`)
  if (!two) return every(ok[0].flatMap((x, i) => (x ? [i + 1] : [])))
  const [a, b] = ok[0]
  return pickOne(choices, (c) => c === (a && b ? 'Both are knights' : a ? 'Only the first is a knight' : b ? 'Only the second is a knight' : 'Both are knaves'))
}

export const CHECK_PUZZLES: Readonly<Record<string, Checker>> = { 'ma.s26.01': back, 'ma.s26.02': patterns, 'ma.s26.03': unwanted, 'ma.s26.04': digits, 'ma.s26.05': clocks, 'ma.s26.06': ends, 'ma.s26.08': islanders }
