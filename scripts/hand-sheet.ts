// Draws letters or words to a PNG, to look at after a letter is changed. Needs ImageMagick's `convert`.
//
//   node scripts/hand-sheet.ts cursive /tmp/a.png 0.8 "a b c" "The quick fox"
//   node scripts/hand-sheet.ts print /tmp/b.png 1.4 --guide "k x 4"
//
// A line of the sheet for each text; the number is pixels to a unit, where the middle line is at 100. --guide adds the
// small numbers and arrows.

import { execFileSync } from 'node:child_process'
import { trail } from '../src/gen/hand/curve.ts'
import { guide } from '../src/gen/hand/guide.ts'
import { write, type Hand } from '../src/gen/hand/write.ts'

const [hand, out, scale, ...rest] = process.argv.slice(2), S = Number(scale), marks = rest[0] === '--guide', lines = marks ? rest.slice(1) : rest
if (!['print', 'cursive'].includes(hand) || !out || !(S > 0) || !lines.length) { console.error('hand-sheet.ts <print|cursive> <out.png> <scale> [--guide] <text> [<text>...]'); process.exit(1) }
const W = 1500, row = 345 * S, H = Math.round(row * lines.length + 20)
let mvg = `viewbox 0 0 ${W} ${H}\nfill white stroke none rectangle 0,0 ${W},${H}\n`
lines.forEach((text, r) => {
  const base = 10 + r * row + 220 * S
  let x = 24
  for (const [y, color] of [[200, '#cdd6e4'], [100, '#e4d3c0'], [0, '#8899bb'], [-100, '#e6e6e6']] as const) mvg += `stroke '${color}' stroke-width 1 fill none line 0,${base - y * S} ${W},${base - y * S}\n`
  for (const word of text.split(' ')) {
    const shape = write(word, hand as Hand), at = (p: { x: number; y: number }) => `${(x + p.x * S).toFixed(1)},${(base - p.y * S).toFixed(1)}`
    for (const s of shape.strokes) {
      if (s.kind === 'dot') mvg += `stroke none fill '#223' circle ${at(s.of[0][0])} ${at({ x: s.of[0][0].x + 6, y: s.of[0][0].y })}\n`
      else mvg += `stroke '#223' fill none stroke-width ${8 * S} stroke-linecap round stroke-linejoin round polyline ${trail(s.of, 3).map(at).join(' ')}\n`
    }
    if (marks) {
      const g = guide(shape)
      for (const n of g.numbers) mvg += `stroke none fill '#a33' font-size ${26 * S} text ${at({ x: n.x - 6, y: n.y - 9 })} '${n.n}'\n`
      for (const a of g.arrows) {
        const p = (along: number, up: number) => { const t = (a.to * Math.PI) / 180; return at({ x: a.x + along * Math.cos(t) - up * Math.sin(t), y: a.y + along * Math.sin(t) + up * Math.cos(t) }) }
        mvg += `stroke '#a33' fill none stroke-width ${2.5 * S} polyline ${p(-12, 0)} ${p(12, 0)}\npolyline ${p(5, 5)} ${p(12, 0)} ${p(5, -5)}\n`
      }
    }
    x += (shape.width + (marks ? 90 : 60)) * S
  }
})
execFileSync('convert', ['mvg:-', out], { input: mvg })
