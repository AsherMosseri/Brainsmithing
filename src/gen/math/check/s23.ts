// Strand 23, worked out again from the printed words by listing: every pick of
// the marbles, every roll, every code or line-up is gone through and counted,
// where the makers multiply. What's too many to list is counted a step at a
// time. The two story skills are in story.ts.

import { fadd, fmul, frac, fsub, type Frac } from '../../frac.ts'
import { calc, tidy, whole, type Checker } from './read.ts'
import { all, find, has } from './see.ts'
import { STORIES } from './story.ts'

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
/** "seven", "Seven" or "7"; "twice" is 2. */
const count = (s: string): number => { const w = s.toLowerCase(), k = w === 'once' ? 1 : w === 'twice' ? 2 : WORDS.indexOf(w.replace(/ times$/, '')); return k >= 0 ? k : Number(w) }
const N = WORDS.slice(1).join('|')
const upTo = (n: number, from = 1): number[] => Array.from({ length: n - from + 1 }, (_, i) => from + i)
const share = <T,>(xs: readonly T[], ok: (x: T) => boolean): Frac => frac(xs.filter(ok).length, xs.length)
/** The nearest whole number, halves up. */
const nearest = (f: Frac): Frac => { let k = 0n; while (2n * k * f.q + f.q <= 2n * f.p) k++; return frac(k) }
const percent = (f: Frac): Frac => nearest(fmul(f, frac(100)))
const no = (s: string): never => { throw new Error(`no chance question: ${s}`) }
/** Pascal's rule, a row at a time: how many ways to choose k of n. */
const ways = (n: number, k: number): number => { let row = [1]; for (let i = 0; i < n; i++) row = [1, ...row.slice(1).map((x, j) => x + row[j]), 1]; return row[k] ?? 0 }
/** Every list of k from these, each used once at most, one by one. */
function* lists<T>(xs: readonly T[], k: number): Generator<T[]> { if (!k) { yield []; return } for (let i = 0; i < xs.length; i++) for (const rest of lists([...xs.slice(0, i), ...xs.slice(i + 1)], k - 1)) yield [xs[i], ...rest] }
const tally = <T,>(xs: Iterable<T>, ok: (x: T) => boolean): [number, number] => { let a = 0, b = 0; for (const x of xs) { b++; if (ok(x)) a++ } return [a, b] }

/** The marbles in "A bag has 3 red, 4 blue and 5 green marbles", one by one. */
const marbles = (s: string): string[] => { const m = /A bag has (.+?) marbles\./.exec(s); return m ? all(m[1], /(\d+) (\w+)/).flatMap(([k, c]) => Array.from({ length: Number(k) }, () => c)) : no(s) }
/** Whether a number is what the words say. */
function fits(words: string): (x: number) => boolean {
  const over = /^(?:its number is )?more than (\d+)$/.exec(words), under = /^(?:its number is )?less than (\d+)$/.exec(words), of = /^a multiple of (\d+)$/.exec(words)
  if (over) return (x) => x > Number(over[1])
  if (under) return (x) => x < Number(under[1])
  if (of) return (x) => Array.from({ length: x }, (_, i) => (i + 1) * Number(of[1])).includes(x)
  if (/^an? \d+$/.test(words) || /^\d+$/.test(words)) return (x) => x === Number(words.replace(/\D/g, ''))
  const any = /^an? (\d+)(?:, (\d+))* or (?:an? )?(\d+)$/.exec(words)
  if (any) { const xs = words.match(/\d+/g)!.map(Number); return (x) => xs.includes(x) }
  switch (words) {
    case 'an even number': return (x) => /[02468]$/.test(String(x))
    case 'an odd number': return (x) => /[13579]$/.test(String(x))
    case 'a prime number': return (x) => upTo(x).filter((k) => x % k === 0).length === 2
    case 'a two-digit number': return (x) => String(x).length === 2
    case 'a square number': return (x) => upTo(x).some((k) => k * k === x)
  }
  const less = /^a number less than (\d+)$/.exec(words)
  return less ? (x) => x < Number(less[1]) : no(words)
}

// ---------- 23.01 ----------

const simple: Checker = (prompt, pic) => {
  const s = tidy(prompt)
  if (s.startsWith('The spinner is fair.')) return share(find(pic, /Clockwise from the top: (.+)\.$/)[0].split(', '), (x) => x === 'A')
  const cards = /[Cc]ards (?:are )?numbered 1 to (\d+)\. One is picked at random\. What is the probability that (?:it’s )?(.+?), as/.exec(s)
  if (cards) return share(upTo(Number(cards[1])), fits(cards[2]))
  const back = /^A bag has (\d+) marbles\. .+ the probability that it’s \w+ is (\d+)\/(\d+)\./.exec(s)
  if (back) { const [n, a, b] = back.slice(1).map(Number); for (let k = 0; k <= n; k++) if (k * b === a * n) return whole(n - k) }
  const add = /^A bag has (\d+) red and (\d+) blue marbles\. How many more red ones would make the probability of picking red (\d+)\/(\d+)\?$/.exec(s)
  if (add) { const [r, o, a, b] = add.slice(1).map(Number); for (let k = 0; k < 500; k++) if ((r + k) * b === a * (r + k + o)) return whole(k) }
  const bag = marbles(s), q = /probability that it’s (not )?(\w+)(?: or (\w+))?, as (a fraction|a percent)/.exec(s) ?? no(s), p = share(bag, (c) => (c === q[2] || c === q[3]) !== Boolean(q[1]))
  return q[4] === 'a percent' ? percent(p) : p
}

