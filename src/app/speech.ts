// The device's own voice, for spelling words, Spanish sentences, and Spanish and
// Italian by ear. Only a voice that lives on the device is used, so nothing is
// sent anywhere and it works offline. It speaks
// when asked and never by itself, and stops when the page is hidden.
//
// Browsers differ: some list no voices until a moment after the page loads,
// some list ones that never make a sound. So a voice counts as working only
// until it fails: an error, or no start within a few seconds, and the screen
// goes on without it.

export type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'default' | 'name'>

export type Tongue = 'en' | 'es' | 'it'
/** Where each language's voice should be from, best first. */
const FROM: Readonly<Record<Tongue, readonly string[]>> = { en: ['en-us'], es: ['es-mx', 'es-us', 'es-419'], it: ['it-it'] }
/** The voice to use: on the device, in the language, from the first place on its list, then the device's own pick. Null when there's none. */
export function pickVoice<V extends Voice>(voices: readonly V[], tongue: Tongue = 'en'): V | null {
  const lang = (v: V) => v.lang.replace('_', '-').toLowerCase()
  const score = (v: V) => (FROM[tongue].includes(lang(v)) ? 4 * (FROM[tongue].length - FROM[tongue].indexOf(lang(v))) : 0) + (v.default ? 2 : 0) + (NOVELTY.test(v.name) ? -4 * FROM[tongue].length - 4 : ROBOT.test(v.name) ? -1 : FINER.test(v.name) ? 1 : 0)
  const ok = voices.filter((v) => v.localService && lang(v).split('-')[0] === tongue)
  return ok.length ? ok.reduce((a, b) => (score(b) > score(a) ? b : a)) : null
}
/** Joke and robot voices some computers list beside the real ones. */
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|organ|pipe|ralph|superstar|trinoids|whisper|wobble|zarvox)\b/i

/** The small robot voices Apple's devices have in many languages. They'll do, when there's no better one from the same place. */
const ROBOT = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i
/** The bigger download of a voice, which is easier to follow. */
const FINER = /\b(enhanced|premium)\b/i

/** Milliseconds a voice has to start in. */
export const START_MS = 4000
/** A little slower than talk. */
export const RATE = 0.9

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null)
export const currentVoice = (tongue: Tongue = 'en'): SpeechSynthesisVoice | null => { const s = synth(); return s ? pickVoice(s.getVoices(), tongue) : null }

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
export function say(parts: readonly string[], done: (how: 'said' | 'stopped' | 'failed') => void, tongue: Tongue = 'en', rate = RATE): void {
  stop()
  const s = synth(), voice = currentVoice(tongue), mine = ++turn
  if (!s || !voice) { done('failed'); return }
  let over = false
  const end = (how: 'said' | 'stopped' | 'failed') => {
    if (over) return
    over = true
    clearTimeout(late)
    // An old one can fail late, and what's being said by then isn't its to stop.
    if (how === 'failed' && mine === turn) { speaking = []; s.cancel() }
    done(mine === turn ? how : 'stopped')
  }
  const late = setTimeout(() => end('failed'), START_MS)
  speaking = parts.map((text, i) => {
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = rate
    u.onstart = () => clearTimeout(late)
    u.onerror = (e) => end(e.error === 'interrupted' || e.error === 'canceled' ? 'stopped' : 'failed')
    if (i === parts.length - 1) u.onend = () => end('said')
    return u
  })
  for (const u of speaking) s.speak(u)
}

/** One button's own voice: `hush` stops what it was last asked to say, however often it was asked, and nothing that anything else is saying. */
export function speaker(tongue: Tongue): { hear: (text: string | readonly string[], onFail: () => void, rate?: number) => void; hush: () => void } {
  let asked = 0, on = false
  return {
    hear: (text, onFail, rate) => {
      const mine = ++asked
      on = true
      // The one before ends as this one starts, and says so after: only the last one's end is this button going quiet.
      say(typeof text === 'string' ? [text] : text, (how) => { if (mine === asked) on = false; if (how === 'failed') onFail() }, tongue, rate)
    },
    hush: () => { if (on) stop() },
  }
}

/** Stops at once. */
export function stop(): void {
  turn++
  speaking = []
  const s = synth()
  // Only when there's something to stop: Safari can drop what's said right after a cancel.
  if (s && (s.speaking || s.pending)) s.cancel()
}
