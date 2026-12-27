// Making a logic grid: a true answer first, then clues that are true of it
// until only that answer fits, then every clue that isn't needed taken out.
// It's kept when the solver that reasons can finish it, at just this grade.

import type { Rng } from '../../../engine/rng.ts'
import type { Grade } from '../grid.ts'
import { allWorlds, boardOf, isTrue, listsIn, peopleIn, type Clue, type GridPuzzle, type List, type Ref, type World } from './clue.ts'
import { solveGrid } from './reason.ts'
import { sayClue } from './say.ts'
import { NAMES, SETTINGS } from './settings.ts'

type Kind = Clue['k']
/** How often each kind of clue is tried, by grade. A kind harder than the grade is never tried. */
const MIX: Record<Grade, readonly (readonly [Kind, number])[]> = {
  1: [['is', 1], ['not', 3], ['neither', 3], ['apart', 2]],
  2: [['or', 5], ['one', 3], ['not', 2], ['neither', 2], ['apart', 1]],
  3: [['more', 6], ['or', 2], ['one', 1], ['not', 2], ['neither', 1], ['apart', 1]],
  4: [['pair', 5], ['more', 4], ['or', 1], ['one', 1], ['not', 1], ['neither', 1], ['apart', 1]],
}
/** The most clues on a board: more than this is a lot to read on a phone. */
const MOST: Record<number, number> = { 33: 6, 43: 8, 44: 10 }
/** The most of one kind: the ones that say a lot at once are stiff to read, and what's said outright leaves less to work out. */
const most = (k: Kind, size: number) => (k === 'pair' || k === 'apart' ? 2 : k === 'is' ? (size === 44 ? 4 : 1) : 99)
/** On the largest board, at least this many clues say who has something, or put two in order. One that's nearly all noes is a slog. */
const SOLID = 3
const isSolid = (c: Clue) => c.k !== 'not' && c.k !== 'neither' && c.k !== 'apart'

/** One clue of this kind that's true of the answer, or null when these picks don't give one. */
function draw(k: Kind, w: World, ordered: boolean, r: Rng): Clue | null {
  const n = w[0].length, last = w.length - 1, turn = r.int(0, 3), ALL = w[0]
  const ref = (list: number): Ref => [list, r.int(0, n - 1)], on = r.shuffle(w.map((_, l) => l)), of = (x: Ref) => w[x[0]][x[1]]
  const two = r.shuffle(ALL)
  const c = ((): Clue | null => {
    switch (k) {
      case 'is': case 'not': return { k, a: ref(on[0]), b: ref(on[1]), turn }
      case 'neither': case 'or': return { k, a: ref(on[0]), b: [on[1], Math.min(two[0], two[1])], c: [on[1], Math.max(two[0], two[1])], turn }
      // These have a person by name in them, or they'd be long.
      case 'apart': { const [a, b] = on.filter((l) => l > 0); return { k, a: ref(0), b: ref(Math.min(a, b)), c: ref(Math.max(a, b)), turn } }
      case 'one': { const [b, x] = on.filter((l) => l > 0); return { k, a: ref(0), b: ref(b), c: ref(x), turn } }
      case 'more': { const from = on.filter((l) => l !== last), l = r.pick(from), m = r.pick(from); return ordered ? { k, a: ref(l), b: ref(m), next: r.bool(0.4), turn } : null }
      case 'pair': {
        const l = r.int(1, last), [x, y]: [Ref, Ref] = [[l, Math.min(two[0], two[1])], [l, Math.max(two[0], two[1])]], from = on.filter((o) => o !== l), find = (p: number, list: number): Ref => [list, w[list].indexOf(p)]
        const [p, q] = r.shuffle([of(x), of(y)])
        return { k, a: find(p, 0), b: find(q, r.pick(from)), x, y, turn }
      }
    }
  })()
  return c && isTrue(c, w) ? c : null
}

/** Two plain noes about one thing, of one list, are said together: "Malia didn't go second or third." */
function joined(clues: readonly Clue[]): Clue[] {
  const out: Clue[] = []
  for (const c of clues) {
    const with1 = c.k === 'not' ? out.findIndex((x) => x.k === 'not' && shared(x, c)) : -1
    if (with1 === -1) { out.push(c); continue }
    const x = out[with1] as Clue & { k: 'not' }, [a, b, d] = shared(x, c as typeof x)!
    out[with1] = { k: 'neither', a, b: b[1] < d[1] ? b : d, c: b[1] < d[1] ? d : b, turn: x.turn }
  }
  return out
}
/** The thing two noes are both about, and what each says it isn't. */
function shared(x: { a: Ref; b: Ref }, y: { a: Ref; b: Ref }): [Ref, Ref, Ref] | null {
  for (const [a, b] of [[x.a, x.b], [x.b, x.a]]) for (const [c, d] of [[y.a, y.b], [y.b, y.a]]) if (a[0] === c[0] && a[1] === c[1] && b[0] === d[0]) return [a, b, d]
  return null
}

/** Whether one clue settles another outright: "the broom or the rake", and then "not the rake". That's one plain clue said in two. */
const flat = (clues: readonly Clue[]) => clues.some((c) => (c.k === 'or' || c.k === 'one') && clues.some((d) => (d.k === 'is' || d.k === 'not' || d.k === 'neither')
  && [d.b, ...(d.k === 'neither' ? [d.c] : [])].some((b) => [c.b, c.c].some((x) => (same(c.a, d.a) && same(x, b)) || (same(c.a, b) && same(x, d.a))))))
