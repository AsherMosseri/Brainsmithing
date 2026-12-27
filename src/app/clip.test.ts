import { describe, expect, it } from 'vitest'
import { Clip, hushClips, type ClipGear } from './clip.ts'

function player() {
  const urls = new Set<string>(), els: Fake[] = []
  let made = 0, answer: () => Promise<void> = async () => undefined
  class Fake { currentTime = 0; ended = false; src: string; paused = true; ontimeupdate?: () => void; onended?: () => void; onpause?: () => void; onerror?: () => void
    constructor(src: string) { this.src = src }
    play() { this.paused = false; return answer() } pause() { this.paused = true } removeAttribute() { this.src = '' } load() { /* nothing to load */ } }
  const gear: ClipGear = { sound: (u) => { const e = new Fake(u); els.push(e); return e as unknown as HTMLAudioElement }, address: () => { const u = `blob:${++made}`; urls.add(u); return u }, forget: (u) => { urls.delete(u) } }
  return { urls, els, gear, refuse: (name: string) => { answer = async () => { throw Object.assign(new Error(name), { name }) } }, clip: () => new Clip(new ArrayBuffer(8), 'audio/mp4', gear) }
}
const soon = () => new Promise((r) => setTimeout(r))

describe('a clip', () => {
  it('has no address until it’s played, one while it’s there, and none once it’s gone', () => {
    const p = player(), c = p.clip()
    expect(p.urls.size).toBe(0)
    c.toggle(); c.toggle(); c.toggle()
    expect(p.urls.size).toBe(1); expect(p.els).toHaveLength(1); expect(c.state).toBe('playing')
    c.free()
    expect(p.urls.size).toBe(0); expect(p.els[0].paused).toBe(true); expect(p.els[0].src).toBe(''); expect(c.state).toBe('still')
    // The same player can be used again: React's strict mode does.
    c.toggle(); expect(p.urls.size).toBe(1); c.free(); expect(p.urls.size).toBe(0)
  })
  it('plays, pauses where it is, and goes back to the start at the end', () => {
    const p = player(), c = p.clip(), seen: string[] = []
    c.subscribe(() => seen.push(c.read()))
    c.toggle(); const [el] = p.els
    el.currentTime = 2.4; el.ontimeupdate!()
    c.toggle()
    expect([c.state, c.at, el.paused]).toEqual(['paused', 2.4, true])
    c.toggle(); el.onended!()
    expect([c.state, c.at, el.currentTime]).toEqual(['still', 0, 0])
    expect(seen).toEqual(['playing 0', 'playing 2', 'paused 2', 'playing 2', 'still 0'])
  })
  it('is the only one playing, and hushes when a take begins', () => {
    const p = player(), a = p.clip(), b = p.clip()
    a.toggle(); b.toggle()
    expect([a.state, b.state]).toEqual(['paused', 'playing']); expect(p.els[0].paused).toBe(true)
    hushClips()
    expect(b.state).toBe('paused')
    a.free(); b.free()
  })
  it('stopped from outside, it says so; what won’t play says that; a press too quick to play isn’t a failure', async () => {
    const p = player(), a = p.clip()
    a.toggle(); p.els[0].onpause!()
    expect(a.state).toBe('paused')
    p.refuse('AbortError'); a.toggle(); await soon(); expect(a.state).toBe('playing')
    p.refuse('NotSupportedError'); const b = p.clip(); b.toggle(); await soon(); expect(b.state).toBe('failed')
  })
})
