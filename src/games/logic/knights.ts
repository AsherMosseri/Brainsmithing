// Knights and knaves: everyone on the island is a knight, who only tells the
// truth, or a knave, who only lies. Each says one thing. The solver reasons as
// a person would: read one statement and see what it settles, or suppose
// someone is one kind and follow the statements until two of them clash. The
// supposing is the puzzle's own method, not a guess: it ends in a reason.

import type { Rng } from '../../engine/rng.ts'
import type { Grade } from './grid.ts'

/** What someone says; numbers are people by their place in the list. */
export type Claim =
  | { say: 'is'; who: number; knight: boolean }
  | { say: 'same'; a: number; b: number; same: boolean }
  | { say: 'both'; a: number; b: number; knight: boolean }
  | { say: 'some'; a: number; b: number }
  | { say: 'count'; k: number }

export interface KnightsPuzzle {
  kind: 'knights'
  n: number
  grade: Grade
  names: string[]
  claims: Claim[]
  /** Whether each is a knight. */
  solution: boolean[]
}

export const NAMES = ['Ada', 'Bo', 'Cleo', 'Dev', 'Esme', 'Finn', 'Gus', 'Hana', 'Ivo', 'June', 'Kit', 'Lena']

/** Whether a claim is true when these people are knights. */
export function isTrue(c: Claim, kn: readonly boolean[]): boolean {
  switch (c.say) {
    case 'is': return kn[c.who] === c.knight
    case 'same': return (kn[c.a] === kn[c.b]) === c.same
    case 'both': return kn[c.a] === c.knight && kn[c.b] === c.knight
    case 'some': return !kn[c.a] || !kn[c.b]
    case 'count': return kn.filter(Boolean).length === c.k
  }
}

const KIND = (k: boolean) => (k ? 'a knight' : 'a knave')
const KINDS = (k: boolean) => (k ? 'knights' : 'knaves')

/** The claim in words, as its speaker would say it. */
export function sayClaim(c: Claim, me: number, names: readonly string[]): string {
  const pair = (a: number, b: number) => (a === me ? `${names[b]} and I` : b === me ? `${names[a]} and I` : `${names[a]} and ${names[b]}`)
  switch (c.say) {
    case 'is': return `${names[c.who]} is ${KIND(c.knight)}.`
    case 'same': return `${pair(c.a, c.b)} are ${c.same ? 'the same kind' : 'different kinds'}.`
    case 'both': return `${pair(c.a, c.b)} are both ${KINDS(c.knight)}.`
    case 'some': { const [x, y] = c.a === me ? [c.b, me] : [c.a, c.b]; return `At least one of ${names[x]} and ${y === me ? 'me' : names[y]} is a knave.` }
    case 'count': return c.k === 0 ? 'There are no knights here.' : `Exactly ${c.k} of us ${c.k === 1 ? 'is a knight' : 'are knights'}.`
  }
}

/** Every way that fits all the statements: a knight's is true, a knave's is false. */
export function waysToFit(claims: readonly Claim[]): boolean[][] {
  const n = claims.length, out: boolean[][] = []
  for (let bits = 0; bits < 1 << n; bits++) {
    const kn = Array.from({ length: n }, (_, i) => ((bits >> i) & 1) === 1)
    if (claims.every((c, i) => isTrue(c, kn) === kn[i])) out.push(kn)
  }
  return out
}

export type Known = (boolean | null)[]

/** What one statement settles beside what's known: people who come out the same in every case left; or 'clash' when no case is left. */
export function fromOne(claims: readonly Claim[], i: number, known: Known): [number, boolean][] | 'clash' {
  const n = claims.length, ways: boolean[][] = []
  for (let bits = 0; bits < 1 << n; bits++) {
    const kn = Array.from({ length: n }, (_, k) => ((bits >> k) & 1) === 1)
    if (kn.every((x, k) => known[k] === null || known[k] === x) && isTrue(claims[i], kn) === kn[i]) ways.push(kn)
  }
  if (!ways.length) return 'clash'
  return known.flatMap((k, j): [number, boolean][] => (k === null && ways.every((w) => w[j] === ways[0][j]) ? [[j, ways[0][j]]] : []))
}

export interface KnightStep { grade: Grade; who: number; knight: boolean; why: string[] }

/** One statement read while supposing: what it settled, or a clash, and what its speaker was taken to be by then. */
interface Link { by: number; speaker: boolean | null; got: [number, boolean][] | 'clash' }

/** Reads statements in this order, once each, from what's known; null when none clashes. */
function read(claims: readonly Claim[], start: Known, order: Iterable<number>): Link[] | null {
  const known = [...start], links: Link[] = []
  for (const by of order) {
    const got = fromOne(claims, by, known), speaker = known[by]
    if (got !== 'clash' && !got.length) continue
    links.push({ by, speaker, got })
    if (got === 'clash') return links
    for (const [j, k] of got) known[j] = k
  }
  return null
}

/** Follows the statements until one clashes, or nothing more comes of them; then drops the ones the clash didn't need. */
function follow(claims: readonly Claim[], start: Known): Link[] | null {
  const again = claims.flatMap(() => claims.map((_, i) => i))
  let links = read(claims, start, again)
  for (let k = (links?.length ?? 0) - 2; links && k >= 0; k--) {
    if (k >= links.length - 1) continue
    links = read(claims, start, links.filter((_, j) => j !== k).map((l) => l.by)) ?? links
  }
  return links
}

