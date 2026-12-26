// The figures that the proofs are about. Each one's words say what an eye
// takes from the picture and a proof may use: what's on what, what crosses
// where, and which side things are on. Nothing else about it is said or drawn
// unless it's marked.

import type { FigureAngle, FigureSide } from '../../../../diagram/types.ts'
import type { Figure } from './kit.ts'

type Places = Record<string, [number, number]>
export interface Base { of: string; at: Places; sides: readonly string[] }
export const BASES = {
  kite: { of: 'Shape ABCD, with AC drawn.', at: { A: [0, 0], B: [3, 2.6], C: [9, 0], D: [3, -2.6] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC'] },
  /** A kite whose corners at B and D are square. */
  squareKite: { of: 'Shape ABCD, with AC drawn.', at: { A: [0, 0], B: [1.8, 3.6], C: [9, 0], D: [1.8, -3.6] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC'] },
  kiteCross: { of: 'Shape ABCD. AC and BD cross at E.', at: { A: [0, 0], B: [3, 2.8], C: [9, 0], D: [3, -2.8], E: [3, 0] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'] },
  bow: { of: 'AC and BD cross at E. AB and DC are drawn.', at: { A: [-4, 2.4], B: [2.4, 2.4], C: [4, -2.4], D: [-2.4, -2.4], E: [0, 0] }, sides: ['AC', 'BD', 'AB', 'DC'] },
  tent: { of: 'Triangle ABC, with D on BC. AD is drawn.', at: { A: [0, 5.4], B: [-3.6, 0], C: [3.6, 0], D: [0, 0] }, sides: ['AB', 'AC', 'BC', 'AD'] },
  crossed: { of: 'Triangle ABC, with D on AB and E on AC. BE and CD are drawn.', at: { A: [0, 6], B: [-3.8, 0], C: [3.8, 0], D: [-1.9, 3], E: [1.9, 3] }, sides: ['AB', 'AC', 'BC', 'BE', 'CD'] },
  post: { of: 'Triangle ABD, with C on AB. CD is drawn.', at: { A: [-4, 0], B: [4, 0], C: [0, 0], D: [0, 4.4] }, sides: ['AB', 'AD', 'BD', 'CD'] },
  wedge: { of: 'Shape ABDC, with AD drawn.', at: { A: [0, 0], B: [6.4, -2.6], D: [7.46, 0], C: [6.4, 2.6] }, sides: ['AB', 'BD', 'DC', 'CA', 'AD'] },
  top: { of: 'D, A and E are on one line, in that order. ABC is a triangle. C and D are on opposite sides of AB, and B and E are on opposite sides of AC.', at: { D: [-4.4, 4.4], A: [0, 4.4], E: [4.4, 4.4], B: [-2.8, 0], C: [3.8, 0] }, sides: ['DE', 'AB', 'AC', 'BC'] },
  slide: { of: 'B, E, C and F are on one line, in that order. ABC and DEF are triangles, with A and D on the same side of BF.', at: { B: [0, 0], E: [3.4, 0], C: [6, 0], F: [9.4, 0], A: [1.6, 4.4], D: [5, 4.4] }, sides: ['BF', 'AB', 'AC', 'DE', 'DF'] },
  wide: { of: 'D, B, C and E are on one line, in that order. ABC is a triangle. AD and AE are drawn.', at: { D: [-5.4, 0], B: [-2.2, 0], C: [2.2, 0], E: [5.4, 0], A: [0, 4.8] }, sides: ['DE', 'AB', 'AC', 'AD', 'AE'] },
  cross: { of: 'AB and CD cross at E.', at: { A: [-4.6, 1.8], B: [4.6, -1.8], C: [-3.4, -2.6], D: [3.4, 2.6], E: [0, 0] }, sides: ['AB', 'CD'] },
  outside: { of: 'B, C and D are on one line, in that order. ABC is a triangle.', at: { B: [0, 0], C: [5, 0], D: [8.6, 0], A: [2, 4] }, sides: ['BD', 'AB', 'AC'] },
  lean: { of: 'Shape ABCD, with AC drawn.', at: { A: [0, 0], B: [7, 0], C: [9, 4], D: [2, 4] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC'] },
  leanCross: { of: 'Shape ABCD. AC and BD cross at E.', at: { A: [0, 0], B: [7, 0], C: [9, 4.4], D: [2, 4.4], E: [4.5, 2.2] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'] },
  door: { of: 'Shape ABCD, with AC and BD drawn.', at: { A: [0, 0], B: [7, 0], C: [7, 4.4], D: [0, 4.4] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'] },
  diamond: { of: 'Shape ABCD. AC and BD cross at E.', at: { A: [-4.6, 0], B: [0, -2.9], C: [4.6, 0], D: [0, 2.9], E: [0, 0] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'] },
  halves: { of: 'Shape ABCD, with E on AB and F on CD. AF and CE are drawn.', at: { A: [0, 0], B: [8, 0], C: [10, 4.4], D: [2, 4.4], E: [4, 0], F: [6, 4.4] }, sides: ['AB', 'BC', 'CD', 'DA', 'AF', 'CE'] },
  feet: { of: 'Shape ABCD, with AC drawn. E and F are on AC. BE and DF are drawn.', at: { A: [0, 0], B: [9, 0], C: [10, 5], D: [1, 5], E: [7.2, 3.6], F: [2.8, 1.4] }, sides: ['AB', 'BC', 'CD', 'DA', 'AC', 'BE', 'DF'] },
} as const satisfies Record<string, Base>
export type BaseName = keyof typeof BASES

const same = (a: string, b: string) => a === b || a === [...b].reverse().join('')
/** One of them with marks on some of its sides and angles: "AB |", "BAC (", "ADB #", "AB >". A side that isn't there is added. */
export function fig(name: BaseName, ...marks: readonly string[]): Figure {
  const base: Base = BASES[name], put = marks.map((m) => m.split(' ') as [string, string, string?]), on = put.filter(([k]) => k.length === 2), angles = put.filter(([k]) => k.length === 3)
  const sides: FigureSide[] = base.sides.map((s) => { const m = on.find(([k]) => same(k, s)); return m ? [s, m[2] ?? '', m[1]] : [s] })
  return { kind: 'figure', of: base.of, at: Object.fromEntries(Object.entries(base.at).map(([k, [x, y]]) => [k, [x, y]])), sides: [...sides, ...on.filter(([k]) => !base.sides.some((s) => same(k, s))).map(([k, m, t]): FigureSide => [k, t ?? '', m])], ...(angles.length ? { angles: angles.map(([k, m, t]): FigureAngle => [k, t ?? '', m]) } : {}) }
}
