// The recorder with a made-up browser: one that says no, has no microphone, goes
// out of sight, loses the microphone, runs too long, or is left in the middle.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BEGINS_MS, EVERY_MS, LONGEST_MS, loudness, Recorder, SETTLE_MS, troubleOf, typeFor, type Gear, type Take } from './recorder.ts'

beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance'] }) })
afterEach(() => { vi.useRealTimers() })
/** The real one: the tests' own clock stands still until it's moved. */
const realTimeout = globalThis.setTimeout
/** Lets promises, and the reading of a Blob, come through. */
const settle = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => { realTimeout(r, 1) }) }
const err = (name: string) => Object.assign(new Error(name), { name })

class FakeTrack extends EventTarget {
  live = true
  stop() { this.live = false }
  say(what: string) { this.dispatchEvent(new Event(what)) }
}
class FakeMediaRecorder {
  state = 'inactive'
  mimeType = 'audio/mp4'
  onstart: (() => void) | null = null
  ondataavailable: ((e: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null
  onerror: (() => void) | null = null
  /** What it hands over at the end, and whether it does by itself. */
  gives = 'some sound'
  prompt = true
  stops = 0
  /** Whether it says that it has begun as soon as it's told to. */
  quick = true
  start() { this.state = 'recording'; if (this.quick) this.onstart?.() }
  stop() { if (this.state === 'inactive') throw err('InvalidStateError'); this.stops++; this.state = 'inactive'; if (this.prompt) queueMicrotask(() => this.handOver()) }
  handOver() { this.ondataavailable?.({ data: new Blob([this.gives]) }); this.onstop?.() }
}
/** A browser. `ask` says yes until told otherwise. */
function browser() {
  const b = {
    able: true, hidden: false, loud: 0.1 as number | null, hushed: 0, asked: 0, tracks: [] as FakeTrack[], recorders: [] as FakeMediaRecorder[], locks: 0, ears: 0,
    ask: async (): Promise<void> => undefined, awake: async (): Promise<void> => undefined, make: null as ((r: FakeMediaRecorder) => void) | null,
    sights: new Set<() => void>(),
    hide() { b.hidden = true; for (const fn of [...b.sights]) fn() },
  }
  const gear: Gear = {
    able: () => b.able,
    ask: async () => { b.asked++; await b.ask(); const t = new FakeTrack(); b.tracks.push(t); return { getTracks: () => [t] } as unknown as MediaStream },
    recorder: () => { const r = new FakeMediaRecorder(); b.make?.(r); b.recorders.push(r); return r as unknown as MediaRecorder },
    ears: () => { b.ears++; return { read: () => b.loud, close: () => { b.ears-- } } },
    awake: async () => { await b.awake(); b.locks++; return () => { b.locks-- } },
    hush: () => { b.hushed++ },
    hidden: () => b.hidden,
    onHidden: (fn) => { b.sights.add(fn); return () => { b.sights.delete(fn) } },
    now: () => performance.now(),
  }
  const rec = new Recorder(gear), takes: Take[] = [], seen: string[] = []
  rec.onTake = (t) => takes.push(t)
  rec.subscribe(() => { if (seen.at(-1) !== rec.state.at) seen.push(rec.state.at) })
  return { b, rec, takes, seen }
}
/** Nothing is left behind: no microphone, wake lock, meter, timer or listener. */
const clean = ({ b }: ReturnType<typeof browser>) => {
  expect(b.tracks.filter((t) => t.live)).toEqual([])
  expect([b.locks, b.ears, b.sights.size, vi.getTimerCount()]).toEqual([0, 0, 0, 0])
}
const begun = async (x = browser()) => { x.rec.press(); await settle(); expect(x.rec.state.at).toBe('recording'); return x }

describe('a take', () => {
  it('asks only when it’s pressed, hushes the app first, and hands over what was said, how long, and that it was the button', async () => {
    const x = browser()
    expect(x.b.asked).toBe(0)
    await begun(x)
    expect(x.b.hushed).toBe(1)
    vi.advanceTimersByTime(12_345)
    expect(x.rec.elapsed()).toBe(12_345)
    x.rec.press()
    expect(x.rec.state.at).toBe('stopping')
    await settle()
    expect(x.takes).toHaveLength(1)
    expect(x.takes[0]).toMatchObject({ type: 'audio/mp4', ms: 12_345, why: 'pressed', silent: false })
    expect(new TextDecoder().decode(x.takes[0].bytes)).toBe('some sound')
    expect(x.takes[0].levels).toHaveLength(Math.floor(12_345 / EVERY_MS))
    expect(x.seen).toEqual(['asking', 'recording', 'stopping', 'idle'])
    clean(x)
  })
  it('gets a microphone of its own each time', async () => {
    const x = await begun()
    vi.advanceTimersByTime(2000); x.rec.press(); await settle()
    await begun(x)
    vi.advanceTimersByTime(3000); x.rec.press(); await settle()
    expect(x.b.asked).toBe(2); expect(x.b.tracks).toHaveLength(2)
    expect(x.takes.map((t) => t.ms)).toEqual([2000, 3000])
    clean(x)
  })
  /** A browser that takes its time to begin. */
  const slow = async () => { const x = browser(); x.b.make = (r) => { r.quick = false }; x.rec.press(); await settle(); expect(x.rec.state.at).toBe('asking'); return x }
  it('says it’s recording once the browser has begun, and counts from there', async () => {
    const x = await slow()
    vi.advanceTimersByTime(400)
    x.rec.press()
    expect(x.b.recorders[0].stops).toBe(0)
    x.b.recorders[0].onstart!(); await settle()
    expect(x.rec.state.at).toBe('recording')
    vi.advanceTimersByTime(5000)
    x.rec.press(); await settle()
    expect(x.takes[0].ms).toBe(5000)
    clean(x)
  })
  it('a browser that never says it has begun is taken at its word that it’s recording', async () => {
    const x = await slow()
    vi.advanceTimersByTime(BEGINS_MS); await settle()
    expect(x.rec.state.at).toBe('recording')
    vi.advanceTimersByTime(SETTLE_MS); x.rec.press(); await settle()
    expect(x.takes).toHaveLength(1)
    clean(x)
  })
  it('left, out of sight, or without its microphone before it has begun: nothing is kept, and all is put back', async () => {
    const left = await slow(); left.rec.leave(); await settle()
    expect(left.rec.state.at).toBe('idle'); expect(left.takes).toEqual([]); clean(left)
    const hidden = await slow(); hidden.b.hide(); hidden.b.recorders[0].onstart!(); await settle()
    expect(hidden.rec.state.at).toBe('idle'); expect(hidden.takes).toEqual([]); clean(hidden)
    const cut = await slow(); cut.b.recorders[0].gives = ''; cut.b.recorders[0].stop(); await settle()
    expect(cut.rec.state).toEqual({ at: 'trouble', what: 'empty' }); clean(cut)
  })
  it('two presses: the second while it’s asking does nothing, and a double tap doesn’t end what it began', async () => {
    const x = browser()
    x.rec.press(); x.rec.press()
    await settle()
    expect(x.b.asked).toBe(1); expect(x.rec.state.at).toBe('recording')
    vi.advanceTimersByTime(SETTLE_MS - 1); x.rec.press()
    expect(x.rec.state.at).toBe('recording')
    vi.advanceTimersByTime(1); x.rec.press(); x.rec.press()
    expect(x.b.recorders[0].stops).toBe(1)
    await settle()
    expect(x.takes).toHaveLength(1); expect(x.b.asked).toBe(1)
    clean(x)
  })
  it('says once that it hears someone, and never that it doesn’t where it can’t tell', async () => {
    const x = browser()
    x.b.loud = null
    await begun(x)
    vi.advanceTimersByTime(3000)
    expect(x.rec.state).toMatchObject({ heard: null })
    x.b.loud = 0.001; vi.advanceTimersByTime(EVERY_MS)
    expect(x.rec.state).toMatchObject({ heard: false })
    x.b.loud = 0.2; vi.advanceTimersByTime(EVERY_MS)
    expect(x.rec.state).toMatchObject({ heard: true }); expect(x.rec.level).toBe(0.2)
    x.b.loud = 0; vi.advanceTimersByTime(EVERY_MS)
    expect(x.rec.state).toMatchObject({ heard: true })
    x.rec.press(); await settle()
    expect(x.takes[0].silent).toBe(false); expect(x.rec.level).toBe(0)
  })
  it('knows when nothing at all came through', async () => {
    const x = browser()
    x.b.loud = 0
    await begun(x)
    vi.advanceTimersByTime(4000); x.rec.press(); await settle()
    expect(x.takes[0].silent).toBe(true)
  })
})

describe('no take', () => {
  it.each([['NotAllowedError', 'refused'], ['SecurityError', 'refused'], ['NotFoundError', 'missing'], ['OverconstrainedError', 'missing'], ['NotReadableError', 'busy'], ['AbortError', 'busy'], ['TypeError', 'cannot']] as const)('%s: %s, and Record can be pressed again', async (name, what) => {
    const x = browser()
    x.b.ask = async () => { throw err(name) }
    x.rec.press(); await settle()
    expect(x.rec.state).toEqual({ at: 'trouble', what }); clean(x)
    x.b.ask = async () => undefined
    await begun(x)
    x.rec.leave(); clean(x)
  })
  it('a browser that doesn’t record is never asked', async () => {
    const x = browser()
    x.b.able = false
    x.rec.press(); await settle()
    expect(x.rec.state).toEqual({ at: 'trouble', what: 'cannot' }); expect(x.b.asked).toBe(0); expect(troubleOf(null)).toBe('cannot')
  })
  it('one that can’t make a recorder, or start it, gives the microphone back', async () => {
    for (const make of [() => { throw err('NotSupportedError') }, (r: FakeMediaRecorder) => { r.start = () => { throw err('InvalidStateError') } }]) {
      const x = browser()
      x.b.make = make
      x.rec.press(); await settle()
      expect(x.rec.state).toEqual({ at: 'trouble', what: 'cannot' }); clean(x)
    }
  })
  it('an empty one, or one that’s never handed over, is said to be nothing', async () => {
    const x = browser()
    x.b.make = (r) => { r.gives = '' }
    await begun(x)
    vi.advanceTimersByTime(1000); x.rec.press(); await settle()
    expect(x.rec.state).toEqual({ at: 'trouble', what: 'empty' }); clean(x)
    const y = browser()
    y.b.make = (r) => { r.prompt = false }
    await begun(y)
    vi.advanceTimersByTime(1000); y.rec.press(); await settle()
    vi.advanceTimersByTime(3999); expect(y.rec.state.at).toBe('stopping')
    vi.advanceTimersByTime(1)
    expect(y.rec.state).toEqual({ at: 'trouble', what: 'empty' }); expect([x.takes, y.takes]).toEqual([[], []]); clean(y)
    // Coming after all, it's too late to surprise anyone with.
    y.b.recorders[0].handOver(); await settle()
    expect(y.takes).toEqual([])
  })
})

describe('ending by itself', () => {
  it('out of sight: it stops, and what was said is kept', async () => {
    const x = await begun()
    vi.advanceTimersByTime(7000); x.b.hide(); await settle()
    expect(x.takes[0]).toMatchObject({ why: 'hidden', ms: 7000 }); clean(x)
  })
  it('a phone that stops the clock meanwhile gives it time on the way back', async () => {
    const x = browser()
    x.b.make = (r) => { r.prompt = false }
    await begun(x)
    vi.advanceTimersByTime(7000); x.b.hide()
    vi.advanceTimersByTime(60_000)
    expect(x.rec.state.at).toBe('stopping')
    x.b.hidden = false
    vi.advanceTimersByTime(3900)
    x.b.recorders[0].handOver(); await settle()
    expect(x.takes[0]).toMatchObject({ why: 'hidden', ms: 7000 }); clean(x)
  })
  it('out of sight while it was still asking: the microphone goes straight back, and nothing begins', async () => {
    const x = browser()
    x.rec.press(); x.b.hidden = true; await settle()
    expect(x.b.tracks).toHaveLength(1); expect(x.rec.state).toEqual({ at: 'idle' }); expect(x.b.recorders).toEqual([]); clean(x)
  })
  it('the microphone goes, or a call has it for a second', async () => {
    const x = await begun()
    vi.advanceTimersByTime(5000); x.b.tracks[0].say('ended'); await settle()
    expect(x.takes[0]).toMatchObject({ why: 'cut', ms: 5000 }); clean(x)
    const y = await begun()
    y.b.tracks[0].say('mute'); vi.advanceTimersByTime(900); y.b.tracks[0].say('unmute'); vi.advanceTimersByTime(5000)
    expect(y.rec.state.at).toBe('recording')
    y.b.tracks[0].say('mute'); vi.advanceTimersByTime(1000); await settle()
    expect(y.takes[0]).toMatchObject({ why: 'cut' }); clean(y)
  })
  it('the browser stops it, or says that it broke', async () => {
    const x = await begun()
    vi.advanceTimersByTime(2000)
    x.b.recorders[0].state = 'inactive'; x.b.recorders[0].handOver(); await settle()
    expect(x.takes[0]).toMatchObject({ why: 'cut', ms: 2000 }); clean(x)
    const y = await begun()
    vi.advanceTimersByTime(2000); y.b.recorders[0].onerror!(); await settle()
    expect(y.takes[0]).toMatchObject({ why: 'broke', ms: 2000 }); clean(y)
  })
  it('three minutes', async () => {
    const x = await begun()
    vi.advanceTimersByTime(LONGEST_MS - 1); expect(x.rec.state.at).toBe('recording')
    vi.advanceTimersByTime(1); await settle()
    expect(x.takes[0]).toMatchObject({ why: 'long', ms: LONGEST_MS }); clean(x)
  })
})

describe('leaving', () => {
  it('in the middle: the microphone goes off at once, and nothing is handed over', async () => {
    const x = await begun()
    vi.advanceTimersByTime(5000); x.rec.leave()
    clean(x)
    expect(x.rec.state).toEqual({ at: 'idle' })
    await settle(); expect(x.takes).toEqual([])
  })
  it('while it’s asking: the microphone that comes goes straight back', async () => {
    const x = browser()
    x.rec.press(); x.rec.leave(); await settle()
    expect(x.b.tracks).toHaveLength(1); expect(x.takes).toEqual([]); expect(x.rec.state).toEqual({ at: 'idle' }); clean(x)
  })
  it('while it’s handing over', async () => {
    const x = await begun()
    vi.advanceTimersByTime(5000); x.rec.press(); x.rec.leave(); await settle()
    expect(x.takes).toEqual([]); clean(x)
  })
  it('a wake lock that comes late is let go, after leaving and after an ordinary stop', async () => {
    for (const how of ['leave', 'press'] as const) {
      const x = browser()
      let give = () => undefined as void
      x.b.awake = () => new Promise((r) => { give = r })
      await begun(x)
      vi.advanceTimersByTime(1000); x.rec[how](); await settle()
      give(); await settle()
      clean(x)
    }
  })
  it('one without a wake lock records all the same', async () => {
    const x = browser()
    x.b.awake = async () => { throw err('NotAllowedError') }
    await begun(x)
    vi.advanceTimersByTime(1000); x.rec.press(); await settle()
    expect(x.takes).toHaveLength(1); clean(x)
  })
})

describe('the device', () => {
  const chrome = (t: string) => t.startsWith('audio/webm') || t === 'audio/mp4'
  it('records MP4 on Apple’s browsers, WebM or Ogg elsewhere, and only what it can play', () => {
    expect(typeFor(true, () => true, () => true)).toBe('audio/mp4')
    expect(typeFor(false, chrome, chrome)).toBe('audio/webm;codecs=opus')
    expect(typeFor(false, (t) => t.startsWith('audio/ogg'), () => true)).toBe('audio/ogg;codecs=opus')
    expect(typeFor(false, () => true, (t) => t === 'audio/mp4')).toBe('audio/mp4')
    expect(typeFor(true, (t) => t.startsWith('audio/webm'), () => true)).toBe('audio/webm;codecs=opus')
    // Nothing it knows by name: the browser picks for itself.
    expect(typeFor(false, () => false, () => true)).toBeNull()
  })
  it('hears how loud a wave is', () => {
    expect(loudness([])).toBe(0); expect(loudness([0, 0, 0])).toBe(0); expect(loudness([1, -1, 1, -1])).toBe(1)
    expect(loudness(Array.from({ length: 1000 }, (_, i) => 0.5 * Math.sin(i)))).toBeCloseTo(0.354, 2)
  })
})
