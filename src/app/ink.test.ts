import { describe, expect, it } from 'vitest'
import { InkPad, ribbon, type Dab, type PenEvent, type Place } from './ink.ts'

const place: Place = (x, y) => ({ x, y: 200 - y })
const ev = (type: string, id: number, x: number, y: number, t: number, more: Partial<PenEvent> = {}): PenEvent => ({ pointerId: id, pointerType: type, clientX: x, clientY: y, pressure: type === 'pen' ? 0.4 : 0.5, button: 0, timeStamp: t, ...more })
/** A stroke from here to there, in steps. */
function stroke(p: InkPad, type: string, id: number, t: number, from: readonly [number, number] = [10, 10], n = 5) {
  const ok = p.down(ev(type, id, from[0], from[1], t), place)
  for (let i = 1; i <= n; i++) p.move(ev(type, id, from[0] + i * 5, from[1] + i * 3, t + i * 8, { button: -1 }), place)
  p.up(ev(type, id, from[0] + n * 5, from[1] + n * 3, t + n * 8 + 4, { pressure: 0 }), place)
  return ok
}

describe('who draws', () => {
  it('a finger or a mouse, where there’s no pen', () => {
    for (const type of ['touch', 'mouse']) { const p = new InkPad(); expect(stroke(p, type, 1, 0)).toBe(true); expect(p.strokes).toHaveLength(1); expect(p.strokes[0]).toHaveLength(6); expect(p.strokes[0][0]).toEqual([10, 190, 0.5]) }
  })
  it('only the pen, once there’s been one, until a finger is let in', () => {
    const p = new InkPad()
    stroke(p, 'touch', 1, 0); stroke(p, 'pen', 2, 5000)
    expect(p.pen).toBe(true); expect(p.strokes).toHaveLength(2)
    expect(stroke(p, 'touch', 3, 9000)).toBe(false); expect(p.strokes).toHaveLength(2)
    p.setFinger(true); expect(stroke(p, 'touch', 4, 9500)).toBe(true); expect(p.strokes).toHaveLength(3)
    p.setFinger(false); expect(stroke(p, 'touch', 5, 9900)).toBe(false)
    // A mouse or a trackpad is nobody's palm.
    expect(stroke(p, 'mouse', 6, 9950)).toBe(true)
    // Known from another visit, a palm doesn't draw even before the pen comes down.
    const q = new InkPad({ pen: true }); expect(stroke(q, 'touch', 1, 0)).toBe(false); expect(q.strokes).toEqual([])
  })
  it('a palm that came down just before the first pen leaves nothing', () => {
    const p = new InkPad()
    stroke(p, 'touch', 1, 1000); expect(p.strokes).toHaveLength(1)
    stroke(p, 'pen', 2, 1300); expect(p.strokes).toHaveLength(1); expect(p.strokes[0][0][2]).toBe(0.4)
    // And one that's still there when the pen comes is dropped where it is.
    const q = new InkPad()
    q.down(ev('touch', 1, 50, 50, 0), place); q.move(ev('touch', 1, 60, 50, 9), place)
    stroke(q, 'pen', 2, 20)
    expect(q.strokes).toHaveLength(1); expect(q.move(ev('touch', 1, 90, 50, 80), place)).toBe(false); expect(q.up(ev('touch', 1, 90, 50, 90), place)).toBe(false); expect(q.strokes).toHaveLength(1)
  })
  it('a second finger, or a second button, isn’t another pen', () => {
    const p = new InkPad()
    p.down(ev('touch', 1, 0, 0, 0), place)
    expect(p.down(ev('touch', 2, 50, 50, 5), place)).toBe(false); expect(p.move(ev('touch', 2, 60, 60, 9), place)).toBe(false)
    p.move(ev('touch', 1, 20, 0, 12), place); p.up(ev('touch', 1, 20, 0, 20), place)
    expect(p.strokes).toHaveLength(1); expect(p.down(ev('mouse', 9, 0, 0, 30, { button: 2 }), place)).toBe(false)
  })
})

describe('what a stroke holds', () => {
  it('every point there was, where the coalesced ones lack an id, and the event’s own after them', () => {
    const p = new InkPad()
    p.down(ev('pen', 7, 0, 0, 0), place)
    const some = [{ clientX: 4, clientY: 0, pressure: 0.3 }, { clientX: 8, clientY: 0, pressure: 0.6 }]
    expect(p.move(ev('pen', 7, 12, 0, 8, { getCoalescedEvents: () => some }), place)).toBe(true)
    p.up(ev('pen', 7, 12, 0, 12, { pressure: 0 }), place)
    expect(p.strokes[0]).toEqual([[0, 200, 0.4], [4, 200, 0.3], [8, 200, 0.6], [12, 200, 0.4]])
  })
  it('the event itself, where the list is empty, missing, or can’t be had', () => {
    for (const getCoalescedEvents of [() => [], undefined, () => { throw new Error('no') }]) { const p = new InkPad(); p.down(ev('pen', 1, 0, 0, 0), place); p.move(ev('pen', 1, 9, 0, 8, { getCoalescedEvents }), place); p.up(ev('pen', 1, 9, 0, 9), place); expect(p.strokes[0]).toHaveLength(2) }
  })
  it('nothing twice, and nothing that isn’t a place', () => {
    const p = new InkPad()
    p.down(ev('pen', 1, 0, 0, 0), place)
    expect(p.move(ev('pen', 1, 0.2, 0, 4), place)).toBe(false); expect(p.move(ev('pen', 1, NaN, 0, 8), place)).toBe(false)
    p.up(ev('pen', 1, 0, 0, 9), place)
    // A press with no way to it is a dot.
    expect(p.strokes).toEqual([[[0, 200, 0.4]]])
  })
  it('half, where a pen can’t tell how hard', () => { const p = new InkPad(); p.down(ev('pen', 1, 0, 0, 0, { pressure: 0 }), place); p.up(ev('pen', 1, 9, 0, 8, { pressure: 0 }), place); expect(p.strokes[0].map((d) => d[2])).toEqual([0.5, 0.5]) })
  it('when it began and when it ended, by the events’ own clock', () => {
    const p = new InkPad()
    stroke(p, 'mouse', 1, 1000); stroke(p, 'mouse', 1, 61_000)
    expect([p.began, p.ended]).toEqual([1000, 61_044])
    p.clear(); expect(p.began).toBeNull(); stroke(p, 'mouse', 1, 90_000); expect(p.began).toBe(90_000)
  })
})

