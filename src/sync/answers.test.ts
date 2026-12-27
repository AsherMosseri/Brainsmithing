import 'fake-indexeddb/auto'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { afterEach, expect, it, vi } from 'vitest'
import { AnswerStore, type KeptAnswer } from './answers.ts'

afterEach(() => { vi.restoreAllMocks() })
const open = (idb: IDBFactory) => AnswerStore.open('brainsmithing-answers', idb)
const x = (more: Partial<KeptAnswer> = {}): Omit<KeptAnswer, 'at'> => ({ id: 'ages.1', task: 'ages', title: 'A title', asks: ['One?', 'Two?'], text: ['', ''], marks: [null, null], again: ['', ''], stage: 'write', ...more })

it('an answer is there after the app closes, down to the last letter, with its marks', async () => {
  const idb = new IDBFactory(), a = await open(idb)
  for (const s of ['N', 'Ni', 'Nig']) a.keep(x({ text: [s, ''] }))
  a.keep(x({ text: ['Niger', ''], marks: [true, false], again: ['', 'Because'], stage: 'mark' }))
  await a.settled()
  expect((await open(idb)).all.get('ages.1')).toEqual({ ...x({ text: ['Niger', ''], marks: [true, false], again: ['', 'Because'], stage: 'mark' }), at: a.all.get('ages.1')!.at })
})
it('one that another version left with something missing still opens, a part for each question', async () => {
  const idb = new IDBFactory(), a = await open(idb)
  a.keep({ id: 'ages.2', task: 'ages', title: 'A title', asks: ['One?', 'Two?', 'Three?'], text: ['a'], marks: [true, 'yes'], stage: 'later' } as unknown as KeptAnswer); await a.settled()
  expect((await open(idb)).all.get('ages.2')).toMatchObject({ text: ['a', '', ''], marks: [true, null, null], again: ['', '', ''], stage: 'write' })
})
it('a device that won’t save says so, and loses nothing', async () => {
  const idb = new IDBFactory(), s = await open(idb), full = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => { throw new Error('full') })
  s.keep(x({ text: ['a', ''] })); await s.settled(); expect(s.failing).toBe(true); expect(s.all.get('ages.1')?.text[0]).toBe('a')
  full.mockRestore(); await s.back(); expect(s.failing).toBe(false); expect((await open(idb)).all.get('ages.1')?.text[0]).toBe('a')
  const m = AnswerStore.memory(); m.keep(x()); expect(m.failing).toBe(true); expect(m.all.size).toBe(1)
})
it('one that’s deleted is gone for good', async () => {
  const idb = new IDBFactory(), s = await open(idb); s.keep(x()); s.keep(x({ id: 'ages.2' })); await s.remove('ages.1')
  expect([...(await open(idb)).all.keys()]).toEqual(['ages.2'])
})
