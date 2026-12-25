// A lesson, a check or a sitting of practice in progress, as one plain value:
// it's kept on this device after every step, so it can be left at any point and
// picked up again. The rules for tries, slips, hints and showing the answer are
// here, for every lesson page; the screens only draw them.

import type { Derived } from '../../engine/fold.ts'
import type { NewEv } from '../../sync/events.ts'
import { catalogOf, clean, markOf, type Ask, type Course, type Diff, type Skilled, type Verdict, type Went } from './catalog.ts'

export type Mode = 'lesson' | 'check' | 'practice'
export interface Now<A> {
  answer: A
  misses: number
  /** A slip in this question has been let go once; the next one counts. */
  slipped: boolean
  /** Hints seen, 0 to 3. */
  hints: number
  /** The last thing said about a try, until the next one. */
  said: { v: Exclude<Verdict['v'], 'right'>; say: string[]; diff?: Diff } | null
  /** The answer that was said about, so the same one checked again costs nothing. */
  tried?: string
  /** A model answer has been on screen while there was still a try left: what's right after that had help. */
  model?: boolean
  /** Missed, with the part it's about right. */
  near?: boolean
  /** Over: right, or the answer is on show. */
  done: 'right' | 'shown' | null
  /** What there is to show for it, once it's right. */
  printed: string[]
  /** How long it took, once it's over. */
  took: Took | null
  fix?: 'right' | 'report'
}
export type Took = Pick<Went, 'ms' | 'vis' | 'inp'>
export interface Sitting<K extends string = string, A = unknown> {
  v: 1
  mode: Mode
  /** A lesson's or a check's skill, and its version when it began. */
  skill: string | null
  name: string
  asks: Ask<K>[]
  at: number
  went: Went[]
  now: Now<A>
  /** Past the last question. */
  over: boolean
  /** A check that ended on a miss. */
  stopped?: boolean
}
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null

/** Half-done lessons by skill, one check and one practice at a time. */
export const slotOf = (s: Pick<Sitting, 'mode' | 'skill'>): string => (s.mode === 'lesson' ? s.skill! : s.mode)
/** "I know this" is without help, so it has no hints. */
export const hasHints = (s: Pick<Sitting, 'mode'>): boolean => s.mode !== 'check'
const isFirst = (a: Ask): boolean => a.how !== 'again' && a.how !== 'retry'
export const cleanCount = (s: Sitting): number => s.went.filter((w, i) => clean(w) && isFirst(s.asks[i])).length
export const askedCount = (s: Sitting): number => s.went.filter((_, i) => isFirst(s.asks[i])).length

