// Playing a recording back. One at a time: starting one stops any other, and
// starting to record stops them all. The bytes get an address only when they're
// first played, and it's given back when the player goes.

export type ClipState = 'still' | 'playing' | 'paused' | 'failed'
export interface ClipGear {
  sound(url: string): HTMLAudioElement
  address(b: Blob): string
  forget(url: string): void
}
const device: ClipGear = { sound: (url) => new Audio(url), address: (b) => URL.createObjectURL(b), forget: (url) => URL.revokeObjectURL(url) }

const playing = new Set<Clip>()
/** Stops whatever is playing. */
export const hushClips = (): void => { for (const c of playing) c.pause() }

export class Clip {
  state: ClipState = 'still'
  /** Seconds in. */
  at = 0
  private readonly listeners = new Set<() => void>()
  private readonly bytes: ArrayBuffer
  private readonly type: string
  private readonly gear: ClipGear
  private el: HTMLAudioElement | null = null
  private url: string | null = null
  constructor(bytes: ArrayBuffer, type: string, gear: ClipGear = device) { this.bytes = bytes; this.type = type; this.gear = gear }

  readonly subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  /** One value for all of it, for a screen to compare. */
  readonly read = (): string => `${this.state} ${Math.floor(this.at)}`
  private set(state: ClipState, at = this.at) { this.state = state; this.at = at; if (state !== 'playing') playing.delete(this); for (const fn of this.listeners) fn() }

  toggle(): void { if (this.state === 'playing') this.pause(); else this.play() }
  private play() {
    hushClips()
    playing.add(this)
    if (!this.el) {
      this.url = this.gear.address(new Blob([this.bytes], { type: this.type }))
      const el = this.gear.sound(this.url)
      el.ontimeupdate = () => { if (this.state === 'playing') this.set('playing', el.currentTime) }
      el.onended = () => { el.currentTime = 0; this.set('still', 0) }
      // A call, or a headset coming out, can stop it from outside.
      el.onpause = () => { if (this.state === 'playing' && !el.ended) this.set('paused') }
      el.onerror = () => this.set('failed')
      this.el = el
    }
    const { el } = this
    // From the press itself: a phone plays nothing that wasn't asked for.
    this.set('playing')
    void el.play().catch((e: unknown) => { if (this.el === el && (e as { name?: string } | null)?.name !== 'AbortError') this.set('failed') })
  }
  pause(): void {
    if (this.state !== 'playing') return
    this.set('paused')
    this.el?.pause()
  }
  /** The player is gone: stop, and give the address back. */
  free(): void {
    const { el, url } = this
    this.el = this.url = null
    playing.delete(this)
    if (el) { el.ontimeupdate = el.onended = el.onpause = el.onerror = null; el.pause(); el.removeAttribute('src'); el.load() }
    if (url) this.gear.forget(url)
    this.state = 'still'; this.at = 0
  }
}
