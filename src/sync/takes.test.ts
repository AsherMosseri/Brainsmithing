import 'fake-indexeddb/auto'
import { forceCloseDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { rng } from '../engine/rng.ts'
import { allEvents, openLocal, outboxIds, record, writerId } from './local.ts'
import { PieceStore } from './pieces.ts'
import { KEEP, TakeStore } from './takes.ts'

afterEach(() => { vi.restoreAllMocks() })
const later = (ms = 25) => new Promise((r) => setTimeout(r, ms))
const sound = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer
const heard = (b: ArrayBuffer | null) => (b ? new TextDecoder().decode(b) : null)
const about = (t: number, task = 'say.goat') => ({ task, title: 'The goat', t, ms: 52_000, type: 'audio/mp4' })
const open = (idb: IDBFactory, channel?: string, wait?: number) => TakeStore.open('brainsmithing-aloud', idb, channel, wait)
/** How many of each there really are on the device. */
const really = (idb: IDBFactory) => new Promise<[number, number]>((resolve, reject) => {
  const o = idb.open('brainsmithing-aloud')
  o.onerror = () => reject(o.error)
  o.onsuccess = () => { const tx = o.result.transaction(['about', 'sound']), a = tx.objectStore('about').count(), b = tx.objectStore('sound').count(); tx.oncomplete = () => { o.result.close(); resolve([a.result, b.result]) } }
})

describe('recordings on the device', () => {
  it('are there after the app closes, newest first, with their sound', async () => {
    const idb = new IDBFactory(), a = await open(idb)
    const one = await a.add(about(1), sound('one')), two = await a.add(about(2), sound('two'))
    const b = await open(idb)
    expect(b.takes.map((x) => x.id)).toEqual([two.id, one.id]); expect(b.takes[1]).toEqual({ id: one.id, ...about(1) })
    expect(heard(await b.bytes(one.id))).toBe('one'); expect(await b.bytes('nothing')).toBeNull()
  })
  it('two in the same millisecond are two', async () => {
    const s = await open(new IDBFactory()), a = await s.add(about(5), sound('a')), b = await s.add(about(5), sound('b'))
    expect(a.id).not.toBe(b.id); expect(s.takes).toHaveLength(2); expect(heard(await s.bytes(a.id))).toBe('a')
  })
  it(`the newest ${KEEP} stay, and the oldest goes with its sound: never the one that’s spared`, async () => {
    const idb = new IDBFactory(), s = await open(idb)
    const ids: string[] = []
    for (let t = 1; t <= KEEP + 2; t++) ids.push((await s.add(about(t), sound(`${t}`))).id)
    expect(s.takes.map((x) => x.t)).toEqual([8, 7, 6, 5, 4, 3]); expect(await really(idb)).toEqual([KEEP, KEEP]); expect(await s.bytes(ids[0])).toBeNull()
    for (let t = 20; t <= 30; t++) await s.add(about(t), sound(`${t}`), ids[2])
    expect(s.takes.map((x) => x.t)).toEqual([30, 29, 28, 27, 26, 3]); expect(heard(await s.bytes(ids[2]))).toBe('3'); expect(await really(idb)).toEqual([KEEP, KEEP])
    // No longer spared, it goes like any other.
    await s.add(about(31), sound('31'))
    expect(s.takes.map((x) => x.t)).toEqual([31, 30, 29, 28, 27, 26])
  })
  it('one goes at once, and all of them do', async () => {
    const idb = new IDBFactory(), s = await open(idb), a = await s.add(about(1), sound('a'))
    await s.add(about(2), sound('b')); await s.add(about(3), sound('c'))
    await s.remove(a.id)
    expect(s.takes.map((x) => x.t)).toEqual([3, 2]); expect(await really(idb)).toEqual([2, 2])
    await s.remove('not there')
    await s.clear()
    expect(s.takes).toEqual([]); expect(await really(idb)).toEqual([0, 0]); expect((await open(idb)).takes).toEqual([])
  })
  it('with no room it says so, and the ones before are all still there', async () => {
    const idb = new IDBFactory(), s = await open(idb)
    for (let t = 1; t <= KEEP; t++) await s.add(about(t), sound(`${t}`))
    const put = IDBObjectStore.prototype.put
    const full = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, ...x: Parameters<typeof put>) { if (this.name === 'sound') throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }); return put.apply(this, x) })
    await expect(s.add(about(9), sound('9'))).rejects.toThrow('full')
    full.mockRestore()
    expect(s.takes.map((x) => x.t)).toEqual([6, 5, 4, 3, 2, 1]); expect(await really(idb)).toEqual([KEEP, KEEP])
    await s.add(about(10), sound('10')); expect(s.takes).toHaveLength(KEEP)
  })
  it('tells another tab, and a database the phone has closed is opened again', async () => {
    const idb = new IDBFactory(), a = await open(idb, 'takes-test'), b = await open(idb, 'takes-test')
    const x = await a.add(about(1), sound('a')); await later()
    expect(b.takes).toHaveLength(1)
    await b.remove(x.id); await later(); expect(a.takes).toEqual([])
    forceCloseDatabase((a as unknown as { db: Parameters<typeof forceCloseDatabase>[0] }).db)
    await a.add(about(2), sound('b')); expect(a.takes).toHaveLength(1)
  })
})

