// What going on from a question leaves in the log: the same from a subject's own
// page and from "Go over a few".

import type { NewEv } from '../../sync/events.ts'
import type { EventStore } from '../../sync/store.ts'
import { keepingPaused } from '../session.ts'
import type { Steps } from './steps.ts'

export function keepAnswer(log: Steps, store: EventStore, { events, fix }: { events: readonly NewEv[]; fix?: 'right' | 'report' }): void {
  let ref = ''
  // The mark, if there is one, is on the first of them, the answer.
  log.add(...events.map((ev, i) => async () => { const { id } = await store.record(ev); if (i === 0) ref = id }), ...(fix ? [() => keepingPaused(store, () => store.record({ k: 'fx', ref, fix }))] : []))
}
