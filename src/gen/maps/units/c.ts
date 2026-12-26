// Africa, in five pieces of ten or so.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'

export const AFRICA: Unit = { title: 'Africa', skills: [
  regionSkill({
    id: 'map.sahara', title: 'The Sahara and its edges', region: 'sahara', of: 'the Sahara and its edges', ids: 'ma dz tn ly eg mr ml bf ne td'.split(' '), way: ['across'], facts: 'ne names sahara sahel own',
    idea: 'There are two rows, one above the other. The top row has the Mediterranean, from west to east: Morocco, Algeria, Tunisia, Libya, Egypt. The bottom row is the far shore of the desert, and that’s what “Sahel” means: Mauritania on the Atlantic, then Mali, Niger and Chad. Burkina Faso is tucked in under Mali. In the empty desert, many borders are straight lines.',
    hint: 'Two rows. The top one is on the Mediterranean, and the bottom one is under the desert.',
    notes: ['Top row: Morocco, Algeria, Tunisia, Libya, Egypt.', 'Bottom row: Mauritania, Mali, Niger, Chad.', 'Morocco is marked by a pin, since how far south it goes is argued over.'],
    items: `
@order top-row ne
? Sail along Africa’s north coast from west to east. Put these in the order you pass them.
+ Morocco
+ Algeria
+ Tunisia
+ Libya
+ Egypt
> Tunisia is the small one, and it points up at Italy.
@order bottom-row ne
? Go along the bottom edge of the Sahara from the Atlantic to the east. Put these in order.
+ Mauritania
+ Mali
+ Niger
+ Chad
> Three of the four have no coast. Mauritania has the Atlantic.
@sure sahel-shore sahel
? “Sahel”, the name for the dry land along the south of the Sahara, comes from an Arabic word for a shore.
= true
> Think of the desert as a sea of sand, and this is where you land.`,
  }),
  regionSkill({
    id: 'map.west-africa', title: 'The coast of West Africa', region: 'west-africa', of: 'the coast of West Africa', ids: 'sn gm gw gn sl lr ci gh tg bj'.split(' '), way: ['across'], facts: 'ne names gambia liberia goldcoast own',
    idea: 'Follow the coast. It runs south first: Senegal, with the Gambia inside it, then Guinea-Bissau, Guinea and Sierra Leone. At Liberia it turns the corner and runs east: Côte d’Ivoire, Ghana, Togo, Benin. The last two are thin strips, side by side. The Gambia is the odd one. It’s a river and its two banks.',
    hint: 'Follow the coast: down to Liberia, then east.',
    notes: ['Two with “Guinea” touch: Guinea-Bissau is the small one.', 'Liberia is the corner.', 'After the corner: Côte d’Ivoire, Ghana, Togo, Benin.'],
    items: `
@order round-corner ne
? Sail along the south coast from the corner to the east. Put these in the order you pass them.
+ Liberia
+ Côte d’Ivoire
+ Ghana
+ Togo
+ Benin
> Nigeria comes next.
@sure cannon gambia
? The Gambia’s border was drawn as far from the river as a British cannon could shoot.
= false
> It’s a good story, and nobody has found anything to back it up. Britain held the river, France held the land around it, and a commission from the two drew the line.
@all liberia-us liberia
? Which of these are true of Liberia?
= It was founded as a home for free Black Americans
= Its capital is named for a US president
- It was a French colony ~ Its neighbors Guinea and Côte d’Ivoire were.
- It became independent in 1960, like many others ~ It was much earlier, in 1847.
> The capital is Monrovia, for James Monroe. The society that started the settlement was American too.
@sure gold-coast goldcoast
? Ghana was once called the Gold Coast.
= true
> That was the British name. It became Ghana with its independence, on March 6, 1957.`,
  }),
  regionSkill({
    id: 'map.central-africa', title: 'The middle of Africa', region: 'central-africa', of: 'the middle of Africa', ids: 'ng cm cf gq ga cg cd st rw bi'.split(' '), way: ['across'], facts: 'ne names congos nigeria own',
    idea: 'One giant fills the middle: the Democratic Republic of the Congo. The smaller Republic of the Congo lies along its west side, with a river between them. On the coast, go down from the corner: Nigeria, Cameroon, tiny Equatorial Guinea, Gabon. The Central African Republic is on top of the two Congos. On the giant’s other side are two small ones, Rwanda above Burundi.',
    hint: 'Start with the giant, then go around it.',
    notes: ['The big Congo is the Democratic Republic. The small one is next to Gabon.', 'Rwanda is above Burundi.', 'São Tomé and Príncipe is the pair of islands off Gabon.'],
    items: `
@sure two-capitals congos
? The capitals of the two Congos face each other across a river.
= true
> They’re Kinshasa and Brazzaville, on the two banks of the Congo. It’s the easiest way to remember which river is on the border.
@sure niger-river nigeria
? Nigeria and Niger are both named for the same river.
= true
> It’s the Niger, which runs through both. Nigeria is on the coast. Niger is above it, with no coast.
@all guineas ne names
? Three countries in Africa have “Guinea” in their name. Which of these are they?
= Guinea
= Guinea-Bissau
= Equatorial Guinea
- Papua New Guinea ~ It has the word too, but it’s on the other side of the world, near Australia.
- Gabon ~ It’s on the Gulf of Guinea, but that isn’t part of its name.
> Europeans once called much of this coast Guinea, and the name stuck in three places.`,
  }),
  regionSkill({
    id: 'map.east-africa', title: 'The east of Africa', region: 'east-africa', of: 'the east of Africa', ids: 'sd ss er dj et so ke ug tz'.split(' '), way: ['down'], facts: 'ne names southsudan eritrea victoria own',
    idea: 'Ethiopia is the big one in the middle, and the coast is all around it but never touches it. Go along that coast: Sudan, Eritrea, tiny Djibouti, then Somalia, bent around the Horn. Below Ethiopia is Kenya, and below Kenya is Tanzania. Uganda is behind Kenya, and South Sudan is between Uganda and Sudan. The equator runs through Uganda, Kenya and the south of Somalia.',
    hint: 'Ethiopia is in the middle. Go around it, then down.',
    notes: ['Ethiopia, Uganda and South Sudan have no coast.', 'Djibouti is the small one where the Red Sea ends.', 'Somalia is marked by a pin, since the north runs itself and calls itself Somaliland.'],
    items: `
@sure newest southsudan
? A map of the world made in 2010 has no South Sudan on it.
= true
> It became independent from Sudan on July 9, 2011, after a vote. Older maps show one very big Sudan.
@sure lost-coast eritrea ne
? Ethiopia had a coast until 1993.
= true
> Eritrea was part of it then. When Eritrea became a country, it took all of the coast with it.
@all lake victoria
? Which countries share Africa’s biggest lake, Lake Victoria?
= Uganda
= Kenya
= Tanzania
- Ethiopia ~ It has lakes of its own, farther north.
- Rwanda ~ Its rivers run into the lake, but it has no shore on it.
> Find where the three meet. The point is out on the water.`,
  }),
  regionSkill({
    id: 'map.southern-africa', title: 'The south of Africa', region: 'southern-africa', of: 'the south of Africa', ids: 'ao zm mw mz zw bw na za ls sz mg'.split(' '), way: ['across'], facts: 'ne names caprivi eswatini enclave threecaps own',
    idea: 'South Africa is the whole tip, and it goes right around little Lesotho. On top of it are three in a row: Namibia on the Atlantic, Botswana in the middle, Zimbabwe. On top of those are Angola and Zambia. Mozambique is the tall Y down the east coast. Malawi is the thin one it wraps around, and Eswatini is the small one at its foot. Madagascar is out at sea.',
    hint: 'South Africa, then three on top: Namibia, Botswana, Zimbabwe.',
    notes: ['Lesotho has one neighbor. Eswatini has two.', 'Zambia is above Zimbabwe, with the Zambezi River between them.', 'Namibia has a thin arm that reaches east, almost to Zimbabwe.'],
    items: `
@sure arm caprivi
? Namibia has its long thin arm because a colonial power wanted a way to a river.
= true
> In 1890 Britain gave the strip to Germany, which held Namibia, so that it could get to the Zambezi.
@all inside-one enclave
? Which countries lie completely inside one other country?
= Lesotho
= San Marino
= Vatican City
- Eswatini ~ It touches Mozambique as well as South Africa.
- The Gambia ~ It has a coast on the Atlantic.
> There are just these three. Lesotho is inside South Africa. San Marino and Vatican City are inside Italy.
@sure three-caps threecaps
? South Africa has three capitals.
= true
> The government is in Pretoria, the parliament in Cape Town, and one of the top courts in Bloemfontein. So no question here asks for “the” capital.
@sure swazi eswatini
? Eswatini means much the same as its old name, Swaziland.
= true
> It’s “place of the Swazi”, all in the Swazi language. The king announced it in 2018, fifty years after independence.`,
  }),
] }
