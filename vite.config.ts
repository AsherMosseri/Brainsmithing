import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { licenses } from './scripts/vite-licenses.ts'

const FIREBASE_HOST = 'https://brainsmithing.firebaseapp.com'

export default defineConfig({
  plugins: [
    react(),
    // The service worker is built on its own; Workbox goes in by name.
    licenses({ extra: ['workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies', 'workbox-expiration'] }),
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
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,txt}'],
        // /diag is a standalone page served from the network, never the app shell.
        globIgnores: ['diag/**', 'samples/**'],
      },
    }),
  ],
  // The fold worker is an ES module (iOS 15+ supports module workers).
  worker: { format: 'es' },
  server: {
    // Same-origin sign-in on localhost too (Firebase "Option 3").
    proxy: {
      '/__/auth': { target: FIREBASE_HOST, changeOrigin: true },
      '/__/firebase': { target: FIREBASE_HOST, changeOrigin: true },
    },
  },
})
