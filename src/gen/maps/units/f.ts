// Flags in three families: crosses, bands, and what's in the sky.

import type { Unit } from '../../plain/kit.ts'
import { flagSkill } from '../flags.ts'

export const FLAGS: Unit = { title: 'Flags', skills: [
  flagSkill({
    id: 'map.flag-crosses', title: 'Crosses', ids: 'dk se no fi is gb au nz ch gr ge jm to'.split(' '), show: 'dk no is gb'.split(' '), facts: 'flagset dannebrog nordiccross unionflag southern swiss jamaica own',
    idea: 'Denmark’s flag, about 800 years old, is where one family starts. Its cross leans toward the pole, and Sweden, Norway, Finland and Iceland all took the shape and changed the colors. The British flag is another family. It stacks three crosses in one, and Australia and New Zealand still have it in a corner. To tell those two apart, look at the stars: Australia’s are white, New Zealand’s are red.',
    hint: 'A cross that leans toward the pole is Nordic.',
    notes: ['Norway is Denmark with a blue cross laid on top. Iceland is Norway with its red and blue changed over.', 'The British flag has England’s cross upright, and Scotland’s and Ireland’s on the diagonal.'],
    items: `
@all crosses-in unionflag
? The British flag is made of crosses. Whose are they?
= England’s
= Scotland’s
= Ireland’s
- Wales’s ~ Wales was already united with England when the first one was made, in 1606, so it was left out.
> They’re the crosses of Saint George, Saint Andrew and Saint Patrick.
@sure fell dannebrog
? The Danes tell a story in which their flag fell from the sky in the middle of a battle.
= true
> It’s said to have happened in 1219, in what’s now Estonia. The Danish government’s own page says it’s a legend.
@sure square swiss
? Every country’s flag is a rectangle that’s wider than it is tall.
= false
> Switzerland’s is a square, and so is Vatican City’s. Here they’re all drawn the same size, so you can’t see that. Nepal’s isn’t a rectangle at all.
@predict yellow-cross nordiccross flagset
A ship comes in with a blue flag. It has a yellow cross that leans toward the pole.
? Which country is it from?
- Finland ~ Its cross is blue, on white.
= Sweden
- Norway ~ That one is red, with a blue cross inside a white one.
- Greece ~ It’s blue too, but with white, and stripes.
< The name of its home port, Gothenburg, is painted on the back.
> The lean says it’s Nordic, and the colors say which. Blue and yellow are Sweden’s.
@all three-colors jamaica
? Jamaica’s flag has none of the three colors that nearly all the others have at least one of. What are they?
= Red
= White
= Blue
- Green ~ It has that. It stands for the land’s plants and for hope.
- Black ~ It has that. It stands for people’s strength.
> It’s green, black and gold. When Mauritania added red in 2017, Jamaica’s was the last one left like this.
@sure south-stars southern
? The four red stars on New Zealand’s flag are a group of stars you can see in the sky.
= true
> They’re the Southern Cross, which shows that the country is in the south of the world. Australia has it too, in white and with one more star.`,
  }),
  flagSkill({
    id: 'map.flag-bands', title: 'Three bands, and flags that look alike', ids: 'fr it ie be de nl lu ru ro td id mc pl ci hu bg ml gn sn at lv ee lt gh cm et'.split(' '), show: 'ie ci ml gn'.split(' '), facts: 'flagset tricolore irish chad monaco luxblue panafrican ghana own',
    idea: 'France made three bands famous in its revolution, and dozens of countries followed with colors of their own. So the order matters. Read upright bands from the pole, and the others from the top. Ireland is green, white, orange, and Côte d’Ivoire is the same thing backward. In Africa, many took green, yellow and red from Ethiopia, which had kept its independence.',
    hint: 'Start at the pole, or at the top, and say the colors in order.',
    notes: ['Ireland starts with green at the pole. Côte d’Ivoire starts with orange.', 'Mali starts with green. Guinea starts with red.', 'In these pictures the pole is always on the left.'],
    items: `
@sure twins chad
? Two countries can have flags that are almost exactly the same.
= true
> Chad and Romania do. Romania’s once had an emblem in the middle. It was taken off in 1989, and what was left was nearly Chad’s flag.
@all alike monaco
? Monaco’s flag is red over white. Whose flags are easy to mix up with it?
= Indonesia’s, which has the same two bands
= Poland’s, which is the same thing upside down
- Hungary’s, which has those two and one more ~ The third band is green, so you’d see it at once.
- Japan’s, which has the same two colors ~ It has a red disk on white, and no bands.
> Indonesia’s is wider, and that’s nearly the only difference. Here the two are drawn the same.
@sure white-peace irish
? The white in the middle of Ireland’s flag stands for peace between two sides.
= true
> The two sides are the green and the orange: people of different traditions on the same island.
@wrong ghana-colors ghana panafrican
Ghana’s flag is red, gold and green, with a black star.
? Which line about what it stands for is wrong?
- Red is for those who died for independence. ~ Right. It was won from Britain in 1957.
- Gold is for the country’s minerals. ~ Right. It was once called the Gold Coast.
- Green is for its forests. ~ Right, and for the other riches of the land.
= The black star is for the night sky over its deserts.
> The star stands for the freedom of Africa. The south of Ghana is rain forest, and there’s no desert to speak of.
@sure paris tricolore
? Two of the three colors on France’s flag came from the city of Paris.
= true
> Blue and red were the city’s, and white was the king’s. They were put together during the Revolution.
@order africa-first panafrican ghana
? Put these in order, the earliest first.
+ Ethiopia beats an invading army and stays independent
+ Ghana becomes independent and puts Ethiopia’s colors on its flag
+ Many more new African countries choose green, yellow and red
> The battle was in 1896, and Ghana’s flag came in 1957. The wave of new countries was from 1960 on.`,
  }),
  flagSkill({
    id: 'map.flag-sky', title: 'Moons, stars and suns', ids: 'tr tn pk dz my sg az mr so vn cn cu cl pa jp bd ar uy kz na mk rw np ph'.split(' '), show: 'tr tn pk sg'.split(' '), facts: 'flagset ottoman singapore malaysia pakistan nepal philippines sunmay bangladeshflag chinaflag own',
    idea: 'The Ottoman Empire flew a white crescent and star on red, and Türkiye still does. Many other countries with a mostly Muslim population have the two as well, but a crescent doesn’t always mean that: Singapore says its own is for a young nation. Suns are easier, since each has a place. It’s in the middle for Japan and Argentina, in a corner for Uruguay and Rwanda.',
    hint: 'Look for what’s in the sky, then where on the flag it is.',
    notes: ['On Türkiye’s the crescent is white on red. On Tunisia’s it’s red, on a white disk.', 'Pakistan’s has a white band at the pole.', 'Singapore’s has five stars with its crescent.'],
    items: `
@sure flipped philippines
? One country turns its flag upside down when it’s at war.
= true
> The Philippines does. Blue is on top in peace, and red goes on top in war.
@all with-sun sunmay philippines
? Which of these have a sun on their flag?
= Argentina
= Uruguay
= The Philippines
- Vietnam ~ That’s a star, big and yellow, on red.
- Pakistan ~ It has a crescent and a star.
> Argentina and Uruguay share theirs. It’s the Sun of May, for the month in 1810 when the revolution against Spain began.
@sure off-center bangladeshflag
? The red disk on Bangladesh’s flag is a little off center on purpose.
= true
> It’s nearer the pole, so that it looks like it’s in the middle when the flag is flying.
@wrong star-counts malaysia singapore chinaflag
? One of these is wrong. Which?
- China’s flag has five stars, and one is bigger. ~ Right. The big one stands for the Communist Party.
= Malaysia’s flag has fifty stars, one for each state.
- Singapore’s flag has five stars. ~ Right. They’re for democracy, peace, progress, justice and equality.
- Vietnam’s flag has a single star. ~ Right. It’s big and yellow.
> Malaysia has one star, with 14 points, and 14 stripes to match: 13 states and the federal territories.
@predict disk-crescent flagset
You see a red flag from far away. Up close, there’s a white disk on it with a crescent and a star inside.
? Whose is it?
- Türkiye’s ~ That one has its crescent and star straight on the red, in white.
= Tunisia’s
- Pakistan’s ~ That’s green, with a white band at the pole.
- Japan’s ~ It’s the disk that’s red there, and the rest is white.
< The crescent and the star turn out to be red.
> A disk with a red crescent on it is Tunisia’s. It looks like Türkiye’s with a spotlight on it.
@sure white-strip pakistan
? The white band on Pakistan’s flag stands for the people there who aren’t Muslim.
= true
> The green is for the Muslim majority.
@sure no-corners nepal
? Nepal’s flag has four corners, like the rest.
= false
> It’s two triangles, one on top of the other, and it’s taller than it is wide. No other country has one like it.`,
  }),
] }
