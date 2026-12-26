// The first lesson: the seven continents and the five oceans, and which
// continent a country is on. Its map is the whole world, with sizes kept true.

import { good, opt, skill, type Maker, type Skill } from '../plain/kit.ts'
import { cap, mapOf } from './ask.ts'
import { COUNTRY } from './places.ts'

interface Big { id: string; name: string; also: readonly string[]; tell: string; where: string }
/** `tell` is for someone who can't see the map: enough to know it by, and never its name. */
const CONTINENTS: readonly Big[] = [
  { id: 'africa', name: 'Africa', also: [], tell: 'The equator runs through its middle. The Atlantic is to its west and the Indian Ocean to its east.', where: 'It’s in the middle of the map, with the equator right across it.' },
  { id: 'antarctica', name: 'Antarctica', also: [], tell: 'It’s at the very bottom of the map, around the South Pole.', where: 'It’s the ice at the bottom, all around the South Pole.' },
  { id: 'asia', name: 'Asia', also: [], tell: 'It’s the biggest one. The Arctic Ocean is to its north, the Pacific to its east and the Indian Ocean to its south.', where: 'It’s the biggest one, from the Urals to the Pacific.' },
  { id: 'oceania', name: 'Oceania', also: ['Australia', 'Australia and Oceania'], tell: 'It’s one big dry land and many islands, between the Indian Ocean and the Pacific, south of the equator for the most part.', where: 'It’s Australia, New Zealand and the islands of the Pacific. As a landmass alone it’s called Australia.' },
  { id: 'europe', name: 'Europe', also: [], tell: 'It’s a small ragged one, north of the Mediterranean, with a longer landmass going on to its east.', where: 'It’s north of the Mediterranean, on the west end of the same land as Asia.' },
  { id: 'north-america', name: 'North America', also: ['N America'], tell: 'It’s between the Pacific and the Atlantic, north of the equator, and gets thin toward the south.', where: 'It goes from the Arctic down to Panama.' },
  { id: 'south-america', name: 'South America', also: ['S America'], tell: 'It’s between the Pacific and the Atlantic, wide at the top, with a thin tip that points south.', where: 'It’s below Panama, and gets thin toward the south.' },
]
const OCEANS: readonly { id: string; name: string; tell: string; where: string }[] = [
  { id: 'pacific', name: 'the Pacific', tell: 'west of the Americas', where: 'It’s the biggest, from the Americas around to Asia and Australia.' },
  { id: 'atlantic', name: 'the Atlantic', tell: 'between North America and Africa', where: 'It’s between the Americas on one side and Europe and Africa on the other.' },
  { id: 'indian', name: 'the Indian Ocean', tell: 'between Africa and Australia', where: 'It’s between Africa, Asia and Australia.' },
  { id: 'arctic', name: 'the Arctic', tell: 'north of Europe and Asia', where: 'It’s the smallest, around the North Pole.' },
  { id: 'southern', name: 'the Southern Ocean', tell: 'all around Antarctica', where: 'It’s the ring of water around Antarctica.' },
]
const big = (id: string) => CONTINENTS.find((c) => c.id === id)!
/** Countries that are wholly on one continent, by anyone's count. */
const ON: Readonly<Record<string, readonly string[]>> = {
  africa: 'ma dz ly ml ne td sn gh ng cm cd et ke tz ao zm mz na bw mg'.split(' '),
  asia: 'iq ir sa ye in np bd mn cn jp vn la th mm pk af'.split(' '),
  europe: 'is no fi pl fr es it de ie ro gr ua at'.split(' '),
  'north-america': 'ca mx gt hn cu jm cr ni'.split(' '),
  'south-america': 'co ve pe br bo cl ar py uy ec sr gy'.split(' '),
  oceania: 'au nz fj vu sb pg'.split(' '),
}

