// Figures from named places, and shapes on a grid, are drawn and put into words
// by a file that loads with the geometry problems (figure.ts), and scatter plots,
// trees, spinners and the like by one that loads with the problems about chance
// (chance.ts), so they don't weigh on starting the app. Nothing shows one before
// those problems are here.

import type { Sketch, XY } from './sketch.ts'
import type { At, ChanceDiagram, Figure, Grid, Net, Polar, SolidDiagram, Synthetic, Turn } from './types.ts'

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

export interface ChanceKit { draw(s: Sketch, d: ChanceDiagram): void; words(d: ChanceDiagram): string }
let chance: ChanceKit | null = null
export const bringChance = (k: ChanceKit): void => { chance = k }
export function chanceKit(): ChanceKit {
  if (!chance) throw new Error('the pictures of chance and data aren’t loaded yet')
  return chance
}

/** Networks (nets.ts). */
export interface NetKit { draw(s: Sketch, d: Net): void; words(d: Net): string }
let nets: NetKit | null = null
export const bringNets = (k: NetKit): void => { nets = k }
export function netKit(): NetKit {
  if (!nets) throw new Error('the networks aren’t loaded yet')
  return nets
}

/** Curves by their rules, and synthetic division's rows (plots.ts). */
export interface PlotKit {
  /** What's shaded under the curves. */
  under(s: Sketch, d: Grid, to: (p: At) => XY): void
  draw(s: Sketch, d: Grid, to: (p: At) => XY, small: boolean): void
  words(d: Grid, place: (p: At) => string): string[]
  layout(s: Sketch, d: Synthetic): void
  layoutWords(d: Synthetic): string
}
let plots: PlotKit | null = null
export const bringPlots = (k: PlotKit): void => { plots = k }
export function plotKit(): PlotKit {
  if (!plots) throw new Error('the curves aren’t loaded yet')
  return plots
}

/** Trig functions' graphs, vectors, conics, an angle in a circle and polar grids (turns.ts). */
export interface TurnKit {
  draw(s: Sketch, d: Grid, to: (p: At) => XY, small: boolean): void
  words(d: Grid, place: (p: At) => string): string[]
  turn(s: Sketch, d: Turn | Polar): void
  turnWords(d: Turn | Polar): string
}
let turns: TurnKit | null = null
export const bringTurns = (k: TurnKit): void => { turns = k }
export function turnKit(): TurnKit {
  if (!turns) throw new Error('the pictures of trigonometry aren’t loaded yet')
  return turns
}

/** Solids unfolded, cut and spun (solids.ts). */
export interface SolidKit { draw(s: Sketch, d: SolidDiagram): void; words(d: SolidDiagram): string }
let solids: SolidKit | null = null
export const bringSolids = (k: SolidKit): void => { solids = k }
export function solidKit(): SolidKit {
  if (!solids) throw new Error('the pictures of folding and cutting aren’t loaded yet')
  return solids
}
