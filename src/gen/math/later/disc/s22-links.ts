// 22.11 and 22.13: what a link between two things can show, and what a study
// can. Every study here is made up; none of them reports a real finding.

import { choice, four, frac, JUDGED, judged, mixOf, skill, txt, until, type Claim, type FullMaker, type Vals } from './kit.ts'

const text = (o: Record<string, unknown>): Vals => o as unknown as Vals

/** Two things that go together: what's behind both, twice over, and something that touches only one of them. */
interface Link { say: string; a: string; b: string; both: string; also: string; onlyA: string; onlyB: string }
const LINKS: readonly Link[] = [
  { say: 'On days when a beach shop sells more ice cream, more people there usually get sunburned.', a: 'ice cream sales', b: 'sunburns', both: 'Some days are hot and sunny', also: 'Some days bring far more visitors', onlyA: 'The ice cream machine breaks down on some days', onlyB: 'Sunscreen has been getting stronger' },
  { say: 'In an elementary school, children with bigger feet usually read better.', a: 'foot size', b: 'reading level', both: 'Some of the children are older', also: 'Children in higher grades have grown more and had more lessons', onlyA: 'Big feet run in some families', onlyB: 'One teacher reads aloud every day' },
  { say: 'Cities with more police officers usually have more car crashes.', a: 'police officers', b: 'car crashes', both: 'Some cities are much bigger', also: 'Some cities have more people and traffic to look after', onlyA: 'Some cities pay officers better', onlyB: 'Some cities have icier roads' },
  { say: 'Homes with more bookshelves usually use more water.', a: 'bookshelves', b: 'water use', both: 'Some homes have more people in them', also: 'Some homes are larger, with more rooms and bathrooms', onlyA: 'A nearby store has shelves on sale', onlyB: 'Some faucets drip' },
  { say: 'At one bus stop, more people usually have umbrellas on the days when the bus is late.', a: 'umbrellas', b: 'late buses', both: 'It rains on some days', also: 'Storms are in the forecast on some days, and then they come', onlyA: 'A shop next door gives umbrellas away', onlyB: 'A bridge on the route is being repaired' },
  { say: 'On days with more lifeguards on a beach, more swimmers usually need help.', a: 'lifeguards', b: 'swimmers in trouble', both: 'Some days the beach is much more crowded', also: 'Holidays fill the beach, and the city plans for that', onlyA: 'New lifeguards are being trained', onlyB: 'Some swimmers never took lessons' },
  { say: 'Hotels that own more towels usually use more electricity.', a: 'towels', b: 'electricity use', both: 'Some hotels have more rooms', also: 'Some hotels have more guests', onlyA: 'Some hotels buy towels in bulk', onlyB: 'Some hotels never changed their old light bulbs' },
  { say: 'In towns where more people own ski boots, more legs usually get broken.', a: 'ski boots', b: 'broken legs', both: 'In some towns, more people go skiing', also: 'Some towns are close to steep, snowy slopes', onlyA: 'Boots were on sale in one town', onlyB: 'Some towns have old, slippery stairs' },
  { say: 'Cars with more cup holders usually use more gas.', a: 'cup holders', b: 'gas use', both: 'Some cars are bigger and heavier', also: 'Some cars are made to carry more people', onlyA: 'Some makers think drivers like cup holders', onlyB: 'Some drivers speed up too hard' },
  { say: 'In a basketball league, players who wear out more sneakers usually score more points.', a: 'worn-out sneakers', b: 'points', both: 'Some players are on the court much more', also: 'Some players practice for more hours', onlyA: 'Some sneakers are badly made', onlyB: 'Some players are taller' },
  { say: 'On days when a restaurant washes more plates, it usually sells more soda.', a: 'plates washed', b: 'soda sales', both: 'Some days more people come in', also: 'Some days are holidays, when the place is full', onlyA: 'One cook uses an extra plate for everything', onlyB: 'A soda company put up a poster' },
  { say: 'Buildings with more stairs usually get more mail.', a: 'stairs', b: 'mail', both: 'Some buildings are taller, with more people in them', also: 'Some buildings have many more apartments', onlyA: 'Some buildings have a very tall lobby', onlyB: 'One person there runs a mail-order business' },
  { say: 'In a library, books with more chapters usually weigh more.', a: 'chapters', b: 'weight', both: 'Some books are longer', also: 'Some books have much more to tell', onlyA: 'Some writers like short chapters', onlyB: 'Some books are printed on thick paper' },
  { say: 'At an airport, travelers with more suitcases usually buy more snacks.', a: 'suitcases', b: 'snacks bought', both: 'Some travelers are in bigger groups', also: 'Some travelers are setting off on much longer trips', onlyA: 'One airline carries bags for free', onlyB: 'One snack stand is right at the gate' },
  { say: 'Classrooms with more chairs are usually louder.', a: 'chairs', b: 'noise', both: 'Some classes have more students', also: 'Some rooms are used for larger groups', onlyA: 'Some rooms are used to store spare chairs', onlyB: 'Some rooms are next to a busy road' },
  { say: 'In weeks when more hats are sold, heating bills are usually higher.', a: 'hat sales', b: 'heating bills', both: 'Some weeks are colder', also: 'Some weeks are in the middle of winter', onlyA: 'A movie star wore a hat', onlyB: 'The price of heating oil went up' },
  { say: 'Trees with more birds’ nests usually drop more leaves in the fall.', a: 'nests', b: 'leaves dropped', both: 'Some trees are bigger', also: 'Some trees are older and have more branches', onlyA: 'Some trees stand far from any cats', onlyB: 'Wind blows some leaves away before they’re counted' },
  { say: 'Towns with more playgrounds usually get more complaints about barking dogs.', a: 'playgrounds', b: 'complaints', both: 'Some towns have more people', also: 'Some towns have more families moving in, with children and pets', onlyA: 'One builder gives playgrounds away', onlyB: 'One town made it simpler to complain by phone' },
  { say: 'On nights when the streetlights are on for longer, there’s usually more frost.', a: 'hours of streetlight', b: 'frost', both: 'Nights are longer in winter', also: 'Some nights come at the darkest, coldest time of year', onlyA: 'A timer on the lights is broken', onlyB: 'The air is dry on some nights' },
  { say: 'Students who’ve used up more pencils usually know more words.', a: 'pencils used', b: 'words known', both: 'Some students have been in school for more years', also: 'Some students write much more every day', onlyA: 'Some pencils break all the time', onlyB: 'Some students watch shows in two languages' },
  { say: 'Farms with more scarecrows usually sell more corn.', a: 'scarecrows', b: 'corn sold', both: 'Some farms have more land', also: 'Some farms have far more fields planted', onlyA: 'One farmer makes scarecrows for fun', onlyB: 'One farm is next to a big market' },
  { say: 'In a chess club, members with more tired eyes usually win more games.', a: 'tired eyes', b: 'wins', both: 'Some members play for many hours a week', also: 'Some members stay up studying old games', onlyA: 'The club’s lamps are too dim at some tables', onlyB: 'Some members had a very good first teacher' },
]
const linkClaims = (x: Link): Claim[] => [
  [`Where one is higher, the other tends to be higher too.`, true, 'That’s all a link says, and the data show it.'],
  [`Raising the number for ${x.a} would raise the one for ${x.b}.`, false, 'Nobody tried that. A link alone doesn’t show what a change would do.'],
  ['Something else could be behind both.', true, `Here’s one: ${x.both[0].toLowerCase()}${x.both.slice(1)}.`],
  [`Knowing one helps you guess the other.`, true, 'A link is enough for guessing, even when neither causes the other.'],
  ['The two go together every single time.', false, '“Usually” leaves room for exceptions.'],
  ['The data prove that one causes the other.', false, 'Things can go together without either one causing the other.'],
  ['These data can’t say which one causes which, if either does.', true, 'They were only observed together. Nothing was changed.'],
  ['With enough data like this, you’d know the cause.', false, 'More of the same only makes the link surer. It doesn’t show what’s behind it.'],
]
/** Something that goes with a good result, and the test that would show whether it's the cause. */
const HOPES: readonly (readonly [say: string, test: string, out: string])[] = [
  ['People who use a sleep app say they sleep well.', 'Flip a coin for each of 200 volunteers: heads use the app, tails don’t. Compare how long they sleep', 'sleep'], ['Students who sit in the front row get better grades.', 'Draw names for the seats, and compare the grades in front with the grades in back', 'grades'], ['Plants whose owners talk to them grow taller.', 'Sort 60 plants by lottery, talk to half of them, and compare how tall they grow', 'height'],
  ['Runners who wear a certain shoe finish faster.', 'Let a die decide which runners get that shoe, and compare the times', 'times'], ['Shops that play music sell more.', 'Flip a coin each morning to decide whether the music is on, and compare the sales', 'sales'], ['Teams that wear red win more games.', 'Before each game, draw which team wears red. Compare how often red wins', 'wins'],
  ['People who take notes by hand remember more.', 'Have a computer pick at random who writes by hand and who types, and compare what they remember', 'memory'], ['Drivers who use a certain map app arrive sooner.', 'For each trip, let a coin choose the app, and compare how long the trips take', 'trip times'], ['Gardens with a birdbath have fewer bugs.', 'Draw 20 of 40 gardens to get a birdbath, and compare the number of bugs', 'bugs'],
  ['Students who chew gum during a test score higher.', 'Deal out gum by lottery before the test, and compare the scores', 'scores'], ['Offices with plants have happier workers.', 'Draw which offices get plants, and compare how the workers feel later', 'answers'], ['Players who warm up longer score more.', 'Let a spinner set how long each player warms up, and compare the points', 'points'],
]
const dec = (t: number): string => `${t < 0 ? '−' : ''}0.${Math.abs(t)}`
const S2211 = skill('ma.s22.11',
  'Deciding whether one thing causes another or they only go together.',
  'Two things can go together without either one causing the other. Often something else is behind both. A hot day sells ice cream and burns skin. To find a cause, change one thing on purpose, for a group picked by chance, and compare.',
  [
    {
      kind: 'what’s behind both', at: [6, 0, 0], told: true, same: (v) => ['behind', v.i, v.j],
      make: (r) => { const i = r.int(0, LINKS.length - 1), j = r.int(0, 1), x = LINKS[i]; return { q: `${x.say} Which of these would best explain why the two go together?`, v: { i, j }, ...four([j ? x.also : x.both, `That moves ${x.a} and ${x.b} together.`], [x.onlyA, `That changes ${x.a}. It has nothing to do with ${x.b}.`], [x.onlyB, `That changes ${x.b}. It has nothing to do with ${x.a}.`], ['The first one causes the second, and nothing else is involved', 'Nothing here shows that, and something behind both explains it far better.']) } },
      steps: (v, p) => { const x = LINKS[v.i]; return [`Look for something that touches both ${x.a} and ${x.b}.`, `What changes only one of them can’t explain a link.`, `This touches both: ${choice(p)}`] },
    },
    {
      kind: 'which r is strongest', at: [4, 0, 0], told: true, same: (v) => ['r', txt(v, 'rs')],
      make: (r) => until(() => { const xs = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((x) => (r.bool() ? x : -x)), top = xs.reduce((a, b) => (Math.abs(a) > Math.abs(b) ? a : b)), most = Math.max(...xs), weak = r.bool(0.3), low = xs.reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b)); return !weak && top === most ? null : weak && low === Math.min(...xs) ? null : { q: `Four pairs of measurements have these values of r: ${xs.map(dec).join(', ')}. Which r shows the ${weak ? 'weakest' : 'strongest'} link?`, v: text({ rs: xs.join(' '), weak: Number(weak), x: weak ? low : top, most, least: Math.min(...xs) }), num: frac(weak ? low : top, 10) } }),
      steps: (v) => ['The sign only says which way the link goes. How far it is from 0 says how strong it is.', `Without their signs, the ${v.weak ? 'smallest' : 'biggest'} one is 0.${Math.abs(v.x)}.`, `So it’s this one: ${dec(v.x)}`],
      slips: (v) => [[frac(v.most, 10), v.weak ? 'That’s the highest one. Look for the one nearest to 0.' : 'A minus sign doesn’t make a link weaker. Compare how far each is from 0.'], [frac(v.least, 10), v.weak ? 'A minus sign doesn’t make a link weaker. Look for the one nearest to 0.' : 'That’s the lowest one, but another is farther from 0.'], [frac(-v.x, 10), 'Keep its sign.']],
    },
    {
      kind: 'what follows from a link', at: [0, 1, 0], ...JUDGED, same: (_, p) => ['follows', p.prompt],
      make: (r) => { const i = r.int(0, LINKS.length - 1); return judged(LINKS[i].say, mixOf(r, linkClaims(LINKS[i]), 3), 'Which of these follow from that?', { i }) },
    },
    {
      kind: 'what could explain it', at: [0, 1, 0], ...JUDGED, same: (_, p) => ['explain', p.prompt],
      make: (r) => { const i = r.int(0, LINKS.length - 1), x = LINKS[i], all: Claim[] = [[`${x.both}.`, true, `That moves ${x.a} and ${x.b} together.`], [`${x.also}.`, true, `That moves ${x.a} and ${x.b} together.`], [`${x.onlyA}.`, false, `That changes only ${x.a}.`], [`${x.onlyB}.`, false, `That changes only ${x.b}.`]]; return judged(x.say, r.shuffle(r.bool() ? all : [r.pick(all.slice(0, 2)), all[2], all[3]]), 'Which of these could be behind both?', { i }) },
    },
    {
      kind: 'what would show a cause', at: [0, 0, 5], told: true, same: (v) => ['cause', v.i],
      make: (r) => { const i = r.int(0, HOPES.length - 1), [say, test, out] = HOPES[i]; return { q: `${say} What would best show whether that’s the cause?`, v: { i }, ...four([test, 'Chance makes the groups alike on average, so a big gap most likely comes from what was changed.'], ...without(out)) } },
      steps: (_, p) => ['The two groups may differ in other ways too, since chance didn’t pick who’s in which.', 'Let chance decide, and the other differences tend to even out.', `So: ${choice(p)}`],
    },
    { kind: 'cause or only a link', at: [0, 0, 6], ...JUDGED, same: (_, p) => ['causal', p.prompt], make: (r) => judged('Think about what was changed, and who decided.', mixOf(r, CAUSAL, 3), 'Which of these can show a cause?') },
  ])
