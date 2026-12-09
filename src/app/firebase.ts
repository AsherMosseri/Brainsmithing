// Firebase for the app: Google sign-in through the app's own host (Firebase's
// "Option 3": Vercel proxies /__/auth and /__/firebase), and Firestore with a
// persistent offline cache. The web config is public by design; access is
// enforced by the security rules.

import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, getRedirectResult, GoogleAuthProvider,
  indexedDBLocalPersistence, initializeAuth, signInWithPopup, signInWithRedirect, type Auth, type User,
} from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore } from 'firebase/firestore'

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDCLccvd5DvBK0G2ZWYijUNuplR2fTgAWI',
  authDomain: 'brainsmithing.firebaseapp.com',
  projectId: 'brainsmithing',
  appId: '1:359295247203:web:9ed8c133823021ae856956',
  messagingSenderId: '359295247203',
}

/**
 * The owner's uid, also written into firestore.rules (a uid isn't a secret).
 * Any other Google account is signed out again and sees nothing: the rules deny
 * it every read and write.
 */
export const OWNER_UID: string | null = 'u3OZcnfeGXgOnw4dsHOSHZKy5fD2'

export const PRODUCTION_HOST = 'brainsmithing.vercel.app'

/**
 * Hosts where sign-in works: production, the dev branch domain and localhost.
 * Per-commit preview URLs can't sign in, so they run as a guest with local-only progress.
 */
export function canSignIn(host: string): boolean {
  return host === PRODUCTION_HOST || /^brainsmithing-git-dev-[a-z0-9-]+\.vercel\.app$/.test(host)
    || /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
}

export interface Firebase {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

let fb: Firebase | null = null

/**
 * Builds with VITE_EMULATORS=1 (the signed-in e2e run) talk to the local Auth
 * and Firestore emulators, as a demo- project, which the emulators never
 * forward to a real one. The Auth emulator is reached through the app's own
 * origin (vite.config.ts proxies it, as Vercel proxies the real sign-in
 * helper); Firestore directly, on firebase.json's port unless the e2e script
 * sets VITE_FIRESTORE_EMULATOR_PORT.
 */
const EMULATORS = import.meta.env.VITE_EMULATORS === '1'
const EMULATOR_PROJECT = 'demo-brainsmithing'

export function firebase(): Firebase {
  if (fb) return fb
  const app = initializeApp(EMULATORS
    ? { ...FIREBASE_CONFIG, projectId: EMULATOR_PROJECT }
    : { ...FIREBASE_CONFIG, authDomain: location.host })
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  })
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
  if (EMULATORS) {
    connectAuthEmulator(auth, location.origin, { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT ?? 8080))
  }
  fb = { app, auth, db }
  return fb
}

/** An app killed mid-redirect must not hang on "signing in": give up after this long. */
export const REDIRECT_TIMEOUT_MS = 8000

/** Finish a sign-in redirect if one is in flight. Null when there was none, or it timed out. */
/**
 * Finish a sign-in redirect, giving up after REDIRECT_TIMEOUT_MS (an app killed
 * mid-redirect). `error` is Firebase's code ("auth/unauthorized-domain",
 * "auth/network-request-failed", ...) so Settings can say why it didn't finish.
 */
export async function finishRedirect(auth: Auth): Promise<{ user: User | null; error: string | null }> {
  const timeout = new Promise<{ user: null; error: null }>((resolve) => setTimeout(() => resolve({ user: null, error: null }), REDIRECT_TIMEOUT_MS))
  const result = getRedirectResult(auth).then(
    (r) => ({ user: r?.user ?? null, error: null }),
    (e: unknown) => ({ user: null, error: (e as { code?: string })?.code ?? String(e) }),
  )
  return Promise.race([result, timeout])
}

/** Redirect everywhere; a popup only when asked (the desktop fallback if the redirect throws). */
export function signIn(auth: Auth, how: 'redirect' | 'popup' = 'redirect'): Promise<unknown> {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  return how === 'popup' ? signInWithPopup(auth, provider) : signInWithRedirect(auth, provider)
}

export const isOwner = (u: User | null) => u !== null && (OWNER_UID === null || u.uid === OWNER_UID)
