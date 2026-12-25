import 'fake-indexeddb/auto'
import { forceCloseDatabase, IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { FOLD_VERSION } from '../engine/fold.ts'
import { rng } from '../engine/rng.ts'
import { GRAPH } from '../subjects/graph.ts'
import { finishedEvent, settleWriting } from '../subjects/writing/finish.ts'
import { DraftKeeper } from './draft-keeper.ts'
import { eventId } from './ids.ts'
import type { Ev, Stored } from './events.ts'
import { allEvents, getMeta, openLocal, outboxIds, putEvents, setMeta, writerId } from './local.ts'
import { goneIn, MAX_CHARS, PieceStore, wellFormedPiece, written, type Draft, type Piece, type PieceRemote } from './pieces.ts'
import { EventStore, type Remote } from './store.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })
afterEach(() => { vi.restoreAllMocks() })
const T0 = new Date(2026, 11, 7, 18).getTime()
const later = (ms = 25) => new Promise((r) => setTimeout(r, ms))
const TASK = 'wr.1.say.bike-lane', ABOUT = { task: TASK, cv: 1, title: 'A title', prompt: 'What it asked.' }
const one = (text: string) => [{ text, words: text.split(' ').length }]

/**
 * A fake Firestore holding the log and the submissions. Like the real one, a
 * device that's offline queues its writes and sends them in order when it's back,
 * a piece can't be written twice, and a deleted one leaves no trace.
 */
class FakeServer {
  ev = new Map<string, { ev: Ev; u: number }>()
  subs = new Map<string, { p: Piece; u: number }>()
  clock = 1_000_000
  sent: string[] = []
  remote(net: { online: boolean; loseAnswers?: boolean }): Remote & { flush(): void } {
    const queue: { run: () => void; done: () => void }[] = []
    const flush = () => { while (net.online && queue.length) { const q = queue.shift()!; this.clock += 1000; q.run(); if (!net.loseAnswers) q.done() } }
    const write = (run: () => void) => new Promise<void>((done) => { queue.push({ run, done }); flush() })
    const since = (u: number, s: number | null) => s === null || u > s - 300_000
    const pieces: PieceRemote = {
      put: (p) => write(() => { this.sent.push(`put ${p.id}`); if (!this.subs.has(p.id)) this.subs.set(p.id, { p, u: this.clock }) }),
      remove: (id) => write(() => { this.sent.push(`del ${id}`); this.subs.delete(id) }),
      fetchSince: async (s) => {
        if (!net.online) throw new Error('offline')
        const got = [...this.subs.values()].filter((x) => since(x.u, s))
        return { pieces: got.map((x) => structuredClone(x.p)), maxU: Math.max(s ?? 0, ...got.map((x) => x.u)) }
      },
    }
    return {
      flush, pieces,
      append: (items) => write(() => { for (const { id, ev } of items) this.ev.set(id, { ev, u: this.clock }) }),
      fetchSince: async (s) => {
        if (!net.online) throw new Error('offline')
        const got = [...this.ev].filter(([, x]) => since(x.u, s))
        return { events: got.map(([id, x]) => ({ ...x.ev, id }) as Stored), maxU: Math.max(s ?? 0, ...got.map(([, x]) => x.u)) }
      },
      waitForPending: async () => { while (queue.length) await later(1) },
    }
  }
}

/** A device: its databases, which outlive the app being closed, and the app opened on them. */
async function device(name: string, idb = new IDBFactory(), clock = { t: T0 }) {
  const open = async () => {
    const pieces = await PieceStore.open('brainsmithing-writing', idb)
    const store = await EventStore.open({ local: await openLocal('brainsmithing', idb), sch, graph: GRAPH, random: rng(name).next, now: () => clock.t, pieces })
    await settleWriting(store)
    return store
  }
  const store = await open()
  return { store, reopen: open, idb, clock }
}
/** Finishing a piece, as the screens do: kept first, then the log. */
async function finish(store: EventStore, text: string, second?: string, task = TASK) {
  const kept = await store.pieces!.save(store.writer, { ...ABOUT, task }, second === undefined ? one(text) : [...one(text), ...one(second)], T0)
  await store.record(finishedEvent(store.derived, task, kept))
  return kept.of
}
const texts = (s: EventStore) => written(s.pieces!.pieces).map((x) => x.versions.map((v) => v.text))
const draft = (text: string, at = 1): Draft => ({ task: TASK, text, stage: 'write', ticks: [], at })

describe('drafts', () => {
  it('are kept at every change, survive the app closing, and never leave the device', async () => {
    const server = new FakeServer(), a = await device('dra')
    await a.store.connect(server.remote({ online: true }))
    const keeper = new DraftKeeper(a.store.pieces!, TASK, '', () => undefined)
    for (const text of ['T', 'Th', 'The', 'The b']) keeper.change({ text })
    keeper.change({ stage: 'look', ticks: [0, 2] })
    await keeper.settled()
    const again = await a.reopen()
    expect(again.pieces!.drafts.get(TASK)).toMatchObject({ text: 'The b', stage: 'look', ticks: [0, 2] })
    expect(new DraftKeeper(again.pieces!, TASK, '', () => undefined).draft.text).toBe('The b')
    expect([server.sent, [...server.ev.values()]]).toEqual([[], []])
    const backup = await new Response((await again.exportBackup()).stream().pipeThrough(new DecompressionStream('gzip'))).text()
    expect(backup).not.toContain('The b')
  })
  it('that are empty, or only what the task gave, aren’t kept', async () => {
    const p = await PieceStore.open('empty', new IDBFactory()), k = new DraftKeeper(p, TASK, 'the text to fix', () => undefined)
    k.change({ stage: 'write' })
    await k.settled()
    expect(p.drafts.size).toBe(0)
    k.change({ text: 'the text to mend' })
    await k.settled()
    expect(p.drafts.size).toBe(1)
    k.change({ text: ' ' })
    await k.settled()
    expect(p.drafts.size).toBe(0)
    // Cleared while writing a second version, the first is still there.
    k.change({ first: 'My first.', text: '' })
    await k.settled()
    expect(p.drafts.get(TASK)).toMatchObject({ first: 'My first.', text: '' })
  })
  it('say so when the device won’t save, and save again once it will', async () => {
    const p = await PieceStore.open('full', new IDBFactory()), said: boolean[] = [], k: DraftKeeper = new DraftKeeper(p, TASK, '', () => said.push(k.failed))
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('no room', 'QuotaExceededError') })
    k.change({ text: 'Words that must not be lost' })
    await k.settled()
    expect(k.failed).toBe(true)
    expect(said.at(-1)).toBe(true)
    expect(k.draft.text).toBe('Words that must not be lost')
    put.mockRestore()
    await k.back()
    expect(k.failed).toBe(false)
    expect(p.drafts.get(TASK)?.text).toBe('Words that must not be lost')
  })
  it('that couldn’t be saved are still there after leaving the page, and are saved when it’s opened again', async () => {
    const p = await PieceStore.open('held', new IDBFactory()), k = new DraftKeeper(p, TASK, '', () => undefined)
    k.change({ text: 'Saved' })
    await k.settled()
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new DOMException('no room', 'QuotaExceededError') })
    k.change({ text: 'Saved, and a page more' })
    await k.settled()
    // Closed, listed under "Go on with", and opened again: another page, the same app. Another tab changing something doesn't take it away.
    await (p as unknown as { reload(): Promise<void> }).reload()
    expect(p.drafts.get(TASK)?.text).toBe('Saved, and a page more')
    const back = new DraftKeeper(p, TASK, '', () => undefined)
    expect([back.draft.text, back.failed]).toEqual(['Saved, and a page more', true])
    put.mockRestore()
    await back.back()
    expect([back.failed, (await p.freshDraft(TASK))?.text]).toEqual([false, 'Saved, and a page more'])
    expect(new DraftKeeper(p, TASK, '', () => undefined).failed).toBe(false)
  })
  it('are saved though the browser closed the database and wouldn’t open it the first time', async () => {
    const idb = new IDBFactory(), p = await PieceStore.open('shut', idb), k = new DraftKeeper(p, TASK, '', () => undefined)
    const open = vi.spyOn(idb, 'open').mockImplementation(() => { throw new DOMException('not now', 'UnknownError') })
    forceCloseDatabase((p as unknown as { db: Parameters<typeof forceCloseDatabase>[0] }).db)
    await later()
    k.change({ text: 'O' })
    await k.settled()
    expect(k.failed).toBe(true)
    open.mockRestore()
    for (const text of ['On', 'One', 'One line']) k.change({ text })
    await k.settled()
    expect([k.failed, (await p.freshDraft(TASK))?.text]).toEqual([false, 'One line'])
  })
  it('end with the piece: it’s kept once, and nothing typed or tried after brings the draft back', async () => {
    const a = await device('end'), p = a.store.pieces!, k = new DraftKeeper(p, TASK, '', () => undefined)
    k.change({ text: 'All of it' })
    // Two taps, and a third after the log didn't take it.
    const [x, y] = await Promise.all([k.finish('waaaaa', ABOUT, one('All of it')), k.finish('waaaaa', ABOUT, one('All of it'))])
    expect([y, await k.finish('waaaaa', ABOUT, one('Something else'))]).toEqual([x, x])
    expect(k.kept).toBe(true)
    k.change({ text: 'All of it, and more' })
    k.failed = true
    await k.back()
    await k.settled()
    expect([p.pieces.map((v) => v.text), await p.freshDraft(TASK), p.drafts.size]).toEqual([['All of it'], undefined, 0])
  })
  it('go on when the piece couldn’t be kept', async () => {
    const p = await PieceStore.open('notyet', new IDBFactory()), k = new DraftKeeper(p, TASK, '', () => undefined)
    k.change({ text: 'All of it' })
    const save = vi.spyOn(p, 'save').mockRejectedValueOnce(new Error('no room'))
    await expect(k.finish('waaaaa', ABOUT, one('All of it'))).rejects.toThrow()
    expect(k.kept).toBe(false)
    save.mockRestore()
    k.change({ text: 'All of it now' })
    await k.finish('waaaaa', ABOUT, one('All of it now'))
    expect([p.pieces.map((v) => v.text), p.drafts.size]).toEqual([['All of it now'], 0])
  })
  it('go on in another window from where they got to, and never take newer words back', async () => {
    const idb = new IDBFactory(), p1 = await PieceStore.open('two', idb), p2 = await PieceStore.open('two', idb)
    const k1 = new DraftKeeper(p1, TASK, '', () => undefined), k2 = new DraftKeeper(p2, TASK, '', () => undefined)
    k1.change({ text: 'From the first window' }, 100)
    await k1.settled()
    await k2.back()
    expect(k2.draft.text).toBe('From the first window')
    k2.change({ text: 'From the first window, and more' }, 100)
    await k2.settled()
    k1.change({ text: 'Newer here' }, 500)
    await k1.back()
    expect(k1.draft.text).toBe('Newer here')
    await k1.settled()
    await k2.back()
    expect(k2.draft.text).toBe('Newer here')
  })
})