const without = (out: string): (readonly [string, string])[] => [
  [`Look at many more cases like these, and compare the ${out}`, 'More of the same makes the link surer. The groups could still differ in other ways.'],
  ['Ask people whether they think it works', 'What people think isn’t a measurement, and they may see what they hope for.'],
  ['Check whether the link is still there next year', 'A link can last for years without either one causing the other.'],
]
const CAUSAL: readonly Claim[] = [
  ['Half of 80 plants, picked by chance, got a new plant food. They grew taller than the rest.', true, 'Chance made the two halves alike on average, apart from the food.'], ['Gardeners who buy a new plant food have taller plants.', false, 'People who buy it may take better care of their plants anyway.'],
  ['A coin flip decided which classes got longer breaks. Those classes did better on a quiz than the rest.', true, 'The coin decided, not the classes or their teachers.'], ['Classes with longer breaks do better on quizzes.', false, 'The schools that give long breaks may differ in many other ways.'],
  ['A site showed each visitor one of two buttons at random. The green one got more clicks.', true, 'Each visitor was as likely to see one as the other.'], ['Visitors who come at night click more, and the button is green at night.', false, 'Night visitors may be different people. The color and the hour can’t be told apart.'],
  ['Names from a hat decided which 20 runners got new shoes. They ran faster than the rest.', true, 'The hat made the two groups alike on average, apart from the shoes.'], ['Runners who chose the new shoes ran faster than the rest.', false, 'Eager runners may be the ones who buy new shoes.'],
  ['Shops that put up mirrors sold more than shops that didn’t.', false, 'The shops chose for themselves, and busy shops may be the ones that redecorate.'], ['A computer drew lots for which 30 of 60 shops put up mirrors. Those sold more than the rest.', true, 'The draw made the groups alike on average, apart from the mirrors.'],
  ['Students who eat breakfast at school miss fewer days.', false, 'Students who are there early may be the ones who rarely miss a day.'], ['People who got a reminder by lottery returned more library books on time than the rest.', true, 'The lottery decided who got one, not the people themselves.'],
  ['Since the new sign went up, fewer cars speed on that road.', false, 'Other things changed over that time too, like the weather or the traffic.'], ['On each day, a die decided whether the sign was switched on. Fewer cars sped on the days it was.', true, 'The die spreads the other differences over both kinds of day.'],
]

