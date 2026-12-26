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
  /** What's written under those ticks instead, where equal spaces multiply: "1", "100", "10,000". */
  names?: string[]
  points?: { at: number; name?: string }[]
  /** A point at the square root of this whole number, wherever that falls. */
  root?: number
  /** Shaded stretches, left to right: from one tick to another, or on past the end of the line. A circle at an end is filled when its number counts. */
  spans?: { from?: number; to?: number; open?: ('from' | 'to')[] }[]
}

/** A place on a grid: squares across and up from the origin. */
export type At = [number, number]
/** A straight line across the whole grid, given by two crossings it goes through. */
export interface PlaneLine { a: At; b: At; dash?: true; name?: string }
/** How a graph's end is drawn: a filled circle, an open one, or an arrow that carries on past the grid. */
export type End = 'dot' | 'open' | 'on'
/** A graph in straight pieces, through crossings from left to right. A smooth one bends instead, and turns only at the crossings where its points do; its first and last are where it ends, or meets the edge. */
export interface Run { at: At[]; ends: [End, End]; smooth?: true }

/** A coordinate grid, in squares. A square is worth `worth` on each axis (1 when left out). */
export interface Grid {
  kind: 'grid'
  x: [number, number]
  y: [number, number]
  worth?: [number, number]
  /** Squares between the numbers along an axis. */
  every?: [number, number]
  points?: { x: number; y: number; name?: string }[]
  /** The axis across is counted in π: so many squares to one π, in place of `worth`. */
  pi?: number
  /** Names for its axes in place of x and y: the complex plane's are Re and Im. */
  axes?: [string, string]
  /** Numbers along the grid's edges in place of its axes, as when there's a graph on it: points can sit anywhere. */
  frame?: true
  /** A straight line from the origin through this point, on to the edge. */
  through?: [number, number]
  lines?: PlaneLine[]
  /** The part of the grid on these sides of the lines (by place in the list), shaded: where all of them hold. */
  shade?: [number, 'above' | 'below' | 'left' | 'right'][]
  runs?: Run[]
  /** Its straight pieces said in fewer words, for a graph with holes and jumps. */
  brief?: true
  /** The curve y = a(x − h)² + k. */
  curve?: { a: number; h: number; k: number }
  /** Other curves, all in squares from the origin (plots.ts). */
  plots?: Plot[]
  /** Shaded bars side by side, standing on the axis across: where the first starts, how wide each is and how tall, a negative one hanging down. */
  bars?: { from: number; wide: number; tall: number[] }
  /** The part between the first plot and the next, or a line, or with neither the axis across, shaded from one x to another. */
  fill?: At
  /** Trig functions' graphs (turns.ts). */
  waves?: Wave[]
  /** Ovals and hyperbolas. */
  conics?: Conic[]
  /** Arrows for vectors, from one crossing to another, with a name or none. */
  arrows?: [from: At, to: At, name?: string][]
  /** Shapes by their corners, in order around each. A name for each corner, or none. A dashed one isn't filled. */
  shapes?: { at: At[]; names?: string; dash?: true }[]
}

/**
 * A curve by its rule, in squares: a polynomial from its coefficients (highest power first, all over one number);
 * one polynomial over another in lowest terms, with any holes; a·√(x − h) + k, or with a cube root
 * (`left`: √(h − x)); a·b^(x − h) + k; a·log base b of (x − h), + k. Its asymptotes are dashed `lines`.
 */
export type Plot =
  | { f: 'poly'; top: number[]; over?: number }
  | { f: 'ratio'; top: number[]; bottom: number[]; holes?: At[] }
  | { f: 'root'; n: 2 | 3; a: number; h: number; k: number; left?: true }
  | { f: 'exp' | 'log'; a: number; b: number; h: number; k: number }

