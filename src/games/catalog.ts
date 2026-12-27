// The games and logic puzzles there are, and what Stats says of them. Small
// data only: this is in the app's main file, while the games themselves are a
// file of their own, fetched when their screen opens (decision 176).
//
// A game's answers are practice and nothing else: they set how hard that same
// game is next time, and no review, lesson or plan reads them.

import type { Derived } from '../engine/fold.ts'
import { targetB } from '../engine/elo.ts'
import type { Settings } from '../engine/settings.ts'
import { gameTime } from './game24.ts'

export type Group = 'Memory' | 'Patterns' | 'Focus and numbers' | 'Logic puzzles'
export type GameId = 'recall' | 'path' | 'back' | 'missing' | 'trios' | 'turned' | 'rule' | 'line'
/** Logic grids and cryptarithms: made and played by a file of their own, fetched when one opens. */
export type CluedId = 'grids' | 'sums'
export type PuzzleId = 'sudoku' | 'futoshiki' | 'calcudoku' | 'skyscrapers' | 'nonogram' | 'knights' | CluedId

/** One thing a game adapts by itself: Number recall has two, in order and backward. */
export interface Track {
  /** Its skill in the log. The part before the dot is the game's own, so no game's results move another's. */
  skill: string
  /** Each step of difficulty in plain words, easiest first; "" where words add nothing. */
  steps: readonly string[]
  /** Where a new player starts. */
  start: number
  /** What Stats calls it, when the game has more than one. */
  name?: string
}

export interface GameInfo { id: GameId; title: string; group: Group; tracks: readonly Track[] }

const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const upTo = (from: number, to: number, what: string) => Array.from({ length: to - from + 1 }, (_, i) => many(from + i, what))

export const GAMES: readonly GameInfo[] = [
  { id: 'recall', title: 'Number recall', group: 'Memory', tracks: [
    { skill: 'bg-recall.f', name: 'In order', steps: upTo(3, 12, 'digit'), start: 2 },
    { skill: 'bg-recall.b', name: 'Backward', steps: upTo(2, 10, 'digit'), start: 1 },
  ] },
  { id: 'path', title: 'Lit path', group: 'Memory', tracks: [
    { skill: 'bg-path.f', name: 'In order', steps: upTo(3, 10, 'square'), start: 1 },
    { skill: 'bg-path.b', name: 'Backward', steps: upTo(2, 9, 'square'), start: 1 },
  ] },
  { id: 'back', title: 'Look back', group: 'Memory', tracks: [
    { skill: 'bg-back.n', start: 1, steps: ['1 letter back', '2 letters back', '2 letters back, with near misses', '3 letters back', '3 letters back, with near misses', '4 letters back', '4 letters back, with near misses', '5 letters back'] },
  ] },
  { id: 'missing', title: 'Missing piece', group: 'Patterns', tracks: [
    { skill: 'bg-missing.s', name: 'Shapes', start: 1, steps: ['1 thing changing', '2 things changing', '2 things changing, each its own way', '3 things changing', '3 things changing, each its own way', '4 things changing'] },
    { skill: 'bg-missing.n', name: 'Numbers', start: 1, steps: ['equal steps up', 'equal steps down', 'multiplying', 'steps that grow', 'two steps taking turns', 'multiply, then add', 'two patterns in one', 'adding the last two'] },
  ] },
  { id: 'trios', title: 'Trios', group: 'Patterns', tracks: [
    { skill: 'bg-trios.t', start: 1, steps: ['5 cards', '6 cards', '8 cards', '7 cards with 4 features', '9 cards with 4 features', '12 cards with 4 features'] },
  ] },
  { id: 'turned', title: 'Same shape, turned', group: 'Patterns', tracks: [
    { skill: 'bg-turned.t', start: 1, steps: ['4 squares', '5 squares', '5 squares, beside mirror images', '6 squares, beside mirror images', '7 squares, beside mirror images', '8 squares, beside mirror images', '9 squares, beside mirror images'] },
  ] },
  { id: 'rule', title: 'Find the rule', group: 'Focus and numbers', tracks: [
    { skill: 'bg-rule.r', start: 1, steps: ['2 possible rules', '3 possible rules', '3 possible rules, with double matches', '4 possible rules', '4 possible rules, with double matches'] },
  ] },
  { id: 'line', title: 'Spot on the line', group: 'Focus and numbers', tracks: [
    { skill: 'bg-line.p', start: 1, steps: ['0 to 10', '0 to 100', '0 to 100, closer', '0 to 1,000', 'any top number', 'any top number, closer', 'any two ends', 'any two ends, closer', 'above and below zero'] },
  ] },
]
export const gameById: ReadonlyMap<GameId, GameInfo> = new Map(GAMES.map((g) => [g.id, g]))

