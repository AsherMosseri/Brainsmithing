// Where the app reads like a wall of text: every page of words there is, with
// the words before the first thing to press or answer, its longest paragraph,
// its longest sentence and how many sentences go past 20 words. The worst of
// each kind come first. How to read it: docs/walls.md.
//
//   node scripts/walls.ts                  the ten worst of each kind
//   node scripts/walls.ts --most=40        more of them
//   node scripts/walls.ts --only=Coach     one kind, or any that start so
//   node scripts/walls.ts --over           only paragraphs past the limits
//   node scripts/walls.ts --text           with the longest paragraph itself
//   node scripts/walls.ts --whole          with everything on it

import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { measure, over, PARAGRAPH, SENTENCES, sortWorst } from './walls-measure.ts'
import type { Load } from './walls-pages.ts'

const args = process.argv.slice(2), given = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3), has = (k: string) => args.includes(`--${k}`)
const most = Number(given('most') ?? 10), only = given('only')

// Drawn once, as things stand: a store is read, not watched. Done before the app's own files ask for React.
const react = createRequire(import.meta.url)('react') as { useSyncExternalStore: unknown }
react.useSyncExternalStore = <T>(_: unknown, read: () => T): T => read()
const { bankPages, screenPages, standIn } = await import('./walls-pages.ts')

const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true }, esbuild: { jsx: 'automatic' } } as Parameters<typeof createServer>[0])
try {
  standIn()
  const load: Load = (path) => vite.ssrLoadModule(path)
  const pages = [...await screenPages(load), ...await bankPages(load)].filter((p) => !only || p.kind.startsWith(only)).map(measure)
  const kinds = [...new Set(pages.map((p) => p.kind))]
  let past = 0
  for (const kind of kinds) {
    const of = sortWorst(pages.filter((p) => p.kind === kind)), bad = of.filter(over), show = has('over') ? bad : of.slice(0, most)
    past += bad.length
    if (!show.length) continue
    const mid = of[of.length >> 1]
    console.log(`\n${kind}: ${of.length}. In the middle: ${mid.before !== undefined ? `${mid.before} words first, ` : ''}${mid.total} in all.`)
    console.log('  first  total  folded  longest paragraph  longest sentence  over 20  page')
    for (const p of show) {
      console.log(`  ${String(p.before ?? '-').padStart(5)}  ${String(p.total).padStart(5)}  ${String(p.folded || '-').padStart(6)}  ${String(p.para).padStart(17)}  ${String(p.sentence).padStart(16)}  ${String(p.long).padStart(7)}  ${p.name}`)
      if (has('text') || has('over') || has('whole')) for (const x of has('over') ? p.past : has('whole') ? p.all : [p.longest]) console.log(`         “${x}”`)
    }
  }
  console.log(`\n${pages.length} pages. ${past} have a paragraph over ${PARAGRAPH} words or ${SENTENCES} sentences.`)
} finally { await vite.close() }
