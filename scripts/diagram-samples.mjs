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
  const { DiagramView } = await server.ssrLoadModule('/src/diagram/Diagram.tsx')
  const { say } = await server.ssrLoadModule('/src/diagram/say.ts')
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
    if (!p.diagram) continue
    n++
    for (const look of ['light', 'dark']) {
      if (look === 'dark' && n > 1) continue
      const svg = renderToStaticMarkup(createElement(DiagramView, { diagram: p.diagram, ...(p.answer.kind === 'spot' ? { mark: null } : {}) }))
      const file = `${g.id}-t${tier}-${seed}${look === 'dark' ? '-dark' : ''}.svg`
      const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
      writeFileSync(join(out, file), svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" `).replace(/(<svg[^>]*>)/, `$1<style>${styled(look)}</style><rect width="100%" height="100%" fill="${tokens[look].paper}"/>`))
      if (look === 'light') index.push(`${file}\n  ${p.prompt}\n  ${say(p.diagram)}\n  Answer: ${answerText(p)}\n`)
    }
  }
  writeFileSync(join(out, 'index.txt'), index.join('\n'))
  console.log(`${index.length} diagrams in ${out}`)
} finally { await server.close() }
