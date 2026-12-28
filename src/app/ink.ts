// The pen on the paper: which touches draw, what a stroke holds, undo and clear.
// It knows nothing of a page: events come in as plain values, so every rule here
// can be tested without a browser. Points are kept in the paper's own units, so
// the paper can be made smaller, or turned, and keep what's on it.
//
// Once a pen has been seen, only the pen draws, since the rest is a hand resting
// on the glass, until "Draw with a finger" is switched on. Without a pen, one
// finger or a mouse draws.
//
// Handwriting (ui/hand) and the scratch pad (ui/scratch) both write with it.

/** x, y, and how hard: 0 to 1, and a half where the device can't tell. */
export type Dab = readonly [x: number, y: number, press: number]
export type InkStroke = readonly Dab[]

/** What's read off a PointerEvent. Its coalesced ones may lack a pointerId in Safari, so nothing is ever looked up on those but where they are. */
export interface PenEvent {
  pointerId: number; pointerType: string; clientX: number; clientY: number; pressure: number; button: number; timeStamp: number
  getCoalescedEvents?: () => readonly { clientX: number; clientY: number; pressure: number }[]
}
export type Place = (clientX: number, clientY: number) => { x: number; y: number }

/** A hand comes down a moment before its pen does. */
const PALM_MS = 700
/** A touch whose radius is this many px, or more, is the side of a hand, and no fingertip. */
const PALM_PX = 34
/** Nearer than this to the last point, in units, and it adds nothing. */
const NEAR = 0.7

