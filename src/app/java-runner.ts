// Runs a program in the worker, one at a time. The worker stops a program by
// itself when its time is up; Stop, and a clock here in case it can't, end the
// worker and start another.

import { MOST, tooLong } from '../gen/java/limits.ts'
import type { Check, Checks, Outcome } from '../gen/java/whole.ts'
import type { Job, Word } from './java-worker.ts'

export type Result =
  | { k: 'ran'; outcome: Outcome }
  | { k: 'checked'; checks: Checks }
  /** Stop was pressed. */
  | { k: 'halted'; out: string }
  /** The worker didn't start, or fell over. */
  | { k: 'lost' }

export interface WorkerLike {
  postMessage(x: Job): void
  terminate(): void
  onmessage: ((e: MessageEvent<Word>) => void) | null
  onerror: ((e: ErrorEvent) => void) | null
}
/** How long past its own limit a run gets, and how long the worker gets to come up, which is a file to fetch the first time. */
export const GRACE = 1500, START = 20_000

export class JavaRunner {
  private readonly make: () => WorkerLike
  private worker: WorkerLike | null = null
  private n = 0
  private job: { id: number; out: string; ms: number; end: (r: Result) => void; onOut?: (out: string) => void } | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  constructor(make: () => WorkerLike = () => new Worker(new URL('./java-worker.ts', import.meta.url), { type: 'module' }) as unknown as WorkerLike) { this.make = make }

  /** Fetches the reader before it's needed. */
  warm(): void { try { this.up() } catch { /* Said when there's something to run. */ } }
  private up(): WorkerLike {
    if (this.worker) return this.worker
    const w = this.make()
    w.onmessage = (e) => this.heard(e.data)
    w.onerror = () => this.fell(w)
    return this.worker = w
  }
  private kill() { this.worker?.terminate(); this.worker = null }
  /** One that failed while idle is dropped too, so the next run gets a fresh one. */
  private fell(w: WorkerLike) { if (this.worker !== w) return; this.kill(); this.end({ k: 'lost' }) }
  private end(r: Result) { clearTimeout(this.timer); const { job } = this; this.job = null; job?.end(r) }
  private heard(w: Word) {
    const { job } = this
    if (!job || w.id !== job.id) return
    switch (w.k) {
      case 'began': clearTimeout(this.timer); this.timer = setTimeout(() => this.late(), job.ms); return
      case 'out': job.out += w.s; job.onOut?.(job.out); return
      case 'ran': this.end({ k: 'ran', outcome: w.outcome }); return
      case 'checked': this.end({ k: 'checked', checks: w.checks })
    }
  }
  /** The worker should have ended it by now, and hasn't. */
  private late() { const out = this.job?.out ?? ''; this.kill(); this.end({ k: 'ran', outcome: { out, ended: { k: 'stopped', why: 'time', t: { line: null, say: tooLong(MOST.ms) } } } }) }

  get busy(): boolean { return this.job !== null }
  /** Runs it from main, or tries the checks on it. Whatever was going is stopped first. `onOut` hears all that's been printed so far. */
  go(src: string, checks?: readonly Check[], onOut?: (out: string) => void): Promise<Result> {
    this.stop()
    return new Promise((end) => {
      const id = ++this.n
      // Each check has a clock of its own, and the first that runs out ends it.
      this.job = { id, out: '', ms: MOST.ms + GRACE + (checks ? MOST.ms : 0), end, onOut }
      this.timer = setTimeout(() => { this.kill(); this.end({ k: 'lost' }) }, START)
      try { this.up().postMessage({ id, src, ...(checks ? { checks } : {}) }) } catch { this.kill(); this.end({ k: 'lost' }) }
    })
  }
  stop(): void { if (!this.job) return; const { out } = this.job; this.kill(); this.end({ k: 'halted', out }) }
  /** Off the page. */
  close(): void { this.stop(); this.kill() }
}
