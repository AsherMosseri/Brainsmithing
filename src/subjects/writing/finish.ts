// Finishing a piece: what the log hears about it, from a session or from
// "Write something". The words themselves go to the piece store, never the log.

import { studyDay } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { startingText, wordCount, type Task } from '../../gen/writing/kit.ts'
import type { NewEv } from '../../sync/events.ts'
import { MAX_CHARS, written } from '../../sync/pieces.ts'
import type { EventStore } from '../../sync/store.ts'
import { lastDone } from './catalog.ts'

/** Characters past what a piece can hold; 0 or less when it fits. */
export const over = (text: string): number => text.length - MAX_CHARS
/** Whether there's something to look over: words of the writer's own, no longer than a piece can be. `again`: a second version can be anything; with nothing new in it, the first is what's kept. */
export const canGoOn = (task: Task, text: string, again = false): boolean => over(text) <= 0 && (again || (wordCount(text) > 0 && text.trim() !== startingText(task).trim()))

/** The first words of a task that hasn't been begun or written before. */
export const beganEvents = (d: Derived, task: string): NewEv[] => (d.marks[task]?.started === undefined ? [{ k: 'mk', skill: task, mark: 'started' }] : [])
/** A finished piece: which task, which submission, how many words. */
export const finishedEvent = (d: Derived, task: string, piece: { of: string; words: number }): NewEv => ({ k: 'mk', skill: task, mark: d.marks[task]?.placed === undefined ? 'placed' : 'rebuilt', sub: piece.of, w: piece.words })

/**
 * At launch: a piece deleted elsewhere is removed, and a piece this device kept just
 * before the app closed, without telling the log, is told now.
 */
export async function settleWriting(store: EventStore): Promise<void> {
  const { pieces } = store
  if (!pieces) return
  await pieces.sweep()
  for (const { of, task, t, versions } of written(pieces.pieces).reverse()) {
    // The log is told moments after a piece is kept, so a mark from days before is about an earlier one. A day either way may be a time zone.
    const told = lastDone(store.derived, task)
    if (of.startsWith(`${store.writer}_`) && (told === undefined || told < studyDay(new Date(t)) - 1)) await store.record(finishedEvent(store.derived, task, { of, words: versions.at(-1)!.words }))
  }
}
