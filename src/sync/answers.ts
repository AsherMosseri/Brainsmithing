// Answers to the longer questions in parts, on this device (kept.ts says how).
// Each time through one is an entry of its own, with its questions beside the
// answers, so it can be read long after the question has changed. The log only
// hears that one was finished: never the words, and never how they were marked.

import { KeptStore, type Kept, type Shelf } from './kept.ts'

export interface KeptAnswer extends Kept {
  /** The question's name and a time: "ages.lx3k2j9". */
  id: string
  task: string
  title: string
  asks: readonly string[]
  /** What was written, a part each. */
  text: readonly string[]
  /** The writer's own mark: it's there, not yet, or none so far. */
  marks: readonly (boolean | null)[]
  /** Written again after seeing what earns the point. */
  again: readonly string[]
  stage: 'write' | 'mark' | 'done'
}
const strings = (x: unknown, n: number): string[] => Array.from({ length: n }, (_, i) => String((x as string[] | undefined)?.[i] ?? ''))
function sound(x: KeptAnswer): KeptAnswer {
  const asks = Array.isArray(x.asks) ? x.asks.map(String) : [], n = asks.length
  return {
    id: x.id, task: String(x.task ?? ''), title: String(x.title ?? ''), asks, text: strings(x.text, n), again: strings(x.again, n), at: Number(x.at) || 0,
    marks: Array.from({ length: n }, (_, i) => { const m = x.marks?.[i]; return typeof m === 'boolean' ? m : null }), stage: x.stage === 'mark' || x.stage === 'done' ? x.stage : 'write',
  }
}
const SHELF: Shelf<KeptAnswer> = { name: 'answers', sound }

export type AnswerStore = KeptStore<KeptAnswer>
export const AnswerStore = {
  open: (name = 'brainsmithing-answers', idb?: IDBFactory, channel?: string, wait?: number): Promise<AnswerStore> => KeptStore.open(SHELF, name, idb, channel, wait),
  memory: (): AnswerStore => KeptStore.memory(SHELF),
}
