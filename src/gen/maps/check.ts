// Every made question of Maps and flags, worked out again another way. The
// maker goes by a table of who touches whom. This goes by the drawing itself:
// a known city is put on the map, and the shape it falls in is that country's.
// Two countries touch if their outlines share a line. A flag's colors are read
// out of its drawing. Test code.

import { apart, areaOf, lay, middleOf, ringsOf, toEdge, within, type Flat, type Ring, type XY } from '../../../scripts/map-geometry.ts'
import FLAG_FILE from '../../../data/maps/flags.json' with { type: 'json' }
import type { Checkers, Printed } from '../plain/check/read.ts'

interface MapFile { wide: number; tall: number; flat: Flat; shapes: Record<string, { d: string; at?: XY; tag?: XY; deep?: number; ring?: readonly [number, number, number]; pin?: boolean }>; under?: readonly (readonly [string, string])[]; over?: readonly (readonly [string, string])[] }
export const FILES: Readonly<Record<string, MapFile>> = Object.fromEntries(Object.entries(import.meta.glob<{ default: MapFile }>(['../../../data/maps/*.json', '!**/links.json', '!**/flags.json', '!**/sizes.json'], { eager: true })).map(([k, m]) => [/([a-z-]+)\.json$/.exec(k)![1], m.default]))

