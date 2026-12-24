import { describe, expect, it } from 'vitest'
import { isSkewed, measureSkew, skewFrom } from './clock.ts'
import { addUsage, overLimit } from './usage.ts'

describe('clock skew', () => {
  const server = Date.UTC(2026, 11, 4, 17, 0, 0)
  it('reads the Date header against the request midpoint', () => {
    const date = new Date(server).toUTCString()
    expect(skewFrom(date, server - 100, server + 100)).toBe(500)
    expect(skewFrom(date, server + 10 * 60_000, server + 10 * 60_000)).toBe(-10 * 60_000 + 500)
    expect(skewFrom(null, 0, 0)).toBeNull()
    expect(skewFrom('nonsense', 0, 0)).toBeNull()
  })
  it('doesn’t blame the device when the page came from the host’s cache', async () => {
    // Vercel stamps Date when it answers, and Age is how long its copy has been cached (days, between deploys).
    const cached = async () => new Response(null, { headers: { date: new Date(server).toUTCString(), age: '204000' } })
    expect(isSkewed(await measureSkew(cached, () => server))).toBe(false)
  })
  it('flags more than 5 minutes either way', () => {
    expect(isSkewed(4 * 60_000)).toBe(false)
    expect(isSkewed(-6 * 60_000)).toBe(true)
    expect(isSkewed(null)).toBe(false)
  })
  it('measures with a HEAD request, and gives up quietly offline', async () => {
    const ok = async () => new Response(null, { headers: { date: new Date(server).toUTCString() } })
    expect(await measureSkew(ok, () => server - 7 * 60_000)).toBe(7 * 60_000 + 500)
    expect(await measureSkew(async () => { throw new TypeError('offline') }, () => 0)).toBeNull()
  })
})

describe('firestore usage', () => {
  it('adds up per day and starts over on a new day', () => {
    let u = addUsage(null, 100, 3, 10)
    u = addUsage(u, 100, 1, 5)
    expect(u).toEqual({ day: 100, reads: 4, writes: 15 })
    expect(addUsage(u, 101, 1, 0)).toEqual({ day: 101, reads: 1, writes: 0 })
    expect(overLimit({ day: 1, reads: 5001, writes: 2001 })).toEqual(['reads', 'writes'])
    expect(overLimit(u)).toEqual([])
  })
})
