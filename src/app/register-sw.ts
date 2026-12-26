// Registering the service worker (production builds only). A new version
// waits until the app says to apply it, so an update never reloads the page
// in the middle of a session; the screen offers it when nothing is running.

import { Workbox } from 'workbox-window'

/** How often, at most, an app that stays open asks for a new version. */
export const UPDATE_CHECK_MS = 60 * 60_000

export function registerServiceWorker(onUpdateReady: (apply: () => void) => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const wb = new Workbox('/sw.js')
  wb.addEventListener('waiting', () => {
    onUpdateReady(() => {
      wb.addEventListener('controlling', () => location.reload())
      wb.messageSkipWaiting()
    })
  })
  // Where a browser won't have one, the app still runs, just not offline.
  wb.register().catch(() => undefined)
  checkWhenBack(() => wb.update())
}

/**
 * The browser looks for a new sw.js on navigations, and the app never
 * navigates (pushState only). An installed app that iOS keeps suspended can
 * go days without a cold launch, so ask again when the app comes back into
 * view, at most once an hour. One small request for sw.js; offline it fails
 * quietly.
 */
export function checkWhenBack(
  update: () => Promise<unknown>,
  doc: Pick<Document, 'visibilityState' | 'addEventListener'> = document,
  win: Pick<Window, 'addEventListener'> = window,
  now: () => number = Date.now,
): void {
  let last = now() // registering just checked
  const maybe = () => {
    if (doc.visibilityState !== 'visible' || now() - last < UPDATE_CHECK_MS) return
    last = now()
    update().catch(() => undefined)
  }
  doc.addEventListener('visibilitychange', maybe)
  win.addEventListener('focus', maybe)
}