/** A city in each country, and where it is: north, east. A star is a capital. Written by hand, apart from the table the questions are made from. */
const CITIES = `
Iceland,*Reykjavík,64.1,-21.8;Norway,*Oslo,59.95,10.75;Sweden,*Stockholm,59.4,17.9;Finland,*Helsinki,60.3,24.95;Denmark,Aarhus,56.2,10.0;Denmark,*Copenhagen,55.7,12.4;Estonia,*Tallinn,59.35,24.8;Latvia,*Riga,56.9,24.2;Lithuania,*Vilnius,54.7,25.2
Ireland,*Dublin,53.35,-6.4;United Kingdom,*London,51.5,-0.1;France,*Paris,48.86,2.35;Belgium,*Brussels,50.85,4.35;Netherlands,Utrecht,52.1,5.1;Luxembourg,*Luxembourg,49.7,6.1;Germany,*Berlin,52.5,13.4;Switzerland,Zurich,47.3,8.55;Spain,*Madrid,40.4,-3.7;Portugal,*Lisbon,38.85,-9.1
Italy,*Rome,41.9,12.5;Austria,*Vienna,48.2,16.3;Slovenia,*Ljubljana,46.05,14.5;Czechia,*Prague,50.1,14.4;Slovakia,*Bratislava,48.2,17.15;Slovakia,Banska Bystrica,48.7,19.1;Hungary,*Budapest,47.5,19.05;Poland,*Warsaw,52.2,21;Belarus,*Minsk,53.9,27.6;Ukraine,*Kyiv,50.45,30.5;Russia,*Moscow,55.75,37.6
Croatia,*Zagreb,45.8,16;Bosnia and Herzegovina,*Sarajevo,43.85,18.4;Serbia,*Belgrade,44.7,20.5;Montenegro,*Podgorica,42.45,19.26;Albania,*Tirana,41.3,19.8;North Macedonia,*Skopje,41.95,21.45;Greece,*Athens,38.05,23.75;Bulgaria,*Sofia,42.7,23.3;Romania,*Bucharest,44.45,26.1;Moldova,*Chișinău,47,28.85
Türkiye,*Ankara,39.9,32.85;Georgia,*Tbilisi,41.7,44.8;Armenia,*Yerevan,40.2,44.5;Azerbaijan,*Baku,40.4,49.8;Azerbaijan,Ganja,40.65,46.4;Syria,*Damascus,33.5,36.4;Lebanon,*Beirut,33.87,35.55;Israel,Beersheba,31.2,34.8;Jordan,*Amman,31.95,35.95;Cyprus,Limassol,34.75,33
Iraq,*Baghdad,33.3,44.4;Iran,*Tehran,35.7,51.4;Kuwait,*Kuwait City,29.3,47.9;Saudi Arabia,*Riyadh,24.7,46.7;Bahrain,*Manama,26.15,50.55;Qatar,*Doha,25.3,51.4;United Arab Emirates,*Abu Dhabi,24.35,54.5;Oman,*Muscat,23.5,58.4;Yemen,Taiz,13.6,44
Kazakhstan,*Astana,51.1,71.4;Uzbekistan,*Tashkent,41.25,69.2;Uzbekistan,Bukhara,39.8,64.4;Turkmenistan,*Ashgabat,38.05,58.4;Kyrgyzstan,*Bishkek,42.8,74.6;Tajikistan,*Dushanbe,38.55,68.8;Afghanistan,*Kabul,34.5,69.2;Pakistan,*Islamabad,33.65,73;India,*New Delhi,28.6,77.2;Nepal,*Kathmandu,27.7,85.3;Bhutan,*Thimphu,27.5,89.65;Bangladesh,*Dhaka,23.8,90.4;Sri Lanka,Kandy,7.3,80.6
China,*Beijing,39.9,116.4;Mongolia,*Ulaanbaatar,47.9,106.9;North Korea,*Pyongyang,39.05,125.8;South Korea,*Seoul,37.5,127;Japan,*Tokyo,35.75,139.6;Vietnam,*Hanoi,21,105.8;Laos,*Vientiane,18.05,102.65;Laos,Luang Prabang,19.9,102.1;Cambodia,*Phnom Penh,11.55,104.9;Thailand,*Bangkok,13.8,100.5;Myanmar,*Naypyidaw,19.75,96.1
Malaysia,*Kuala Lumpur,3.15,101.7;Singapore,*Singapore,1.35,103.8;Brunei,*Bandar Seri Begawan,4.9,114.95;Brunei,Labi,4.45,114.5;Indonesia,Bandung,-6.9,107.6;Philippines,*Manila,14.65,121.05;Timor-Leste,*Dili,-8.6,125.6;Papua New Guinea,*Port Moresby,-9.4,147.2;Papua New Guinea,Goroka,-6.1,145.4;Australia,*Canberra,-35.3,149.1;New Zealand,*Wellington,-41.2,175;New Zealand,Christchurch,-43.5,172.5;Fiji,*Suva,-18,178.3;Solomon Islands,*Honiara,-9.5,160;Vanuatu,*Port Vila,-17.7,168.35;Vanuatu,Luganville,-15.4,166.9
Morocco,*Rabat,33.95,-6.8;Algeria,*Algiers,36.7,3.1;Tunisia,*Tunis,36.8,10.1;Libya,*Tripoli,32.8,13.2;Egypt,*Cairo,30,31.2;Mauritania,*Nouakchott,18.1,-15.9;Mali,*Bamako,12.65,-8;Burkina Faso,*Ouagadougou,12.35,-1.5;Niger,*Niamey,13.55,2.1;Niger,Agadez,17,8;Chad,*N’Djamena,12.2,15.1;Chad,Abeche,13.8,20.8
Senegal,*Dakar,14.75,-17.3;Senegal,Tambacounda,13.8,-13.7;Gambia,*Banjul,13.4,-16.6;Gambia,Farafenni,13.5,-15.6;Guinea-Bissau,*Bissau,11.9,-15.6;Guinea,*Conakry,9.6,-13.6;Guinea,Kankan,10.4,-9.3;Sierra Leone,*Freetown,8.4,-13.1;Sierra Leone,Bo,8,-11.7;Liberia,*Monrovia,6.35,-10.7;Côte d’Ivoire,Bouake,7.7,-5;Ghana,*Accra,5.65,-0.2;Togo,*Lomé,6.2,1.2;Togo,Sokode,9,1.15;Benin,Parakou,9.3,2.6
Nigeria,*Abuja,9.1,7.5;Cameroon,*Yaoundé,3.85,11.5;Central African Republic,*Bangui,4.45,18.55;Central African Republic,Bria,6.5,22;Equatorial Guinea,Mongomo area,1.6,10.5;Gabon,*Libreville,0.4,9.5;Gabon,Lambarene,-0.7,10.8;Republic of the Congo,*Brazzaville,-4.2,15.2;Republic of the Congo,Owando,-0.5,15.9;Democratic Republic of the Congo,*Kinshasa,-4.4,15.4;Democratic Republic of the Congo,Kananga,-5.9,22.4;São Tomé and Príncipe,*São Tomé,0.25,6.6;Rwanda,*Kigali,-1.95,30.05;Burundi,Muramvya,-3.27,29.6
Sudan,*Khartoum,15.5,32.55;South Sudan,*Juba,4.85,31.6;Eritrea,*Asmara,15.35,38.9;Djibouti,*Djibouti,11.5,43;Ethiopia,*Addis Ababa,9,38.75;Somalia,*Mogadishu,2.15,45.3;Kenya,*Nairobi,-1.3,36.8;Uganda,*Kampala,0.35,32.6;Tanzania,Tabora,-5,32.8
Angola,*Luanda,-8.9,13.4;Angola,Huambo,-12.8,15.7;Zambia,*Lusaka,-15.4,28.3;Malawi,*Lilongwe,-13.95,33.8;Mozambique,*Maputo,-25.9,32.5;Mozambique,Nampula,-15.1,39.3;Zimbabwe,*Harare,-17.85,31.05;Botswana,*Gaborone,-24.6,25.8;Botswana,Maun,-20,23.4;Namibia,*Windhoek,-22.55,17.1;South Africa,Johannesburg,-26.2,28;Lesotho,*Maseru,-29.35,27.6;Lesotho,Thaba-Tseka,-29.5,28.6;Eswatini,Manzini,-26.5,31.4;Madagascar,*Antananarivo,-18.9,47.5
Mexico,*Mexico City,19.4,-99.1;Guatemala,*Guatemala City,14.6,-90.5;Belize,*Belmopan,17.25,-88.75;El Salvador,*San Salvador,13.7,-89.2;Honduras,*Tegucigalpa,14.1,-87.2;Nicaragua,*Managua,12.1,-86.2;Costa Rica,*San José,9.93,-84.1;Panama,*Panama City,9.05,-79.5;Panama,Santiago,8.1,-81;Cuba,*Havana,23.05,-82.35;Cuba,Camaguey,21.4,-77.9;Jamaica,*Kingston,18.05,-76.8;Haiti,*Port-au-Prince,18.55,-72.3;Dominican Republic,*Santo Domingo,18.5,-69.9
Colombia,*Bogotá,4.7,-74.1;Venezuela,*Caracas,10.45,-66.9;Guyana,*Georgetown,6.75,-58.2;Guyana,Bartica,6.4,-58.6;Suriname,*Paramaribo,5.8,-55.2;Suriname,Brokopondo,5,-55;Ecuador,*Quito,-0.2,-78.5;Peru,*Lima,-12.05,-76.95;Brazil,*Brasília,-15.8,-47.9;Bolivia,Cochabamba,-17.4,-66.2;Paraguay,*Asunción,-25.3,-57.5;Paraguay,Concepcion,-23.4,-57;Uruguay,*Montevideo,-34.8,-56.2;Uruguay,Tacuarembo,-31.7,-56;Argentina,*Buenos Aires,-34.7,-58.5;Chile,*Santiago,-33.45,-70.7
Canada,*Ottawa,45.4,-75.7;United States,Denver,39.7,-105;United States,Naples,26.2,-81.7;Tonga,Nuku,-21.1,-175.2`
const STATE_CITIES = `
Maine,*Augusta,44.3,-69.8;New Hampshire,*Concord,43.2,-71.5;Vermont,*Montpelier,44.26,-72.6;Massachusetts,*Boston,42.35,-71.1;Rhode Island,*Providence,41.8,-71.45;Connecticut,*Hartford,41.77,-72.7;New York,*Albany,42.65,-73.8;New Jersey,*Trenton,40.23,-74.7;Pennsylvania,*Harrisburg,40.3,-76.9;Delaware,*Dover,39.15,-75.5;Maryland,*Annapolis,38.97,-76.55
Virginia,*Richmond,37.55,-77.45;West Virginia,*Charleston,38.35,-81.6;North Carolina,*Raleigh,35.8,-78.65;South Carolina,*Columbia,34,-81;Georgia,*Atlanta,33.75,-84.4;Florida,*Tallahassee,30.45,-84.3;Kentucky,*Frankfort,38.2,-84.87;Tennessee,*Nashville,36.15,-86.8;Alabama,*Montgomery,32.35,-86.3;Mississippi,*Jackson,32.3,-90.2;Arkansas,*Little Rock,34.75,-92.3;Louisiana,*Baton Rouge,30.45,-91.1;Oklahoma,*Oklahoma City,35.5,-97.5;Texas,*Austin,30.3,-97.7
Ohio,*Columbus,39.95,-83;Michigan,*Lansing,42.7,-84.55;Indiana,*Indianapolis,39.8,-86.15;Illinois,*Springfield,39.8,-89.65;Wisconsin,*Madison,43.1,-89.4;Minnesota,*Saint Paul,44.98,-93.15;Iowa,*Des Moines,41.6,-93.6;Missouri,*Jefferson City,38.55,-92.2;North Dakota,*Bismarck,46.8,-100.8;South Dakota,*Pierre,44.35,-100.3;Nebraska,*Lincoln,40.8,-96.7;Kansas,*Topeka,39.05,-95.7
Washington,*Olympia,47,-122.9;Oregon,*Salem,44.9,-123;California,*Sacramento,38.6,-121.5;Nevada,*Carson City,39.15,-119.7;Idaho,*Boise,43.6,-116.2;Montana,*Helena,46.6,-112;Wyoming,*Cheyenne,41.15,-104.8;Utah,*Salt Lake City,40.75,-111.9;Colorado,*Denver,39.75,-105;Arizona,*Phoenix,33.45,-112.1;New Mexico,*Santa Fe,35.7,-105.9`
interface City { land: string; city: string; capital: boolean; at: XY }
const read = (s: string): City[] => s.trim().split(/[;\n]/).map((l) => { const [land, city, n, e] = l.split(','); return { land, city: city.replace('*', ''), capital: city.startsWith('*'), at: [Number(e), Number(n)] } })
export const COUNTRY_CITIES = read(CITIES), US_CITIES = [...read(STATE_CITIES), ...['Alaska,*Juneau,0,0', 'Hawaii,*Honolulu,0,0'].flatMap(read)]
const isUs = (region: string) => region.startsWith('us-')

