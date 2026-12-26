// A part of the app that comes later can fail to come, and every screen has something to
// say or do then. In the build, `import('./x.tsx').then(ok, failed)` is wrapped whole in
// what fetches the part's styles, so when it's the styles that don't come, `failed` is
// never called: the screen stays blank, and nothing tries again. A function that only
// imports, with its `.then` somewhere else, hears of both.

import { expect, it } from 'vitest'

it('no screen puts .then or .catch straight on an import()', () => {
  const ones = Object.entries(import.meta.glob<string>(['./**/*.ts', './**/*.tsx', '!./**/*.test.*'], { query: '?raw', import: 'default', eager: true }))
  expect(ones.filter(([, s]) => /\bimport\(/.test(s)).length).toBeGreaterThan(3)
  expect(ones.filter(([, s]) => /\bimport\([^()]*\)\s*\.(then|catch|finally)\b/.test(s)).map(([f]) => f)).toEqual([])
})
