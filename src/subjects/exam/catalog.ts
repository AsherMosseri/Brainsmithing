// Which longer question is offered next, what an answer starts as, and what the
// log hears of one: only that it was finished, as with a piece of writing.

import type { Derived } from '../../engine/fold.ts'
import { TASK_GROUPS } from '../../gen/exam/tasks/index.ts'
import { logName, type Task } from '../../gen/exam/tasks/kit.ts'
import type { KeptAnswer } from '../../sync/answers.ts'
import type { NewEv } from '../../sync/events.ts'

export const isDone = (d: Derived, t: Task): boolean => d.marks[logName(t)]?.placed !== undefined
export const doneEvent = (d: Derived, t: Task): NewEv => ({ k: 'mk', skill: logName(t), mark: isDone(d, t) ? 'rebuilt' : 'placed' })

/** The order they're offered in: one from each heading in turn. */
export const OFFERED: readonly Task[] = Array.from({ length: Math.max(...TASK_GROUPS.map((g) => g.of.length)) }, (_, i) => TASK_GROUPS.flatMap((g) => g.of.slice(i, i + 1))).flat()

const newest = (a: KeptAnswer, b: KeptAnswer) => b.at - a.at
/** The answer to a question that isn't finished, if there is one. */
export const halfDone = (all: ReadonlyMap<string, KeptAnswer>, t: Task): KeptAnswer | undefined => [...all.values()].filter((x) => x.task === t.id && x.stage !== 'done').sort(newest)[0]
export const finished = (all: ReadonlyMap<string, KeptAnswer>): KeptAnswer[] => [...all.values()].filter((x) => x.stage === 'done').sort(newest)

/** The one to offer: the last one worked on that isn't finished, or else the first that hasn't been done. Null once every one is. */
export function nextTask(d: Derived, all: ReadonlyMap<string, KeptAnswer>): { t: Task; half: KeptAnswer | null } | null {
  const half = OFFERED.flatMap((t) => { const x = halfDone(all, t); return x ? [{ t, half: x }] : [] }).sort((a, b) => newest(a.half, b.half))
  if (half.length) return half[0]
  const t = OFFERED.find((x) => !isDone(d, x))
  return t ? { t, half: null } : null
}

export const blankAnswer = (t: Task, now: number): Omit<KeptAnswer, 'at'> => ({
  id: `${t.id}.${now.toString(36)}`, task: t.id, title: t.title, asks: t.parts.map((p) => p.ask), text: t.parts.map(() => ''), marks: t.parts.map(() => null), again: t.parts.map(() => ''), stage: 'write',
})
export const wrote = (x: Pick<KeptAnswer, 'text'>): boolean => x.text.some((s) => s.trim() !== '')
export const marked = (x: Pick<KeptAnswer, 'marks'>): boolean => x.marks.every((m) => m !== null)
/** "5 of 7 parts". It's the writer's own count, and it's of this question alone. */
export const countSays = (x: Pick<KeptAnswer, 'marks'>): string => `${x.marks.filter((m) => m === true).length} of ${x.marks.length} parts`
/** Everything in it as plain text, to copy: each part, what was written, and what was written again. */
export const asText = (x: KeptAnswer): string => [x.title, ...x.asks.map((q, i) => [`${'ABCDEFG'[i]}. ${q}`, x.text[i].trim() || '(nothing)', ...(x.again[i].trim() ? [`Again: ${x.again[i].trim()}`] : [])].join('\n'))].join('\n\n')
