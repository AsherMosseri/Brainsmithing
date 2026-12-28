import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { expect, it, vi } from 'vitest'
import { InkStore, type KeptInk } from './ink.ts'

const one = (id: string, more: Partial<KeptInk> = {}): KeptInk => ({ id, t: 5, wide: 500, strokes: [[[0, 0, 0.5], [10.5, -20.25, 0.75]], [[3, 4, 0.5]]], ...more })

it('keeps the newest of each letter, and gives back what was written', async () => {
  const idb = new IDBFactory(), s = await InkStore.open('h', idb)
  expect([...s.ids]).toEqual([]); expect(await s.get('hand.p.a')).toBeNull()
  await s.put(one('hand.p.a')); await s.put(one('hand.p.A')); await s.put(one('hand.p.a', { t: 9, strokes: [[[1, 2, 0.5]]] }))
  expect([...s.ids].sort()).toEqual(['hand.p.A', 'hand.p.a'])
  expect(await s.get('hand.p.a')).toEqual(one('hand.p.a', { t: 9, strokes: [[[1, 2, 0.5]]] })); expect(await s.get('hand.p.A')).toEqual(one('hand.p.A'))
  // Another visit finds it.
  expect([...(await InkStore.open('h', idb)).ids].sort()).toEqual(['hand.p.A', 'hand.p.a'])
})
it('keeps a fast copy’s own facts with it', async () => {
  const s = await InkStore.open('h', new IDBFactory()), x = one('fast.quick', { of: 'hand.f.moon', letters: 80, ms: 61_000 })
  await s.put(x); expect(await s.get('fast.quick')).toEqual(x)
})
it('deletes one, or all, at once', async () => {
  const idb = new IDBFactory(), s = await InkStore.open('h', idb), fn = vi.fn()
  for (const id of ['a', 'b', 'c']) await s.put(one(id))
  s.subscribe(fn)
  await s.remove('b'); expect([...s.ids]).toEqual(['a', 'c']); expect(await s.get('b')).toBeNull(); expect(fn).toHaveBeenCalledTimes(1)
  await s.clear(); expect(s.ids.size).toBe(0); expect((await InkStore.open('h', idb)).ids.size).toBe(0)
})
it('with no room, the one before is still there', async () => {
  const s = await InkStore.open('h', new IDBFactory())
  await s.put(one('a'))
  const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError') })
  try { await expect(s.put(one('a', { t: 99 }))).rejects.toThrow('full') } finally { put.mockRestore() }
  expect((await s.get('a'))!.t).toBe(5); expect([...s.ids]).toEqual(['a'])
})
it('opens again after the system has closed it, and gives up on one that won’t open', async () => {
  const s = await InkStore.open('h', new IDBFactory())
  await s.put(one('a')); (s as unknown as { db: IDBDatabase }).db.close()
  await s.put(one('b')); expect([...s.ids]).toEqual(['a', 'b'])
  await expect(InkStore.open('h', { open: () => ({}) } as unknown as IDBFactory, undefined, 20)).rejects.toThrow('didn’t open')
})
it('another tab hears of it', async () => {
  const idb = new IDBFactory(), a = await InkStore.open('h', idb, 'ink-test'), b = await InkStore.open('h', idb, 'ink-test')
  await a.put(one('hand.p.b'))
  await vi.waitFor(() => { expect([...b.ids]).toEqual(['hand.p.b']) })
})
it('has no way out: nothing here, or on the page, can send what was written', () => {
  const files = import.meta.glob<string>(['./ink.ts', '../app/ink.ts', '../ui/hand/*.{ts,tsx}', '../ui/pen/*.ts', '../subjects/hand/*.ts', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true })
  expect(Object.keys(files).length).toBeGreaterThan(10)
  for (const [f, text] of Object.entries(files)) expect(text, f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|firebase|firestore|toDataURL|toBlob|navigator\.share|clipboard/i)
  // And nothing that syncs or saves a backup knows of it.
  const others = import.meta.glob<string>(['./*.ts', '../app/{boot,backup}.ts', '!./ink.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true })
  for (const [f, text] of Object.entries(others)) expect(text, f).not.toMatch(/sync\/ink|\.\/ink\.ts|brainsmithing-hand/)
})
