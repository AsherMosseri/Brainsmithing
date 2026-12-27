import { execFileSync } from 'node:child_process'
import { trail, type Cubic } from '../src/gen/hand/curve.ts'
import { write, type Hand } from '../src/gen/hand/write.ts'
const [hand, out, scale0, ...lines] = process.argv.slice(2), S = Number(scale0)
const rowH = 340 * S, W = 1500, H = Math.round(rowH * lines.length + 20)
let mvg = ''
lines.forEach((text, r) => {
  const base = 10 + r * rowH + 215 * S
  for (const [y, c] of [[200, '#cdd6e4'], [100, '#e4d3c0'], [0, '#8899bb'], [-100, '#e6e6e6']] as const) mvg += `stroke '${c}' stroke-width 1 fill none line 0,${base - y * S} ${W},${base - y * S}\n`
  let x = 20
  for (const word of text.split(' ')) {
    const { strokes, width } = write(word, hand as Hand)
    for (const s of strokes) {
      if (s.kind === 'dot') { const p = (s.of[0] as Cubic)[0]; mvg += `stroke none fill '#223' circle ${x + p.x * S},${base - p.y * S} ${x + p.x * S + 6 * S},${base - p.y * S}\n`; continue }
      const pts = trail(s.of, 3).map((p) => `${(x + p.x * S).toFixed(1)},${(base - p.y * S).toFixed(1)}`)
      mvg += `stroke '#223' fill none stroke-width ${8 * S} stroke-linecap round stroke-linejoin round polyline ${pts.join(' ')}\n`
    }
    x += (width + 60) * S
  }
})
execFileSync('convert', ['mvg:-', out], { input: `viewbox 0 0 ${W} ${H}\nfill white stroke none rectangle 0,0 ${W},${H}\n${mvg}` })
