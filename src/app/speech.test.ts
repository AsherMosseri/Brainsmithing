import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { currentVoice, pickVoice, say, speaker, START_MS, stop, type Voice } from './speech.ts'

const voice = (name: string, lang: string, o: Partial<Voice> = {}): Voice => ({ name, lang, localService: true, default: false, ...o })

describe('the voice', () => {
  it('is an English one on the device, American first, then the device’s own pick', () => {
    const us = voice('Samantha', 'en-US'), gb = voice('Daniel', 'en-GB', { default: true })
    expect(pickVoice([gb, us])).toBe(us)
    expect(pickVoice([gb, voice('Paulina', 'es-MX')])).toBe(gb)
    expect(pickVoice([voice('Android', 'en_US')])?.name).toBe('Android')
  })
  it('is never one that sends the words to a service, nor another language’s, nor a joke when there’s a real one', () => {
    expect(pickVoice([voice('Cloud', 'en-US', { localService: false }), voice('Monica', 'es-ES')])).toBeNull()
    expect(pickVoice([voice('Bubbles', 'en-US'), voice('Karen', 'en-AU')])?.name).toBe('Karen')
    expect(pickVoice([])).toBeNull()
  })
})

describe('the voice for Spanish', () => {
  const mx = voice('Paulina', 'es-MX'), us = voice('Android', 'es_US'), es = voice('Mónica', 'es-ES', { default: true }), en = voice('Samantha', 'en-US')
  it('is Mexico’s, then the United States’, then any Spanish one', () => {
    expect(pickVoice([en, es, us, mx], 'es')).toBe(mx); expect(pickVoice([en, es, us], 'es')).toBe(us); expect(pickVoice([en, es, voice('x', 'es-419')], 'es')?.name).toBe('x'); expect(pickVoice([en, es], 'es')).toBe(es)
  })
  it('is never an English one, nor one that sends the words away', () => {
    expect(pickVoice([en], 'es')).toBeNull(); expect(pickVoice([voice('Google español', 'es-MX', { localService: false })], 'es')).toBeNull()
    // Estonian's code starts with e too, and Spanish isn't read for English.
    expect(pickVoice([voice('x', 'et-EE')], 'es')).toBeNull(); expect(pickVoice([mx, es])).toBeNull()
  })
})

describe('the voice for Italian', () => {
  const it_ = voice('Alice', 'it-IT'), ch = voice('x', 'it-CH', { default: true }), es = voice('Paulina', 'es-MX')
  it('is Italy’s, then any Italian one, and never another language’s', () => {
    expect(pickVoice([es, ch, it_], 'it')).toBe(it_); expect(pickVoice([es, ch], 'it')).toBe(ch); expect(pickVoice([es], 'it')).toBeNull(); expect(pickVoice([voice('Google italiano', 'it-IT', { localService: false })], 'it')).toBeNull()
  })
})

describe('a clearer voice', () => {
  it('comes before the small robot ones from the same place, and the bigger download before both', () => {
    const eddy = voice('Eddy (Spanish (Mexico))', 'es-MX'), plain = voice('Paulina', 'es-MX'), fine = voice('Paulina (Enhanced)', 'es-MX'), spain = voice('Mónica', 'es-ES')
    expect(pickVoice([eddy, plain], 'es')).toBe(plain); expect(pickVoice([eddy, plain, fine], 'es')).toBe(fine)
    // Where it's from still counts for more, and a robot is better than nothing.
    expect(pickVoice([spain, eddy], 'es')).toBe(eddy); expect(pickVoice([eddy], 'es')).toBe(eddy); expect(pickVoice([voice('Rocko (Italian (Italy))', 'it-IT'), voice('Bubbles', 'it-IT')], 'it')?.name).toMatch(/^Rocko/)
  })
})

