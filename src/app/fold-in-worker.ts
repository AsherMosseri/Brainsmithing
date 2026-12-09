// The app's FoldMany: one long-lived worker, requests matched by id.

import type { Derived } from '../engine/fold.ts'
import type { Stored } from '../sync/events.ts'
import type { FoldMany } from '../sync/store.ts'

type Reply = { id: number; d?: Derived; error?: string }

/** `primary` must match the main thread's schedulers, so big and small folds schedule alike. */
export function workerFold(primary: '7' | '6'): FoldMany {
  let worker: Worker | null = null
  let next = 0
  const waiting = new Map<number, { resolve: (d: Derived) => void; reject: (e: Error) => void }>()
  return (events: Stored[], from: Derived | undefined) => new Promise<Derived>((resolve, reject) => {
    if (!worker) {
      worker = new Worker(new URL('./fold-worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (e: MessageEvent<Reply>) => {
        const w = waiting.get(e.data.id)
        if (!w) return
        waiting.delete(e.data.id)
        if (e.data.d) w.resolve(e.data.d)
        else w.reject(new Error(e.data.error ?? 'fold failed'))
      }
      worker.onerror = (e) => { for (const w of waiting.values()) w.reject(new Error(e.message)); waiting.clear() }
    }
    const id = next++
    waiting.set(id, { resolve, reject })
    worker.postMessage({ id, events, from, primary })
  })
}
