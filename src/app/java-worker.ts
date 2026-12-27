// Web Worker: reads and runs a Java program off the main thread, so a loop with
// no end never holds the page up. The Java reader is in here and nowhere on the
// page (gen/java/whole.ts). What's typed is walked through, never run as JavaScript.

import { check, start, type Check, type Checks, type Outcome } from '../gen/java/whole.ts'

export type Job = { id: number; src: string; checks?: readonly Check[] }
export type Word =
  | { id: number; k: 'began' }
  /** Printed since the last one. */
  | { id: number; k: 'out'; s: string }
  | { id: number; k: 'ran'; outcome: Outcome }
  | { id: number; k: 'checked'; checks: Checks }

/** Printed text goes over in pieces this far apart, in ms. */
const APART = 60

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, src, checks } = e.data, say = (w: Word) => self.postMessage(w), now = () => performance.now()
  say({ id, k: 'began' })
  if (checks) { say({ id, k: 'checked', checks: check(src, checks, { now }) }); return }
  let waiting = '', last = now()
  const onOut = (s: string) => { waiting += s; if (now() - last > APART) { say({ id, k: 'out', s: waiting }); waiting = ''; last = now() } }
  say({ id, k: 'ran', outcome: start(src, { now, onOut }) })
}
