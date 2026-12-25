// A lesson, a check or a sitting of practice in progress, as one plain value:
// it's kept on this device after every step, so it can be left at any point and
// picked up again. The rules for tries, slips, hints and showing the answer are
// here; the screen only draws them.

import type { Derived } from '../../engine/fold.ts'
import { hints as hintsOf, judge, type Verdict } from '../../gen/java/judge.ts'
import { kindsOf, problem, skillOf } from '../../gen/java/index.ts'
import { filled, type Answer, type Problem } from '../../gen/java/program.ts'
import { javaVersion } from '../../gen/java/java.ts'
import type { NewEv } from '../../sync/events.ts'
import { anotherOf, answerEvents, checkAsks, clean, lessonAsks, markOf, practiceAsks, wentWell, type Ask, type Went } from './catalog.ts'

export type Mode = 'lesson' | 'check' | 'practice'
export interface Now {
  answer: Answer
  misses: number
  /** A slip in this question has been let go once; the next one counts. */
  slipped: boolean
  /** Hints seen, 0 to 3. */
  hints: number
  /** The last thing said about a try, until the next one. */
  said: { v: 'slip' | 'form' | 'beyond' | 'miss'; say: string[] } | null
  /** The answer that was said about, so the same one checked again costs nothing. */
  tried?: string
  /** Over: right, or the answer is on show. */
  done: 'right' | 'shown' | null
  /** What it printed, once it's right. */
  printed: string[]
  /** How long it took, once it's over. */
  took: Took | null
  fix?: 'right' | 'report'
}
export type Took = Pick<Went, 'ms' | 'vis' | 'inp'>
export interface Sitting {
  v: 1
  mode: Mode
  /** A lesson's or a check's skill, and its version when it began. */
  skill: string | null
  name: string
  asks: Ask[]
  at: number
  went: Went[]
  now: Now
  /** Past the last question. */
  over: boolean
  /** A check that ended on a miss. */
  stopped?: boolean
}

const blank = (a: Ask): Now => {
  const p = problem(a.skill, a.kind, a.seed)
  return { answer: { typed: p.kind === 'says' ? [''] : p.key.map(() => ''), ...(p.kind === 'order' ? { order: p.start } : {}) }, misses: 0, slipped: false, hints: 0, said: null, done: null, printed: [], took: null }
}
const begin = (mode: Mode, skill: string | null, name: string, asks: Ask[]): Sitting => ({ v: 1, mode, skill, name, asks, at: 0, went: [], now: blank(asks[0]), over: false })
export const startLesson = (id: string, name: string): Sitting => begin('lesson', id, name, lessonAsks(id, name))
export const startCheck = (id: string, name: string): Sitting => begin('check', id, name, checkAsks(id, name))
/** Null when there's nothing to practice yet. */
export function startPractice(d: Derived, today: number, name: string): Sitting | null {
  const asks = practiceAsks(d, today, name)
  return asks.length ? begin('practice', null, name, asks) : null
}

let last: { key: string; p: Problem } | null = null
/** The question on screen. Made once, however often it's drawn. */
export function problemNow(s: Sitting): Problem {
  const a = s.asks[s.at], key = `${a.skill}:${a.kind}:${a.seed}`
  if (last?.key !== key) last = { key, p: problem(a.skill, a.kind, a.seed) }
  return last.p
}
export const hintsNow = (s: Sitting): string[][] => hintsOf(problemNow(s), skillOf(s.asks[s.at].skill)!.hint)

/** Something to check has been typed. */
export function ready(p: Problem, a: Answer): boolean {
  return p.kind === 'fix' ? a.edit !== undefined && (a.edit.text.trim() !== '' || p.draft.drop === true) && a.edit.text !== filled(p, { typed: [] })[a.edit.line] : a.typed.every((t) => t.trim() !== '')
}
export const typing = (s: Sitting, answer: Answer): Sitting => (s.now.done ? s : { ...s, now: { ...s.now, answer } })

/**
 * Checks what's there. A first slip is said and let go; a first miss gets
 * another try; a second miss shows the answer. What works in another form, or is
 * more than the page can read, never counts. Nor does the same answer checked
 * twice over, by a double tap or Enter pressed again: nothing changes.
 */
export function check(s: Sitting, took: Took): Sitting {
  const { now } = s
  const tried = JSON.stringify(now.answer)
  if (now.done || now.tried === tried) return s
  const v: Verdict = judge(problemNow(s), now.answer)
  if (v.v === 'right') return { ...s, now: { ...now, said: null, done: 'right', printed: v.printed, took } }
  if (v.v === 'beyond' || v.v === 'form' || (v.v === 'slip' && !now.slipped)) return { ...s, now: { ...now, tried, slipped: now.slipped || v.v === 'slip', said: { v: v.v, say: v.say } } }
  const misses = now.misses + 1
  return { ...s, now: { ...now, tried, misses, said: { v: 'miss', say: v.say }, ...(misses >= 2 ? { done: 'shown', took } : {}) } }
}
/** "I know this" is without help, so it has no hints. */
export const hasHints = (s: Sitting): boolean => s.mode !== 'check'
export const hint = (s: Sitting): Sitting => (s.now.done || !hasHints(s) ? s : { ...s, now: { ...s.now, hints: Math.min(s.now.hints + 1, hintsNow(s).length) } })
export const showMe = (s: Sitting, took: Took): Sitting => (s.now.done ? s : { ...s, now: { ...s.now, said: null, done: 'shown', took } })
/** "I was right", or a problem reported: once, and only when it's over. */
export const fixed = (s: Sitting, fix: 'right' | 'report'): Sitting => (!s.now.done || s.now.fix ? s : { ...s, now: { ...s.now, fix } })

