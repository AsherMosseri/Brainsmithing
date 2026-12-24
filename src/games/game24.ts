// The 24 game, apart from its screen (ui/Game24.tsx): which puzzle comes next,
// the tiles and their merges, hints, and the keys. Nothing here is recorded as
// an answer (decision 98). How hard the puzzles are follows how they go,
// quietly, as one small number kept on this device.

import { actionFor, isTextEntry, type KeyLike } from '../app/shortcuts.ts'
import type { Derived } from '../engine/fold.ts'
import type { Rng } from '../engine/rng.ts'
import type { Settings } from '../engine/settings.ts'
import { feq, frac, showFrac, type Frac } from '../gen/frac.ts'
import { sprintTime } from '../subjects/mental/sprint.ts'
import { apply, GOAL, gradeOf, levelOf, solve, stepText, TARGET, wayFrom, type Level, type Op, type Step } from './solve24.ts'

// ---------- when ----------

/** No games in wind-down or after bedtime, the same rule as Sprint's. */
export const gameTime = sprintTime

/** On Today once a first session has ended, so the first day stays about the first session. */
export const game24Offered = (d: Derived, now: Date, s: Settings) => d.lastEnd !== null && gameTime(now, s)

// ---------- which puzzle ----------

export const BIGGEST = 13
/** A set of numbers doesn't come back until this many others have been dealt. */
export const FRESH = 20
/** Draws before settling for the nearest level seen; the rarest level is about 1 draw in 15. */
const TRIES = 400

/** Deals puzzles that can be solved, at the level asked for. */
export function dealer24(r: Rng): (level: Level) => number[] {
  let recent: string[] = []
  return (level) => {
    let best: { numbers: number[]; off: number } | null = null
    for (let i = 0; i < TRIES || !best; i++) {
      const numbers = Array.from({ length: 4 }, () => r.int(1, BIGGEST))
      if (recent.includes(setKey(numbers))) continue
      const found = levelOf(gradeOf(solve(numbers)))
      if (found === null) continue
      const off = Math.abs(found - level)
      if (!best || off < best.off) best = { numbers, off }
      if (off === 0) break
    }
    recent = [...recent, setKey(best!.numbers)].slice(-FRESH)
    return best!.numbers
  }
}

export const setKey = (numbers: readonly number[]) => [...numbers].sort((a, b) => a - b).join(' ')

// ---------- how hard, quietly ----------

/** How a puzzle went: solved alone, solved after a hint, shown a way, or passed over for another. */
export type Went = 'solved' | 'helped' | 'shown' | 'passed'

/** Two steps to a level, so it takes two puzzles solved alone to move up one. */
const TOP = 9
const MOVE: Record<Went, number> = { solved: 1, helped: 0, shown: -2, passed: -1 }

export const levelAt = (step: number) => (1 + Math.floor(step / 2)) as Level
export const moveOn = (step: number, went: Went) => Math.min(TOP, Math.max(0, step + MOVE[went]))

export const STEP_KEY = 'games.24'

/** Where this device is up to; the gentlest level when nothing (or nonsense) is saved. */
export function loadStep(store: Pick<Storage, 'getItem'> | null): number {
  try {
    const n = Number(store?.getItem(STEP_KEY) ?? 0)
    return Number.isInteger(n) && n >= 0 && n <= TOP ? n : 0
  } catch {
    return 0
  }
}

export function saveStep(store: Pick<Storage, 'setItem'> | null, step: number): void {
  try { store?.setItem(STEP_KEY, String(step)) } catch { /* Private mode or blocked storage: it starts gentle next time. */ }
}

// ---------- the tiles ----------

export interface Tile {
  v: Frac
  /** How it was made, from the puzzle's own numbers: "8 ÷ 3". */
  text: string
  kind: 'number' | 'sum' | 'product'
}
/** Four places that never move. A merge empties the first tile's place and fills the second's. */
export type Slots = readonly (Tile | null)[]

export interface Game {
  numbers: readonly number[]
  slots: Slots
  /** Earlier positions, oldest first. */
  past: readonly Slots[]
  /** The place of the picked number, and the picked operation. */
  first: number | null
  op: Op | null
  /** One line under the heading, which a screen reader reads when it changes. */
  note: string
}

export function newGame(numbers: readonly number[]): Game {
  return { numbers, slots: numbers.map((n) => ({ v: frac(n), text: `${n}`, kind: 'number' })), past: [], first: null, op: null, note: '' }
}

export const tilesOf = (slots: Slots): Tile[] => slots.filter((t) => t !== null)
export const isSolved = (g: Game) => { const left = tilesOf(g.slots); return left.length === 1 && feq(left[0].v, GOAL) }

/** "3, 3, 8 and 8" */
export const listed = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** The two tiles as one, or null for a division by zero. The text keeps only the brackets it needs. */
export function join(a: Tile, op: Op, b: Tile): Tile | null {
  const v = apply(a.v, op, b.v)
  if (!v) return null
  const adds = op === '+' || op === '−'
  const left = !adds && a.kind === 'sum'
  const right = op === '−' ? b.kind === 'sum' : op === '×' ? b.kind === 'sum' : op === '÷' && b.kind !== 'number'
  const wrap = (t: Tile, yes: boolean) => (yes ? `(${t.text})` : t.text)
  return { v, text: `${wrap(a, left)} ${op} ${wrap(b, right)}`, kind: adds ? 'sum' : 'product' }
}

