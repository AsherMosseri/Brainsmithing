// Asia and the Pacific, in five pieces.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'

export const ASIA: Unit = { title: 'Asia and the Pacific', skills: [
  regionSkill({
    id: 'map.west-asia', title: 'Around Türkiye', region: 'west-asia', of: 'the lands around Türkiye', ids: 'tr ge am az sy lb il jo cy'.split(' '), way: ['down'], facts: 'ne names turkiye istanbul own',
    idea: 'Türkiye is a bridge between two seas and two continents. At its east end are three small ones, between the Black Sea and the Caspian: Georgia on the first, Azerbaijan on the second, and Armenia below, with no coast. Below Türkiye, go down the end of the Mediterranean: Syria, then Lebanon, then Israel, with Jordan behind it. Cyprus is the island out in front.',
    hint: 'Three at the east end of Türkiye. Then down the coast: Syria, Lebanon, Israel.',
    notes: ['Georgia has the Black Sea, and Azerbaijan has the Caspian.', 'Lebanon is tiny, between Syria and Israel on the coast.', 'Many here are marked by a pin, since parts of their borders are argued over.'],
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
= Czechia, for the Czech Republic
= Eswatini, for Swaziland
- Persia, for Iran ~ That went the other way. Persia is the older name.
> A country can ask to be called something else. Türkiye asked in 2022. You can type the older names here too.`,
  }),
  regionSkill({
    id: 'map.arabia', title: 'Arabia and the Gulf', region: 'arabia', of: 'Arabia and the Gulf', ids: 'iq ir kw sa bh qa ae om ye'.split(' '), way: ['across', 'down'], facts: 'ne names hormuz own',
    idea: 'Saudi Arabia fills most of a peninsula the shape of a boot. Two countries wrap around its toe and heel, Yemen in the southwest and Oman in the southeast. Up its Gulf side are four small ones: Kuwait in the corner, Bahrain, an island, Qatar, a thumb, and the United Arab Emirates. Across the Gulf is Iran, and Iraq closes off the top.',
    hint: 'Saudi Arabia is the middle. Go around its edge.',
    notes: ['Bahrain is the island and Qatar is the thumb beside it.', 'Oman has a second piece, a tip at the mouth of the Gulf.', 'Iraq has only a very short coast, squeezed between Kuwait and Iran.'],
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
    id: 'map.south-asia', title: 'From Kazakhstan to Sri Lanka', region: 'south-asia', of: 'Central and South Asia', ids: 'kz uz tm kg tj af pk in np bt bd lk'.split(' '), way: ['across', 'down'], facts: 'ne stan bangladesh doubly own',
    idea: 'The mountains cut this map in two. To the north are five countries that were part of the Soviet Union. Kazakhstan is the huge one, Uzbekistan is in the middle, and Turkmenistan is by the Caspian. Kyrgyzstan and Tajikistan are up in the mountains. To the south is India’s triangle, with Pakistan and Afghanistan on its west. Nepal and Bhutan are along the top, Bangladesh is tucked into its side, and Sri Lanka is off the tip.',
    hint: 'Split it at the mountains: five in the north, the rest around India.',
    notes: ['“Stan” comes from Persian, and means a place or a land. Seven here have it.', 'Kyrgyzstan is above Tajikistan, and K comes before T.', 'Nepal is the long one, and Bhutan the small one to the east.'],
    items: `
@sure doubly doubly ne
? To get from Uzbekistan to an ocean by land, you have to cross at least two borders.
= true
> It has no coast, and neither has any of its neighbors, unless you count the Caspian, which is a lake. Liechtenstein is the only other country like that.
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
    id: 'map.east-asia', title: 'East Asia', region: 'east-asia', of: 'East Asia', ids: 'cn mn kp kr jp vn la kh th mm'.split(' '), way: ['across', 'down'], facts: 'ne names mekong korea burma own',
    idea: 'China is the middle. Mongolia sits on top of it, the two Koreas hang off its east side, and Japan curves around outside them. Below China, five countries share one big peninsula. Go across it from west to east: Myanmar, Thailand, Laos, Vietnam. Cambodia is the round one at the bottom, between Thailand and Vietnam. Laos is the one with no coast.',
    hint: 'Below China, from west to east: Myanmar, Thailand, Laos, Vietnam.',
    notes: ['Vietnam is the S along the coast, with Laos right behind it.', 'Thailand has a long tail that runs down to Malaysia.', 'China is marked by a pin, since some of its borders and coasts are argued over.'],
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
    idea: 'Two big islands are shared, and they hold this map together. Borneo has three countries: Malaysia on the north side, tiny Brunei inside that, and Indonesia for the rest. New Guinea has two: Indonesia in the west, Papua New Guinea in the east. Then go out into the Pacific in a curve: the Solomon Islands, Vanuatu, Fiji. Australia and New Zealand are below.',
    hint: 'Find Borneo and New Guinea, the two big islands that are shared.',
    notes: ['Indonesia reaches from one side of Borneo to the middle of New Guinea.', 'Singapore is the dot at the tip of the mainland.', 'After Papua New Guinea: the Solomon Islands, then Vanuatu, then Fiji.'],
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
> That was on May 20, 2002, after Portugal and then Indonesia had ruled it. “Leste” is Portuguese for east.
@order out-east ne
? Go east from Borneo, out into the Pacific. Put these in order.
+ Brunei
+ Papua New Guinea
+ The Solomon Islands
+ Fiji
> The Solomon Islands start right where Papua New Guinea’s own islands stop.`,
  }),
] }