/** y = a·f(x − h) + k in squares, where `turn` squares take the function once around its circle: a sine's period, and twice a tangent's. */
export interface Wave { f: 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot'; a: number; turn: number; h: number; k: number }
/** An oval about (h, k), a across and b up from its middle; or, with `open`, the hyperbola in the same box that opens that way. */
export interface Conic { h: number; k: number; a: number; b: number; open?: 'across' | 'up' }
/** An angle in a circle of radius 1, from the right side of the x-axis: its label, its point's, a dashed line from there to the x-axis, and the label of the angle left to that axis. */
export interface Turn { kind: 'turn'; deg: number; text?: string; point?: string; drop?: true; near?: string }
/** Rings around a middle, with a spoke every 15°. A point is by its ring and its spoke; a curve is r = a + b·f(nθ), in rings. */
export interface Polar { kind: 'polar'; rings: number; points?: [r: number, spoke: number, name?: string][]; curve?: { a: number; b: number; f: 'sin' | 'cos'; n: number } }

/** A synthetic division's three rows, the number outside, and "" for an empty place. */
export interface Synthetic { kind: 'synthetic'; by: string; top: string[]; mid: string[]; low: string[] }

/** A line between two named places, "AB"; its label ('' for none); and its marks: | for each tick, > for each arrow, - for dashed, n when the label is a number to call the part by, not its size. */
export type FigureSide = [on: string, text?: string, marks?: string]
/** An angle by three places, "BAC": the one at A, the short way round. Its marks: ( for each arc, # for a square corner, n for a number to call it by. */
export type FigureAngle = [on: string, text?: string, marks?: string]
/** Named places with lines, angles and maybe a circle, in any units. Drawn to scale. */
export interface Figure {
  kind: 'figure'
  /** What it is, in the words a screen reader hears first: "Triangle ABC." */
  of: string
  at: Record<string, At>
  sides: FigureSide[]
  angles?: FigureAngle[]
  /** Its center's name and its radius. */
  circle?: [center: string, r: number]
  /** Labels on the circle's edge, each counterclockwise from one place to another. */
  arcs?: [from: string, to: string, text: string][]
  /** The words call every angle by three letters, where one could be taken for a shape's corner. */
  letters?: true
  /** A compass's marks: the place its point stood, how wide it was, and where the arc starts and ends, in degrees counterclockwise from the right. `of` says what they are. */
  swings?: [center: string, r: number, from: number, to: number][]
  /** Places drawn as a dot, such as points along a line; and ends drawn as an arrow, 'AB' at B, where a line or a ray goes on. `of` says both. */
  dots?: string
  tips?: string[]
}

/** Numbers in rows, one under another. */
export interface Table {
  kind: 'table'
  rows: { name: string; cells: string[] }[]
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
  /** The number at the bottom of the side, where a chart of bars or points doesn't start from 0. */
  base?: number
}

/** Dots on a grid that starts at 0, for two things measured together. Places are whole squares. */
export interface Scatter {
  kind: 'scatter'
  /** What's along the bottom, and what's up the side. */
  across: string
  up: string
  /** How many squares each way, and what one is worth. */
  size: At
  worth: At
  dots: At[]
  /** A line of fit, by two crossings it goes through. */
  line?: [At, At]
}
/** Counts sorted two ways: a row and a column for each group, totals included. */
export interface Counts {
  kind: 'counts'
  cols: string[]
  rows: [name: string, ...cells: string[]][]
}
/** One branch of a tree: what happens, its probability ("" for none), and what can happen next. */
export type Branch = [name: string, chance: string, next?: Branch[]]
export interface Tree { kind: 'tree'; of: Branch[] }
/** A normal curve, with a number at the middle and at each of three standard deviations either side. */
export interface Bell {
  kind: 'bell'
  marks: string[]
  /** The shaded part, in standard deviations from the middle; null goes on past the end. */
  shade?: [from: number | null, to: number | null]
}
/** Two overlapping circles in a box: what's only in the first, in both, only in the second, and in neither. */
export interface Venn { kind: 'venn'; names: [string, string]; parts: [string, string, string, string] }
/** A spinner's parts, clockwise from the top: each one's size in degrees and its label. */
export interface Spinner { kind: 'spinner'; parts: [size: number, text: string][]; /** Shaded ones, by place. */ shade?: number[] }
/** One shape inside another, for a point picked at random: a rectangle by its width and height, a circle by its radius. */
export type Shape = ['rectangle', number, number] | ['circle', number]
export interface Target { kind: 'target'; outer: Shape; inner: Shape; shade: 'inside' | 'outside'; unit: string }
/** Rows of Pascal's triangle, the first of them numbered `from`. */
export interface Pascal { kind: 'pascal'; from: number; rows: string[][] }
/** The pictures of chance and data that load with their problems (chance.ts). */
export type ChanceDiagram = Scatter | Counts | Tree | Bell | Venn | Spinner | Target | Pascal

/** A network: named places, wherever they're drawn, and the lines between them. Each line is its two ends, "AB", then its number ('' for none), then whether it's drawn thick. */
export interface Net { kind: 'net'; at: Record<string, At>; lines: [on: string, text?: string, bold?: true][] }

/**
 * A flat pattern to fold up. Equal squares are given by column and row, counted from the top left. Other
 * pieces are given by their corners, and circles by their middle and radius; then `of` says what's there.
 */
export interface Unfold {
  kind: 'unfold'
  of?: string
  squares?: At[]
  /** What's written on each square, '' for nothing. */
  names?: string[]
  /** Places where a square could go, by number from 1, drawn dashed. */
  spare?: At[]
  /** Marked edges: which square, which side of it, and the mark. A number is a name for the edge, not its size. */
  edges?: [square: number, side: 'top' | 'right' | 'bottom' | 'left', text: string][]
  /** Rectangles side by side from the origin: how tall they are, then how wide each one is. */
  row?: number[]
  pieces?: At[][]
  rounds?: [x: number, y: number, r: number][]
  /** A slice of a circle: its point, its radius, and where it starts and ends in degrees. */
  fan?: [x: number, y: number, r: number, from: number, to: number]
  /** Lengths beside a line from one place to another, on its left going that way. */
  sizes?: [from: At, to: At, text: string][]
}
/** Ways a flat cut can go through a solid. */
export type CutWay = 'level' | 'middle' | 'side' | 'slant' | 'corners' | 'tip' | 'six'
/** A solid with a flat cut through it, the cut shaded. Nothing in it is measured. */
export interface Cut { kind: 'cut'; solid: 'cube' | 'box' | 'prism' | 'pyramid' | 'cylinder' | 'cone' | 'sphere'; way: CutWay }
/** A flat shape beside an upright dashed line it turns around: its corners, how far right of the line and how far up, and then part of a circle; or a half circle on the line by its radius. */
export interface Spin {
  kind: 'spin'
  of: string
  at?: At[]
  /** Its curved edge, after the corners: the middle, the radius, and the degrees it runs from and to. */
  curve?: [x: number, y: number, r: number, from: number, to: number]
  half?: number
  sizes?: [from: At, to: At, text: string][]
}
/** Solids unfolded, cut and spun (solids.ts). */
export type SolidDiagram = Unfold | Cut | Spin

export type Diagram = NumberLine | Grid | Tape | Angles | Protractor | Parallels | Triangle | Flat | Combined | Circle | Solid | Chart | Table | Figure | Synthetic | Turn | Polar | Net | SolidDiagram | ChanceDiagram
/** The ones an answer can be marked on. */
export type Markable = NumberLine | Grid