const cache = new Map<string, XY[][]>()
export const ringsIn = (region: string, id: string): XY[][] => { const k = `${region}/${id}`; if (!cache.has(k)) cache.set(k, ringsOf(FILES[region].shapes[id].d)); return cache.get(k)! }
/** The shape a place is in, or the one it's right beside: a harbor can fall just off a thinned coast. */
export function shapeAt(region: string, p: XY, slack = 7): string | null {
  const ids = Object.keys(FILES[region].shapes).filter((id) => FILES[region].shapes[id].d), inside = ids.filter((id) => within(p, ringsIn(region, id)))
  if (inside.length) return inside[0]
  const [near] = ids.map((id) => [id, toEdge(p, ringsIn(region, id))] as const).sort((a, b) => a[1] - b[1])
  return near[1] < slack ? near[0] : null
}
/** Every shape with a known city in it, by its country's name. */
const named = new Map<string, ReadonlyMap<string, string>>()
export function namesOn(region: string): ReadonlyMap<string, string> {
  if (named.has(region)) return named.get(region)!
  const { flat, wide, tall, shapes } = FILES[region], out = new Map<string, string>(), beside = new Map<string, string>()
  for (const c of isUs(region) ? US_CITIES : COUNTRY_CITIES) {
    // These two aren't where they'd be on the ground: they're drawn at the foot of the map, and Alaska is the bigger.
    if (c.land === 'Alaska' || c.land === 'Hawaii') { if (region === 'us-west') { const low = Object.entries(shapes).filter(([, s]) => s.tag && s.at![1] > tall * 0.7).sort((a, b) => size(region, b[0]) - size(region, a[0])); out.set(low[c.land === 'Alaska' ? 0 : 1][0], c.land) } continue }
    if (flat.kind === 'equal-area' && apart(c.at, flat.at) > 80) continue
    const p = lay(c.at, flat)
    if (p[0] < 0 || p[1] < 0 || p[0] > wide || p[1] > tall) continue
    const id = shapeAt(region, p)
    // On an island too small for this map. Each country asked about has a place that isn't (maps.test.ts).
    if (!id) continue
    // Just off a coast it's only a guess, for a shape no other city is in.
    if (!within(p, ringsIn(region, id))) { beside.set(id, c.land); continue }
    // Right on a border at this size, a city can't say which side is whose. Another one has to.
    if (!(shapes[id].deep! < 5) && Object.keys(shapes).filter((x) => shapes[x].d && toEdge(p, ringsIn(region, x)) < 2.5).length > 1) continue
    if (out.has(id) && out.get(id) !== c.land) throw new Error(`${region}: ${c.city} is in ${out.get(id)}`)
    out.set(id, c.land)
  }
  for (const [id, land] of beside) if (!out.has(id) && ![...out.values()].includes(land)) out.set(id, land)
  named.set(region, out)
  return out
}
const size = (region: string, id: string): number => ringsIn(region, id).reduce((n, r) => n + areaOf(r), 0)
const main = (region: string, id: string): Ring => ringsIn(region, id).reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a))
/** Whose each shape is, on any map: a neighbor's city may be off the edge of this one. */
let every: Record<'us' | 'world', Map<string, string>> | null = null
function known(us: boolean): ReadonlyMap<string, string> {
  if (!every) { every = { us: new Map(), world: new Map() }; for (const r of Object.keys(FILES)) if (r !== 'world') for (const [id, n] of namesOn(r)) { const to = every[isUs(r) ? 'us' : 'world']; if (to.has(id) && to.get(id) !== n) throw new Error(`${id} is ${n} and ${to.get(id)}`); to.set(id, n) } }
  return every[us ? 'us' : 'world']
}
const idOf = (us: boolean, name: string): string => { const got = [...known(us)].find(([, n]) => n === name); if (!got) throw new Error(`${name} isn’t on a map`); return got[0] }

