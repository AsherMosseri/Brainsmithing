// The world and Europe: the continents and oceans, then Europe a corner at a time.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'
import { continents } from '../continents.ts'

export const EUROPE: Unit = { title: 'The world and Europe', skills: [
  continents,
  regionSkill({
    id: 'map.north-europe', title: 'The north of Europe', region: 'north-europe', of: 'northern Europe', ids: 'is no se fi dk ee lv lt'.split(' '), way: ['across'], facts: 'ne names nordic baltic own',
    idea: 'Two sets of neighbors face each other across the Baltic Sea. On one side, Norway and Sweden share a long peninsula, and Denmark sticks up to meet them. Finland and Iceland join them as the Nordic countries. On the other side, from the top down, are Estonia, Latvia and Lithuania.',
    hint: 'The Baltic states go down the map in the order of the alphabet.',
    notes: ['Norway has the outside of the peninsula, and Sweden the inside.', 'Denmark points at Norway. In Europe it touches just one country, Germany.', 'Finland is a neighbor of Russia. Sweden isn’t.'],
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
? The Soviet Union ruled Estonia, Latvia and Lithuania until 1991.
= true
> It took them by force in 1940, and the United States never accepted that. All three got their independence back in 1991.`,
  }),
  regionSkill({
    id: 'map.west-europe', title: 'The west of Europe', region: 'west-europe', of: 'western Europe', ids: 'ie gb fr be nl lu de ch es pt'.split(' '), way: ['across', 'down'], facts: 'ne names holland union saintmartin own',
    idea: 'Start with France, the six-sided one in the middle, and go around it. Spain is below, with Portugal along its side. Switzerland and Germany are to the east. At the top are three small ones, from north to south: the Netherlands, Belgium and Luxembourg. The United Kingdom and Ireland are across the water.',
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
? Which of these touch France in Europe?
= Belgium
= Switzerland
= Spain
= Luxembourg
- Portugal ~ Spain is in between.
- The Netherlands ~ Belgium is in between. The two do meet far away, on a small island in the Caribbean.
> France touches eight countries in Europe: these four, Germany, Italy, and two tiny ones, Andorra and Monaco.`,
  }),
  regionSkill({
    id: 'map.middle-europe', title: 'The middle and the east of Europe', region: 'middle-europe', of: 'the middle and the east of Europe', ids: 'it at si cz sk hu pl by ua ru'.split(' '), way: ['across'], facts: 'ne names czsk ukraine own',
    idea: 'It’s a stack. Poland is on top. Under it, side by side, are Czechia and Slovakia, one country until the end of 1992. Under those are Austria and Hungary. Slovenia hangs below Austria, next to the top of Italy. To the east are Belarus, Ukraine under it, and Russia behind both.',
    hint: 'Poland on top, then Czechia and Slovakia, then Austria and Hungary.',
    notes: ['Czechia, Slovakia, Austria, Hungary and Belarus have no coast.', 'Slovenia and Slovakia are easy to mix up. Slovenia is the one that touches Italy.', 'Ukraine and Russia are marked by a pin. Russia’s army holds part of Ukraine, and most countries still count all of it as Ukraine’s.'],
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
    id: 'map.southeast-europe', title: 'The southeast of Europe', region: 'southeast-europe', of: 'southeastern Europe', ids: 'hr ba rs me al mk gr bg ro md'.split(' '), way: ['across'], facts: 'ne names yugo macedonia kosovo transnistria own',
    idea: 'Romania and Bulgaria are stacked on the Black Sea. Greece is the ragged end in the south. Down the west coast are Croatia, bent like a boomerang, then Montenegro, then Albania. Bosnia and Herzegovina sits in Croatia’s bend. Inland are Serbia and North Macedonia. Most of these small ones were one country, Yugoslavia, until the early 1990s.',
    hint: 'Go down the west coast first. Then look at the two on the Black Sea.',
    notes: ['North Macedonia is right on top of Greece. Moldova is between Romania and Ukraine.', 'Serbia is marked by a pin. Kosovo, just south of it, runs itself. Many countries call it a country, and Serbia and others don’t.', 'Moldova has a pin too, since a strip along its east side runs itself.'],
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
