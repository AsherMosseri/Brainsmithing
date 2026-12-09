import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

// Signed in, against the Auth and Firestore emulators with the real rules:
//   npm run test:e2e:signed-in
// The app signs in through the Auth emulator's Google page as an account with
// the owner's uid (the rules admit no other), answers, and every event it
// recorded on the device must reach a bucket in users/{uid}/log, read back
// through the emulator's REST API. Only runs in that script (see
// playwright.config.ts): it needs the emulator build and the emulators.

const OWNER = /function owner\(\) \{ return '([^']+)'; \}/.exec(readFileSync('firestore.rules', 'utf8'))![1]
const PROJECT = 'demo-brainsmithing'
const AUTH = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`
const FIRESTORE = `http://${process.env.FIRESTORE_EMULATOR_HOST}`
const EMAIL = 'owner@example.com'
const ADMIN = { Authorization: 'Bearer owner' } // the emulators' admin token: skips the rules

test.beforeAll(async () => {
  // The Auth emulator's Google page lists accounts that already have a google.com
  // identity; picking this one signs in with the owner's uid.
  const res = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:batchCreate`, {
    method: 'POST',
    headers: { ...ADMIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      allowOverwrite: true,
      users: [{
        localId: OWNER, email: EMAIL, emailVerified: true, displayName: 'Owner (emulator)',
        providerUserInfo: [{ providerId: 'google.com', rawId: 'owner-google-id', email: EMAIL, displayName: 'Owner (emulator)' }],
      }],
    }),
  })
  expect(res.ok, await res.text()).toBe(true)
})

test.beforeEach(async () => {
  const res = await fetch(`${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })
  expect(res.ok).toBe(true)
})

/** Every event id in the owner's buckets on the server. */
async function serverIds(): Promise<Set<string>> {
  const res = await fetch(`${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents/users/${OWNER}/log?pageSize=1000`, { headers: ADMIN })
  const body = await res.json() as { documents?: { fields?: { ev?: { mapValue?: { fields?: Record<string, unknown> } } } }[] }
  return new Set((body.documents ?? []).flatMap((d) => Object.keys(d.fields?.ev?.mapValue?.fields ?? {})))
}

/** Reads the app's own IndexedDB: a whole store, or one key in it. */
function readDevice<T>(page: Page, store: string, key: string | null = null): Promise<T> {
  return page.evaluate(([store, key]) => new Promise<T>((resolve, reject) => {
    const open = indexedDB.open('brainsmithing')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const s = open.result.transaction(store).objectStore(store)
      const r = key === null ? s.getAll() : s.get(key)
      r.onerror = () => reject(r.error)
      r.onsuccess = () => { resolve(r.result as T); open.result.close() }
    }
  }), [store, key] as const)
}

/** Every event this device recorded. */
async function deviceEvents(page: Page) {
  return (await readDevice<{ id: string; k: string }[]>(page, 'events')).map(({ id, k }) => ({ id, k }))
}

/** Waits until every event on the device is in a bucket, and names any that never get there. */
async function expectAllLanded(page: Page, atLeast: number) {
  const evs = await deviceEvents(page)
  expect(evs.length).toBeGreaterThanOrEqual(atLeast)
  await expect.poll(async () => {
    const ids = await serverIds()
    return evs.filter((e) => !ids.has(e.id)).map((e) => `${e.id} (${e.k})`)
  }, { message: 'events recorded on the device that never reached a bucket', timeout: 15_000 }).toEqual([])
}

/**
 * Waits until the app has the server's confirmation for every write it sent:
 * the store clears its "unsynced since" mark then (src/sync/store.ts).
 */
async function waitUntilConfirmed(page: Page) {
  await expect.poll(async () => (await readDevice<number | undefined>(page, 'meta', 'unsyncedSince')) ?? null,
    { message: 'the device still waits for the server', timeout: 15_000 }).toBeNull()
}

async function waitForServiceWorker(page: Page) {
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated')
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
}

async function signIn(page: Page) {
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Sign in with Google' }).click()
  await page.waitForURL(/\/emulator\/auth\/handler/)
  await page.getByText(EMAIL).click()
  await expect(page.getByText('Signed in. Answers sync across your devices.')).toBeVisible({ timeout: 15_000 })
}