describe('finished pieces', () => {
  it('are kept whole with their versions, and the draft goes in the same step', async () => {
    const a = await device('fin')
    await a.store.pieces!.keepDraft(draft('First try'))
    const of = await finish(a.store, 'First try', 'A second try')
    expect(of).toMatch(new RegExp(`^${a.store.writer}_[a-z0-9]+$`))
    const again = await a.reopen(), [w] = written(again.pieces!.pieces)
    expect(w).toMatchObject({ of, task: TASK, title: 'A title', prompt: 'What it asked.', t: T0 })
    expect(w.versions.map((v) => [v.id, v.n, v.text, v.words])).toEqual([[`${of}_1`, 1, 'First try', 2], [`${of}_2`, 2, 'A second try', 3]])
    expect(again.pieces!.drafts.size).toBe(0)
    expect(w.versions.every(wellFormedPiece)).toBe(true)
    // Two in the same millisecond are still two.
    expect(await finish(again, 'Another')).not.toBe(of)
    expect(written(again.pieces!.pieces)).toHaveLength(2)
  })
  it('that don’t save leave the draft where it was, with nothing half kept', async () => {
    const a = await device('quota')
    await a.store.pieces!.keepDraft(draft('Every word'))
    const real = IDBObjectStore.prototype.put
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, ...x: Parameters<typeof real>) { if (this.name === 'outbox') throw new DOMException('no room', 'QuotaExceededError'); return real.apply(this, x) })
    await expect(finish(a.store, 'Every word')).rejects.toThrow()
    vi.restoreAllMocks()
    const again = await a.reopen()
    expect(again.pieces!.drafts.get(TASK)?.text).toBe('Every word')
    expect(again.pieces!.pieces).toEqual([])
  })
  it('are refused empty or past the size limit, which is far over the longest task and far under the server’s', async () => {
    const p = await PieceStore.open('size', new IDBFactory())
    await expect(p.save('waaaaa', ABOUT, one('  '))).rejects.toThrow()
    await expect(p.save('waaaaa', ABOUT, [])).rejects.toThrow()
    await expect(p.save('waaaaa', ABOUT, one('x'.repeat(MAX_CHARS + 1)))).rejects.toThrow()
    await p.save('waaaaa', ABOUT, one('x'.repeat(MAX_CHARS)))
    expect(p.pieces).toHaveLength(1)
    // Even with every character at four bytes, and the rest of the document, it's a twentieth of a megabyte.
    expect(MAX_CHARS * 4 + 2000).toBeLessThan(1_048_576 / 20)
    expect(p.pieces.map(wellFormedPiece)).toEqual([true])
  })
  it('kept just before the app closed are told to the log at the next launch, once', async () => {
    const a = await device('crash')
    const { of } = await a.store.pieces!.save(a.store.writer, ABOUT, one('Just in time'), T0)
    const again = await a.reopen()
    expect(again.derived.marks[TASK].placed).toBeDefined()
    const marks = async (s: typeof a) => (await allEvents(await openLocal('brainsmithing', s.idb))).filter((e) => e.k === 'mk')
    expect(await marks(a)).toMatchObject([{ skill: TASK, mark: 'placed', sub: of, w: 3 }])
    await a.reopen()
    expect(await marks(a)).toHaveLength(1)
  })
  it('written a second time, just before the app closed, are told to the log too, with the last version’s words', async () => {
    const a = await device('again'), first = await finish(a.store, 'The first time'), day = 86_400_000
    a.clock.t = T0 + 100 * day
    const { of } = await a.store.pieces!.save(a.store.writer, ABOUT, [...one('Long after'), ...one('Long after, and longer')], a.clock.t)
    expect(of).not.toBe(first)
    const again = await a.reopen(), told = async () => (await allEvents(await openLocal('brainsmithing', a.idb))).filter((e) => e.k === 'mk')
    expect(await told()).toMatchObject([{ mark: 'placed', sub: first }, { mark: 'rebuilt', sub: of, w: 4 }])
    expect(again.derived.marks[TASK].rebuilt).toBeDefined()
    await a.reopen()
    expect(await told()).toHaveLength(2)
  })
  it('are kept once, though the list can’t be read again straight after', async () => {
    const p = await PieceStore.open('reread', new IDBFactory())
    vi.spyOn(p as unknown as { reload(): Promise<void> }, 'reload').mockRejectedValueOnce(new Error('closed'))
    const { of } = await p.save('waaaaa', ABOUT, one('Safe and sound'), T0)
    expect(p.pieces.map((x) => x.of)).toEqual([of])
  })
  it('never take the name of a deleted one, which would delete them too', async () => {
    const a = await device('name'), of = await finish(a.store, 'Not this')
    await a.store.deletePiece(of)
    expect(await finish(a.store, 'This one stays')).not.toBe(of)
    expect(texts(await a.reopen())).toEqual([['This one stays']])
  })
  it('written or deleted in one tab show in another', async () => {
    const idb = new IDBFactory(), p1 = await PieceStore.open('tabs', idb, 'tabs-test'), p2 = await PieceStore.open('tabs', idb, 'tabs-test')
    const { of } = await p1.save('waaaaa', ABOUT, one('Seen in both'), T0)
    await vi.waitFor(() => expect(p2.pieces).toHaveLength(1))
    await p2.remove(new Set([of]))
    await vi.waitFor(() => expect(p1.pieces).toEqual([]))
  })
  it('keep saving after the browser closes the database', async () => {
    const p = await PieceStore.open('closed', new IDBFactory())
    forceCloseDatabase((p as unknown as { db: Parameters<typeof forceCloseDatabase>[0] }).db)
    await later()
    await p.keepDraft(draft('Still here'))
    expect((await p.freshDraft(TASK))?.text).toBe('Still here')
  })
})

