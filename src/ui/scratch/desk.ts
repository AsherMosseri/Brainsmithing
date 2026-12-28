// What the scratch pad keeps, and for how long. The choices (open, plain paper,
// whether a pen draws) stay on this device. What's drawn is in this page's memory
// alone: one question's at a time, and it goes when the question is gone on from.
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
  private sheet: { of: string; page: Page } | null = null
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
    if (this.sheet?.of !== of) this.sheet = { of, page: make() }
    return this.sheet.page
  }
  /** Another question is up, so the last one's page goes, open or not. */
  turnTo(of: string): void { if (this.sheet && this.sheet.of !== of) this.sheet = null }
  /** Gone on from. */
  clear(): void { this.sheet = null }
  /** Whether anything is held, for the tests. */
  get empty(): boolean { return this.sheet === null }
}
