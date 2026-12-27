// The Americas below the United States.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'

export const AMERICAS: Unit = { title: 'The Americas', skills: [
  regionSkill({
    id: 'map.central-america', title: 'Mexico, Central America and the big islands', region: 'central-america', of: 'Mexico, Central America and the big Caribbean islands', ids: 'mx gt bz sv hn ni cr pa cu jm ht do'.split(' '), way: ['across'], facts: 'ne names panama belize belizeclaim hispaniola own',
    idea: 'A bridge of land gets thinner from Mexico down to Panama.\n- Three small ones share Mexico’s end: Guatemala, Belize on the Caribbean side, El Salvador on the Pacific side.\n- Then come Honduras, Nicaragua, Costa Rica and Panama.\n- Out at sea, Cuba is the long island. Jamaica is under it. Haiti and the Dominican Republic share the next one.',
    hint: 'Down the bridge: Honduras, Nicaragua, Costa Rica, Panama.',
    notes: ['Belize has no Pacific coast, and El Salvador has no Caribbean one.', 'The Panama Canal cuts through a thin part of the bridge.', 'Haiti is the west side of its island, and the Dominican Republic the east.', 'Belize and Guatemala are marked by a pin. Belize runs the land south of the Sibun River. Guatemala claims it, and the World Court has the case.'],
    items: `
@order down-bridge ne
? Go down the bridge of land from Mexico toward South America. Put these in the order you come to them.
+ Guatemala
+ Honduras
+ Nicaragua
+ Costa Rica
+ Panama
> The road stops in Panama. A stretch of jungle and swamp before Colombia, the Darién Gap, has never had one.
@all one-coast ne
? Which of these have a coast on both oceans, counting the Caribbean as part of the Atlantic?
= Costa Rica
= Honduras
= Guatemala
- El Salvador ~ It has the Pacific, and nothing on the other side.
- Belize ~ It has the Caribbean, and nothing on the other side.
> Guatemala’s and Honduras’s other coasts are short, but they’re there.
@sure english-belize belize
? Belize was a British colony, called British Honduras.
= true
> It became independent in 1981. That’s why English is its official language, with Spanish spoken all around it.
@sure one-island hispaniola
? Haiti and the Dominican Republic are on two islands next to each other.
= false
> They share one, Hispaniola. In Haiti people speak Haitian Creole and French, and on the other side Spanish.`,
  }),
  regionSkill({
    id: 'map.south-america', title: 'South America', region: 'south-america', of: 'South America', ids: 'co ve gy sr ec pe br bo py uy ar cl'.split(' '), way: ['across', 'down'], facts: 'ne names brazil bolivia ecuador suriname guyana own',
    idea: 'Brazil fills the east, and nearly every other one touches it. Go around it from the top.\n- The north coast: Colombia, Venezuela, Guyana and Suriname.\n- Down the Pacific: Ecuador, Peru and Chile.\n- Beside Chile: Argentina, with small Uruguay in its corner by Brazil.\n- No coast: Bolivia, and Paraguay below it.',
    hint: 'Brazil first. Then go around it, from Colombia.',
    notes: ['Only Chile and Ecuador don’t touch Brazil.', 'Bolivia is above Paraguay, and B comes before P.', 'The strip east of Suriname is French Guiana. It’s part of France, not a country.', 'Venezuela and Guyana are marked by a pin. Guyana runs the land west of the Essequibo River. Venezuela claims it, and the World Court has the case.'],
    items: `
@all skip-brazil ne
? Which of these don’t touch Brazil?
= Chile
= Ecuador
- Uruguay ~ It’s in the corner right below it.
- Peru ~ They share a long border in the rain forest.
- Suriname ~ It’s right above it.
> Twelve countries, and nine of them touch Brazil. Colombia and Peru are between Ecuador and Brazil. Peru, Bolivia and Argentina are between Chile and Brazil.
@sure bolivia-coast bolivia
? Bolivia once had a coast on the Pacific.
= true
> It lost it to Chile in the War of the Pacific, which began in 1879. It still has a navy, on its lakes and rivers.
@order down-pacific ne
? Go down the Pacific side from north to south. Put these in order.
+ Colombia
+ Ecuador
+ Peru
+ Chile
> Ecuador is Spanish for “equator”, and the line runs right through it.
@wrong languages brazil suriname own
? One of these is wrong. Which?
- In Brazil, most people speak Portuguese. ~ Right. A treaty in 1494 left Portugal the eastern side.
- In Suriname, the official language is Dutch. ~ Right. It was a Dutch colony until 1975.
- In Peru, the most spoken language is Spanish. ~ Right. Quechua and other older languages are spoken too.
= In Argentina, most people speak Portuguese.
> Spanish is the main one nearly all around Brazil. Portuguese stops at its borders.`,
  }),
] }