/** The lines of an outline that are inside the frame, each once, whichever way it's drawn. */
const edges = new Map<string, Set<string>>()
function edgesOf(region: string, id: string): Set<string> {
  const k = `${region}/${id}`, { wide, tall } = FILES[region]
  if (!edges.has(k)) edges.set(k, new Set(ringsIn(region, id).flatMap((r) => r.flatMap((a, i) => { const b = r[(i + 1) % r.length], inside = [a, b].some(([x, y]) => x > 0 && y > 0 && x < wide && y < tall); return inside ? [[a.join(), b.join()].sort().join(' ')] : [] }))))
  return edges.get(k)!
}
export const touch = (region: string, a: string, b: string): boolean => { const x = edgesOf(region, b); return [...edgesOf(region, a)].some((e) => x.has(e)) }
/** On any map that has both. */
const meet = (states: boolean, a: string, b: string): boolean => {
  const x = idOf(states, a), y = idOf(states, b), on = Object.keys(FILES).filter((r) => r !== 'world' && isUs(r) === states && x in FILES[r].shapes && y in FILES[r].shapes)
  if (!on.length) throw new Error(`${a} and ${b} are on no map together`)
  return on.some((r) => touch(r, x, y))
}
/** With no way to the ocean but a river, or a lake. By hand. */
const DRY = new Set(('Luxembourg,Switzerland,Austria,Czechia,Slovakia,Hungary,Belarus,Serbia,North Macedonia,Moldova,Armenia,Azerbaijan,Kazakhstan,Uzbekistan,Turkmenistan,Kyrgyzstan,Tajikistan,Afghanistan,Nepal,Bhutan,Mongolia,Laos,Mali,Burkina Faso,Niger,Chad,Central African Republic,Rwanda,Burundi,South Sudan,Ethiopia,Uganda,Zambia,Malawi,Zimbabwe,Botswana,Lesotho,Eswatini,Bolivia,Paraguay,'
  + 'Vermont,Pennsylvania,West Virginia,Kentucky,Tennessee,Arkansas,Oklahoma,Ohio,Michigan,Indiana,Illinois,Wisconsin,Minnesota,Iowa,Missouri,North Dakota,South Dakota,Nebraska,Kansas,Nevada,Idaho,Montana,Wyoming,Utah,Colorado,Arizona,New Mexico').split(','))