// ---------- 23.02 ----------

/** What a coin, die or spinner can show, and what's wanted of it. */
function device(s: string): string[] | number[] {
  if (/coin/.test(s)) return ['heads', 'tails']
  if (/\bdie\b/.test(s)) return upTo(6)
  return upTo(Number(/spinner with (\d+) equal parts/.exec(s)?.[1] ?? no(s)))
}
const chanceOf = (s: string, what: string): Frac => { const xs = device(s); return typeof xs[0] === 'string' ? share(xs as string[], (x) => x === what) : share(xs as number[], fits(what)) }
const tried: Checker = (prompt, _pic, choices) => {
  const s = tidy(prompt)
  if (s.startsWith('Random digits')) {
    const wet = (/^Random digits stand for days\. (.+?) mean rain/.exec(s) ?? no(s))[1].split(/, | and /).map(Number), sets = (/Each set is 3 days: ([\d, ]+)\./.exec(s) ?? no(s))[1].split(', '), least = count((/at least (\w+) rainy/.exec(s) ?? no(s))[1])
    return share(sets, (x) => [...x].filter((d) => wet.includes(Number(d))).length >= least)
  }
  if (s.includes('After how many')) return [...(choices ?? no(s))].sort((a, b) => Number(tidy(b)) - Number(tidy(a)))[0]
  const expect = /(\d+) times\. About how many of the \w+ would you expect to show (.+)\?$/.exec(s)
  if (expect) return fmul(chanceOf(s, expect[2]), frac(Number(expect[1])))
  const off = /(\d+) times, and (\d+) of the \w+ show (.+?)\. How many (more|fewer) is that than you’d expect\?$/.exec(s)
  if (off) { const d = fsub(frac(Number(off[2])), fmul(chanceOf(s, off[3]), frac(Number(off[1])))); return off[4] === 'more' ? d : fsub(frac(0), d) }
  const two = / (\d+) (?:times|free throws|bags), and (?:it|they) .+? (\d+) times\. Then came (\d+) more, and it happened (\d+) times\./.exec(s)
  if (two) { const [a, j, b, k] = two.slice(1).map(Number); return fmul(share([...upTo(a).map((x) => x <= j), ...upTo(b).map((x) => x <= k)], Boolean), frac(100)) }
  const one = / (\d+) (?:times|free throws|bags)\. (?:It|They) .+? (\d+) times\. (?:What is the experimental probability|At that rate, how many times would it happen in (\d+))/.exec(s) ?? no(s)
  const p = share(upTo(Number(one[1])), (x) => x <= Number(one[2]))
  return fmul(p, frac(Number(one[3] ?? 100)))
}

// ---------- 23.03 ----------

/** Every path of a tree in words, with its chance; a "?" is what's left of 1. */
function paths(pic: string): { path: string[]; p: Frac }[] {
  const s = tidy(pic).replace(/\.(?= |$)/g, ';'), branches = (list: string): [string, Frac | null][] => list.split(/, | and /).map((b) => { const m = /^(.+?)(?: ([\d./]+|marked \?))?$/.exec(b)!; return [m[1], m[2] && m[2] !== 'marked ?' ? calc(m[2]) : null] })
  const full = (xs: [string, Frac | null][]): [string, Frac][] => { const known = xs.reduce((t, [, p]) => (p ? fadd(t, p) : t), frac(0)), open = xs.filter(([, p]) => !p).length; return xs.map(([n, p]) => [n, p ?? (open === xs.length ? frac(1, xs.length) : fsub(frac(1), known))]) }
  const first = full(branches(find(s, /First: ([^;]+);/)[0]))
  return first.flatMap(([a, p]) => full(branches(find(s, new RegExp(`After ${a}: ([^;]+);`))[0])).map(([b, q]) => ({ path: [a, b], p: fmul(p, q) })))
}
const flips = (n: number): string[][] => Array.from({ length: 2 ** n }, (_, x) => Array.from({ length: n }, (__, i) => ((x >> i) & 1 ? 'heads' : 'tails')))
/** "at least two heads", "exactly one tail": whether a run of flips fits. */
const flipFits = (words: string) => { const m = new RegExp(`(at least|at most|exactly) (${N}) (head|tail)(s?)\\b`).exec(words) ?? no(words), k = count(m[2]); if ((k === 1) === (m[4] === 's')) no(words); return (run: readonly string[]) => { const n = run.filter((x) => x === `${m[3]}s`).length; return m[1] === 'exactly' ? n === k : m[1] === 'at least' ? n >= k : n <= k } }
const TWO_DICE = upTo(6).flatMap((a) => upTo(6).map((b): [number, number] => [a, b]))
const trees: Checker = (prompt, pic) => {
  const s = tidy(prompt), sum = (ok: (path: string[]) => boolean) => paths(pic).filter((x) => ok(x.path)).reduce((t, x) => fadd(t, x.p), frac(0))
  const dice = /^Two fair dice are rolled\. What is the probability that they add up to (\d+)( or more| or less)?, as/.exec(s)
  if (dice) { const t = Number(dice[1]); return share(TWO_DICE, ([a, b]) => (dice[2] === ' or more' ? a + b >= t : dice[2] === ' or less' ? a + b <= t : a + b === t)) }
  const coin = new RegExp(`^A fair coin is flipped (${N}) times\\.`).exec(s)
  if (coin) return share(flips(count(coin[1])), flipFits(s))
  if (/^How many different \w+ does the tree show\?$/.test(s)) return whole(paths(pic).length)
  const end = /^If each path is equally likely, what is the probability of (\w+), as/.exec(s)
  if (end) return sum((x) => x[1] === end[1])
  if (s.includes('the same color twice')) return sum(([a, b]) => a === b)
  if (s.includes('one of each color')) return sum(([a, b]) => a !== b)
  const then = /^What is the probability of (.+?) and then (.+?), as/.exec(s)
  if (then) return sum(([a, b]) => a.toLowerCase() === then[1] && b.toLowerCase() === then[2])
  const being = /^What is the probability of (being late|getting a seat|an outdoor pool being open), (?:whether or not it rains|whether or not there’s traffic|by train or by bus|windy or calm), as/.exec(s)
  if (being) return sum(([, b]) => b === { 'being late': 'Late', 'getting a seat': 'Seat', 'an outdoor pool being open': 'Open' }[being[1]])
  return no(s)
}

