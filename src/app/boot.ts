// Starting the data side of the app: the device's log first (the app renders
// from it at once), then the server once Asher is signed in.

import { onAuthStateChanged, type User } from 'firebase/auth'
import { createSchedulers, type Schedulers } from '../engine/fsrs.ts'
import { GRAPH } from '../subjects/mental/catalog.ts'
import { openLocal } from '../sync/local.ts'
import { measureSkew } from '../sync/clock.ts'
import { firestoreRemote } from '../sync/remote.ts'
import { EventStore } from '../sync/store.ts'
import { canSignIn, finishRedirect, firebase, isOwner } from './firebase.ts'
import { workerFold } from './fold-in-worker.ts'

/** Sync on focus and every 5 minutes while open; no always-on listeners (each would bill reads). */
export const SYNC_EVERY_MS = 5 * 60_000

export interface Booted {
  store: EventStore
  sch: Schedulers
  /** Signed in as the owner and connected; false for a guest (local-only) or signed out. */
  signedIn: () => User | null
  onUser: (fn: (u: User | null) => void) => () => void
  /** Server time minus this device's, in ms, or null before the first check (or offline). Flag when isSkewed. */
  clockSkew: () => number | null
}

export async function boot(): Promise<Booted> {
  const [local, sch] = await Promise.all([openLocal(), createSchedulers()])
  const store = await EventStore.open({
    local, sch, graph: GRAPH, foldMany: workerFold(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
  })
  let user: User | null = null
  let skew: number | null = null
  const checkClock = () => { void measureSkew().then((s) => { if (s !== null) skew = s }) }
  checkClock()
  const listeners = new Set<(u: User | null) => void>()
  if (canSignIn(location.host)) {
    const { auth, db } = firebase()
    void finishRedirect(auth)
    let connected = false
    onAuthStateChanged(auth, (u) => {
      user = isOwner(u) ? u : null
      for (const fn of listeners) fn(user)
      if (user && !connected) {
        connected = true
        const pull = () => { void store.pull().catch(() => undefined); checkClock() }
        void store.connect(firestoreRemote(db, user.uid, store.writer, local)).catch(() => undefined)
        addEventListener('focus', pull)
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull() })
        setInterval(pull, SYNC_EVERY_MS)
      }
    })
  }
  void navigator.storage?.persist?.()
  return {
    store,
    sch,
    signedIn: () => user,
    onUser: (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
    clockSkew: () => skew,
  }
}