const spoken = (c: Claim, i: number, names: readonly string[]) => `“${sayClaim(c, i, names)}”`

/** Why one statement settles someone, beside what's known. */
function whyOne(claims: readonly Claim[], names: readonly string[], known: Known, i: number, who: number, knight: boolean): string[] {
  const says = `${names[i]} says ${spoken(claims[i], i, names)}`, k = known[i]
  if (k !== null) return [`${names[i]} is ${KIND(k)}, so this is ${k ? 'true' : 'a lie'}: ${spoken(claims[i], i, names)}`, `That makes ${names[who]} ${KIND(knight)}.`]
  // Everything it's about is known, so it's plainly true or plainly not.
  const both = [true, false].map((x) => { const t = known.map((y, j) => (j === i ? x : y ?? true)), f = known.map((y, j) => (j === i ? x : y ?? false)); return [isTrue(claims[i], t), isTrue(claims[i], f)] }).flat()
  if (who === i && both.every((x) => x === both[0])) return [says, `That’s ${both[0] ? 'true' : 'not true'}, so ${names[i]} is ${KIND(knight)}.`]
  return [`${says} Try it as the truth, from a knight, and as a lie, from a knave.`, `Either way that can work, ${names[who]} is ${KIND(knight)}.`]
}

/** The plainest thing that can be worked out next. */
export function nextPerson(p: Pick<KnightsPuzzle, 'claims' | 'names'>, known: Known, upTo: Grade = 3): KnightStep | null {
  const { claims, names } = p
  for (let i = 0; i < claims.length; i++) {
    const got = fromOne(claims, i, known)
    if (got === 'clash' || !got.length) continue
    const [who, knight] = got[0]
    return { grade: 1, who, knight, why: whyOne(claims, names, known, i, who, knight) }
  }
  if (upTo < 2) return null
  // Suppose someone is one kind; the shortest way to a clash shows they're the other.
  let best: { who: number; knight: boolean; links: Link[] } | null = null
  for (let who = 0; who < claims.length; who++) {
    if (known[who] !== null) continue
    for (const guess of [true, false]) {
      const links = follow(claims, known.map((k, j) => (j === who ? guess : k)))
      if (links && (!best || links.length < best.links.length)) best = { who, knight: !guess, links }
    }
  }
  if (!best) return null
  const grade: Grade = best.links.length <= 2 ? 2 : 3
  if (grade > upTo) return null
  const { who, knight, links } = best
  return {
    grade, who, knight,
    why: [
      `Suppose ${names[who]} were ${KIND(!knight)}.`,
      ...links.map((l) => (l.got === 'clash' ? (l.speaker === null ? `But then what ${names[l.by]} says works neither as the truth nor as a lie.` : `But then ${names[l.by]} would be ${KIND(l.speaker)} telling ${l.speaker ? 'a lie' : 'the truth'}.`)
        : `Then what ${names[l.by]} says makes ${l.got.map(([j, k]) => `${names[j]} ${KIND(k)}`).join(' and ')}.`)),
      `So ${names[who]} is ${KIND(knight)}.`,
    ],
  }
}

export function solveKnights(p: Pick<KnightsPuzzle, 'claims' | 'names'>, upTo: Grade = 3, start?: Known): { known: boolean[]; grade: Grade } | null {
  const known: Known = start ? [...start] : p.claims.map(() => null)
  let grade: Grade = 1
  while (known.includes(null)) {
    const s = nextPerson(p, known, upTo)
    if (!s) return null
    if (s.grade > grade) grade = s.grade
    known[s.who] = s.knight
  }
  return { known: known as boolean[], grade }
}

function claimBy(me: number, n: number, r: Rng): Claim {
  const others = r.shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => i !== me)), [a, b] = others
  const pair: [number, number] = b === undefined || r.bool(0.4) ? [me, a] : [a, b]
  switch (r.int(0, n > 2 ? 9 : 6)) {
    case 0: case 1: return { say: 'is', who: a, knight: r.bool(0.4) }
    case 2: case 3: return { say: 'same', a: pair[0], b: pair[1], same: r.bool() }
    case 4: case 5: return { say: 'both', a: pair[0], b: pair[1], knight: r.bool(0.4) }
    case 6: return { say: 'some', a: pair[0], b: pair[1] }
    case 7: return { say: 'count', k: r.int(1, n - 1) }
    default: return { say: 'is', who: a, knight: r.bool(0.4) }
  }
}

/** One try: random statements, kept when exactly one way fits them all and it can be worked out at this grade. */
export function* tryKnights(n: number, grade: Grade, r: Rng): Generator<void, KnightsPuzzle | null> {
  const claims = Array.from({ length: n }, (_, i) => claimBy(i, n, r))
  // Two people saying the same words is dull, and a count twice is a giveaway.
  if (new Set(claims.map((c) => JSON.stringify(c))).size < n || claims.filter((c) => c.say === 'count').length > 1) return null
  const ways = waysToFit(claims)
  if (ways.length !== 1) return null
  // All one kind reads like a trick question.
  if (n > 2 && ways[0].every((k) => k === ways[0][0])) return null
  yield
  const names = r.shuffle(NAMES).slice(0, n).sort()
  const p: KnightsPuzzle = { kind: 'knights', n, grade, names, claims, solution: ways[0] }
  const got = solveKnights(p, grade)
  return got && got.grade === grade ? p : null
}