// ---------- 23.04 to 23.06, 23.15 ----------

/** How many codes there are, filling one place after another, by which characters are left. */
function codes(places: readonly (readonly string[])[], repeat: boolean): number {
  // Places fill in order, so what matters is which characters have gone: they're interchangeable apart from the places with a rule, which go first.
  const order = [...places].sort((a, b) => a.length - b.length)
  let total = 0
  const first = order[0], rest = order.slice(1)
  for (const c of first) { let n = 1; rest.forEach((p, i) => { n *= repeat ? p.length : p.filter((x) => x !== c).length - i }); total += n }
  return total
}
const DIGITS = [...'0123456789'], LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
const counting: Checker = (prompt) => {
  const s = tidy(prompt)
  const each = /There are (.+?) to choose from\. How many different/.exec(s)
  if (each) return whole(all(each[1], /(\d+) /).map(([k]) => Number(k)).reduce((n, k) => { let t = 0; for (let i = 0; i < k; i++) t += n; return t }, 1))
  const some = /^There are (\d+) different ([\w ]+)\. A [\w ]+ can (?:have|be set up with) any number of them, (but at least one|or none at all)\. Only which \2 are (?:on it|used) matters\./.exec(s)
  if (some) return whole(upTo(Number(some[1]), 0).slice(some[3].startsWith('but') ? 1 : 0).reduce((t, k) => t + ways(Number(some[1]), k), 0))
  const label = new RegExp(`^A label is (${N}) or (${N}) letters from A to ([A-Z]), and a letter can repeat\\.`).exec(s)
  if (label) { const abc = LETTERS.slice(0, LETTERS.indexOf(label[3]) + 1); return whole([label[1], label[2]].reduce((t, k) => t + codes(Array.from({ length: count(k) }, () => abc), true), 0)) }
  const pool = (kind: string, from: string, to: string): string[] => { const xs = kind.startsWith('letter') ? LETTERS : DIGITS; return xs.slice(xs.indexOf(from), xs.indexOf(to) + 1) }
  if (/ codes have at least one /.test(s)) no(s)
  const code = /^A code is (.+?)\. /.exec(s) ?? no(s), parts = all(code[1], new RegExp(`(${N}) (?:different )?(letters?|digits?) from (\\w) to (\\w)`)), places = parts.flatMap(([k, kind, a, b]) => Array.from({ length: count(k) }, () => pool(kind, a, b)))
  const rule = /The (first|last) digit (can’t be 0 or 1|can’t be 0|has to be even|has to be 0 or 5|has to be 7), and digits (can|can’t) repeat\.( The first digit can be 0\.)?/.exec(s)
  // What isn't ruled out is said: a code can start with 0 unless its first digit has the rule.
  if (rule && (rule[1] === 'last') !== Boolean(rule[4])) no(s)
  if (rule) { const at = rule[1] === 'first' ? 0 : places.length - 1; places[at] = places[at].filter((d) => ({ 'can’t be 0': d !== '0', 'can’t be 0 or 1': d > '1', 'has to be even': '02468'.includes(d), 'has to be 0 or 5': '05'.includes(d), 'has to be 7': d === '7' })[rule[2]]) }
  return whole(codes(places, rule ? rule[3] === 'can' : !s.includes('None can be used twice')))
}
/** Ways to fill k places in order from n, a place at a time, counted up by adding. */
const inOrder = (n: number, k: number): number => { let t = 1; for (let i = 0; i < k; i++) { let next = 0; for (let j = 0; j < n - i; j++) next += t; t = next } return t }
const PLACES: Record<string, number> = { 'first, second and third place': 3, 'first and second place': 2, 'president, vice president and treasurer': 3, 'captain and co-captain': 2, 'gold, silver and bronze': 3, 'the lead, the villain, the narrator and the clown': 4, 'speaker, timer, writer and reader': 4 }
const ordering: Checker = (prompt) => {
  const s = tidy(prompt), line = /^There are (\d+) different \w+\. In how many orders can all of them go/.exec(s)
  if (line) return whole(inOrder(Number(line[1]), Number(line[1])))
  const over = /^What is (\d+)! ÷ (\d+)!\?$/.exec(s)
  if (over) return frac(inOrder(Number(over[1]), Number(over[1])), inOrder(Number(over[2]), Number(over[2])))
  const p = /What is P\((\d+), (\d+)\)\?$/.exec(s)
  if (p) return whole(inOrder(Number(p[1]), Number(p[2])))
  const fill = /^There are (\d+) [\w ]+\. Nobody can take two places\. In how many ways can they fill (.+)\?$/.exec(s)
  if (fill) return whole(inOrder(Number(fill[1]), PLACES[fill[2]]))
  const word = /^The letters of ([A-Z]+) are put/.exec(s)
  // Choose which places each letter takes, one letter after another.
  if (word) { let left = word[1].length, t = 1; for (const c of new Set(word[1])) { const k = [...word[1]].filter((x) => x === c).length; t *= ways(left, k); left -= k } return whole(t) }
  const back = /can be filled in (\d+) ways\. Nobody can take both\./.exec(s)
  if (back) for (let n = 1; n < 100; n++) if (inOrder(n, 2) === Number(back[1])) return whole(n)
  return no(s)
}
const choosing: Checker = (prompt) => {
  const s = tidy(prompt), pairs = /^There are (\d+) \w+, and each one (?:plays|shakes|is)/.exec(s)
  if (pairs) { let t = 0; for (let a = 1; a <= Number(pairs[1]); a++) for (let b = a + 1; b <= Number(pairs[1]); b++) t++; return whole(t) }
  const c = /What is C\((\d+), (\d+)\)\?$/.exec(s)
  if (c) return whole(ways(Number(c[1]), Number(c[2])))
  const group = /^From (\d+) different \w+, a \w+ of (\d+) is chosen/.exec(s)
  if (group) return whole(ways(Number(group[1]), Number(group[2])))
  const chess = /^Of (\d+) students, (\d+) play chess\. A group of (\d+) is chosen at random/.exec(s)
  if (chess) { const [n, g, k] = chess.slice(1).map(Number); return frac(...tally(lists(upTo(n), k), (xs) => xs.every((x) => x <= g))) }
  const go = /^Of (\d+) \w+, (\d+) .+ How many different choices of \2 are possible\?$/.exec(s)
  if (go) return whole(ways(Number(go[1]), Number(go[2])))
  const mix = /takes (\d+) of (\d+) [\w ]+ and (\d+) of (\d+) [\w ]+\. Order doesn’t matter/.exec(s)
  if (mix) { const [j, a, k, b] = mix.slice(1).map(Number); return whole(ways(a, j) * ways(b, k)) }
  // The rest differ in whether another order is something new: in a row, one after another.
  const picks = new RegExp(`(?:From (\\d+) (?:singers|paintings), (${N}) are|gets (${N}) different toppings out of (\\d+)|visits (${N}) different stops out of (\\d+))`).exec(s) ?? no(s)
  const n = Number(picks[1] ?? picks[4] ?? picks[6]), k = count(picks[2] ?? picks[3] ?? picks[5])
  return whole(/one after another|in a row/.test(s) ? inOrder(n, k) : /form a group|all together|toppings/.test(s) ? ways(n, k) : no(s))
}
/** How often each size of thing comes, sharing n among the rest one at a time. */
const shares = (n: number, k: number, least: number): number => { if (k === 1) return n >= least ? 1 : 0; let t = 0; for (let x = least; x <= n; x++) t += shares(n - x, k - 1, least); return t }
const restricted: Checker = (prompt) => {
  const s = tidy(prompt)
  const share_ = new RegExp(`^(\\w+) identical \\w+ are shared among (${N}) (?:friends|different \\w+)(\\. Some may get none|, and each has to get at least one)\\.`).exec(s)
  if (share_) return whole(shares(count(share_[1]), count(share_[2]), share_[3].startsWith(',') ? 1 : 0))
  const team = /^A \w+ of (\d+) is chosen from (\d+) \w+\. One particular person (has to|can’t) be on it/.exec(s)
  // Those with the person are all of them less those without.
  if (team) { const [k, n] = [Number(team[1]), Number(team[2])], without = ways(n - 1, k); return whole(team[3] === 'has to' ? ways(n, k) - without : without) }
  const least = /^There are (\d+) (\w+) and (\d+) \w+\. A group of (\d+) is chosen, with at least one of the \2\./.exec(s)
  if (least) { const [a, b, k] = [Number(least[1]), Number(least[3]), Number(least[4])]; let t = 0; for (let x = 1; x <= Math.min(a, k); x++) t += ways(a, x) * ways(b, k - x); return whole(t) }
  const row = /^(\w+) \w+ (?:stand|go|park) (?:in|on) a \w+\. (.+?)\. How many orders are possible\?$/.exec(s) ?? no(s), n = count(row[1]), rest = (m: number) => inOrder(m, m)
  // Put the particular ones in every place they can go; the others fill the rest in any order.
  const spots = [...lists(upTo(n), /^Two/.test(row[2]) ? 2 : 1)], ok = /be first$/.test(row[2]) ? ([a]: number[]) => a === 1 : /be last$/.test(row[2]) ? ([a]: number[]) => a === n : /second place$/.test(row[2]) ? ([a]: number[]) => a === 2 : /one end or the other$/.test(row[2]) ? ([a]: number[]) => a === 1 || a === n
    : /have to be next to each other$/.test(row[2]) ? ([a, b]: number[]) => Math.abs(a - b) === 1 : /can’t be next to each other$/.test(row[2]) ? ([a, b]: number[]) => Math.abs(a - b) > 1 : no(s)
  return whole(spots.filter(ok).length * rest(n - spots[0].length))
}

