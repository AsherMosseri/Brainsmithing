// The countries and states the maps ask about: what each is called, every other
// name someone may type, its capital, and a line that says where it is by its
// shape or by what's next to it. Everything a line says can be seen on the map.
//
// Names are the ones each country has asked to be called in English, as the UN
// lists them, and in their short form: Czechia, Türkiye, Eswatini, Côte
// d’Ivoire. The older ones count when they're typed.

import LINKS from '../../../data/maps/links.json' with { type: 'json' }

export interface Place {
  id: string
  name: string
  /** As it stands in a sentence: "the Gambia". */
  said: string
  /** Every other way to type it. */
  also: readonly string[]
  /** Its capital and other spellings of it. Empty where there's more than one, where it's moving, or where it's argued over: no question asks for those. */
  capital: readonly string[]
  /** Where it is, as a sentence. */
  where: string
}

/** Name, "*" in front where it takes "the" | other names | capital and other spellings, or nothing | where it is. */
const COUNTRIES = `
is|Iceland||Reykjavík, Reykjavik|It’s the big island by itself in the north Atlantic, out west of Norway.
no|Norway||Oslo|It’s the long western edge of Scandinavia, cut by fjords, and it wraps over the top of Sweden.
se|Sweden||Stockholm|It’s the middle of Scandinavia, between Norway and the Baltic Sea.
fi|Finland||Helsinki|It’s across the Baltic’s northern arm from Sweden, with Russia all down its east side.
dk|Denmark||Copenhagen|It’s the thumb that sticks up from Germany toward Norway, and the islands beside it.
ee|Estonia||Tallinn|It’s the most northern of the three Baltic states, just across the water from Finland.
lv|Latvia||Riga|It’s the middle one of the three Baltic states, wrapped around a round gulf.
lt|Lithuania||Vilnius|It’s the most southern of the three Baltic states, the one that touches Poland.
ie|Ireland|Republic of Ireland, Eire, Éire|Dublin|It’s most of the island west of Great Britain. The northeast corner of that island is in the United Kingdom.
gb|*United Kingdom|UK, Great Britain, Britain, United Kingdom of Great Britain and Northern Ireland|London|It’s the big island northwest of France, and the northeast corner of the one beside it.
fr|France||Paris|It has six sides, more or less, with the Atlantic on one and the Mediterranean on another.
be|Belgium||Brussels|It’s between France and the Netherlands, with a short coast on the North Sea.
nl|*Netherlands|Holland, Kingdom of the Netherlands||It’s the low corner where Belgium, Germany and the North Sea meet.
lu|Luxembourg||Luxembourg, Luxembourg City|It’s the tiny one wedged in where Belgium, France and Germany meet.
de|Germany||Berlin|It’s in the middle of Europe, and touches nine countries, from Denmark down to Switzerland.
ch|Switzerland|||It’s the small one with no coast between France, Germany, Italy and Austria.
es|Spain||Madrid|It fills most of the square corner of Europe south of France.
pt|Portugal||Lisbon|It’s the strip along the Atlantic side of Spain, the only country it touches.
it|Italy||Rome|It’s the boot that kicks out into the Mediterranean.
at|Austria||Vienna|It’s the long one lying on its side, north of Italy and Slovenia and east of Switzerland.
si|Slovenia||Ljubljana|It’s the small one where Italy, Austria, Hungary and Croatia meet, with a scrap of coast.
cz|Czechia|Czech Republic|Prague|It pokes west into Germany, with Poland above it and Austria below.
sk|Slovakia|Slovak Republic|Bratislava|It’s the one between Poland and Hungary, east of Czechia.
hu|Hungary||Budapest|It’s in the middle of seven countries, below Slovakia and east of Austria.
pl|Poland||Warsaw|It’s the big square one between Germany and Belarus, on the Baltic Sea.
by|Belarus|Byelorussia|Minsk|It’s the one with no coast between Poland and Russia, north of Ukraine.
ua|Ukraine||Kyiv, Kiev|It’s the big one north of the Black Sea, between Poland and Russia.
ru|Russia|Russian Federation|Moscow|It’s the biggest country in the world, from the Baltic Sea all the way to the Pacific.
hr|Croatia||Zagreb|It’s bent like a boomerang around Bosnia and Herzegovina, with a long coast.
ba|Bosnia and Herzegovina|Bosnia, Bosnia & Herzegovina, Bosnia Herzegovina, Bosnia-Hercegovina, Bosnia and Hercegovina|Sarajevo|It’s the one shaped like a heart in the bend of Croatia.
rs|Serbia||Belgrade|It has no coast, and lies between Romania and Bosnia and Herzegovina, south of Hungary.
me|Montenegro||Podgorica|It’s the small one on the coast between Bosnia and Herzegovina and Albania.
al|Albania||Tirana|It’s on the coast north of Greece, across from the heel of Italy’s boot.
mk|North Macedonia|Macedonia, Republic of North Macedonia|Skopje|It’s the small one with no coast right above Greece, between Albania and Bulgaria.
gr|Greece||Athens|It’s the ragged southeast end of Europe, with hundreds of islands.
bg|Bulgaria||Sofia|It’s on the Black Sea, below Romania and above Greece.
ro|Romania||Bucharest|It’s the big round one on the Black Sea, above Bulgaria.
md|Moldova|Republic of Moldova, Moldavia|Chișinău, Chisinau, Kishinev|It’s the slim one squeezed between Romania and Ukraine.
tr|Türkiye|Turkey, Turkiye|Ankara|It’s the wide block between the Black Sea and the Mediterranean, with one corner in Europe.
ge|Georgia|Republic of Georgia|Tbilisi|It’s at the east end of the Black Sea, just below Russia.
am|Armenia||Yerevan|It’s the small one with no coast between Türkiye and Azerbaijan, south of Georgia.
az|Azerbaijan||Baku|It’s on the west shore of the Caspian Sea, above Iran.
sy|Syria|Syrian Arab Republic|Damascus|It’s right below Türkiye, with a short coast on the Mediterranean.
lb|Lebanon||Beirut|It’s the small one on the coast with Syria on two sides.
il|Israel|||It’s the thin one at the southeast corner of the Mediterranean, between Egypt and Jordan.
jo|Jordan||Amman|It’s east of Israel, with one arm that reaches out to Iraq.
cy|Cyprus|||It’s the island in the corner of the Mediterranean, south of Türkiye.
iq|Iraq||Baghdad|It’s between Syria and Iran, and squeezes down to a very short coast on the Gulf.
ir|Iran|Persia, Islamic Republic of Iran|Tehran|It’s the big one between the Caspian Sea and the Gulf, east of Iraq.
kw|Kuwait||Kuwait City, Kuwait|It’s the small corner at the top of the Gulf, between Iraq and Saudi Arabia.
sa|Saudi Arabia|Saudi, KSA, Kingdom of Saudi Arabia|Riyadh|It fills most of the Arabian Peninsula, from the Red Sea to the Gulf.
bh|Bahrain||Manama|It’s the tiny island in the Gulf between Saudi Arabia and Qatar.
qa|Qatar||Doha|It’s the thumb that sticks up into the Gulf from Saudi Arabia.
ae|*United Arab Emirates|UAE, Emirates|Abu Dhabi|It’s on the south shore of the Gulf, between Saudi Arabia and Oman.
om|Oman||Muscat|It’s the eastern corner of the Arabian Peninsula, with one tip cut off from the rest.
ye|Yemen|||It’s the southwest corner of the Arabian Peninsula, below Saudi Arabia.
kz|Kazakhstan||Astana, Nur-Sultan|It’s the huge one right below Russia, from the Caspian Sea to China.
uz|Uzbekistan||Tashkent|It’s the middle one of Central Asia’s five, and touches all the rest.
tm|Turkmenistan||Ashgabat, Ashkhabad|It’s on the east shore of the Caspian Sea, above Iran and Afghanistan.
kg|Kyrgyzstan|Kirghizia, Kyrgyz Republic|Bishkek|It’s in the mountains between Kazakhstan and China.
tj|Tajikistan||Dushanbe|It’s in the mountains right above Afghanistan, below Kyrgyzstan.
af|Afghanistan||Kabul|It has no coast, and lies between Iran and Pakistan.
pk|Pakistan||Islamabad|It’s west of India, and runs from the mountains down to the Arabian Sea.
in|India||New Delhi|It’s the great triangle that points down into the Indian Ocean.
np|Nepal||Kathmandu, Katmandu|It’s the slanted strip along the Himalaya, between India and China.
bt|Bhutan||Thimphu, Thimbu|It’s the small one in the Himalaya east of Nepal, between India and China.
bd|Bangladesh||Dhaka, Dacca|It’s at the top of the Bay of Bengal, with India around nearly all of it.
lk|Sri Lanka|Ceylon||It’s the island like a teardrop off the southern tip of India.
cn|China|People’s Republic of China, PRC|Beijing, Peking|It’s the giant with Mongolia above it and Vietnam below.
mn|Mongolia||Ulaanbaatar, Ulan Bator|It’s the big one with no coast between Russia and China.
kp|North Korea|DPRK, Democratic People’s Republic of Korea|Pyongyang|It’s the top half of the peninsula that hangs down from China toward Japan.
kr|South Korea|Republic of Korea, ROK|Seoul|It’s the bottom half of the peninsula between China and Japan.
jp|Japan||Tokyo|It’s the curve of islands off the east side of Asia.
vn|Vietnam|Viet Nam|Hanoi|It’s the long S down the coast, from China to the southern tip.
la|Laos|Lao PDR, Lao People’s Democratic Republic|Vientiane|It’s the one with no coast between Vietnam and Thailand.
kh|Cambodia|Kampuchea|Phnom Penh|It’s the round one tucked between Thailand and the south of Vietnam.
th|Thailand|Siam|Bangkok|It’s between Myanmar and Cambodia, with a long tail that runs down toward Malaysia.
mm|Myanmar|Burma|Naypyidaw, Nay Pyi Taw, Naypyitaw|It’s between Bangladesh and Thailand, with a long coast on the Bay of Bengal.
my|Malaysia||Kuala Lumpur|It’s in two pieces: the end of the mainland’s long tail, and the north side of Borneo.
sg|Singapore||Singapore, Singapore City|It’s the dot at the very tip of the mainland, right below Malaysia.
bn|Brunei|Brunei Darussalam|Bandar Seri Begawan|It’s the small one on the north coast of Borneo, with Malaysia around it.
id|Indonesia|||It’s the long chain of islands on both sides of the equator, from Sumatra to half of New Guinea.
ph|*Philippines||Manila|It’s the cluster of islands north of Borneo, across the sea from Vietnam.
tl|Timor-Leste|East Timor|Dili|It’s the eastern half of a small island between Indonesia and Australia.
pg|Papua New Guinea|PNG|Port Moresby|It’s the eastern half of the big island just above Australia.
au|Australia||Canberra|It’s the one that’s nearly a whole continent.
nz|New Zealand|Aotearoa|Wellington|It’s the two long islands southeast of Australia.
fj|Fiji||Suva|It’s the most eastern one here, at the edge of the map, north of New Zealand.
sb|*Solomon Islands|Solomons|Honiara|It’s the double row of islands just east of Papua New Guinea.
vu|Vanuatu||Port Vila|It’s the small chain between the Solomon Islands and Fiji.
ma|Morocco||Rabat|It’s the northwest corner of Africa, right across from Spain.
dz|Algeria||Algiers|It’s the biggest one here, between Morocco and Libya.
tn|Tunisia||Tunis|It’s the small wedge between Algeria and Libya that points at Italy.
ly|Libya||Tripoli|It’s on the Mediterranean, between Algeria and Egypt.
eg|Egypt||Cairo|It’s the northeast corner of Africa, with nearly straight borders on two sides.
mr|Mauritania||Nouakchott|It’s on the Atlantic, above Senegal and west of Mali.
ml|Mali||Bamako|It’s shaped a bit like a butterfly, with no coast, just below Algeria.
bf|Burkina Faso|Upper Volta, Burkina|Ouagadougou|It’s tucked in under the bend of Mali, above Ghana.
ne|Niger||Niamey|It’s the one with no coast below Algeria and Libya, and above Nigeria.
td|Chad||N’Djamena, NDjamena|It’s right below Libya, between Niger and Sudan.
sn|Senegal||Dakar|It’s the most western bit of Africa’s mainland, and it wraps around the Gambia.
gm|*Gambia||Banjul|It’s the finger along a river, with Senegal on every side but the sea.
gw|Guinea-Bissau||Bissau|It’s the small one on the coast between Senegal and Guinea.
gn|Guinea||Conakry|It curves like a hook around the top of Sierra Leone.
sl|Sierra Leone||Freetown|It’s the round one on the coast between Guinea and Liberia.
lr|Liberia||Monrovia|It’s on the corner where the coast turns east, between Sierra Leone and Côte d’Ivoire.
ci|Côte d’Ivoire|Cote d’Ivoire, Ivory Coast, Cote d Ivoire||It’s the big square one on the south coast of West Africa, between Liberia and Ghana.
gh|Ghana||Accra|It’s on the south coast of West Africa, between Côte d’Ivoire and Togo.
tg|Togo||Lomé, Lome|It’s the thinnest strip on the south coast of West Africa, between Ghana and Benin.
bj|Benin|Dahomey||It’s the strip next to Nigeria, wider at the top, east of Togo.
ng|Nigeria||Abuja|It’s in the corner of the Gulf of Guinea, west of Cameroon.
cm|Cameroon||Yaoundé, Yaounde|It’s the triangle in the bend of the coast, east of Nigeria.
cf|*Central African Republic|CAR|Bangui|It’s just what its name says, with no coast, above the two Congos.
gq|Equatorial Guinea|||It’s the tiny square between Cameroon and Gabon, and an island besides.
ga|Gabon||Libreville|It’s on the equator and the coast, west of the Republic of the Congo.
cg|*Republic of the Congo|Congo, Congo-Brazzaville, Congo Republic, Republic of Congo|Brazzaville|It’s the smaller of the two Congos, the one next to Gabon.
cd|*Democratic Republic of the Congo|DRC, DR Congo, Congo-Kinshasa, Zaire, Democratic Republic of Congo, DR of Congo, DR of the Congo|Kinshasa|It’s the giant in the middle of Africa, with one thin arm out to the Atlantic.
st|São Tomé and Príncipe|Sao Tome and Principe, São Tomé, Sao Tome, Sao Tome & Principe, São Tomé & Príncipe|São Tomé, Sao Tome|It’s the pair of tiny islands in the Gulf of Guinea, west of Gabon.
rw|Rwanda||Kigali|It’s the upper one of the two small ones on the east side of the big Congo.
bi|Burundi|||It’s the lower one of the two small ones on the east side of the big Congo.
sd|Sudan||Khartoum|It’s the big one right below Egypt, on the Red Sea.
ss|South Sudan||Juba|It has no coast, and lies between Sudan and Uganda.
er|Eritrea||Asmara|It’s the thin one along the Red Sea, above Ethiopia.
dj|Djibouti||Djibouti, Djibouti City|It’s the tiny one where the Red Sea meets the Gulf of Aden, across from Yemen.
et|Ethiopia|Abyssinia|Addis Ababa, Addis Abeba|It’s the big one with no coast in the middle of the Horn of Africa.
so|Somalia||Mogadishu|It’s the point of the Horn of Africa, on the Indian Ocean.
ke|Kenya||Nairobi|It’s on the coast between Somalia and Tanzania, and the equator runs through it.
ug|Uganda||Kampala|It has no coast, and lies between Kenya and the big Congo.
tz|Tanzania|||It’s on the coast between Kenya and Mozambique.
ao|Angola||Luanda|It’s the big square one on the Atlantic, above Namibia.
zm|Zambia||Lusaka|It has no coast, is pinched in the middle, and lies east of Angola.
mw|Malawi||Lilongwe|It’s the thin one along a long lake, between Zambia and Mozambique.
mz|Mozambique||Maputo|It’s the tall Y on the Indian Ocean, across from Madagascar.
zw|Zimbabwe|Rhodesia|Harare|It has no coast, and lies between Zambia and South Africa.
bw|Botswana||Gaborone|It’s in the middle with no coast, right above South Africa and west of Zimbabwe.
na|Namibia||Windhoek|It’s on the Atlantic above South Africa, with a thin arm that points east.
za|South Africa|||It’s the whole southern tip, from one ocean to the other.
ls|Lesotho||Maseru|It’s the small one with South Africa all the way around it.
sz|Eswatini|Swaziland||It’s the small one between South Africa and the south end of Mozambique.
mg|Madagascar||Antananarivo, Tananarive|It’s the big island off the east coast, across from Mozambique.
mx|Mexico|México|Mexico City, Ciudad de México|It’s the wide end of the land bridge, up against the United States.
gt|Guatemala||Guatemala City, Guatemala|It’s the first big one below Mexico, west of Belize and Honduras.
bz|Belize||Belmopan|It’s the small one on the Caribbean beside Guatemala, below Mexico.
sv|El Salvador||San Salvador|It’s the smallest one on the bridge, on the Pacific side only.
hn|Honduras||Tegucigalpa|It has the long north coast on the Caribbean, above Nicaragua.
ni|Nicaragua||Managua|It’s the triangle between Honduras and Costa Rica.
cr|Costa Rica||San José, San Jose|It’s the narrow one between Nicaragua and Panama.
pa|Panama||Panama City, Panama|It’s the thin S that joins the bridge to South America.
cu|Cuba||Havana|It’s the longest island, south of Florida.
jm|Jamaica||Kingston|It’s the small island right below the east end of Cuba.
ht|Haiti||Port-au-Prince|It’s the western third of the island east of Cuba.
do|*Dominican Republic||Santo Domingo|It’s the eastern two thirds of the island it shares with Haiti.
co|Colombia||Bogotá, Bogota|It’s the corner of South America by Panama, with a coast on both the Pacific and the Caribbean.
ve|Venezuela||Caracas|It’s in the middle of the north coast, between Colombia and Guyana.
gy|Guyana||Georgetown|It’s on the north coast between Venezuela and Suriname.
sr|Suriname|Surinam|Paramaribo|It’s the small one on the north coast just east of Guyana.
ec|Ecuador||Quito|It’s the small one on the Pacific where the equator crosses, as its name says.
pe|Peru||Lima|It’s on the Pacific between Ecuador and Chile.
br|Brazil||Brasília, Brasilia|It’s nearly half the continent, and touches all but two of the other countries.
bo|Bolivia|||It’s the bigger of the two with no coast, between Peru and Brazil.
py|Paraguay||Asunción, Asuncion|It’s the smaller of the two with no coast, between Bolivia and Argentina.
uy|Uruguay||Montevideo|It’s the small one on the Atlantic wedged between Brazil and Argentina.
ar|Argentina||Buenos Aires|It’s the long one on the Atlantic side of the southern half.
cl|Chile||Santiago|It’s the ribbon down the Pacific side, next to Argentina.
ca|Canada||Ottawa|It’s the top of North America, right above the United States.
us|*United States|USA, US, United States of America, America|Washington, D.C., Washington|It’s between Canada and Mexico.`

