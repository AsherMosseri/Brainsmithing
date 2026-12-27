// A puzzle being played, apart from its screen: numbers and notes, undo, the
// gentle check, and hints that give the next step's reason. All plain data, so
// it's kept on the device after every move and carries on where it was.

import { GRADES, puzzleById, type PuzzleId } from '../catalog.ts'
import { bit, finished, list, nextStep, onlyNumber, onlyPlace, place, stateOf, take, topoOf, type State, type Step } from './grid.ts'
import type { AnyPuzzle, Puzzle } from './index.ts'
import { fromOne, isTrue, nextPerson, type Known } from './knights.ts'
import { BLANK, FULL, linesFor, linesOf, nextLine, OPEN, runsOf, type Mark } from './nonogram.ts'
import { cageHolds, cageLabel, looks, rulesOf, seen, type SquarePuzzle } from './squares.ts'

export interface Board { vals: number[]; notes: number[] }
export interface Play<P extends AnyPuzzle = Puzzle> extends Board {
  p: P
  /** Earlier boards, oldest first. */
  past: Board[]
  /** A line or a few under the heading, read out when it changes. */
  say: string[]
  /** Squares (or people) the message points at. */
  look: number[]
  /** A hint was used. */
  helped: boolean
  /** Time spent on it, in ms: long pauses count as a minute at most. */
  ms: number
  /** When the last move was made. */
  at: number
  /** What it was made from, for the log. */
  seed: number
}

/** How many moves Undo goes back. A grid takes a tap for a no and two for a yes: a 4 by 4 with its noes put in by hand is well over 60. */
const undoKept = (p: AnyPuzzle) => (p.kind === 'grids' || p.kind === 'sums' ? 200 : 60)
const IDLE_MS = 60_000

/**
 * What a square holds: a number, or for a nonogram a mark (1 filled, 2
 * empty), or for a person 1 for a knight and 2 for a knave. 0 is nothing yet.
 */
export function newPlay(p: Puzzle, now: number): Play
export function newPlay<P extends AnyPuzzle>(p: P, now: number): Play<P>
export function newPlay<P extends AnyPuzzle>(p: P, now: number): Play<P> {
  const size = placesIn(p)
  const vals = 'givens' in p ? [...p.givens] : Array<number>(size).fill(0)
  return { p, vals, notes: Array<number>(size).fill(0), past: [], say: [], look: [], helped: false, ms: 0, at: now, seed: 0 }
}

/** How many squares, people or letters there are to fill in. */
const placesIn = (p: AnyPuzzle) => (p.kind === 'knights' ? p.n : p.kind === 'grids' || p.kind === 'sums' ? p.solution.length : p.n ** 2)

export const isGiven = (p: AnyPuzzle, i: number) => 'givens' in p && p.givens[i] !== 0

/** What each square holds in the answer. */
export function answerOf(p: Puzzle): number[] {
  return p.kind === 'knights' ? p.solution.map((k) => (k ? 1 : 2)) : p.solution
}
/** Done when everything matches. A nonogram's empty squares don't have to be marked. */
export function isDone(g: Play): boolean {
  const want = answerOf(g.p)
  return g.p.kind === 'nonogram' ? g.vals.every((v, i) => (v === FULL) === (want[i] === FULL)) : g.vals.every((v, i) => v === want[i])
}
const isFull = (g: Play) => g.p.kind !== 'nonogram' && !g.vals.includes(0)

const spent = (g: Pick<Play, 'ms' | 'at'>, now: number) => ({ ms: g.ms + Math.min(IDLE_MS, Math.max(0, now - g.at)), at: now })
/** The board after a move, with the one before it kept for Undo. */
export const moved = <P extends AnyPuzzle>(g: Play<P>, next: Board, now: number): Play<P> => ({ ...g, ...next, past: [...g.past, { vals: g.vals, notes: g.notes }].slice(-undoKept(g.p)), ...said(g, now) })
/** Something to say of the board, and what it's about. */
export const said = (g: Pick<Play, 'ms' | 'at'>, now: number, say: string[] = [], look: number[] = []) => ({ say, look, ...spent(g, now) })
function move(g: Play, next: Board, now: number): Play {
  const to = moved(g, next, now)
  if (!isFull(to) || isDone(to)) return to
  // Everything's in, but it isn't right: say so now, or it looks as if nothing happened.
  const c = check(to, now)
  return { ...c, say: [`That’s every ${g.p.kind === 'knights' ? 'person' : 'square'}, but not quite there. ${c.say[0]}`] }
}

