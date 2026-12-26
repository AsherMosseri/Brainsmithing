// The questions a group of places can be asked about, made by code from the
// shapes on the map: which one is marked, where one is, what touches what, the
// order from west to east, what's entered first going due east. check.ts works
// each one out again.

import SIZES from '../../../data/maps/sizes.json' with { type: 'json' }
import type { Rng } from '../../engine/rng.ts'
import { good, opt, skill, type Atlas, type Draft, type Maker, type Skill, type Written } from '../plain/kit.ts'
import { oneOff, plainWord } from '../plain/judge.ts'
import { NUDGES, STATES_LAND, WORLD, type Land, type Way } from './places.ts'

const SIZE = SIZES as unknown as Readonly<Record<string, { tall: number; middle: Readonly<Record<string, readonly [number, number]>>; span: Readonly<Record<string, readonly [number, number, number, number]>> }>>
export type MapShown = Extract<Atlas, { t: 'map' }>
export const mapOf = (region: string, said: string, more: Partial<MapShown> = {}): MapShown => ({ t: 'map', region, tall: SIZE[region].tall, said, ...more })

export const list = (xs: readonly string[]): string => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
export const cap = (s: string): string => s[0].toUpperCase() + s.slice(1)

/** Islands have no neighbors to tell them by. What a reader who can't see the map is told, without the name. */
const ISLANDS: Readonly<Record<string, string>> = {
  is: 'It’s one big island far out in the Atlantic, with Norway to its east and Greenland to its west.',
  cy: 'It’s an island in the eastern Mediterranean, south of Türkiye and west of Syria.',
  bh: 'It’s a tiny island in the Gulf, just off Saudi Arabia, with Qatar to its east.',
  lk: 'It’s an island just off the southern tip of India.',
  jp: 'It’s a curve of islands east of the Korean peninsula.',
  sg: 'It’s a tiny island at the very tip of the mainland, with Malaysia to its north and Indonesia to its south.',
  ph: 'It’s a cluster of islands north of Borneo and east of Vietnam.',
  au: 'It’s by far the biggest one here, south of Indonesia, with the ocean all around it.',
  nz: 'It’s two long islands in the south, far to the southeast of Australia.',
  fj: 'It’s a group of small islands at the eastern edge of the map, east of Vanuatu.',
  sb: 'It’s a double row of islands just east of Papua New Guinea.',
  vu: 'It’s a small chain of islands south of the Solomon Islands and west of Fiji.',
  st: 'It’s a pair of tiny islands in the Gulf of Guinea, west of Gabon.',
  mg: 'It’s a big island in the Indian Ocean, east of Mozambique.',
  cu: 'It’s a long island south of Florida and north of Jamaica.',
  jm: 'It’s a small island south of Cuba and west of Haiti.',
  ak: 'It’s in a box in the corner, away from the rest. It touches no other state, only Canada.',
  hi: 'It’s a row of islands in a box, away from the rest.',
}
/** More on a country whose neighbors don't tell it from another by names alone. Never looked up for a state: Massachusetts has Morocco's letters. */
const MORE: Readonly<Record<string, string>> = { sr: ' French Guiana is right to its east.', dj: ' It’s a tiny one, at the mouth of the Red Sea.', ma: ' It’s the northwest corner of Africa, across from Spain.', ls: ' That one goes all the way around it.', gm: ' That one is on every side but the sea.', ae: ' Most of its coast is on the Gulf.', ye: ' It’s the southwest corner of the peninsula.', pg: ' It’s the eastern half of a very big island.', tl: ' It’s the eastern half of a small island.', np: ' It’s a long strip, and Bhutan is a short way to its east.', bt: ' It’s a small one, and Nepal is a short way to its west.' }

interface Group {
  region: string
  /** After "A map of". */
  of: string
  ids: readonly string[]
  /** Countries, unless they're states. */
  states?: true
  /** The way they're put in order: across, down, or either. */
  way?: readonly ('across' | 'down')[]
}

