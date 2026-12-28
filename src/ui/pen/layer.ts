// The ink itself, on a canvas. Lines that are finished are kept on a sheet of
// their own, out of sight, where each is laid exactly once, and what shows is a
// copy of it with the line that's being drawn on top. A line laid twice has
// darker edges than one laid once, so without that a letter would look a little
// thinner after an Undo, or after the window had changed, than when it was drawn.
// Handwriting's paper and the scratch pad's are both drawn with this.

import { ribbon, type InkPad, type InkStroke } from '../../app/ink.ts'

/** How the paper stands: its size in px, how sharp the screen is, px to a unit, a number that changes when the colors do, and how far its first line is from the top, in units. */
export interface Stand { px: number; height: number; ratio: number; unit: number; theme: number; above?: number }

/** A pen line's width, in units, at the everyday size; thinner on big paper and thicker on small, as a real pen would be. */
const nib = (unit: number) => Math.min(13, Math.max(5.5, 2.5 / unit))

export function lay(ctx: CanvasRenderingContext2D, s: InkStroke, unit: number, from = 0, over = true): void {
  ctx.beginPath()
  for (const { corners: c, end: e } of ribbon(s, nib(unit), from, over)) {
    if (c.length) { ctx.moveTo(c[0][0], -c[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(c[i][0], -c[i][1]); ctx.closePath() }
    ctx.moveTo(e.x + e.r, -e.y); ctx.arc(e.x, -e.y, e.r, 0, Math.PI * 2)
  }
  // Every piece is filled by itself in effect: they lie over each other, and none cuts a hole in another.
  ctx.fill('nonzero')
}
/** Ready to draw in units, up being up, in the color of the paper's own ink. */
export function begin(c: HTMLCanvasElement, unit: number, ratio: number, above = 0, color = getComputedStyle(c).color): CanvasRenderingContext2D | null {
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(unit * ratio, 0, 0, unit * ratio, 0, above * unit * ratio)
  ctx.fillStyle = color
  return ctx
}
/** Empty, and as many dots as the screen has there. */
export function clean(c: HTMLCanvasElement, { px, height, ratio }: Pick<Stand, 'px' | 'height' | 'ratio'>): void {
  const w = Math.round(px * ratio), h = Math.round(height * ratio)
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return }
  const ctx = c.getContext('2d')
  if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h) }
}

export class InkLayer {
  private done: HTMLCanvasElement | null = null
  private has: { of: readonly InkStroke[]; at: string } = { of: [], at: '' }
  private readonly make: () => HTMLCanvasElement
  constructor(make: () => HTMLCanvasElement = () => document.createElement('canvas')) { this.make = make }

  /** Everything that's on the paper, as it stands now. */
  show(c: HTMLCanvasElement, pad: Pick<InkPad, 'strokes' | 'live'>, s: Stand): void {
    const { px, height, ratio, unit, theme, above = 0 } = s, was = this.has, now = pad.strokes, at = `${px} ${height} ${ratio} ${unit} ${theme}`, color = getComputedStyle(c).color
    const done = (this.done ??= this.make())
    // One line more, and nothing else has changed: only that one goes on, however full the page is.
    const more = at === was.at && now.length === was.of.length + 1 && now.at(-2) === was.of.at(-1)
    if (at !== was.at || now !== was.of) {
      if (!more) clean(done, s)
      const ctx = begin(done, unit, ratio, above, color)
      if (ctx) for (const line of more ? now.slice(-1) : now) lay(ctx, line, unit)
      this.has = { of: now, at }
    }
    clean(c, s)
    const ctx = c.getContext('2d')
    if (!ctx) return
    if (now.length && done.width && done.height) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(done, 0, 0) }
    if (pad.live) { const live = begin(c, unit, ratio, above, color); if (live) lay(live, pad.live.dabs, unit) }
  }
  /** Lets go of its memory at once: Safari counts every canvas until it's swept up. */
  free(): void { if (this.done) { this.done.width = 0; this.done.height = 0 } this.done = null; this.has = { of: [], at: '' } }
}