export type Sittings<K extends string, S extends Skilled, P, A> = ReturnType<typeof sittingsOf<K, S, P, A>>
export function sittingsOf<K extends string, S extends Skilled, P, A>(c: Course<K, S, P, A>) {
  type Mine = Sitting<K, A>
  const cat = catalogOf(c), KEY = `${c.name}.sittings`

  const blank = (a: Ask<K>): Now<A> => ({ answer: c.blank(c.problem(a.skill, a.kind, a.seed)), misses: 0, slipped: false, hints: 0, said: null, done: null, printed: [], took: null })
  const begin = (mode: Mode, skill: string | null, name: string, asks: Ask<K>[]): Mine => ({ v: 1, mode, skill, name, asks, at: 0, went: [], now: blank(asks[0]), over: false })
  const startLesson = (id: string, name: string): Mine => begin('lesson', id, name, cat.lessonAsks(id, name))
  const startCheck = (id: string, name: string): Mine => begin('check', id, name, cat.checkAsks(id, name))
  /** Null when there's nothing to practice yet. */
  function startPractice(d: Derived, today: number, name: string): Mine | null {
    const asks = cat.practiceAsks(d, today, name)
    return asks.length ? begin('practice', null, name, asks) : null
  }

  let last: { key: string; p: P } | null = null
  /** The question on screen. Made once, however often it's drawn. */
  function problemNow(s: Mine): P {
    const a = s.asks[s.at], key = `${a.skill}:${a.kind}:${a.seed}`
    if (last?.key !== key) last = { key, p: c.problem(a.skill, a.kind, a.seed) }
    return last.p
  }
  const hintsNow = (s: Mine): string[][] => c.hints(problemNow(s), c.skillOf(s.asks[s.at].skill)!.hint)

  const typing = (s: Mine, answer: A): Mine => (s.now.done ? s : { ...s, now: { ...s.now, answer } })
  /**
   * Checks what's there. A first slip is said and let go, and so is a first
   * answer the page doesn't know, with a model beside it. The last miss a
   * question takes shows the answer. What works in another form, or is more
   * than the page can read, never counts. Nor does the same answer checked
   * twice over, by a double tap or Enter pressed again: nothing changes.
   */
  function check(s: Mine, took: Took): Mine {
    const { now } = s
    const tried = JSON.stringify(now.answer)
    if (now.done || now.tried === tried) return s
    const v = c.judge(problemNow(s), now.answer)
    if (v.v === 'right') return { ...s, now: { ...now, said: null, done: 'right', printed: v.printed, took } }
    const diff = v.diff ? { diff: v.diff } : {}
    const once = v.v === 'slip' || v.v === 'unsure'
    if (v.v === 'beyond' || v.v === 'form' || (once && !now.slipped)) return { ...s, now: { ...now, tried, slipped: now.slipped || once, said: { v: v.v, say: v.say, ...diff }, ...(v.v === 'unsure' ? { model: true } : {}) } }
    const misses = now.misses + 1, over = misses >= c.tries
    return { ...s, now: { ...now, tried, misses, said: { v: 'miss', say: v.say, ...diff }, ...(over ? { done: 'shown' as const, took } : {}), ...(over && v.near ? { near: true } : {}) } }
  }
  const hint = (s: Mine): Mine => (s.now.done || !hasHints(s) ? s : { ...s, now: { ...s.now, hints: Math.min(s.now.hints + 1, hintsNow(s).length) } })
  const showMe = (s: Mine, took: Took): Mine => (s.now.done ? s : { ...s, now: { ...s.now, said: null, done: 'shown', took } })
  /** "I was right", or a problem reported: once, and only when it's over. */
  const fixed = (s: Mine, fix: 'right' | 'report'): Mine => (!s.now.done || s.now.fix ? s : { ...s, now: { ...s.now, fix } })
  /** "I was right" about an answer the page doesn't know: it's done, and right. */
  const claimed = (s: Mine, took: Took): Mine => (s.now.done || s.now.said?.v !== 'unsure' ? s : { ...s, now: { ...s.now, said: null, model: false, done: 'right', fix: 'right', took } })

  const wentNow = (s: Mine): Went => ({
    misses: s.now.misses, shown: s.now.done === 'shown' && !s.now.near, hinted: s.now.hints > 0 || s.now.model === true, resp: c.resp(problemNow(s), s.now.answer), ...(s.now.took ?? { ms: 0, vis: false, inp: 'kbd' }), ...(s.now.fix ? { fix: s.now.fix } : {}),
  })
  /** Missed, so another like it is asked at the end: once a question, and once a skill in practice. A check just ends there. */
  function comesBack(s: Mine): boolean {
    const a = s.asks[s.at]
    return s.now.done !== null && s.mode !== 'check' && !clean(wentNow(s)) && isFirst(a) && !(s.mode === 'practice' && s.asks.some((x) => x.how === 'retry' && x.skill === a.skill))
  }
  /** Nothing comes after this one, once it's over. */
  const lastOne = (s: Mine): boolean => (s.mode === 'check' && s.now.done !== null && !clean(wentNow(s))) || (s.at + 1 === s.asks.length && !comesBack(s))
  /** Keeps the answer and goes on: the next sitting, what the log hears, and the mark for its first event. Only once the question is over. */
  function next(s: Mine, d: Derived, today: number): { s: Mine; events: NewEv[]; fix?: 'right' | 'report' } {
    const a = s.asks[s.at], w = wentNow(s)
    const went = [...s.went, w]
    const asks = comesBack(s) ? [...s.asks, cat.anotherOf(a, s.name, s.asks)] : s.asks
    const stopped = s.mode === 'check' && !clean(w), over = lastOne(s)
    const ends = over && s.mode !== 'practice' ? { well: s.mode === 'check' ? !stopped : cat.wentWell(asks, went) } : undefined
    const events = cat.answerEvents(d, a, problemNow(s), w, today, ends), fix = markOf(w, ends), out = { events, ...(fix ? { fix } : {}) }
    if (over) return { s: { ...s, asks, went, over, ...(stopped ? { stopped } : {}) }, ...out }
    return { s: { ...s, asks, went, at: s.at + 1, now: blank(asks[s.at + 1]) }, ...out }
  }

  // ---------- kept on this device ----------

  type Kept = Record<string, { s: Mine; versions: Record<string, number> }>
  function readAll(store: Store): Kept {
    try { const x = JSON.parse(store?.getItem(KEY) ?? '{}') as unknown; return x && typeof x === 'object' && !Array.isArray(x) ? x as Kept : {} } catch { return {} }
  }
  function writeAll(store: Store, all: Kept): boolean {
    if (!store) return false
    try { if (Object.keys(all).length) store.setItem(KEY, JSON.stringify(all)); else store.removeItem(KEY); return true } catch { return false }
  }
  /** False when the device wouldn't keep it: a full store, or none. */
  function keep(store: Store, s: Mine): boolean {
    const all = readAll(store)
    if (s.over) delete all[slotOf(s)]
    else all[slotOf(s)] = { s, versions: Object.fromEntries([...new Set(s.asks.map((a) => a.skill))].map((id) => [id, c.version(id)])) }
    return writeAll(store, all)
  }
  /** A half-done sitting, or null when there's none, or when this version of the app would ask something else. */
  function resume(store: Store, slot: string): Mine | null {
    const x = readAll(store)[slot]
    try {
      if (x?.s?.v !== 1 || x.s.over || !Object.entries(x.versions).every(([id, v]) => c.skillOf(id) && c.version(id) === v)) return null
      if (!x.s.asks.every((a) => c.kindsOf(c.skillOf(a.skill)!).includes(a.kind)) || !x.s.asks[x.s.at] || x.s.went.length !== x.s.at) return null
      return c.fits(problemNow(x.s), x.s.now.answer) ? x.s : null
    } catch { return null }
  }
  const halfDone = (store: Store): string[] => Object.keys(readAll(store)).filter((slot) => resume(store, slot) !== null)

  return { KEY, startLesson, startCheck, startPractice, problemNow, hintsNow, typing, check, hint, showMe, fixed, claimed, comesBack, lastOne, next, keep, resume, halfDone, ready: c.ready }
}
