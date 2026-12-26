// The flags: what's on each, in words, and the questions they can be asked
// about. Words first, since they're also what someone hears who can't see one.

import type { Rng } from '../../engine/rng.ts'
import { oneOff, plainWord } from '../plain/judge.ts'
import { good, opt, skill, type Atlas, type Kind, type Maker, type Skill, type Written } from '../plain/kit.ts'
import { cap, list } from './ask.ts'
import { COUNTRY, NUDGES } from './places.ts'

export interface Flag {
  id: string
  /** Every color on it. */
  colors: readonly string[]
  /** Colors that are only hairlines, like the ones on the sun’s face. No question turns on them. */
  fine: readonly string[]
  /** What it looks like, without whose it is. */
  looks: string
  /** What to know it by, or tell it from its double by. */
  tell: string
}
/** Colors, with any hairlines in brackets | what it looks like | what to know it by. The pole is on the left. */
const FLAGS = `
dk|red, white|Red, with a white cross that reaches the edges. Its upright is nearer the pole.|It’s the oldest of the Nordic crosses, and the others follow it.
se|blue, yellow|Blue, with a yellow cross that reaches the edges. Its upright is nearer the pole.|It’s the Nordic cross in blue and yellow.
no|red, white, blue|Red, with a blue cross inside a white one, both to the edges. The upright is nearer the pole.|It’s Denmark’s flag with a blue cross laid on the white one.
fi|white, blue|White, with a blue cross that reaches the edges. Its upright is nearer the pole.|Think of blue lakes and white snow.
is|blue, white, red|Blue, with a red cross inside a white one, both to the edges. The upright is nearer the pole.|It’s Norway’s flag with the red and the blue changed over.
gb|blue, white, red|Blue, with a red upright cross and red and white diagonal ones, all through the middle.|It’s three crosses in one: England’s, Scotland’s and Ireland’s.
au|blue, white, red|Blue, with a small British flag in the top corner, a big white star under it and five white stars on the right.|Its stars are white, and there’s one big one under the British flag.
nz|blue, white, red|Blue, with a small British flag in the top corner and four red stars with white edges on the right.|Its stars are red, and there are just four.
ch|red, white|Red, with a thick white cross in the middle that doesn’t reach the edges.|Turn the colors around and you have the Red Cross.
gr|blue, white|Nine stripes, blue and white by turns, with a white cross on a blue square in the top corner.|It’s the one with both stripes and a cross.
ge|white, red|White, with a big red cross to the edges and a small red cross in each of the four corners.|Five crosses: one big and four small.
jm|green, black, yellow|A yellow diagonal cross. The triangles at the top and the bottom are green, and the ones at the sides are black.|It has no red, white or blue anywhere.
to|red, white|Red, with a white box in the top corner that has a short red cross in it.|The cross is in a box in the corner.
fr|blue, white, red|Three upright bands. From the pole: blue, white, red.|Blue and red are the colors of Paris, and white was the king’s.
it|green, white, red|Three upright bands. From the pole: green, white, red.|It’s France’s flag with green in place of blue.
ie|green, white, orange|Three upright bands. From the pole: green, white, orange.|Green is at the pole. White stands for peace between green and orange.
be|black, yellow, red|Three upright bands. From the pole: black, yellow, red.|It has Germany’s colors, but standing up, with yellow in the middle.
de|black, red, yellow|Three bands across. From the top: black, red, gold.|It’s black on top, then red, then gold.
nl|red, white, blue|Three bands across. From the top: red, white, dark blue.|The blue is dark. It’s light on Luxembourg’s.
lu|red, white, blue|Three bands across. From the top: red, white, light blue.|The blue is light. It’s dark on the Netherlands’.
ru|white, blue, red|Three bands across. From the top: white, blue, red.|White is on top, then blue, then red.
ro|blue, yellow, red|Three upright bands. From the pole: blue, yellow, red.|It’s so close to Chad’s that you can hardly tell them apart.
td|blue, yellow, red|Three upright bands. From the pole: blue, yellow, red.|Its blue is a little darker than Romania’s, and that’s all.
id|red, white|Two bands across, red over white.|It’s wider than Monaco’s, with the same two colors.
mc|red, white|Two bands across, red over white.|It’s closer to square than Indonesia’s.
pl|white, red|Two bands across, white over red.|White is on top. Monaco and Indonesia have it the other way up.
ci|orange, white, green|Three upright bands. From the pole: orange, white, green.|It’s Ireland’s the other way round. Orange is at the pole.
hu|red, white, green|Three bands across. From the top: red, white, green.|It has Italy’s colors, lying down, with red on top.
bg|white, green, red|Three bands across. From the top: white, green, red.|White is on top, then green, then red.
ml|green, yellow, red|Three upright bands. From the pole: green, yellow, red.|Green is at the pole. On Guinea’s, red is.
gn|red, yellow, green|Three upright bands. From the pole: red, yellow, green.|Red is at the pole. On Mali’s, green is.
sn|green, yellow, red|Three upright bands. From the pole: green, yellow, red, with a green star in the middle.|It’s Mali’s flag with a green star.
at|red, white|Three bands across, all as wide: red, white, red.|It’s red, white, red, in three equal parts.
lv|red, white|Dark red, with a thin white band across the middle.|The red is dark, and the white band is thin.
ee|blue, black, white|Three bands across. From the top: blue, black, white.|Blue for sky, over black, over white.
lt|yellow, green, red|Three bands across. From the top: yellow, green, red.|Yellow is on top, then green, then red.
gh|red, yellow, green, black|Three bands across. From the top: red, gold, green, with a black star in the middle.|It’s the one with the black star.
cm|green, red, yellow|Three upright bands. From the pole: green, red, yellow, with a yellow star in the middle.|Red is in the middle, with a yellow star on it.
et|green, yellow, red, blue|Three bands across. From the top: green, yellow, red, with a yellow star of lines on a blue disk.|Its green, yellow and red are the ones many other countries took.
tr|red, white|Red, with a white crescent and a white star beside it.|Its crescent and star are white, right on the red.
tn|red, white|Red, with a white disk in the middle. A red crescent and a red star are on the disk.|Its crescent and star are red, on a white disk.
pk|green, white|Dark green, with a white crescent and star, and a white band down the side by the pole.|It’s green with a white band at the pole.
dz|green, white, red|Two halves, green by the pole and white, with a red crescent and star where they meet.|It’s half green and half white.
my|red, white, blue, yellow|Red and white stripes, with a yellow crescent and a yellow star of many points on a blue box in the corner.|From far off it looks like the American flag. Up close there’s a crescent.
sg|red, white|Two bands across, red over white, with a white crescent and five small white stars on the red.|It’s red over white, with a crescent and five stars.
az|blue, red, green, white|Three bands across. From the top: light blue, red, green, with a white crescent and star in the middle.|It’s blue, red and green, with a crescent on the red.
mr|green, yellow, red|Green, with a thin red band at the top and at the bottom, and a yellow crescent lying on its back under a yellow star.|Its crescent lies on its back.
so|blue, white|Light blue, with one white star in the middle.|It’s one white star on light blue.
vn|red, yellow|Red, with one big yellow star in the middle.|It’s one big yellow star on red.
cn|red, yellow|Red, with one big yellow star in the top corner and four small ones in a curve beside it.|It has five stars, one big and four small.
cu|blue, white, red|Five stripes, blue and white by turns, with a red triangle at the pole and a white star on it.|It has five stripes and a red triangle.
cl|white, red, blue|Two bands across, white over red, with a white star on a blue square in the top corner.|It looks like the flag of Texas, but the blue is a square just in the corner.
pa|white, blue, red|Four boxes: white with a blue star, red, blue, and white with a red star.|It’s in quarters, with two stars.
jp|white, red|White, with a red disk in the middle.|The disk is the sun.
bd|green, red|Green, with a red disk that’s a little nearer the pole than the middle.|The disk is off center so that it looks centered when the flag flies.
ar|blue, white, yellow (brown)|Three bands across, light blue, white, light blue, with a golden sun with a face in the middle.|It has the sun in the middle, on white.
uy|white, blue, yellow (black)|Nine stripes, white and blue by turns, with a golden sun with a face on white in the top corner.|It has the sun in the corner, and stripes.
kz|blue, yellow|Sky blue, with a golden sun over a flying eagle, and a golden pattern down the pole side.|It’s the one with an eagle under a sun.
na|blue, red, green, white, yellow|A red diagonal band with white edges. Above it is blue with a golden sun, and below it green.|The sun is in the top corner, over a slanted red band.
mk|red, yellow|Red, with a yellow sun in the middle whose eight rays reach the edges.|The rays go all the way to the edges.
rw|blue, yellow, green|A wide light blue band over a yellow one and a green one, with a golden sun in the top right corner.|Its sun is in the corner away from the pole.
np|red, blue, white|Two triangles, one over the other, red with a blue edge. A white moon is on the top one and a white sun on the bottom one.|It’s the only one that isn’t a rectangle.
ph|blue, red, white, yellow|Blue over red, with a white triangle at the pole. On the triangle are a golden sun and three golden stars.|It has a sun and three stars on a white triangle.`
export const FLAG: ReadonlyMap<string, Flag> = new Map(FLAGS.trim().split('\n').map((l) => { const [id, all, looks, tell] = l.split('|'), [colors, fine = ''] = all.split(/ \(|\)/); return [id, { id, colors: colors.split(', '), fine: fine ? fine.split(', ') : [], looks, tell }] }))

