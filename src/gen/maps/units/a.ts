// The world and Europe: the continents and oceans, then Europe a corner at a time.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'
import { continents } from '../continents.ts'

export const EUROPE: Unit = { title: 'The world and Europe', skills: [
  continents,
  regionSkill({
    id: 'map.north-europe', title: 'The north of Europe', region: 'north-europe', of: 'northern Europe', ids: 'is no se fi dk ee lv lt'.split(' '), way: ['across'], facts: 'ne names nordic baltic own',
    idea: 'Two sets of neighbors face each other across the Baltic Sea. On one side is Scandinavia: Norway and Sweden share one long peninsula, and Denmark sticks up to meet them. Finland and Iceland join them as the Nordic countries. On the other side are the three Baltic states, stacked from north to south in the order of the alphabet: Estonia, Latvia, Lithuania.',
    hint: 'The Baltic states go down the map in the order of the alphabet.',
    notes: ['Norway has the outside of the peninsula, and Sweden the inside.', 'Denmark points at Norway, and touches just one country, Germany.', 'Finland is a neighbor of Russia. Sweden isn’t.'],
    items: `
@order baltic-down ne
? Put these in order from north to south.
+ Finland
+ Estonia
+ Latvia
+ Lithuania
> Finland is over the water from Estonia. Then the three go down in the order of the alphabet.
@all nordic-five nordic
? Which of these are Nordic countries?
= Finland
= Iceland
= Denmark
- Estonia ~ It’s one of the three Baltic states, though it’s only a ferry ride from Finland.
- Scotland ~ It’s part of the United Kingdom.
> There are five: Denmark, Finland, Iceland, Norway and Sweden. Some people keep “Scandinavia” for Denmark, Norway and Sweden.
@sure soviet baltic own
? Estonia, Latvia and Lithuania were all part of the Soviet Union until 1991.
= true
> All three got their independence back that year. Before 1940 they’d been countries too.`,
  }),
  regionSkill({
    id: 'map.west-europe', title: 'The west of Europe', region: 'west-europe', of: 'western Europe', ids: 'ie gb fr be nl lu de ch es pt'.split(' '), way: ['across', 'down'], facts: 'ne names holland union own',
    idea: 'Start with France, the six-sided one in the middle, and go around it. Spain is below, with Portugal along its side. Switzerland and Germany are to the east. In the gap at the top are three small ones: Belgium, the Netherlands and Luxembourg, from the coast inward. Across the water are the United Kingdom and Ireland, which share the smaller island between them.',
    hint: 'Find France, then go around it.',
    notes: ['Portugal touches one country, Spain.', 'Germany touches nine countries. Count them on the map.', 'Luxembourg is wedged where Belgium, France and Germany meet.'],
    items: `
@sure holland-part holland
? Holland is a part of the Netherlands.
= true
> North Holland and South Holland are two of its twelve provinces. People have long used the name for the whole country.
@wrong britain union ne own
? One of these is wrong. Which?
- Scotland, England and Wales share one island. ~ Right. That island is Great Britain.
- Northern Ireland is part of the United Kingdom. ~ Right. It’s the northeast corner of the other island.
= The Republic of Ireland is part of the United Kingdom.
- The United Kingdom has a border on land with Ireland. ~ Right. It runs around Northern Ireland.
> Most of Ireland left the United Kingdom about a hundred years ago. One corner stayed, which is why the full name ends in “and Northern Ireland”.
@all france-touch ne
? Which of these touch France?
= Belgium
= Switzerland
= Spain
= Luxembourg
- Portugal ~ Spain is in between.
- The Netherlands ~ Belgium is in between, on this side of the Atlantic.
> France touches eight countries in Europe: these four, Germany, Italy, and two tiny ones, Andorra and Monaco.`,
  }),
  regionSkill({
    id: 'map.middle-europe', title: 'The middle and the east of Europe', region: 'middle-europe', of: 'the middle and the east of Europe', ids: 'it at si cz sk hu pl by ua ru'.split(' '), way: ['across'], facts: 'ne names czsk own',
    idea: 'Czechia and Slovakia lie side by side, since they were one country until the end of 1992. Poland sits on top of the pair, and Austria and Hungary lie under it in the same order, west and east. So it’s a stack: one, two, two. Slovenia hangs below Austria, next to Italy’s boot. To the east come Belarus, then Ukraine under it, and Russia behind both.',
    hint: 'Poland on top, then Czechia and Slovakia, then Austria and Hungary.',
    notes: ['Czechia, Slovakia, Austria, Hungary and Belarus have no coast.', 'Slovenia and Slovakia are easy to mix up. Slovenia is the one that touches Italy.', 'Ukraine and Russia are marked by a pin, since they’re at odds over where the border runs.'],
    items: `
@sure one-country czsk
? Czechia and Slovakia were once one country.
= true
> It was called Czechoslovakia. It split in two on January 1, 1993, without a war.
@all no-sea ne
? Which of these have no coast on a sea?
= Austria
= Hungary
= Slovakia
= Belarus
- Slovenia ~ It has a short one, on the Adriatic, between Italy and Croatia.
> Slovenia’s coast is easy to miss. It’s one short stretch at the top of the Adriatic.
@wrong stack ne
? One of these is wrong. Which?
= Slovakia is west of Czechia.
- Poland is north of Slovakia. ~ Right. It’s on top of the stack.
- Austria is south of Czechia. ~ Right. It’s the west side of the bottom row.
- Hungary is south of Slovakia. ~ Right. It’s the east side of the bottom row.
> It’s the other way round. Czechia pokes into Germany, so it has to be the western one.`,
  }),
  regionSkill({
    id: 'map.southeast-europe', title: 'The southeast of Europe', region: 'southeast-europe', of: 'southeastern Europe', ids: 'hr ba rs me al mk gr bg ro md'.split(' '), way: ['across'], facts: 'ne names yugo macedonia own',
    idea: 'Two big ones, Romania and Bulgaria, are stacked on the Black Sea. Greece is the ragged southern end. In the west, most of the small ones were a single country, Yugoslavia, until the early 1990s. Go down the coast: Croatia, bent like a boomerang; Bosnia and Herzegovina, in its bend; Montenegro; then Albania. Inland are Serbia and North Macedonia.',
    hint: 'Go down the west coast first. Then look at the two on the Black Sea.',
    notes: ['Bosnia and Herzegovina sits inside the bend of Croatia.', 'North Macedonia is right on top of Greece.', 'Serbia is marked by a pin, since not everyone agrees on where its border runs.'],
    items: `
@all yugoslavia yugo
? Which of these were once part of Yugoslavia?
= Croatia
= Montenegro
= Serbia
= North Macedonia
- Bulgaria ~ It was a country of its own, next door.
- Albania ~ It’s on the same coast, but it was never in it.
> There were six republics in it. Slovenia was one too, and so was Bosnia and Herzegovina.
@sure north-name macedonia
? North Macedonia added “North” to its name in 2019.
= true
> Greece has a region called Macedonia right across the border. The two agreed on the new name, and the UN was told in February 2019.
@sure albania-yugo yugo ne
? Albania was a part of Yugoslavia, like its neighbor Montenegro.
= false
> They share a border, but Albania wasn’t one of the six republics.`,
  }),
] }