class Utter { voice: unknown; lang = ''; rate = 1; onstart?: () => void; onend?: () => void; onerror?: (e: { error: string }) => void; text: string; constructor(text: string) { this.text = text } }
describe('saying something', () => {
  let queue: Utter[] = [], voices: Voice[] = [], cancels = 0
  beforeEach(() => {
    vi.useFakeTimers()
    queue = []; cancels = 0; voices = [voice('Samantha', 'en-US')]
    const speechSynthesis = { get speaking() { return queue.length > 0 }, pending: false, getVoices: () => voices, speak: (u: Utter) => queue.push(u), cancel: () => { cancels++; queue = [] } }
    vi.stubGlobal('window', { speechSynthesis, SpeechSynthesisUtterance: Utter })
    vi.stubGlobal('SpeechSynthesisUtterance', Utter)
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

  it('says each part in turn and tells when the last one ends', () => {
    const done = vi.fn()
    say(['rhythm', 'The rhythm was steady.', 'rhythm'], done)
    expect(queue.map((u) => u.text)).toEqual(['rhythm', 'The rhythm was steady.', 'rhythm'])
    expect(queue[0].lang).toBe('en-US')
    queue[0].onstart?.()
    vi.advanceTimersByTime(START_MS * 3)
    expect(done).not.toHaveBeenCalled()
    queue[2].onend?.()
    expect(done.mock.calls).toEqual([['said']])
  })
  it('fails when there’s no voice, when it errs, and when it never starts', () => {
    const a = vi.fn(), b = vi.fn(), c = vi.fn()
    voices = []
    expect(currentVoice()).toBeNull()
    say(['x'], a)
    expect(a).toHaveBeenCalledWith('failed')
    voices = [voice('Samantha', 'en-US')]
    say(['x'], b)
    queue[0].onerror?.({ error: 'synthesis-failed' })
    expect(b).toHaveBeenCalledWith('failed')
    say(['x'], c)
    vi.advanceTimersByTime(START_MS)
    expect(c.mock.calls).toEqual([['failed']])
  })
  it('stops for stop(), and for the next thing said, without calling that a failure', () => {
    const a = vi.fn(), b = vi.fn()
    say(['x'], a)
    const old = queue[0]
    say(['y'], b)
    old.onerror?.({ error: 'interrupted' })
    expect(a.mock.calls).toEqual([['stopped']])
    const now = queue[0]
    stop()
    now.onerror?.({ error: 'canceled' })
    vi.advanceTimersByTime(START_MS * 2)
    expect(b.mock.calls).toEqual([['stopped']])
    expect(cancels).toBe(2)
  })
  it('one that fails late, by an error or by never starting, leaves what’s being said since alone', () => {
    const a = vi.fn(), b = vi.fn(), c = vi.fn()
    say(['x'], a); const first = queue[0]
    say(['y'], b)
    const before = cancels
    first.onerror?.({ error: 'synthesis-failed' })
    expect(a.mock.calls).toEqual([['stopped']]); expect(cancels).toBe(before); expect(queue.map((u) => u.text)).toEqual(['y'])
    // The second never hears that it was cut off, and its wait runs out while the third is talking.
    vi.advanceTimersByTime(START_MS - 1); say(['z'], c); queue[0].onstart?.()
    const then = cancels
    vi.advanceTimersByTime(START_MS)
    expect(b.mock.calls).toEqual([['stopped']]); expect(cancels).toBe(then); expect(queue.map((u) => u.text)).toEqual(['z'])
    // Its own failure still stops it.
    queue[0].onerror?.({ error: 'synthesis-failed' })
    expect(c.mock.calls).toEqual([['failed']]); expect(cancels).toBe(then + 1); expect(queue).toEqual([])
  })
  it('takes its speed and several sentences from whoever asks, and its own speed otherwise', () => {
    voices = [voice('Alice', 'it-IT')]
    speaker('it').hear(['Uno.', 'Due.'], () => undefined, 0.7)
    expect(queue.map((u) => [u.text, u.rate, u.lang])).toEqual([['Uno.', 0.7, 'it-IT'], ['Due.', 0.7, 'it-IT']])
    speaker('it').hear('Tre.', () => undefined)
    expect(queue.map((u) => u.rate)).toEqual([0.9])
  })
  it('one button asked twice is still talking the second time, so leaving stops it', () => {
    voices = [voice('Paulina', 'es-MX')]
    const failed = vi.fn(), b = speaker('es')
    b.hear('Hola.', failed)
    const first = queue[0]
    b.hear('Hola.', failed)
    // The browser tells the first one it was cut off only now.
    first.onerror?.({ error: 'interrupted' })
    const before = cancels
    b.hush()
    expect(cancels).toBe(before + 1); expect(queue).toEqual([]); expect(failed).not.toHaveBeenCalled()
  })
  it('one button never stops what another is saying, once its own is over', () => {
    voices = [voice('Paulina', 'es-MX')]
    const a = speaker('es'), b = speaker('es'), none = () => undefined
    a.hear('Uno.', none); queue[0].onend?.(); queue = []
    b.hear('Dos.', none)
    const before = cancels
    a.hush()
    expect(cancels).toBe(before); expect(queue.map((u) => u.text)).toEqual(['Dos.'])
  })
})
