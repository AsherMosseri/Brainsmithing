import { describe, expect, it } from 'vitest'
import FLAG_FILE from '../../../data/maps/flags.json' with { type: 'json' }
import LINKS from '../../../data/maps/links.json' with { type: 'json' }
import SIZES from '../../../data/maps/sizes.json' with { type: 'json' }
import { REGIONS, STATE_REGIONS, UNSETTLED } from '../../../scripts/map-lists.ts'
import { within, ringsOf } from '../../../scripts/map-geometry.ts'
import { checkBank, written } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { told } from './ask.ts'
import { CHECK_MAPS, COUNTRY_CITIES, dry, FILES, huesOf, letters, namesOn, touch, US_CITIES } from './check.ts'
import { FLAG, flagName } from './flags.ts'
import { LEAD, MAPS, NOTE } from './index.ts'
import { COUNTRY, STATE, STATES_LAND, WORLD } from './places.ts'

checkBank(MAPS, 'map.', CHECK_MAPS, { choose: 72 })

const GROUPS = [...Object.entries(REGIONS), ...Object.entries(STATE_REGIONS)].map(([region, { asked }]) => ({ region, asked: asked as readonly string[], land: region.startsWith('us-') ? STATES_LAND : WORLD }))
const some: Problem[] = MAPS.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 60 }, (_, i) => MAPS.problem(s.id, k, i))))
/** Everything a question says or shows in words. */
const words = (p: Problem): string => [p.ask, p.why, p.then ?? '', p.look ?? '', p.scene.atlas?.said ?? '', ...(p.scene.text ?? []), ...p.options.flatMap((o) => [o.text, o.why ?? '']), ...p.words, ...p.slips.flat().map(String)].join(' ')

describe('the shapes', () => {
  it('are the right country, by a city that’s known to be in it', () => {
    const off = GROUPS.flatMap(({ region, asked, land }) => asked.filter((id) => namesOn(region).get(id) !== land.place(id).name).map((id) => `${region} ${id}: ${namesOn(region).get(id)}`))
    expect(off).toEqual([])
  })
  it('meet where the table says they touch, and nowhere else', () => {
    const off: string[] = []
    for (const { region, asked, land } of GROUPS) for (const [i, a] of asked.entries()) for (const b of asked.slice(i + 1)) {
      if (land.touches(a).includes(b) !== touch(region, a, b) && (land.touches(a).includes(b) || land.apart(a, b))) off.push(`${region}: ${a} ${b}`)
      expect(land.touches(b).includes(a), `${a} ${b}`).toBe(land.touches(a).includes(b))
    }
    expect(off).toEqual([])
  })
  it('have a coast where the list by hand says so', () => { for (const { asked, land } of GROUPS) for (const id of asked) expect(land.coast(id), id).toBe(!dry(land.place(id).name)) })
  it('are small files, each a map with room for its numbers', () => {
    expect(Object.keys(FILES).sort()).toEqual(Object.keys(SIZES).sort())
    for (const [region, f] of Object.entries(FILES)) {
      expect(JSON.stringify(f).length, region).toBeLessThan(25_000); expect((SIZES as Record<string, { tall: number }>)[region].tall).toBeCloseTo(f.tall / f.wide, 3); expect(f.tall / f.wide, region).toBeLessThan(1.4)
      const tags = Object.entries(f.shapes).flatMap(([id, s]) => (s.tag && s.d ? [[id, s.tag] as const] : []))
      for (const [i, [id, [x, y]]] of tags.entries()) {
        expect(x >= 24 && y >= 20 && x <= f.wide - 24 && y <= f.tall - 10, `${region} ${id}`).toBe(true)
        for (const [other, [a, b]] of tags.slice(0, i)) expect(Math.hypot(x - a, y - b), `${region}: ${id} and ${other}`).toBeGreaterThan(46)
      }
    }
  })
  it('have their number’s line, or their pin, end inside them', () => {
    for (const { region, asked } of GROUPS) for (const id of asked) { const s = FILES[region].shapes[id], [x, y] = s.at!; if (s.pin) expect(y > 58 && x > 20 && x < 620 && y < FILES[region].tall, `${region} ${id}: ${x} ${y}`).toBe(true); if (s.deep! > 3) expect(within(s.at!, ringsOf(s.d)), `${region} ${id}`).toBe(true) }
  })
})

