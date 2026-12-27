// The everyday hand: print, unjoined, a little leaned, with small tails that
// lead to the next letter. Lowercase, capitals and numerals. How a line is
// written is in curve.ts; what to look at after a change is in docs/hand.md.
//
// Each letter is its strokes in the usual order, then how to write it in words.
// A stroke that starts with "dot" or "cross" may come at any time, and a cross may
// go either way.
// `or` holds other common ways to make it, which are as right.

export interface Written { strokes: readonly string[]; steps: string; or?: readonly (readonly string[])[] }

/** Around an oval from the upper right, and up its right side to close. */
const OVAL = '58,90:135 33,100:180 0,48:270 28,0:0 60,94:88/270'
export const PRINT: Readonly<Record<string, Written>> = {
  a: { strokes: [`${OVAL} 60,20:270 80,4:25`], steps: 'Start just under the middle line. Go left and around to the base line, then up to close it. Come straight down, with a small tail.' },
  b: { strokes: ['0,200 0,0:270/90 0,52:86 33,100:0 63,50:270 32,0:180 0,14:145'], steps: 'Start at the top line and come straight down. Go back up to the middle, around to the right, and close at the base line.' },
  c: { strokes: ['60,82:122 33,100:180 0,50:270 34,0:0 62,16:40'], steps: 'Start just under the middle line. Go left and around, and stop just above the base line.' },
  d: { strokes: ['58,90:135 33,100:180 0,48:270 28,0:0 60,84:88 60,200:90/270 60,20:270 80,4:25'], steps: 'Start just under the middle line. Go left and around, then up to the top line. Come straight down, with a small tail.' },
  e: { strokes: ['1,52:2 48,53:3 62,71:92 33,100:180 0,48:270 35,0:0 62,15:38'], steps: 'Start halfway to the middle line and go right. Go up and around to the left, down to the base line, and stop just above it.' },
  f: { strokes: ['60,184:125 40,200:180 18,166:270 18,0', 'cross -8,100 46,100'], steps: 'Start just under the top line. Curve left, then come straight down to the base line. Cross it at the middle line.' },
  g: { strokes: [`${OVAL} 60,-62:270 32,-100:180 4,-84:140`], steps: 'Start just under the middle line. Go left and around, and up to close it. Come straight down to the line below, and hook left.' },
  h: { strokes: ['0,200 0,0:270/90 0,54:86 32,100:0 56,64:270 56,20:270 76,4:25'], steps: 'Start at the top line and come straight down. Go back up, over to the right, and down, with a small tail.' },
  i: { strokes: ['0,100 0,20:270 20,4:25', 'dot 0,140'], steps: 'Start at the middle line and come straight down, with a small tail. Put the dot over it.' },
  j: { strokes: ['24,100 24,-62:270 2,-100:180 -18,-86:135', 'dot 24,140'], steps: 'Start at the middle line. Come straight down to the line below, and hook left. Put the dot over it.' },
  k: { strokes: ['0,200 0,0', '52,100 1,42 56,0'], steps: 'Start at the top line and come straight down. Then start to the right, at the middle line. Slant in to the stem, and slant out to the base line.', or: [['0,200 0,0:270/90 0,42:90/40 52,100:45/225 1,42 56,0'], ['0,200 0,0:270/90 0,50:86 32,98:0 50,76:270 6,48:190/-20 56,0']] },
  l: { strokes: ['0,200 0,20:270 20,4:25'], steps: 'Start at the top line and come straight down, with a small tail.' },
  m: { strokes: ['0,100 0,0:270/90 0,56:86 28,100:0 50,64:270 50,0:270/90 50,56:86 78,100:0 100,64:270 100,20:270 120,4:25'], steps: 'Start at the middle line and come down. Go back up, over and down. Go up, over and down again, with a small tail.' },
  n: { strokes: ['0,100 0,0:270/90 0,54:86 32,100:0 56,64:270 56,20:270 76,4:25'], steps: 'Start at the middle line and come down. Go back up, over to the right and down, with a small tail.' },
  o: { strokes: ['36,100:180 0,50:270 34,0:0 68,50:90 36,100:180'], steps: 'Start at the middle line. Go left, all the way around, and close it where you began.' },
  p: { strokes: ['0,100 0,-100:270/90 0,52:86 33,100:0 63,50:270 32,0:180 0,14:145'], steps: 'Start at the middle line and come down to the line below. Go back up, around to the right, and close at the base line.' },
  q: { strokes: [`${OVAL} 60,-84:270 70,-98:0 84,-80:65`], steps: 'Start just under the middle line. Go left and around, and up to close it. Come straight down to the line below, and flick right.' },
  r: { strokes: ['0,100 0,0:270/90 0,54:86 28,100:0 48,90:-48'], steps: 'Start at the middle line and come down. Go back up and a little way over to the right.' },
  s: { strokes: ['54,84:120 30,100:180 5,75:270 30,51:-20 56,25:270 28,0:180 0,16:125'], steps: 'Start just under the middle line. Curve left, back to the right through the middle, and left again along the base line.' },
  t: { strokes: ['20,160 20,24:270 40,1:0 54,10:45', 'cross -6,100 46,100'], steps: 'Start above the middle line. Come down, with a small tail. Cross it at the middle line.' },
  u: { strokes: ['0,100 0,40:270 28,0:0 56,52:88 56,100:90/270 56,20:270 76,4:25'], steps: 'Start at the middle line. Go down, around to the right and up. Come back down, with a small tail.' },
  v: { strokes: ['0,100 28,0 56,100'], steps: 'Start at the middle line. Slant down to the base line, then slant up.' },
  w: { strokes: ['0,100 23,0 46,96 69,0 92,100'], steps: 'Start at the middle line. Slant down, up, down and up.', or: [['0,100 0,40:270 23,0:0 46,60:90 46,96:90/270 46,40:270 69,0:0 92,60:90 92,100']] },
  x: { strokes: ['0,100 58,0', 'cross 58,100 0,0'], steps: 'Slant down to the right from the middle line. Then, from the top right, slant down to the left, through the middle of it.' },
  y: { strokes: ['0,100 0,40:270 28,0:0 56,52:88 56,100:90/270 56,-62:270 28,-100:180 0,-84:140'], steps: 'Start at the middle line. Go down, around to the right and up. Come straight down to the line below, and hook left.', or: [['0,100 30,0', '62,100 2,-100'], ['0,100 30,0 62,100 2,-100']] },
  z: { strokes: ['2,100 56,100 0,0 58,0'], steps: 'Start at the middle line. Go right, slant down to the left, then go right along the base line.', or: [['2,100 56,100 0,0 58,0', 'cross 8,50 50,50']] },
}

