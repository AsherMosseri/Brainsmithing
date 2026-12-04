// Runs against the Firestore emulator:
//   npx firebase emulators:exec --only firestore "npx vitest run tests/rules"
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'

const RULES_FILE = process.env.RULES_FILE ?? 'firestore.rules'
const rules = readFileSync(RULES_FILE, 'utf8')
const OWNER = /function owner\(\) \{ return '([^']+)'; \}/.exec(rules)?.[1]
if (!OWNER) throw new Error(`${RULES_FILE} has no owner() function`)

let env: RulesTestEnvironment
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-brainsmithing', firestore: { rules } })
})
afterAll(async () => { await env?.cleanup() })
beforeEach(async () => { await env.clearFirestore() })

const ownerDb = () => env.authenticatedContext(OWNER).firestore()
const ev = (id: string, extra: Record<string, unknown> = {}) => ({ [id]: { k: 'rv', t: 1, ok: true, ...extra } })

describe('strangers', () => {
  it('a signed-out visitor cannot read the owner profile', async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users', OWNER)))
  })
  it('another account cannot read or write the owner data', async () => {
    const db = env.authenticatedContext('someone-else').firestore()
    await assertFails(getDoc(doc(db, 'users', OWNER, 'log', 'b1')))
    await assertFails(setDoc(doc(db, 'users', OWNER, 'log', 'b1'), { ev: ev('x_1') }))
  })
  it('another account cannot use its own users/{uid} path either', async () => {
    const db = env.authenticatedContext('someone-else').firestore()
    await assertFails(setDoc(doc(db, 'users', 'someone-else'), { a: 1 }))
  })
})

describe('event log', () => {
  const bucket = () => doc(ownerDb(), 'users', OWNER, 'log', '20261204_wabc12_0')

  it('creates a bucket and appends events with merge writes', async () => {
    await assertSucceeds(setDoc(bucket(), { ev: ev('wabc12_1'), u: serverTimestamp() }, { merge: true }))
    await assertSucceeds(setDoc(bucket(), { ev: ev('wabc12_2'), u: serverTimestamp() }, { merge: true }))
    const snap = await getDoc(bucket())
    if (Object.keys(snap.data()?.ev ?? {}).length !== 2) throw new Error('expected 2 events')
  })
  it('refuses to change an existing event', async () => {
    await setDoc(bucket(), { ev: ev('wabc12_1') }, { merge: true })
    await assertFails(setDoc(bucket(), { ev: ev('wabc12_1', { ok: false }) }, { merge: true }))
  })
  it('refuses to remove an event', async () => {
    await setDoc(bucket(), { ev: { ...ev('wabc12_1'), ...ev('wabc12_2') } }, { merge: true })
    await assertFails(setDoc(bucket(), { ev: ev('wabc12_1') }))
  })
  it('refuses other top-level fields on update, and deletes', async () => {
    await setDoc(bucket(), { ev: ev('wabc12_1') }, { merge: true })
    await assertFails(updateDoc(bucket(), { note: 'x' }))
    await assertFails(deleteDoc(bucket()))
  })
  it('accepts a full-size bucket of 500 events', async () => {
    const big: Record<string, unknown> = {}
    for (let i = 0; i < 500; i++) {
      big[`wabc12_${i.toString(36).padStart(4, '0')}`] = {
        k: 'at', t: 1764800000000 + i, skill: 'mm.a.add-tens', gen: 'mm.a.add-tens@3', seed: i * 7919,
        prompt: `${40 + (i % 50)} + ${30 + (i % 40)}`, ans: String(70 + (i % 90)), resp: String(70 + (i % 90)),
        ok: i % 5 !== 0, ms: 1800 + i, b: -0.5, pad: 'x'.repeat(380),
      }
    }
    await assertSucceeds(setDoc(bucket(), { ev: big }, { merge: true }))
  })
})

describe('submissions, school events, diag', () => {
  it('submissions can be created and deleted but never edited', async () => {
    const s = doc(ownerDb(), 'users', OWNER, 'subs', 's1')
    await assertSucceeds(setDoc(s, { prompt: 'p', text: 't', words: 1 }))
    await assertFails(updateDoc(s, { text: 'changed' }))
    await assertSucceeds(deleteDoc(s))
  })
  it('school events and diag documents are read-write for the owner', async () => {
    await assertSucceeds(setDoc(doc(ownerDb(), 'users', OWNER, 'schoolEvents', 'e1'), { title: 't' }))
    const d = doc(ownerDb(), 'users', OWNER, 'diag', 'online-iPhone-Safari-tab')
    await assertSucceeds(setDoc(d, { at: 1 }))
    await assertSucceeds(deleteDoc(d))
  })
  it('nothing outside users/{owner} is reachable', async () => {
    await assertFails(setDoc(doc(ownerDb(), 'other', 'x'), { a: 1 }))
  })
})
