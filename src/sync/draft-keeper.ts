// Keeps one draft on this device as it's typed. Every change is saved at once:
// no timer to wait out, and nothing left to do when the app is closed or the
// phone is locked. The database takes the saves in order, so the newest is what
// stays.

import type { Draft, PieceStore } from './pieces.ts'

export type DraftPatch = Partial<Pick<Draft, 'text' | 'first' | 'stage' | 'ticks'>>
type Drafts = Pick<PieceStore, 'drafts' | 'keepDraft' | 'freshDraft' | 'dropDraft' | 'unsaved' | 'save'>
type Kept = Awaited<ReturnType<PieceStore['save']>>

export class DraftKeeper {
  draft: Draft
  /** The device didn't take the newest save. */
  failed: boolean
  /** It's a finished piece now, and there's no draft any more. */
  kept = false
  private store: Drafts
  private start: string
  private changed: () => void
  private last: Promise<void> = Promise.resolve()
  private finishing: Promise<Kept> | null = null
  private waiting = 0
  private n = 0

  /** `start` is what the page holds before anything is typed (a draft to fix), which isn't worth keeping by itself. */
  constructor(store: Drafts, task: string, start: string, changed: () => void) {
    this.store = store
    this.start = start
    this.changed = changed
    this.draft = store.drafts.get(task) ?? { task, text: start, stage: 'write', ticks: [], at: 0 }
    // Left before the device would take it: still only in memory.
    this.failed = store.unsaved(task)
  }

  change(patch: DraftPatch, now = Date.now()): void {
    if (this.kept) return
    // Always later than the last, so another window can tell which is newer even in the same millisecond.
    this.draft = { ...this.draft, ...patch, at: Math.max(now, this.draft.at + 1) }
    this.save()
    this.changed()
  }
  private save(): void {
    const d = this.draft, n = ++this.n, empty = d.first === undefined && (!d.text.trim() || d.text === this.start)
    this.waiting++
    this.last = (empty ? this.store.dropDraft(d.task) : this.store.keepDraft(d)).then(() => false, () => true).then((failed) => {
      this.waiting--
      // Only the newest save says whether what's on the page is kept.
      if (n === this.n && failed !== this.failed) { this.failed = failed; this.changed() }
    })
  }
  /** Resolves once everything typed so far is saved, or couldn't be. */
  settled(): Promise<void> { return this.last }

  /** Keeps it as a finished piece: once, however often it's asked, and from then on nothing here saves a draft of it. Rejects when the device won't keep it; the draft goes on then. */
  finish(writer: string, about: Parameters<PieceStore['save']>[1], versions: Parameters<PieceStore['save']>[2]): Promise<Kept> {
    this.finishing ??= this.last.then(() => this.store.save(writer, about, versions)).then((x) => { this.kept = true; this.failed = false; return x }, (e: unknown) => { this.finishing = null; throw e })
    return this.finishing
  }

  /** Back in this window: take the draft up from wherever it got to in another one, or try again what wouldn't save. */
  async back(): Promise<void> {
    if (this.finishing) return
    if (this.failed) { this.save(); return this.last }
    const had = this.draft, d = await this.store.freshDraft(had.task).catch(() => undefined)
    if (d && d.at > this.draft.at && this.draft === had && !this.waiting && !this.finishing) { this.draft = d; this.changed() }
  }
}