/** Puts a value in a square; the same one again takes it out. Notes of that number go from its row, column and box. */
export function put(g: Play, i: number, v: number, now: number): Play {
  if (isGiven(g.p, i)) return { ...g, say: ['That number came with the puzzle.'], look: [i] }
  if (g.vals[i] === v && v === 0 && !g.notes[i]) return g
  const vals = [...g.vals], notes = [...g.notes]
  vals[i] = g.vals[i] === v ? 0 : v
  notes[i] = 0
  if (vals[i] && 'givens' in g.p) for (const j of topoOf(g.p.n, g.p.box).peers[i]) notes[j] &= ~bit(v)
  return move(g, { vals, notes }, now)
}
/** Adds or takes away a small note. A square with a number in it takes none. */
export function note(g: Play, i: number, v: number, now: number): Play {
  if (g.vals[i]) return { ...g, say: ['There’s a number there already. Clear it to make notes.'], look: [i] }
  const notes = [...g.notes]
  notes[i] ^= bit(v)
  return move(g, { vals: g.vals, notes }, now)
}
export function undo<P extends AnyPuzzle>(g: Play<P>): Play<P> {
  const last = g.past.at(-1)
  if (last) return { ...g, ...last, past: g.past.slice(0, -1), say: [], look: [] }
  const bare = g.notes.every((x) => !x) && g.vals.every((v, i) => !v || isGiven(g.p, i))
  return { ...g, say: [bare ? 'Nothing to undo yet.' : 'That’s as far back as Undo goes.'], look: [] }
}

const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ---------- the gentle check ----------

/** Something on the board that anyone can see breaks a rule. */
function plainClash(p: SquarePuzzle, vals: readonly number[]): { say: string; look: number[] } | null {
  const { n } = p
  for (const u of topoOf(n, p.box).units) for (let v = 1; v <= n; v++) {
    const at = u.cells.filter((i) => vals[i] === v)
    if (at.length > 1) return { say: `${Cap(u.name)} has more than one ${v}.`, look: at }
  }
  for (const [a, b] of p.signs ?? []) if (vals[a] && vals[b] && vals[a] >= vals[b]) return { say: `A sign in ${place(n, Math.min(a, b))} doesn’t fit its two numbers.`, look: [a, b] }
  for (const c of p.cages ?? []) {
    const vs = c.cells.map((i) => vals[i])
    if (!vs.includes(0) && !cageHolds(c.op, c.target, vs)) return { say: `The ${cageLabel(c)} cage at ${place(n, c.cells[0])} doesn’t make ${c.target} yet.`, look: c.cells }
  }
  for (const l of p.edges ? looks(n, p.edges) : []) {
    const vs = l.cells.map((i) => vals[i])
    if (!vs.includes(0) && seen(vs) !== l.clue) return { say: `From ${l.from} of ${l.line}, ${seen(vs)} would show, not ${l.clue}.`, look: l.cells }
  }
  return null
}

/** Whether anything so far doesn't fit, and about where: a row, never the square. Null when it all does. */
function trouble(g: Play): { say: string; look: number[] } | null {
  const { p, vals } = g, want = answerOf(p)
  if (p.kind === 'knights') {
    if (vals.every((v, i) => v === 0 || v === want[i])) return null
    const known: Known = vals.map((v) => (v === 0 ? null : v === 1))
    const by = p.claims.findIndex((c, i) => (known.includes(null) ? fromOne(p.claims, i, known) === 'clash' : isTrue(c, known as boolean[]) !== known[i]))
    return by === -1 ? { say: 'Someone here is the wrong kind, though no one statement shows it yet.', look: [] } : { say: `What ${p.names[by]} says doesn’t fit with these.`, look: [by] }
  }
  if (p.kind === 'nonogram') {
    const lines = linesOf(p)
    const line = lines.find((l) => !linesFor(l.clue, l.cells.map((i) => vals[i] as Mark)).length) ?? lines.find((l) => l.cells.some((i) => vals[i] !== OPEN && vals[i] !== want[i]))
    return line ? { say: `Something in ${line.name} doesn’t fit.`, look: line.cells } : null
  }
  const clash = plainClash(p, vals)
  if (clash) return clash
  const wrong = vals.findIndex((v, i) => v !== 0 && v !== want[i])
  if (wrong === -1) return null
  const row = topoOf(p.n).units[Math.floor(wrong / p.n)]
  return { say: `Something in ${row.name} doesn’t fit.`, look: [...row.cells] }
}

export function check(g: Play, now: number): Play {
  const t = trouble(g)
  if (t) return { ...g, say: [t.say], look: t.look, ...spent(g, now) }
  const begun = g.vals.some((v, i) => v !== 0 && !isGiven(g.p, i))
  return { ...g, say: [begun ? 'Everything so far fits.' : 'Nothing to check yet.'], look: [], ...spent(g, now) }
}

// ---------- hints ----------

/** Every number that can be placed from here: the only place for it in a unit, or the only number for a square. */
function placeable(p: SquarePuzzle, st: State): Step[] {
  const topo = topoOf(p.n, p.box), found = new Map<string, Step>()
  for (const find of [onlyPlace(topo, 1), onlyNumber(topo, 1)]) {
    // One at a time: each square found is left out of the next look.
    const vals = [...st.vals], cand = [...st.cand]
    for (let s = find.find({ vals, cand }); s; s = find.find({ vals, cand })) {
      const { cell, v } = s.place!
      if (st.cand[cell] & bit(v)) { const k = `${cell}:${v}`; if (!found.has(k)) found.set(k, s) }
      vals[cell] = v
    }
  }
  return [...found.values()]
}