describe('the server', () => {
  it('gets what was written offline once the device is back, one document a version', async () => {
    const server = new FakeServer(), net = { online: true }, a = await device('off'), remote = server.remote(net)
    await a.store.connect(remote)
    net.online = false
    const of = await finish(a.store, 'Written on a train', 'Rewritten on a train')
    await later()
    expect(server.subs.size).toBe(0)
    expect(a.store.pieces!.pending).toBe(2)
    net.online = true
    remote.flush()
    await later()
    expect([...server.subs.keys()].sort()).toEqual([`${of}_1`, `${of}_2`])
    expect(server.subs.get(`${of}_2`)!.p).toMatchObject({ of, n: 2, text: 'Rewritten on a train' })
    expect(a.store.pieces!.pending).toBe(0)
  })
  it('gets everything a guest wrote, once they sign in, and nothing before', async () => {
    const server = new FakeServer(), a = await device('guest')
    await finish(a.store, 'Before signing in')
    const again = await a.reopen()
    expect(server.subs.size).toBe(0)
    expect(again.pieces!.pending).toBe(1)
    await again.connect(server.remote({ online: true }))
    await later()
    expect([...server.subs.values()].map((x) => x.p.text)).toEqual(['Before signing in'])
    expect(again.pieces!.pending).toBe(0)
    // Signed out again, writing stays here until the next time.
    again.disconnect()
    await finish(again, 'After signing out')
    await later()
    expect(server.subs.size).toBe(1)
    await again.connect(server.remote({ online: true }))
    await later()
    expect(server.subs.size).toBe(2)
  })
  it('is sent a piece again when the answer to the first time was lost, and keeps one', async () => {
    const server = new FakeServer(), a = await device('ack')
    await a.store.connect(server.remote({ online: true, loseAnswers: true })).catch(() => undefined)
    const of = await finish(a.store, 'Sent twice')
    await later()
    expect(a.store.pieces!.pending).toBe(1)
    const again = await a.reopen()
    await again.connect(server.remote({ online: true }))
    await later()
    expect(server.sent.filter((x) => x === `put ${of}_1`)).toHaveLength(2)
    expect(server.subs.size).toBe(1)
    expect(again.pieces!.pending).toBe(0)
  })
  it('gets a piece another tab wrote, though this one hasn’t heard of it yet', async () => {
    const idb = new IDBFactory(), p1 = await PieceStore.open('stale', idb), p2 = await PieceStore.open('stale', idb), put: string[] = []
    // Kept by a tab that isn't connected. No word of it reaches the first, as in a browser without channels.
    const { of } = await p2.save('waaaaa', ABOUT, one('From the other tab'), T0)
    p1.attach({ put: async (x) => { put.push(x.text) }, remove: async () => undefined, fetchSince: async () => ({ pieces: [], maxU: 0 }) })
    await p1.sync()
    await later()
    expect(put).toEqual(['From the other tab'])
    expect([p1.pending, of.startsWith('waaaaa_')]).toEqual([0, true])
  })
  it('is asked again at once after signing out and in, whatever the first time is waiting for', async () => {
    const p = await PieceStore.open('twice', new IDBFactory()), asked: string[] = []
    p.attach({ put: async () => undefined, remove: async () => undefined, fetchSince: () => { asked.push('first'); return new Promise(() => undefined) } })
    void p.sync()
    await later()
    p.detach()
    p.attach({ put: async () => undefined, remove: async () => undefined, fetchSince: async () => { asked.push('second'); return { pieces: [], maxU: 0 } } })
    await p.sync()
    expect(asked).toEqual(['first', 'second'])
  })
  it('brings two devices to the same pieces, whichever was offline', async () => {
    const server = new FakeServer(), netA = { online: true }, netB = { online: true }
    const a = await device('twoa'), b = await device('twob'), ra = server.remote(netA), rb = server.remote(netB)
    await a.store.connect(ra); await b.store.connect(rb)
    netA.online = false
    await finish(a.store, 'On the phone', 'On the phone, again')
    await finish(b.store, 'On the laptop', undefined, 'wr.2.note.x')
    netA.online = true
    ra.flush()
    await later()
    await a.store.pull(); await b.store.pull()
    await later()
    const all = [['On the laptop'], ['On the phone', 'On the phone, again']]
    expect(texts(a.store).sort()).toEqual(all)
    expect(texts(b.store).sort()).toEqual(all)
    // And the log says the same on both.
    expect(a.store.derived.marks).toEqual(b.store.derived.marks)
    // Fetching again brings nothing new, and sends nothing.
    const sent = server.sent.length
    await a.store.pull(); await b.store.pull()
    expect(server.sent).toHaveLength(sent)
    expect(texts(b.store).sort()).toEqual(all)
  })
  it('that hands over something malformed is not believed', async () => {
    const p = await PieceStore.open('bad', new IDBFactory()), good: Piece = { id: 'wbbbbb_abc_1', of: 'wbbbbb_abc', n: 1, ...ABOUT, text: 'Fine', words: 1, t: 5 }
    p.attach({ put: async () => undefined, remove: async () => undefined, fetchSince: async () => ({ pieces: [null, {}, { ...good, id: 'x' }, { ...good, n: 2 }, { ...good, text: '' }, { ...good, text: 'x'.repeat(MAX_CHARS + 1) }, { ...good, t: 'soon' }, { ...good, extra: 'field', u: 1 }], maxU: 9 }) })
    await p.sync()
    expect(p.pieces).toEqual([good])
  })
})

