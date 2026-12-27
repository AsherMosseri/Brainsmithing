// Recording one take at a time with the device's own microphone. Nothing here
// keeps or sends anything: a take is handed over once it has stopped.
//
// Each take asks for the microphone afresh and gives it back as it ends, so
// nothing is held between them. It ends by itself when the page goes out of
// sight, when a call or another app takes the microphone, and after three minutes.
// What had been said by then is handed over, with why.
//
// The browser is behind `Gear`, so the tests can be a browser that says no.

import { stop as hushSpeech } from './speech.ts'

/** As long as a take can be. */
export const LONGEST_MS = 180_000
/** A press this soon after it starts is the second half of a double tap. */
export const SETTLE_MS = 600
/** A browser can take a moment to begin after it's told to, and what's said in it is lost. After this long it's taken to have begun. */
export const BEGINS_MS = 1500
/** How often it listens for how loud it is. */
export const EVERY_MS = 50
/** The microphone gone quiet for this long isn't coming back: a call has it. */
const MUTED_MS = 1000
/** The browser has this long to hand over what it recorded. */
const HAND_OVER_MS = 4000
/** Loud enough to be someone talking, of 1. A microphone with nobody at it is well under this. */
const HEARD = 0.01
/** Under this the whole way through, there's nothing to hear in it. */
const SILENT = 0.002

/** Why it stopped: pressed, out of sight, the microphone went, three minutes, or the browser gave up. */
export type Why = 'pressed' | 'hidden' | 'cut' | 'long' | 'broke'
/** Why there's no take. `cannot`: this browser doesn't record. `empty`: it did, and handed over nothing. */
export type Trouble = 'refused' | 'missing' | 'busy' | 'cannot' | 'empty'
/** How loud it was, 0 to 1, and when, in ms from the start. */
export interface Level { t: number; v: number }
export interface Take { bytes: ArrayBuffer; type: string; ms: number; why: Why; levels: readonly Level[]; silent: boolean }
export type RecState =
  | { at: 'idle' }
  /** Until the browser has the microphone and has begun. */
  | { at: 'asking' }
  /** `heard` is null where the browser can't tell how loud it is. */
  | { at: 'recording'; since: number; heard: boolean | null }
  | { at: 'stopping' }
  | { at: 'trouble'; what: Trouble }

export interface Ears { read(): number | null; close(): void }
export interface Gear {
  able(): boolean
  /** Asks for the microphone. */
  ask(): Promise<MediaStream>
  recorder(stream: MediaStream): MediaRecorder
  /** How loud the microphone is, where that can be told. */
  ears(stream: MediaStream): Ears | null
  /** Keeps the screen on; resolves to what lets it go. */
  awake(): Promise<() => void>
  /** Stops anything the app is playing or saying. */
  hush(): void
  hidden(): boolean
  /** Calls back when the page goes out of sight; returns how to stop. */
  onHidden(fn: () => void): () => void
  now(): number
}

const IDLE: RecState = { at: 'idle' }
/** What a browser's refusal is, by its name. Older ones have names of their own. */
export function troubleOf(e: unknown): Trouble {
  const name = (e as { name?: unknown } | null)?.name
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'missing'
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError' || name === 'InvalidStateError') return 'busy'
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return 'refused'
  return 'cannot'
}

export class Recorder {
  state: RecState = IDLE
  /** How loud it is now, 0 to 1. The screen reads it as it draws; it isn't a change of state. */
  level = 0
  onTake: (t: Take) => void = () => undefined
  private readonly gear: Gear
  private readonly listeners = new Set<() => void>()
  /** Counts up with each take, so what comes late for an old one is told from the new one's. */
  private run = 0
  private undo: (() => void)[] = []
  private finish: ((why: Why) => void) | null = null
  constructor(gear: Gear = deviceGear()) { this.gear = gear }

  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  readonly read = (): RecState => this.state
  able(): boolean { return this.gear.able() }
  /** How long this take has been going, in ms. */
  elapsed(): number { return this.state.at === 'recording' ? Math.max(0, this.gear.now() - this.state.since) : 0 }
  private set(s: RecState) { this.state = s; for (const fn of this.listeners) fn() }