/** Name | capital | where it is. A state's two letters count too, when they're typed. */
const STATES = `
me|Maine|Augusta|It’s the northeast corner, and the only one of the 50 that touches just one other state.
nh|New Hampshire|Concord|It’s wide at the bottom and thin at the top, between Vermont and Maine.
vt|Vermont|Montpelier|It’s wide at the top and thin at the bottom, like a V, next to New York.
ma|Massachusetts|Boston|It’s the one with the arm that curls out into the Atlantic.
ri|Rhode Island|Providence|It’s the smallest, tucked in by the sea between Connecticut and Massachusetts.
ct|Connecticut|Hartford|It’s the small rectangle right below Massachusetts.
ny|New York|Albany|It’s the big one from Lake Erie to the Atlantic, with a long island at its foot.
nj|New Jersey|Trenton|It’s on the ocean between New York and Delaware, east of Pennsylvania.
pa|Pennsylvania|Harrisburg|It’s the wide rectangle right below New York.
de|Delaware|Dover|It’s the thin one on the ocean side of the same peninsula as part of Maryland.
md|Maryland|Annapolis|It’s the ragged one split nearly in two by a bay, right below Pennsylvania.
va|Virginia|Richmond|It’s the triangle on its side, above North Carolina.
wv|West Virginia|Charleston|It’s the one with two handles, one up and one to the east, right beside Virginia.
nc|North Carolina|Raleigh|It’s the long one on the coast right below Virginia.
sc|South Carolina|Columbia|It’s the triangle on the coast between North Carolina and Georgia.
ga|Georgia|Atlanta|It’s right above Florida, east of Alabama.
fl|Florida|Tallahassee|It’s the long peninsula, with a panhandle that runs along under Alabama.
ky|Kentucky|Frankfort|It’s the lumpy one right on top of Tennessee.
tn|Tennessee|Nashville|It’s the long flat one that touches eight others, below Kentucky.
al|Alabama|Montgomery|It’s between Mississippi and Georgia, with a little foot on the Gulf.
ms|Mississippi|Jackson|It’s between Louisiana and Alabama, on the east side of the river it’s named for.
ar|Arkansas|Little Rock|It’s the square one right above Louisiana.
la|Louisiana|Baton Rouge|It’s the L where the big river runs out into the Gulf.
ok|Oklahoma|Oklahoma City|It’s the pan with a long handle that points west, on top of Texas.
tx|Texas|Austin|It’s the huge one on the border with Mexico, below Oklahoma.
oh|Ohio|Columbus|It’s below Lake Erie, between Indiana and Pennsylvania.
mi|Michigan|Lansing|It’s in two pieces, and the lower one is a mitten.
in|Indiana|Indianapolis|It’s the tall one between Illinois and Ohio.
il|Illinois|Springfield|It’s the tall one between Indiana and the Mississippi River, with a corner on Lake Michigan.
wi|Wisconsin|Madison|It’s on the west shore of Lake Michigan, right above Illinois.
mn|Minnesota|Saint Paul, St. Paul|It’s below Canada, with a little bump on top, between Wisconsin and the Dakotas.
ia|Iowa|Des Moines|It’s the one between two big rivers, below Minnesota and above Missouri.
mo|Missouri|Jefferson City|It’s right below Iowa, with a small boot heel at its southeast corner.
nd|North Dakota|Bismarck|It’s the rectangle that touches Canada, west of Minnesota.
sd|South Dakota|Pierre|It’s the rectangle between North Dakota and Nebraska.
ne|Nebraska|Lincoln|It’s the one with a panhandle at its west end, right above Kansas.
ks|Kansas|Topeka|It’s the rectangle with one corner nibbled off, between Nebraska and Oklahoma.
wa|Washington|Olympia|It’s the northwest corner of the 48 states that touch each other.
or|Oregon|Salem|It’s on the Pacific between Washington and California.
ca|California|Sacramento|It’s the long bent one down the Pacific, as far as Mexico.
nv|Nevada|Carson City|It’s the one with a point at the bottom, right beside California.
id|Idaho|Boise|It has a tall thin chimney that reaches up to Canada, east of Washington and Oregon.
mt|Montana|Helena|It’s the wide one along the Canadian border, east of Idaho’s chimney.
wy|Wyoming|Cheyenne|It’s a plain rectangle, right below Montana.
ut|Utah|Salt Lake City|It’s a rectangle with a notch out of its top right corner, east of Nevada.
co|Colorado|Denver|It’s a plain rectangle, right below Wyoming, with Utah on its west side.
az|Arizona|Phoenix|It’s right below Utah, between California and New Mexico.
nm|New Mexico|Santa Fe|It’s right below Colorado, between Arizona and Texas.
ak|Alaska|Juneau|It’s far up past Canada. Here it’s in a box, about a third as wide and as tall as it should be.
hi|Hawaii|Honolulu|It’s the row of islands far out in the Pacific. Here it’s in a box.`