/** What someone hears of the marked place: what it touches and whether it has a coast, and never its name. */
export function told(land: Land, id: string): string {
  if (ISLANDS[id]) return ISLANDS[id]
  const shore = land.coast(id) ? 'it has a coast' : land.caspian(id) ? 'its only coast is on the Caspian' : land === STATES_LAND ? 'it has no coast on the sea' : 'it has no coast'
  return `It touches ${list(land.neighbors(id))}${land.others(id) ? ', among others' : ''}, and ${shore}.${land === STATES_LAND ? '' : MORE[id] ?? ''}`
}

const WAY_NAMES: readonly Way[] = ['north', 'east', 'south', 'west']
/** As it's typed without its marks: "Sao Tome", "Cote dIvoire". */
const bare = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '')
const ways = (all: readonly string[]): string[] => [...new Set([...all, ...all.map(bare)])]

export function askAbout({ region, of, ids, states, way = ['across'] }: Group): Partial<Record<'choose' | 'wrong' | 'sure' | 'all' | 'order' | 'word', readonly Maker[]>> {
  const land = states ? STATES_LAND : WORLD, noun = states ? 'state' : 'country', name = (id: string) => land.place(id).name, said = (id: string) => land.place(id).said, where = (id: string) => land.place(id).where
  const touching = (a: string, b: string) => land.touches(a).includes(b)
  /** The ones nearest in borders first, a shuffle within. Farther ones only to fill up. */
  const near = (r: Rng, id: string, from: readonly string[]): string[] => { const mine = land.touches(id), rank = (x: string) => (mine.includes(x) ? 0 : land.touches(x).some((y) => mine.includes(y)) ? 1 : 2); return r.shuffle(from.filter((x) => x !== id)).sort((a, b) => rank(a) - rank(b)) }
  const shows = (id: string, tell = told(land, id)) => mapOf(region, `A map of ${of}. One ${noun} is marked. ${tell}`, { mark: id })
  const named = (id: string) => mapOf(region, `A map of ${of}. ${cap(said(id))} is marked.`, { mark: id })
  /** What's said of a wrong name, without the right one in it while there's still a try left. */
  const missed = (id: string, right: string, hide: boolean) => { const w = where(id), tells = hide && [name(right), said(right)].some((n) => w.includes(n)); return `${cap(said(id))} ${touching(id, right) ? 'is right next to it' : 'is somewhere else'}.${tells ? '' : ` ${w}`}` }
  const typed = (id: string) => ways([name(id), ...land.place(id).also])

  const marked: Maker = ['marked', (r) => {
    const id = r.pick(ids), others = near(r, id, ids).slice(0, 3)
    return { scene: { atlas: shows(id) }, ask: `Which ${noun} is marked?`, options: [good(name(id)), ...others.map((x) => opt(name(x), missed(x, id, false)))], why: `${cap(said(id))}. ${where(id)}` }
  }]
  const number: Maker = ['number', (r) => {
    const id = r.pick(ids), all = r.shuffle([id, ...near(r, id, ids).slice(0, 3)]), tags = all.map((x, i) => [x, String(i + 1)] as const)
    return { scene: { atlas: mapOf(region, `A map of ${of}, with four numbers on it. ${tags.map(([x, n]) => `Number ${n}: ${told(land, x)}`).join(' ')}`, { tags }) }, ask: `Which number is on ${said(id)}?`, options: tags.map(([x, n]) => (x === id ? good(n) : opt(n, `That’s ${said(x)}. ${where(x)}`))), why: where(id) }
  }]
  const starts = ids.flatMap((id) => WAY_NAMES.flatMap((w) => { const to = land.next(id, w); return to && touching(id, to) && land.touches(id).length > 1 ? [[id, w, to] as const] : [] }))
  const first: Maker = ['first', (r) => {
    const [id, w, to] = r.pick(starts), others = [...r.shuffle(land.touches(id).filter((x) => x !== to)), ...near(r, id, ids).filter((x) => land.apart(id, x) && x !== to)].slice(0, 3)
    return { scene: { atlas: named(id) }, ask: `You start in the middle of ${said(id)} and go straight ${w}. Which ${noun} do you enter first?`, options: [good(name(to)), ...others.map((x) => opt(name(x), touching(id, x) ? `${cap(said(x))} does touch ${said(id)}, but you don’t get to it first that way.` : `${cap(said(x))} doesn’t touch ${said(id)} at all. ${where(x)}`))], why: `${cap(w)} of ${said(id)} is ${said(to)}. ${where(to)}` }
  }]

  const word: Maker = ['name', (r) => {
    const id = r.pick(ids), words = typed(id), others = [...ids, ...(states ? [] : LOOKS)].filter((x, i, all) => x !== id && all.indexOf(x) === i)
    const alike = others.filter((x) => ids.includes(x) || typed(x).some((n) => words.some((m) => oneOff(plainWord(n), plainWord(m)))))
    return { scene: { atlas: shows(id) }, ask: `Which ${noun} is marked? Type its name.`, words, slips: [...((states ? undefined : NUDGES[id]) ?? []), ...alike.flatMap((x) => typed(x).map((n) => [n, missed(x, id, true)] as const))].filter(([n], i, all) => !words.some((m) => plainWord(m) === plainWord(n)) && all.findIndex(([m]) => plainWord(m) === plainWord(n)) === i), why: `${cap(said(id))}. ${where(id)}` }
  }]
  const cities = ids.filter((id) => land.place(id).capital.length > 0)
  /** "What's the capital of Djibouti?" has its answer in it, and so has any capital with its country's name, or part of it. */
  const inName = (id: string) => ways(land.place(id).capital).some((c) => [[name(id), c], [c, name(id)]].some(([a, b]) => ` ${plainWord(bare(a))} `.includes(` ${plainWord(bare(b))} `)))
  const capitals = cities.filter((id) => !inName(id)), hints = states ? {} : NUDGES
  const capital: Maker = ['capital', (r) => {
    const id = r.pick(capitals), words = ways(land.place(id).capital)
    return { scene: { atlas: named(id) }, ask: `What’s the capital of ${said(id)}?`, words, slips: [...(hints[`${id} capital`] ?? []), ...cities.filter((x) => x !== id).flatMap((x) => ways(land.place(x).capital).map((n) => [n, `That’s the capital of ${said(x)}.`] as const))].filter(([n], i, all) => all.findIndex(([m]) => plainWord(m) === plainWord(n)) === i), why: `${words[0]} is the capital of ${said(id)}.` }
  }]

  /** The group, and whoever is right around it. Russia's neighbors and China's go halfway around the world, so theirs don't count. */
  const around = [...new Set([...ids, ...ids.filter((x) => x !== 'ru' && x !== 'cn').flatMap((x) => land.touches(x))])]
  const many = ids.filter((id) => land.touches(id).length > 1)
  const touch: Maker = ['touch', (r) => {
    const id = r.pick(many), next = land.touches(id), right = r.shuffle(next).slice(0, r.int(2, Math.min(4, next.length))), from = near(r, id, around).filter((x) => land.apart(id, x)), wrong = from.slice(0, 5 - right.length)
    return { scene: { atlas: named(id) }, ask: `Which of these touch ${said(id)}?`, options: [...right.map((x) => good(name(x), where(x))), ...wrong.map((x) => opt(name(x), where(x)))], why: land.whole(id) ? `${cap(said(id))} touches ${list(land.neighbors(id))}.` : `Of these, ${said(id)} touches ${list(right.map(said))}.${right.length < next.length ? ' It has other neighbors too.' : ''}` }
  }]

  const shared = (a: string, b: string) => land.touches(a).filter((x) => land.touches(b).includes(x))
  const meets = ids.flatMap((a) => ids.filter((b) => a < b && touching(a, b)).map((b) => [a, b] as const)), apartIn = ids.flatMap((a) => ids.filter((b) => a < b && land.apart(a, b) && shared(a, b).length > 0).map((b) => [a, b] as const))
  /** Two that only have Russia or China between them are nowhere near each other. */
  const close = apartIn.filter(([a, b]) => shared(a, b).some((x) => x !== 'ru' && x !== 'cn')), misses = close.length > 3 ? close : apartIn, between = (a: string, b: string) => said([...shared(a, b)].sort((x, y) => Number(x === 'ru' || x === 'cn') - Number(y === 'ru' || y === 'cn'))[0])
  const pair: Maker = ['pair', (r) => {
    const truth = r.bool(), [a, b] = r.shuffle(r.pick(truth ? meets : misses))
    return { scene: { atlas: mapOf(region, `A map of ${of}, with nothing marked.`) }, ask: `${cap(said(a))} and ${said(b)} share a border.`, truth, why: truth ? `They meet. ${cap(said(a))}: ${where(a)}` : `Not quite. Both touch ${between(a, b)}, but they don’t touch each other.` }
  }]

  /** A line for each kind, and whose it is. No place or capital comes up in two lines of one question, or the wrong one would have to be among those. */
  interface Line { text: string; why: string; of: readonly string[] }
  const shores = ids.filter((x) => !land.caspian(x)), stop = (s: string) => `${s}${s.endsWith('.') ? '' : '.'}`
  const line = (r: Rng, kind: number, truth: boolean): Line => {
    if (kind === 0) { const [a, b] = r.shuffle(r.pick(truth ? meets : misses)); return { text: `${cap(said(a))} touches ${said(b)}.`, why: truth ? 'Right. They share a border.' : `Both touch ${between(a, b)}, but they don’t touch each other.`, of: [a, b] } }
    if (kind === 1) { const id = r.pick(capitals), other = r.pick(capitals.filter((x) => x !== id)), of = truth ? id : other; return { text: `${land.place(id).capital[0].replace(/\.$/, '')} is the capital of ${said(of)}.`, why: truth ? 'Right. That’s its capital.' : stop(`The capital of ${said(of)} is ${land.place(of).capital[0]}`), of: truth ? [id] : [id, other] } }
    const id = r.pick(shores), wet = land.coast(id), own = where(id)
    return { text: `${cap(said(id))} ${wet === truth ? 'has a coast on the sea' : 'has no coast on the sea'}.`, why: truth ? `Right. ${own}` : /\bcoast\b/.test(own) ? own.replace(/^It(’s| has)/, (_, v: string) => `${cap(said(id))} ${v === '’s' ? 'is' : 'has'}`) : `${cap(said(id))} ${wet ? 'does have a coast' : 'has no coast'}. ${own}`, of: [id] }
  }
  const lines: Maker = ['lines', (r) => {
    for (let go = 0; go < 200; go++) {
      const wrong = line(r, r.pick([0, 1, 2]), false), got = [wrong], kinds = r.shuffle([0, 1, 2, r.pick([0, 1])])
      for (let i = 0; got.length < 4 && i < 40; i++) { const x = line(r, kinds[i % 4], true); if (!got.some((y) => y.of.some((id) => x.of.includes(id)))) got.push(x) }
      if (got.length === 4) return { scene: { atlas: mapOf(region, `A map of ${of}, with nothing marked.`) }, ask: 'One of these is wrong. Which?', options: r.shuffle(got).map((x) => (x === wrong ? good(x.text) : opt(x.text, x.why))), why: wrong.why }
    }
    throw new Error(`${region}: no four lines`)
  }]

  /** Middles far enough apart that nobody has to measure, both on the map and on the ground. Russia's is off the map, and two states are drawn away from their place. And neither reaches past the other at either end, so it's the same order by their edges. */
  const order: Maker = ['order', (r) => {
    const how = r.pick(way), axis = how === 'across' ? 0 : 1, at = (x: string) => land.at(x)[axis] * (axis ? -1 : 1), from = ids.filter((x) => !['ak', 'hi', 'ru'].includes(x)), on = (x: string) => SIZE[region].middle[x][axis], span = (f: (x: string) => number) => Math.max(...from.map(f)) - Math.min(...from.map(f)), wide = span(at), far = span(on)
    const edge = (x: string, end: 0 | 2) => SIZE[region].span[x][axis + end], clear = (x: string, y: string) => Math.abs(at(x) - at(y)) > wide * 0.1 && Math.abs(on(x) - on(y)) > far * 0.1 && [on, (z: string) => edge(z, 0), (z: string) => edge(z, 2)].every((f) => at(x) > at(y) === f(x) > f(y) && f(x) !== f(y))
    let got: string[] = []
    for (let i = 0; got.length < 4; i++) { if (i > 400) throw new Error(`${region}: nothing to put in order`); got = []; for (const x of r.shuffle(from)) if (got.length < 4 && got.every((y) => clear(x, y))) got.push(x) }
    const steps = got.sort((a, b) => at(a) - at(b)).map(name)
    return { scene: { atlas: mapOf(region, `A map of ${of}, with nothing marked.`) }, ask: `Put these in order from ${axis ? 'north to south' : 'west to east'}, by the middle of each one.`, steps, why: `${cap(said(got[0]))} is farthest ${axis ? 'north' : 'west'}, and ${said(got[3])} farthest ${axis ? 'south' : 'east'}.` }
  }]
  return { choose: [marked, number, ...(starts.length > 7 ? [first] : [])], wrong: [lines], sure: [pair], all: [touch], order: [order], word: [word, capital] }
}
/** Countries whose names are a letter away from others somewhere in the world. */
const LOOKS = ['gm', 'zm', 'ne', 'ng', 'ir', 'iq', 'at', 'au', 'sk', 'si', 'ml', 'mw']