export const PRINT_CAPITALS: Readonly<Record<string, Written>> = {
  A: { strokes: ['54,200 0,0', '54,200 108,0', 'cross 19,70 89,70'], steps: 'From the top line, slant down to the left. From the same point, slant down to the right. Cross it a little below the middle line.', or: [['0,0 54,200 108,0', 'cross 19,70 89,70']] },
  B: { strokes: ['0,200 0,0', '0,200 44,200:0 82,153:270 44,106:180 2,106:180/0 48,106:0 94,53:270 46,0:180 0,0'], steps: 'Come straight down from the top line. From the top, go around to the right to the middle line, then around again to the base line.' },
  C: { strokes: ['104,160:118 60,200:180 0,100:270 62,0:0 108,36:55'], steps: 'Start just under the top line. Go left and around, and stop just above the base line.' },
  D: { strokes: ['0,200 0,0', '0,200 34,200:0 108,100:270 34,0:180 0,0'], steps: 'Come straight down from the top line. From the top, go around to the right, all the way to the base line.' },
  E: { strokes: ['0,200 0,0 84,0', 'cross 0,200 82,200', 'cross 0,104 68,104'], steps: 'Come straight down from the top line, then right along the base line. Add the top, then the middle.', or: [['82,200 0,200 0,0 84,0', 'cross 0,104 68,104']] },
  F: { strokes: ['0,200 0,0', 'cross 0,200 82,200', 'cross 0,104 66,104'], steps: 'Come straight down from the top line. Add the top, then the middle.', or: [['82,200 0,200 0,0', 'cross 0,104 66,104']] },
  G: { strokes: ['106,162:118 62,200:180 0,100:270 60,0:0 110,46:90 110,88 64,88'], steps: 'Start just under the top line. Go left and around to the base line, up to just under the middle line, and in to the left.', or: [['106,162:118 62,200:180 0,100:270 60,0:0 110,46:90/180 110,88 64,88', '110,88 110,0']] },
  H: { strokes: ['0,200 0,0', '96,200 96,0', 'cross 0,104 96,104'], steps: 'Come straight down from the top line, twice. Join them at the middle line.' },
  I: { strokes: ['32,200 32,0', 'cross 0,200 64,200', 'cross 0,0 64,0'], steps: 'Come straight down from the top line. Add the top, then the bottom.', or: [['0,200 0,0']] },
  J: { strokes: ['62,200 62,52:270 30,0:180 0,40:98'], steps: 'Start at the top line. Come down to the base line, and hook up to the left.', or: [['62,200 62,52:270 30,0:180 0,40:98', 'cross 26,200 98,200']] },
  K: { strokes: ['0,200 0,0', '90,200 2,88 96,0'], steps: 'Come straight down from the top line. Then, from the top right, slant in to the stem, and slant out to the base line.' },
  L: { strokes: ['0,200 0,0 84,0'], steps: 'Come straight down from the top line, then go right along the base line.' },
  M: { strokes: ['0,200 0,0', '0,200 58,54 116,200 116,0'], steps: 'Come straight down from the top line. From the top, slant down to just under the middle line, slant up, and come straight down.', or: [['0,0 0,200 58,54 116,200 116,0']] },
  N: { strokes: ['0,200 0,0', '0,200 98,0 98,200'], steps: 'Come straight down from the top line. From the top, slant down to the base line, and go straight up.', or: [['0,0 0,200 98,0 98,200']] },
  O: { strokes: ['60,200:180 0,100:270 60,0:0 120,100:90 60,200:180'], steps: 'Start at the top line. Go left, all the way around, and close it where you began.' },
  P: { strokes: ['0,200 0,0', '0,200 44,200:0 90,149:270 44,98:180 0,98'], steps: 'Come straight down from the top line. From the top, go around to the right, and in at the middle line.' },
  Q: { strokes: ['60,200:180 0,100:270 60,0:0 120,100:90 60,200:180', 'cross 74,48 124,-6'], steps: 'Start at the top line. Go left, all the way around, and close it. Add a short slant through the lower right.' },
  R: { strokes: ['0,200 0,0', '0,200 44,200:0 88,151:270 44,102:180 2,102:180/0 36,102 94,0'], steps: 'Come straight down from the top line. From the top, go around to the right, in at the middle line, then slant down to the base line.' },
  S: { strokes: ['94,160:115 52,200:180 6,151:270 50,103:-16 100,50:270 50,0:180 0,38:115'], steps: 'Start just under the top line. Curve left, back to the right through the middle line, and left again along the base line.' },
  T: { strokes: ['52,200 52,0', 'cross 0,200 104,200'], steps: 'Come straight down from the top line. Cross it at the top.' },
  U: { strokes: ['0,200 0,58:270 48,0:0 96,58:90 96,200'], steps: 'Start at the top line. Come down, around along the base line, and back up.' },
  V: { strokes: ['0,200 50,0 100,200'], steps: 'Start at the top line. Slant down to the base line, then slant up.' },
  W: { strokes: ['0,200 38,0 76,180 114,0 152,200'], steps: 'Start at the top line. Slant down, up, down and up.' },
  X: { strokes: ['0,200 98,0', '98,200 0,0'], steps: 'Slant down to the right from the top line. Then, from the top right, slant down to the left, through the middle of it.' },
  Y: { strokes: ['0,200 48,98', '96,200 48,98 48,0'], steps: 'Slant down from the top line to the middle line. Slant in from the other side to meet it, and come straight down.', or: [['0,200 48,98 96,200', '48,98 48,0'], ['0,200 48,98', '96,200 0,0']] },
  Z: { strokes: ['2,200 94,200 0,0 98,0'], steps: 'Start at the top line. Go right, slant down to the left, then go right along the base line.', or: [['2,200 94,200 0,0 98,0', 'cross 14,100 82,100']] },
}