// ---------- 23.07 to 23.10 ----------

const both: Checker = (prompt) => {
  const s = tidy(prompt)
  const apart = /^A fair (coin|die) .+ one of (\d+) cards numbered 1 to \2 is picked at random\. What is the probability of (heads|a 6) and (.+), as a fraction/.exec(s)
  if (apart) { const xs = (apart[1] === 'coin' ? ['heads', 'tails'] : ['1', '2', '3', '4', '5', 'a 6']).flatMap((a) => upTo(Number(apart[2])).map((b): [string, number] => [a, b])), f = fits(apart[4]); return share(xs, ([a, b]) => a === apart[3] && f(b)) }
  const are = /^The probability of A is ([\d.]+), of B is ([\d.]+), and of both A and B is ([\d.]+)\. Are A and B independent\?$/.exec(s)
  if (are) return Math.round(Number(are[1]) * Number(are[2]) * 10_000) === Math.round(Number(are[3]) * 10_000)
  const three = /^A bag has (\d+) marbles, and (\d+) of them are \w+\. Three are picked at random, without putting any back\./.exec(s)
  if (three) return frac(...tally(lists(upTo(Number(three[1])), 3), (xs) => xs.every((x) => x <= Number(three[2]))))
  const bag = marbles(s).map((c, i) => ({ c, i })), again = /is picked at random and put back, and then another\./.test(s), picks = bag.flatMap((a) => bag.filter((b) => again || a.i !== b.i).map((b) => [a.c, b.c]))
  if (!again && !/without putting the first back/.test(s)) return no(s)
  const same = /probability that both are (\w+),/.exec(s), then = /probability (?:that the first is (\w+) and the second is (\w+)|of (\w+) first and (\w+) second),/.exec(s)
  return same ? share(picks, ([a, b]) => a === same[1] && b === same[1]) : then ? share(picks, ([a, b]) => a === (then[1] ?? then[3]) && b === (then[2] ?? then[4])) : s.includes('one of each color, in either order') ? share(picks, ([a, b]) => a !== b) : no(s)
}
/** The people in a picture of two circles, one by one: whether each is in the first and in the second. */
function people(pic: string): { names: [string, string]; all: [boolean, boolean][] } {
  const [a, b] = find(pic, /in a box, (.+?) and (.+?)\. Only/), [one, two, three, four] = find(pic, /Only in .+?: (\d+)\. In both: (\d+)\. Only in .+?: (\d+)\. Outside both: (\d+)\./).map(Number), of = (n: number, x: [boolean, boolean]) => Array.from({ length: n }, () => x)
  return { names: [a, b], all: [...of(one, [true, false]), ...of(two, [true, true]), ...of(three, [false, true]), ...of(four, [false, false])] }
}
const given: Checker = (prompt, pic) => {
  const s = tidy(prompt)
  const known = /^(?:A fair die is rolled|One of (\d+) cards numbered 1 to \1 is picked at random), and it’s (.+?)\. What is the probability that it’s (.+?), as/.exec(s)
  if (known) return share(upTo(Number(known[1] ?? 6)).filter(fits(known[2])), fits(known[3]))
  const dice = /^Two fair dice are rolled, and they add up to (\d+)\. What is the probability that at least one of them is a (\d+), as/.exec(s)
  if (dice) return share(TWO_DICE.filter(([a, b]) => a + b === Number(dice[1])), (x) => x.includes(Number(dice[2])))
  const circles = /^One of the \w+ with an? (.+?) is picked at random\. What is the probability that they have an? (.+?) too, as/.exec(s)
  if (circles) { const { names, all: xs } = people(pic), k = names.findIndex((n) => n.toLowerCase() === circles[1]); if (names[1 - k].toLowerCase() !== circles[2]) no(s); return share(xs.filter((x) => x[k]), (x) => x[1 - k]) }
  const table = /^An order is picked at random, and it was (?:in|for) (?:the )?(\w+)\. What is the probability that it was (?:in|for) (?:the )?(\w+), as/.exec(s)
  if (table) {
    const rows = all(pic, /(Morning|Evening): (\d+), (\d+), \d+\./), orders = rows.flatMap(([r, t, c]) => [...Array.from({ length: Number(t) }, () => [r.toLowerCase(), 'tea']), ...Array.from({ length: Number(c) }, () => [r.toLowerCase(), 'coffee'])])
    return share(orders.filter((o) => o.includes(table[1])), (o) => o.includes(table[2]))
  }
  // Out of 10,000 cases: how many of B's are A's as well.
  const f = /^The probability of A is ([\d.]+), of B is ([\d.]+), and of both is ([\d.]+)\. What is the probability of A given B/.exec(s)
  if (f) return frac(Math.round(Number(f[3]) * 10_000), Math.round(Number(f[2]) * 10_000))
  const b = /^The probability of both A and B is ([\d.]+), and the probability of A given B is ([\d.]+)\. What is the probability of B/.exec(s)
  if (b) { for (let x = 1; x <= 100; x++) if (Math.round(x * Number(b[2]) * 100) === Math.round(Number(b[1]) * 10_000)) return frac(x, 100) }
  const on = /^The probability that .+? is ([\d.]+)\. If that happens, the probability that .+? is ([\d.]+)\. What is the probability of both/.exec(s) ?? no(s)
  return calc(`${on[1]} × ${on[2]}`)
}
const either: Checker = (prompt, pic) => {
  const s = tidy(prompt)
  if (s.startsWith('A bag has')) { const q = /probability that it’s (\w+) or (\w+), as/.exec(s) ?? no(s); return share(marbles(s), (c) => c === q[1] || c === q[2]) }
  const cards = /^One of (\d+) cards numbered 1 to \1 is picked at random\. What is the probability that it’s (.+?) or ((?:an?|more) .+?), as/.exec(s)
  if (cards) { const f = fits(cards[2]), g = fits(cards[3]); return share(upTo(Number(cards[1])), (x) => f(x) || g(x)) }
  if (/^One of the \w+ is picked at random\. .+ or both, as/.test(s)) return share(people(pic).all, (x) => x[0] || x[1])
  const crowd = /^Of (\d+) \w+, (\d+) have .+?, (\d+) have .+?, and (\d+) have both\. .+ they have neither, as/.exec(s)
  // Line them up: the first group from the left, the second starting so that the shared ones overlap.
  if (crowd) { const [n, a, b, x] = crowd.slice(1).map(Number); return share(upTo(n), (k) => !(k <= a) && !(k > a - x && k <= a - x + b)) }
  const h = (x: string) => Math.round(Number(x) * 100), one = /^The probability of A is ([\d.]+), of B is ([\d.]+), and of (both at once|A or B) is ([\d.]+)\. What is the probability of (A or B|both at once|exactly one of them), as a decimal\?$/.exec(s) ?? no(s)
  // The same with a hundred cases.
  const cases = (x: number) => upTo(100).map((k) => [k <= h(one[1]), k > h(one[1]) - x && k <= h(one[1]) - x + h(one[2])])
  if (one[5] === 'both at once') { for (let x = 0; x <= Math.min(h(one[1]), h(one[2])); x++) if (cases(x).filter(([a, b]) => a || b).length === h(one[4])) return frac(x, 100); return no(s) }
  return share(cases(h(one[4])), ([a, b]) => (one[5] === 'A or B' ? a || b : a !== b))
}
const opposite: Checker = (prompt) => {
  const s = tidy(prompt)
  const not = /^The probability that .+ is ([\d./]+)\. What is the probability that it (?:doesn’t|isn’t), as/.exec(s)
  if (not) return calc(`1 − ${not[1]}`)
  const coin = new RegExp(`^A fair coin is flipped (twice|(?:${N}) times)\\. What is the probability of (.+?), as`).exec(s)
  if (coin) { const xs = flips(count(coin[1])), all_ = /^not getting (?:two|all \w+) (heads|tails)$/.exec(coin[2]), one = /^at least one (head|tail)$/.exec(coin[2]); return all_ ? share(xs, (x) => !x.every((c) => c === all_[1])) : one ? share(xs, (x) => x.includes(`${one[1]}s`)) : no(s) }
  const die = new RegExp(`^A fair die is rolled (twice|(?:${N}) times)\\. What is the probability that at least one roll is (.+?), as`).exec(s)
  if (die) { const n = count(die[1]), f = fits(die[2]); let runs: number[][] = [[]]; for (let i = 0; i < n; i++) runs = runs.flatMap((r) => upTo(6).map((x) => [...r, x])); return share(runs, (r) => r.some(f)) }
  const each = /^Each .+? with probability ([\d.]+), independently of the others\. What is the probability that at least one out of two /.exec(s), two = /^Two .+? with probabilities ([\d.]+) and ([\d.]+), independently\. What is the probability that at least one /.exec(s)
  // Both, only the first, or only the second.
  if (each || two) { const [p, q] = each ? [each[1], each[1]] : [two![1], two![2]]; return calc(`${p} × ${q} + ${p} × (1 − ${q}) + (1 − ${p}) × ${q}`) }
  const tries = /^A fair (.+?) again and again\. .+ at least one (\d+|head) more than (\d+)%\?$/.exec(s)
  if (tries) { const miss = 1 - 1 / device(tries[1]).length; let none = 1, n = 0; while ((1 - none) * 100 <= Number(tries[3]) + 1e-9) { none *= miss; n++ } return whole(n) }
  const bag = marbles(s).map((c, i) => ({ c, i })), want = /probability that at least one is (\w+), as/.exec(s) ?? no(s)
  if (!s.includes('Two are picked at random, without putting the first back.')) return no(s)
  return share(bag.flatMap((a) => bag.filter((b) => b.i !== a.i).map((b) => [a.c, b.c])), (x) => x.includes(want[1]))
}