describe('deleting', () => {
  const pair = async (name: string) => {
    const server = new FakeServer(), netA = { online: true }, netB = { online: true }, a = await device(`${name}a`), b = await device(`${name}b`), ra = server.remote(netA), rb = server.remote(netB)
    await a.store.connect(ra); await b.store.connect(rb)
    return { server, netA, netB, a, b, ra, rb }
  }
  it('takes every version away here, on the server, and from a device that was offline at the time', async () => {
    const { server, netB, a, b, rb } = await pair('del'), of = await finish(a.store, 'One', 'Two'), keep = await finish(a.store, 'Kept')
    await later()
    await b.store.pull()
    expect(texts(b.store)).toHaveLength(2)
    netB.online = false
    await a.store.deletePiece(of)
    await later()
    expect(texts(a.store)).toEqual([['Kept']])
    expect([...server.subs.keys()]).toEqual([`${keep}_1`])
    expect(texts(b.store)).toHaveLength(2)
    netB.online = true
    rb.flush()
    await b.store.pull()
    await later()
    expect(texts(b.store)).toEqual([['Kept']])
    expect((await b.reopen()).pieces!.pieces.map((p) => p.text)).toEqual(['Kept'])
    // The log keeps that it was done, and nothing it said.
    expect(b.store.derived.marks[TASK].placed).toBeDefined()
    expect(goneIn(b.store.derived)).toEqual(new Set([of]))
    expect(JSON.stringify([...server.ev.values()])).not.toMatch(/One|Two|Kept/)
  })
  it('while offline reaches the server and the others later', async () => {
    const { server, netA, a, b, ra } = await pair('doff'), of = await finish(a.store, 'Going')
    await later()
    await b.store.pull()
    netA.online = false
    await a.store.deletePiece(of)
    expect(texts(a.store)).toEqual([])
    expect(server.subs.size).toBe(1)
    // The app is closed before it's online again.
    a.store.disconnect()
    const again = await a.reopen()
    netA.online = true
    ra.flush()
    await again.connect(server.remote(netA))
    await later()
    expect(server.subs.size).toBe(0)
    await b.store.pull()
    expect(texts(b.store)).toEqual([])
  })
  it('a piece still waiting to be sent leaves nothing on the server', async () => {
    const { server, netA, a, ra } = await pair('dput')
    netA.online = false
    await a.store.deletePiece(await finish(a.store, 'Second thoughts'))
    netA.online = true
    ra.flush()
    await later()
    expect(server.subs.size).toBe(0)
    expect(a.store.pieces!.pending).toBe(0)
  })
  it('holds when another device sends the piece after it was deleted', async () => {
    const { server, a, b } = await pair('late'), of = await finish(a.store, 'Back again')
    await later()
    await b.store.pull()
    const [p] = b.store.pieces!.pieces
    await a.store.deletePiece(of)
    await later()
    expect(server.subs.size).toBe(0)
    // A restored backup on a device that hasn't heard, say.
    server.clock += 1000
    server.subs.set(p.id, { p: { ...p }, u: server.clock })
    await a.store.pull()
    await later()
    expect(texts(a.store)).toEqual([])
    expect(server.subs.size).toBe(0)
    await b.store.pull()
    expect(texts(b.store)).toEqual([])
  })
  it('of a piece that came back is queued in the same step as the news of it, so closing the app then can’t leave it there', async () => {
    const idb = new IDBFactory(), p = await PieceStore.open('step', idb), back: Piece = { id: 'wbbbbb_abc_1', of: 'wbbbbb_abc', n: 1, ...ABOUT, text: 'Back', words: 1, t: 5 }
    p.gone = () => new Set([back.of])
    p.attach({ put: async () => undefined, remove: () => new Promise(() => undefined), fetchSince: async () => ({ pieces: [back], maxU: 9 }) })
    // The app closes as soon as where it got to is written down.
    vi.spyOn(p as unknown as { queueDeletes(): Promise<void> }, 'queueDeletes').mockRejectedValue(new Error('closed'))
    await p.sync().catch(() => undefined)
    expect((await PieceStore.open('step', idb)).pending).toBe(1)
  })
  it('is finished at the next launch if the app closed half-way', async () => {
    const a = await device('half'), of = await finish(a.store, 'Nearly gone')
    // The log has been told, and nothing else has happened yet.
    await a.store.record({ k: 'st', key: `gone.${of}`, val: true })
    expect(texts(a.store)).toHaveLength(1)
    expect(texts(await a.reopen())).toEqual([])
  })
})

