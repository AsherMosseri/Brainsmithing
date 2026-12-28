// One question's scratch paper, and its measures. Ink is kept in Handwriting's
// units, at the size its everyday paper has, so a line is as thick here as it is
// there.

import { InkPad } from '../../app/ink.ts'

/** px to a unit, where there's room. */
export const UNIT = 0.29
/** A square of the grid, in units: 6 mm or so on an iPad. */
export const SQUARE = 100
/** What "More room" adds, in px, and how often it can. */
export const ROOM = 220, MOST = 6
/** How far the eraser reaches, in px: a fingertip is wider than a pen. */
export const reachFor = (coarse: boolean): number => (coarse ? 14 : 9)

const between = (least: number, x: number, most: number) => Math.round(Math.max(least, Math.min(most, x)))
/**
 * How tall clean paper is, in px. On a wide screen it's what the keypad under it
 * leaves of the window. In one column it's about a third of the window, so that
 * the question, the paper and the keys are near each other.
 */
export const startFor = (tall: number, { wide, keys }: { wide: boolean; keys: boolean }): number => (wide ? between(220, tall - (keys ? 520 : 290), 560) : between(190, tall * 0.34, 420))

/** px to a unit on paper that's `px` wide now and was `was` units wide when it was drawn on: smaller if it has to be, so that nothing's cut off, and never bigger. */
export const unitFor = (px: number, was: number): number => Math.min(UNIT, was ? px / was : Infinity)
/** And its height, in px: never less than what was drawn on, and what's been added since (`had` strips were there already) comes after that. A hair less, or dividing by the unit and back would add a px at a stroke. */
export const heightFor = (start: number, rooms: number, unit: number, was: number, had = rooms): number => Math.ceil(Math.max(start + rooms * ROOM, was * unit + (rooms - had) * ROOM) - 1e-6)
/** Where a press is, up being up as in Handwriting, and 0 the paper's top. */
export const placeOn = (x: number, y: number, unit: number) => ({ x: x / unit, y: -y / unit })

/** A question's page: its ink, how often it was made longer, and how big it was when it was drawn on, in units. */
export class Page {
  readonly pad: InkPad
  rooms = 0
  wide = 0
  tall = 0
  /** How many strips it had when it was that tall. */
  had = 0
  constructor(who: { pen: boolean; finger: boolean }) { this.pad = new InkPad(who) }
  /** Back on the screen: a pen may have been seen on another page since. */
  met(who: { pen: boolean; finger: boolean }): this { this.pad.pen = who.pen; this.pad.finger = who.finger; return this }
  /** Something was drawn, or taken away, on paper this big. It only ever grows, until the page is clean again. */
  drawn(px: number, height: number, unit: number): void {
    if (!this.pad.strokes.length) { this.wide = 0; this.tall = 0; this.had = 0; return }
    if (!unit) return
    this.wide = Math.max(this.wide, px / unit)
    if (height / unit >= this.tall) { this.tall = height / unit; this.had = this.rooms }
  }
  /** Another strip of paper. False once there's plenty. */
  longer(): boolean { if (this.rooms >= MOST) return false; this.rooms++; return true }
}