const marked: Maker = ['marked', (r) => {
  const c = r.pick(CONTINENTS), others = r.shuffle(CONTINENTS.filter((x) => x !== c)).slice(0, 3)
  return { scene: { atlas: mapOf('world', `A map of the world. One continent is marked. ${c.tell}`, { mark: c.id }) }, ask: 'Which continent is marked?', options: [good(c.name), ...others.map((x) => opt(x.name, x.where))], why: `${c.name}. ${c.where}` }
}]
const ocean: Maker = ['ocean', (r) => {
  const all = r.shuffle(OCEANS).slice(0, 4), it = r.pick(all), tags = all.map((o, i) => [o.id, String(i + 1)] as const)
  return { scene: { atlas: mapOf('world', `A map of the world, with four numbers out at sea. ${all.map((o, i) => `Number ${i + 1} is ${o.tell}.`).join(' ')}`, { tags }) }, ask: `Which number is in ${it.name}?`, options: all.map((o, i) => (o === it ? good(String(i + 1)) : opt(String(i + 1), `That’s ${o.name}. ${o.where}`))), why: it.where }
}]
const name: Maker = ['name', (r) => {
  const c = r.pick(CONTINENTS)
  return { scene: { atlas: mapOf('world', `A map of the world. One continent is marked. ${c.tell}`, { mark: c.id }) }, ask: 'Which continent is marked? Type its name.', words: [c.name, ...c.also], slips: [...CONTINENTS.filter((x) => x !== c).flatMap((x) => [x.name, ...x.also].map((n) => [n, `${x.name} is somewhere else. ${x.where}`] as const)), ['America', 'There are two of those. Say which.'] as const], why: `${c.name}. ${c.where}` }
}]
const which: Maker = ['on-it', (r) => {
  const id = r.pick(Object.keys(ON)), right = r.shuffle(ON[id]).slice(0, r.int(2, 3)), rest = r.shuffle(Object.keys(ON).filter((x) => x !== id)).slice(0, 5 - right.length).map((x) => [x, r.pick(ON[x])] as const)
  return { scene: { atlas: mapOf('world', `A map of the world. ${big(id).name} is marked.`, { mark: id }) }, ask: `Which of these countries are in ${big(id).name}?`, options: [...right.map((x) => good(COUNTRY.get(x)!.name)), ...rest.map(([at, x]) => opt(COUNTRY.get(x)!.name, `That’s in ${big(at).name}.`))], why: `In ${big(id).name}: ${right.map((x) => cap(COUNTRY.get(x)!.said)).join(', ')}.` }
}]

const base: Skill = skill({
  id: 'map.continents', title: 'Seven continents, five oceans', facts: 'ne continents seven oceans lines own',
  idea: 'Continents are partly nature and partly habit. Europe and Asia are one piece of land. People drew a line down the Ural Mountains long ago and it stuck. So some places count six continents, or five, and seven is what’s taught in the United States. Oceans are the same: it’s all one water with five names. This map keeps sizes true, so you can compare them.',
  hint: 'Seven by habit: two Americas, Europe, Asia, Africa, Oceania and Antarctica.',
  example: `> Asia is the biggest, and Africa is second.
> The Pacific is on both edges of this map. It’s one ocean, and the paper cuts it.
> The ocean around Antarctica got its own name last. Not every country uses it.`,
  make: { choose: [marked, ocean], all: [which], word: [name] },
  items: `
@order by-size continents
? Put these in order by size, the biggest first.
+ Asia
+ Africa
+ North America
+ South America
+ Europe
> Antarctica comes in just before Europe, and Australia is the smallest.
@sure one-land lines
? Mountains and water cut Europe off from Asia all the way around.
= false
> They’re one landmass. The line between them follows the Urals and then rivers and seas, and people have moved it many times.
@sure five-oceans oceans
? Everyone agrees that there are five oceans.
= false
> The Southern Ocean, around Antarctica, is the newest name. The United States uses it, and some other countries don’t.
@wrong touching ne oceans
? One of these is wrong. Which?
- Africa touches the Atlantic and the Indian Ocean. ~ Right. They meet at its southern end.
- North America touches three oceans. ~ Right. The Pacific, the Atlantic and the Arctic.
= Europe touches the Indian Ocean.
- Asia touches the Arctic and the Pacific. ~ Right, and the Indian Ocean too.
> Africa and Asia are in between. Europe has the Atlantic and the Arctic.
@wrong counts seven lines own
? Four people count the continents. Who’s wrong?
- One says five, with the Americas as one and no Antarctica. ~ That’s a real way to count. The five Olympic rings go by it.
- One says six, with North and South America as one. ~ That’s taught in many places.
- One says seven. ~ That’s what US schools teach.
= One says nature fixed the number at seven.
> It’s a habit, and habits differ. No rule about land or rock gives exactly seven.
@all pacific-coasts ne
? Which continents have a coast on the Pacific?
= Asia
= North America
= South America
= Oceania
- Africa ~ It’s between the Atlantic and the Indian Ocean.
- Europe ~ Its oceans are the Atlantic and the Arctic.
> Put them in a ring. The Pacific is inside it.`,
})
const NUMBERS = OCEANS.map((o, i) => [o.id, String(i + 1)] as const)
export const continents: Skill = { ...base, example: { ...base.example, scene: { atlas: mapOf('world', 'A map of the world, with a number in each of the five oceans.', { tags: NUMBERS }), rows: [['No.', 'Ocean', 'Where'], ...OCEANS.map((o, i) => [String(i + 1), cap(o.name.replace('the ', '')), cap(o.tell)])] } } }