export const dry = (name: string): boolean => DRY.has(name)

const plain = (s: string): string => { const t = s.replace(/^the (?=[A-Z])/i, ''); return t[0].toUpperCase() + t.slice(1) }
const map = (q: Printed) => { if (q.atlas?.t !== 'map') throw new Error('no map'); return q.atlas }
const ask = (q: Printed): string => q.all.split('\n').at(-1)!
const marked = (q: Printed): string => { const m = map(q), n = namesOn(m.region).get(m.mark!); if (!n) throw new Error(`nothing known on ${m.mark}`); return n }
const capitalOf = (region: string, land: string): string => (isUs(region) ? US_CITIES : COUNTRY_CITIES).find((c) => c.land === land && c.capital)!.city

/** Degrees back from a place on the map, by trying nearer and nearer. */
function back(p: XY, f: Flat): XY {
  let at: XY = [f.at[0], f.at[1]]
  for (let i = 0; i < 60; i++) {
    const [x, y] = lay(at, f), [ax, ay] = lay([at[0] + 0.01, at[1]], f), [bx, by] = lay([at[0], at[1] + 0.01], f), a = (ax - x) / 0.01, b = (bx - x) / 0.01, c = (ay - y) / 0.01, d = (by - y) / 0.01, k = a * d - b * c, dx = p[0] - x, dy = p[1] - y
    at = [at[0] + (d * dx - b * dy) / k * 0.7, at[1] + (a * dy - c * dx) / k * 0.7]
  }
  return at
}
const WAY: Readonly<Record<string, XY>> = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] }
/** Walk along the ground, a step at a time, until the shape underfoot is another one. */
function walk(region: string, from: string, way: string): string {
  const { flat, shapes } = FILES[region], [dx, dy] = WAY[way]
  let [x, y] = back(shapes[from].at!, flat)
  for (let i = 0; i < 4000; i++) {
    x += dx * 0.02; y += dy * 0.02
    const p = lay([x, y], flat)
    if (within(p, ringsIn(region, from))) continue
    const id = Object.keys(shapes).find((s) => s !== from && within(p, ringsIn(region, s)))
    if (id) return known(isUs(region)).get(id) ?? id
  }
  throw new Error(`${from} ${way}: nothing`)
}