async function signOut(page: Page) {
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible()
}

/** From Today on a first run: skip the bedtime question, begin, and copy the five timing numbers. */
async function begin(page: Page) {
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Not now' }).click()
  await page.getByRole('button', { name: 'Begin' }).click()
  await page.getByRole('button', { name: /^Start/ }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.count')).toHaveText(`${i + 1} of 5`)
    const n = ((await page.locator('.prompt').textContent()) ?? '').replace(/,/g, '')
    for (const ch of n) await page.keyboard.press(ch)
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('.sess-head .block')).toHaveText('Getting a baseline')
}

/** Answer `n` items (right or wrong doesn't matter here), each recorded as it's checked. */
async function answer(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    const yesno = await page.getByRole('button', { name: /^Yes/ }).count()
    await page.keyboard.press(yesno ? '1' : '7')
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.locator('.verdict')).toHaveCount(0)
    if (await page.getByRole('heading', { name: /baseline done/ }).count()) await page.keyboard.press('Enter')
  }
}

async function pause(page: Page) {
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
}

async function resume(page: Page) {
  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Resume' }).click()
  await expect(page.locator('.sess-head')).toBeVisible()
}

test.describe.configure({ timeout: 90_000 })

test('signed in: answers reach the log, and one made offline survives a reload', async ({ page, context }) => {
  await page.goto('/')
  await waitForServiceWorker(page)
  await signIn(page)
  await begin(page)
  await answer(page, 3)
  await pause(page)
  await expectAllLanded(page, 9)
  await waitUntilConfirmed(page) // so the offline answer doesn't queue behind an unconfirmed write

  await context.setOffline(true)
  await resume(page)
  const before = (await deviceEvents(page)).length
  await answer(page, 1)
  await pause(page)
  expect((await deviceEvents(page)).length, 'one event recorded offline').toBe(before + 1)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  await context.setOffline(false)
  await expectAllLanded(page, before + 1)
  await waitUntilConfirmed(page)
})

test('several answers offline, a reload, then back online: every one lands', async ({ page, context }) => {
  // Known bugs, being fixed in src/sync: firestoreRemote.append chains each
  // write behind the previous one's server confirmation, so offline only the
  // first write of a launch reaches Firestore's queue and a reload loses the
  // rest (a slow first confirmation strands online answers the same way); and
  // the answer made after the reload, before sign-in finishes starting up,
  // is never sent (review finding platform-1 b). Remove test.fail() once fixed.
  test.fail()
  await page.goto('/')
  await waitForServiceWorker(page)
  await signIn(page)
  await begin(page)
  await answer(page, 2)
  await context.setOffline(true)
  await answer(page, 3)
  await pause(page)
  await page.reload()
  await resume(page)
  await answer(page, 1)
  await pause(page)
  await context.setOffline(false)
  await expectAllLanded(page, 13)
})

test('answers made before signing in are sent once signed in', async ({ page }) => {
  // Known bug, being fixed in src/sync: events recorded before store.connect()
  // are never pushed; connect only waits for writes already queued (review
  // finding platform-1 a). Remove test.fail() once fixed.
  test.fail()
  await page.goto('/')
  await begin(page)
  await answer(page, 2)
  await pause(page)
  await signIn(page)
  await resume(page)
  await answer(page, 1)
  await pause(page)
  await expectAllLanded(page, 10)
})

test('answers made while signed out are sent after signing back in', async ({ page }) => {
  // Known bug, being fixed in src/sync and boot.ts: after signing out the
  // remote stays attached, so these writes go out unauthenticated, the rules
  // refuse them, and signing back in never re-sends them (review finding
  // platform-1 c). Remove test.fail() once fixed.
  test.fail()
  await page.goto('/')
  await signIn(page)
  await begin(page)
  await answer(page, 1)
  await pause(page)
  await signOut(page)
  await resume(page)
  await answer(page, 2)
  await pause(page)
  await signIn(page)
  await expectAllLanded(page, 10)
})
