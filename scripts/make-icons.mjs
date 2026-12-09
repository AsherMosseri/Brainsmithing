#!/usr/bin/env node
// Draws the app icon and writes every size the app links to. Run it after
// changing the drawing, then commit what it writes to public/:
//   node scripts/make-icons.mjs
// The icon is Today's survey contours (src/ui/icons.tsx) on Field Notes paper:
// moss lines, an ochre summit mark, no gradients or glow. The PNGs are
// screenshots of the SVG in Chromium; favicon.ico wraps PNGs (the ICO format
// allows it), so a browser asking for /favicon.ico gets an icon, not the app.

import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PAPER = '#eef0ea'
const MOSS = '#466a3b'
const OCHRE = '#8e6314'
const OUT = join(import.meta.dirname, '..', 'public')

// Survey contours, as in the corner of Today (src/ui/icons.tsx): closed,
// slightly uneven rings around a summit, packed tighter on the steep
// north-east side, with the edge of a second hill in the corner. Drawn in a
// 100 x 100 space.

/** A smooth closed ring through uneven points (a Catmull-Rom spline as cubic Béziers). */
function ring(cx, cy, rx, ry, turn, wobble) {
  const n = wobble.length
  const pts = wobble.map((m, i) => {
    const a = turn + (i / n) * 2 * Math.PI
    return [cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]
  })
  const p = (i) => pts[(i + n) % n]
  const f = (x) => x.toFixed(2)
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return `${d}Z`
}

const RINGS = [
  ring(57.5, 41, 10, 8, -0.6, [1, 0.94, 1.04, 1.08, 0.97, 0.92, 1.02, 1.06, 0.95]),
  ring(54.5, 45.5, 19, 15.5, -0.45, [1.02, 0.96, 1.03, 1.07, 0.98, 0.93, 1, 1.05, 0.97]),
  ring(51.5, 51.5, 29, 26, -0.3, [1, 0.97, 1.05, 1.06, 0.96, 0.94, 1.02, 1.04, 0.98]),
]
const OUTER = ring(47.5, 56, 40, 35, -0.2, [0.99, 0.97, 1.06, 1.05, 0.95, 0.96, 1.03, 1.02, 0.99])
const SECOND = ['M-15 75c16-1 33 14 37 40', 'M-15 87c11 0 22 10 25 28'] // run off the edge, maskable included
const SUMMIT = 'M57.5 37.6l3.4 5.9h-6.8z'

/**
 * The icon on a square of `size` px. The maskable one is drawn at `scale` so
 * the hill stays inside the central circle (80% across) that a launcher may
 * crop it to; the rest is paper.
 */
function icon(size, scale = 1) {
  const k = (size / 100) * scale
  const t = (size - 100 * k) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${PAPER}"/>
  <g transform="translate(${t.toFixed(2)} ${t.toFixed(2)}) scale(${k.toFixed(4)})" fill="none" stroke="${MOSS}" stroke-width="${(1.9 / scale).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">
    <path d="${OUTER}" opacity=".5"/>
    ${SECOND.map((d) => `<path d="${d}" opacity=".5"/>`).join('\n    ')}
    ${RINGS.map((d) => `<path d="${d}"/>`).join('\n    ')}
    <path d="${SUMMIT}" fill="${OCHRE}" stroke="${OCHRE}" stroke-width="1"/>
  </g>
</svg>
`
}

/** The tab icon: two heavier rings and the summit on a rounded paper tile, legible at 16 px. */
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="${PAPER}"/>
  <g transform="translate(50 50) scale(1.3) translate(-52 -48)" fill="none" stroke="${MOSS}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="${RINGS[1]}"/>
    <path d="${RINGS[2]}"/>
    <path d="M55 39l6.5 11.2h-13z" fill="${OCHRE}" stroke="${OCHRE}" stroke-width="2"/>
  </g>
</svg>
`

/** An .ico holding PNG images (Windows Vista and every current browser read these). */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length)
  head.writeUInt16LE(0, 0)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(pngs.length, 4)
  let offset = head.length
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i
    head.writeUInt8(size % 256, e)
    head.writeUInt8(size % 256, e + 1)
    head.writeUInt16LE(1, e + 4)
    head.writeUInt16LE(32, e + 6)
    head.writeUInt32LE(data.length, e + 8)
    head.writeUInt32LE(offset, e + 12)
    offset += data.length
  })
  return Buffer.concat([head, ...pngs.map((p) => p.data)])
}

const browser = await chromium.launch()
async function render(svg, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<!doctype html><style>html,body{margin:0;background:${PAPER}}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
  const png = await page.screenshot({ type: 'png' })
  await page.close()
  return png
}

writeFileSync(join(OUT, 'favicon.svg'), FAVICON)
writeFileSync(join(OUT, 'apple-touch-icon.png'), await render(icon(180), 180))
writeFileSync(join(OUT, 'icon-192.png'), await render(icon(192), 192))
writeFileSync(join(OUT, 'icon-512.png'), await render(icon(512), 512))
writeFileSync(join(OUT, 'icon-maskable-512.png'), await render(icon(512, 0.8), 512))
const small = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await render(FAVICON, size) })))
writeFileSync(join(OUT, 'favicon.ico'), ico(small))
await browser.close()
console.log('Wrote favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png and icon-maskable-512.png to public/.')