const first: Checkers[string] = (q) => { const [, from, way] = /middle of (.+) and go straight (\w+)\./.exec(ask(q))!, m = map(q); return walk(m.region, idOf(isUs(m.region), plain(from)), way) }
const REGION: Checkers = {
  marked: (q) => marked(q),
  name: (q) => marked(q),
  number: (q) => { const want = plain(/Which number is on (.+)\?$/.exec(ask(q))![1]), m = map(q); return m.tags!.find(([id]) => namesOn(m.region).get(id) === want)![1] },
  capital: (q) => { const m = map(q), land = plain(/capital of (.+)\?$/.exec(ask(q))![1]); if (land !== marked(q)) throw new Error(land); return capitalOf(m.region, land) },
  touch: (q) => { const land = plain(/touch (.+)\?$/.exec(ask(q))![1]); if (land !== marked(q)) throw new Error(land); return q.options.filter((o) => meet(isUs(map(q).region), land, o)) },
  // “Bosnia and Herzegovina and Croatia”: the “and” that has a country on both sides.
  pair: (q) => { const us = isUs(map(q).region), all = [...known(us).values()], words = ask(q).replace(/ share a border\.$/, '').split(' and '), [a, b] = words.slice(1).map((_, i) => [words.slice(0, i + 1), words.slice(i + 1)].map((x) => plain(x.join(' and ')))).find((two) => two.every((x) => all.includes(x)))!; return meet(us, a, b) ? 'True' : 'False' },
  lines: (q) => {
    const m = map(q), off = q.options.filter((o) => {
      const t = /^(.+) touches (.+)\.$/.exec(o), c = /^(.+) is the capital of (.+)\.$/.exec(o), s = /^(.+) has (a|no) coast on the sea\.$/.exec(o)
      return t ? !meet(isUs(m.region), plain(t[1]), plain(t[2])) : c ? capitalOf(m.region, plain(c[2])) !== c[1] : dry(plain(s![1])) === (s![2] === 'a')
    })
    return off.length === 1 ? off[0] : off
  },
  // Along the map, by the middle of each one's biggest piece.
  order: (q) => { const m = map(q), down = /north to south/.test(ask(q)) ? 1 : 0; return q.options.map((o) => [o, middleOf(main(m.region, idOf(isUs(m.region), o)))[down]] as const).sort((a, b) => a[1] - b[1]).map(([o]) => o).join(' → ') },
}