const same = (a: Ref, b: Ref) => a[0] === b[0] && a[1] === b[1]

/** Whether two either/or clues only say one thing between them: "the stove or the map" and "the rope or the stove" is the stove. */
function asOne(n: number, c: Clue, d: Clue): boolean {
  if (c.k === 'one' && d.k === 'one') return same(c.a, d.a) && [[c.b, c.c], [c.c, c.b]].some(([x, y]) => [[d.b, d.c], [d.c, d.b]].some(([z, w]) => same(x, z) && y[0] === w[0]))
  if (c.k !== 'or' || d.k !== 'or') return false
  // The noes each stands for. All but one of a row, or of a column, leave that one.
  const [p, q] = [c, d].map((x) => Array.from({ length: n }, (_, i): Ref => [x.b[0], i]).filter((y) => !same(y, x.b) && !same(y, x.c)).map((y) => [x.a, y].map(String).sort()))
  const all = new Set([...p, ...q].map(String))
  return all.size === n - 1 && [...p[0]].some((side) => [...p, ...q].every((x) => x.includes(side)))
}
/** Whether two sentences are the same but for one word. */
export function nearly(a: string, b: string): boolean {
  const [x, y] = [a, b].map((s) => s.toLowerCase().replace(/the person who/g, 'whoever').split(' ')), [long, short] = x.length < y.length ? [y, x] : [x, y]
  if (long.length - short.length > 1) return false
  const at = long.findIndex((w, i) => w !== short[i])
  return at === -1 || long.slice(at + 1).join(' ') === short.slice(long.length === short.length ? at + 1 : at).join(' ')
}
const pairs = <T>(xs: readonly T[]) => xs.flatMap((x, i) => xs.slice(i + 1).map((y) => [x, y] as const))

/** One try. */
export function* tryGrid(size: number, grade: Grade, r: Rng): Generator<void, GridPuzzle | null> {
  const n = peopleIn(size), count = listsIn(size) - 1, setting = r.pick(SETTINGS)
  // An order clue needs the list that goes in order; the others are welcome to it.
  const ordered = count === 3 || grade === 3 || r.bool(0.6)
  const which = count === 3 ? [...r.shuffle([0, 1]), 2] : ordered ? [r.int(0, 1), 2] : r.shuffle([0, 1])
  const lists = which.map((of): List => {
    const things = of < 2 ? setting.things[of] : setting.order, items = things.items.map((_, i) => i).filter((i) => !things.old?.includes(i))
    if (of < 2) return { of, items: r.shuffle(items).slice(0, n) }
    const from = setting.order.first ? 0 : r.int(items[0], items.length + items[0] - n)
    return { of, items: Array.from({ length: n }, (_, i) => from + i) }
  })
  // No two names start alike, so a glance is enough to tell them apart.
  const people: string[] = []
  for (const x of r.shuffle(NAMES)) if (people.length < n && !people.some((y) => y[0] === x[0])) people.push(x)
  people.sort()

  const worlds = allWorlds(size), w = r.pick(worlds)
  const bag = MIX[grade].flatMap(([k, times]) => Array<Kind>(times).fill(k))
  let left: readonly World[] = worlds, clues: Clue[] = []
  for (let k = 0; left.length > 1; k++) {
    if (k > 200) return null
    // Two from the grade's own kinds, before any others, or as many as the largest board has to have.
    const own = size === 44 && grade === 1 ? SOLID : 2
    const c = draw(k < 40 && clues.length < own ? r.pick(bag.slice(0, MIX[grade][0][1])) : r.pick(bag), w, ordered, r)
    if (!c || clues.filter((x) => x.k === c.k).length >= most(c.k, size) || clues.some((x) => asOne(n, x, c))) continue
    const next = left.filter((x) => isTrue(c, x))
    if (next.length < left.length) { left = next; clues.push(c) }
    if (k % 5 === 4) yield
  }
  const enough = (these: readonly Clue[]) => { let fits = 0; for (const x of worlds) if (these.every((y) => isTrue(y, x)) && ++fits > 1) return false; return true }
  // On the largest board, a no goes before a clue that says more.
  for (const c of size === 44 ? [...clues].sort((a, b) => Number(isSolid(a)) - Number(isSolid(b))) : [...clues]) {
    const rest = clues.filter((x) => x !== c)
    if (enough(rest)) clues = rest
    // Of two noes in one clue, both have to be needed.
    else if (c.k === 'neither') { const half = [c.b, c.c].map((b): Clue => ({ k: 'not', a: c.a, b, turn: c.turn })).find((x) => enough([...rest, x])); if (half) clues = [...rest, half] }
    yield
  }
  clues = joined(clues)
  if (clues.length > MOST[size] || flat(clues) || (size === 44 && clues.filter(isSolid).length < SOLID)) return null
  const p: GridPuzzle = { kind: 'grids', n: size, grade, setting: setting.id, people, lists, ordered, clues: r.shuffle(clues), solution: boardOf(size, w) }
  const said = clues.map((c) => sayClue(p, c))
  if (pairs(said).some(([a, b]) => nearly(a, b))) return null
  const got = solveGrid(p, grade)
  return got && got.grade === grade ? p : null
}

/** A grid of this size and grade, in slices: as many tries as it takes, which is seldom more than two. */
export function* makingGrid(size: number, grade: Grade, r: Rng): Generator<void, GridPuzzle> {
  for (;;) {
    const p = yield* tryGrid(size, grade, r)
    if (p) return p
    yield
  }
}