const split = (s: string) => s.split(', ').filter(Boolean)
const rows = (s: string) => s.trim().split('\n').map((l) => l.split('|'))
const byId = (list: readonly Place[]): ReadonlyMap<string, Place> => new Map(list.map((p) => [p.id, p]))
export const COUNTRY = byId(rows(COUNTRIES).map(([id, name, also, capital, where]) => { const plain = name.replace('*', ''); return { id, name: plain, said: name.replace('*', 'the '), also: split(also), capital: id === 'us' ? ['Washington, D.C.', 'Washington DC', 'Washington'] : split(capital), where } }))
export const STATE = byId(rows(STATES).map(([id, name, capital, where]) => ({ id, name, said: name, also: [id.toUpperCase(), ...(id === 'hi' ? ['Hawaiʻi'] : [])], capital: split(capital), where })))

/** What someone may well type that's close, or only a part, and what's said to it: under a country's letters for its name, and with "capital" after them for that. Never looked up for a state: Indiana has India's letters. */
export const NUDGES: Readonly<Record<string, readonly (readonly [typed: string, say: string])[]>> = {
  gb: ['England', 'Scotland', 'Wales', 'Northern Ireland'].map((x) => [x, `${x} is one part of it. Type the name of the whole country.`]),
  kp: [['Korea', 'There are two of those. Say which.']], kr: [['Korea', 'There are two of those. Say which.']],
  cd: [['Congo', 'There are two of those. Say which.']],
  tl: [['Timor', 'That’s the whole island. Type the name of the country on its eastern half.']],
  do: [['Hispaniola', 'That’s the whole island. Two countries share it.']], ht: [['Hispaniola', 'That’s the whole island. Two countries share it.']],
  'in capital': [['Delhi', 'Close. The capital is the part of it called New Delhi.']],
  'my capital': [['Putrajaya', 'Many government offices are there, but the capital is another city.']],
  'mm capital': ['Yangon', 'Rangoon'].map((x) => [x, 'It used to be the capital, and it’s still the biggest city.']),
}

