// Registering the service worker (production builds only). A new version
// waits until the app says to apply it, so an update never reloads the page
// in the middle of a session; the screen offers it when nothing is running.

import { Workbox } from 'workbox-window'

export function registerServiceWorker(onUpdateReady: (apply: () => void) => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const wb = new Workbox('/sw.js')
  wb.addEventListener('waiting', () => {
    onUpdateReady(() => {
      wb.addEventListener('controlling', () => location.reload())
      wb.messageSkipWaiting()
    })
  })
  void wb.register()
}
