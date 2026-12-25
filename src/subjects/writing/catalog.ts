// Writing as the planner sees it: which tasks have been written, how long the
// next should be, and which is next. It reads the log alone, so a day can be
// planned before the tasks are fetched: a task's length and kind are in its
// name ("wr.2.note.two-more-days").
//
// A task's life: "started" with the first words, "placed" when a piece is
// finished, and not offered again until every one of its length has been
// written ("rebuilt" when that happens). Nothing here is ever scored: there's no
// answer event, no estimate and no card, so nothing about how good a piece is
// can be claimed anywhere.

import type { Derived } from '../../engine/fold.ts'
import type { Slot } from '../../engine/session.ts'
import type { Kind, Size } from '../../gen/writing/kit.ts'
import { allTasks, findTask, writingLoaded } from '../../gen/writing/writing.ts'

export type { Kind, Size }
export const WRITING = 'wr'
/** Its mark keeps the days English's turn went to grammar, for as long as writing is on. */
export const GRAMMAR_TURN = 'wr.grammar'
export const isWriting = (id: string): boolean => id === WRITING || id.startsWith('wr.')
const NAME = /^wr\.([1-5])\.([a-z]+)\.[a-z0-9-]+$/
export const isTask = (id: string): boolean => NAME.test(id)
export const sizeOf = (id: string): Size => Number(NAME.exec(id)![1]) as Size
export const kindOf = (id: string): Kind => NAME.exec(id)![2] as Kind

/** How many tasks there are of each length (checked by a test), so a plan knows when they've run out without fetching them. */
export const TASK_COUNT: Readonly<Record<Size, number>> = { 1: 15, 2: 18, 3: 15, 4: 8, 5: 5 }

export const KIND_TITLES: Readonly<Record<Kind, string>> = {
  say: 'Say it in one sentence', join: 'Join sentences', cut: 'Cut the extra words', draw: 'Describe it so someone could draw it', how: 'Explain how it works', sum: 'Sum it up',
  claim: 'Make a claim and back it up', other: 'Answer the other side', compare: 'Compare two things', tell: 'Tell what happened', note: 'Messages for real life', pitch: 'Win someone over', fix: 'Fix a draft',
}
export const SIZE_TITLES: Readonly<Record<Size, string>> = { 1: 'A sentence or two', 2: 'A short paragraph', 3: 'A paragraph or two', 4: 'About half a page', 5: 'About a page' }
export const titleWriting = (id: string): string | undefined => !isWriting(id) ? undefined : isTask(id) ? findTask(id)?.title ?? 'Writing' : 'Writing'

/** The lengths a session has room for. The rest are opened from "Write something". */
export type SessionSize = 1 | 2
/** About how long one takes, reading, writing and looking it over, in seconds: at some 15 words a minute, which is thinking and typing together. A guess until there are real ones. */
export const WRITE_S: Readonly<Record<SessionSize, number>> = { 1: 210, 2: 480 }
/** Study days before a task may come around again, once every one of its length has been written. */
export const AGAIN_DAYS = 90
/** Pieces finished at a length, or a longer one, before the next length is suggested. */
export const STEP_UP = 3

const marks = (d: Derived, id: string) => d.marks[id] ?? {}
/** The study day a task was last finished. */
export const lastDone = (d: Derived, id: string): number | undefined => marks(d, id).rebuilt ?? marks(d, id).placed
/** Tasks written, in the order they were. */
export const finished = (d: Derived): string[] => Object.keys(d.marks).filter((id) => isTask(id) && d.marks[id].placed !== undefined).sort((a, b) => d.marks[a].placed! - d.marks[b].placed! || (a < b ? -1 : 1))
/** Whether a piece has been finished today, in a session or outside one. */
export const wroteToday = (d: Derived, today: number): boolean => finished(d).some((id) => lastDone(d, id) === today)

/** The length to suggest: one longer after every three pieces, from how many were finished and nothing else. */
export function levelNow(d: Derived): Size {
  let at: Size = 1, n = 0
  for (const id of finished(d)) {
    if (sizeOf(id) < at) continue
    if (++n >= STEP_UP && at < 5) { at = (at + 1) as Size; n = 0 }
  }
  return at
}

/** Whether there's a task of this length to write: a new one, or one from long enough ago once they've all been written. */
export function anyLeft(d: Derived, today: number, size: Size): boolean {
  const done = finished(d).filter((id) => sizeOf(id) === size)
  return done.length < TASK_COUNT[size] || done.some((id) => today - lastDone(d, id)! >= AGAIN_DAYS)
}
/**
 * The next task of a length: one with a draft on this device, then the unwritten in
 * the bank's order, then one begun on some other device, then any put aside. Once
 * all are written, the one from longest ago. Needs the tasks.
 */
export function nextTask(d: Derived, today: number, size: Size, drafted: readonly string[] = [], not: readonly string[] = []): string | null {
  const all = allTasks().filter((t) => t.size === size && !not.includes(t.id)).map((t) => t.id)
  const going = all.find((id) => drafted.includes(id))
  if (going) return going
  const rank = (id: string) => (marks(d, id).stops ? 2 : marks(d, id).started !== undefined ? 1 : 0)
  const fresh = all.filter((id) => marks(d, id).placed === undefined).sort((a, b) => rank(a) - rank(b))
  if (fresh.length) return fresh[0]
  return all.filter((id) => today - lastDone(d, id)! >= AGAIN_DAYS).sort((a, b) => lastDone(d, a)! - lastDone(d, b)!)[0] ?? null
}
/** A session's writing: one task. */
export function writingSlots(d: Derived, today: number, size: SessionSize, drafted?: readonly string[]): Slot[] {
  const id = writingLoaded() ? nextTask(d, today, size, drafted) : null
  return id ? [{ tech: id, role: 'practice' }] : []
}

// ---------- "Write something" ----------

/** What there is to pick from: one to suggest, at the length things have got to, and each length's unwritten tasks. Those with a draft here are apart, on top. */
export function taskShelf(d: Derived, today: number, drafted: readonly string[]): { suggested: string | null; shelves: { size: Size; ids: string[] }[] } {
  const open = (size: Size) => {
    const own = allTasks().filter((t) => t.size === size && !drafted.includes(t.id)).map((t) => t.id), fresh = own.filter((id) => marks(d, id).placed === undefined)
    // Nothing comes around again until every one of its length has been written.
    return fresh.length ? fresh : own.filter((id) => lastDone(d, id) !== today)
  }
  const level = levelNow(d)
  return { suggested: nextTask(d, today, level, [], drafted), shelves: ([1, 2, 3, 4, 5] as const).map((size) => ({ size, ids: open(size) })) }
}

/** Whether this version of the app has a task (always, while they aren't there to ask). */
export const knownTask = (id: string): boolean => !isTask(id) || !writingLoaded() || findTask(id) !== undefined || sizeOf(id) > 2
