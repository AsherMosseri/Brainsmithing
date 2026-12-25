// The device's own voice, for spelling words. Only a voice that lives on the
// device is used, so nothing is sent anywhere and it works offline. It speaks
// when asked and never by itself, and stops when the page is hidden.
//
// Browsers differ: some list no voices until a moment after the page loads,
// some list ones that never make a sound. So a voice counts as working only
// until it fails: an error, or no start within a few seconds, and the screen
// goes on without it.

export type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'default' | 'name'>

/** The voice to use: on the device, in English, American first, then the device's own pick. Null when there's none. */
export function pickVoice<V extends Voice>(voices: readonly V[]): V | null {
  const lang = (v: V) => v.lang.replace('_', '-').toLowerCase()
  const score = (v: V) => (lang(v) === 'en-us' ? 4 : 0) + (v.default ? 2 : 0) + (NOVELTY.test(v.name) ? -8 : 0)
  const ok = voices.filter((v) => v.localService && /^en(-|$)/.test(lang(v)))
  return ok.length ? ok.reduce((a, b) => (score(b) > score(a) ? b : a)) : null
}
/** Joke and robot voices some computers list beside the real ones. */
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|organ|pipe|ralph|superstar|trinoids|whisper|wobble|zarvox)\b/i

/** Milliseconds a voice has to start in. */
export const START_MS = 4000
/** A little slower than talk. */
export const RATE = 0.9

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null)
export const currentVoice = (): SpeechSynthesisVoice | null => { const s = synth(); return s ? pickVoice(s.getVoices()) : null }

/** Calls back whenever the device's list of voices changes; returns how to stop. */
export function onVoices(fn: () => void): () => void {
  const s = synth()
  if (!s?.addEventListener) return () => undefined
  s.addEventListener('voiceschanged', fn)
  return () => s.removeEventListener('voiceschanged', fn)
}

/** Counts up with each thing said, so an old one's events are told from the new one's. */
let turn = 0
/** Kept while they're spoken: a browser may drop one nothing holds, and its events with it. */
let speaking: SpeechSynthesisUtterance[] = []

/** Says these one after another. `done` hears how it ended: 'said', 'stopped' (by stop() or another say), or 'failed' (no voice, or it never made a sound). */
export function say(parts: readonly string[], done: (how: 'said' | 'stopped' | 'failed') => void): void {
  stop()
  const s = synth(), voice = currentVoice(), mine = ++turn
  if (!s || !voice) { done('failed'); return }
  let over = false
  const end = (how: 'said' | 'stopped' | 'failed') => {
    if (over) return
    over = true
    clearTimeout(late)
    if (how === 'failed') { speaking = []; s.cancel() }
    done(mine === turn ? how : 'stopped')
  }
  const late = setTimeout(() => end('failed'), START_MS)
  speaking = parts.map((text, i) => {
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = RATE
    u.onstart = () => clearTimeout(late)
    u.onerror = (e) => end(e.error === 'interrupted' || e.error === 'canceled' ? 'stopped' : 'failed')
    if (i === parts.length - 1) u.onend = () => end('said')
    return u
  })
  for (const u of speaking) s.speak(u)
}

/** Stops at once. */
export function stop(): void {
  turn++
  speaking = []
  const s = synth()
  // Only when there's something to stop: Safari can drop what's said right after a cancel.
  if (s && (s.speaking || s.pending)) s.cancel()
}