describe('an end nobody chose', () => {
  it('a pen’s or a mouse’s line stays as far as it got, and once only', () => {
    for (const type of ['pen', 'mouse']) {
      const p = new InkPad()
      p.down(ev(type, 1, 0, 0, 0), place); p.move(ev(type, 1, 30, 0, 8), place)
      expect(p.cancel({ pointerId: 1, timeStamp: 12 })).toBe(true); expect(p.live).toBeNull(); expect(p.strokes).toHaveLength(1)
      // The lost capture that comes after, and an "up" that comes late.
      expect(p.cancel({ pointerId: 1, timeStamp: 13 })).toBe(false); expect(p.up(ev(type, 1, 90, 0, 14), place)).toBe(false); expect(p.strokes).toHaveLength(1)
      expect(stroke(p, type, 2, 100)).toBe(true); expect(p.strokes).toHaveLength(2)
    }
  })
  it('a finger’s is dropped: it was a palm or a pinch', () => { const p = new InkPad(); p.down(ev('touch', 1, 0, 0, 5), place); p.move(ev('touch', 1, 30, 0, 8), place); expect(p.cancel({ pointerId: 1, timeStamp: 12 })).toBe(true); expect(p.strokes).toEqual([]); expect(p.began).toBeNull() })
  it('after "up", losing the capture does nothing', () => { const p = new InkPad(); stroke(p, 'pen', 1, 0); expect(p.cancel({ pointerId: 1, timeStamp: 99 })).toBe(false); expect(p.strokes).toHaveLength(1) })
})

it('undo takes back a stroke, and a clearing', () => {
  const p = new InkPad()
  let told = 0
  p.subscribe(() => { told++ })
  expect(p.canUndo).toBe(false); p.undo(); p.clear(); expect(told).toBe(0)
  stroke(p, 'mouse', 1, 0); stroke(p, 'mouse', 1, 500)
  p.undo(); expect(p.strokes).toHaveLength(1)
  p.clear(); expect(p.strokes).toEqual([]); p.undo(); expect(p.strokes).toHaveLength(1); p.undo(); expect(p.strokes).toEqual([]); expect(p.canUndo).toBe(false)
  stroke(p, 'mouse', 1, 900); p.fresh(); expect(p.strokes).toEqual([]); expect(p.canUndo).toBe(false); expect(told).toBeGreaterThan(5)
})

describe('the ink', () => {
  const S: Dab[] = [[0, 0, 0.5], [20, 0, 0.5], [40, 10, 1], [40, 40, 0.2], [38, 5, 0.5]]
  it('goes from the first point to the last, in pieces that touch', () => {
    const r = ribbon(S, 8), ends = r.map((x) => x.end)
    expect(ends[0]).toMatchObject({ x: 0, y: 0 }); expect(ends.at(-1)).toMatchObject({ x: 38, y: 5 })
    for (let i = 1; i < r.length; i++) { const c = r[i].corners; expect((c[0][0] + c[3][0]) / 2).toBeCloseTo(ends[i - 1].x, 6); expect((c[0][1] + c[3][1]) / 2).toBeCloseTo(ends[i - 1].y, 6) }
  })
  it('every piece goes the same way around, so none cuts a hole in another, even where it turns back', () => {
    for (const { corners: c } of ribbon(S, 8)) if (c.length) expect(c.reduce((n, [x, y], i) => { const [a, b] = c[(i + 1) % 4]; return n + x * b - a * y }, 0)).toBeLessThan(0)
  })
  it('is wider where it’s pressed harder, and never nothing', () => {
    const wide = (press: number) => ribbon([[0, 0, press], [30, 0, press], [60, 0, press]], 10).at(-1)!.end.r * 2
    expect(wide(0.5)).toBeCloseTo(10, 6); expect(wide(1)).toBeGreaterThan(13); expect(wide(0)).toBeGreaterThan(5)
  })
  it('a press alone is a dot; no points are nothing', () => { expect(ribbon([[5, 5, 0.5]], 8)).toHaveLength(1); expect(ribbon([[5, 5, 0.5]], 8, 0, false)).toEqual([]); expect(ribbon([], 8)).toEqual([]) })
  it('drawn a little at a time, it’s the same line', () => {
    const whole = ribbon(S, 8).map((x) => x.end), bit: { x: number; y: number }[] = []
    for (let n = 1, from = 0; n <= S.length; n++) { bit.push(...ribbon(S.slice(0, n), 8, from, false).map((x) => x.end)); from = n }
    // All but the tail, which waits for the pen to lift.
    for (const w of whole.slice(0, -1)) expect(Math.min(...bit.map((b) => Math.hypot(b.x - w.x, b.y - w.y))), `${w.x} ${w.y}`).toBeLessThan(1e-6)
  })
})