/** What was answered, for the log. */
export function respOf(p: Problem, a: Answer): string {
  return p.kind === 'fix' ? a.edit?.text.trim() ?? '' : p.kind === 'order' ? filled(p, a).join('\n') : a.typed.join(' … ')
}

const wentNow = (s: Sitting): Went => ({
  misses: s.now.misses, shown: s.now.done === 'shown', hinted: s.now.hints > 0, resp: respOf(problemNow(s), s.now.answer), ...(s.now.took ?? { ms: 0, vis: false, inp: 'kbd' }), ...(s.now.fix ? { fix: s.now.fix } : {}),
})
/** Missed, so another like it is asked at the end: once a question, and once a skill in practice. A check just ends there. */
export function comesBack(s: Sitting): boolean {
  const a = s.asks[s.at]
  return s.now.done !== null && s.mode !== 'check' && !clean(wentNow(s)) && a.how !== 'again' && a.how !== 'retry' && !(s.mode === 'practice' && s.asks.some((x) => x.how === 'retry' && x.skill === a.skill))
}

/** Nothing comes after this one, once it's over. */
export const lastOne = (s: Sitting): boolean => (s.mode === 'check' && s.now.done !== null && !clean(wentNow(s))) || (s.at + 1 === s.asks.length && !comesBack(s))
/** Keeps the answer and goes on: the next sitting, what the log hears, and the mark for its first event. Only once the question is over. */
export function next(s: Sitting, d: Derived, today: number): { s: Sitting; events: NewEv[]; fix?: 'right' | 'report' } {
  const a = s.asks[s.at], w = wentNow(s)
  const went = [...s.went, w]
  const asks = comesBack(s) ? [...s.asks, anotherOf(a, s.name, s.asks)] : s.asks
  const stopped = s.mode === 'check' && !clean(w), over = lastOne(s)
  const ends = over && s.mode !== 'practice' ? { well: s.mode === 'check' ? !stopped : wentWell(asks, went) } : undefined
  const events = answerEvents(d, a, problemNow(s), w, today, ends), fix = markOf(w, ends), out = { events, ...(fix ? { fix } : {}) }
  if (over) return { s: { ...s, asks, went, over, ...(stopped ? { stopped } : {}) }, ...out }
  return { s: { ...s, asks, went, at: s.at + 1, now: blank(asks[s.at + 1]) }, ...out }
}
export const cleanCount = (s: Sitting): number => s.went.filter((w, i) => clean(w) && s.asks[i].how !== 'again' && s.asks[i].how !== 'retry').length
export const askedCount = (s: Sitting): number => s.went.filter((_, i) => s.asks[i].how !== 'again' && s.asks[i].how !== 'retry').length

// ---------- kept on this device ----------

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
export const SITTINGS_KEY = 'java.sittings'
/** Half-done lessons by skill, one check and one practice at a time. */
export const slotOf = (s: Pick<Sitting, 'mode' | 'skill'>): string => (s.mode === 'lesson' ? s.skill! : s.mode)

type Kept = Record<string, { s: Sitting; versions: Record<string, number> }>
function readAll(store: Store): Kept {
  try { const x = JSON.parse(store?.getItem(SITTINGS_KEY) ?? '{}') as unknown; return x && typeof x === 'object' && !Array.isArray(x) ? x as Kept : {} } catch { return {} }
}
function writeAll(store: Store, all: Kept): boolean {
  if (!store) return false
  try { if (Object.keys(all).length) store.setItem(SITTINGS_KEY, JSON.stringify(all)); else store.removeItem(SITTINGS_KEY); return true } catch { return false }
}
/** False when the device wouldn't keep it: a full store, or none. */
export function keep(store: Store, s: Sitting): boolean {
  const all = readAll(store)
  if (s.over) delete all[slotOf(s)]
  else all[slotOf(s)] = { s, versions: Object.fromEntries([...new Set(s.asks.map((a) => a.skill))].map((id) => [id, javaVersion(id)])) }
  return writeAll(store, all)
}
/** A half-done sitting, or null when there's none, or when this version of the app would ask something else. */
export function resume(store: Store, slot: string): Sitting | null {
  const x = readAll(store)[slot]
  try {
    if (x?.s?.v !== 1 || x.s.over || !Object.entries(x.versions).every(([id, v]) => skillOf(id) && javaVersion(id) === v)) return null
    if (!x.s.asks.every((a) => kindsOf(skillOf(a.skill)!).includes(a.kind)) || !x.s.asks[x.s.at] || x.s.went.length !== x.s.at) return null
    const p = problemNow(x.s), a = x.s.now.answer
    return a.typed.length === (p.kind === 'says' ? 1 : p.key.length) && (p.kind !== 'order' || a.order?.length === p.lines.length) ? x.s : null
  } catch { return null }
}
export const halfDone = (store: Store): string[] => Object.keys(readAll(store)).filter((slot) => resume(store, slot) !== null)
