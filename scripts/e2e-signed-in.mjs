#!/usr/bin/env node
// The signed-in end-to-end run (PLAN.md, Phase 0 CI). Builds the app for the
// Auth and Firestore emulators (VITE_EMULATORS=1, project demo-brainsmithing),
// starts both with the real firestore.rules, and runs e2e/signed-in.spec.ts in
// Chromium and WebKit against that build. Needs Java 21 for the emulators.
//   npm run test:e2e:signed-in [-- <playwright args>]
// Ports: E2E_PORT for the app (default 4173), E2E_AUTH_PORT (9099) and
// E2E_FIRESTORE_PORT (8080), so it can run beside another checkout's emulators.
// The build goes to a temporary folder, never dist/.

import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const authPort = process.env.E2E_AUTH_PORT ?? '9099'
const firestorePort = process.env.E2E_FIRESTORE_PORT ?? '8080'
const tmp = mkdtempSync(join(tmpdir(), 'brainsmithing-signed-in-'))
const dist = join(tmp, 'dist')
const quote = (s) => `'${s.replace(/'/g, `'\\''`)}'`

function run(cmd, args, env = {}) {
  return spawnSync(cmd, args, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } }).status ?? 1
}

let status = 1
try {
  status = run('npx', ['vite', 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'warn'], {
    VITE_EMULATORS: '1', VITE_FIRESTORE_EMULATOR_PORT: firestorePort,
  })
  if (status === 0) {
    const config = join(tmp, 'firebase.json')
    writeFileSync(config, JSON.stringify({
      firestore: { rules: join(root, 'firestore.rules') },
      emulators: {
        auth: { host: '127.0.0.1', port: Number(authPort) },
        // The Firestore emulator also opens a websocket for its UI: keep it beside the port, never 9150 twice.
        firestore: { host: '127.0.0.1', port: Number(firestorePort), websocketPort: Number(firestorePort) + 1 },
        ui: { enabled: false },
        singleProjectMode: true,
      },
    }))
    // emulators:exec runs the command through a shell, in this folder, with
    // FIREBASE_AUTH_EMULATOR_HOST and FIRESTORE_EMULATOR_HOST set; vite
    // preview reads the first to put the Auth emulator on the app's origin.
    const playwright = ['npx', 'playwright', 'test', ...process.argv.slice(2).map(quote)].join(' ')
    status = run('npx', ['firebase', 'emulators:exec', '--only', 'auth,firestore', '--project', 'demo-brainsmithing', '--config', config, playwright], {
      E2E_SIGNED_IN_DIST: dist,
    })
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
process.exit(status)