/** Pairs nobody could tell apart from a small drawing. Neither is asked by its picture alone, and the two are never choices together. */
const TWINS: readonly (readonly [string, string])[] = [['ro', 'td'], ['id', 'mc'], ['nl', 'lu']]
const twin = (id: string): string | undefined => { const t = TWINS.find((p) => p.includes(id)); return t && t[t[0] === id ? 1 : 0] }
/** Monaco has a flag here and isn't on a map. */
const nameOf = (id: string): { name: string; said: string; also: readonly string[] } => (id === 'mc' ? { name: 'Monaco', said: 'Monaco', also: [] } : id === 'to' ? { name: 'Tonga', said: 'Tonga', also: [] } : COUNTRY.get(id)!)
export const flagName = (id: string): string => nameOf(id).name

export const flagsOf = (show: readonly (readonly [string, string])[]): Atlas => ({ t: 'flags', show, said: show.length === 1 && !show[0][1] ? `A flag. ${FLAG.get(show[0][0])!.looks}` : show.map(([id, n]) => `Flag ${n}: ${FLAG.get(id)!.looks}`).join(' ') })
const COLORS = ['green', 'blue', 'yellow', 'red', 'white', 'black'] as const
const own = (id: string): string => { const s = nameOf(id).said; return `${s}${s.endsWith('s') ? '’' : '’s'}` }

