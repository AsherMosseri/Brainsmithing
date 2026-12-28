// What the scratch pad keeps, and for how long. The choices (open, plain paper,
// whether a pen draws) stay on this device. What's drawn is in this page's memory
// alone: one question's at a time, and it goes when the question is gone on from.
// A set whose questions can be gone back to keeps each one's until the set is over.
// This file is in the main one, so it knows nothing of how ink works.

import type { Page } from './paper.ts'

export interface Choices {
  open: boolean
  /** No grid. */
  plain: boolean
  /** A pen has drawn here, and whether a finger may too. */
  pen: boolean
  finger: boolean
}
const KEY = 'brainsmithing.scratch'
const START: Choices = { open: false, plain: false, pen: false, finger: false }
type Kept = Pick<Storage, 'getItem' | 'setItem'>
/** Closed, on a grid, until something else was chosen. */
export function loadChoices(s: Kept | null): Choices {
  try {
    const had = JSON.parse(s?.getItem(KEY) ?? '{}') as Partial<Choices>
    return { open: had.open === true, plain: had.plain === true, pen: had.pen === true, finger: had.finger === true }
  } catch { return START }
}

export class Desk {
  private choices: Choices | null = null
  private readonly sheets = new Map<string, Page>()
  private readonly listeners = new Set<() => void>()
  private readonly where: () => Kept | null
  constructor(where: () => Kept | null) { this.where = where }
  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): Choices => (this.choices ??= loadChoices(this.where()))
  set(to: Partial<Choices>): void {
    this.choices = { ...this.read(), ...to }
    try { this.where()?.setItem(KEY, JSON.stringify(this.choices)) } catch { /* It isn't remembered, and that's all. */ }
    for (const fn of this.listeners) fn()
  }

  /** The page for a question: the one it had, or a clean one. */
  page(of: string, make: () => Page): Page {
    let page = this.sheets.get(of)
    if (!page) { page = make(); this.sheets.set(of, page) }
    return page
  }
  /** Another question is up, so the last one's page goes, open or not. Pages of the same `set` stay: their names begin with its name. */
  turnTo(of: string, set?: string): void { for (const had of this.sheets.keys()) if (had !== of && !(set !== undefined && had.startsWith(`${set}:`))) this.sheets.delete(had) }
  /** Gone on from. */
  clear(): void { this.sheets.clear() }
  /** Whether anything is held, for the tests. */
  get empty(): boolean { return this.sheets.size === 0 }
}
