// The words on Settings: a switch says what it does in a line, and what that
// leaves out is a tap away.

import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, expect, it, vi } from 'vitest'
import type { Booted } from '../app/boot.ts'
import { empty } from '../engine/fold.ts'
import { Ctx } from './ctx.tsx'
import { SettingsScreen } from './Settings.tsx'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))

let html = ''
beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false })); vi.stubGlobal('location', { host: 'preview.test' })
  const nothing = () => undefined, store = { derived: empty(), writer: 'waaaaa', pieces: null, subscribe: () => nothing, sync: { unsyncedSince: null, pending: 0 } }
  const booted = { store, clockSkew: () => null, onUser: () => nothing, signedIn: () => null, authKnown: () => true, refused: () => null, signInError: () => null } as unknown as Booted
  html = renderToStaticMarkup(<Ctx.Provider value={{ booted, router: { current: () => 'settings', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}><SettingsScreen /></Ctx.Provider>)
})
const switches = () => [...html.matchAll(/<label class="toggle"><span>([^<]+)<small>(.*?)<\/small>/g)].map((m) => [m[1], m[2]])

it('says what each switch does in one short line', () => {
  expect(switches().map(([name]) => name)).toEqual(['Countdown timer', 'Pause new material', 'Math', 'English', 'Word of the day', 'Spelling', 'Reading', 'Writing', 'Trivia', 'FTC drive coaching', 'Single-key shortcuts'])
  for (const [name, says] of switches()) {
    expect(says.length, name).toBeLessThanOrEqual(90)
    expect(says.match(/[.?!](?= |$)/g)!.length, name).toBeLessThanOrEqual(2)
  }
})

it('fits each one on a line of a phone, and keeps what it says about your answers', () => {
  for (const [name, says] of switches().filter(([name]) => name !== 'Single-key shortcuts')) expect(says.length, name).toBeLessThanOrEqual(42)
  // Where the answers are and how to get them out, in the open.
  const open = html.replace(/<details.*?<\/details>/g, '')
  for (const x of ['answers stay on this device', 'Keep the app and answers offline', 'Save a backup', 'Restore a backup']) expect(open).toContain(x)
})

it('keeps the rest in a fold: what math covers, and when each one comes', () => {
  const [, fold] = /<details class="plan-in"><summary>What each one covers<\/summary>(.*?)<\/details>/.exec(html)!
  for (const x of ['Arithmetic', 'fractions', 'ratios', 'algebra', 'functions and graphs', 'logs', 'matrices', 'geometry', 'trigonometry', 'statistics and probability', 'logic and networks', 'contest problems', 'calculus']) expect(fold).toContain(x)
  const names = switches().map(([name]) => name)
  for (const [, k] of fold.matchAll(/<strong>(.*?)\.<\/strong>/g)) expect(names).toContain(k)
  // Gone from Today, so never named here.
  expect(html).not.toContain('If you’d like more')
})