export interface PuzzleInfo {
  id: PuzzleId
  title: string
  /** Each size's words, and the grades it comes in. */
  sizes: readonly { size: number; label: string; grades: readonly (1 | 2 | 3 | 4)[] }[]
}
export const GRADES: Record<1 | 2 | 3 | 4, string> = { 1: 'Gentle', 2: 'Steady', 3: 'Tricky', 4: 'Tough' }
const by = (n: number) => `${n} by ${n}`
export const PUZZLES: readonly PuzzleInfo[] = [
  { id: 'sudoku', title: 'Sudoku', sizes: [{ size: 4, label: by(4), grades: [1] }, { size: 6, label: by(6), grades: [1, 2, 3] }, { size: 9, label: by(9), grades: [1, 2, 3, 4] }] },
  { id: 'futoshiki', title: 'Futoshiki', sizes: [{ size: 4, label: by(4), grades: [1, 2, 3] }, { size: 5, label: by(5), grades: [1, 2, 3] }] },
  { id: 'calcudoku', title: 'Calcudoku', sizes: [{ size: 4, label: by(4), grades: [1, 2, 3] }, { size: 5, label: by(5), grades: [1, 2, 3] }, { size: 6, label: by(6), grades: [1, 2, 3] }] },
  { id: 'skyscrapers', title: 'Skyscrapers', sizes: [{ size: 4, label: by(4), grades: [1, 2] }, { size: 5, label: by(5), grades: [1, 2, 3] }] },
  { id: 'nonogram', title: 'Nonograms', sizes: [{ size: 5, label: by(5), grades: [1, 2] }, { size: 8, label: by(8), grades: [1, 2] }] },
  { id: 'knights', title: 'Knights and knaves', sizes: [{ size: 3, label: '3 people', grades: [1, 2, 3] }, { size: 4, label: '4 people', grades: [1, 2, 3] }, { size: 5, label: '5 people', grades: [1, 2, 3] }] },
  // People, then lists counting theirs: 43 is 4 people and 3 lists.
  { id: 'grids', title: 'Logic grids', sizes: [{ size: 33, label: '3 by 3', grades: [1, 2, 3, 4] }, { size: 43, label: '4 by 3', grades: [1, 2, 3, 4] }, { size: 44, label: by(4), grades: [1, 2, 3, 4] }] },
  { id: 'sums', title: 'Cryptarithms', sizes: [3, 4, 5].map((size) => ({ size, label: `${size}-letter words`, grades: [1, 2, 3] as const })) },
]
export const isClued = (id: PuzzleId): id is CluedId => id === 'grids' || id === 'sums'
export const puzzleById: ReadonlyMap<PuzzleId, PuzzleInfo> = new Map(PUZZLES.map((p) => [p.id, p]))

/** The sets that aren't games: facts, riddles and spelling words. */
export type WordyId = 'trivia' | 'riddles' | 'spelling'
export const WORDY: readonly { id: WordyId; title: string }[] = [{ id: 'trivia', title: 'Trivia' }, { id: 'riddles', title: 'Riddles' }, { id: 'spelling', title: 'Spelling' }]

/** A finished puzzle's skill in the log: one for each size and grade, so Stats can count them. */
export const puzzleSkill = (id: PuzzleId, size: number, grade: number) => `lp-${id}.${size}-${grade}`

/** The games and the lessons: open from the first day, and never in wind-down or after bedtime. */
export const gamesOffered = (_: Derived, now: Date, s: Settings) => gameTime(now, s)

// ---------- how hard, quietly ----------

/** The plan's success target for practice. */
export const GAME_P = 0.8
const LOGIT_P = Math.log(GAME_P / (1 - GAME_P))
/** How much harder one step is than the one before, on the ability model's scale. */
export const STEP_B = 0.9

/** A step's difficulty: a new player (ability 0) meets the target at the starting one. */
export const bOf = (t: Track, step: number) => (step - t.start) * STEP_B - LOGIT_P

const ability = (d: Derived, t: Track) => (d.subjects[t.skill.slice(0, t.skill.indexOf('.'))]?.v ?? 0) + (d.skills[t.skill]?.v ?? 0)

/** The step whose difficulty is nearest what this target asks of the learner now. */
export function stepFor(d: Derived, t: Track, target = GAME_P): number {
  const want = targetB(ability(d, t), 0, target)
  return Math.min(t.steps.length - 1, Math.max(0, Math.round((want + LOGIT_P) / STEP_B + t.start)))
}

// ---------- Stats ----------

export interface PlayedRow { title: string; detail: string; count: string }

/** What's been played, in plain words: how hard each game is now, and the hardest puzzle of each kind finished. No scores. */
export function played(d: Derived): PlayedRow[] {
  const rows: PlayedRow[] = []
  for (const g of GAMES) {
    const on = g.tracks.filter((t) => d.skills[t.skill])
    if (!on.length) continue
    const n = on.reduce((a, t) => a + d.skills[t.skill].attempts, 0)
    const words = on.map((t) => (t.name && g.tracks.length > 1 ? `${t.name}: ${t.steps[stepFor(d, t)]}` : cap(t.steps[stepFor(d, t)])))
    rows.push({ title: g.title, detail: `${words.join('. ')}.`, count: many(n, 'round') })
  }
  for (const p of PUZZLES) {
    let n = 0, best: { label: string; grade: 1 | 2 | 3 | 4 } | null = null
    // Sizes and grades go up, so the last one done is the hardest.
    for (const s of p.sizes) for (const grade of s.grades) {
      const k = d.skills[puzzleSkill(p.id, s.size, grade)]
      if (k) { n += k.attempts; best = { label: s.label, grade } }
    }
    if (best) rows.push({ title: p.title, detail: `Hardest finished: ${best.label}, ${GRADES[best.grade].toLowerCase()}.`, count: `${n} finished` })
  }
  return rows
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