/**
 * Picks a number or, with a number and an operation picked, merges the two.
 * Tapping the picked one again keeps it (a result comes already picked, and
 * it's natural to tap it), but drops the operation.
 */
export function tapSlot(g: Game, i: number): Game {
  const tile = g.slots[i]
  if (!tile || isSolved(g)) return g
  if (g.first === i) return { ...g, op: null }
  if (g.first === null || g.op === null) return { ...g, first: i }
  const a = g.slots[g.first]!
  const made = join(a, g.op, tile)
  if (!made) return { ...g, op: null, note: 'Nothing can be divided by zero. Pick another operation.' }
  const slots = g.slots.map((t, k) => (k === g.first ? null : k === i ? made : t))
  const last = tilesOf(slots).length === 1
  const sum = `${stepText({ a: a.v, op: g.op, b: tile.v, out: made.v })} = ${showFrac(made.v)}`
  return {
    ...g, slots, past: [...g.past, g.slots], op: null,
    // The result is picked already, since the next step often uses it.
    first: last ? null : i,
    note: last && !feq(made.v, GOAL) ? `${sum}, not ${TARGET} this time. Undo goes back a step.` : sum,
  }
}

export function tapOp(g: Game, op: Op): Game {
  if (tilesOf(g.slots).length < 2) return g
  if (g.first === null) return { ...g, note: 'Pick a number first.' }
  return { ...g, op: g.op === op ? null : op }
}

const backTo = (g: Game, slots: Slots, past: readonly Slots[]): Game =>
  ({ ...g, slots, past, first: null, op: null, note: `Back to ${listed(tilesOf(slots).map((t) => showFrac(t.v)))}.` })

export const undo = (g: Game): Game => (g.past.length ? backTo(g, g.past.at(-1)!, g.past.slice(0, -1)) : { ...g, first: null, op: null, note: 'Nothing to undo yet.' })
export const startOver = (g: Game): Game => (g.past.length ? backTo(g, g.past[0], []) : { ...g, first: null, op: null, note: 'This is the start.' })

// ---------- help ----------

const wayOn = (slots: Slots) => wayFrom(tilesOf(slots).map((t) => t.v))
const TIMES = ['', 'once', 'twice', 'three times']

/** One useful step from here; or, when 24 is out of reach, how far back it's possible again. */
export function hint(g: Game): Game {
  if (isSolved(g)) return g
  const way = wayOn(g.slots)
  if (way) return { ...g, note: `Try ${stepText(way[0])}.` }
  let back = 1
  while (back < g.past.length && !wayOn(g.past[g.past.length - back])) back++
  return { ...g, note: `${TARGET} is out of reach from here. Undo ${TIMES[back]}, and it’s possible again.` }
}

export interface Shown { steps: Step[]; text: string }

/** One whole way from the puzzle's own numbers, step by step and written out. */
export function showWay(numbers: readonly number[]): Shown {
  const steps = wayFrom(numbers.map((n) => frac(n)))
  if (!steps) throw new Error(`no way to ${TARGET} from ${numbers.join(' ')}`)
  let tiles = tilesOf(newGame(numbers).slots)
  for (const s of steps) {
    const a = tiles.find((t) => feq(t.v, s.a))!
    const b = tiles.find((t) => t !== a && feq(t.v, s.b))!
    tiles = [...tiles.filter((t) => t !== a && t !== b), join(a, s.op, b)!]
  }
  return { steps, text: tiles[0].text }
}

// ---------- the keys ----------

export type GameAction =
  | { do: 'slot'; i: number }
  | { do: 'op'; op: Op }
  | { do: 'undo' } | { do: 'over' } | { do: 'hint' } | { do: 'next' } | { do: 'stop' }

const OP_KEYS: Record<string, Op> = { '+': '+', '-': '−', '−': '−', '–': '−', '*': '×', x: '×', X: '×', '×': '×', '/': '÷', '÷': '÷' }

/**
 * 1 to 4 pick a place, the operation keys an operation; H, R and Enter as in a
 * session. Turning single-key shortcuts off leaves Enter, Esc and Backspace.
 */
export function gameKey(e: KeyLike, single: boolean): GameAction | null {
  const a = actionFor(e, { single, input: { choices: 4 } })
  switch (a?.do) {
    case 'choose': return { do: 'slot', i: a.n - 1 }
    case 'check': return { do: 'next' }
    case 'hint': return { do: 'hint' }
    case 'replay': return { do: 'over' }
    case 'pause': return { do: 'stop' }
  }
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || isTextEntry(e.target)) return null
  if (e.key === 'Backspace') return { do: 'undo' }
  return single && Object.hasOwn(OP_KEYS, e.key) ? { do: 'op', op: OP_KEYS[e.key] } : null
}
