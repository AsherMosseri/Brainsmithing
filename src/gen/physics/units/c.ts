// Energy and machines: where energy goes, work and power, momentum, levers and
// gears.

import { num, skill, type Unit } from '../../plain/kit.ts'
import { by, G, sum, to } from '../help.ts'

export const ENERGY: Unit = { title: 'Energy and machines', skills: [
  skill({
    id: 'sci.phys.energy', title: 'Energy changes form', facts: 'energy crash g own',
    idea: 'Energy doesn’t get used up. It changes form. Lift a thing and you store energy in its height: mass × 9.8 × height. Let go, and that turns into energy of motion: ½ × mass × speed². In the end, rubbing turns it into warmth, spread too thin to be much use. The speed is squared, so a car at twice the speed has four times the energy to get rid of. That’s why hard braking makes brakes so hot.',
    hint: 'Height energy = m × 9.8 × h. Motion energy = ½ × m × speed².',
    example: `| A 2 kg ball, held 5 m up | 2 × 9.8 × 5 = 98 J
| Halfway down | 49 J of height, 49 J of motion
| Just before it lands | 98 J of motion
| Its speed then | 9.9 m/s, since ½ × 2 × 9.9² is 98
> J is short for joules, the unit of energy.
> Leave the air aside, and the total stays 98 J the whole way.`,
    make: {
      number: [
        sum('lift', 0, 'joules', (r) => ({ m: r.int(2, 25), h: by(r, 0.5, 3, 0.1) }), ({ m, h }) => m * 9.8 * h, ({ m, h }, v) => ({ scene: { text: [`You lift a ${m} kg box ${h} meters, onto a shelf. ${G}`] }, ask: 'How much energy does the box gain, in joules?', slips: [[m * h, 'Turn the kilograms into newtons first: times 9.8.'], [m * 9.8, 'That’s its weight. Multiply by how far up it went.']], why: `${m} × 9.8 × ${h} = ${v}.` })),
        sum('coaster', 1, 'm/s', (r) => r.int(5, 60), (h) => Math.sqrt(19.6 * h), (h, v) => ({ scene: { text: [`A roller coaster starts from a standstill and drops ${h} meters. Leave rubbing and the air aside. ${G}`] }, ask: 'How fast is it going at the bottom, in m/s?', slips: [[19.6 * h, 'That’s the speed squared. Take its square root.'], [Math.sqrt(9.8 * h), 'The ½ went missing. Speed² is 2 × 9.8 × height.']], why: `All of its height energy turns into motion: 9.8 × ${h} = ½ × speed². So speed² is ${num(to(19.6 * h, 1))}, and the speed is ${v}.`, look: 'The mass is on both sides, so it drops out.' })),
        sum('moving', 0, 'kilojoules', (r) => ({ m: r.int(18, 44) * 50, v: r.int(8, 32) }), ({ m, v }) => m * v * v / 2000, ({ m, v }, a) => ({ scene: { text: [`A ${num(m)} kg car goes ${v} m/s.`] }, ask: 'How much energy of motion does it have, in kilojoules? One is 1,000 joules.', slips: [[m * v * v / 1000, 'The ½ is missing.'], [m * v / 2000, 'Square the speed.'], [m * v * v / 2, 'That’s in joules.']], why: `½ × ${num(m)} × ${v}² = ${num(m * v * v / 2)} joules, or ${a} kilojoules. To stop, the car has to get rid of all of that, most of it as heat in the brakes.` })),
        sum('bounce', 2, 'meters', (r) => ({ h: by(r, 0.8, 3, 0.1), p: r.int(8, 17) * 5, n: r.int(1, 3) }), ({ h, p, n }) => h * (p / 100) ** n, ({ h, p, n }, v) => ({ scene: { text: [`A ball is dropped from ${h} meters. Each bounce leaves it ${p}% of the energy it had.`] }, ask: `How high does it get after ${n === 1 ? 'one bounce' : n === 2 ? 'two bounces' : 'three bounces'}, in meters?`, slips: [[h * p / 100, 'That’s after one bounce.'], [h * (100 - p) / 100, 'That’s the part the first bounce takes.'], [h * (1 - n * (100 - p) / 100), 'Each bounce takes a share of what’s left, not of the start.']], why: `Height goes with energy, so multiply by ${p / 100} for each bounce: ${v}.` })),
      ],
    },
    items: `
@wrong pendulum energy
| Where a swinging lamp is | Its energy
| At the highest point on the left | all of it from height
| On the way down | some of each
| At the lowest point | the most from motion
| At the highest point on the right | the most from motion
? One row is wrong. Which?
- At the highest point on the left ~ Right. It stops there for an instant.
- On the way down ~ Right. Height is turning into motion.
- At the lowest point ~ Right. That’s where it’s fastest.
= At the highest point on the right
> It stops there too before it swings back, so none of its energy is in motion.
@all bounce-lost energy own
Each time a ball bounces, it comes up a little less high.
? Where has the missing energy gone?
= Into warming the ball and the floor a little
= Into sound
= Into stirring and warming the air
- It has been used up and is gone ~ Energy doesn’t vanish. It’s spread out where it’s hard to notice.
> Add it all up and you’d have what you started with.
@sure ramps energy
Two smooth slides start at the same height. One is steep and the other is gentle.
? Leaving rubbing and the air aside, you reach the bottom of both at the same speed.
= true
> The drop is the same, so the energy is too. The steep one just gets you there sooner.
@predict nose energy own
A heavy ball hangs on a long rope. Someone pulls it back to the tip of their nose, lets go without a push, and stands still.
? Where does it stop on its way back?
- A little past where it started ~ That would take more energy than it was given.
= Just short of their nose
- About halfway back ~ The air and the rope take only a little on each swing.
< It slows down, stops just in front of the nose, and swings away again.
> It can’t get higher than where it began, and it loses a bit on the way.
@order dam own
? Put the energy’s trip in order, from the Sun to a lamp.
+ Sunlight warms the sea, and water rises as vapor
+ It falls as rain, high in the hills
+ The river runs down through a dam
+ The water spins a generator
+ Current lights the lamp
> It starts as light and ends as light. In between it was height, motion and electricity.
@sure double-speed crash
? A car at 100 km/h has twice the energy of motion it has at 50.
= false
> It has four times as much, since the speed is squared. That’s a big part of why speed makes crashes so much worse.`,
  }),
  skill({
    id: 'sci.phys.power', title: 'Work, power and waste', facts: 'work si ev led own',
    idea: 'Work is a force times the distance it moves something. Hold a heavy box still and your arms tire, but the box gains nothing. Power is how fast the work gets done. One watt is one joule each second. So a stronger motor doesn’t make a lift take less energy. It makes it take less time. And no machine passes on everything it’s given. Its efficiency is the share that does the job.',
    hint: 'Work = force × distance. Power = work ÷ time.',
    example: `| Load | 50 kg, which weighs 490 N
| Raised | 6 m
| Work | 490 × 6 = 2,940 J
| Time | 10 s
| Power | 2,940 ÷ 10 = 294 W
> W is short for watts: joules each second.
> If the motor takes in 420 W to do it, its efficiency is 294 ÷ 420 = 70%.`,
    make: {
      number: [
        sum('winch', 0, 'watts', (r) => ({ m: r.int(4, 60) * 5, h: r.int(2, 12), t: r.int(4, 30) }), ({ m, h, t }) => m * 9.8 * h / t, ({ m, h, t }, v) => ({ scene: { text: [`A winch raises a ${m} kg load ${h} meters in ${t} seconds. ${G}`] }, ask: 'How much power goes into the lifting, in watts?', slips: [[m * 9.8 * h, 'That’s the work, in joules. Divide by the time.'], [m * h / t, 'Kilograms are mass. Times 9.8 makes them newtons.']], why: `${m} × 9.8 × ${h} = ${num(to(m * 9.8 * h, 1))} joules. ÷ ${t} is ${v}.` })),
        sum('needs', 0, 'joules', (r) => ({ w: r.int(10, 90) * 20, e: r.int(5, 18) * 5 }), ({ w, e }) => w * 100 / e, ({ w, e }, v) => ({ scene: { text: [`A motor is ${e}% efficient. It has to do ${num(w)} joules of useful work.`] }, ask: 'How much energy does it take in, in joules?', slips: [[w * e / 100, 'It has to take in more than it gives, not less.'], [w * (200 - e) / 100, `The waste is a share of what goes in. So divide by ${e / 100}.`]], why: `${num(w)} is ${e}% of what goes in: ${num(w)} ÷ ${e / 100} = ${v}. The rest turns mostly into heat.` })),
        sum('kwh', 2, 'kWh', (r) => ({ p: r.pick([9, 15, 40, 60, 75, 150, 250, 600, 900, 1200, 1500]), h: r.int(2, 12) }), ({ p, h }) => p * h / 1000, ({ p, h }, v) => ({ scene: { text: [`An appliance uses ${num(p)} watts and runs for ${h} hours. Electric bills count kilowatt-hours: 1,000 watts for one hour is 1 kWh.`] }, ask: 'How many kilowatt-hours does it use?', slips: [[p * h, 'That’s watt-hours. A kilowatt is 1,000 watts.'], [p / 1000, `That’s one hour’s worth. It runs for ${h}.`]], why: `${num(p)} × ${h} = ${num(p * h)} watt-hours, and ÷ 1,000 is ${v}.` })),
      ],
    },
    items: `
@all does-work work own
? In which of these does your push or pull do work on a heavy box?
= Lifting it onto a shelf
= Pushing it across a rough floor
- Holding it up at your chest for a minute ~ It doesn’t move, so it gains nothing. Your muscles use energy all the same.
- Carrying it across a flat room at a steady speed ~ You push up on it, and it moves sideways. Your push isn’t along the way it goes.
> Work needs a force and some movement along the line of that force.
@wrong stairs work own
Two movers carry equal boxes up the same stairs. One walks and the other runs.
? Which line is wrong?
= The runner does more work against gravity on the box.
- Both boxes end up with the same energy from height. ~ Right. They went up as far.
- The runner’s power is higher. ~ Right. It’s the same work in less time.
- The walker takes longer. ~ Right.
> The boxes and the height are the same, so the work is too. Only how fast it’s done is different.
@predict kettles si own
Two kettles each boil the same amount of cold water. One is marked 1,000 watts and the other 2,000. Leave lost heat aside.
? How do they compare?
- The 2,000-watt one uses twice the energy ~ It uses it twice as fast, but for half as long.
= Both use the same energy, and the 2,000-watt one is faster
- They take the same time, since it’s the same water ~ The water needs the same energy, and one kettle delivers it faster.
< One switches off in about 4 minutes and the other in about 8, and the bill comes to the same.
> Watts say how fast the energy goes in. The water decides how much it takes.
@order efficient led ev own
? Put these in order by efficiency, lowest first.
+ An old-style bulb, making light
+ A gasoline car on its best day, moving itself
+ An electric car, moving itself
+ An electric heater, making heat
> The bulb gives light with about a tenth of its energy. The gasoline car moves with up to 30%, and the electric one with over 77%. In the heater, the waste is the point.
@sure faster-motor work own
? A motor with twice the power needs half the energy to raise the same load just as high.
= false
> The lift takes the same work. Twice the power does it in half the time.`,
  }),
  skill({
    id: 'sci.phys.momentum', title: 'Momentum and softer landings', facts: 'crash newton own',
    idea: 'Momentum is mass times velocity: how much it takes to stop something. When things hit or push apart, the total stays the same. What one loses, the other gains. To stop a thing you have to take all of its momentum away, and there are two ways: a big force for a moment, or a small one for longer. That’s what airbags, crumple zones and bent knees are for. They don’t take less away. They take longer.',
    hint: 'Force × time = the change in momentum. The total before equals the total after.',
    example: `| An egg | 0.06 kg at 5 m/s
| Its momentum | 0.3 kg·m/s
| On tile, stops in 0.001 s | 0.3 ÷ 0.001 = 300 N
| On a pillow, stops in 0.02 s | 0.3 ÷ 0.02 = 15 N
> The same egg at the same speed. Twenty times as long takes a twentieth of the force.
> Momentum has a direction, so two equal ones head-on add up to zero.`,
    make: {
      number: [
        sum('stick', 2, 'm/s', (r) => ({ a: r.int(2, 12), b: r.int(2, 12), v: r.int(2, 8) }), ({ a, b, v }) => a * v / (a + b), ({ a, b, v }, s) => ({ scene: { text: [`A ${a} kg cart rolls at ${v} m/s into a ${b} kg cart that’s standing still. They stick together.`] }, ask: 'How fast do they roll on, in m/s?', slips: [[a * v / b, 'Both of them are moving now, so divide by the two masses together.'], [v / 2, 'That’s only right when the two have the same mass.'], [v, 'The first cart shares its momentum with the second.']], why: `The momentum is ${a} × ${v} = ${a * v} kg·m/s, before and after. ÷ ${a + b} kg is ${s}.` })),
        sum('throw', 2, 'm/s', (r) => ({ m: r.int(2, 8), v: r.int(3, 9), M: r.int(9, 24) * 5 }), ({ m, v, M }) => m * v / M, ({ m, v, M }, s) => ({ scene: { text: [`A loaded cart of ${M} kg stands on smooth ice. A launcher on it throws a ${m} kg ball forward. The ball goes ${v} m/s over the ice. The cart’s ${M} kg doesn’t count the ball.`] }, ask: 'How fast does the cart slide backward, in m/s?', slips: [[v, 'The momentum is shared out equally, not the speed.'], [M * v / m, 'The heavy one moves more slowly.']], why: `The ball gets ${m} × ${v} = ${m * v} kg·m/s forward, so the cart gets ${m * v} backward. ÷ ${M} is ${s}.` })),
        sum('soften', 0, 'newtons', (r) => ({ m: by(r, 0.1, 2, 0.1), v: r.int(3, 9), t: r.pick([0.005, 0.01, 0.02, 0.05]) }), ({ m, v, t }) => m * v / t, ({ m, v, t }, f) => ({ scene: { text: [`A ${m} kg package lands at ${v} m/s, and its padding stops it in ${t} seconds. Leave its weight aside.`] }, ask: 'How big is the average force that stops it, in newtons?', slips: [[m * v, 'That’s its momentum. Divide by the time.'], [m * v * t, 'More time means less force, so divide by it.']], why: `It has to lose ${m} × ${v} = ${num(to(m * v, 1))} kg·m/s of momentum. ÷ ${t} is ${f}.` })),
      ],
    },
    items: `
@wrong airbag crash
? Someone explains how an airbag helps in a crash. Which line is wrong?
- The car stops very quickly, and the driver is still moving. ~ Right.
- The bag gives way, so the driver takes longer to stop. ~ Right. That’s the main thing it does.
- Longer to stop means a smaller force. ~ Right.
= The driver has less momentum to lose that way.
> The driver goes from the same speed to zero, with a bag or without. Only the time changes, and the force with it.
@all softer crash own
? Which of these make a stop softer by making it last longer?
= Bending your knees as you land
= Drawing your hand back as you catch a fast ball
= A foam box around a phone
- Landing on concrete with stiff legs ~ You stop almost at once, so the force is huge.
> The momentum to lose is the same each time. Spread it over more time and the force drops.
@predict billiard own
On a very slippery table, a ball slides without spinning into an equal ball, head on. The second one was standing still, and both are hard.
? What happens?
= The first nearly stops, and the second goes on at nearly its speed
- They roll on together at half the speed that the first one had ~ That’s what sticky things do. Hard ones push apart again.
- The first bounces back, and the second stays put ~ A push goes both ways, so the second has to move.
< The first one hands nearly everything over.
> The momentum stays the same in all. With equal, hard balls, it changes owners.
@sure bounce-harder own newton
Two balls of the same mass hit a wall at the same speed, and each touches it for the same time. One sticks and one bounces back.
? The one that bounces pushes harder on the wall.
= true
> The wall has to stop it and then send it back. That’s a bigger change in momentum in the same time.
@choose rowboat newton own
You step off a small rowboat onto a dock, and the boat slides away from under you.
? Why does the boat move?
= You gained momentum one way, so it gained as much the other
- Your weight was holding it still, and now it’s gone ~ A boat drifts just as easily with someone in it.
- The water rushes in where you were standing ~ The water does settle, but it’s your foot that shoves the boat.
- The dock pushed the boat back at the moment when you landed ~ The boat was already sliding by then.
> You and the boat had no momentum in all. To give yourself some, you had to give it the opposite.`,
  }),
  skill({
    id: 'sci.phys.levers', title: 'Turning and levers', facts: 'torque lever own',
    idea: 'A push turns something better the farther it is from the pivot. That’s why a door’s handle is at the far edge. The turning strength is called torque. For a push straight across, it’s the force times the distance from the pivot. Things balance when the torques both ways are equal, so a light load can balance a heavy one by sitting farther out. It isn’t free. Your end has to move farther, in the same measure.',
    hint: 'Torque = force × distance from the pivot. In balance, both sides are equal.',
    example: `| Left side | 30 kg, 2 m from the pivot
| Right side | 40 kg, 1.5 m from the pivot
| 30 × 2 | 60
| 40 × 1.5 | 60
> Equal, so the beam balances. Gravity pulls on both sides alike, so kilograms will do here.
> A real torque uses newtons and meters: 30 kg weighs 294 N, and 294 × 2 = 588 N·m.`,
    make: {
      number: [
        sum('beam', 2, 'meters', (r) => { const a = r.int(4, 30), d = by(r, 0.4, 2, 0.1); return { a, d, b: r.int(Math.ceil(a * d / 2.4), Math.floor(a * d / 0.3)) } }, ({ a, d, b }) => a * d / b, ({ a, d, b }, v) => ({ scene: { text: [`A beam rests on a pivot at its middle. A ${a} kg crate sits ${d} meters to the left of the pivot.`] }, ask: `How far to the right does a ${b} kg crate balance it, in meters?`, slips: [[d, 'That only works if the two are equally heavy.'], [b * d / a, 'The heavier one has to sit closer in.']], why: `${a} × ${d} = ${num(to(a * d, 1))} on the left. ${num(to(a * d, 1))} ÷ ${b} = ${v}.` })),
        sum('wrench', 1, 'N·m', (r) => ({ f: r.int(5, 40) * 5, l: r.int(12, 60) }), ({ f, l }) => f * l / 100, ({ f, l }, v) => ({ scene: { text: [`You push with ${f} newtons, straight across the handle of a wrench, ${l} centimeters from the nut.`] }, ask: 'How big is the torque on the nut, in newton-meters?', slips: [[f * l, 'That uses centimeters. Turn them into meters first.'], [f / (l / 100), 'Farther out turns it harder, so multiply.']], why: `${l} cm is ${l / 100} m, and ${f} × ${l / 100} = ${v}.` })),
        sum('arm', 1, 'N·m', (r) => ({ m: by(r, 0.2, 5, 0.1), l: by(r, 0.2, 0.9, 0.05) }), ({ m, l }) => m * 9.8 * l, ({ m, l }, v) => ({ scene: { text: [`A robot’s arm sticks straight out, ${l} meters long, and holds ${m} kg at its end. Leave the arm’s own weight aside. ${G}`] }, ask: 'How much torque does the motor at its shoulder need just to hold it, in newton-meters?', slips: [[m * l, 'Kilograms are mass. Times 9.8 makes them newtons.'], [m * 9.8, 'That’s the weight. Multiply by how far out it is.']], why: `${m} × 9.8 × ${l} = ${v}. Getting it moving upward takes a bit more.` })),
        sum('pry', 0, 'newtons', (r) => ({ w: r.int(10, 60) * 20, a: r.int(4, 15), b: r.int(6, 16) * 10 }), ({ w, a, b }) => w * a / b, ({ w, a, b }, v) => ({ scene: { text: [`A crowbar’s pivot is ${a} centimeters from a rock and ${b} centimeters from your hands. The rock pushes down with ${num(w)} newtons.`] }, ask: 'How hard do you have to push to raise it, in newtons?', slips: [[w * b / a, 'Your end is the long one, so you push less than the rock does.'], [w, 'That’s without a lever.']], why: `${num(w)} × ${a} = ${num(w * a)}. Divide by your ${b}: ${v}.` })),
      ],
    },
    items: `
@all stuck-nut torque
A nut is stuck, and you can’t push any harder.
? What gives you more torque?
= Pushing at the very end of the wrench
= Using a longer wrench
= Pushing at a right angle to the handle
- Pushing along the handle, toward the nut ~ That push goes straight through the pivot, so it doesn’t turn anything.
- Holding the wrench close to the nut ~ That shortens the distance, and the torque with it.
> Same push, more distance, straight across. That’s all a longer handle does.
@predict broom torque own
You balance a broom on one finger, and saw it in two just at that spot. Then you weigh the pieces.
? Which is heavier?
- They’re equal, since it balanced ~ The torques were equal, not the weights. One piece reaches much farther out.
- The long piece, with most of the handle ~ It’s longer, but each bit of it is light and far from the pivot.
= The short piece, with the brush
< The brush end is heavier.
> A little weight far out balances a lot of weight close in.
@wrong free lever torque own
? Someone explains how a long lever raises a heavy rock. Which line is wrong?
- You push with less force than the rock weighs. ~ Right.
- Your end moves farther than the rock does. ~ Right.
= The lever adds energy of its own.
- A longer handle makes your push smaller still. ~ Right.
> Force times distance comes out the same at both ends. You push lightly for a long way, and the rock is pushed hard for a short one.
@sure half-door torque
? Halfway between the hinge and the handle, you have to push twice as hard to give a door the same turn.
= true
> Half of the distance needs twice the force for the same torque. Try it on a heavy door.
@order torques torque own
? Put these loads on a robot’s arm in order by torque, smallest first.
+ 1 kg at 0.5 meters
+ 3 kg at 0.3 meters
+ 2 kg at 0.6 meters
+ 1 kg at 1.5 meters
> Mass times distance: 0.5, 0.9, 1.2 and 1.5. The lightest load comes first, and it comes last too.`,
  }),
  skill({
    id: 'sci.phys.gears', title: 'Gears', facts: 'gears trade own',
    idea: 'Where two gears mesh, the same number of teeth goes by on each. So a small gear turns more often than the big one it drives. Put 12 teeth on the motor and 36 on the wheel, and the motor turns three times for each turn of the wheel. The wheel goes a third as fast and turns three times as hard, less a bit lost to rubbing. A bike’s low gear makes the same trade.',
    hint: 'Turns × teeth is the same for both gears. What you lose in speed, you gain in torque.',
    example: `| Gear on the motor | 15 teeth, 200 turns a minute
| Gear on the wheel | 60 teeth
| Teeth going by | 15 × 200 = 3,000 a minute
| The wheel | 3,000 ÷ 60 = 50 turns a minute
| Torque on the wheel | 4 times the motor’s
> Four times slower, four times stronger, before losses.
> People call this 4 to 1, or 4:1.`,
    make: {
      number: [
        sum('turns', 0, 'turns', (r) => { const a = r.pick([12, 15, 16, 18, 20, 24, 30, 36, 40]); return { a, b: r.pick([12, 24, 30, 36, 40, 48, 60, 72].filter((x) => x !== a)), n: r.int(4, 30) * 20 } }, ({ a, b, n }) => n * a / b, ({ a, b, n }, v) => ({ scene: { rows: [['Gear on the motor', `${a} teeth`], ['Gear on the wheel', `${b} teeth`], ['The motor', `${n} turns a minute`]] }, ask: 'How many turns a minute does the wheel make?', slips: [[n * b / a, a < b ? 'The bigger gear goes slower, not faster.' : 'The smaller gear goes faster, not slower.'], [n, 'The teeth go by equally fast. The turns don’t.']], why: `${n} × ${a} = ${num(n * a)} teeth go by each minute. ÷ ${b} is ${v}.` })),
        sum('torque', 1, 'N·m', (r) => { const a = r.pick([12, 15, 16, 18, 20, 24]); return { a, b: r.pick([36, 40, 48, 54, 60, 72, 84]), t: by(r, 0.4, 4, 0.1) } }, ({ a, b, t }) => t * b / a, ({ a, b, t }, v) => ({ scene: { text: [`A motor gives ${t} newton-meters of torque. Its ${a}-tooth gear drives a ${b}-tooth gear on a robot’s arm. Leave losses aside.`] }, ask: 'How much torque does the arm get, in newton-meters?', slips: [[t * a / b, 'The bigger gear turns more slowly, and harder.'], [t, 'Then the gears would do nothing. They trade speed for torque.']], why: `${b} ÷ ${a} = ${num(to(b / a, 3))} times slower, so that many times the torque: ${v}.` })),
        sum('train', 1, 'turns', (r) => ({ a: r.pick([10, 12, 15, 16, 20]), b: r.pick([36, 40, 45, 48, 60]), c: r.pick([12, 14, 16, 18]), d: r.pick([30, 40, 42, 54, 60]) }), ({ a, b, c, d }) => b / a * (d / c), ({ a, b, c, d }, v) => ({ scene: { rows: [['On the motor', `${a} teeth`], ['It drives', `${b} teeth`], ['Fixed to that gear', `${c} teeth`], ['It drives', `${d} teeth, on the wheel`]] }, ask: 'How many times does the motor turn for one turn of the wheel?', slips: [[b / a + d / c, 'The second pair slows down what’s already slow, so multiply.'], [d / a, 'The gears in the middle count here: two of them share a shaft.']], why: `The first pair slows it ${num(to(b / a, 3))} times and the second ${num(to(d / c, 3))} times. Multiplied, that’s ${v}.` })),
        sum('drive', 2, 'm/s', (r) => ({ d: r.int(5, 20), n: r.int(4, 24) * 25 }), ({ d, n }) => 3.14 * d / 100 * n / 60, ({ d, n }, v) => ({ scene: { text: [`A robot’s wheel is ${d} centimeters across and makes ${n} turns a minute without slipping. Use 3.14 for π.`] }, ask: 'How fast does the robot go, in m/s?', slips: [[3.14 * d / 100 * n, 'That’s meters in a minute.'], [3.14 * 2 * d / 100 * n / 60, `${d} centimeters is all the way across. Times π gives the way around.`]], why: `Each turn is 3.14 × ${d / 100} = ${num(to(3.14 * d / 100, 4))} meters. × ${n} ÷ 60 is ${v}.` })),
      ],
    },
    items: `
@predict idler gears
A small gear drives a big one. You take them apart and put a third gear in between, touching both.
? What changes about the big gear?
- It turns the same way, only slower ~ The middle gear passes on just as many teeth as it gets.
= It turns the other way, just as fast as before
- It turns the other way, and more slowly than before ~ Teeth in, teeth out: the middle one’s size doesn’t matter.
< Each gear turns against its neighbor. One more neighbor turns the big gear around.
> A gear in between is a messenger. It changes the direction and nothing else.
@wrong robot-gears trade gears own
| Change to a robot | Its top speed | Its push
| A bigger gear on the wheel | lower | stronger
| A bigger gear on the motor | higher | weaker
| Smaller wheels | lower | stronger
| One more gear in between | higher | stronger
? One row is wrong. Which?
- A bigger gear on the wheel ~ Right. The wheel turns less often for each turn of the motor.
- A bigger gear on the motor ~ Right. That’s the same trade, the other way.
- Smaller wheels ~ Right. Each turn covers less ground, and the push acts closer to the axle.
= One more gear in between
> No gear gives more of both. A gear in between only changes which way the wheel turns.
@all pair gears own
A 20-tooth gear drives a 40-tooth gear.
? What’s true?
= As many teeth go by on one as on the other
= The 40-tooth gear makes half as many turns
- Both turn the same way ~ Where they touch, they move together, so they spin in opposite directions.
- The 40-tooth gear puts out more power than it gets ~ It gives more torque at less speed. The power stays the same, less a bit for rubbing.
> Twice the teeth, half the turns, twice the torque.
@order fastest gears own
The same motor drives each of these wheels.
? Put them in order by how fast the wheel turns, fastest first.
+ 40 teeth on the motor, 20 on the wheel
+ 24 teeth on the motor, 24 on the wheel
+ 20 teeth on the motor, 30 on the wheel
+ 12 teeth on the motor, 60 on the wheel
> For each turn of the motor the wheel makes 2, 1, two thirds, and a fifth of a turn.
@sure low-gear trade own
? In a bike’s low gear, you turn the pedals more times to go the same distance.
= true
> That’s the price of the easier push. The hill takes the same work either way.`,
  }),
] }