export class InkPad {
  strokes: readonly InkStroke[] = []
  live: { id: number; type: string; dabs: Dab[]; since: number } | null = null
  /** A pen has been seen, here or on another visit. */
  pen: boolean
  /** Let a finger draw though there's a pen. */
  finger: boolean
  /** When the first stroke began and the last one ended, by the events' own clock. */
  began: number | null = null
  ended: number | null = null
  /** How far the eraser reaches, in units. With 0 it's a pen. */
  eraser = 0
  /** What's being rubbed out: whose touch, where it was last, and what there was before. */
  private rub: { id: number; type: string; at: Dab; was: readonly InkStroke[] } | null = null
  /** When a pen last left the paper. */
  private penUp = -Infinity
  private past: (readonly InkStroke[])[] = []
  private lastTouch: { at: number; stroke: InkStroke } | null = null
  private readonly listeners = new Set<() => void>()
  constructor(o: { pen?: boolean; finger?: boolean; strokes?: readonly InkStroke[] } = {}) { this.pen = o.pen ?? false; this.finger = o.finger ?? false; this.strokes = o.strokes ?? [] }
  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): readonly InkStroke[] => this.strokes
  private tell() { for (const fn of this.listeners) fn() }

  /** Whether this one would draw. */
  draws(e: Pick<PenEvent, 'pointerType' | 'button'>): boolean {
    if (e.pointerType === 'pen') return e.button <= 0
    if (e.pointerType === 'touch') return !this.pen || this.finger
    return e.button === 0
  }
  /** True when a stroke began, so that the page can keep the pointer to itself. */
  down(e: PenEvent, place: Place): boolean {
    if (e.pointerType === 'pen' && !this.pen) {
      this.pen = true
      // What a palm drew just before the pen was ever seen isn't writing.
      const t = this.lastTouch
      if (t && e.timeStamp - t.at < PALM_MS && this.strokes.at(-1) === t.stroke) this.strokes = this.strokes.slice(0, -1)
      this.tell()
    }
    if (!this.draws(e)) return false
    const busy = this.live ?? this.rub
    if (busy) {
      // A second finger is no second pen. But a pen always goes before a hand.
      if (e.pointerType !== 'pen' || busy.type === 'pen') return false
      this.live = null; this.unrub()
    }
    if (this.eraser) {
      const { x, y } = place(e.clientX, e.clientY)
      this.rub = { id: e.pointerId, type: e.pointerType, at: [x, y, 0], was: this.strokes }
      this.wipe(e, place)
      return true
    }
    this.live = { id: e.pointerId, type: e.pointerType, dabs: [], since: e.timeStamp }
    this.began ??= e.timeStamp
    this.add(e, place)
    return true
  }
  /** True when there's more to draw. */
  move(e: PenEvent, place: Place): boolean {
    if (this.rub?.id === e.pointerId) { this.wipe(e, place); return false }
    if (this.live?.id !== e.pointerId) return false
    const n = this.live.dabs.length
    let all: readonly { clientX: number; clientY: number; pressure: number }[] = []
    try { all = e.getCoalescedEvents?.() ?? [] } catch { /* the event itself will do */ }
    for (const x of all) this.add(x, place)
    // Some browsers hand over an empty list, or one that stops short of where the pen is now.
    this.add(e, place)
    return this.live.dabs.length > n
  }
  private add(e: { clientX: number; clientY: number; pressure: number }, place: Place) {
    const live = this.live!
    if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return
    const { x, y } = place(e.clientX, e.clientY), last = live.dabs.at(-1)
    if (last && Math.hypot(x - last[0], y - last[1]) < NEAR) return
    const press = live.type === 'pen' && e.pressure > 0 ? Math.min(1, e.pressure) : 0.5
    live.dabs.push([x, y, press])
  }
  up(e: PenEvent, place: Place): boolean {
    if (this.rub?.id === e.pointerId) { this.wipe(e, place); return this.rubbed(e.timeStamp) }
    if (this.live?.id !== e.pointerId) return false
    // Lifted with no pressure, which says nothing of how hard the end of the line was.
    this.add({ clientX: e.clientX, clientY: e.clientY, pressure: this.live.dabs.at(-1)?.[2] ?? 0.5 }, place)
    return this.end(e.timeStamp)
  }
  /** The system took the pointer: a call, a gesture, a resting hand let go. What a pen or a mouse wrote stays; a finger's is likely a palm or a pinch, and goes. */
  cancel(e: Pick<PenEvent, 'pointerId' | 'timeStamp'>): boolean {
    if (this.rub?.id === e.pointerId) { if (this.rub.type === 'touch') { this.unrub(); return true } return this.rubbed(e.timeStamp) }
    if (this.live?.id !== e.pointerId) return false
    if (this.live.type === 'touch') { this.live = null; if (!this.strokes.length) this.began = null; this.tell(); return true }
    return this.end(e.timeStamp)
  }
  private end(at: number): boolean {
    const { dabs, type, since } = this.live!
    this.live = null
    if (type === 'pen') this.penUp = at
    if (!dabs.length) return true
    this.past.push(this.strokes); this.strokes = [...this.strokes, dabs]; this.ended = at
    if (type === 'touch') this.lastTouch = { at: since, stroke: dabs }
    this.tell()
    return true
  }
  /** Every line that the eraser touches on its way from where it was, whole. A quick rub has gaps between its points, so it's the way that counts. */
  private wipe(e: { clientX: number; clientY: number }, place: Place) {
    const { x, y } = place(e.clientX, e.clientY), rub = this.rub!
    if (!Number.isFinite(x) || !Number.isFinite(y)) return
    const to: Dab = [x, y, 0], left = this.strokes.filter((s) => !near(s, rub.at, to, this.eraser))
    rub.at = to
    if (left.length < this.strokes.length) { this.strokes = left; this.tell() }
  }
  /** One rub is one thing to undo, however much went. */
  private rubbed(at: number): boolean {
    const { was, type } = this.rub!
    this.rub = null
    if (type === 'pen') this.penUp = at
    if (was !== this.strokes) { this.past.push(was); this.tell() }
    return true
  }
  /** A palm's rub is put back. */
  private unrub() { if (!this.rub) return; const { was } = this.rub; this.rub = null; if (was !== this.strokes) { this.strokes = was; this.tell() } }
  /** The page is going away in the middle of a line, and no "up" will come for it. */
  letGo(at: number): void { const id = (this.live ?? this.rub)?.id; if (id !== undefined) this.cancel({ pointerId: id, timeStamp: at }) }
  setEraser(reach: number): void { this.eraser = reach; this.tell() }
  /**
   * Whether these touches may scroll the page: fingertips, where only the pen
   * draws, and not while it's drawing or has only just lifted, since that's the
   * hand that holds it.
   */
  scrolls(touches: readonly { stylus: boolean; radius: number }[], at: number): boolean {
    return this.pen && !this.finger && !this.live && !this.rub && at - this.penUp > PALM_MS && touches.length > 0 && touches.every((t) => !t.stylus && t.radius < PALM_PX)
  }
  get canUndo(): boolean { return this.past.length > 0 }
  /** The last stroke, or a clearing, taken back. */
  undo(): void {
    // In the middle of a rub, it's the rub that's taken back.
    if (this.rub && this.rub.was !== this.strokes) { this.unrub(); return }
    const was = this.past.pop(); if (!was) return; this.live = null; this.rub = null; this.strokes = was; if (!was.length) this.began = null; this.tell()
  }
  clear(): void {
    // What a rub that's still going has taken comes back with the rest.
    const was = this.rub?.was ?? this.strokes
    if (!was.length && !this.live) return
    this.live = null; this.rub = null; this.past.push(was); this.strokes = []; this.began = null; this.ended = null; this.tell()
  }
  /** A new sheet: nothing on it, and nothing to take back. */
  fresh(strokes: readonly InkStroke[] = []): void { this.live = null; this.rub = null; this.past = []; this.strokes = strokes; this.began = null; this.ended = null; this.tell() }
  setFinger(on: boolean): void { this.finger = on; this.tell() }
}

