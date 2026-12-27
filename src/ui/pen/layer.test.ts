// What's on the canvas, told by what was laid on it: each line once, however
// it came to be there, so that nothing looks thinner after an Undo.

import { beforeEach, expect, it, vi } from 'vitest'
import { InkPad, type InkStroke, type PenEvent } from '../../app/ink.ts'
import { begin, InkLayer, lay, type Stand } from './layer.ts'

/** A canvas that keeps a list of what was filled on it instead of dots. */
class Sheet {
  ink: string[] = []; path = ''; to = ''; private w = 300; private h = 150
  fillStyle = ''
  get width() { return this.w } set width(x: number) { this.w = x; this.ink = [] }
  get height() { return this.h } set height(x: number) { this.h = x; this.ink = [] }
  getContext() { return this }
  setTransform(...m: number[]) { this.to = m.join(' ') }
  clearRect() { this.ink = [] }
  beginPath() { this.path = '' }
  moveTo(...p: number[]) { this.path += `M${p.join(' ')}` } lineTo(...p: number[]) { this.path += `L${p.join(' ')}` } closePath() { this.path += 'Z' } arc(...p: number[]) { this.path += `A${p.join(' ')}` }
  fill() { this.ink = [...this.ink, `${this.fillStyle} ${this.to} ${this.path}`] }
  drawImage(from: Sheet) { this.ink = [...this.ink, ...from.ink] }
}
const canvas = (s: Sheet) => s as unknown as HTMLCanvasElement
const line = (x: number): InkStroke => Array.from({ length: 12 }, (_, i) => [x + i, 100 - 8 * i, 0.5] as const)
const AT: Stand = { px: 288, height: 152, ratio: 2, unit: 0.46, theme: 0 }
let paper: Sheet, layer: InkLayer
beforeEach(() => { vi.stubGlobal('getComputedStyle', () => ({ color: 'ink' })); paper = new Sheet(); layer = new InkLayer(() => canvas(new Sheet())) })
/** Written as the page does it: bit by bit onto the paper, and then as it stands. */
function write(pad: InkPad, dabs: InkStroke) {
  const e = (i: number): PenEvent => ({ pointerId: 1, pointerType: 'mouse', clientX: dabs[i][0], clientY: dabs[i][1], pressure: 0.5, button: 0, timeStamp: i }), place = (x: number, y: number) => ({ x, y })
  pad.down(e(0), place)
  let drawn = 0
  const more = () => { lay(begin(canvas(paper), AT.unit, AT.ratio)!, pad.live!.dabs, AT.unit, drawn, false); drawn = pad.live!.dabs.length }
  more()
  for (let i = 1; i < dabs.length; i++) { pad.move(e(i), place); more() }
  pad.up(e(dabs.length - 1), place); layer.show(canvas(paper), pad, AT)
}
/** A clean paper with only these on it. */
const fresh = (...of: InkStroke[]) => { const s = new Sheet(); new InkLayer(() => canvas(new Sheet())).show(canvas(s), { strokes: of, live: null }, AT); return s.ink }

it('each line is there once, when it’s just been drawn as after an Undo, a clearing taken back, or another window', () => {
  const pad = new InkPad(), a = line(10), b = line(90)
  layer.show(canvas(paper), pad, AT); expect(paper.ink).toEqual([])
  write(pad, a)
  const one = paper.ink
  expect(one).toHaveLength(1); expect(one).toEqual(fresh(a))
  write(pad, b); expect(paper.ink).toEqual(fresh(a, b))
  pad.undo(); layer.show(canvas(paper), pad, AT); expect(paper.ink).toEqual(one)
  pad.clear(); layer.show(canvas(paper), pad, AT); expect(paper.ink).toEqual([])
  pad.undo(); layer.show(canvas(paper), pad, AT); expect(paper.ink).toEqual(one)
  layer.show(canvas(paper), pad, { ...AT, px: 200, unit: 0.3 }); expect(paper.ink).toHaveLength(1); expect(paper.ink).not.toEqual(one)
  layer.show(canvas(paper), pad, AT); expect(paper.ink).toEqual(one)
  layer.free(); layer.show(canvas(paper), pad, AT); expect(paper.ink).toEqual(one)
})
it('a line that’s half drawn when the paper changes is on top, and once', () => {
  const live = { id: 1, type: 'mouse', dabs: [...line(90)], since: 0 }
  layer.show(canvas(paper), { strokes: [line(10)], live }, AT)
  expect(paper.ink).toEqual(fresh(line(10), line(90)))
})
it('one rubbed out from the middle leaves the others as they were drawn', () => {
  const pad = new InkPad(), [a, b, c] = [line(10), line(90), line(170)]
  for (const x of [a, b, c]) write(pad, x)
  pad.strokes = [a, c]; layer.show(canvas(paper), pad, AT)
  expect(paper.ink).toEqual(fresh(a, c))
})
