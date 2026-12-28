// Answers to letters on this device: kept as they're typed, cleared for good,
// taken up again by another window, and never on their way anywhere else.

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it } from 'vitest'
import { blankCarta } from '../subjects/cartas/catalog.ts'
import { CartaStore, type KeptCarta } from './cartas.ts'

const open = (idb: IDBFactory, channel?: string) => CartaStore.open('brainsmithing-cartas', idb, channel), A = 'cartas.escribe.familia', B = 'cartas.escribe.planes'

it('keeps each change at once, one answer to a letter, and has them all when it’s opened again', async () => {
  const idb = new IDBFactory(), s = await open(idb)
  for (const text of ['H', 'Ho', 'Hola, Lucía:']) s.keep({ ...blankCarta(A), text })
  s.keep({ ...blankCarta(B), text: '¡Hola, Dani!', stage: 'look', ticks: [0, 2] })
  await s.settled()
  const again = await open(idb)
  expect([...again.all.keys()].sort()).toEqual([A, B]); expect(again.all.get(A)).toMatchObject({ text: 'Hola, Lucía:', stage: 'write', done: false }); expect(again.all.get(B)).toMatchObject({ stage: 'look', ticks: [0, 2] })
})
it('clears one for good, and leaves the others', async () => {
  const idb = new IDBFactory(), s = await open(idb)
  s.keep({ ...blankCarta(A), text: 'uno' }); s.keep({ ...blankCarta(B), text: 'dos' })
  await s.remove(A)
  expect([...s.all.keys()]).toEqual([B]); expect([...(await open(idb)).all.keys()]).toEqual([B])
})
it('takes one from an older or a newer version of the app as well as it can', async () => {
  const idb = new IDBFactory(), s = await open(idb)
  s.keep({ id: A, text: undefined, stage: 'sent', ticks: 'x', done: 'yes' } as unknown as KeptCarta)
  await s.settled()
  expect((await open(idb)).all.get(A)).toEqual({ id: A, at: expect.any(Number), text: '', stage: 'write', ticks: [], done: false })
})
it('lasts until the app is closed where the device keeps nothing, and says so', () => {
  const s = CartaStore.memory()
  s.keep({ ...blankCarta(A), text: 'Hola' })
  expect(s.failing).toBe(true); expect(s.all.get(A)!.text).toBe('Hola')
})
it('is known to its own page and nobody else: no backup, no sync, no way out', () => {
  const files = import.meta.glob(['../**/*.ts', '../**/*.tsx', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const who = Object.entries(files).filter(([, text]) => /sync\/cartas\.ts|from '\.\/cartas\.ts'|brainsmithing-cartas/.test(text)).map(([name]) => name.replace('../', '')).filter((n) => !n.startsWith('gen/')).sort()
  expect(who).toEqual(['./cartas.ts', 'subjects/cartas/catalog.ts', 'ui/cartas/Answer.tsx', 'ui/cartas/Letters.tsx'].sort())
  for (const name of Object.keys(files).filter((n) => /\/cartas(?:\/|\.ts)/.test(n))) expect(files[name], name).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|firebase|navigator\.share|localStorage/)
})