/** A place on each continent, well inside, and some in the middle of each ocean. */
const INSIDE: readonly (readonly [string, XY])[] = [['Africa', [20, 5]], ['Antarctica', [20, -80]], ['Asia', [100, 35]], ['Oceania', [134, -25]], ['Europe', [20, 50]], ['North America', [-100, 45]], ['South America', [-58, -10]]]
const AT_SEA: readonly (readonly [string, XY])[] = [['the Pacific', [-150, 10]], ['the Pacific', [170, 5]], ['the Pacific', [-110, -30]], ['the Atlantic', [-40, 35]], ['the Atlantic', [-20, -20]], ['the Atlantic', [-30, 10]], ['the Indian Ocean', [75, -10]], ['the Indian Ocean', [85, -30]], ['the Arctic', [0, 85]], ['the Arctic', [170, 80]], ['the Southern Ocean', [30, -62]], ['the Southern Ocean', [-120, -63]], ['the Southern Ocean', [100, -61]]]
const flat = () => FILES.world.flat
const continentAt = (p: XY): string => { const id = shapeAt('world', lay(p, flat()), 40), got = INSIDE.find(([, at]) => shapeAt('world', lay(at, flat())) === id); if (!got) throw new Error(`no continent at ${p.join()}`); return got[0] }
const continent = (q: Printed): string => INSIDE.find(([, at]) => shapeAt('world', lay(at, flat())) === map(q).mark)![0]
const CONTINENTS: Checkers = {
  marked: continent, name: continent,
  ocean: (q) => { const want = /in (the .+)\?$/.exec(ask(q))![1]; return map(q).tags!.find(([id]) => { const p = back(FILES.world.shapes[id].at!, flat()); return [...AT_SEA].sort((a, b) => apart(p, a[1]) - apart(p, b[1]))[0][0] === want })![1] },
  'on-it': (q) => q.options.filter((o) => continentAt(COUNTRY_CITIES.find((c) => c.land === o)!.at) === continent(q)),
}

