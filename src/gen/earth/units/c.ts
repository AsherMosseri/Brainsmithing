// Air and water: why wind blows and which way, how much water air can hold,
// storms and what to do in them, and tides. Physics has thunder's distance, so
// here it's a storm that's moving.

import { good, num, opt, skill, type Draft, type Unit } from '../../plain/kit.ts'
import { by, clock, some, sum, to, until } from '../help.ts'

/** The most water vapor a cubic meter of air can hold, in grams, by its temperature in °C. */
export const HOLDS: readonly (readonly [number, number])[] = [[0, 4.85], [5, 6.8], [10, 9.4], [15, 12.8], [20, 17.3], [25, 23], [30, 30.4]]
const table = (from = 0): string[][] => [['Air at', 'Holds at most'], ...HOLDS.slice(from).map(([t, g]) => [`${t}°C`, `${num(g)} grams`])]
const most = (t: number): number => HOLDS.find(([x]) => x === t)![1]

const SIDES = ['north', 'east', 'south', 'west'] as const

export const AIR: Unit = { title: 'Air and water', skills: [
  skill({
    id: 'earth.wind', title: 'Why wind blows, and which way', facts: 'pressure spin fronts breeze own',
    idea: 'Air pushes from high pressure toward low, hardest where the pressure changes fastest. But the Earth turns. So in its northern half, wind circles counterclockwise around a low and clockwise around a high. The southern half does the reverse. Air rises in a low and makes clouds. In a high it sinks, and the sky clears.',
    hint: 'Northern half: counterclockwise around a low, clockwise around a high. Southern half: the reverse.',
    example: `\` 1016  1012  1010
\` 1012  1002  1008
\` 1014  1010  1012
> These are air pressures, with north at the top. The low is in the middle.
> Suppose it’s in the U.S. Wind goes around it counterclockwise. So on its east side it blows toward the north, and is called a south wind.
> A wind is named for where it’s from. Air from the south is often warm and damp, so warm air rides up the east side of a low.`,
    make: {
      number: [
        sum('front', 0, 'minutes', (r) => until(r, (x) => ({ km: x.int(4, 40) * 5, v: x.pick([20, 25, 30, 40, 50, 60]) }), ({ km, v }) => Number.isInteger(km * 60 / v) && km * 60 / v >= 20 && km * 60 / v <= 600), ({ km, v }) => km * 60 / v, ({ km, v }, a) => ({
          scene: { text: [`At noon a cold front is ${km} km west of town, coming east at ${v} km/h.`] }, ask: 'How many minutes after noon should the wind turn and the air start to cool?', whole: true,
          slips: [[km / v, 'That’s in hours.'], [v * 60 / km, 'Distance over speed, not speed over distance.']], why: `${km} ÷ ${v} × 60 = ${a} minutes. A front is an edge you can time: warm, damp air ahead of it, and cooler, drier air behind.` })),
      ],
      predict: [
        ['wind-from', (r): Draft => {
          const low = r.bool(), north = r.bool(0.75), side = r.int(0, 3), mid = low ? r.int(99, 100) * 10 + r.int(0, 8) : r.int(103, 104) * 10 - r.int(0, 8), out = (): number => mid + (low ? 1 : -1) * r.int(4, 14)
          const rows = [0, 1, 2].map((y) => [0, 1, 2].map((x) => `${x === 1 && y === 1 ? mid : out()}`.padStart(4)).join('  '))
          // Around a low in the north, counterclockwise: on its north side the air is heading west, so it's from the east.
          const counter = low === north, from = SIDES[(side + (counter ? 1 : 3)) % 4], wrong = SIDES[(side + (counter ? 3 : 1)) % 4], away = SIDES[side], back = SIDES[(side + 2) % 4], around = counter ? 'counterclockwise' : 'clockwise'
          return { scene: { text: [`Air pressures on a map of part of ${north ? 'Canada' : 'Australia'}. North is at the top.`], code: rows }, ask: `You’re halfway along the ${away} edge. Where is the wind mostly from?`, options: [good(`The ${from}`), opt(`The ${wrong}`, `That would be right if air went around it ${counter ? 'clockwise' : 'counterclockwise'}.`), opt(`The ${away}`, 'That would be straight in toward the middle. The turning Earth bends it aside.'), opt(`The ${back}`, 'That would be straight out from the middle. The turning Earth bends it aside.')],
            then: `The wind is from the ${from}.`, why: `The middle is a ${low ? 'low' : 'high'}. ${north ? 'In the northern half of the world' : 'South of the equator it’s the other way around: there'}, air circles a ${low ? 'low' : 'high'} ${around}.` }
        }],
        ['which-front', (r): Draft => {
          const kind = r.pick(['cold', 'warm', 'none'] as const), t = r.int(16, 24), jump = r.int(6, 11), p = r.int(1002, 1010)
          const temps = kind === 'cold' ? [t, t + 1, t + 1 - jump, t - jump] : kind === 'warm' ? [t - jump, t - jump, t - 1, t] : [t, t + 1, t + 1, t], from = kind === 'cold' ? ['south', 'south', 'northwest', 'northwest'] : kind === 'warm' ? ['east', 'east', 'south', 'south'] : ['south', 'south', 'south', 'south'], air = kind === 'cold' ? [p + 2, p, p + 2, p + 5] : kind === 'warm' ? [p + 5, p + 2, p, p] : [p, p, p + 1, p]
          return { scene: { text: ['A weather station in Kansas, on one afternoon.'], rows: [['Hour', '°C', 'Wind', 'Pressure'], ...[1, 2, 3, 4].map((h, i) => [`${h} PM`, `${temps[i]}`, from[i], `${air[i]}`])] }, ask: 'What went past between 2 and 3?', options: [kind === 'cold' ? good('A cold front') : opt('A cold front', kind === 'warm' ? 'It got warmer, not colder.' : 'It would have turned colder within the hour.'), kind === 'warm' ? good('A warm front') : opt('A warm front', kind === 'cold' ? 'It got colder, not warmer.' : 'It would have turned warmer, and the wind would have shifted.'), kind === 'none' ? good('No front at all') : opt('No front at all', 'The wind turned and the temperature jumped, in the same hour.')],
            then: kind === 'none' ? 'Nothing much changed.' : `A ${kind} front came through.`, why: 'A front is the edge between two kinds of air. As it goes by, the temperature jumps and the wind shifts within an hour or so.' }
        }],
      ],
    },
    items: `
@wrong four-winds pressure spin
? Four lines about wind in the U.S. Which one is wrong?
- Air pushes from high pressure toward low. ~ Right. That’s what starts it.
- The turning Earth bends its path to the right. ~ Right. South of the equator it’s to the left.
= A north wind blows toward the north.
- Lines of equal pressure crowded together mean a strong wind. ~ Right. The push is stronger there.
> It’s from the north. Winds are named for where they’re from, since that tells what they bring.
@all low-coming pressure fronts
The pressure has been falling all day. A low is on its way.
? What goes with that?
= Air near the ground flowing in toward it
= Air rising in the middle
= Clouds, and maybe rain
- Clear skies, since the air is thin ~ Rising air cools, and its water comes out as cloud.
- Calm air, since the pressure is low ~ It’s the difference that makes wind, and there’s a big one around a low.
> In a high it’s all the other way. Air sinks, warms up, and the clouds dry out.
@order sea-breeze breeze own
A hot day at the beach. The wind comes in off the water by the afternoon.
? Put the reasons in order.
+ The sun heats the sand faster than the sea
+ Air over the land warms up and rises
+ The pressure over the land drops a little
+ Cooler air from the sea flows in under the warm air
> At night the land cools faster than the water, and it all runs the other way.
@sure still-high pressure own
? If the pressure is the same everywhere for hundreds of kilometers, there’ll be hardly any wind.
= true
> High or low makes no difference by itself. Wind needs one place to be higher than the next.
@predict space-view spin own
You’re looking down from space at a hurricane near Florida.
? Which way does it turn?
- Clockwise ~ South of the equator they do.
= Counterclockwise
- Either way, by chance ~ Something that big and slow feels the Earth turning, so it isn’t left to chance.
< Counterclockwise, as storms do north of the equator.
> Air rushes in toward the low from all sides, and each stream is bent to its right. Together they make it spin to the left.`,
  }),
  skill({
    id: 'earth.dew', title: 'Humidity and the dew point', facts: 'holds dewpoint fog own',
    idea: 'Warm air can hold far more water vapor than cold air. Cool any air enough and it’s full. That temperature is its dew point. Go below it and water comes out: dew, fog, a wet glass. Relative humidity says how full the air is now, so it falls as a day warms up, even with just as much water there.',
    hint: 'How much water is there, and how much could air this warm hold?',
    example: `| Air at | Holds at most
| 10°C | 9.4 grams
| 20°C | 17.3 grams
| 30°C | 30.4 grams
> That’s for each cubic meter. Say the air at 30°C has 17.3 grams in it. It’s 17.3 ÷ 30.4, or 57% full.
> Cool it to 20°C and it’s 100% full. So its dew point is 20°C.
> A cold can at 5°C is far below that. It’ll be dripping within minutes.`,
    make: {
      number: [
        sum('how-full', 0, '%', (r) => { const i = r.int(1, 6); return { t: HOLDS[i][0], g: by(r, 2, to(HOLDS[i][1] * 0.95, 1), 0.1) } }, ({ t, g }) => 100 * g / most(t), ({ t, g }, v) => ({
          scene: { rows: table(1), text: [`The air is at ${t}°C and has ${num(g)} grams of water vapor in each cubic meter.`] }, ask: 'What’s its relative humidity, in percent?',
          slips: [[100 * g / 30.4, 'Compare it with the most that air this warm can hold.'], [100 * (1 - g / most(t)), 'That’s how much room is left.'], [100 * most(t) / g, 'What’s there goes on top, and the most it could hold goes under it.']],
          why: `Air at ${t}°C holds ${num(most(t))} grams at most. ${num(g)} ÷ ${num(most(t))} is ${v}%.` })),
        sum('dew-point', 0, '°C', (r) => { const at = r.int(1, 5), up = r.int(at + 1, 6); return { dew: HOLDS[at][0], t: HOLDS[up][0], full: Math.round(100 * HOLDS[at][1] / HOLDS[up][1]) } }, ({ dew }) => dew, ({ dew, t, full }) => ({
          scene: { rows: table(), text: [`The air is at ${t}°C, and the relative humidity is ${full}%.`] }, ask: 'What’s its dew point, to the nearest line of the table, in °C?', whole: true,
          slips: [[t * full / 100, 'It’s the water that’s shared out by percent, not the temperature.'], [t, 'At that temperature there’s still room for more.']],
          why: `${full}% of ${num(most(t))} is about ${num(to(most(t) * full / 100, 1))} grams. Air is full with that at ${dew}°C.`, look: 'First find how many grams there are.' })),
        sum('comes-out', 0, 'grams', (r) => { const i = r.int(3, 6), j = r.int(0, i - 2); return { t: HOLDS[i][0], cold: HOLDS[j][0], full: r.int(12, 19) * 5, room: r.int(3, 30) * 10 } }, ({ t, cold, full, room }) => room * (most(t) * full / 100 - most(cold)), ({ t, cold, full, room }, v) => ({
          scene: { rows: table(), text: [`A room of ${room} cubic meters is at ${t}°C and ${full}% humidity. The heat goes off, and it cools to ${cold}°C.`] }, ask: 'How many grams of water have to come out of the air?',
          slips: [[room * (most(t) - most(cold)), `It wasn’t full. It had ${full}% of the most it could hold.`], [most(t) * full / 100 - most(cold), 'That’s for one cubic meter.'], [room * most(t) * full / 100, 'Some of it stays in the air, even cold.']],
          why: `There were ${num(to(most(t) * full / 100, 3))} grams in each cubic meter, and ${num(most(cold))} can stay. The difference, times ${room}, is ${v} grams. Look for it on the windows.` })),
      ],
    },
    items: `
@predict stickier dewpoint own
Say it’s like this one afternoon in two cities.
| | Miami | Phoenix
| Air | 86°F | 106°F
| Dew point | 76°F | 40°F
? In which city does sweat dry faster?
- Miami, since it’s 20 degrees cooler ~ The air there is over 70% full of water already, so sweat goes into it slowly.
= Phoenix, though it’s 20 degrees hotter
- It’s the same, since sweat is just water ~ How fast water dries depends on the air it goes into.
< In Phoenix it’s gone almost before you notice. In Miami it sits on you.
> People feel the dew point more than the percent. Under 55°F feels dry. Over 65°F feels heavy.
@sure morning-drop holds dewpoint own
At 6 AM it’s 60°F, with 95% humidity. At 3 PM it’s 85°F, with 42%.
? Most of the water must have left the air during the day.
= false
> The air got warmer, so it could hold more. The same water fills less of it. The dew point has hardly moved.
@wrong four-humid holds dewpoint
? Which line about water in the air is wrong?
- Warm air can hold more vapor than cold air. ~ Right: at 30°C, over three times as much as at 10°C.
- At the dew point, relative humidity is 100%. ~ Right. That’s what the dew point means.
- The dew point is never above the temperature of the air. ~ Right. Air can’t hold more than its fill for long.
= Air at 0°C and 100% humidity has more water in it than air at 30°C and 50%.
> Air at 0°C is full with under 5 grams. Half of what air at 30°C can hold is 15.
@all wet-glass holds dewpoint own
An ice-cold glass stands on a table outside and gets wet. A dry book beside it stays dry.
? What’s true?
= The water came out of the air
= The glass is colder than the air’s dew point
= The book is warmer than the air’s dew point
- The water came through the glass ~ Glass doesn’t leak. An empty glass from the freezer gets wet too.
> The same thing, on blades of grass at dawn, is dew. On a mirror, it’s your shower.
@predict winter-air holds own
On a cold day the air outside is at 0°C and full of water: 100%. It comes indoors and is warmed to 20°C, with nothing added.
? How does it feel in there?
= Dry
- Damp, since it was full outside ~ Full at 0°C is under 5 grams. That’s little for warm air.
- Just as damp as outside ~ The water is the same, but now there’s room for far more.
< It’s down to 28%. Lips crack, and doorknobs spark.
> 4.85 ÷ 17.3 is 28%. Heating air doesn’t dry it out. It makes room.
@order ground-fog fog dewpoint
? Put a foggy morning together, in order.
+ The sun sets, and the sky is clear
+ The ground loses its heat to the sky
+ Air close to the ground cools to its dew point
+ Tiny drops form, and hang there as fog
> A breeze would mix in warmer air from above and spoil it. So would clouds, which keep the heat in.`,
  }),
  skill({
    id: 'earth.storms', title: 'Storms, and what to do', facts: 'recipe-storm florida rumble watch tornado surge hurricane eighth flood own',
    idea: 'A thunderstorm needs damp air, warm air under cold, and something to lift it. A hurricane runs on warm sea water, so it weakens over land. A watch means it could happen: get ready. A warning means it’s here or close: act now. If you hear thunder, lightning can hit you. Stay in until 30 minutes after the last thunder.',
    hint: 'Watch: be ready. Warning: act now.',
    example: `| Flash, then thunder | 20 seconds: about 4 miles
| Ten minutes later | 10 seconds: about 2 miles
> Sound takes about 5 seconds for each mile, so divide the wait by 5.
> The storm came 2 miles in 10 minutes. It could be overhead in 10 more.
> You should have been indoors at the first rumble. Lightning can strike more than 10 miles from the rain.`,
    make: {
      number: [
        // Thunder carries about 10 miles, so nobody counts from farther off.
        sum('coming', 0, 'miles an hour', (r) => until(r, (x) => ({ a: x.int(5, 10), b: x.int(1, 7), m: x.pick([5, 6, 10, 12, 15, 20]) }), ({ a, b, m }) => a > b && (a - b) * 60 / m <= 60 && (a - b) * 60 / m >= 10 && Number.isInteger((a - b) * 60 / m)), ({ a, b, m }) => (a - b) * 60 / m, ({ a, b, m }, v) => ({
          scene: { text: [`From indoors, you count ${a * 5} seconds between a flash and its thunder. ${m} minutes later it’s ${b * 5} seconds. Sound takes about 5 seconds for each mile, and the storm is heading straight for you.`] }, ask: 'About how many miles an hour is it going?', whole: true,
          slips: [[a - b, `That’s how many miles it came, in ${m} minutes.`], [(a - b) * 5 * 60 / m, 'Turn the seconds into miles first.'], [a * 60 / m, 'It hasn’t reached you. It only got closer.']],
          why: `It went from ${some(a, 'mile')} away to ${b}: ${some(a - b, 'mile')} in ${m} minutes, or ${v} in an hour.` })),
        sum('wait-more', 0, 'minutes', (r) => until(r, (x) => { const start = x.int(13, 18) * 60 + x.int(0, 40); return { start, rolls: [0, x.int(4, 12), x.int(14, 26)], now: x.int(3, 27) } }, () => true), ({ now }) => 30 - now, ({ start, rolls, now }, v) => ({
          scene: { text: [`A game stops for lightning. Thunder is heard at ${rolls.map((x) => clock(start + x)).join(', at ').replace(/, (at [^,]*)$/, ' and $1')}. It’s now ${clock(start + rolls[2] + now)}, and nobody has heard any since.`] }, ask: 'By the official rule, how many more minutes until it’s safe to go back out?', whole: true,
          slips: [[30 - now - (rolls[2] - rolls[1]), 'The wait starts over each time it thunders.'], [30, `${some(now, 'minute')} of it ${now === 1 ? 'has' : 'have'} gone by already.`], [now, 'That’s how long it’s been. How much is left?']],
          why: `Wait 30 minutes after the last thunder. That was at ${clock(start + rolls[2])}, ${some(now, 'minute')} ago, so ${v} more. It doesn’t matter if the rain has stopped.` })),
        sum('damage', 1, 'times', (r) => r.pick([[80, 100], [100, 110], [90, 100], [75, 90], [100, 120], [120, 130], [110, 130], [130, 150], [85, 95], [95, 110], [75, 85], [115, 130], [140, 155], [80, 95], [105, 120], [125, 140]] as const), ([a, b]) => (b / a) ** 8, ([a, b], v) => ({
          scene: { text: ['From what past hurricanes cost, NOAA finds that the damage grows with about the 8th power of the wind’s speed. That’s eight of the speed multiplied together. So twice the wind does 256 times the damage.'], rows: [['Storm P', `winds of ${a} mph`], ['Storm Q', `winds of ${b} mph`]] }, ask: 'How many times as much damage would you expect from Q, if all else is alike?',
          slips: [[b / a, 'That’s how many times as fast. Now raise it to the 8th power.'], [8 * b / a, 'It’s eight factors, not times 8.'], [(b / a) ** 2, 'That’s the 2nd power.']],
          why: `${b} ÷ ${a} is ${num(to(b / a, 3))}, and that to the 8th power is ${v}. A little more wind is a lot more harm.` })),
      ],
    },
    items: `
@all tornado-now watch tornado
A tornado warning comes to your phone, and you’re in a house.
? What do the official rules say to do?
= Go to the lowest floor, or a basement if there is one
= Get into a small room in the middle, away from windows
= Cover your head and neck
- Wait for the siren before you move ~ A warning means one has been seen, or shows on radar. Go now.
- Drive off to get out of its way ~ A car is no shelter, and roads can jam or flood.
> This is from the National Weather Service. A mobile home isn’t safe in a tornado, so people there should get to a sturdy building early.
@wrong lightning-lines rumble
? Which line about lightning is wrong?
- A car with a metal roof and its windows up is a fair second choice. ~ Right. The metal carries the current around you.
- Stay off corded phones and out of the shower. ~ Right. Wires and pipes can carry it in.
= Once the rain stops, it’s safe to go back out.
- A picnic shelter or a dugout doesn’t count as indoors. ~ Right. Indoors means a closed building. Its wires and pipes lead the current into the ground, which is why you don’t touch them.
> Wait 30 minutes after the last thunder. Lightning can hit miles from the rain.
@predict flooded-road flood
At night a street is under fast-moving water, about a foot deep. A small car drives into it.
? What’s likely to happen?
- It gets through, since a car weighs over a ton ~ Water lifts it, and then there’s nothing left to grip with.
= It’s carried off
- The engine stalls, and it sits there safely ~ It may stall. Then the water pushes it.
< A foot of moving water carries off most cars. Two feet will take an SUV.
> You can’t see whether the road is still there, either. The official words are “Turn around, don’t drown.”
@sure category surge hurricane
? A Category 1 hurricane is a small worry, since the number says how dangerous the storm is.
= false
> The number says only how fast the wind is. It leaves out the sea pushed ashore and the rain, and for years those have killed far more people than the wind.
@order hurricane-grows hurricane
? Put the birth of a hurricane in order.
+ Thunderstorms gather over warm sea
+ Damp air rises, and pressure at the sea drops
+ More air rushes in, and picks up water
+ The winds pass 74 miles an hour
> Each gram of vapor gives back its heat when it turns to cloud. That’s the engine. Over land or cold water it runs out of fuel.
@sure watch-worse watch
? A tornado watch is more serious than a tornado warning.
= false
> A watch says that conditions are right, over many counties and for hours. A warning says that one has been seen, or shows on radar, near you.
@choose afternoon recipe-storm florida
? Florida has thunderstorms on more days than any other state. What’s behind that?
= Warm, damp air, with a sea breeze on both coasts to lift it
- Cold fronts coming through on most days of the summer ~ Few of them get that far south in summer.
- High mountains inland that push the wind upward ~ Its highest hill is about 100 meters.
- Cold sea on both sides, which chills the air above it ~ The sea there is warm, and that’s where the water comes from.
> All three parts are there on a summer afternoon: damp air, hot ground under cooler air, and breezes from two sides that meet in the middle.`,
  }),
  skill({
    id: 'earth.tides', title: 'Tides and currents', facts: 'bulges lunar-day springs fundy winds conveyor rip own',
    idea: 'The Moon pulls the Earth’s near side harder than its far side. That gives the sea two bulges, and most coasts turn through both: two high tides a day. The Moon moves on meanwhile, so they come about 50 minutes later each day. Currents are different: wind drives the top ones, and cold and salt the deep ones.',
    hint: 'Two highs in 24 hours and 50 minutes.',
    example: `| Tide | Time | Height
| High | 6:10 AM | 5.8 feet
| Low | 12:22 PM | 0.4 feet
| High | 6:35 PM | 5.6 feet
> From high to low is a bit over 6 hours, and from one high to the next is 12 hours 25 minutes.
> Tomorrow morning’s high comes at about 7:00.
> The Sun pulls too. At new and full moon they line up, and the highs are higher and the lows lower.`,
    make: {
      number: [
        // Never one where the answer is a number that could be copied off the page.
        sum('under-keel', 1, 'feet', (r) => until(r, (r) => ({ deep: by(r, 3, 9, 0.5), draft: by(r, 2, 5, 0.5), hi: by(r, 4, 9, 0.1), lo: by(r, 0.1, 1.2, 0.1), hi2: by(r, 4, 9, 0.1), start: r.int(300, 420), low: r.bool() }), ({ deep, draft, hi, lo, hi2, low }) => { const tide = low ? lo : hi2; return deep + lo - draft >= 1 && hi !== hi2 && deep !== draft && tide !== draft && to(deep + tide, 1) !== 2 * draft }), ({ deep, draft, hi2, lo, low }) => deep + (low ? lo : hi2) - draft, ({ deep, draft, hi, lo, hi2, start, low }, v) => ({
          scene: { text: [`On the chart a channel is marked ${num(deep)} feet deep. Tides are added to that. A boat reaches ${num(draft)} feet below the water.`], rows: [['Tide', 'Time', 'Height'], ['High', clock(start), `${num(hi)} ft`], ['Low', clock(start + 372), `${num(lo)} ft`], ['High', clock(start + 745), `${num(hi2)} ft`]] }, ask: `How much water is under the boat at ${clock(start + (low ? 372 : 745))}, in feet?`,
          slips: [[deep + (low ? lo : hi2), 'That’s how deep the water is. Take off what the boat fills.'], [deep + hi - draft, 'Look at the time. That’s the morning’s high.'], [deep - draft, 'Add the tide to what’s on the chart.']],
          why: `The water is ${num(deep)} + ${num(low ? lo : hi2)} = ${num(to(deep + (low ? lo : hi2), 1))} feet deep. Less ${num(draft)}, that’s ${v}.` })),
        sum('later', 0, 'minutes', (r) => ({ d: r.int(2, 9), start: r.int(300, 660) }), ({ d }) => 50 * d, ({ d, start }, v) => ({
          scene: { text: [`High tide this morning was at ${clock(start)}. A day by the Moon is about 24 hours and 50 minutes long.`] }, ask: `In ${d} days, about how many minutes later on the clock will that same tide come?`, whole: true,
          slips: [[50, 'That’s for one day.'], [25 * d, 'That’s from one high to the next, which is half a Moon day.']],
          why: `50 minutes a day, for ${d} days, is ${v}. So it comes at about ${clock(start + 50 * d)}.` })),
      ],
      predict: [['which-day', (r): Draft => {
        const mid = by(r, 3, 4, 0.1), swing = r.shuffle([by(r, 3, 3.6, 0.1), by(r, 2, 2.4, 0.1), by(r, 1.2, 1.6, 0.1)]), day = ['4th', '8th', '12th'], full = r.bool(), order = [...swing].sort((a, b) => b - a), key = swing.indexOf(order[full ? 0 : 2]), rows = swing.map((s, i) => [day[i], `${num(to(mid + s, 1))} ft`, `${num(to(mid - s, 1))} ft`])
        return { scene: { rows: [['Day', 'High', 'Low'], ...rows] }, ask: full ? 'Which day is nearest to a full or a new moon?' : 'Which day is nearest to a half moon?', options: day.map((d, i) => (i === key ? good(`The ${d}`) : opt(`The ${d}`, `The water moves ${num(to(2 * swing[i], 1))} feet between high and low then. That isn’t the ${full ? 'most' : 'least'}.`))),
          then: `On the ${day[key]} it moves ${num(to(2 * swing[key], 1))} feet, the ${full ? 'most' : 'least'} of the three.`, why: 'At new and full moon the Sun and Moon pull along one line, and tides swing the most. At half moon they pull across each other, and tides swing the least.', look: 'Take the low from the high.' }
      }]],
    },
    items: `
@sure one-side bulges
? It’s high tide only on the side of the Earth that faces the Moon.
= false
> There’s one on the far side too. The Moon pulls the near water more than the Earth, and the Earth more than the far water. So the sea is stretched both ways.
@wrong four-tides fundy springs lunar-day
? Which line about tides is wrong?
- Some coasts have only one high tide a day. ~ Right. Parts of the Gulf Coast do, since land gets in the way.
- The shape of a bay can make tides huge. ~ Right. The highest are in the Bay of Fundy, in Canada.
= Spring tides come only in spring.
- The Sun has a hand in tides too. ~ Right. It’s far away, but enormous.
> They come twice a month, at new and full moon, all year round. The name is from water springing up.
@all rip-current rip
You’re swimming, and a rip current is pulling you away from the beach.
? What does NOAA say to do?
= Stay calm, and don’t fight it
= Swim along the shore, then in at an angle
= If you can’t get out of it, float and wave for help
- Swim straight for the beach, as hard as you can ~ It can flow faster than anyone swims. That’s how people wear out.
> It pulls you out, not under, and most are less than 25 meters wide. A short swim along the shore is often enough.
@predict west-coast winds own
Los Angeles and Charleston are about as far north as each other. In August, one of them has much colder sea water.
? Which one?
= Los Angeles, with a current from the north
- Charleston, with a current from the north ~ The Gulf Stream runs past there, from the south.
- Neither, since they get the same sun ~ The sun is the same. The water has come from different places.
< The sea at Los Angeles is colder.
> Around each ocean, currents run in big circles. They carry warm water up the east coast of the U.S., and cold water down the west coast.
@order slow-belt conveyor
? Put the slow trip of the deep ocean in order.
+ The Gulf Stream brings warm, salty water north
+ It gives its heat to the cold air
+ Cold and salty now, it sinks
+ It creeps south along the bottom
> A whole round takes about 1,000 years. Some of the water coming up today went down in the Middle Ages.
@sure fundy-lat fundy own
? Two towns at the same latitude, on the same ocean, must have tides of about the same height.
= false
> A bay that narrows can pile the water up, and a wide-open coast doesn’t. The Moon starts the tide, and the shore decides how high it gets.`,
  }),
] }