// ---------- 23.12 ----------

/** The size of a shape in words, over π for a circle. */
function areaOf(words: string): { flat?: number; round?: number } {
  const sq = /square with sides of (\d+) cm/.exec(words), re = /rectangle (\d+) cm wide and (\d+) cm tall/.exec(words), ci = /circle with a radius of (\d+) cm/.exec(words)
  return sq ? { flat: Number(sq[1]) ** 2 } : re ? { flat: Number(re[1]) * Number(re[2]) } : ci ? { round: Number(ci[1]) ** 2 } : no(words)
}
const measured: Checker = (prompt, pic) => {
  const s = tidy(prompt)
  const line = /^A point from 0 to (\d+) is picked at random/.exec(s)
  if (line) {
    // Cut the line at every space, and count the pieces that are shaded.
    const n = Number(line[1]), [from, to] = find(pic, /The line is shaded from a filled circle (.+?) to a filled circle (.+?)\./).map((w) => { const on = /^on (\d+)$/.exec(w), off = /^(\d+) spaces? to the right of (\d+)$/.exec(w); return on ? Number(on[1]) : off ? Number(off[1]) + Number(off[2]) : no(w) })
    return share(upTo(n), (k) => k > from && k <= to)
  }
  if (s.startsWith('The spinner')) { const xs = find(pic, /Clockwise from the top: (.+)\.$/)[0].split('; ').map((x) => ({ n: Number(/^(\d+)°/.exec(x)![1]), on: x.endsWith('shaded') })); if (xs.reduce((t, x) => t + x.n, 0) !== 360) no(s); return frac(xs.filter((x) => x.on).reduce((t, x) => t + x.n, 0), 360) }
  const wait = /every (\d+) minutes, and you .+ at a random time\. What is the probability that you wait (more|less) than (\d+) minutes/.exec(s)
  if (wait) return share(upTo(Number(wait[1])), (k) => (wait[2] === 'less' ? k <= Number(wait[3]) : k > Number(wait[3])))
  const back = /(?:radius of|sides of) (\d+) inches, .+ is (\d+)\/(\d+)\. (?:What is the center’s radius|How long is the small square’s side), in inches\?$/.exec(s)
  if (back) { const [big, a, b] = back.slice(1).map(Number); for (let x = 1; x < big; x++) if (x * x * b === big * big * a) return whole(x); return no(s) }
  const [outer, inner, part] = find(pic, /^A (.+?)\. Inside it is a (.+?)\. The part (.+?) is shaded\.$/), [o, i] = [outer, inner].map(areaOf), pi = s.startsWith('Use 3.14 for π.') ? frac(314, 100) : frac(1)
  // Without π in the question, it has to cancel.
  if (!s.startsWith('Use 3.14') && (o.round === undefined) !== (i.round === undefined)) return no(s)
  const size = (x: { flat?: number; round?: number }) => (x.round === undefined ? frac(x.flat!) : fmul(pi, frac(x.round))), [O, I] = [size(o), size(i)], on = part === 'between the two' ? fsub(O, I) : part.startsWith('inside the') ? I : no(part), p = frac(on.p * O.q, on.q * O.p)
  return /nearest whole percent/.test(s) ? percent(p) : p
}