describe('the places', () => {
  it('have the capital that was written down twice', () => {
    for (const [table, cities] of [[COUNTRY, COUNTRY_CITIES], [STATE, US_CITIES]] as const) for (const p of table.values()) {
      const capital = cities.find((c) => c.land === p.name && c.capital)?.city
      expect(p.capital[0]?.replace(/, D\.C\.$/, '') ?? null, p.name).toBe(p.name === 'United States' ? 'Washington' : capital ?? null)
    }
  })
  it('are each told apart from the rest of their map by what’s said of them, without their name', () => {
    for (const { region, asked, land } of GROUPS) {
      const all = asked.map((id) => told(land, id))
      expect(new Set(all).size, region).toBe(all.length)
      asked.forEach((id, i) => { for (const n of [land.place(id).name, ...land.place(id).also]) expect(new RegExp(`(?<!Equatorial |Democratic |New |Papua New |South |North |West |Gulf of |of the |of )\\b${n}\\b(?!-)`).test(all[i]), `${id}: ${all[i]}`).toBe(false) })
    }
  })
  it('are named by no question where they’re argued over', () => {
    const off = /\b(?:Crimea|Kosovo|Taiwan|Western Sahara|Palestin|West Bank|Gaza|Golan|Kashmir|Jerusalem|Northern Cyprus|Falkland|Malvinas|South China Sea|Gulf of (?:Mexico|America)|Persian Gulf|Arabian Gulf|Sea of Japan)/
    for (const p of some) expect(words(p), `${p.skill}/${p.maker}`).not.toMatch(off)
    // They’re on the maps all the same, with no number, no mark and no name.
    const drawn = new Set(Object.values(FILES).flatMap((f) => Object.keys(f.shapes)))
    expect(UNSETTLED.filter((x) => !drawn.has(x))).toEqual([])
    for (const p of some) if (p.scene.atlas?.t === 'map') for (const id of [p.scene.atlas.mark, ...(p.scene.atlas.tags ?? []).map(([x]) => x)]) if (id) expect(UNSETTLED).not.toContain(id)
  })
  it('ask for no capital that’s one of several, moving, or argued over', () => {
    const asked = new Set(some.filter((p) => p.maker === 'capital').map((p) => p.words[0]))
    for (const x of ['Jerusalem', 'Pretoria', 'La Paz', 'Sucre', 'Amsterdam', 'Malabo', 'Jakarta', 'Nicosia', 'Sana’a', 'Cotonou', 'Porto-Novo', 'Gitega']) expect(asked.has(x), x).toBe(false)
  })
})

