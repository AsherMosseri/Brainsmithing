// Cursive, lowercase and capitals: the looped, slanted, joined kind most US
// schools teach. Drawn here upright; write.ts leans it and joins it. How a line
// is written is in curve.ts, and what to look at after a change is in docs/hand.md.
//
// A lowercase letter is one line, without the parts that lead in and out, since
// those depend on what stands beside it. It says how it's come to:
//   point  up to a point, then down over the same line (i, u, w, t, r, s, j, p)
//   hump   up and over, then down (m, n, v, x, y, z)
//   oval   up and over to the top of an oval, then back around it (a, c, d, g, o, q)
//   loop   up the right side of a tall loop (b, f, h, k, l)
//   eye    up the right side of a small one (e)
// and how it's left: at the base line, high (b, o, v, w), or as the tail of a
// loop that comes up through the base line (g, j, y, z).

export type In = 'point' | 'hump' | 'oval' | 'loop' | 'eye'
export type Out = 'base' | 'high' | 'tail'
export interface Joined {
  in: In; out: Out; body: string
  /** Its cross or its dot, made after the whole word. */
  after?: readonly string[]
  /** More room before it, for what reaches to the left. */
  room?: number
  /** For one that's left high: where the line dips to when an e comes next. */
  dip?: string
  steps: string
}
/** Its strokes in order. The last one that isn't a cross goes on into the next letter, unless `out` is null. */
export interface Capital { out: Out | null; strokes: readonly string[]; dip?: string; steps: string; or?: readonly (readonly string[])[] }

