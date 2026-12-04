// Web Worker: folds a large batch of events off the main thread (a fresh
// device's first download, a backup import, a re-fold after another device
// synced old events). Derived state is plain data, so it crosses back intact.

import { fold, type Derived } from '../engine/fold.ts'
import { createSchedulers } from '../engine/fsrs.ts'
import { GRAPH } from '../subjects/mental/catalog.ts'
import type { Stored } from '../sync/events.ts'

const sch = createSchedulers()

self.onmessage = async (e: MessageEvent<{ id: number; events: Stored[]; from?: Derived }>) => {
  const { id, events, from } = e.data
  try {
    self.postMessage({ id, d: fold(await sch, events, from, GRAPH) })
  } catch (err) {
    self.postMessage({ id, error: err instanceof Error ? err.message : String(err) })
  }
}
