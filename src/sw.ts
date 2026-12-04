/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope

cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

// The app shell answers navigations, except paths that must reach the network:
// Firebase's sign-in helpers (/__/), serverless functions (/api/), question-bank
// chunks (/bank/) and the device diagnostics page (/diag). Without this denylist
// the shell would swallow /__/auth/handler and sign-in would break in the
// installed Home Screen app.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    denylist: [/^\/__\//, /^\/api\//, /^\/bank\//, /^\/diag/, /^\/samples/],
  }),
)

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void self.skipWaiting()
})