describe('backups', () => {
  it('hold finished pieces and bring them back on another device, which sends them on', async () => {
    const a = await device('bka')
    await finish(a.store, 'In the backup', 'In the backup, again')
    const file = await a.store.exportBackup(), b = await device('bkb'), server = new FakeServer()
    await b.store.connect(server.remote({ online: true }))
    expect(await b.store.importBackup(file)).toEqual({ added: 1, pieces: 1 })
    await later()
    expect(texts(b.store)).toEqual([['In the backup', 'In the backup, again']])
    expect(server.subs.size).toBe(2)
    expect(await b.store.importBackup(file)).toEqual({ added: 0 })
  })
  it('don’t bring back a piece deleted since, here or in the backup itself', async () => {
    const a = await device('bga'), of = await finish(a.store, 'Old words'), old = await a.store.exportBackup()
    await a.store.deletePiece(of)
    expect(await a.store.importBackup(old)).toEqual({ added: 0 })
    expect(texts(a.store)).toEqual([])
    // A newer backup, which knows of the delete, removes it from a device that still has it.
    const b = await device('bgb')
    await b.store.importBackup(old)
    expect(texts(b.store)).toHaveLength(1)
    await b.store.importBackup(await a.store.exportBackup())
    expect(texts(b.store)).toEqual([])
  })
  it('say what they held when this device has nowhere to keep it', async () => {
    const a = await device('bna'), of = await finish(a.store, 'One', 'Two')
    await finish(a.store, 'Another')
    const file = await a.store.exportBackup(), bare = () => openLocal('bare', new IDBFactory()).then((local) => EventStore.open({ local, sch, graph: GRAPH, random: rng('bare').next, now: () => T0 }))
    expect(await (await bare()).importBackup(file)).toEqual({ added: 2, unkept: 2 })
    await a.store.deletePiece(of)
    expect(await (await bare()).importBackup(await a.store.exportBackup())).toEqual({ added: 3, unkept: 1 })
  })
  it('from before writing, and with damaged pieces, still restore', async () => {
    const zip = (x: unknown) => new Response(new Blob([JSON.stringify(x)]).stream().pipeThrough(new CompressionStream('gzip'))).blob()
    const a = await device('bo'), format = (JSON.parse(await new Response((await a.store.exportBackup()).stream().pipeThrough(new DecompressionStream('gzip'))).text()) as { format: string }).format
    const events = [{ k: 'mk', skill: 'mm.a1', mark: 'started', t: T0 - 500, id: 'wother_000001' }]
    expect(await a.store.importBackup(await zip({ format, version: 1, events }))).toEqual({ added: 1 })
    expect(await a.store.importBackup(await zip({ format, version: 1, events, subs: 'nonsense' }))).toEqual({ added: 0 })
    expect(await a.store.importBackup(await zip({ format, version: 1, events, subs: [{ id: 1 }, null] }))).toEqual({ added: 0 })
  })
})