/** Over the top of an oval to the right, back over that line, and around to the base line. */
const O = '34,100:0 54,92:-38/142 34,100:180 0,48:270 29,0:0'
/** Up into a tall loop and down its back. */
const L = '32,156:92 15,198:180 0,162:270'
export const LOWER: Readonly<Record<string, Joined>> = {
  a: { in: 'oval', out: 'base', body: `${O} 62,96:88/270 62,32:270 85,0:0`, steps: 'Curve up from the base line and over to the right. Go back over that line, left and around to the base line. Go up to close it, come straight down, and swing up to the right.' },
  b: { in: 'loop', out: 'high', dip: '70,60:6', body: `${L} 0,36:270 25,0:0 50,52:90 42,88:108/-52 66,82:12`, steps: 'Curve up from the base line to the top, and loop left. Come straight down, turn at the base line, and go up nearly to the middle. Leave high, with a small dip.' },
  c: { in: 'oval', out: 'base', body: '34,100:0 56,86:-60/120 34,100:180 0,48:270 34,0:0', steps: 'Curve up from the base line and over to the right. Go back over that line, left and around to the base line, and swing up to the right.' },
  d: { in: 'oval', out: 'base', body: `${O} 62,96:89 62,196:90/270 62,32:270 85,0:0`, steps: 'Curve up from the base line and over to the right. Go back over that line, left and around, then up to the top line. Come straight down, and swing up to the right.' },
  e: { in: 'eye', out: 'base', body: '32,68:91 15,100:180 -4,50:270 27,0:0', steps: 'Curve up from the base line to the middle line, and loop left. Come around to the base line, and swing up to the right.' },
  f: { in: 'loop', out: 'base', body: `${L} 0,-66:270 14,-100:0 30,-56:90 2,2:160/-25 30,0:10`, steps: 'Curve up from the base line to the top, and loop left. Come straight down to the line below, and loop right. Close it at the base line, and swing up to the right.' },
  g: { in: 'oval', out: 'tail', body: `${O} 62,96:88/270 62,-64:270 45,-100:180 28,-68:88 62,-4:50`, steps: 'Curve up from the base line and over to the right. Go back over that line, left and around, and up to close it. Come straight down to the line below, loop left, and cross at the base line.' },
  h: { in: 'loop', out: 'base', body: `${L} 0,0:270/90 34,100:0 55,68:270 55,32:270 78,0:0`, steps: 'Curve up from the base line to the top, and loop left. Come straight down. Go back up, over to the right and down, and swing up to the right.' },
  i: { in: 'point', out: 'base', body: '0,100:90/270 0,32:270 23,0:0', after: ['dot 0,140'], steps: 'Curve up from the base line to the middle. Come straight down, and swing up to the right. Put the dot over it.' },
  j: { in: 'point', out: 'tail', body: '0,100:90/270 0,-64:270 -17,-100:180 -34,-68:88 0,-4:50', after: ['dot 0,140'], steps: 'Curve up from the base line to the middle. Come straight down to the line below, loop left, and cross at the base line. Put the dot over it.' },
  k: { in: 'loop', out: 'base', body: `${L} 0,0:270/90 34,99:0 53,77:270 7,47:194/-10 36,24:276 58,0:0`, steps: 'Curve up from the base line to the top, and loop left. Come straight down. Go back up and around a small bowl to the stem, then down, and swing up to the right.' },
  l: { in: 'loop', out: 'base', body: `${L} 0,32:270 23,0:0`, steps: 'Curve up from the base line to the top, and loop left. Come straight down, and swing up to the right.' },
  m: { in: 'hump', out: 'base', body: '20,100:0 40,68:270 40,0:270/90 74,100:0 94,68:270 94,0:270/90 128,100:0 148,68:270 148,32:270 171,0:0', steps: 'Curve up from the base line and over the middle line, and come down. Go back up, over and down, twice, and swing up to the right.' },
  n: { in: 'hump', out: 'base', body: '20,100:0 40,68:270 40,0:270/90 74,100:0 94,68:270 94,32:270 117,0:0', steps: 'Curve up from the base line and over the middle line, and come down. Go back up, over and down, and swing up to the right.' },
  o: { in: 'oval', out: 'high', dip: '84,66:8', body: '34,100:0 52,94:-34/146 34,100:180 0,48:270 31,0:0 64,52:90 47,97:148/-30 72,86:10', steps: 'Curve up from the base line and over to the right. Go back over that line, left and all the way around, and close it at the top. Leave high, with a small dip.' },
  p: { in: 'point', out: 'base', body: '0,100:90/270 0,-64:270 -15,-100:180 -30,-68:88 0,24:72 36,100:0 62,54:270 34,0:180 4,14:120/-50 58,0:0', steps: 'Curve up from the base line to the middle. Come straight down to the line below, and loop left. Go up and over to the right, around to the stem, and swing up to the right.' },
  q: { in: 'oval', out: 'base', body: `${O} 62,96:88/270 62,-66:270 76,-100:0 92,-56:90 64,2:160/-25 92,0:10`, steps: 'Curve up from the base line and over to the right. Go back over that line, left and around, and up to close it. Come straight down to the line below, loop right, close at the base line, and swing up to the right.' },
  r: { in: 'point', out: 'base', body: '0,106:85/-55 18,90:-8 34,92:10/270 34,32:270 57,0:0', steps: 'Curve up from the base line to just over the middle. Dip a little to the right. Come straight down, and swing up to the right.' },
  s: { in: 'point', out: 'base', room: 8, body: '0,104:85/-62 27,38:270 6,0:180 -14,12:130/-40 32,0:4', steps: 'Curve up from the base line to the middle. Curve down and around to the left until you touch the line you came up. Then swing up to the right.' },
  t: { in: 'point', out: 'base', body: '0,100:89 0,168:90/270 0,32:270 23,0:0', after: ['cross -26,124 28,124'], steps: 'Curve up from the base line, past the middle line. Come straight down, and swing up to the right. Cross it just above the middle line.' },
  u: { in: 'point', out: 'base', body: '0,100:90/270 0,32:270 23,0:0 56,100:90/270 56,32:270 79,0:0', steps: 'Curve up from the base line to the middle. Come straight down, turn, and go up to the middle again. Come straight down, and swing up to the right.' },
  v: { in: 'hump', out: 'high', dip: '112,60:6', body: '20,100:0 40,68:270 40,34:270 62,0:0 92,56:90 86,92:102/-52 110,83:10', steps: 'Curve up from the base line and over the middle line. Come down, turn at the base line, and go up nearly to the middle. Leave high, with a small dip.' },
  w: { in: 'point', out: 'high', dip: '128,60:6', body: '0,100:90/270 0,32:270 23,0:0 56,100:90/270 56,32:270 79,0:0 108,56:90 102,92:102/-52 126,83:10', steps: 'Curve up from the base line to the middle. Go down, turn, and up, twice. Leave high, with a small dip.' },
  x: { in: 'hump', out: 'base', body: '20,100:0 40,68:270 40,32:270 68,0:0', after: ['cross 70,100 6,0'], steps: 'Curve up from the base line and over the middle line. Come down, and swing up to the right. Cross it with a slant, from the top right down to the left.' },
  y: { in: 'hump', out: 'tail', body: '20,100:0 40,68:270 40,32:270 63,0:0 96,100:90/270 96,-64:270 79,-100:180 62,-68:88 96,-4:50', steps: 'Curve up from the base line and over the middle line. Come down, turn, and go up to the middle. Come straight down to the line below, loop left, and cross at the base line.' },
  z: { in: 'hump', out: 'tail', body: '20,100:0 42,68:270 8,0:222/42 24,12:0 41,-36:270 22,-100:180 4,-72:88 41,-4:50', steps: 'Curve up from the base line and over the middle line, and slant down to the left. Make a small bump, go down to the line below, loop left, and cross at the base line.' },
}