describe('beside what was there before', () => {
  it('an old device keeps everything, at the version it was, with the app still open in another tab', async () => {
    const idb = new IDBFactory(), tab = await openLocal('brainsmithing', idb), writing = await PieceStore.open('brainsmithing-writing', idb)
    const w = await writerId(tab, rng('w').next)
    for (let i = 0; i < 3; i++) await record(tab, w, { k: 'mk', skill: `mm.a${i}`, mark: 'started' })
    await writing.keepDraft({ task: 'wr.1.say.bike-lane', text: 'Half', stage: 'write', ticks: [], at: 1 })
    const events = await allEvents(tab), was = (await idb.databases()).map((x) => `${x.name} ${x.version}`)
    // Nothing is closed, and nothing waits: both tabs go on as they were.
    const s = await open(idb, undefined, 500)
    await s.add(about(1), sound('a'))
    expect((await idb.databases()).map((x) => `${x.name} ${x.version}`).filter((x) => !x.includes('aloud')).sort()).toEqual(was.sort())
    expect(was).toContain('brainsmithing 2')
    await record(tab, w, { k: 'mk', skill: 'mm.b1', mark: 'started' })
    const again = await openLocal('brainsmithing', idb)
    expect((await allEvents(again)).slice(0, 3)).toEqual(events); expect(await outboxIds(again)).toHaveLength(4)
    expect((await PieceStore.open('brainsmithing-writing', idb)).drafts.get('wr.1.say.bike-lane')?.text).toBe('Half')
    // And no recording is in either.
    expect(JSON.stringify(await allEvents(again))).not.toContain('audio')
  })
  it('a later version of its own database doesn’t wait for this tab', async () => {
    const idb = new IDBFactory()
    await open(idb); await open(idb)
    const v = await new Promise<number>((resolve, reject) => { const o = idb.open('brainsmithing-aloud', 2); o.onsuccess = () => resolve(o.result.version); o.onerror = () => reject(o.error); setTimeout(() => reject(new Error('blocked')), 500) })
    expect(v).toBe(2)
  })
  it('one that won’t open gives up, and the page goes on without it', async () => {
    const stuck = { open: () => ({}) } as unknown as IDBFactory
    await expect(TakeStore.open('x', stuck, undefined, 20)).rejects.toThrow('in time')
  })
  it('has no way out: nothing here, or in the recorder or the page, sends anything', () => {
    const files = import.meta.glob<string>(['./takes.ts', '../app/recorder.ts', '../app/clip.ts', '../app/pause.ts', '../ui/aloud/*.{ts,tsx}', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true })
    expect(Object.keys(files).length).toBeGreaterThanOrEqual(8)
    for (const [name, text] of Object.entries(files)) expect(text, name).not.toMatch(/\bfetch\(|XMLHttp|sendBeacon|WebSocket|firebase|firestore|SpeechRecognition|exportBackup|console\./i)
    // Nor does what does sync, or save a backup, know that they're there.
    const others = import.meta.glob<string>(['./*.ts', '../app/{boot,backup}.ts', '!./takes.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true })
    for (const [name, text] of Object.entries(others)) expect(text, name).not.toMatch(/takes\.ts|brainsmithing-aloud/)
  })
})