export const NUMERALS: Readonly<Record<string, Written>> = {
  0: { strokes: ['46,200:180 0,100:270 46,0:0 92,100:90 46,200:180'], steps: 'Start at the top line. Go left, all the way around, and close it where you began.' },
  1: { strokes: ['0,200 0,0'], steps: 'Start at the top line and come straight down.', or: [['-30,164 0,200 0,0'], ['-30,164 0,200 0,0', 'cross -32,0 32,0']] },
  2: { strokes: ['4,152:75 46,200:0 86,150:270 0,0:228/0 90,0'], steps: 'Start just under the top line. Go up, around to the right, and slant down to the base line. Then go right.' },
  3: { strokes: ['6,176:50 42,200:0 78,154:270 34,108:180/0 86,55:270 40,0:180 0,30:125'], steps: 'Start just under the top line. Go around to the right to the middle line, then around again to the base line.' },
  4: { strokes: ['22,200 0,72 92,72', '66,200 66,0'], steps: 'Slant down from the top line to just under the middle line, then go right. Come straight down from the top line, through it.', or: [['66,200 0,72 92,72', '66,200 66,0'], ['66,0 66,200 0,72 92,72']] },
  5: { strokes: ['14,200 7,112:267/40 44,128:0 88,65:270 40,0:180 0,28:128', 'cross 14,200 82,200'], steps: 'Come down a little way from the top line, then go around to the right to the base line. Add the top.', or: [['82,200 14,200 7,112:267/40 44,128:0 88,65:270 40,0:180 0,28:128']] },
  6: { strokes: ['70,200:208 0,66:270 44,0:0 88,58:90 46,114:180 2,62:255'], steps: 'Start at the top line. Curve down to the left and around the base line, up to the middle, and close it.' },
  7: { strokes: ['0,200 88,200 28,0'], steps: 'Start at the top line. Go right, then slant down to the base line.', or: [['0,200 88,200 28,0', '26,100 80,100']] },
  8: { strokes: ['46,200:180 9,155:270 46,106:-28 90,52:270 45,0:180 0,52:90 44,106:28 83,155:90 46,200:180'], steps: 'Start at the top line. Curve left, right and around the base line. Then go up through the middle, and close it.' },
  9: { strokes: ['82,172:115 43,200:180 0,144:270 40,88:0 84,150:85 84,194:90/270 84,0'], steps: 'Start just under the top line. Go left and around, and up to close it. Come straight down to the base line.', or: [['84,150:95 43,200:180 0,144:270 40,88:0 84,150:85/265 40,0:225']] },
}