// ---------- 23.13 ----------

/** The chance of each number of successes, after one try at a time. */
function runOf(p: Frac, n: number): Frac[] { const q = fsub(frac(1), p); let at = [frac(1)]; for (let i = 0; i < n; i++) at = Array.from({ length: at.length + 1 }, (_, k) => fadd(k < at.length ? fmul(at[k], q) : frac(0), k ? fmul(at[k - 1], p) : frac(0))); return at }
const repeated: Checker = (prompt) => {
  const s = tidy(prompt)
  const orders = new RegExp(`^A coin is flipped (${N}) times\\. In how many orders can it land with (exactly .+)\\?$`).exec(s)
  if (orders) return whole(flips(count(orders[1])).filter(flipFits(orders[2])).length)
  const coin = new RegExp(`^A fair coin is flipped (${N}) times\\. What is the probability of ((?:exactly|at least|at most) .+?), as`).exec(s)
  if (coin) return share(flips(count(coin[1])), flipFits(coin[2]))
  const order = /^(A fair .+? three times)\. What is the probability of (.+?) on the (.+?) (?:roll|spin)s? but not the (.+?), as/.exec(s)
  if (order) { const p = chanceOf(order[1], order[2]), on = order[3].split(' and '), off = order[4].split(' and '); if (on.length + off.length !== 3) no(s); return [...on.map(() => p), ...off.map(() => fsub(frac(1), p))].reduce(fmul) }
  const exact = new RegExp(`^(A fair .+?) (${N}) times\\. What is the probability that exactly (${N}) of the (${N}) (?:rolls|spins) (is|are) (.+?), as`).exec(s)
  if (exact) {
    // "5s or 6s" are each a 5 or a 6, and "numbers less than 4" each a number less than 4.
    const [, did, n, k, all_, verb, what] = exact, one = verb === 'is' ? what : what.replace(/(\d+)s/g, 'a $1').replace(/^numbers/, 'a number')
    return n === all_ && (verb === 'is') === (count(k) === 1) ? runOf(chanceOf(did, one), count(n))[count(k)] : no(s)
  }
  const p = frac(Number(/(\d+)%/.exec(s)?.[1] ?? no(s)), 100), some = /probability that exactly (\d+) of (\d+) /.exec(s), many = /Of (\d+) [\w ]+, how many should be expected to /.exec(s)
  if (some) return percent(runOf(p, Number(some[2]))[Number(some[1])])
  if (many) return fmul(p, frac(Number(many[1])))
  return no(s)
}