export function askFlags(ids: readonly string[]): Partial<Record<Kind, readonly Maker[]>> {
  const clear = ids.filter((id) => !twin(id)), look = (id: string) => FLAG.get(id)!
  /** Three others, never two that look the same. */
  const others = (r: Rng, id: string): string[] => { const out: string[] = []; for (const x of r.shuffle(ids)) if (out.length < 3 && x !== id && !out.includes(twin(x) ?? '')) out.push(x); return out }
  const bare = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '')
  const typed = (id: string) => { const all = [nameOf(id).name, ...nameOf(id).also]; return [...new Set([...all, ...all.map(bare)])] }
  const whose: Maker = ['whose', (r) => { const id = r.pick(clear); return { scene: { atlas: flagsOf([[id, '']]) }, ask: 'Whose flag is this?', options: [good(nameOf(id).name), ...others(r, id).map((x) => opt(nameOf(x).name, `${cap(own(x))}: ${look(x).looks}`))], why: `${cap(nameOf(id).said)}. ${look(id).tell}` } }]
  const which: Maker = ['which', (r) => { const id = r.pick(clear), all = r.shuffle([id, ...others(r, id)]), tags = all.map((x, i) => [x, String(i + 1)] as const); return { scene: { atlas: flagsOf(tags) }, ask: `Which one is ${own(id)} flag?`, options: tags.map(([x, n]) => (x === id ? good(n) : opt(n, `That’s ${own(x)}. ${look(x).tell}`))), why: `${look(id).looks} ${look(id).tell}` } }]
  const name: Maker = ['name', (r) => {
    const id = r.pick(clear), words = typed(id), slips = [...(NUDGES[id] ?? []), ...[...FLAG.keys()].filter((x) => x !== id && (ids.includes(x) || typed(x).some((n) => words.some((m) => oneOff(plainWord(n), plainWord(m)))))).flatMap((x) => typed(x).map((n) => [n, `${cap(own(x))} is another one. ${look(x).looks}`] as const))].filter(([n], i, all) => all.findIndex(([m]) => plainWord(m) === plainWord(n)) === i)
    return { scene: { atlas: flagsOf([[id, '']]) }, ask: 'Whose flag is this? Type the country.', words, slips, why: `${cap(nameOf(id).said)}. ${look(id).tell}` }
  }]
  const color: Maker = ['color', (r) => {
    const has = (x: string) => ids.filter((id) => look(id).colors.includes(x)), without = (x: string) => ids.filter((id) => !look(id).colors.includes(x) && !look(id).fine.includes(x)), c = r.pick(COLORS.filter((x) => has(x).length > 1 && without(x).length > 3)), yes = r.shuffle(has(c)).slice(0, r.int(2, 3)), no = r.shuffle(without(c)).slice(0, 5 - yes.length)
    return { ask: `Picture each flag. Which of these have ${c === 'yellow' ? 'yellow or gold' : c} on them?`, options: [...yes, ...no].map((id) => ({ text: `${cap(own(id))} flag`, right: yes.includes(id), why: look(id).looks })), why: `${cap(c)} is on ${list(yes.map(own))}.` }
  }]
  const line = (id: string, from = id) => `${cap(own(id))} flag has ${list(look(from).colors)} on it, and no other color.`, same = (a: string, b: string) => [...look(a).colors].sort().join() === [...look(b).colors].sort().join()
  const lines: Maker = ['lines', (r) => {
    const plain = ids.filter((x) => !look(x).fine.length), all = r.shuffle(plain).slice(0, 4), wrong = r.pick(all), from = r.pick(plain.filter((x) => !same(x, wrong)))
    return { ask: 'Picture each flag, and count gold as yellow. One of these is wrong. Which?', options: all.map((id) => (id === wrong ? good(line(id, from)) : opt(line(id), `Right. ${look(id).looks}`))), why: `${cap(own(wrong))}: ${look(wrong).looks}` }
  }]
  return { choose: [whose, which], wrong: [lines], all: [color], word: [name] }
}
/** A lesson on one family: a few to look at first, then the questions. */
export function flagSkill({ ids, show, notes, ...w }: Omit<Written, 'example' | 'make'> & { ids: readonly string[]; show: readonly string[]; notes: readonly string[] }): Skill {
  const s = skill({ ...w, example: notes.map((n) => `> ${n}`).join('\n'), make: askFlags(ids) })
  return { ...s, example: { ...s.example, scene: { atlas: flagsOf(show.map((id) => [id, nameOf(id).name] as const)) } } }
}