  /** The one button: starts a take, or ends the one that's going. While it's asking or handing over, a press does nothing. */
  press(): void {
    const { state } = this
    if (state.at === 'idle' || state.at === 'trouble') void this.start()
    else if (state.at === 'recording' && this.elapsed() >= SETTLE_MS) this.finish?.('pressed')
  }

  /** Leaves in the middle: the microphone goes off at once and nothing is handed over. */
  leave(): void {
    this.run++
    this.end()
    if (this.state.at !== 'idle') this.set(IDLE)
  }
  private end() {
    this.finish = null
    this.level = 0
    const { undo } = this
    this.undo = []
    for (const fn of undo.reverse()) { try { fn() } catch { /* it's gone already */ } }
  }

  private async start(): Promise<void> {
    const { gear } = this, mine = ++this.run
    if (!gear.able()) { this.set({ at: 'trouble', what: 'cannot' }); return }
    gear.hush()
    this.set({ at: 'asking' })
    const fail = (what: Trouble) => { if (mine !== this.run) return; this.run++; this.end(); this.set({ at: 'trouble', what }) }

    let stream: MediaStream
    try { stream = await gear.ask() } catch (e) { fail(troubleOf(e)); return }
    const tracks = stream.getTracks(), release = () => { for (const t of tracks) t.stop() }
    // Left, or out of sight, while the browser was asking: the microphone goes straight back.
    if (mine !== this.run) { release(); return }
    if (gear.hidden()) { release(); this.set(IDLE); return }
    let over = false
    this.undo.push(release, () => { over = true })
    /** Something to put back when the take is over, or at once if it is already. */
    const later = (fn: () => void) => { if (over) fn(); else this.undo.push(fn) }

    const parts: Blob[] = [], levels: Level[] = []
    let r: MediaRecorder, since = 0, why: Why = 'pressed', stopped = 0, asked = false, most = 0
    try { r = gear.recorder(stream) } catch { fail('cannot'); return }
    this.undo.push(() => { r.onstart = r.ondataavailable = r.onstop = r.onerror = null; if (r.state !== 'inactive') r.stop() })

    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
    r.onstop = () => {
      // It can stop by itself, when the microphone goes.
      if (!asked) { why = 'cut'; stopped = gear.now(); asked = true }
      const type = r.mimeType || parts[0]?.type || ''
      this.end()
      void new Blob(parts).arrayBuffer().then((bytes) => {
        if (mine !== this.run) return
        if (!bytes.byteLength) { fail('empty'); return }
        this.set(IDLE)
        this.onTake({ bytes, type, ms: Math.max(0, stopped - since), why, levels, silent: levels.length > 20 && most < SILENT })
      }, () => fail('empty'))
      if (this.state.at === 'recording') this.set({ at: 'stopping' })
    }
    this.finish = (x) => {
      if (asked) return
      asked = true; why = x; stopped = gear.now()
      this.set({ at: 'stopping' })
      try { if (r.state !== 'inactive') r.stop() } catch { fail('empty'); return }
      // A phone can stop the clock while the page is out of sight, so there it gets its time again on the way back.
      const wait = (more: boolean) => { const id = setTimeout(() => { if (more || gear.hidden()) wait(false); else fail('empty') }, HAND_OVER_MS); later(() => clearTimeout(id)) }
      wait(x === 'hidden')
    }
    r.onerror = () => this.finish?.('broke')
    // It says "Recording" once it is, so nobody talks to a browser that hasn't begun.
    let begun: () => void = () => undefined
    const going = new Promise<void>((ok) => { begun = ok }), late = setTimeout(() => begun(), BEGINS_MS)
    this.undo.push(() => { clearTimeout(late); begun() })
    r.onstart = () => begun()
    try { r.start() } catch { fail('cannot'); return }
    await going
    if (over || asked) return
    clearTimeout(late)
    if (gear.hidden()) { this.run++; this.end(); this.set(IDLE); return }
    since = gear.now()

    let ears: Ears | null = null
    try { ears = gear.ears(stream) } catch { /* it records all the same */ }
    this.set({ at: 'recording', since, heard: null })
    if (ears) {
      const on = ears
      this.undo.push(() => on.close())
      const id = setInterval(() => {
        const v = on.read()
        if (v === null || this.state.at !== 'recording') return
        this.level = v
        most = Math.max(most, v)
        levels.push({ t: gear.now() - since, v })
        const heard = this.state.heard || v >= HEARD
        if (heard !== this.state.heard) this.set({ ...this.state, heard })
      }, EVERY_MS)
      this.undo.push(() => clearInterval(id))
    }
    const long = setTimeout(() => this.finish?.('long'), LONGEST_MS)
    this.undo.push(() => clearTimeout(long), gear.onHidden(() => this.finish?.('hidden')))
    for (const t of tracks) {
      let muted: ReturnType<typeof setTimeout> | undefined
      const mute = () => { clearTimeout(muted); muted = setTimeout(() => this.finish?.('cut'), MUTED_MS) }, back = () => clearTimeout(muted), gone = () => this.finish?.('cut')
      t.addEventListener('mute', mute); t.addEventListener('unmute', back); t.addEventListener('ended', gone)
      this.undo.push(() => { clearTimeout(muted); t.removeEventListener('mute', mute); t.removeEventListener('unmute', back); t.removeEventListener('ended', gone) })
    }
    void gear.awake().then(later, () => undefined)
  }
}

