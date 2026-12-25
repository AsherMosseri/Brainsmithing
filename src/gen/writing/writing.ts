// Writing tasks. The ones a session can hold are one file; the longer ones,
// which only "Write something" opens, another. Neither is fetched until it's
// asked for, and nothing written ever comes near them.

import type { Task } from './kit.ts'

type Shelf = 'session' | 'longer'
const shelves: Record<Shelf, readonly Task[] | null> = { session: null, longer: null }
const loading: Record<Shelf, Promise<void> | null> = { session: null, longer: null }
let byId: ReadonlyMap<string, Task> = new Map()

/** Fetches a shelf once; a failed try can be made again. */
function load(shelf: Shelf, fetch: () => Promise<{ TASKS: readonly Task[] }>): Promise<void> {
  loading[shelf] ??= fetch().then(
    (m) => { shelves[shelf] = m.TASKS; byId = new Map([...byId, ...m.TASKS.map((t) => [t.id, t] as const)]) },
    (e: unknown) => { loading[shelf] = null; throw e },
  )
  return loading[shelf]
}
/** The tasks of one to about a hundred words. */
export const loadWriting = (): Promise<void> => load('session', () => import('./bank/session.ts'))
export const writingLoaded = (): boolean => shelves.session !== null
/** Every task, the longer ones too. */
export const loadAllWriting = (): Promise<void> => Promise.all([loadWriting(), load('longer', () => import('./bank/longer.ts'))]).then(() => undefined)
export const allWritingLoaded = (): boolean => writingLoaded() && shelves.longer !== null

/** Every task that's been fetched, in the order they come up. */
export function allTasks(): readonly Task[] {
  if (!shelves.session) throw new Error('the writing tasks aren’t loaded yet')
  return [...shelves.session, ...(shelves.longer ?? [])]
}
export const findTask = (id: string): Task | undefined => byId.get(id)

/** Bump a task's version when its words change. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const taskVersion = (id: string): number => VERSIONS[id] ?? 1