describe('the flags', () => {
  it('are small, and hold nothing but a drawing', () => {
    for (const [id, svg] of Object.entries(FLAG_FILE)) { expect(svg.length, id).toBeLessThan(8000); expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 640 480"/); expect(svg).not.toMatch(/<(?:script|image|foreignObject|style)|\bon\w+=|href="(?!#)/) }
    expect(Object.keys(FLAG_FILE).sort()).toEqual([...FLAG.keys()].sort())
  })
  it('have the colors they’re said to, and the name that goes with their letters', () => {
    for (const f of FLAG.values()) { expect([...f.colors].sort(), f.id).toEqual(huesOf(f.id)); expect(flagName(f.id)).toBe(letters(f.id)) }
  })
  it('are described each in its own way, but for the three pairs that look the same', () => {
    const by = new Map<string, string[]>()
    for (const f of FLAG.values()) { by.set(f.looks, [...by.get(f.looks) ?? [], f.id]); expect(f.looks).not.toMatch(new RegExp(`\\b${flagName(f.id)}`)) }
    expect([...by.values()].filter((x) => x.length > 1).sort()).toEqual([['id', 'mc'], ['ro', 'td']])
    for (const p of some) if (p.maker === 'whose' || p.maker === 'name') if (p.scene.atlas?.t === 'flags') expect(['id', 'mc', 'ro', 'td', 'nl', 'lu']).not.toContain(p.scene.atlas.show[0][0])
  })
})

describe('the questions', () => {
  it('ask about every place in the group, sooner or later', () => {
    for (const s of MAPS.skills) for (const maker of ['marked', 'name']) {
      const kind = maker === 'marked' ? 'choose' : 'word', list = s.bank[kind]!, i = list.findIndex(([n]) => n === maker)
      if (i < 0 || s.id.startsWith('map.flag')) continue
      const got = new Set(Array.from({ length: 400 }, (_, n) => MAPS.problem(s.id, kind, i + n * list.length)).map((p) => (p.scene.atlas?.t === 'map' ? p.scene.atlas.mark : '')))
      expect(got.size, s.id).toBe(s.example.scene.atlas?.t === 'map' && s.id !== 'map.continents' ? s.example.scene.atlas.tags!.length : 7)
    }
  })
  it('say what a map shows, for whoever can’t see it', () => {
    for (const p of some) if (p.scene.atlas) { expect(p.scene.atlas.said, `${p.skill}/${p.maker}`).toMatch(/^(?:A map of |A flag\. |Flag 1: )/); if (p.maker === 'marked' || p.maker === 'name' || p.maker === 'whose') expect(p.scene.atlas.said.split(/ is marked\. |A flag\. /).at(-1)!, p.skill).not.toMatch(new RegExp(`^It’s ${p.options.find((o) => o.right)?.text ?? p.words[0]}`)) }
  })
  it('take every name a place goes by', () => {
    for (const [id, n] of [['ci', 'Ivory Coast'], ['ci', 'Cote d’Ivoire'], ['cz', 'Czech Republic'], ['tr', 'Turkey'], ['sz', 'Swaziland'], ['mm', 'Burma'], ['gb', 'UK'], ['cd', 'DRC'], ['tl', 'East Timor'], ['st', 'Sao Tome']] as const) expect(COUNTRY.get(id)!.also, n).toContain(n)
  })
  it('that are written about a real order agree with the map', () => {
    const at = (n: string) => { const id = [...COUNTRY.values(), ...STATE.values()].find((p) => p.name === n.replace(/^The /, '') && (p.id in (LINKS.countries as object) || p.id in (LINKS.states as object)))!.id, us = STATE.has(id) && STATE.get(id)!.name === n; return ((us ? LINKS.states : LINKS.countries) as unknown as Record<string, { at: number[] }>)[id].at }
    const way: Readonly<Record<string, readonly [number, number]>> = { 'baltic-down': [1, -1], 'down-coast': [1, -1], 'top-row': [0, 1], 'bottom-row': [0, 1], 'round-corner': [0, 1], 'down-bridge': [0, 1], 'down-pacific': [1, -1], 'coast-south': [1, -1], 'gulf-coast': [0, 1], 'four-stack': [1, -1], 'out-east': [0, 1], 'gulf-side': [1, -1] }
    let n = 0
    for (const p of written(MAPS)) if (p.kind === 'order' && way[p.maker]) { const [axis, sign] = way[p.maker], steps = p.places.map((_, i) => p.options[p.places.indexOf(i)].text).map((s) => at(s)[axis] * sign); n++; expect([...steps].sort((a, b) => a - b), p.maker).toEqual(steps) }
    expect(n).toBe(Object.keys(way).length)
  })
  it('come with a line on what the maps show, and nobody’s claim', () => { expect(NOTE).toMatch(/who runs a place, which isn’t always who claims it/); expect(LEAD.split(' ').length).toBeLessThan(40) })
})