// ---------- 23.16 ----------

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']
const pascal: Checker = (prompt, pic) => {
  const s = tidy(prompt), rowIn = (t: string) => { const [n, xs] = find(t, /Row (\d+) of Pascal’s triangle is ([\d, ]+)\./), row = xs.split(', ').map(Number); if (row.length !== Number(n) + 1 || row.some((x, k) => x !== ways(Number(n), k))) no(t); return row }
  if (s === 'What number is missing from Pascal’s triangle?') {
    const rows = all(pic, /Row (\d+): ([\w?, ]+)\./), [n, xs] = rows.find(([, r]) => r.includes('?'))!, k = xs.split(', ').indexOf('marked ?')
    return whole(ways(Number(n), k))
  }
  if (/In the next row, what is the/.test(s)) { const row = rowIn(s), k = ORDINAL.indexOf(find(s, /what is the (\w+) number\?/)[0]); return whole((row[k - 1] ?? 0) + (row[k] ?? 0)) }
  if (/A fair coin is flipped/.test(s)) { const row = rowIn(s), [n, k] = find(s, new RegExp(`flipped (${N}) times\\. What is the probability of exactly (${N}) (?:heads|tails|head|tail)\\b`)).map(count); if (n + 1 !== row.length || k >= n) no(s); return share(flips(n), flipFits(s)) }
  const c = /Using Pascal’s triangle, what is C\((\d+), (\d+)\)\?$/.exec(s)
  if (c) { for (const [n, k, v] of all(s.replace(/Using.*$/, ''), /C\((\d+), (\d+)\) is (\d+)/)) if (ways(Number(n), Number(k)) !== Number(v)) no(s); return whole(ways(Number(c[1]), Number(c[2]))) }
  const row = /^The 1 at the top is row 0\. (?:What do all the numbers in row (\d+) of Pascal’s triangle add up to|Row (\d+) counts the ways to choose 0, 1, 2 and so on from \2 things\. How many ways is that in all)\?$/.exec(s)
  if (row) { const n = Number(row[1] ?? row[2]); return whole(upTo(n, 0).reduce((t, k) => t + ways(n, k), 0)) }
  const power = /^\(x \+ 1\)(?:\^(\d+)|([²³])) is multiplied out\. What number goes in front of x(?:\^(\d+)|([²³]))?\?$/.exec(s)
  if (power) { const n = Number(power[1] ?? (power[2] === '²' ? 2 : 3)), e = power[3] ? Number(power[3]) : power[4] ? (power[4] === '²' ? 2 : 3) : 1; let poly = [1]; for (let i = 0; i < n; i++) poly = Array.from({ length: poly.length + 1 }, (_, k) => (poly[k] ?? 0) + (poly[k - 1] ?? 0)); return whole(poly[e]) }
  if (s.startsWith('Going only right or up') && has(pic, /Point B/)) {
    const at = (n: string) => { const [w] = find(pic, new RegExp(`Point ${n} is ([^.]+)\\.`)); return [Number(/(\d+) squares? right/.exec(w)?.[1] ?? 0), Number(/(\d+) squares? up/.exec(w)?.[1] ?? 0)] }, [a, b] = [at('A'), at('B')]
    const walk = (x: number, y: number): number => (x === 0 || y === 0 ? 1 : walk(x - 1, y) + walk(x, y - 1))
    return whole(walk(b[0] - a[0], b[1] - a[1]))
  }
  return no(s)
}

export const CHECK_S23: Readonly<Record<string, Checker>> = {
  'ma.s23.11': STORIES['ma.s23.11'].check, 'ma.s23.14': STORIES['ma.s23.14'].check,
  'ma.s23.01': simple, 'ma.s23.02': tried, 'ma.s23.03': trees, 'ma.s23.04': counting, 'ma.s23.05': ordering, 'ma.s23.06': choosing, 'ma.s23.07': both, 'ma.s23.08': given, 'ma.s23.09': either, 'ma.s23.10': opposite,
  'ma.s23.12': measured, 'ma.s23.13': repeated, 'ma.s23.15': restricted, 'ma.s23.16': pascal,
}