// ---- what the eraser touches

type Spot = readonly [x: number, y: number, ...unknown[]]
/** From a point to the line between two others. */
const off = ([x, y]: Spot, [ax, ay]: Spot, [bx, by]: Spot): number => {
  const dx = bx - ax, dy = by - ay, n = dx * dx + dy * dy, t = n ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / n)) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}
const side = (a: Spot, b: Spot, c: Spot) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
/** Whether a stroke comes within `reach` of the way from `a` to `b`. */
export function near(s: InkStroke, a: Spot, b: Spot, reach: number): boolean {
  if (s.length === 1) return off(s[0], a, b) <= reach
  for (let i = 1; i < s.length; i++) {
    const c = s[i - 1], d = s[i]
    if (off(c, a, b) <= reach || off(d, a, b) <= reach || off(a, c, d) <= reach || off(b, c, d) <= reach || (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0)) return true
  }
  return false
}

// ---- how a stroke looks

/** One piece of a stroke: four corners, always the same way around, and a round end at its far side. */
export interface Slab { corners: readonly [number, number][]; end: { x: number; y: number; r: number } }
const half = (press: number, width: number) => (width / 2) * (0.62 + 0.76 * press)
/**
 * A stroke as pieces to fill, each as wide as the pen was pressed. Filled in one
 * color they make one line, however sharply it turns. Pass `from` to draw only
 * what's new since that many points; the last bit waits until its curve is
 * known, unless the stroke is `over`.
 */
export function ribbon(dabs: InkStroke, width: number, from = 0, over = true): Slab[] {
  if (!dabs.length) return []
  const [first] = dabs
  if (dabs.length === 1) return over ? [{ corners: [], end: { x: first[0], y: first[1], r: half(first[2], width) * 1.25 } }] : []
  const out: Slab[] = [], mid = (a: Dab, b: Dab): Dab => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  let was: Dab | null = null
  const to = (p: Dab) => {
    if (!was) { was = p; out.push({ corners: [], end: { x: p[0], y: p[1], r: half(p[2], width) } }); return }
    const dx = p[0] - was[0], dy = p[1] - was[1], n = Math.hypot(dx, dy)
    if (n < 1e-6) return
    const a = half(was[2], width), b = half(p[2], width), nx = -dy / n, ny = dx / n
    out.push({ corners: [[was[0] + nx * a, was[1] + ny * a], [p[0] + nx * b, p[1] + ny * b], [p[0] - nx * b, p[1] - ny * b], [was[0] - nx * a, was[1] - ny * a]], end: { x: p[0], y: p[1], r: b } })
    was = p
  }
  // From the middle of one step to the middle of the next, bending at the point between.
  const start = Math.max(0, from - 2)
  to(start === 0 ? first : mid(dabs[start - 1], dabs[start]))
  for (let i = Math.max(1, start); i < dabs.length - 1; i++) {
    const a = was!, c = dabs[i], b = mid(dabs[i], dabs[i + 1]), steps = Math.max(1, Math.min(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)))
    for (let k = 1; k <= steps; k++) { const t = k / steps, u = 1 - t; to([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]]) }
  }
  if (over) to(dabs.at(-1)!)
  return out
}