// ---------- the device ----------

/** What to record in: the first that this browser can both make and play. Apple's browsers make MP4 best; the rest, WebM or Ogg. */
export function typeFor(apple: boolean, makes: (t: string) => boolean, plays: (t: string) => boolean): string | null {
  const rest = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'], mp4 = ['audio/mp4']
  return (apple ? [...mp4, ...rest] : [...rest, ...mp4]).find((t) => makes(t) && plays(t)) ?? null
}
/** Speech at this rate is clear, and three minutes of it is about a megabyte and a half. */
const BITS = 64_000

type Nav = Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }
type Ctx = typeof AudioContext

export function deviceGear(hush: () => void = () => undefined): Gear {
  return {
    able: () => typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof MediaRecorder === 'function',
    ask: async () => navigator.mediaDevices.getUserMedia({ audio: true }),
    recorder: (stream) => {
      const type = typeFor(navigator.vendor.startsWith('Apple'), (t) => MediaRecorder.isTypeSupported(t), (t) => new Audio().canPlayType(t) !== '')
      try { return new MediaRecorder(stream, { audioBitsPerSecond: BITS, ...(type ? { mimeType: type } : {}) }) } catch { return new MediaRecorder(stream) }
    },
    ears: (stream) => {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctx }).webkitAudioContext
      if (!AC) return null
      const ctx = new AC(), close = () => { void ctx.close().catch(() => undefined) }
      let from: MediaStreamAudioSourceNode
      try { from = ctx.createMediaStreamSource(stream) } catch { close(); return null }
      const ear = ctx.createAnalyser()
      ear.fftSize = 2048
      from.connect(ear)
      if (ctx.state !== 'running') void ctx.resume().catch(() => undefined)
      const wave = new Float32Array(ear.fftSize)
      return {
        // Asleep, it reads as silence. That isn't what the microphone hears, so it says nothing.
        read: () => { if (ctx.state !== 'running') return null; ear.getFloatTimeDomainData(wave); return loudness(wave) },
        close: () => { from.disconnect(); close() },
      }
    },
    awake: async () => { const lock = await (navigator as Nav).wakeLock?.request('screen'); return () => { void lock?.release().catch(() => undefined) } },
    hush: () => { hushSpeech(); hush() },
    hidden: () => document.visibilityState === 'hidden',
    onHidden: (fn) => {
      const look = () => { if (document.visibilityState === 'hidden') fn() }
      document.addEventListener('visibilitychange', look)
      window.addEventListener('pagehide', fn)
      return () => { document.removeEventListener('visibilitychange', look); window.removeEventListener('pagehide', fn) }
    },
    now: () => performance.now(),
  }
}

/** The root mean square of a wave between -1 and 1. */
export function loudness(wave: ArrayLike<number>): number {
  let sum = 0
  for (let i = 0; i < wave.length; i++) sum += wave[i] ** 2
  return wave.length ? Math.sqrt(sum / wave.length) : 0
}
