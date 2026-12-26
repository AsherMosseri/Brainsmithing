// The ground moves: what's inside and how anyone knows, the edges of plates,
// earthquakes, and why some volcanoes explode. Geography has met the three kinds
// of edge already: this reads them from their clues.

import { good, num, opt, skill, type Draft, type Unit } from '../../plain/kit.ts'
import { by, sum, to, until } from '../help.ts'

/** Four spots on an edge of a plate, by what's measured there: what it is, and the numbers it can have. */
const EDGE = {
  dive: ['One plate dives under another', 'Quakes that deep need a cold plate sinking into the mantle.'],
  part: ['Two plates pull apart under the sea', 'The sea floor is newest right here, and its quakes are shallow.'],
  slide: ['Two plates slide past each other', 'There are shallow quakes, and no melted rock comes up.'],
} as const

export const MOVES: Unit = { title: 'The ground moves', skills: [
  skill({
    id: 'earth.inside', title: 'What’s down there, and who says', facts: 'hole layers swaves speeds average age own',
    idea: 'The deepest hole ever drilled goes down 12 km. The center is over 6,000 km down. So how does anyone know what’s there? Big earthquakes send waves right through. One kind, S waves, can’t cross liquid, and they don’t come through the core. So its outer part must be melted. An inner ball, squeezed harder still, is solid.',
    hint: 'S waves can’t get through liquid. Where do they stop?',
    example: `| Going down | How thick | What it is
| Crust | 5 to 100 km | solid rock
| Mantle | 2,900 km | hot rock that creeps
| Outer core | 2,200 km | melted iron and nickel
| Inner core | 1,250 km | solid iron and nickel
> S waves cross the mantle, so it’s solid, though it can flow a few centimeters a year.
> They stop at the outer core. That’s how it was known to be liquid, with nobody going there.`,
    make: {
      number: [
        sum('small-earth', 2, 'mm', (r) => until(r, (r) => ({ d: r.int(8, 60), what: r.pick([['the deepest hole ever drilled', 12], ['the crust under an ocean', 5], ['the crust under a continent, on average', 30], ['the crust under the biggest mountains', 100]] as const) }), ({ d, what }) => what[1] / 12_750 * d > 0.02), ({ d, what }) => what[1] / 12_750 * d * 10, ({ d, what }, v) => ({
          scene: { text: [`Shrink the Earth, 12,750 km across, to a ball ${d} cm across.`] }, ask: `On the ball, how many millimeters is ${what[0]}, ${what[1]} km?`,
          slips: [[what[1] / 12_750 * d, 'That’s in centimeters.'], [what[1] / 6375 * d * 10, `The ball is ${d} cm all the way across. That’s not its radius.`]],
          why: `${what[1]} ÷ 12,750 × ${d * 10} mm is ${v} mm.` })),
        sum('heavy-core', 1, 'times', (r) => until(r, (r) => ({ rock: by(r, 2.5, 4.5, 0.1), all: by(r, 3.5, 7, 0.1), core: r.pick([10, 15, 20, 25, 30, 40]) }), ({ rock, all, core }) => { const x = (100 * all - (100 - core) * rock) / core; return x > rock + 2 && x < 14 }), ({ rock, all, core }) => (100 * all - (100 - core) * rock) / core, ({ rock, all, core }, v) => ({
          scene: { text: ['A made-up planet. Its pull shows how heavy it is, and so how dense on average.'], rows: [['Average', `${num(all)} times as dense as water`], ['Its rock', `${num(rock)} times as dense as water, and ${100 - core}% of its volume`], ['Its core', `the other ${core}%`]] }, ask: 'How many times as dense as water is the core?',
          slips: [[all - rock, 'The core has to pull the average up for all of the rock, and it’s only a small part.'], [2 * all - rock, 'That would be right if the core were half of the planet.'], [(100 * all - (100 - core) * rock) / 100, `Now divide by the core’s share, ${core / 100}.`]],
          why: `Take a volume of 100: it weighs ${num(100 * all)}, and ${num(to((100 - core) * rock, 1))} of that is rock. The other ${num(to(100 * all - (100 - core) * rock, 1))}, over ${core}, is ${v}.`, look: 'Weigh 100 pieces of the planet, all the same size.' })),
      ],
    },
    items: `
@predict other-side swaves
A big quake shakes one side of the Earth. A station on exactly the other side is listening.
? What reaches it straight through the middle?
- P waves and S waves, one after the other ~ S waves can’t cross the liquid outer core.
= P waves, with no S waves
- Nothing, since the core blocks both ~ P waves are squeezes, and a squeeze can cross a liquid.
< The P waves arrive. The S waves are missing.
> That gap is how anyone knows that something down there is melted.
@wrong mantle speeds swaves layers
? Four lines about the inside of the Earth. Which one is wrong?
- The crust is thinner under the sea than under mountains. ~ Right: about 5 km, against up to 100.
= The mantle is an ocean of melted rock that the plates float on.
- The inner core is solid, though it’s very hot. ~ Right. The squeeze down there keeps it from melting.
- The core is mostly iron. ~ Right, with some nickel.
> S waves go through the mantle, so it’s solid. It creeps, as ice in a glacier does, and only small parts of it melt.
@all heavy-inside average layers own
? The Earth as a whole is about twice as dense as the rock you can pick up. What follows from that?
= Something down there is much denser than surface rock
- Most of the Earth is water ~ Water is lighter than rock, so that would pull the average down.
- The middle of the Earth must be hollow ~ Then the whole would be lighter than its rock, not heavier.
- The rock up here has been weighed wrong ~ Rock can be weighed in any lab.
> Newton worked out something close to that average in the 1600s, long before anyone knew of a core.
@order downward layers
? Put these in order, from your feet down.
+ Solid crust
+ Rock that creeps
+ Melted metal
+ Solid metal
> It’s sorted by weight, like oil on water: the lightest on top, and the densest in the middle.
@sure drill hole layers
? The deepest hole ever drilled got into the Earth’s mantle.
= false
> It’s 12 km deep, in northern Russia. The crust there is thicker than that. On an Earth the size of a basketball, it’s a scratch a quarter of a millimeter deep.
@word iron layers age
? Most of the Earth’s core is one metal. It’s also what some meteorites are made of, and nails. Which metal?
= iron
- nickel ~ There’s some of it down there, but much less.
- lead ~ It’s heavy, but there’s far too little of it.
- gold ~ It’s heavy, but there’s hardly any of it.
> It’s common in the planets, and dense enough to have sunk.
@predict bend speeds own
Waves from a quake speed up as they go deeper into the mantle.
? What path do they take to a distant town?
- A straight line, the shortest way ~ They’d only go straight if their speed never changed.
= A curve that dips down and comes back up
- Around the outside, along the ground ~ Some waves do that, but these go through.
< They curve, and come up again far away.
> Light bends where its speed changes, and so do these. The way they bend is what shows how fast each depth is.`,
  }),
  skill({
    id: 'earth.edges', title: 'Reading the edge of a plate', facts: 'zones deep arc ridge floor-age collide own',
    idea: 'Plates pull apart, push together or slide past. Clues tell which. Where an ocean plate dives, quakes are shallow at the trench and deeper inland. Where plates part, the sea floor is brand new, and older the farther you go to either side. Old sea floor is rare, since it dives back down in the end.',
    hint: 'How deep are the quakes, how old is the sea floor, and does melted rock come up?',
    example: `| From the trench, going inland | Quakes there are
| 50 km | 25 km deep
| 150 km | 90 km deep
| 300 km | 200 km deep
> The quakes follow a slope down into the Earth. That slope is the diving plate.
> It’s cold, so it stays brittle and cracks far below where the rock around it only creeps.`,
    make: {
      number: [
        // No plate goes down more than it goes across here, and none past 600 km: real quakes stop at about 700.
        sum('slab', 0, 'km', (r) => until(r, (x) => ({ step: x.int(4, 12) * 10, deep: x.int(2, 11) * 10, n: x.int(3, 6) }), ({ step, deep, n }) => deep < step && deep * n <= 600), ({ deep, n }) => deep * n, ({ step, deep, n }, v) => ({
          scene: { text: ['A plate dives under a coast in a straight slope. Quakes mark where it is.'], rows: [['From the trench', 'Quakes'], [`${step} km`, `${deep} km deep`], [`${2 * step} km`, `${2 * deep} km deep`]] }, ask: `A city lies ${step * n} km from the trench. How many kilometers below it is the plate?`, whole: true,
          slips: [[step * n, 'That’s how far away the trench is.'], [2 * deep + (step * n - 2 * step), 'That goes down as far as it goes across, past the end of the table. Use the slope in the table.']],
          why: `It goes down ${deep} km for each ${step} km across. ${step * n} km is ${n} of those, so ${v} km.` })),
        // Real ridges open by about 1 to 16 cm a year.
        sum('parting', 1, 'cm', (r) => until(r, (x) => ({ d: x.int(6, 90) * 10, a: x.int(4, 60) }), ({ d, a }) => d / a / 5 >= 1 && d / a / 5 <= 15), ({ d, a }) => 2 * d / a / 10, ({ d, a }, v) => ({
          scene: { text: [`Two plates pull apart at a ridge under the sea, both at the same speed. Rock on the sea floor ${d} km east of the ridge is ${a} million years old. A kilometer is 100,000 cm.`] }, ask: 'How many centimeters farther apart are the two plates each year?',
          slips: [[d / a / 10, 'That’s one plate’s speed. The other one goes the opposite way just as fast.'], [2 * d / a, 'A kilometer in a million years is a tenth of a centimeter a year.'], [d / a, 'A kilometer in a million years is a tenth of a centimeter a year. And there are two plates.']],
          why: `${d} km in ${a} million years is ${num(to(d / a / 10, 2))} cm a year. Both sides move, so together it’s ${v}.`, look: 'The rock was made at the ridge, and it has moved ever since.' })),
      ],
      predict: [['which-edge', (r): Draft => {
        const k = r.pick(['dive', 'part', 'slide'] as const), quakes = k === 'dive' ? r.int(20, 65) * 10 : r.int(5, 18), say = (x: keyof typeof EDGE) => (x === k ? good(EDGE[x][0]) : opt(EDGE[x][0], x === 'dive' ? 'Then some of the quakes would be hundreds of kilometers down.' : x === 'part' ? (k === 'dive' ? 'Where plates part, the quakes are shallow.' : 'Then melted rock would come up, and the sea floor would be new.') : 'Where plates slide past each other, nothing dives or opens, so no melted rock comes up.'))
        return { scene: { text: ['Someone has measured these along one edge of a plate.'], rows: [['Deepest quakes', `${quakes} km down`], ['Volcanoes', k === 'slide' ? 'none' : 'many'], ['The land or sea floor right there', k === 'dive' ? `${r.int(40, 140)} million years old` : k === 'part' ? 'less than 1 million years old' : `${r.int(20, 140)} million years old`]] },
          ask: 'What’s going on there?', options: [say('dive'), say('part'), say('slide')], then: EDGE[k][1], why: 'Deep quakes mean that something cold and brittle is going down. New sea floor means it’s opening. Neither one, with shallow quakes, means sliding.' }
      }]],
    },
    items: `
@sure oldest-floor floor-age own
? The oldest rock on the sea floor is about as old as the oldest rock on land.
= false
> Little of the sea floor is over 150 million years old. Rock on land goes back 4,000 million. Sea floor is always being made at ridges and swallowed at trenches.
@order floor-life ridge zones floor-age
? Put the life of a piece of sea floor in order.
+ Melted rock rises at a ridge and sets
+ It’s carried off to the side, and cools
+ It reaches a trench, and bends
+ It sinks into the mantle, with quakes along the way
> It’s a slow conveyor belt: a few centimeters a year, and hardly any of it lasts longer than 150 million years.
@wrong himalaya collide zones
? Which line about the Himalaya is wrong?
- India ran into Asia about 50 million years ago. ~ Right, and it’s still pushing.
- The rock of a continent is too light to sink far. ~ Right. So it piled up.
- It has strong earthquakes. ~ Right. The push hasn’t stopped.
= It’s a row of volcanoes, like the Andes.
> Volcanoes grow above an ocean plate that dives. Here two continents met, and neither could sink far. The land crumpled.
@all stripes ridge own
On both sides of a ridge, the sea floor is magnetized in stripes. Each stripe points north or south, and the pattern on one side is the mirror of the other.
? What does that show?
= New rock forms at the ridge and moves off both ways
= The Earth’s magnetic field has flipped over, many times
- The sea floor has iron cables under it ~ The magnetism is in the rock itself.
- The rock is oldest at the ridge ~ It’s the other way: the newest is there, and it matches today’s field.
> Cooling rock locks in the way north points that day. The ridge works like a tape recorder with two tapes.
@predict volcano-row arc zones
An ocean plate starts to dive under a coast. Millions of years later there’s a row of volcanoes.
? Where does the row stand?
- Right on the trench, where the plates meet ~ The plate is still shallow and cool there. Nothing melts yet.
= On land, some way in from the trench
- Out at sea, on the plate that’s diving ~ It’s on its way down. The melting happens under the other plate.
< The row runs along the coast, inland of the trench.
> The plate has to get about 80 km down before water from it melts the rock above. In the Cascades that’s some 240 km inland.
@sure depth-harm deep
? Of two quakes just as strong, the deeper one usually shakes the ground above it more gently.
= true
> The waves spread out and weaken on the way up. One 500 km down can be felt over a huge area and break very little.`,
  }),
  skill({
    id: 'earth.quakes', title: 'Finding an earthquake, and sizing it up', facts: 'warning speeds circles magnitude noforecast drop deep own',
    idea: 'An earthquake sends out fast P waves and slower S waves, which shake harder. The longer the wait between the two, the farther off it began. Magnitude is the size of the quake itself: one number, wherever you are. Shaking is what you feel, and it depends on how far, how deep, and what kind of ground.',
    hint: 'A longer wait between P and S means a longer way.',
    example: `| P waves | 6 km each second
| S waves | 4 km each second
| The station waited | 10 seconds between them
> At 60 km, P takes 10 seconds and S takes 15: a wait of 5.
> At 120 km it’s 20 and 30: a wait of 10. So the quake began 120 km away.
> That gives a circle around the station. Three stations give three circles, and one place where they meet.`,
    make: {
      number: [
        // None where a wait times one of the speeds comes to the answer too, as 6 and 3 km each second would.
        sum('how-far', 0, 'km', (r) => r.pick([[6, 4, 12], [8, 4.8, 12], [6, 3.6, 9], [7, 4.2, 10.5], [5, 3, 7.5]].flatMap(([p, s, k]) => Array.from({ length: 28 }, (_, i) => [p, s, k, (i + 2) * 2]))), ([, , k, wait]) => k * wait, ([p, s, k, wait], v) => ({
          scene: { rows: [['P waves', `${num(p)} km each second`], ['S waves', `${num(s)} km each second`], ['Time from the first P to the first S', `${wait} seconds`]] }, ask: 'How many kilometers from the station did the quake begin?', whole: true,
          slips: [[s * wait, 'That’s how far S goes in that time. But both have been on their way for longer.'], [p * wait, 'That’s how far P goes in that time. But both have been on their way for longer.'], [(p - s) * wait, 'That’s how far P pulls ahead in that time. Try a distance, and see what the wait comes to.']],
          why: `Try ${num(k * 2)} km: P takes ${num(to(k * 2 / p, 2))} seconds and S takes ${num(to(k * 2 / s, 2))}, so the wait is 2. A wait of ${wait} is ${wait / 2} times that: ${v} km.`, look: 'Pick a distance and work out the wait. Then scale it up.' })),
        sum('energy', 0, 'times', (r) => { const up = r.int(2, 3); return { low: by(r, 3, 8.9 - up, 0.1), up, what: r.bool() } }, ({ up, what }) => (what ? 32 : 10) ** up, ({ low, up, what }, v) => ({
          scene: { text: [`One quake has magnitude ${low.toFixed(1)}, and another ${(low + up).toFixed(1)}. For each whole step, the ground swings 10 times as far on the same instrument, and about 32 times as much energy comes out.`] }, ask: what ? 'Using 32 for each step, about how many times as much energy came out of the bigger one?' : 'How many times as far did the bigger one swing the instrument?', whole: true,
          slips: [[(what ? 10 : 32) ** up, what ? 'That’s the swing. Energy goes up faster.' : 'That’s the energy. The swing goes up more slowly.'], [(what ? 32 : 10) * up, 'Multiply again for each step. Don’t add.']],
          why: `It’s ${up} steps, so multiply ${up} times: ${Array.from({ length: up }, () => (what ? 32 : 10)).join(' × ')} = ${v}.${what ? ` The exact step is nearer 31.6, so it’s really about ${up === 2 ? '1,000' : '31,600'} times.` : ''}` })),
        sum('head-start', 0, 'seconds', (r) => until(r, (x) => ({ km: x.int(10, 60) * 4, near: x.int(3, 12) }), ({ km, near }) => km / 4 - near >= 3), ({ km, near }) => km / 4 - near, ({ km, near }, v) => ({
          scene: { text: [`A quake starts. Sensors close by feel its P waves, and ${near} seconds after the quake began, phones get an alert. The strong S waves go 4 km each second. A town is ${km} km from where it began.`] }, ask: 'How many seconds of warning does the town get?', whole: true,
          slips: [[km / 4, 'That’s when the shaking comes. The alert took some of that time.'], [km / 4 + near, 'The alert came after the quake began, so take its time off.'], [km / 6 - near, 'That’s for P waves. The strong shaking comes with S.']],
          why: `S waves take ${km} ÷ 4 = ${km / 4} seconds. The alert was out after ${near}. That leaves ${v}: enough to get under a table.` })),
      ],
      predict: [['center', (r): Draft => {
        // One square is 12 km, which is a wait of one second at these speeds.
        const place = (): [number, number] => [r.int(0, 10), r.int(0, 10)], far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
        const { towns, spots } = until(r, () => ({ towns: [place(), place(), place()], spots: [place(), place(), place()] }), ({ towns: t, spots: s }) => {
          const all = [...t, ...s], area = Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]))
          return area > 24 && all.every((a, i) => all.slice(0, i).every((b) => far(a, b) > 2.5)) && s.slice(1).every((x) => Math.max(...t.map((a) => Math.abs(far(a, x) - far(a, s[0])))) > 2.5 && t.some((a) => Math.abs(far(a, x) - far(a, s[0])) < 1.2))
        })
        const names = r.shuffle(['P', 'Q', 'R']), wait = towns.map((t) => to(far(t, spots[0]), 1))
        const bad = (i: number) => { const w = towns.map((t) => far(t, spots[i])), n = w.map((x, j) => Math.abs(x - wait[j])).reduce((b, x, j, all) => (x > all[b] ? j : b), 0); return `That’s ${num(Math.round(w[n]))} squares from ${'ABC'[n]}, and ${'ABC'[n]} waited ${num(wait[n])} seconds.` }
        const dots = [...towns.map(([x, y], i) => ({ x, y, name: 'ABC'[i] })), ...['P', 'Q', 'R'].map((n) => { const [x, y] = spots[names.indexOf(n)]; return { x, y, name: n } })]
        return { scene: { text: ['Three stations, A, B and C, felt the same quake. On this map each square is 12 km wide, and at these speeds a wait of one second between P and S means 12 km.'], rows: [['Station', 'Wait'], ...wait.map((w, i) => ['ABC'[i], `${num(w)} seconds`])], chart: { kind: 'grid', x: [0, 11], y: [0, 11], points: dots } },
          ask: 'Where did the quake begin?', options: spots.map((_, i) => (i === 0 ? good(names[i]) : opt(names[i], bad(i)))), then: `It began at ${names[0]}, which fits all three waits.`, why: 'One wait gives a circle around its station. A second circle leaves two places at most, and the third picks one.', look: 'Seconds are squares here. Count squares from the station that waited least.' }
      }]],
    },
    items: `
@sure two-numbers magnitude
? A quake can be a magnitude 6 in one town and a magnitude 4 in the next.
= false
> Magnitude is the size of the quake where it began, so there’s one for all. What differs from town to town is the shaking, which has a scale of its own.
@all shaking magnitude deep
Two towns are the same distance from the same quake. One shakes much harder.
? What could explain that?
= One stands on soft mud, and the other on solid rock
= The fault broke toward one town and away from the other
- One has a higher magnitude than the other ~ A quake has one magnitude, for everyone.
- One is in another country, with another scale ~ Borders change nothing in the ground.
> In 1989 a quake near San Francisco shook the soft ground by the bay hardest. Solid rock shook the least.
@wrong foretell noforecast warning
? Which line about foretelling quakes is wrong?
- Nobody has ever foretold a big one, with its day, place and size. ~ Right, says the U.S. Geological Survey.
- Scientists can give the odds for the next 30 years. ~ Right. That’s a forecast, like a chance of rain.
= The alert on a phone foretells a quake that hasn’t started.
- An alert can beat the shaking to you. ~ Right. Signals go far faster than waves in rock.
> The quake has begun by then. Sensors near it feel the P waves and send word ahead.
@all when-it-shakes drop
? You’re indoors, and the room begins to shake. What do the official rules say to do?
= Drop to your hands and knees
= Cover your head and neck, under a sturdy table if one’s near
= Hold on until it stops
- Run outside ~ Glass and brick come down by the walls, right where you’d be.
- Stand in a doorway ~ It covers nothing but your sides. Ready.gov says not to.
> Drop, cover, hold on. That’s from Ready.gov.
@order one-quake warning speeds
? You live 100 km from where a big quake begins. Put what happens in order.
+ The fault slips
+ Sensors close to it feel the first P waves
+ A light, quick jolt reaches you
+ The hard shaking reaches you
> The jolt is the P wave. If you feel one, you have some seconds before the S wave, so drop at once.`,
  }),
  skill({
    id: 'earth.volcanoes', title: 'Why some volcanoes explode', facts: 'helens magma steam ash recipe own',
    idea: 'Magma has gas dissolved in it, as a closed bottle of soda does. On the way up the pressure drops, and bubbles form. From runny magma they slip out, and lava pours. In thick magma they’re stuck. They swell until the magma bursts into ash. What makes it thick is mostly silica, the stuff of sand and glass.',
    hint: 'How thick is it, and how much gas is in it?',
    example: `| | Kilauea | Mount St. Helens
| Silica | 52% | 64%
| Water in it | 0.5% | 4%
| Its style | rivers of lava | blew its side off, 1980
> The numbers look close. But a bit more silica makes magma far thicker.
> Eight times the water makes far more steam, with no easy way out.`,
    make: {
      number: [
        sum('swell', 0, 'liters', (r) => { const top = r.pick([1, 2, 5, 10]); return { top, deep: top * r.int(4, 80) * 5, v: r.pick([1, 2, 3, 4, 5]) } }, ({ top, deep, v }) => v * deep / top, ({ top, deep, v }, a) => ({
          scene: { text: [`Gas deep in magma fills ${v === 1 ? '1 liter' : `${v} liters`} under ${deep} times the pressure of ordinary air. It rises to where the pressure is ${top === 1 ? 'that of ordinary air' : `${top} times that of ordinary air`}. Say it stays just as hot, so half the pressure means twice the room.`] }, ask: 'How many liters does it fill now?', whole: true,
          slips: [[v * (deep - top), 'Pressure works by times, not by minus. How many times smaller is it now?'], [deep / top, v === 1 ? 'Check the division.' : `That’s for each liter. There were ${v}.`]],
          why: `The pressure is ${num(deep / top)} times smaller, so the gas needs ${num(deep / top)} times the room: ${a} liters. In thick magma it can’t get it, and something gives.` })),
        sum('steam', 0, 'cubic meters', (r) => ({ w: by(r, 0.5, 6, 0.5), m: r.int(1, 8) }), ({ w, m }) => m * 2500 * w / 100 * 1.7, ({ w, m }, v) => ({
          scene: { rows: [['Magma', `${m === 1 ? '1 cubic meter' : `${m} cubic meters`}, at 2,500 kg each`], ['Water in it', `${num(w)}% of the weight`], ['Steam', '1.7 cubic meters for each kg, at 100°C in ordinary air']] }, ask: 'If all the water comes out as steam and cools to 100°C, how many cubic meters is that?',
          slips: [[m * 2500 * w / 100, 'That’s how many kilograms of water. Now turn it into steam.'], [m * w / 100 * 1.7, 'Start from the magma’s weight in kilograms.'], [m * 2500 * w * 1.7, `${num(w)}% is ${num(to(w / 100, 3))}.`]],
          why: `${num(m * 2500)} kg × ${num(to(w / 100, 3))} = ${num(to(m * 25 * w, 1))} kg of water, times 1.7 is ${v}. That’s out of ${m === 1 ? 'one cubic meter' : `${m} cubic meters`} of rock.` })),
      ],
      predict: [['which-bursts', (r): Draft => {
        const thin = { s: r.int(46, 53), w: by(r, 0.2, 1, 0.1) }, thick = { s: r.int(62, 74), w: by(r, 3, 6, 0.5) }, flip = r.bool(), [a, b] = flip ? [thick, thin] : [thin, thick], name = r.shuffle(['Orrin', 'Tamsa']), burst = name[flip ? 0 : 1], pour = name[flip ? 1 : 0]
        return { scene: { text: ['Two made-up volcanoes are about to erupt.'], rows: [['', name[0], name[1]], ['Silica', `${a.s}%`, `${b.s}%`], ['Water', `${num(a.w)}%`, `${num(b.w)}%`]] }, ask: 'Which one is more likely to explode?', options: [good(burst), opt(pour, 'Its magma is runny and has little gas. Bubbles slip out, and lava pours.')], then: `${burst} is the one to keep far away from.`, why: 'More silica makes magma thicker, and more water makes more bubbles. Thick and full of gas is the bad pair.' }
      }]],
    },
    items: `
@order going-off magma helens
? Put an explosive eruption in order.
+ Thick magma with water in it starts to rise
+ The pressure on the magma drops
+ Bubbles form, and can’t get out
+ The bubbles swell until the magma bursts into ash
> Shake a bottle of soda and open it. It’s the same thing, with rock.
@sure ash-soft ash
? Volcanic ash is soft, like the ash of burnt wood.
= false
> Nothing has burned. It’s magma torn to bits, so it’s tiny splinters of rock and glass. It grinds away at machines and can stop a jet’s engines.
@wrong kilauea helens magma
? Which line about Kilauea, in Hawaii, is wrong?
- Its lava is runny. ~ Right. It’s low in silica, as lava goes.
- Its bubbles get out easily. ~ Right. So most of its eruptions are quiet.
= With magma like that, it can’t ever explode.
- Its lava can go faster than you walk. ~ Right: up to 10 km an hour, and more in a steep channel.
> It has, when magma met water in the ground. The water flashes to steam, and that needs no thick magma.
@all shape magma own
A volcano is wide and low, like a shield lying on the ground. You’ve seen no eruption.
? What would you guess about it?
= Its lava was runny and spread far
= Its magma was low in silica
- Its magma was thick and full of gas ~ Thick lava piles up close by, or blows to bits.
- Its eruptions were mostly explosions ~ Then you’d find ash and broken rock, not sheets of lava.
> A volcano is a heap of its own eruptions, so its shape is its diary.
@predict plugged magma own
Gas has been hissing from a volcano for months. Then a thick plug of rock sets in its throat. The hissing stops, and magma goes on rising.
? What should people nearby expect?
- That it’s going back to sleep ~ The gas is still coming. It just can’t get out.
= That it’s more dangerous than before
- That nothing has changed ~ The gas had a way out, and now it hasn’t.
< Pressure builds under the plug.
> A quiet volcano isn’t always a calm one. That’s why scientists watch its gas and its small quakes, and whether the ground swells.
@choose thickness magma helens recipe
? What makes one magma so much thicker than another?
= Its silica links up into long, tangled chains
- Its iron sinks and leaves the rest behind ~ Runny magma has more iron in it, not less.
- Its bubbles stir it until it sets ~ Bubbles do the bursting. The thickness is there before them.
- Its heat dries it out, the way an oven would ~ Hotter magma runs more easily, not less.
> A bowl of cooked spaghetti is harder to stir than a bowl of rice. Long chains do that.`,
  }),
] }
