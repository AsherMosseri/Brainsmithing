// What every screen can reach: the booted data side, the router, and the
// current derived state (re-rendered whenever the event log changes).

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import type { Booted } from '../app/boot.ts'
import type { Router, Screen } from '../app/router.ts'
import type { Derived } from '../engine/fold.ts'
import { settingsOf, type Settings } from '../engine/settings.ts'
import type { Input } from '../sync/events.ts'
import type { Draft, Piece, PieceStore } from '../sync/pieces.ts'

export interface AppCtx {
  booted: Booted
  router: Router
  /** Begin was tapped: the session screen may start a new session (otherwise it only resumes). */
  wantNewRef: { current: boolean }
  updateReady: (() => void) | null
}

export const Ctx = createContext<AppCtx | null>(null)

export function useApp(): AppCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('no app context')
  return c
}

export function useDerived(): Derived {
  const { booted } = useApp()
  return useSyncExternalStore((fn) => booted.store.subscribe(fn), () => booted.store.derived)
}

export interface AuthView {
  user: ReturnType<Booted['signedIn']>
  /** Firebase has said whether anyone is signed in (until then, say nothing about it). */
  known: boolean
  /** The email of a non-owner account that was just signed out. */
  refused: string | null
  /** The error code from a sign-in redirect that didn't finish. */
  error: string | null
}

/** Sign-in state, re-rendered when any part of it changes (not just the user). */
export function useAuth(): AuthView {
  const { booted } = useApp()
  useSyncExternalStore((fn) => booted.onUser(fn), () => `${booted.signedIn()?.uid ?? ''}|${booted.authKnown()}|${booted.refused() ?? ''}|${booted.signInError() ?? ''}`)
  return { user: booted.signedIn(), known: booted.authKnown(), refused: booted.refused(), error: booted.signInError() }
}

/**
 * Whether answers are still waiting for the server. The store mutates its sync
 * counters in place and a confirmation doesn't change the folded state, so
 * this watches the counters themselves (useDerived alone would miss it).
 */
export function useUnsynced(): boolean {
  const { booted } = useApp()
  const { store } = booted
  const answers = useSyncExternalStore((fn) => store.subscribe(fn), () => store.sync.unsyncedSince !== null || store.sync.pending > 0)
  return usePieceStore((x) => x.pending > 0, false) || answers
}

/** Something from the store of finished writing and drafts, re-read when it changes; `none` where there isn't one. */
function usePieceStore<T>(read: (x: PieceStore) => T, none: T): T {
  const { pieces } = useApp().booted.store
  return useSyncExternalStore((fn) => pieces?.subscribe(fn) ?? (() => undefined), () => (pieces ? read(pieces) : none))
}
const NO_PIECES: readonly Piece[] = [], NO_DRAFTS: ReadonlyMap<string, Draft> = new Map()
/** Finished writing, every version. */
export const usePieces = (): readonly Piece[] => usePieceStore((x) => x.pieces, NO_PIECES)
/** Drafts on this device, by task. */
export const useDrafts = (): ReadonlyMap<string, Draft> => usePieceStore((x) => x.drafts, NO_DRAFTS)

export function useSettings(): Settings {
  return settingsOf(useDerived())
}

export function useScreen(router: Router): Screen {
  return useSyncExternalStore((fn) => router.subscribe(fn), () => router.current())
}

/**
 * The time, refreshed every `every` ms and as soon as the app comes back into
 * view (plans and bedtime depend on it). iOS stops timers in an app left in the
 * background, so without that a morning launch opened on last night's Today.
 */
export function useNow(every = 60_000): Date {
  const [t, setT] = useState(() => Date.now())
  useEffect(() => {
    const read = () => setT(Date.now())
    const id = setInterval(read, every)
    const back = () => { if (document.visibilityState === 'visible') read() }
    document.addEventListener('visibilitychange', back)
    window.addEventListener('pageshow', read)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', back); window.removeEventListener('pageshow', read) }
  }, [every])
  return new Date(t)
}

/** The input this device most likely answers with, before it types anything. */
export const likelyInput = (): Input => (matchMedia('(pointer: coarse)').matches ? 'pad' : 'kbd')