/** A study: what was done and what was counted, whether chance decided who got what, and whether it has groups to compare at all. */
interface Study { say: string; exp: boolean; whole?: true; changed: string; counted: string; kept: string; who: string }
const STUDIES: readonly Study[] = [
  { say: 'A baker flips a coin for each customer. Heads get their bread in a paper bag, tails in a cloth one. The baker counts who comes back within a week.', exp: true, changed: 'The kind of bag', counted: 'Who comes back', kept: 'The bread', who: 'The customers' },
  { say: 'A teacher draws names to put half the class in a quiet room. Everyone takes the same quiz, and the scores are compared.', exp: true, changed: 'How quiet the room is', counted: 'The quiz scores', kept: 'The quiz', who: 'The class' },
  { say: 'A farmer waters half of the plots, chosen by a roll of a die, in the morning and the rest at night. In August the tomatoes are weighed.', exp: true, changed: 'When the plots are watered', counted: 'The weight of the tomatoes', kept: 'The kind of plant', who: 'The plots' },
  { say: 'A coach picks swimmers by lottery to train with music for a month, while the others train the same way without it. Then all of them are timed.', exp: true, changed: 'Whether there’s music', counted: 'The swimmers’ times', kept: 'How long they train', who: 'The swimmers' },
  { say: 'A game shows each new player one of two first levels, picked at random. It counts how many play a second day.', exp: true, changed: 'The first level', counted: 'Who plays a second day', kept: 'The rest of the game', who: 'The new players' },
  { say: 'A library mails a reminder to 200 readers drawn at random and nothing to 200 others drawn the same way. It counts the books that come back late.', exp: true, changed: 'Whether a reminder is sent', counted: 'The late books', kept: 'How long a loan lasts', who: 'The readers' },
  { say: 'A shop changes its window every day, and a spinner decides which of two displays goes up. It counts the people who come in.', exp: true, changed: 'The window display', counted: 'The people who come in', kept: 'What the shop sells', who: 'The days' },
  { say: 'A club tests two glues. Ten model bridges, sorted by chance, get one glue and ten get the other. Weights are added until each breaks.', exp: true, changed: 'The glue', counted: 'The weight that breaks a bridge', kept: 'The design of the bridges', who: 'The model bridges' },
  { say: 'A researcher asks 500 people how many hours they sleep and how happy they feel. The two are compared.', exp: false, whole: true, changed: '', counted: 'How happy people feel', kept: '', who: 'The people who answer' },
  { say: 'Someone looks up the test scores of schools with and without a school garden, and compares them.', exp: false, changed: '', counted: 'The test scores', kept: '', who: 'The schools' },
  { say: 'For a year, a town counts the bikes on each street and the noise on each street. It looks for a link.', exp: false, whole: true, changed: '', counted: 'The noise', kept: '', who: 'The streets' },
  { say: 'Volunteers write down what they eat for lunch and how tired they are by three o’clock. Nobody tells them what to eat.', exp: false, whole: true, changed: '', counted: 'How tired they are', kept: '', who: 'The volunteers' },
  { say: 'A park ranger counts nests near trails and far from trails. The trails have been there for years.', exp: false, changed: '', counted: 'The nests', kept: '', who: 'The places in the park' },
  { say: 'A company compares workers who chose a standing desk with workers who didn’t. It measures how much each gets done.', exp: false, changed: '', counted: 'How much gets done', kept: '', who: 'The workers' },
  { say: 'A student times cars on two roads, one with trees along it and one without. The student compares their speeds.', exp: false, changed: '', counted: 'The speeds', kept: '', who: 'The cars' },
  { say: 'A music school looks back at its records. It compares the students who started before age 8 with those who started later.', exp: false, changed: '', counted: 'How the students did', kept: '', who: 'The students' },
]
const studyClaims = (x: Study): Claim[] => [
  ['It’s an experiment.', x.exp, x.exp ? 'Something was changed on purpose, for some and not for others.' : 'Nothing was changed. It was only watched, asked or looked up.'],
  ['It can show that one thing causes another.', x.exp, x.exp ? 'Chance made the groups alike on average, so a big gap most likely comes from what was changed.' : 'Something else could be behind both, and nobody ruled that out.'],
  ['Chance decided who went in which group.', x.exp, x.exp ? 'A coin, a die, a draw or a computer picked. That’s what evens the groups out.' : x.whole ? 'There are no groups here, and chance decided nothing.' : 'Nobody was put in a group. They were in it already, or chose it.'],
  ...(x.whole ? [] : [['Something other than chance decided who was in which group.', !x.exp, x.exp ? 'Chance did. That’s what evens the groups out.' : 'So whatever put them in one group could matter too.'] as Claim]),
  ['It can show whether two things go together.', true, 'Both kinds of study can show a link.'],
  ['It was done without changing or handing out anything.', !x.exp, x.exp ? 'Here something was handed out or changed. That’s the point of it.' : 'It only took watching, asking or looking things up.'],
  ['One study like this settles the question for good.', false, 'Chance can fool any one study. Others should try it again.'],
]
/** What went wrong: the study, the flaw, and three things that aren't one. */
const FLAWS: readonly { say: string; right: string; why: string; no: readonly (readonly [string, string])[] }[] = [
  { say: 'A school tries a new math book with students who sign up for it. They do better than the rest.', right: 'The students who signed up may already like math more', why: 'They chose their own group, so the groups weren’t alike.', no: [['There were two groups', 'Two groups are what you need to compare.'], ['The students knew it was math', 'That’s true of both groups.'], ['The scores were numbers', 'Numbers are what you want to compare.']] },
  { say: 'A coach gives every player a new drink, and next month they run faster. The coach says it’s the drink.', right: 'There’s no group without the drink to compare with', why: 'They trained for a month too. Without a second group you can’t tell.', no: [['The players weren’t asked if they liked it', 'Liking it isn’t the question.'], ['Running can’t be measured', 'It can, with a clock.'], ['The coach should have used water', 'A second group could get water. That alone doesn’t mend it.']] },
  { say: 'A shampoo is tried on the left side of a town and the old one on the right side. The left side has softer water.', right: 'The water could be what made the difference', why: 'The shampoo and the water changed together, so they can’t be told apart.', no: [['The town has two sides', 'Two groups are fine, if they’re alike.'], ['Too many people took part', 'More people help.'], ['The old shampoo shouldn’t be used', 'Something has to be compared with the new one.']] },
  { say: 'People taste a cola they’re told is expensive and one they’re told is cheap. It’s the same cola, but they like the first one more.', right: 'What they were told changed what they tasted', why: 'So in a taste test, people shouldn’t know which is which.', no: [['The colas should have been different', 'Then you couldn’t see what the label does.'], ['People can’t compare drinks', 'They can, when they don’t know the label.'], ['It proves the expensive one is better', 'It was the same cola.']] },
  { say: 'A new lamp is tested on 2 plants, and an old lamp on 2 others. The new lamp’s plants grow taller.', right: 'With so few plants, it could be luck', why: 'One strong plant can tip a group of 2. More plants would even that out.', no: [['Plants don’t need light', 'They do, but that isn’t the trouble here.'], ['There should be only one group', 'Then there’s nothing to compare with.'], ['The lamps were different', 'That’s what was being tested.']] },
  { say: 'A judge scores 20 essays by students who used a new app and 20 by students who didn’t. The judge made the app.', right: 'The judge knows which is which, and wants the app to win', why: 'Scoring should be done without knowing whose essay it is.', no: [['There were as many of each', 'Equal groups are fine.'], ['Essays can’t be scored', 'They can, though people differ a little.'], ['The students should have made the app', 'Then they’d be the ones who want it to win.']] },
  { say: 'To test a sleep trick, 60 people start. Of the 30 who try it, 18 find it annoying and drop out. The other 12 sleep well.', right: 'Those who stayed may be the ones it suits', why: 'The people it didn’t suit left, and they aren’t counted.', no: [['Thirty is an odd number of people', 'It isn’t, and it wouldn’t matter.'], ['Sleep has nothing to do with tricks', 'That’s what the test should find out.'], ['The other 30 should have dropped out too', 'Then nobody could be compared.']] },
  { say: 'A town puts a speed camera on a road right after its worst month for crashes. The next month has fewer.', right: 'After a very bad month, the next is usually better anyway', why: 'The worst month was partly bad luck, and luck like that seldom repeats.', no: [['Crashes can’t be counted', 'They can.'], ['The camera should have come after a good month', 'Then it would look bad for the same reason.'], ['A month is too long to wait', 'A longer time would be better, not a shorter one.']] },
  { say: 'A farmer puts new soil in the sunny half of a field and leaves the shady half as it is. The sunny half grows more.', right: 'The sun could be what made the difference', why: 'Soil and sun changed together. The halves weren’t alike to begin with.', no: [['The halves were the same size', 'That’s good for comparing.'], ['Soil doesn’t matter to plants', 'It may, and that’s the question.'], ['The farmer looked at the whole field', 'Both halves have to be looked at.']] },
  { say: 'Someone tests 20 lucky charms on exam days. One of them goes with better grades, and that’s the one they report.', right: 'With 20 tries, one is likely to look good by luck', why: 'They should say how many were tried, and test that one again.', no: [['Exams aren’t held every day', 'That isn’t what goes wrong here.'], ['They should have tried 40', 'Then even more would look good by luck.'], ['Grades can’t be compared', 'They can.']] },
]
const shuffleClaims = (rare: boolean, k: number): Claim[] => [
  ['Chance alone seldom makes a gap this big.', rare, rare ? `It did so only ${k} times in 1,000.` : `It did so ${k} times in 1,000, and that’s often.`],
  ['Chance alone could well have made this gap.', !rare, rare ? `Only ${k} shuffles in 1,000 did.` : `In ${k} of 1,000 shuffles, it did.`],
  ['The study is good evidence that the change matters.', rare, rare ? 'Luck is a poor explanation for the gap, and chance picked the groups, so little else is left.' : 'Luck is still a fine explanation for a gap like this.'],
  ['It’s now certain that the change works.', false, 'Rare isn’t never. No study makes it certain.'],
  ['The study proves that the change does nothing.', false, rare ? 'It points the other way.' : 'It only fails to show an effect. There could still be a small one.'],
  ['Each shuffle acts as if the change didn’t matter.', true, 'Mixing the labels up breaks any tie between the group and the result.'],
]
const S2213 = skill('ma.s22.13',
  'Telling what a study can show from how it was done.',
  'In an experiment, someone changes one thing for some and not for others. Chance decides who gets which, so the groups are alike on average. Then a big gap most likely comes from the change. If people were only watched or asked, you can see a link, but not a cause.',
  [
    {
      kind: 'was it an experiment', at: [5, 0, 0], told: true, same: (v) => ['exp', v.i],
      make: (r) => { const i = r.int(0, STUDIES.length - 1); return { q: `${STUDIES[i].say} Was this an experiment?`, v: { i }, yes: STUDIES[i].exp } },
      steps: (v) => STUDIES[v.i].exp ? ['Ask whether anyone changed something on purpose.', `Yes. This was changed: ${low(STUDIES[v.i].changed)}. Chance decided who got which.`, 'So it was an experiment: yes'] : ['Ask whether anyone changed something on purpose.', 'Nobody did. Things were only watched, asked or looked up.', 'So it was not an experiment: no'],
    },
    {
      kind: 'what was changed', at: [5, 0, 0], told: true, same: (v) => ['changed', v.i, v.j],
      make: (r) => { const at = STUDIES.flatMap((x, i) => (x.exp ? [i] : [])), i = r.pick(at), j = r.int(0, 1), x = STUDIES[i], all: Record<'changed' | 'counted' | 'kept' | 'who', string> = { changed: 'That was different for the two groups, on purpose.', counted: 'That was measured at the end, to see whether it made a difference.', kept: 'That was the same for everyone.', who: 'That’s who or what was put into groups.' }, key = j ? 'counted' : 'changed', rest = (['changed', 'counted', 'kept', 'who'] as const).filter((k) => k !== key); return { q: `${x.say} What ${j ? 'was measured to see if it worked' : 'did the study change on purpose'}?`, v: { i, j }, ...four([x[key], all[key]], ...rest.map((k) => [x[k], all[k]] as const)) } },
      steps: (v, p) => [v.j ? 'Look at the end of the story: what do they count, weigh or time?' : 'Look for what’s different between the groups.', v.j ? 'What was changed comes first. What’s measured comes after, and it may or may not differ.' : 'What’s measured comes later, and everything else is kept the same.', `So it’s this: ${choice(p)}`],
    },
    {
      kind: 'what it can show', at: [0, 6, 0], ...JUDGED, same: (_, p) => ['show', p.prompt],
      make: (r) => { const i = r.int(0, STUDIES.length - 1), cs = mixOf(r, studyClaims(STUDIES[i]), 3); return cs.map((c) => c[0]).join('').length + STUDIES[i].say.length > 330 ? judged(STUDIES[i].say, mixOf(r, studyClaims(STUDIES[i]).filter((c) => c[0].length < 48), 2), 'Which are true?', { i }) : judged(STUDIES[i].say, cs, 'Which are true?', { i }) },
    },
    {
      kind: 'how big a gap', at: [0, 5, 0], told: true, same: (v) => ['gap', v.n, v.a, v.b],
      make: (r) => until(() => { const n = r.pick([20, 25, 40, 50, 80, 100, 200]), m = r.pick([20, 25, 40, 50, 80, 100, 200]), a = r.int(2, n - 1), b = r.int(1, m - 1), i = r.int(0, 3), pa = (100 * a) / n, pb = (100 * b) / m; return !Number.isInteger(pa) || !Number.isInteger(pb) || pa - pb < 4 || pa - pb > 60 || a === b ? null : { q: [`Names were drawn to decide who got a reminder. Of the ${n} who did, ${a} came on time. Of the ${m} who didn’t, ${b} came on time.`, `Seeds were sorted by chance. Of ${n} in new soil, ${a} sprouted. Of ${m} in old soil, ${b} sprouted.`, `Visitors saw one of two pages, picked at random. Of ${n} who saw the new one, ${a} signed up. Of ${m} who saw the old one, ${b} did.`, `A draw decided which bikes got new tires. Of ${n} with new ones, ${a} had no flat all year. Of ${m} with old ones, ${b} had none.`][i] + ' How many percentage points higher is the share in the first group?', v: { n, m, a, b, pa, pb }, num: pa - pb } }),
      steps: ({ n, m, a, b, pa, pb }) => [`First group: ${a} out of ${n} is ${pa}%.`, `Second group: ${b} out of ${m} is ${pb}%.`, `${pa} − ${pb} = ${pa - pb}`],
      slips: ({ n, m, a, b, pa, pb }) => [...(n === m ? [] : [[a - b, 'The groups aren’t the same size, so compare percents, not counts.'] as [number, string]]), ...(n === m && n !== 100 ? [[a - b, 'That’s how many more. Turn each into a percent first.'] as [number, string]] : []), [pb - pa, 'The first group is the higher one here.'], [pa, 'That’s the first group’s share. Compare it with the second.']],
    },
    {
      kind: 'where it goes wrong', at: [0, 0, 6], told: true, same: (v) => ['flaw', v.i],
      make: (r) => { const i = r.int(0, FLAWS.length - 1), x = FLAWS[i]; return { q: `${x.say} What’s the main trouble with that?`, v: { i }, ...four([x.right, x.why], ...x.no) } },
      steps: (v, p) => ['Ask three things. Was there a second group? Was it alike in everything else? Were there enough?', FLAWS[v.i].why, `The trouble is this: ${choice(p)}`],
    },
    {
      kind: 'what the shuffles say', at: [0, 0, 5], ...JUDGED, same: (_, p) => ['shuffle', p.prompt],
      make: (r) => until(() => { const rare = r.bool(), k = rare ? r.int(2, 24) : r.int(180, 620), i = r.int(0, 2), j = judged(`${['Plants picked by chance got a new food, and grew 3 cm taller on average than the rest.', 'Customers picked by a coin got a cloth bag, and came back 9 percentage points more often than the rest.', 'Swimmers picked by lottery trained with music, and were 1 second faster on average than the rest.'][i]} To see what luck can do, a computer mixed up the group labels 1,000 times. A gap at least that big came up ${k} times.`, mixOf(r, shuffleClaims(rare, k), 3), 'Which are true?', { k, i }); return j.q.length > 380 ? null : j }),
    },
  ])
function low(s: string): string { return s[0].toLowerCase() + s.slice(1) }

export const LINK_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s22.11': S2211, 'ma.s22.13': S2213 }