export type Way = 'north' | 'east' | 'south' | 'west'
/** Who touches whom by land, and whether there's water at an edge, from the atlas (scripts/maps.ts). `at` is its middle, in degrees. `next` is what's entered first from there, going straight, where that doesn't hang on a hair. */
interface Link { touch: readonly string[]; water: boolean; at: readonly number[]; next?: Readonly<Partial<Record<Way, string>>> }
const { countries, states } = LINKS as unknown as { countries: Readonly<Record<string, Link>>; states: Readonly<Record<string, Link>> }

/**
 * Pairs no question may turn on: a border that's only there through ground
 * that's argued over, a bit of land far from the rest of a country, or one so
 * short that maps don't agree. Where two countries argue over where their
 * border runs, but touch whoever is right, as India and China do, it's fair to
 * say that they touch. Then the ones with only a bridge between them.
 */
const UNSURE = 'pk-cn in-af ma-mr rs-al so-dj fr-br fr-sr fr-nl es-ma es-gb gb-cy bw-zm na-zw cu-us ca-gl my-sg bh-sa dk-se'.split(' ')
/** States that meet at a corner and nowhere else, and ones whose border is all out on the water: some lists count them and some don't. */
const UNSURE_STATES = 'nm-ut az-co il-mi mi-mn ny-ri'.split(' ')
const bothWays = (pairs: readonly string[]): ReadonlySet<string> => new Set(pairs.flatMap((p) => [p, p.split('-').reverse().join('-')]))
const unsure = bothWays(UNSURE), unsureStates = bothWays(UNSURE_STATES)
/** Ones with a border the atlas doesn't draw, here or far from home, so that a list of who they touch is never called all of it. */
const MORE_BORDERS = 'bw zm fr nl es gb ma af in'.split(' ')
/** The ones where that border is on their own map. */
const HERE = ['bw', 'zm', 'es']
/** Ground on the map that no question names (UNSETTLED in scripts/map-lists.ts), and two cities that are part of China. */
const UNNAMED = /^(x.*|eh|ps|tw|hk|mo)$/
/** Too small to see here. They're said as neighbors, so what's said is true, and never asked about. */
const SPECKS: Readonly<Record<string, string>> = { ad: 'Andorra', mc: 'Monaco', sm: 'San Marino', va: 'Vatican City', li: 'Liechtenstein' }
/** Its only water is the Caspian Sea, which no ship leaves for the ocean, except by river. No question asks whether that's a coast. */
const CASPIAN = ['kz', 'tm', 'az']

