// Asia and the Pacific, in five pieces.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'

export const ASIA: Unit = { title: 'Asia and the Pacific', skills: [
  regionSkill({
    id: 'map.west-asia', title: 'Around Türkiye', region: 'west-asia', of: 'the lands around Türkiye', ids: 'tr ge am az sy lb il jo cy'.split(' '), way: ['down'], facts: 'ne names turkiye istanbul caboverde palestine cyprus own',
    idea: 'Türkiye is a bridge between two seas. At its east end are three small ones: Georgia on the Black Sea, Azerbaijan on the Caspian, and Armenia below, with no coast. Under Türkiye, go down the end of the Mediterranean: Syria, Lebanon, Israel. Jordan is behind Israel, and Cyprus is the island out in front.',
    hint: 'Three at the east end of Türkiye. Then down the coast: Syria, Lebanon, Israel.',
    notes: ['Many here are marked by a pin, since parts of their borders are argued over.', 'The West Bank and Gaza, beside Israel, are the Palestinian territories. Most countries call Palestine a country. The US and some others don’t.', 'The line across Cyprus is there because its north is run apart from the rest. Only Türkiye calls that part a country.'],
    items: `
@order down-coast ne
? You sail down the east end of the Mediterranean, from north to south. Put the coasts in the order you pass them.
+ Türkiye
+ Syria
+ Lebanon
+ Israel
> Keep going and the coast turns west, to Egypt.
@sure two-continents istanbul
? One city can be on two continents.
= true
> Istanbul is. A strait called the Bosporus runs through it, with Europe on one side and Asia on the other.
@all turkey-name turkiye names
? Which of these are names the UN has been asked to use, in place of an older one?
= Türkiye, for Turkey
= Cabo Verde, for Cape Verde
= Eswatini, for Swaziland
- Persia, for Iran ~ That went the other way. Persia is the older name.
> A country can ask to be called something else. Türkiye asked in 2022. You can type the older names here too.`,
  }),
  regionSkill({
    id: 'map.arabia', title: 'Arabia and the Gulf', region: 'arabia', of: 'Arabia and the Gulf', ids: 'iq ir kw sa bh qa ae om ye'.split(' '), way: ['across', 'down'], facts: 'ne names hormuz gulfname own',
    idea: 'Saudi Arabia fills most of a peninsula the shape of a boot. Yemen is its southwest corner, and Oman its southeast. Up the Gulf side are four small ones: the United Arab Emirates, the thumb of Qatar, the island of Bahrain, and Kuwait in the corner. Iran is across the Gulf, and Iraq closes off the top.',
    hint: 'Saudi Arabia is the middle. Go around its edge.',
    notes: ['Oman has a second piece, a tip at the mouth of the Gulf.', 'Iraq has only a very short coast, squeezed between Kuwait and Iran.', 'The Gulf here is the Persian Gulf. Many Arab countries call it the Arabian Gulf.'],
    items: `
@order gulf-side ne
? Go down the west shore of the Gulf from its top corner. Put these in the order you come to them.
+ Kuwait
+ Bahrain
+ Qatar
+ The United Arab Emirates
> Kuwait is in the corner. Bahrain is just before the thumb, which is Qatar, and the Emirates come after.
@sure narrow hormuz
? In 2024, about a fifth of the oil and fuel the world used went by ship through a strait between Iran and Oman.
= true
> It’s the Strait of Hormuz, the only way by sea out of the Gulf. That’s why it’s in the news so often.
@all saudi-touch ne
? Which of these touch Saudi Arabia by land?
= Jordan
= Kuwait
= Qatar
- Iran ~ The Gulf is in between.
- Syria ~ Jordan and Iraq are in between.
> Qatar is a thumb that sticks out of it, so the only land border Qatar has is this one.`,
  }),
  regionSkill({
    id: 'map.south-asia', title: 'From Kazakhstan to Sri Lanka', region: 'south-asia', of: 'Central and South Asia', ids: 'kz uz tm kg tj af pk in np bt bd lk'.split(' '), way: ['across', 'down'], facts: 'ne stan bangladesh doubly kashmir own',
    idea: 'The mountains cut this map in two. North of them are five countries that were part of the Soviet Union. South of them is India’s big triangle, with its neighbors around the edge.',
    hint: 'Split it at the mountains: five in the north, the rest around India.',
    notes: ['North: Kazakhstan is the huge one, Uzbekistan the middle, and Turkmenistan is by the Caspian.', 'Kyrgyzstan and Tajikistan are up in the mountains, K above T.', 'West of India are Pakistan and then Afghanistan. Nepal and Bhutan are on top.', 'Bangladesh is tucked into India’s side, and Sri Lanka is off the tip.', 'Seven names here end in “stan”. It comes from Persian, and means a place or a land.', 'India and Pakistan are marked by a pin, since both claim all of Kashmir.'],
    items: `
@sure doubly doubly ne
? To get from Uzbekistan to an ocean by land, you have to cross at least two borders.
= true
> It has no coast on an ocean, and neither has any of its neighbors. Liechtenstein is the only other country like that.
@sure east-pakistan bangladesh
? Bangladesh was once part of Pakistan, though all of India is in between.
= true
> Until 1971 it was East Pakistan, about 1,600 kilometers from the rest. It won its independence in a war that year.
@all kazakh-touch ne
? Which of these touch Kazakhstan?
= Uzbekistan
= Kyrgyzstan
- Tajikistan ~ Kyrgyzstan and Uzbekistan are in between.
- Afghanistan ~ It’s farther south, past three of the others.
- Mongolia ~ They come very close, but Russia and China meet in between.
> It’s the biggest country in the world with no coast on an ocean, and it touches five others.`,
  }),
  regionSkill({
    id: 'map.east-asia', title: 'East and Southeast Asia', region: 'east-asia', of: 'East and Southeast Asia', ids: 'cn mn kp kr jp vn la kh th mm'.split(' '), way: ['across', 'down'], facts: 'ne names mekong korea burma taiwan own',
    idea: 'China is the middle. Mongolia sits on top of it. The two Koreas hang off its east side, and Japan curves around outside them. Below China, five countries share one big peninsula. Across it, from west to east, are Myanmar, Thailand, Laos and Vietnam. Cambodia is the round one at the bottom.',
    hint: 'Below China, from west to east: Myanmar, Thailand, Laos, Vietnam.',
    notes: ['Vietnam is the S along the coast. Laos is right behind it, with no coast.', 'Thailand has a long tail that runs down to Malaysia.', 'China is marked by a pin. Taiwan, the island off its coast, runs itself, and China says it’s part of China.'],
    items: `
@order mekong mekong ne
The Mekong runs from China to the sea in the south.
? Put these in the order the river comes to them.
+ China
+ Laos
+ Cambodia
+ Vietnam
> It’s the border between Laos and Myanmar and then Laos and Thailand for long stretches. It runs out into the sea in the south of Vietnam.
@sure korea-line korea
? Korea was first cut in two, along a line of latitude, at the end of World War II.
= true
> In 1945 Soviet troops took the north and American ones the south, with the 38th parallel between. After the Korean War the line changed a little.
@wrong names-east names burma
? One of these is wrong. Which?
- Myanmar used to be called Burma. ~ Right. Its government changed the English name in 1989, and some people and countries still say Burma.
= Laos used to be called Siam.
- Thailand used to be called Siam. ~ Right. It took its new name in 1939.
- The UN writes “Viet Nam” as two words. ~ Right. Most newspapers write it as one.
> Siam was Thailand, the land across the Mekong from Laos.`,
  }),
  regionSkill({
    id: 'map.pacific', title: 'From Malaysia to Fiji', region: 'pacific', of: 'the islands from Malaysia to Fiji', ids: 'my sg bn id ph tl pg au nz fj sb vu'.split(' '), way: ['across'], facts: 'ne names borneo newguinea timor singapore own',
    idea: 'Two big islands are shared. Borneo has three countries: Malaysia on the north side, tiny Brunei inside that, and Indonesia. New Guinea has two: Indonesia in the west, Papua New Guinea in the east. From there a curve of islands goes out into the Pacific: the Solomon Islands, Vanuatu, Fiji. Australia and New Zealand are below.',
    hint: 'Find Borneo and New Guinea, the two big islands that are shared.',
    notes: ['Indonesia reaches from Sumatra, west of Singapore, to the middle of New Guinea.', 'Singapore is the dot at the tip of the mainland.', 'Timor-Leste is the eastern half of a small island above Australia.'],
    items: `
@all borneo-three borneo
? Which countries share the island of Borneo?
= Indonesia
= Malaysia
= Brunei
- The Philippines ~ Its islands start just northeast of Borneo.
- Singapore ~ It’s a small island by the mainland, across the sea.
> Most shared islands have two countries on them. This one has three.
@sure timor-new timor
? Timor-Leste became independent in this century.
= true
> That was on May 20, 2002, after Portugal and then Indonesia had ruled it. It had first declared independence in 1975. “Leste” is Portuguese for east.
@order out-east ne
? Go east from Borneo, out into the Pacific. Put these in order.
+ Brunei
+ Papua New Guinea
+ The Solomon Islands
+ Fiji
> The Solomon Islands start right where Papua New Guinea’s own islands stop.`,
  }),
] }
