// Figures from named places, and shapes on a grid, are drawn and put into words
// by a file that loads with the geometry problems (figure.ts), so they don't
// weigh on starting the app. Nothing shows one before those problems are here.

import type { Sketch, XY } from './sketch.ts'
import type { At, Figure, Grid } from './types.ts'

export interface Kit {
  figure(s: Sketch, d: Figure): void
  figureWords(d: Figure): string
  shapes(s: Sketch, d: Grid, to: (p: At) => XY, small: boolean): void
  shapeWords(d: Grid): string[]
}
let kit: Kit | null = null
export const bringFigures = (k: Kit): void => { kit = k }
export function figures(): Kit {
  if (!kit) throw new Error('the geometry pictures aren’t loaded yet')
  return kit
}
