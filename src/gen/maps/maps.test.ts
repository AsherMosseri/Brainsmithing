import { describe, expect, it } from 'vitest'
import FLAG_FILE from '../../../data/maps/flags.json' with { type: 'json' }
import LINKS from '../../../data/maps/links.json' with { type: 'json' }
import SIZES from '../../../data/maps/sizes.json' with { type: 'json' }
import { REGIONS, STATE_REGIONS, UNSETTLED } from '../../../scripts/map-lists.ts'
import { ringsOf, within, type XY } from '../../../scripts/map-geometry.ts'
import { checkBank, written } from '../plain/check/checks.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { askAbout, told } from './ask.ts'
import { CHECK_MAPS, COUNTRY_CITIES, dry, FILES, huesOf, letters, namesOn, touch, US_CITIES } from './check.ts'
import { FLAG, flagName } from './flags.ts'
import { LEAD, MAPS, NOTE } from './index.ts'
import { COUNTRY, NUDGES, STATE, STATES_LAND, WORLD } from './places.ts'
import { judge } from '../plain/judge.ts'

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
  it('have numbers that can only be read one way', () => {
    // No line crosses another, or runs over another's end or its number. A number that's off its country is never on another one with a number.
    const side = (p: XY, q: XY, r: XY) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])), far = (p: XY, a: XY, b: XY) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) }, off: string[] = [], over: string[] = []
    for (const { region, asked } of GROUPS) for (const a of asked) {
      const s = FILES[region].shapes[a], line = Math.hypot(s.tag![0] - s.at![0], s.tag![1] - s.at![1]) > 23
      if (!line) expect(within(s.tag!, ringsOf(s.d)), `${region} ${a}`).toBe(true)
      for (const b of asked) if (a !== b) {
        const t = FILES[region].shapes[b]
        if (line && (far(t.at!, s.at!, s.tag!) < 8 || far(t.tag!, s.at!, s.tag!) < 25)) off.push(`${region}: the line of ${a} runs over ${b}`)
        if (side(s.at!, s.tag!, t.at!) !== side(s.at!, s.tag!, t.tag!) && side(t.at!, t.tag!, s.at!) !== side(t.at!, t.tag!, s.tag!)) off.push(`${region}: ${a} crosses ${b}`)
        if (within(s.tag!, ringsOf(t.d))) over.push(`${region}: ${a} on ${b}`)
      }
    }
    expect(off).toEqual([]); expect(over).toEqual([])
  })
  it('have a ring only around the small ones, whole and inside the frame', () => {
    for (const { region, asked } of GROUPS) for (const id of asked) {
      const { wide, tall, shapes } = FILES[region], s = shapes[id], all = ringsOf(s.d).flat().filter(([x, y]) => x >= 0 && y >= 0 && x <= wide && y <= tall), wideOf = Math.max(...[0, 1].map((i) => Math.max(...all.map((p) => p[i])) - Math.min(...all.map((p) => p[i]))))
      if (s.pin) { expect(s.ring, id).toBeUndefined(); continue }
      if (!s.ring) { expect(wideOf, `${region} ${id}`).toBeGreaterThanOrEqual(58); continue }
      const [x, y, r] = s.ring
      expect(wideOf, `${region} ${id}`).toBeLessThanOrEqual(62); expect(x - r >= 0 && y - r >= 0 && x + r <= wide && y + r <= tall, `${region} ${id}`).toBe(true); for (const p of all) expect(Math.hypot(p[0] - x, p[1] - y), `${region} ${id}`).toBeLessThan(r)
    }
  })
  it('have Texas, New Zealand and the rest whole, but for the ones too big for their map', () => {
    const cut = GROUPS.flatMap(({ region, asked }) => asked.filter((id) => { const { wide, tall, shapes } = FILES[region], all = ringsOf(shapes[id].d).flat(), out = all.filter(([x, y]) => x < -1 || y < -1 || x > wide + 1 || y > tall + 1).length; return out > 1 && !shapes[id].pin }).map((id) => `${region} ${id}`))
    expect(cut).toEqual(['central-america mx'])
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
  it('are told in words that fit no other one on their map', () => {
    // An island has a line of its own. For the rest: whatever is said of who it touches and its coast isn't true of another as well.
    for (const { region, asked, land } of GROUPS) for (const a of asked) {
      const said = told(land, a)
      if (!/^It touches [^.]*\.$/.test(said)) continue
      const twin = asked.filter((b) => b !== a && land.coast(a) === land.coast(b) && (land.others(a) ? land.neighbors(a).every((x) => land.neighbors(b).includes(x)) : land.neighbors(a).join() === land.neighbors(b).join()))
      expect(twin, `${region} ${a}: ${said}`).toEqual([])
    }
  })
  it('have their own capital in the table, and a state never another country’s', () => {
    for (const s of MAPS.skills) { const { rows, atlas } = s.example.scene; if (atlas?.t === 'map' && atlas.region.startsWith('us-')) for (const [, name, capital] of rows!.slice(1)) expect(US_CITIES.find((c) => c.land === name && c.capital)!.city, name).toBe(capital) }
  })
  it('make no claim about a border that some lists count and some don’t', () => {
    for (const [land, a, b] of [[WORLD, 'bw', 'zm'], [WORLD, 'fr', 'nl'], [WORLD, 'my', 'sg'], [STATES_LAND, 'nm', 'ut'], [STATES_LAND, 'az', 'co'], [STATES_LAND, 'il', 'mi'], [STATES_LAND, 'mi', 'mn'], [STATES_LAND, 'ny', 'ri']] as const) { expect(land.touches(a).includes(b) || land.apart(a, b) || land.apart(b, a), `${a} ${b}`).toBe(false); if (b !== 'sg' && !['nm', 'az'].includes(a)) expect(land.whole(a) || land.whole(b), `${a} ${b}`).toBe(false) }
    for (const id of ['kz', 'tm', 'az']) { expect(told(WORLD, id)).toContain('its only coast is on the Caspian'); expect(some.flatMap((p) => p.options.map((o) => o.text)).filter((t) => new RegExp(`^${WORLD.place(id).name} has (?:a|no) coast`).test(t))).toEqual([]) }
  })
  it('are named by no question where they’re argued over', () => {
    const off = /\b(?:Crimea|Kosovo|Taiwan|Western Sahara|Palestin|West Bank|Gaza|Golan|Kashmir|Jerusalem|Northern Cyprus|Falkland|Malvinas|Essequibo|Sibun|South China Sea|Gulf of (?:Mexico|America)|Persian Gulf|Arabian Gulf|Sea of Japan)/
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
    for (const f of FLAG.values()) { expect([...f.colors, ...f.fine].sort(), f.id).toEqual(huesOf(f.id)); expect(flagName(f.id)).toBe(letters(f.id)) }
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
  it('take what someone would type, and say something to what’s nearly it', () => {
    const say = (name: string, typed: string, capital = false) => { for (const { region, asked, land } of GROUPS) for (const id of asked) if (land.place(id).name === name) { const make = askAbout({ region, of: 'x', ids: asked, ...(region.startsWith('us-') ? { states: true } : {}) }).word![capital ? 1 : 0][1]; const skill = MAPS.skills.find((s) => s.example.scene.atlas?.t === 'map' && s.example.scene.atlas.region === region)!; expect(make).toBeTypeOf('function'); for (let i = 0; i < 900; i++) { const p = MAPS.problem(skill.id, 'word', i); if (p.maker === (capital ? 'capital' : 'name') && p.words[0] === (capital ? land.place(id).capital[0] : name)) return judge(p, { typed, picks: [] } as never) } } throw new Error(name) }
    for (const [name, typed] of [['Republic of the Congo', 'Republic of Congo'], ['Democratic Republic of the Congo', 'DR of Congo'], ['Ireland', 'Éire'], ['Iran', 'Persia'], ['Kyrgyzstan', 'Kyrgyz Republic'], ['Slovakia', 'Slovak Republic'], ['Syria', 'Syrian Arab Republic'], ['Burkina Faso', 'Burkina'], ['Moldova', 'Moldavia'], ['Saudi Arabia', 'KSA'], ['Hawaii', 'Hawaiʻi'], ['North Carolina', 'NC'], ['São Tomé and Príncipe', 'Sao Tome & Principe']] as const) expect(say(name, typed).v, typed).toBe('right')
    for (const [name, typed] of [['Kazakhstan', 'Nur-Sultan'], ['Madagascar', 'Tananarive'], ['Ethiopia', 'Addis Abeba'], ['Costa Rica', 'san jose'], ['Colombia', 'Bogota'], ['Ukraine', 'Kiev']] as const) expect(say(name, typed, true).v, typed).toBe('right')
    for (const [name, typed, capital, tells] of [['United Kingdom', 'England', false, 'one part of it'], ['South Korea', 'Korea', false, 'two of those'], ['India', 'Delhi', true, 'New Delhi'], ['Malaysia', 'Putrajaya', true, 'another city']] as const) { const got = say(name, typed, capital); expect(got.v, typed).toBe('miss'); expect('say' in got && String(got.say), typed).toContain(tells) }
    for (const key of Object.keys(NUDGES)) expect(COUNTRY.has(key.split(' ')[0]), key).toBe(true)
    expect(say('Indiana', 'Delhi', true)).not.toHaveProperty('say', expect.stringContaining('New Delhi'))
  })
  it('say of a state nothing that’s written about the country with its letters', () => {
    expect(told(STATES_LAND, 'ma')).toBe('It touches Connecticut, New Hampshire, New York, Rhode Island and Vermont, and it has a coast.')
    expect(told(WORLD, 'ma')).toContain('across from Spain')
    const states = some.filter((p) => p.skill.startsWith('map.us-')).map(words)
    expect(states.length).toBeGreaterThan(1000)
    for (const w of states) expect(w).not.toMatch(/Africa|Spain|India\b|New Delhi|Red Sea|the Gulf\. It|peninsula, below Saudi/)
  })
  it('ask for no capital that’s in its country’s name, or has it', () => {
    let n = 0
    const list = (x: string) => ` ${x.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}]+/gu, ' ').toLowerCase()} `
    for (const p of some) for (const [, city, land] of p.maker === 'capital' ? [['', p.words[0], /capital of (?:the )?(.+)\?$/.exec(p.ask)![1]]] : p.maker === 'lines' ? p.options.flatMap((o) => { const m = /^(.+) is the capital of (?:the )?(.+)\.$/.exec(o.text); return m ? [m] : [] }) : []) {
      n++; expect(list(land).includes(list(city)) || list(city).includes(list(land)), `${city}, ${land}`).toBe(false)
    }
    expect(n).toBeGreaterThan(1000)
  })
  it('don’t say twice whether a place has a coast', () => {
    let n = 0
    for (const p of some) if (p.maker === 'lines' && p.scene.atlas?.t === 'map') for (const o of p.options) if (/coast on the sea\.$/.test(o.text)) { n++; expect(((o.right ? p.why : o.why) ?? '').match(/\bcoast\b/g)?.length ?? 0, `${o.text} ${o.right ? p.why : o.why}`).toBeLessThan(2) }
    expect(n).toBeGreaterThan(1000)
  })
  it('say where a place is in words that hold on every map', () => {
    // A line comes up on the maps next door too, as the word on a wrong answer.
    for (const s of MAPS.skills) { const a = s.example.scene.atlas; if (a?.t !== 'map' || a.region === 'world') continue
      const asked = new Set((a.tags ?? []).map(([x]) => x)), land = a.region.startsWith('us-') ? STATE : COUNTRY, off = [...land.values()].filter((p) => !asked.has(p.id) && /\b(?:the map|one here|only one here)\b|(?<!pinched )in the middle,/.test(p.where))
      for (const p of some) if (p.skill === s.id) for (const x of off) expect(words(p), `${s.id}: ${x.name}`).not.toContain(x.where) }
  })
  it('never say one place twice in four lines, so the wrong one could be any', () => {
    for (const s of MAPS.skills) for (const [i, [n]] of (s.bank.wrong ?? []).entries()) if (n === 'lines' && !s.id.startsWith('map.flag')) for (let k = 0; k < 200; k++) {
      const p = MAPS.problem(s.id, 'wrong', i + k * s.bank.wrong!.length), names = [...(s.id.startsWith('map.us-') ? STATE : COUNTRY).values()].map((x) => x.said), used = p.options.flatMap((o) => { const m = /^(.+) touches (.+)\.$/.exec(o.text), c = /^.+ is the capital of (.+)\.$/.exec(o.text), d = /^(.+) has (?:a|no) coast/.exec(o.text); return (m ? [m[1], m[2]] : c ? [c[1]] : [d![1]]).map((x) => x.replace(/^The /, 'the ')) })
      for (const x of used) expect(names, x).toContain(x)
      expect(new Set(used).size, `${s.id}: ${used.join()}`).toBe(used.length)
    }
  })
  it('that ask for an order say what it goes by, and it’s the same by either edge', () => {
    let n = 0
    for (const p of some) if (p.maker === 'order' && p.scene.atlas?.t === 'map') {
      expect(p.ask).toMatch(/^Put these in order from (?:west to east|north to south), by the middle of each one\.$/)
      const axis = /north/.test(p.ask) ? 1 : 0, land = p.scene.atlas.region.startsWith('us-') ? STATE : COUNTRY, span = (SIZES as unknown as Record<string, { span: Record<string, number[]> }>)[p.scene.atlas.region].span, steps = p.places.map((_, i) => span[[...land.values()].find((x) => x.name === p.options[p.places.indexOf(i)].text)!.id])
      for (const e of [axis, axis + 2]) expect(steps.map((s) => s[e]), p.skill).toEqual(steps.map((s) => s[e]).sort((a, b) => a - b))
      n++
    }
    expect(n).toBeGreaterThan(300)
  })
  it('have a short idea and short notes', () => { for (const s of MAPS.skills) { expect(s.idea.split(/\s+/).filter((w) => w !== '-').length, s.id).toBeLessThanOrEqual(60); for (const n of s.example.notes) expect(n.split(/\s+/).length, `${s.id}: ${n}`).toBeLessThanOrEqual(30) } })
  it('that are written about a real order agree with the map', () => {
    const at = (n: string) => { const id = [...COUNTRY.values(), ...STATE.values()].find((p) => p.name === n.replace(/^The /, '') && (p.id in (LINKS.countries as object) || p.id in (LINKS.states as object)))!.id, us = STATE.has(id) && STATE.get(id)!.name === n; return ((us ? LINKS.states : LINKS.countries) as unknown as Record<string, { at: number[] }>)[id].at }
    const way: Readonly<Record<string, readonly [number, number]>> = { 'baltic-down': [1, -1], 'down-coast': [1, -1], 'top-row': [0, 1], 'bottom-row': [0, 1], 'round-corner': [0, 1], 'down-bridge': [0, 1], 'down-pacific': [1, -1], 'coast-south': [1, -1], 'gulf-coast': [0, 1], 'four-stack': [1, -1], 'out-east': [0, 1], 'gulf-side': [1, -1] }
    let n = 0
    for (const p of written(MAPS)) if (p.kind === 'order' && way[p.maker]) { const [axis, sign] = way[p.maker], steps = p.places.map((_, i) => p.options[p.places.indexOf(i)].text).map((s) => at(s)[axis] * sign); n++; expect([...steps].sort((a, b) => a - b), p.maker).toEqual(steps) }
    expect(n).toBe(Object.keys(way).length)
  })
  it('come with a line on what the maps show, and nobody’s claim', () => { expect(NOTE).toMatch(/who runs a place, which isn’t always who claims it/); expect(LEAD.split(' ').length).toBeLessThan(40) })
})
