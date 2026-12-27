import 'fake-indexeddb/auto'
import { forceCloseDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { openLocal } from './local.ts'
import { ProgramStore, type KeptProgram } from './programs.ts'

afterEach(() => { vi.restoreAllMocks() })
const later = (ms = 25) => new Promise((r) => setTimeout(r, ms))
const open = (idb: IDBFactory, channel?: string, wait?: number) => ProgramStore.open('brainsmithing-programs', idb, channel, wait)
const tip = (text: string, x: Partial<KeptProgram> = {}) => ({ id: 'the.tip', text, step: 0, far: 0, ...x })

describe('programs on the device', () => {
  it('are there after the app closes, down to the last letter typed', async () => {
    const idb = new IDBFactory(), a = await open(idb)
    for (const s of ['i', 'in', 'int']) a.keep(tip(s, { step: 1, far: 2, tries: { 1: 3 }, hints: { 1: 2 } }))
    a.keep({ id: 'own.1', name: 'My program', text: 'x', step: 0, far: 0 })
    // Nothing closes it first: a phone just ends the app. All that's waited for is the device.
    await a.settled()
    const b = await open(idb)
    expect(b.all.get('the.tip')).toEqual({ id: 'the.tip', text: 'int', step: 1, far: 2, tries: { 1: 3 }, hints: { 1: 2 }, at: a.all.get('the.tip')!.at })
    expect(b.all.get('own.1')?.name).toBe('My program'); expect(b.all.size).toBe(2); expect(b.failing).toBe(false)
  })
  it('show at once, before the device has them', async () => {
    const s = await open(new IDBFactory()), seen: (string | undefined)[] = []
    s.subscribe(() => seen.push(s.all.get('the.tip')?.text))
    s.keep(tip('a'))
    expect(seen).toEqual(['a']); expect(s.read()).toBe(s.all)
  })
  it('each change is later than the one before, even by a clock that’s set back', async () => {
    const s = await open(new IDBFactory())
    expect([s.keep(tip('a'), 100).at, s.keep(tip('b'), 100).at, s.keep(tip('c'), 5).at, s.keep(tip('d'), 200).at]).toEqual([100, 101, 102, 200])
  })
  it('one goes for good, and is still there when the device won’t let it go', async () => {
    const idb = new IDBFactory(), s = await open(idb)
    s.keep(tip('a')); s.keep({ id: 'own.1', name: 'B', text: 'b', step: 0, far: 0 })
    const no = vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementation(() => { throw new Error('no') })
    await expect(s.remove('own.1')).rejects.toThrow('no'); expect(s.all.has('own.1')).toBe(true)
    no.mockRestore()
    await s.remove('own.1')
    expect([...s.all.keys()]).toEqual(['the.tip']); expect([...(await open(idb)).all.keys()]).toEqual(['the.tip'])
  })
  it('that a later or an earlier version left with something missing still open', async () => {
    const idb = new IDBFactory(), s = await open(idb)
    s.keep({ id: 'own.1', text: undefined, step: undefined, far: undefined } as unknown as KeptProgram); await s.settled()
    expect((await open(idb)).all.get('own.1')).toMatchObject({ text: '', step: 0, far: 0 })
  })
})

describe('a device that won’t', () => {
  it('says so, loses nothing, and saves it all once it will', async () => {
    const idb = new IDBFactory(), s = await open(idb)
    s.keep(tip('a')); await s.settled()
    const full = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }) })
    s.keep(tip('ab')); await s.settled()
    expect(s.failing).toBe(true); expect(s.all.get('the.tip')?.text).toBe('ab')
    // Coming back to the tab doesn't put the old one over the new.
    await s.back(); expect(s.all.get('the.tip')?.text).toBe('ab'); expect(s.failing).toBe(true)
    full.mockRestore()
    await s.back()
    expect(s.failing).toBe(false); expect((await open(idb)).all.get('the.tip')?.text).toBe('ab')
  })
  it('with no place at all keeps them in memory, and says that from the start', async () => {
    const s = ProgramStore.memory()
    s.keep(tip('a')); await s.settled(); await s.back()
    expect(s.failing).toBe(true); expect(s.all.get('the.tip')?.text).toBe('a')
    await s.remove('the.tip'); expect(s.all.size).toBe(0)
  })
  it('that never answers is given up on', async () => {
    const stuck = { open: () => ({}) } as unknown as IDBFactory
    await expect(open(stuck, undefined, 20)).rejects.toThrow('in time')
  })
  it('that closed the database under the app opens it again', async () => {
    const idb = new IDBFactory(), s = await open(idb)
    s.keep(tip('a')); await s.settled()
    forceCloseDatabase((s as unknown as { db: Parameters<typeof forceCloseDatabase>[0] }).db)
    s.keep(tip('b')); await s.settled()
    expect(s.failing).toBe(false); expect((await open(idb)).all.get('the.tip')?.text).toBe('b')
  })
})

describe('two tabs', () => {
  it('hear of each other, and the one that’s newer stays', async () => {
    const idb = new IDBFactory(), a = await open(idb, 'programs-test'), b = await open(idb, 'programs-test')
    a.keep(tip('from a')); await a.settled(); await later()
    expect(b.all.get('the.tip')?.text).toBe('from a')
    b.keep(tip('from b')); await b.settled(); await later()
    expect(a.all.get('the.tip')?.text).toBe('from b')
    await a.remove('the.tip'); await later()
    expect(b.all.size).toBe(0)
  })
})

it('has a database of its own: the log’s is as it was', async () => {
  const idb = new IDBFactory(), names = async () => (await idb.databases()).map((x) => `${x.name} ${x.version}`)
  await openLocal('brainsmithing', idb)
  const was = await names(), s = await open(idb)
  s.keep(tip('a')); await s.settled()
  expect((await names()).filter((x) => !x.includes('programs'))).toEqual(was)
})