/** Up, over, and into a straight stem. */
const CANE = '2,170:72 22,198:2 38,168:270'
export const CAPITALS: Readonly<Record<string, Capital>> = {
  A: { out: 'base', strokes: ['92,174:122 56,200:180 0,94:270 46,0:0 102,192:88/270 102,32:270 125,0:0'], steps: 'Start just under the top line. Go left and around to the base line, then up to close it. Come straight down, and swing up to the right.' },
  B: { out: null, strokes: ['10,196:270 10,0:270/90 10,140:90 56,200:0 92,156:270 50,104:182 38,113:90 50,121:0 106,54:270 52,0:180 6,22:122'], steps: 'Come straight down from the top line, and go back up. Go around to the right to the middle, make a small loop, and go around again to the base line.' },
  C: { out: 'base', strokes: ['94,166:80 60,200:180 0,94:270 58,0:0'], steps: 'Start just under the top line. Go up, left and around to the base line, and swing up to the right.' },
  D: { out: null, strokes: ['40,196:270 40,44:270 14,0:180 0,13:90 14,26:0 62,0:-6 124,96:90 60,200:180 22,176:270 46,158:0 74,172:42'], steps: 'Come down from the top line, and make a small loop on the base line. Go right, up the far side to the top, and finish with a loop to the left.' },
  E: { out: 'base', strokes: ['86,172:80 56,200:180 14,156:270 56,107:0 66,116:90 54,123:180 0,56:270 54,0:0'], steps: 'Start just under the top line. Go left and around to the middle line, make a small loop, and go around again to the base line. Swing up to the right.' },
  F: { out: null, strokes: ['64,186:270 64,54:270 30,0:180 -4,26:112', 'cross 0,164:78 26,192:0 68,182:-10 116,200:28', 'cross 40,100 92,100'], steps: 'Come down from near the top line, and curl left at the base line. Add the wave along the top. Cross it at the middle line.' },
  G: { out: null, strokes: ['0,0:12 74,150:91 56,200:180 26,146:270 62,94:0 106,138:88/270 106,56:270 54,0:180 8,30:112'], steps: 'Curve up from the base line to the top, and loop left. Come down to the middle, and swing up to a point. Come down, and curl left at the base line.' },
  H: { out: 'high', dip: '114,72:0', strokes: [`${CANE} 38,0`, '122,200:210 104,162:270 104,0:270/90 104,72:90 68,108:180 33,93:266 54,80:2 122,85:8'], or: [[`${CANE} 38,0`, '122,200:210 104,162:270 104,32:270 127,0:0', 'cross 34,102 112,102']], steps: 'Make a cane: up and over, then straight down. From the top right, come down again. Go back up to the middle line, loop left to the first stem, and cross to the right.' },
  I: { out: null, strokes: ['74,3:150 ^1.12 38,200:0 58,162:270 58,48:270 24,0:180 -10,26:112'], steps: 'Start at the base line. Go left and up to the top line, and over. Come straight down, and curl left at the base line.' },
  J: { out: 'tail', strokes: ['76,3:150 ^1.12 40,200:0 60,162:270 60,-64:270 41,-100:180 22,-66:88 60,-4:50'], steps: 'Start at the base line. Go left and up to the top line, and over. Come straight down to the line below, loop left, and cross at the base line.' },
  K: { out: 'base', strokes: [`${CANE} 38,0`, '118,200:228 40,102:200/-8 84,34:274 108,0:0'], steps: 'Make a cane: up and over, then straight down. From the top right, slant in to the stem. Then come down, and swing up to the right.' },
  L: { out: null, strokes: ['0,86:-10 78,158:90 60,200:180 40,154:270 40,46:270 14,0:180 0,13:90 14,26:0 66,0:-5 112,24:45'], steps: 'Start near the middle line. Curve up to the top, and loop left. Come down, make a small loop on the base line, and go out to the right.' },
  M: { out: 'base', strokes: [`${CANE} 38,0:270/90 38,130:90 72,200:0 98,158:270 98,0:270/90 98,130:90 132,200:0 158,158:270 158,32:270 181,0:0`], steps: 'Make a cane: up and over, then straight down. Go back up, over and down, twice, and swing up to the right.' },
  N: { out: 'base', strokes: [`${CANE} 38,0:270/90 38,130:90 74,200:0 102,158:270 102,32:270 125,0:0`], steps: 'Make a cane: up and over, then straight down. Go back up, over and down, and swing up to the right.' },
  O: { out: null, strokes: ['66,200:180 0,96:270 56,0:0 116,104:90 66,200:180 44,178:270 70,162:0 122,186:38'], steps: 'Start at the top line. Go left, all the way around, and close it. Finish with a small loop at the top, out to the right.' },
  P: { out: null, strokes: ['10,196:270 10,0:270/90 10,140:90 58,200:0 102,146:270 56,90:180 12,108:145'], steps: 'Come straight down from the top line, and go back up. Go around to the right, and close it at the middle line.' },
  Q: { out: null, strokes: ['66,200:180 0,96:270 56,0:0 116,104:90 66,200:180', 'cross 50,34:50 78,28:-42 126,8:22'], or: [['8,160:75 52,200:0 96,140:270 20,8:205 6,18:70 24,24:0 72,0:-15 118,20:40']], steps: 'Start at the top line. Go left, all the way around, and close it. Add a small wave through the lower right.' },
  R: { out: 'base', strokes: ['10,196:270 10,0:270/90 10,140:90 58,200:0 98,150:270 14,100:190/-12 84,36:272 108,0:0'], steps: 'Come straight down from the top line, and go back up. Go around to the right, in to the stem at the middle line. Then come down, and swing up to the right.' },
  S: { out: null, strokes: ['0,0:12 78,154:91 60,200:180 34,152:270 ^0.8 86,52:270 44,0:180 2,26:116'], steps: 'Curve up from the base line to the top, and loop left. Curve back to the right across your line, and curl left at the base line.' },
  T: { out: null, strokes: ['64,186:270 64,54:270 30,0:180 -4,26:112', 'cross 0,164:78 26,192:0 68,182:-10 116,200:28'], steps: 'Come down from near the top line, and curl left at the base line. Add the wave along the top.' },
  U: { out: 'base', strokes: [`${CANE} 38,50:270 68,0:0 108,60:89 108,198:90/270 108,32:270 131,0:0`], steps: 'Make a cane: up and over, then down. Turn at the base line, and go up to the top. Come straight down, and swing up to the right.' },
  V: { out: null, strokes: [`${CANE} 38,44:270 60,0:0 104,150:87 134,198:15`], steps: 'Make a cane: up and over, then down. Turn at the base line, and go up to the top, out to the right.' },
  W: { out: null, strokes: [`${CANE} 38,44:270 60,0:0 100,70:88 100,190:90/270 100,44:270 122,0:0 166,150:87 196,198:15`], steps: 'Make a cane: up and over, then down. Turn, and go up nearly to the top. Go down, turn, and go up again, out to the right.' },
  X: { out: 'base', strokes: ['2,170:72 22,198:2 44,164:282 74,34:282 102,0:0', 'cross 114,200 4,0'], steps: 'Make a cane: up and over, then down, and swing up to the right. Cross it with a slant, from the top right down to the left.' },
  Y: { out: 'tail', strokes: [`${CANE} 38,130:270 66,84:0 104,140:89 104,198:90/270 104,-64:270 86,-100:180 68,-68:88 104,-4:50`], steps: 'Make a cane: up and over, then down to the middle. Turn, and go up to the top. Come straight down to the line below, loop left, and cross at the base line.' },
  Z: { out: 'tail', strokes: ['4,166:70 46,200:0 90,148:270 26,2:226/44 52,20:0 76,-34:270 52,-100:180 32,-70:88 76,-4:50'], steps: 'Start just under the top line. Go over, and slant down to the left. Make a small bump, go down to the line below, loop left, and cross at the base line.' },
}