/** What a table shows for a country's capital that no question asks for. Illinois and Idaho have the letters of two of them. */
const SHOWN: Readonly<Record<string, string>> = { nl: 'Amsterdam', ch: 'Bern', il: 'Not asked here', cy: 'Nicosia', ye: 'Sana’a', lk: 'Colombo and Kotte', id: 'Jakarta', ci: 'Yamoussoukro', bj: 'Porto-Novo', gq: 'Ciudad de la Paz', bi: 'Gitega', tz: 'Dodoma', za: 'Three of them', sz: 'Mbabane', bo: 'Sucre and La Paz' }

type Told = Omit<Written, 'example' | 'make'> & { /** What to see on the map, a line each. */ notes: readonly string[] } & Group
/** A lesson on one group: the map with a number on each, the names beside, and questions from it. */
export function regionSkill({ region, of, ids, states, way, notes, ...w }: Told): Skill {
  const land = states ? STATES_LAND : WORLD, tags = ids.map((id, i) => [id, String(i + 1)] as const), made = skill({ ...w, example: notes.map((n) => `> ${n}`).join('\n'), make: askAbout({ region, of, ids, ...(states ? { states } : {}), ...(way ? { way } : {}) }) })
  return { ...made, example: { ...made.example, scene: { atlas: mapOf(region, `A map of ${of}, with a number on each ${states ? 'state' : 'country'} in the table.`, { tags }), rows: [['No.', states ? 'State' : 'Country', 'Capital'], ...ids.map((id, i) => [String(i + 1), land.place(id).name, ((states ? undefined : SHOWN[id]) ?? land.place(id).capital[0]).replace(/D\.C\.$/, 'DC')])] } } }
}
export type { Draft }
