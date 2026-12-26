// Motion: units and rough answers, speed, acceleration, falling, and two
// directions at once.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import { by, G, sum, to } from '../help.ts'

/** A line graph with a point every so many seconds. */
const graph = (title: string, every: number, values: readonly number[], step: number): Diagram => ({ kind: 'chart', form: 'trend', title, along: values.map((_, i) => `${i * every} s`), values: [...values], step })

export const MOTION: Unit = { title: 'Motion', skills: [
  skill({
    id: 'sci.phys.units', title: 'Units and rough answers', facts: 'conv orbiter estimate own',
    idea: 'A number with no unit says nothing: 30 could be a walk or a highway. So carry the units along, and cancel them the way you cancel factors. If you’re after meters and the units come out as seconds, something went wrong, and you know before anyone tells you. To change a unit, multiply by a fraction worth 1, like 1,000 meters over 1 kilometer. And guess roughly first. A rough answer catches a wrong button.',
    hint: 'Write the unit beside every number. Units cancel like factors.',
    example: `| Start with | 72 km in 1 hour
| Kilometers to meters | 72,000 m in 1 hour
| Hours to seconds | 72,000 m in 3,600 s
| Divide | 20 m/s
> m/s is read “meters per second”.
> Rough check: 72 km/h is a car on a road. In one second it passes a bit over four car lengths. That fits.`,
    make: {
      number: [
        sum('kmh', 1, 'm/s', (r) => r.int(5, 26) * 5, (v) => v / 3.6, (v, a) => ({ scene: { text: [`A car goes ${v} km/h.`] }, ask: 'How fast is that in meters per second?', slips: [[v * 3.6, 'That multiplies by 3.6. Each m/s is worth 3.6 km/h, so there are fewer of them.'], [v * 1000 / 60, 'That’s meters in a minute. An hour is 3,600 seconds.']], why: `${v} km is ${num(v * 1000)} meters, and an hour is 3,600 seconds. ${num(v * 1000)} ÷ 3,600 = ${a}.`, look: 'Turn the kilometers into meters first, then the hour into seconds.' })),
        sum('floor', 0, 'cm²', (r) => [by(r, 1.5, 6, 0.5), by(r, 2, 8, 0.5)] as const, ([a, b]) => a * b * 10_000, ([a, b], v) => ({ scene: { text: [`A floor is ${a} meters by ${b} meters. A square centimeter is written cm².`] }, ask: 'What’s its area in square centimeters?', slips: [[a * b * 100, 'A square meter is 100 centimeters both ways, so it holds 100 × 100 of them.'], [a * b, 'That’s in square meters.']], why: `${num(a * 100)} cm × ${num(b * 100)} cm = ${v} cm². Each square meter holds 10,000 of them, not 100.` })),
        sum('drip', 1, 'liters', (r) => r.int(2, 18) * 5, (n) => n * 1440 / 20 / 1000, (n, v) => ({ scene: { text: [`A faucet drips ${n} times a minute. About 20 drips make a milliliter, and 1,000 milliliters make a liter.`] }, ask: 'About how many liters drip away in a day?', slips: [[n * 1440 / 20, 'That’s in milliliters.'], [n * 60 / 20 / 1000, 'That’s one hour. A day has 24.'], [n * 1440 / 1000, 'It takes 20 drips to make each milliliter.']], why: `A day has 1,440 minutes, so ${num(n * 1440)} drips. ÷ 20 is ${num(n * 72)} milliliters, or ${v} liters.` })),
      ],
    },
    items: `
@predict orbiter orbiter
One team works out a spacecraft’s small pushes in pounds of force. The other team’s program takes the numbers as metric.
? What happens on the way to Mars?
= Its path is reckoned wrong, and it comes in too low
- The computer notices that the numbers are in pounds ~ A bare number looks the same in any unit.
- Nothing, since a push is a push in any unit ~ The push is the same. The number for it isn’t: a pound of force is about 4.4 newtons.
< In 1999 NASA’s Mars Climate Orbiter came too close to Mars and burned up in its air.
> The number was right and its unit was missing. That was enough to lose a spacecraft.
@all speeds own
? Which of these could be a speed?
= Millimeters in a day
= Miles in a minute
- Seconds for each meter ~ That’s a speed upside down. A bigger number would mean slower.
- Meters times seconds ~ Speed is distance divided by time, not multiplied by it.
> Any distance over any time will do. Hair grows at one kind, and a rocket flies at the other.
@wrong train own
? Someone works out how far a train goes in 1 hour 15 minutes at 80 km/h. Which line is wrong?
- The speed is 80 kilometers for each hour. ~ Right, and it says what the units are.
= 1 hour 15 minutes is 1.15 hours.
- Kilometers per hour times hours leaves kilometers. ~ Right. The hours cancel.
- So multiply the speed by the time. ~ Right.
> 15 minutes is a quarter of an hour, so it’s 1.25 hours, and the train goes 100 km.
@wrong sizes own
| Thing | Rough size
| The height of a door | 2 meters
| The mass of a car | 1,500 kilograms
| The thickness of a sheet of paper | 1 centimeter
| Walking the length of a football field | 1 minute
? One rough size is far off. Which?
- The height of a door ~ Most people walk through with some room, so about 2 meters fits.
- The mass of a car ~ One and a half metric tons is an ordinary car.
= The thickness of a sheet of paper
- Walking the length of a football field ~ It’s about 90 meters, at about 1.5 meters a second.
> A pack of 500 sheets is about 5 centimeters thick. So one sheet is about a tenth of a millimeter.
@order lengths conv
? Put these lengths in order, shortest first.
+ 900 millimeters
+ 1.2 meters
+ 0.005 kilometers
+ 2,000 centimeters
> In meters they’re 0.9, 1.2, 5 and 20. The bare numbers would put them in quite another order.
@sure right-unit estimate own
? If an answer comes out in the right unit, the answer is right.
= false
> Half of it or ten times it would have the same unit. The unit catches one kind of mistake, and a rough guess catches the other.`,
  }),
  skill({
    id: 'sci.phys.speed', title: 'Speed and place', facts: 'kin own',
    idea: 'Speed is how far you go for each second or hour. Average speed is all of the distance over all of the time, stops included. That’s why a short jam costs so much: it’s a small part of the way and a big part of the time. On a graph of place against time, the steepness is the speed. Steep is fast, flat is standing still, and a line going back down is coming back.',
    hint: 'Average speed is the whole distance over the whole time.',
    example: `| Part of the trip | Distance | Time
| Highway | 90 km | 1 hour
| Traffic jam | 10 km | 1 hour
| All of it | 100 km | 2 hours
> The average is 50 km/h: 100 km over 2 hours.
> The jam was a tenth of the way and half of the time.`,
    make: {
      number: [
        sum('trip', 1, 'km/h', (r) => { const a = r.int(3, 12), b = r.int(4, 15); return { a, s: r.int(2, 9), b, t1: a + r.int(1, 9), t2: b + r.int(1, 9) } }, ({ a, b, s, t1, t2 }) => (a + b) / (t1 + s + t2) * 60, ({ a, b, s, t1, t2 }, v) => ({ scene: { rows: [['First part', `${a} km in ${t1} minutes`], ['Waiting', `${s} minutes`], ['Second part', `${b} km in ${t2} minutes`]] }, ask: 'What’s the bus’s average speed for the whole trip, in km/h?', slips: [[(a + b) / (t1 + t2) * 60, 'The waiting is part of the trip’s time too.'], [(a / t1 + b / t2) * 30, 'That’s the middle of the two speeds. Use all of the distance over all of the time.'], [(a + b) / (t1 + s + t2), 'That’s kilometers in a minute. An hour has 60 of them.']], why: `${a + b} km in ${t1 + s + t2} minutes. ${a + b} ÷ ${t1 + s + t2} × 60 = ${v}.` })),
        sum('back', 1, 'km/h', (r) => { const a = r.int(8, 14); return { d: r.int(2, 9), a, b: a + r.int(4, 14) } }, ({ a, b }) => 2 * a * b / (a + b), ({ d, a, b }, v) => ({ scene: { text: [`You ride ${d} km to a friend’s, uphill at ${a} km/h, and come back the same way at ${b} km/h.`] }, ask: 'What’s your average speed there and back, in km/h?', slips: [[(a + b) / 2, 'You spend longer on the slow half, so it counts for more than the fast one.']], why: `It takes ${num(to(60 * d / a, 1))} minutes there and ${num(to(60 * d / b, 1))} back. ${2 * d} km in all that time is ${v} km/h, nearer to the slow speed.`, look: 'Find the time each way, then put all of the distance over all of the time.' })),
        sum('steep', 1, 'm/s', (r) => { const every = r.pick([2, 4, 5]), step = r.pick([10, 20]), v = [0]; for (let i = 0; i < 4; i++) v.push(v[i] + r.int(i === 0 ? 1 : 0, 3)); return { every, step, v: v.map((x) => x * step), at: r.pick([0, 1, 2, 3].filter((i) => v[i + 1] > v[i])) } }, ({ every, v, at }) => (v[at + 1] - v[at]) / every, ({ every, step, v, at }, a) => ({ scene: { chart: graph('A bike’s distance from the start, in meters', every, v, step) }, ask: `How fast is it going between ${at * every} and ${(at + 1) * every} seconds, in m/s?`, slips: [[v[at + 1] / (every * (at + 1)), 'That’s the average since the start. Look only at this stretch.'], [v[at + 1] - v[at], `That’s how far it went. Divide by the ${every} seconds.`]], why: `It goes from ${v[at]} to ${v[at + 1]} meters in ${every} seconds: ${v[at + 1] - v[at]} ÷ ${every} = ${a}.` })),
      ],
      choose: [['still', (r) => {
        const every = r.pick([2, 5, 10]), step = r.pick([10, 50, 100]), up = r.shuffle([1, 2, 3]), v = [0]; up.splice(r.int(1, 3), 0, 0)
        for (const u of up) v.push(v.at(-1)! + u)
        const part = (i: number) => `From ${i * every} to ${(i + 1) * every} seconds`
        return { scene: { chart: graph('A runner’s distance from the start, in meters', every, v.map((x) => x * step), step) }, ask: 'When is the runner standing still?', options: up.map((u, i) => (u ? opt(part(i), `The line climbs ${u * step} meters there, so the runner is moving.`) : good(part(i)))), why: 'Where the line is flat, time goes by and the place stays the same.' }
      }]],
    },
    items: `
@predict sixty own
A road is 60 km long. You drive the first 30 km at 30 km/h.
? How fast do you have to drive the rest to average 60 km/h for all of it?
- 90 km/h ~ Then it takes 80 minutes in all, which is 45 km/h.
- 120 km/h ~ Then it takes 75 minutes in all, which is 48 km/h.
= No speed is fast enough
< 60 km at 60 km/h takes one hour, and the first half has used up the whole hour.
> Slow stretches eat time, and time can’t be won back once it’s all gone.
@wrong lines kin
? Someone explains a graph of a walker’s distance from home against time. Which line is wrong?
= A flat line means a steady walk.
- A steeper line means a faster walk. ~ Right. More distance goes by in each second.
- A line sloping down means heading home. ~ Right. The distance from home is shrinking.
- Where it touches zero, the walker is at home. ~ Right. No distance from home is home.
> Flat means the distance stays the same, so the walker is standing still. A steady walk is a straight slope.
@all sixty-average kin own
A car’s average speed over a two-hour trip was 60 km/h.
? What has to be true?
= It covered 120 km
- It was going 60 km/h the whole time ~ It could have stopped for lunch and made up for it.
- Its top speed was 60 km/h ~ If it was ever slower, it was also faster at some point.
- It spent half the time below 60 and half above ~ An hour and a half at 70 and half an hour at 30 also averages 60.
> An average tells you the total. It doesn’t say how it was spread out.
@sure lap kin
Velocity is speed with a direction. Average velocity is how far your place has changed, over the time it took.
? If you run one lap and stop where you began, your average velocity is zero.
= true
> Your place hasn’t changed. Your average speed isn’t zero at all, since you ran the whole lap.
@order racers own
? Put these in order by speed, slowest first.
+ 100 meters in 50 seconds
+ 1 kilometer in 4 minutes
+ 36 kilometers in 1 hour
+ 60 meters in 5 seconds
> In m/s they’re 2, about 4.2, 10 and 12.`,
  }),
  skill({
    id: 'sci.phys.acceleration', title: 'Acceleration', facts: 'kin newton own',
    idea: 'Acceleration is how fast your velocity changes: its speed, its direction, or both. You can’t feel speed itself. In a smooth plane at 900 km/h your drink sits still. What you feel is change. An acceleration of 3 m/s² means that each second adds 3 meters a second. Slowing down counts, and so does turning. On a graph of speed against time, the slope is the acceleration, and the area under the line is the distance.',
    hint: 'Acceleration = change in speed ÷ time, along a straight line.',
    example: `| Time | Speed
| 0 s | 0 m/s
| 1 s | 3 m/s
| 2 s | 6 m/s
| 3 s | 9 m/s
> It gains 3 m/s every second, so it accelerates at 3 m/s².
> The average speed is 4.5 m/s, so in 3 seconds it goes 13.5 meters.`,
    make: {
      number: [
        sum('gain', 1, 'm/s²', (r) => { const u = r.int(2, 12), t = r.int(3, 9); return { u, t, v: u + r.int(t, 3 * t) } }, ({ u, v, t }) => (v - u) / t, ({ u, v, t }, a) => ({ scene: { text: [`A car on a straight road goes from ${u} m/s to ${v} m/s in ${t} seconds, evenly.`] }, ask: 'What’s its acceleration, in m/s²?', slips: [[v / t, `It was already going ${u} m/s. Use only what it gained.`], [v - u, `That’s all it gained. Divide by the ${t} seconds.`]], why: `It gained ${v - u} m/s in ${t} seconds: ${v - u} ÷ ${t} = ${a}.` })),
        sum('stop', 1, 'meters', (r) => { const t = by(r, 2, 4, 0.5); return { t, v: Math.round(t * r.int(5, 8)) } }, ({ v, t }) => v * t / 2, ({ v, t }, a) => ({ scene: { text: [`A car at ${v} m/s brakes evenly and stops in ${t} seconds.`] }, ask: 'How far does it go while braking, in meters?', slips: [[v * t, 'That’s how far it would go at full speed. It slows down all the way.'], [v / t, 'That’s how fast it slows down, in m/s².']], why: `Its average speed while stopping is half of ${v}, or ${v / 2} m/s. ${v / 2} × ${t} = ${a}.`, look: 'It slows down evenly, so its average speed is halfway between the start and zero.' })),
        sum('area', 0, 'meters', (r) => { const every = r.pick([4, 5]), step = r.pick([1, 2]), top = r.int(2, 5) * step, flat = r.int(1, 3); return { every, step, top, flat } }, ({ every, top, flat }) => every * top * (flat + 1), ({ every, step, top, flat }, a) => ({ scene: { chart: graph('An elevator car’s speed, in meters per second', every, [0, ...Array.from({ length: flat + 1 }, () => top), 0], step) }, ask: 'How far does it travel in all, in meters?', slips: [[every * top * (flat + 2), 'That counts top speed the whole time. It speeds up at the start and slows down at the end.'], [every * top * flat, 'It also travels while it speeds up and slows down.']], why: `The area under the line: ${every * flat} seconds at ${top} m/s is ${every * flat * top}, and the two slopes add ${every * top / 2} each. That’s ${a}.` })),
      ],
    },
    items: `
@all changing kin newton own
? Which of these are accelerating?
= A bike that’s braking
= A car going around a bend at a steady 40 km/h
= A ball at the very top of its throw
- A plane flying straight at a steady 900 km/h ~ Neither its speed nor its direction is changing.
- An elevator halfway up, at a steady speed ~ It’s moving, and nothing about the motion changes.
> The car’s direction changes. The ball stops for an instant, but its velocity is still changing from up to down.
@predict drink newton own
A plane flies straight and level at a steady 900 km/h. There’s juice in a cup on your tray.
? What does the top of the juice look like?
- It tilts up toward the back ~ That’s what happens while the plane speeds up.
- It tilts up toward the front ~ That’s what happens while the plane slows down.
= It lies flat
< It lies as flat as it does on a kitchen table.
> At a steady velocity nothing has to push the juice along, so nothing piles it up at one side.
@wrong speed-lines kin
? Someone explains a graph of a car’s speed against time. Which line is wrong?
- Where the line climbs, the car is speeding up. ~ Right.
= Where the line is flat, the car is standing still.
- Where the line falls, the car is slowing down. ~ Right.
- The area under the line is how far it went. ~ Right. It’s speed times time, added up.
> Flat means the speed stays the same, whatever it is. The car stands still where the line is at zero.
@order gentle own
Four cars speed up from standing still.
? Put them in order by acceleration, gentlest first.
+ 0 to 10 m/s in 10 seconds
+ 0 to 20 m/s in 8 seconds
+ 0 to 12 m/s in 4 seconds
+ 0 to 10 m/s in 2 seconds
> In m/s² they’re 1, 2.5, 3 and 5. The final speed alone doesn’t tell you.
@sure fast-steady kin own
? Something can be going very fast and have no acceleration at all.
= true
> Acceleration is about change. A fast thing that keeps its speed and direction isn’t changing.
@sure brakes kin own
? A car that’s slowing down has no acceleration.
= false
> Its speed is changing, so it does. The acceleration points backward, against the way it’s going.`,
  }),
  skill({
    id: 'sci.phys.falling', title: 'Falling', facts: 'g moon-drop drag own',
    idea: 'Leave the air aside, and everything near the ground falls alike. Each second adds 9.8 m/s, whatever the thing weighs. A heavy one is pulled harder, but it’s harder to get moving by just as much. So from rest it falls ½ × 9.8 × time². Air changes that. It pushes back harder the faster you fall, until its push equals your weight. From then on you fall at a steady speed.',
    hint: 'From rest: distance = ½ × 9.8 × time × time, and speed = 9.8 × time.',
    example: `| Time | Speed | Fallen so far
| 1 s | 9.8 m/s | 4.9 m
| 2 s | 19.6 m/s | 19.6 m
| 3 s | 29.4 m/s | 44.1 m
> Three times as long is nine times as far.
> 9.8 m/s² is called g. It’s how quickly falling things speed up near the ground, and it changes a little from place to place.`,
    make: {
      number: [
        sum('well', 1, 'meters', (r) => by(r, 1.1, 3.2, 0.1), (t) => 4.9 * t * t, (t, a) => ({ scene: { text: [`You drop a stone down a dry well and it hits the bottom ${t} seconds later. Leave the air and the sound’s trip aside. ${G}`] }, ask: 'How deep is the well, in meters?', slips: [[9.8 * t * t, 'The ½ is missing. Its average speed is only half of its final one.'], [9.8 * t, 'That’s how fast it lands, in m/s.'], [4.9 * t, 'Multiply by the time twice: it falls for longer, and faster.']], why: `½ × 9.8 × ${t} × ${t} = ${a}.` })),
        sum('land', 1, 'seconds', (r) => r.int(3, 60), (h) => Math.sqrt(h / 4.9), (h, a) => ({ scene: { text: [`A ball is dropped from ${h} meters up. Leave the air aside. ${G}`] }, ask: 'How many seconds does it take to land?', slips: [[h / 9.8, 'That divides by g as if it were a speed. The ball starts from zero and speeds up.'], [Math.sqrt(h / 9.8), 'Double the height first: distance is ½ × 9.8 × time².'], [h / 4.9, 'That’s the time squared. Take its square root.']], why: `${h} = 4.9 × time², so time² is ${num(to(h / 4.9, 2))} and the time is ${a}.`, look: 'Set the height equal to 4.9 × time², and find the time.' })),
        sum('ruler', 2, 'seconds', (r) => r.int(8, 32), (d) => Math.sqrt(d / 490), (d, a) => ({ scene: { text: [`A friend lets go of a ruler, and you catch it after it has fallen ${d} centimeters. Leave the air aside. ${G}`] }, ask: 'How long did you take to catch it, in seconds?', slips: [[Math.sqrt(d / 4.9), `That uses ${d} as meters. It’s ${d / 100} meters.`], [Math.sqrt(d / 980), 'Double the distance first: it’s ½ × 9.8 × time².']], why: `${d} cm is ${d / 100} m. ${d / 100} ÷ 4.9 = ${num(to(d / 490, 4))}, and its square root is ${a}.` })),
        sum('up', 1, 'seconds', (r) => r.int(4, 25), (v) => 2 * v / 9.8, (v, a) => ({ scene: { text: [`You throw a ball straight up at ${v} m/s and catch it at the same height. Leave the air aside. ${G}`] }, ask: 'How many seconds is it in the air?', slips: [[v / 9.8, 'That’s only the way up. It needs just as long to come down.']], why: `It loses 9.8 m/s each second, so it’s up after ${v} ÷ 9.8 seconds, and down after as long again: ${a} in all.` })),
      ],
    },
    items: `
@predict feather moon-drop
On the Moon there’s no air. An astronaut lets go of a hammer and a feather at the same moment, from the same height.
? Which lands first?
- The hammer, since it’s heavier ~ It’s pulled harder, but it takes that much more to get it moving.
= They land together
- The feather, a moment sooner ~ Being light doesn’t make it fall faster.
< Apollo 15’s David Scott did it in front of a camera, and they landed together.
> Here on Earth it’s the air that holds the feather up, not its small weight.
@order sky drag own
? Put a skydiver’s fall in order.
+ They jump, and their weight is the one big force on them
+ They speed up, and the air pushes back harder and harder
+ The air’s push equals their weight, so their speed stays steady
+ The parachute opens, and the air’s push is far bigger than their weight
+ They slow down until the two are equal again, at a gentle speed
> Steady speed comes twice, once fast and once slow. Both times the forces are equal.
@all top g own
You throw a ball straight up. Leave the air aside.
? What’s true at the very top?
= Its speed is zero for an instant
= Its acceleration is 9.8 m/s² downward
- No force acts on it ~ Its weight does, the whole way up and down.
- It hangs there for a moment before it falls ~ Its velocity changes just as steadily there as anywhere else.
> If the acceleration were zero up there too, the ball would stay up.
@wrong paper moon-drop drag own
? Someone explains why a flat sheet of paper falls slower than the same sheet crumpled up. Which line is wrong?
- The two sheets weigh the same. ~ Right. Crumpling takes nothing away.
- The flat one has to push more air out of its way. ~ Right.
- So the air pushes back on it more. ~ Right.
= On the Moon, the flat one would still land later.
> With no air to push back, they’d land together.
@sure four own
? Leaving the air aside, a ball dropped from four times the height takes twice as long to land.
= true
> The distance goes with the time squared, and 2 × 2 is 4. It’s going twice as fast by then, too.
@sure heavy moon-drop own
? Leaving the air aside, a rock that weighs twice as much falls twice as fast.
= false
> It’s pulled twice as hard, and it takes twice the pull to speed it up as quickly. The two cancel out.`,
  }),
  skill({
    id: 'sci.phys.two-ways', title: 'Two directions at once', facts: 'vectors proj g own',
    idea: 'Some things have a direction as well as a size: a step, a push, a wind. They’re called vectors, and you add them tip to tail. Walk 3 blocks east and 4 north, and you’re 5 blocks away in a straight line, not 7. Motions at right angles don’t disturb each other. So a ball that rolls off a table falls just like one that’s dropped. Its sideways speed decides how far out it lands, not when.',
    hint: 'Work out each direction by itself. The time is the same for both.',
    example: `| Sideways | 2 m/s the whole way
| Down | falls 0.8 m, from rest
| Time to fall | √(2 × 0.8 ÷ 9.8), about 0.4 s
| Lands | 2 × 0.4, about 0.8 m from the table
> The fall sets the time. The time and the sideways speed set the place.
> At right angles, use a² + b² = c² for the straight line.`,
    make: {
      number: [
        sum('walk', 1, 'meters', (r) => [r.int(2, 15) * 10, r.int(2, 15) * 10] as const, ([a, b]) => Math.hypot(a, b), ([a, b], v) => ({ scene: { text: [`A drone flies ${a} meters east, then ${b} meters north, at the same height.`] }, ask: 'How far is it from its start, in a straight line, in meters?', slips: [[a + b, 'That’s how far it flew. The straight line back is shorter.'], [Math.abs(a - b), 'East and north don’t undo each other.']], why: `${num(a * a)} + ${num(b * b)} = ${num(a * a + b * b)}, and its square root is ${v}.` })),
        sum('river', 1, 'meters', (r) => ({ w: r.int(4, 24) * 5, v: by(r, 1.5, 4, 0.5), c: by(r, 0.5, 2, 0.1) }), ({ w, v, c }) => w / v * c, ({ w, v, c }, a) => ({ scene: { text: [`A river is ${w} meters wide and flows at ${c} m/s. A boat points straight across and goes ${v} m/s through the water.`] }, ask: 'How far downstream does it reach the other side, in meters?', slips: [[w / v, 'That’s how many seconds it takes to cross. The current carries it all that time.'], [w * v / c, 'Find the time across first: the width divided by the boat’s own speed.']], why: `Crossing takes ${w} ÷ ${v} seconds, and the current carries it ${c} meters in each of them: ${a}.`, look: 'The current doesn’t change how long it takes to get across.' })),
        sum('table', 2, 'meters', (r) => ({ h: by(r, 0.6, 1.4, 0.05), v: by(r, 0.5, 3, 0.1) }), ({ h, v }) => v * Math.sqrt(h / 4.9), ({ h, v }, a) => ({ scene: { text: [`A ball rolls off a table ${h} meters high at ${v} m/s. Leave the air aside. ${G}`] }, ask: 'How far from the table’s edge does it land, in meters?', slips: [[v * h, 'That multiplies by the height. Find how long the fall takes, and use that.'], [v * h / 4.9, 'That’s the time squared. Take its square root before you multiply.'], [Math.sqrt(h / 4.9), 'That’s the seconds it takes to fall. Now see how far it goes sideways.']], why: `Falling ${h} m takes √(2 × ${h} ÷ 9.8), about ${num(to(Math.sqrt(h / 4.9), 3))} seconds. Times ${v} is ${a}.`, look: 'How long would it take to fall if you just dropped it?' })),
      ],
    },
    items: `
@predict roll proj
One ball rolls off a table. Just then, another ball is dropped from the table’s edge.
? Which lands first?
- The dropped one, since it goes straight down ~ Its path is shorter, but the rolling one covers its longer path faster.
- The rolling one, since it’s already moving ~ It’s moving sideways. That gives it no start on the way down.
= They land together
< You hear one click, not two.
> Both begin with no speed downward, and gravity treats them alike from then on.
@all pushes vectors own
Two people each push on a box with 100 newtons.
? How big can their total push on it be?
= 0 newtons
= 100 newtons
= 200 newtons
- 250 newtons ~ The most they can make is both pushing the same way.
> Head on, they cancel. Side by side, they make 200. At angles in between, they make anything in between.
@wrong ball proj g own
? Someone describes a ball kicked across a field, leaving the air aside. Which line is wrong?
- Its sideways speed stays the same. ~ Right. Nothing pushes it sideways once it has left the foot.
- Its upward speed drops by 9.8 m/s each second. ~ Right.
= At the top it isn’t moving at all.
- It lands as fast as it left the ground. ~ Right, on level ground.
> At the top it has stopped rising, but it’s still going sideways as fast as ever.
@sure higher proj own
? Leaving the air aside, the kick that rises higher stays up longer, even if another one lands farther away.
= true
> Time in the air depends on the up and down part alone.
@wrong arrows vectors own
? Someone adds a walk of 30 meters east to one of 40 meters west. Which line is wrong?
= That puts you 70 meters from the start.
- The two directions are opposite. ~ Right.
- You’ve walked 70 meters in all. ~ Right. Distance walked just adds up.
- You end up west of where you began. ~ Right. West was the longer walk.
> Opposite directions take away from each other: 40 − 30 leaves you 10 meters west.`,
  }),
] }
