// The drill's tones: short sine and triangle notes from a Web Audio
// oscillator, made here. Deliberately unlike the field's own sounds (no
// buzzer, bell, whistle or fanfare, and never FIRST's audio files): a soft
// rising pair for an event, one low note when a period starts, a falling
// pair at the end. The cue text is always on screen too.

type Note = { hz: number; at: number; len: number; type?: OscillatorType }

const SHAPES: Record<'event' | 'phase' | 'end', Note[]> = {
  event: [{ hz: 660, at: 0, len: 0.09 }, { hz: 880, at: 0.1, len: 0.12 }],
  phase: [{ hz: 392, at: 0, len: 0.35, type: 'triangle' }],
  end: [{ hz: 587, at: 0, len: 0.18, type: 'triangle' }, { hz: 392, at: 0.2, len: 0.3, type: 'triangle' }],
}

interface AudioSessionLike { type: string }

let ctx: AudioContext | null = null
let sessionBefore: string | null = null

const session = (): AudioSessionLike | undefined => (navigator as Navigator & { audioSession?: AudioSessionLike }).audioSession

/**
 * Call from the tap that starts the drill: iOS only lets a page start audio
 * from a gesture. Where the browser allows it (Safari's audioSession), tones
 * play as media, so they're heard with the ring switch on silent.
 */
export function primeTones(): void {
  try {
    const s = session()
    if (s && sessionBefore === null) { sessionBefore = s.type; s.type = 'playback' }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx ??= new AC()
    // Safari also has 'interrupted', after a call or the app being in the background.
    if (ctx.state !== 'running' && ctx.state !== 'closed') void ctx.resume().catch(() => undefined)
  } catch {
    ctx = null // no audio: the cues still show
  }
}

export function tone(kind: keyof typeof SHAPES): void {
  const c = ctx
  if (!c || c.state === 'closed') return
  try {
    const t0 = c.currentTime + 0.01
    for (const n of SHAPES[kind]) {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = n.type ?? 'sine'
      osc.frequency.value = n.hz
      // A short ramp in and out: no click at either end.
      gain.gain.setValueAtTime(0, t0 + n.at)
      gain.gain.linearRampToValueAtTime(0.25, t0 + n.at + 0.015)
      gain.gain.linearRampToValueAtTime(0, t0 + n.at + n.len)
      osc.connect(gain).connect(c.destination)
      osc.start(t0 + n.at)
      osc.stop(t0 + n.at + n.len + 0.02)
    }
  } catch {
    // A tone that can't play is skipped; the drill goes on.
  }
}

/** After the drill: give the audio session back. The context stays for the next run. */
export function releaseTones(): void {
  const s = session()
  try { if (s && sessionBefore !== null) s.type = sessionBefore } catch { /* read-only in some browsers */ }
  sessionBefore = null
}