/** The number that takes the least reasoning to place next, with only the steps it rests on. */
export function nextNumber(p: SquarePuzzle, vals: readonly number[]): { steps: Step[]; cell: number; v: number } | null {
  const rules = rulesOf(p), st = stateOf(rules.topo, vals), done: Step[] = []
  while (!finished(st)) {
    const s = nextStep(rules, st)
    if (!s) return null
    if (!s.place) { done.push(s); take(rules.topo, st, s); continue }
    let best: Step[] | null = null
    for (const last of placeable(p, st)) {
      // Backward from the number: a step stays if it ruled out something a kept step rests on.
      const keep = [last]
      for (let k = done.length - 1; k >= 0; k--) {
        const e = done[k]
        if (keep.some((x) => e.off!.some(([c, m]) => x.uses.includes(c) && m & (x.mask ?? m)))) keep.unshift(e)
      }
      if (!best || sayAll(keep).length < sayAll(best).length) best = keep
    }
    const { cell, v } = best!.at(-1)!.place!
    return { steps: best!, cell, v }
  }
  return null
}
/** The steps in words. Ones that say the same plain thing say it once, first. */
const sayAll = (steps: readonly Step[]): string[] => [...new Set([...steps.flatMap((s) => (s.plain ? [s.plain] : [])), ...steps.filter((s) => !s.plain).map((s) => s.why())])]

export interface Hint { say: string[]; look: number[]; /** The square to go to. */ at: number }

/** The next step from here and why, or what to put right first. */
export function hint(g: Play): Hint | null {
  const { p, vals } = g, t = trouble(g)
  if (t) return { say: [`${t.say} Put that right first, and the next step is easier to see.`], look: t.look, at: t.look[0] ?? 0 }
  if (p.kind === 'knights') {
    const s = nextPerson(p, vals.map((v) => (v === 0 ? null : v === 1)))
    return s && { say: s.why, look: [s.who], at: s.who }
  }
  if (p.kind === 'nonogram') {
    const s = nextLine(p, vals as Mark[])
    if (!s) return null
    const row = s.line.name.startsWith('row'), where = (m: Mark) => s.set.filter((x) => x[1] === m).map(([c]) => (row ? c % p.n : Math.floor(c / p.n)) + 1)
    const names = (xs: number[]) => `${row ? 'column' : 'row'}${xs.length === 1 ? '' : 's'} ${list(xs)}`
    const say = [where(FULL).length ? `Fill ${names(where(FULL))}.` : '', where(BLANK).length ? `Mark ${names(where(BLANK))} empty.` : ''].filter(Boolean).join(' ')
    return { say: [s.why, say], look: s.line.cells, at: s.set[0][0] }
  }
  const s = nextNumber(p, vals)
  return s && { say: sayAll(s.steps), look: [...s.steps.at(-1)!.cells], at: s.cell }
}
export function withHint<P extends AnyPuzzle>(g: Play<P>, h: Hint, now: number): Play<P> { return { ...g, say: h.say, look: h.look, helped: true, ...spent(g, now) } }

/** Whether a nonogram's line has all its runs, so its clue can be dimmed. */
export const lineDone = (clue: readonly number[], marks: readonly number[]) => String(runsOf(marks)) === String(clue)

/** "Sudoku, 9 by 9, steady" */
export function nameOf(p: AnyPuzzle): string {
  const info = puzzleById.get(p.kind)!
  return `${info.title}, ${info.sizes.find((x) => x.size === p.n)?.label ?? p.n}, ${GRADES[p.grade].toLowerCase()}`
}

// ---------- kept on the device ----------

const SAVE_V = 1
export const saveKey = (id: PuzzleId) => `puzzle.${id}`

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export function savePlay(store: Store | null, g: Play<AnyPuzzle> | null, id: PuzzleId): void {
  try {
    if (!g) store?.removeItem(saveKey(id))
    else store?.setItem(saveKey(id), JSON.stringify({ v: SAVE_V, g: { ...g, say: [], look: [] } }))
  } catch { /* Private mode or full storage: it isn't kept, and that's all. */ }
}
/** The puzzle left half done, or null when there's none (or what's there can't be read). `now` is when it's taken up again. */
export function loadPlay(store: Store | null, id: PuzzleId, now = 0): Play<AnyPuzzle> | null {
  try {
    const x = JSON.parse(store?.getItem(saveKey(id)) ?? 'null') as { v: number; g: Play<AnyPuzzle> } | null
    if (x?.v !== SAVE_V || x.g.p.kind !== id) return null
    const size = placesIn(x.g.p)
    const whole = [x.g.vals, x.g.notes, x.g.p.solution].every((a) => Array.isArray(a) && a.length === size) && Array.isArray(x.g.past)
    return whole ? { ...x.g, say: [], look: [], at: now } : null
  } catch { return null }
}
