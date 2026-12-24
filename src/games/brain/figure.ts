// The small drawn figures that Missing piece, Trios and Find the rule use:
// one to three of a shape, drawn one of three ways, with or without a frame.
// Nothing depends on color, and each has a name a screen reader can say.

export type Feature = 'shape' | 'count' | 'fill' | 'frame'
export type Third = 0 | 1 | 2
/** Each feature has three values, 0 to 2. */
export type Figure = Record<Feature, Third>
export const FEATURES: readonly Feature[] = ['shape', 'count', 'fill', 'frame']
export const THIRDS: readonly Third[] = [0, 1, 2]

const SHAPE = ['circle', 'square', 'triangle'], FILL = ['empty', 'striped', 'solid'], FRAME = ['', 'in a frame', 'in a double frame']

/** "2 striped squares in a frame" */
export function sayFigure(f: Figure): string {
  const n = f.count + 1
  return [n, FILL[f.fill], `${SHAPE[f.shape]}${n === 1 ? '' : 's'}`, FRAME[f.frame]].filter(Boolean).join(' ')
}
export const sameFigure = (a: Figure, b: Figure) => FEATURES.every((k) => a[k] === b[k])
export const figureKey = (f: Figure) => FEATURES.map((k) => f[k]).join('')
export const FEATURE_WORDS: Record<Feature, string> = { shape: 'shape', count: 'number of shapes', fill: 'filling', frame: 'frame' }
