/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { katexFonts } from './scripts/vite-katex-fonts.ts'
import { licenses } from './scripts/vite-licenses.ts'
import { widget } from './scripts/vite-widget.ts'

const FIREBASE_HOST = 'https://brainsmithing.firebaseapp.com'

/** The security headers vercel.json sends on every path but /__/, so vite preview (the e2e server) sends them too. */
interface VercelHeaders { headers: { source: string; headers: { key: string; value: string }[] }[] }
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as VercelHeaders
const SECURITY_HEADERS: Record<string, string> = Object.fromEntries(
  (vercel.headers.find((h) => h.source === '/((?!__/).*)')?.headers ?? []).map((h) => [h.key, h.value]),
)

// Same-origin sign-in on localhost too (Firebase "Option 3").
const PROXY: Record<string, { target: string; changeOrigin?: boolean }> = {
  '/__/auth': { target: FIREBASE_HOST, changeOrigin: true },
  '/__/firebase': { target: FIREBASE_HOST, changeOrigin: true },
}
// Under the emulators (the signed-in e2e run, or VITE_EMULATORS=1 npm run dev)
// the Auth emulator answers on the app's own origin too, as the real sign-in
// helper does. Across origins, WebKit partitions the helper frame's storage and
// the app never sees the sign-in result.
const authEmulator = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? (process.env.VITE_EMULATORS === '1' ? '127.0.0.1:9099' : null)
if (authEmulator) {
  for (const path of ['/emulator', '/identitytoolkit.googleapis.com', '/securetoken.googleapis.com']) PROXY[path] = { target: `http://${authEmulator}` }
}

export default defineConfig({
  plugins: [
    react(),
    katexFonts(),
    // The service worker is built on its own; Workbox goes in by name.
    licenses({
      extra: ['workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies', 'workbox-expiration'],
      // What scripts/maps.ts made data/maps from.
      data: [['world-atlas', '2.0.2', 'ISC'], ['us-atlas', '3.0.1', 'ISC'], ['flag-icons', '7.10.0', 'MIT']].map(([name, version, license]) => ({ name, version, license, notice: fileURLToPath(new URL(`./data/maps/licenses/${name}.txt`, import.meta.url)) })),
    }),
    widget(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectRegister: false,
      registerType: 'prompt',
      manifest: {
        name: 'Brainsmithing',
        short_name: 'Brainsmithing',
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#eef0ea',
        theme_color: '#eef0ea',
        // Drawn by scripts/make-icons.mjs.
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        // No json: /widget.json is for a widget, read from the network.
        globPatterns: ['**/*.{js,css,html,svg,woff2,txt}'],
        // /diag is a standalone page served from the network, never the app shell.
        globIgnores: ['diag/**', 'samples/**'],
      },
    }),
  ],
  // Fonts are always files of their own, never folded into the CSS.
  build: { assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined) },
  // The fold worker is an ES module (iOS 15+ supports module workers).
  worker: { format: 'es' },
  // Vitest gives a test 5 seconds, and a slow machine can take longer. Nothing tests speed by this. A test may set a longer one.
  test: { testTimeout: 30_000 },
  server: { proxy: PROXY },
  preview: { proxy: PROXY, headers: SECURITY_HEADERS },
})
