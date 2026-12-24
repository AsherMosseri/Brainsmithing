// What a diagram shows, as plain data small enough to travel with a problem.
// Each kind says what is there (a triangle with these angles, a bar chart with
// these bars), never where on the screen: kinds.ts draws it to scale from the
// real numbers and puts the same thing into words. A label is the text as
// shown; "?" marks what the question asks for, and null leaves a part unlabeled.

export type Text = string | null

/** A number line. Positions are whole ticks; a tick is worth `tick[0]/tick[1]`. */
export interface NumberLine {
  kind: 'line'
  from: number
  to: number
  tick: [number, number]
  /** Write its numbers as decimals, not fractions. */
  decimal?: true
  /** Ticks with their number written under them. */
  show: number[]
  points?: { at: number; name?: string }[]
  /** A point at the square root of this whole number, wherever that falls. */
  root?: number
}

/** A coordinate grid, in squares. A square is worth `worth` on each axis (1 when left out). */
export interface Grid {
  kind: 'grid'
  x: [number, number]
  y: [number, number]
  worth?: [number, number]
  /** Squares between the numbers along an axis. */
  every?: [number, number]
  points?: { x: number; y: number; name?: string }[]
  /** A straight line from the origin through this point, on to the edge. */
  through?: [number, number]
}

/** Bars cut into equal boxes, for fractions of an amount and for ratios. */
export interface Tape {
  kind: 'tape'
  rows: { name?: string; boxes: number; shaded?: number; /** What the whole row is worth. */ whole?: string; /** What the shaded boxes are worth together. */ part?: string }[]
  /** What the rows come to together, or how much longer the longer one is. */
  total?: string
  more?: string
}

/** Angles side by side around one point, counterclockwise from `start` degrees. */
export interface Angles {
  kind: 'angles'
  /** What they make together: a right angle, a straight line, two straight lines crossing, a full turn, or nothing in particular. */
  make: 'right' | 'straight' | 'cross' | 'around' | 'open'
  start: number
  sizes: number[]
  texts: Text[]
}

/** An angle over a protractor's scale. */
export interface Protractor {
  kind: 'protractor'
  /** Where its two sides cross the scale, in degrees. */
  sides: [number, number]
}

export type Corner = 'above left' | 'above right' | 'below left' | 'below right'
/** Two parallel lines crossed by a third. */
export interface Parallels {
  kind: 'parallels'
  /** The crossing line's direction, in degrees from the parallel lines. */
  slant: number
  marks: { line: 'top' | 'bottom'; corner: Corner; text: string }[]
}

/** A triangle drawn from its angles, counterclockwise from the bottom left. */
export interface Triangle {
  kind: 'triangle'
  angles: [number, number, number]
  texts: [Text, Text, Text]
  /** The base carried on past the bottom right corner, and the outside angle there. */
  outside?: string
}

/** One flat shape and the lengths that matter for its area. */
export interface Flat {
  kind: 'flat'
  shape: 'rectangle' | 'parallelogram' | 'triangle' | 'trapezoid'
  base: number
  height: number
  /** How far the top (or the top corner) sits to the right of the base's left end. */
  lean: number
  /** The top side's length, for a trapezoid. */
  top?: number
  texts: { base: string; height: string; top?: string; side?: string }
}

/** A shape put together from simpler ones. Lengths are the outside ones. */
export interface Combined {
  kind: 'combined'
  /** L: a rectangle with a corner cut away. roof: a triangle on a rectangle. hole: a rectangle out of a rectangle. cap: a half circle on a rectangle's right side. */
  form: 'L' | 'roof' | 'hole' | 'cap'
  w: number
  h: number
  /** The cut corner, the hole, or the roof's height (b); unused for a cap. */
  a?: number
  b?: number
  unit: string
}

export interface Circle {
  kind: 'circle'
  r: number
  /** The radius or the diameter, drawn and labeled. */
  radius?: string
  diameter?: string
  /** A slice of the circle, shaded: its angle, and its label. */
  slice?: number
  angle?: string
  /** Label on the slice's curved edge. */
  arc?: string
}

export interface Solid {
  kind: 'solid'
  /** wedge: a prism with a right triangle at each end. */
  form: 'box' | 'wedge' | 'cylinder' | 'pyramid' | 'cone' | 'sphere' | 'hemisphere'
  /** Across, up and back; for round ones, the radius and the height. */
  w: number
  h: number
  d?: number
  texts: { w?: string; h?: string; d?: string; r?: string; slant?: string }
}

export interface Chart {
  kind: 'chart'
  form: 'bars' | 'trend' | 'dots' | 'histogram' | 'box'
  /** What is counted or measured. */
  title: string
  /** Names under the bars or points; for dots, the numbers along the line; for a histogram, the edges of its bars; for a box plot, the numbers on its scale. */
  along: string[]
  /** One value for each bar, point, stack of dots, or the five numbers of a box plot. */
  values: number[]
  /** Between the numbers up the side. */
  step?: number
}

export type Diagram = NumberLine | Grid | Tape | Angles | Protractor | Parallels | Triangle | Flat | Combined | Circle | Solid | Chart
/** The ones an answer can be marked on. */
export type Markable = NumberLine | Grid