describe('a device that won’t open the database', () => {
  it('says so in good time, and lets go of one that opens late', async () => {
    const idb = new IDBFactory(), real = idb.open.bind(idb)
    let release: () => void = () => undefined
    // Another tab in the way: the answer comes when that's gone.
    vi.spyOn(idb, 'open').mockImplementation((...x) => {
      const it = real(...x), held = { result: undefined as unknown, error: null, onsuccess: null as null | (() => void), onerror: null, onupgradeneeded: null as null | (() => void) }
      it.onupgradeneeded = () => { held.result = it.result; held.onupgradeneeded?.() }
      it.onsuccess = () => { held.result = it.result; release = () => held.onsuccess?.() }
      return held as unknown as IDBOpenDBRequest
    })
    await expect(PieceStore.open('blocked', idb, undefined, 30)).rejects.toThrow()
    release()
    vi.restoreAllMocks()
    await expect(PieceStore.open('blocked', idb)).resolves.toBeDefined()
  })
})

describe('a device already in use', () => {
  it('keeps its log, its outbox, its snapshots and its session exactly as they were, and the older version can still open them', async () => {
    const idb = new IDBFactory()
    // As the live version leaves it: database version 2, fold version 11.
    const live = await openLocal('brainsmithing', idb), w = await writerId(live, rng('live').next)
    await putEvents(live, Array.from({ length: 40 }, (_, i) => ({ k: 'mk', skill: 'mm.a1', mark: 'started', t: T0 + i, id: eventId(w, i) }) as Stored))
    await setMeta(live, 'session', { v: 7, day: 1 })
    await setMeta(live, 'seq', 40)
    const before = [await allEvents(live), await outboxIds(live), await getMeta(live, 'session'), live.db.version, [...live.db.objectStoreNames]]
    live.db.close()
    const a = await device('live', idb)
    await finish(a.store, 'The first piece here')
    const after = await openLocal('brainsmithing', idb)
    expect((await allEvents(after)).filter((e) => !(e.k === 'mk' && e.skill === TASK))).toEqual(before[0])
    expect([await getMeta(after, 'session'), after.db.version, [...after.db.objectStoreNames]]).toEqual(before.slice(2))
    // Same version number, so an app that's rolled back opens it; nothing of what was said is in there.
    expect(after.db.version).toBe(2)
    expect(JSON.stringify(await allEvents(after))).not.toContain('first piece')
    expect(FOLD_VERSION).toBe(14)
    expect((await idb.databases()).map((x) => x.name).sort()).toEqual(['brainsmithing', 'brainsmithing-writing'])
  })
})
