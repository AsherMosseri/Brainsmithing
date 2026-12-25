#!/usr/bin/env node
// Renders sample diagrams to SVG files, light and dark, to look at by eye: a
// few of each kind of picture every math skill makes. Not part of the app.
// Usage: node scripts/diagram-samples.mjs <folder> [items per tier]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const [out, per = '2'] = process.argv.slice(2)
if (!out) { console.error('Usage: node scripts/diagram-samples.mjs <folder> [items per tier]'); process.exit(1) }

const server = await createServer({ server: { middlewareMode: true, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
try {
  const { GENERATORS, makeMath } = await server.ssrLoadModule('/src/gen/math/index.ts')
  const { loadStories } = await server.ssrLoadModule('/src/gen/math/story.ts')
  await loadStories()
  const { DiagramView, SmallView } = await server.ssrLoadModule('/src/diagram/Diagram.tsx')
  const { wordsOf } = await server.ssrLoadModule('/src/diagram/say.ts')
  const { answerText } = await server.ssrLoadModule('/src/subjects/items.ts')
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const css = readFileSync(new URL('../src/ui/diagram.css', import.meta.url), 'utf8')
  const tokens = { light: { paper: '#eef0ea', ink: '#23271f', line: '#d0d3c6', accent: '#466a3b', right: '#255da6' }, dark: { paper: '#151915', ink: '#e1e4d9', line: '#323a31', accent: '#9bbb8a', right: '#8db4ec' } }
  // Plain values in place of var(), and no rim around the text: not every SVG viewer reads those.
  const styled = (look) => css.replace(/paint-order: stroke; stroke: var\(--paper\); stroke-width: 3px; /, '').replace(/var\(--font-read\)/g, 'Alegreya, Georgia, serif').replace(/var\(--([a-z]+)\)/g, (_, k) => tokens[look][k] ?? tokens[look].ink).replace(/currentColor/g, tokens[look].ink)
  mkdirSync(out, { recursive: true })
  const index = []
  for (const g of GENERATORS) for (const tier of [1, 2, 3]) for (let seed = 0, n = 0; seed < 200 && n < Number(per); seed++) {
    const p = makeMath(g, seed, tier)
    // A question's own picture, or the four small graphs it lets you pick from.
    const graphs = (p.answer.options ?? []).filter((o) => o.graph)
    if (!p.diagram && !graphs.length) continue
    n++
    const views = [...(p.diagram ? [['', DiagramView, { diagram: p.diagram, ...(p.answer.kind === 'spot' ? { mark: null } : {}) }]] : []), ...graphs.map((o) => [`-${o.text.slice(-1)}`, SmallView, { diagram: o.graph }])]
    for (const look of ['light', 'dark']) {
      if (look === 'dark' && n > 1) continue
      for (const [name, View, props] of views) {
        const svg = renderToStaticMarkup(createElement(View, props))
        const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
        writeFileSync(join(out, `${g.id}-t${tier}-${seed}${name}${look === 'dark' ? '-dark' : ''}.svg`), svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" `).replace(/(<svg[^>]*>)/, `$1<style>${styled(look)}</style><rect width="100%" height="100%" fill="${tokens[look].paper}"/>`))
      }
    }
    index.push(`${g.id}-t${tier}-${seed}\n  ${p.prompt}\n  ${wordsOf(p)}\n  Answer: ${answerText(p)}\n`)
  }
  writeFileSync(join(out, 'index.txt'), index.join('\n'))
  console.log(`${index.length} questions with diagrams in ${out}`)
} finally { await server.close() }