export interface Land {
  place: (id: string) => Place
  /** The ones it surely touches. */
  touches: (id: string) => readonly string[]
  /** The same by name, in the order of the alphabet, with the ones too small to see. */
  neighbors: (id: string) => readonly string[]
  /** Surely no border at all. */
  apart: (a: string, b: string) => boolean
  /** Whether that's all of them, by anyone's list. */
  whole: (id: string) => boolean
  /** Whether its map shows it touching something that isn't named. */
  others: (id: string) => boolean
  coast: (id: string) => boolean
  /** On the Caspian and nothing else. */
  caspian: (id: string) => boolean
  at: (id: string) => readonly number[]
  next: (id: string, way: Way) => string | undefined
}
const landOf = (links: Readonly<Record<string, Link>>, names: ReadonlyMap<string, Place>, sure: (a: string, b: string) => boolean, specks: Readonly<Record<string, string>> = {}): Land => ({
  place: (id) => { const p = names.get(id); if (!p) throw new Error(`no ${id}`); return p },
  touches: (id) => links[id].touch.filter((x) => sure(id, x) && !(x in specks)),
  neighbors: (id) => links[id].touch.filter((x) => sure(id, x)).map((x) => specks[x] ?? names.get(x)!.said).sort((a, b) => a.replace('the ', '').localeCompare(b.replace('the ', ''), 'en')),
  apart: (a, b) => a !== b && !links[a].touch.includes(b) && sure(a, b),
  whole: (id) => links[id].touch.every((x) => sure(id, x)) && !MORE_BORDERS.includes(id),
  others: (id) => links[id].touch.some((x) => !sure(id, x)) || HERE.includes(id),
  coast: (id) => links[id].water && !CASPIAN.includes(id),
  caspian: (id) => CASPIAN.includes(id),
  at: (id) => links[id].at,
  next: (id, way) => links[id].next?.[way],
})
export const WORLD = landOf(countries, COUNTRY, (a, b) => !unsure.has(`${a}-${b}`) && !UNNAMED.test(a) && !UNNAMED.test(b), SPECKS)
/** The ones on the ocean or the Gulf. The Great Lakes are water too, and aren't the sea. */
const SEA = 'me nh ma ri ct ny nj de md va nc sc ga fl al ms la tx ca or wa ak hi'.split(' ')
/** The District of Columbia isn't a state. */
export const STATES_LAND: Land = { ...landOf(states, STATE, (a, b) => !unsureStates.has(`${a}-${b}`) && a !== 'dc' && b !== 'dc'), whole: (id) => !['il', 'mi', 'mn', 'ny', 'ri'].includes(id), others: () => false, caspian: () => false, coast: (id) => SEA.includes(id) }
