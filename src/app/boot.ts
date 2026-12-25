// Starting the data side of the app: the device's log first (the app renders
// from it at once), then the server once Asher is signed in.

import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { GRAPH } from '../subjects/graph.ts'
import { openLocal } from '../sync/local.ts'
import { measureSkew } from '../sync/clock.ts'
import { firestoreRemote } from '../sync/remote.ts'
import { PieceStore } from '../sync/pieces.ts'
import { EventStore } from '../sync/store.ts'
import { settleWriting } from '../subjects/writing/finish.ts'
import { canSignIn, finishRedirect, firebase, isOwner } from './firebase.ts'
import { workerFold } from './fold-in-worker.ts'

/** Sync on focus and every 5 minutes while open; no always-on listeners (each would bill reads). */
export const SYNC_EVERY_MS = 5 * 60_000

export interface Booted {
  store: EventStore
  sch: Schedulers
  /** Signed in as the owner and connected; null for a guest (local-only), while signed out, or before auth has answered. */
  signedIn: () => User | null
  /** False until Firebase has said whether anyone is signed in (it can take seconds on a slow connection). */
  authKnown: () => boolean
  /** A Google account other than the owner's that tried to sign in (it was signed out again). */
  refused: () => string | null
  /** Why the last sign-in redirect didn't finish (a Firebase error code), or null. */
  signInError: () => string | null
  onUser: (fn: (u: User | null) => void) => () => void
  /** Server time minus this device's, in ms, or null before the first check (or offline). Flag when isSkewed. */
  clockSkew: () => number | null
}

/** Writing's own database. Without it everything but writing still works, so a device that won't open it doesn't stop the app. */
const openPieces = () => PieceStore.open(undefined, undefined, 'brainsmithing-pieces').catch(() => null)

export async function boot(): Promise<Booted> {
  const [local, sch, pieces] = await Promise.all([openLocal(), createSchedulers(), openPieces()])
  const store = await EventStore.open({
    local, sch, graph: GRAPH, foldMany: workerFold(sch.primary), channel: 'brainsmithing-events', pieces: pieces ?? undefined,
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
  })
  await settleWriting(store).catch(() => undefined)
  let user: User | null = null
  let known = false
  let refused: string | null = null
  let signInError: string | null = null
  let skew: number | null = null
  const checkClock = () => { void measureSkew().then((s) => { if (s !== null) skew = s }) }
  checkClock()
  const listeners = new Set<(u: User | null) => void>()
  const tell = () => { for (const fn of listeners) fn(user) }
  if (canSignIn(location.host)) {
    const { auth, db } = firebase()
    void finishRedirect(auth).then((r) => { if (r.error) { signInError = r.error; tell() } })
    // Sync on focus, when the page comes back, and every 5 minutes; each is a no-op until connected.
    const pull = () => { if (user) { void store.pull().catch(() => undefined); checkClock() } }
    addEventListener('focus', pull)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull() })
    setInterval(pull, SYNC_EVERY_MS)
    onAuthStateChanged(auth, (u) => {
      known = true
      if (u && !isOwner(u)) {
        // Another Google account: the rules would refuse it everything. Sign it out and say so.
        refused = u.email ?? 'That account'
        void signOut(auth)
      } else if (u) refused = null
      const was = user
      user = isOwner(u) ? u : null
      if (user && was?.uid !== user.uid) void store.connect(firestoreRemote(db, user.uid, store.writer, local)).catch(() => undefined)
      if (!user && was) store.disconnect()
      tell()
    })
  } else known = true
  void navigator.storage?.persist?.()
  return {
    store,
    sch,
    signedIn: () => user,
    authKnown: () => known,
    refused: () => refused,
    signInError: () => signInError,
    onUser: (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
    clockSkew: () => skew,
  }
}
