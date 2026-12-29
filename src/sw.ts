/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope

cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

// The app shell answers navigations, except paths that must reach the network:
// Firebase's sign-in helpers (/__/), serverless functions (/api/), question-bank
// chunks (/bank/), the device diagnostics page (/diag) and the file a phone's
// widget reads (/widget.json). Without this denylist the shell would swallow
// /__/auth/handler and sign-in would break in the installed Home Screen app.
// /emulator/ is the Auth emulator's stand-in for /__/auth in the signed-in e2e
// run; nothing serves it in production.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    denylist: [/^\/__\//, /^\/api\//, /^\/bank\//, /^\/diag/, /^\/samples/, /^\/widget(-trivia)?\.json/, /^\/emulator\//],
  }),
)

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})