/** What the computer calls a country by its two letters, but for the few it names another way. */
const LETTERS = new Intl.DisplayNames(['en'], { type: 'region' }), OTHER: Readonly<Record<string, string>> = { mm: 'Myanmar' }
export const letters = (id: string): string => (OTHER[id] ?? LETTERS.of(id.toUpperCase())!).replace(/'/g, '’')
/** A color by its red, green and blue. */
export function hue(hex: string): string {
  const word: Readonly<Record<string, string>> = { red: '#f00', gold: '#fd0' }, h = (word[hex] ?? hex).slice(1), [r, g, b] = (h.length === 3 ? [...h].map((c) => c + c) : h.match(/../g)!).map((c) => parseInt(c, 16)), top = Math.max(r, g, b), low = Math.min(r, g, b)
  if (low > 230) return 'white'
  if (top < 30) return 'black'
  const turn = (top === r ? ((g - b) / (top - low) + 6) % 6 : top === g ? (b - r) / (top - low) + 2 : (r - g) / (top - low) + 4) * 60
  return top < 160 && turn > 8 && turn < 40 ? 'brown' : turn < 16 || turn > 330 ? 'red' : turn < 34 ? 'orange' : turn < 70 ? 'yellow' : turn < 175 ? 'green' : 'blue'
}
export const huesOf = (id: string): string[] => [...new Set([...(FLAG_FILE as Record<string, string>)[id].matchAll(/(?:fill|stroke)="(#[0-9a-f]{3,6}|red|gold)"/gi)].map((m) => hue(m[1].toLowerCase())))].sort()
const flagOf = (name: string): string => { const got = Object.keys(FLAG_FILE).find((id) => letters(id) === plain(name)); if (!got) throw new Error(`no flag ${name}`); return got }
const shown = (q: Printed): string => { if (q.atlas?.t !== 'flags') throw new Error('no flag'); return letters(q.atlas.show[0][0]) }
const FAMILY: Checkers = {
  whose: shown, name: shown,
  which: (q) => { const want = plain(/^Which one is (.+)’s? flag\?$/.exec(ask(q))![1]); return q.atlas!.t === 'flags' ? q.atlas!.show.find(([id]) => letters(id) === want)![1] : '' },
  color: (q) => { const c = /have (\w+)/.exec(ask(q))![1]; return q.options.filter((o) => huesOf(flagOf(/^(.+)’s? flag$/.exec(o)![1])).includes(c)) },
  lines: (q) => { const off = q.options.filter((o) => { const [, who, what] = /^(.+?)’s? flag has (.+) on it, and no other color\.$/.exec(o)!; return what.split(/, | and /).sort().join() !== huesOf(flagOf(who)).join() }); return off.length === 1 ? off[0] : off },
}

/** The same recipe makes every group's questions, so the same checker takes them apart, under each one's name. */
const each = (ids: string, checkers: Checkers): Checkers => Object.fromEntries(ids.split(' ').flatMap((id) => Object.entries(checkers).map(([k, f]) => [`map.${id}/${k}`, f])))
export const CHECK_MAPS: Checkers = {
  ...each('continents', CONTINENTS),
  ...each('west-europe middle-europe south-asia east-asia sahara west-africa central-africa east-africa southern-africa south-america us-northeast us-south us-midwest us-west', { ...REGION, first }),
  // Too few straight walks there come out the same from anywhere in the middle.
  ...each('north-europe southeast-europe west-asia arabia pacific central-america', REGION),
  ...each('flag-crosses flag-bands flag-sky', FAMILY),
}
