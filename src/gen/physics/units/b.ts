// Forces: what happens when nothing pushes, push and mass, pairs, friction, and
// going in circles.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, G, sum, to } from '../help.ts'

export const FORCES: Unit = { title: 'Forces', skills: [
  skill({
    id: 'sci.phys.no-push', title: 'When the pushes cancel', facts: 'newton crash own',
    idea: 'Things don’t need a push to keep moving. They need one to change. A puck slides far because the ice hardly slows it. Take away the last of the rubbing and it would just go on, straight and steady. So when speed and direction stay the same, all the forces on a thing add to zero, even at 100 km/h. That’s why you lurch when a bus brakes. The bus slows, and you carry on until something slows you too.',
    hint: 'Steady speed in a straight line means that the forces add to zero.',
    example: `| Force on a car | Size
| The road pushes it forward | 600 N
| Air pushes it back | 450 N
| Rolling tires hold it back | 150 N
| Left over | 0 N
> N is short for newtons, the unit of force. A newton is about the weight of a small apple.
> Nothing left over means nothing changes. It doesn’t mean the car stands still.`,
    make: {
      number: [
        sum('steady', 0, 'newtons', (r) => [r.int(15, 60) * 10, r.int(8, 25) * 10] as const, ([a, b]) => a + b, ([a, b], v) => ({ scene: { rows: [['Air pushes back', `${a} newtons`], ['Rolling tires hold back', `${b} newtons`], ['Speed', 'a steady 90 km/h']], text: ['A car is on a straight, level road.'] }, ask: 'How hard is it pushed forward, in newtons?', slips: [[0, 'The forces add to zero together. This one has to cancel the others.'], [a, 'The tires hold it back too.']], why: `The speed is steady, so forward equals backward: ${a} + ${b} = ${v}.` })),
        sum('left-over', 0, 'newtons', (r) => { const b = r.int(3, 11) * 5, c = r.int(2, 9) * 5; return { a: b + c + r.int(1, 20) * 5, b, c } }, ({ a, b, c }) => a - b - c, ({ a, b, c }, v) => ({ scene: { rows: [['You push', `${a} newtons to the right`], ['A friend pushes', `${b} newtons to the left`], ['The floor rubs', `${c} newtons to the left`]], text: ['A box is sliding to the right.'] }, ask: 'How big is the force left over, in newtons?', slips: [[a + b + c, 'Two of them point the other way, so they take away.'], [a - b, 'The floor pushes on it too.']], why: `${a} − ${b} − ${c} = ${v}, to the right, so it speeds up.` })),
        sum('sign', 1, 'newtons', (r) => [r.int(3, 30), r.pick([2, 3, 4])] as const, ([m, n]) => m * 9.8 / n, ([m, n], v) => ({ scene: { text: [`A ${m} kg sign hangs still from ${n} chains, straight down, sharing the load equally. ${G}`] }, ask: 'How hard does each chain pull, in newtons?', slips: [[m * 9.8, `That’s all of its weight. ${n} chains share it.`], [m / n, 'Kilograms are mass. Multiply by 9.8 to get the weight in newtons.']], why: `It isn’t moving, so the chains together pull up as hard as its weight: ${m} × 9.8 = ${num(to(m * 9.8, 1))}. Each takes ${v}.` })),
      ],
      predict: [['next', (r) => {
        const back = r.int(4, 20) * 5, how = r.int(0, 2), push = back + [0, r.int(2, 8) * 5, -r.int(1, 3) * 5][how]
        const all = ['It keeps the same speed', 'It speeds up', 'It slows down'], no = ['The two pushes aren’t equal, so its speed has to change.', push === back ? 'That would take a bigger push forward than back.' : 'The bigger push is the one against it.', push === back ? 'That would take a bigger push back than forward.' : 'The bigger push is the one behind it.']
        return { scene: { text: [`A crate is already sliding. You push it onward with ${push} newtons, and the floor rubs back with ${back} newtons.`] }, ask: 'What happens to its speed while you push?', options: all.map((t, i) => (i === how ? good(t) : opt(t, no[i]))), then: push === back ? 'It goes on at whatever speed it already had.' : `${Math.abs(push - back)} newtons are left over, ${push > back ? 'pushing it onward' : 'holding it back'}.`, why: push === back ? 'Equal pushes both ways leave nothing over, so nothing changes.' : 'What’s left over changes the speed, a bit more each second.' }
      }]],
    },
    items: `
@all zero newton own
? For which of these do the forces add to zero?
= A book lying on a desk
= A skydiver falling at a steady speed
= A car on a straight road at a steady 100 km/h
- A car taking a bend at a steady 40 km/h ~ Its direction is changing, so something is pushing it sideways.
- A swing passing its lowest point ~ Its path curves upward there, so the ropes are pulling up harder than its weight.
> Look for what isn’t changing: the same speed, along the same straight line. Standing still is one of those.
@wrong lurch newton crash
? Someone explains why people standing on a bus lurch forward when it brakes. Which line is wrong?
- Before that, they’re going as fast as the bus. ~ Right.
- The brakes slow the bus down. ~ Right.
- The floor slows their feet through their shoes. ~ Right, and the rest of them goes on ahead of their feet.
= A force throws their bodies forward.
> Nothing pushes them forward. They keep the speed they had, while the bus drops back under them.
@sure drift newton
? A spacecraft far from everything, with its engine off, slowly comes to a stop.
= false
> With nothing to push it, it keeps its speed and its direction. It would need a push to stop.
@choose tablecloth newton own
You whip a smooth tablecloth out from under the dishes, and they stay on the table.
? Why don’t they come along?
= The cloth’s rubbing is over too soon to move them much
- The plates and cups are too heavy for a cloth to move ~ Pull it slowly and they come along.
- The air presses them down while the cloth moves ~ It presses all around them, before and after too.
- The cloth pulls them downward rather than sideways ~ It rubs along the bottom of them, sideways.
> They’re still, so it takes a push to get them moving. This push lasts only a blink.`,
  }),
  skill({
    id: 'sci.phys.force', title: 'Push, mass and weight', facts: 'newton weight planets own',
    idea: 'The same push does less to a bigger mass. That’s F = ma: the force left over is the mass times the acceleration. One newton speeds up one kilogram by 1 m/s each second. Mass is how hard a thing is to get going or stop. Weight is the pull of gravity on it: mass × 9.8 m/s² on Earth. On the Moon a hammer weighs about a sixth as much, and it’s just as hard to swing sideways.',
    hint: 'Acceleration = the force left over ÷ the mass. Weight = mass × g.',
    example: `| A shopping cart | 20 kg
| You push with | 50 N
| Rubbing holds back | 10 N
| Left over | 40 N
| Acceleration | 40 ÷ 20 = 2 m/s²
> Use the force that’s left over, not only your push.
> The cart’s weight is 20 × 9.8 = 196 N. It pulls straight down, so it isn’t in this sum. What it adds to the rubbing is already in the 10 N.`,
    make: {
      number: [
        sum('robot', 1, 'm/s²', (r) => { const m = r.int(5, 18), f = r.int(5, 20); return { m, f, F: f + m * r.int(1, 3) + r.int(0, 6) } }, ({ m, f, F }) => (F - f) / m, ({ m, f, F }, v) => ({ scene: { rows: [['Robot’s mass', `${m} kg`], ['Wheels push it forward', `${F} newtons`], ['Rubbing holds it back', `${f} newtons`]] }, ask: 'What’s its acceleration, in m/s²?', slips: [[F / m, 'Take away what holds it back first.'], [(F - f) * m, 'More mass makes it harder to speed up, so divide.']], why: `${F} − ${f} leaves ${F - f} newtons. ${F - f} ÷ ${m} = ${v}.` })),
        sum('car', 0, 'newtons', (r) => ({ m: r.int(20, 44) * 50, a: by(r, 0.5, 3, 0.1) }), ({ m, a }) => m * a, ({ m, a }, v) => ({ scene: { text: [`A ${num(m)} kg car speeds up at ${a} m/s².`] }, ask: 'How big is the force left over on it, in newtons?', slips: [[m / a, 'Force is mass times acceleration.'], [m * 9.8, 'That’s its weight. This is the force that speeds it up.']], why: `${num(m)} × ${a} = ${v}.` })),
        sum('planet', 1, 'newtons', (r) => { const [where, g] = r.pick([['on the Moon', 1.6], ['on Mars', 3.7], ['on Earth', 9.8]] as const); return { where, g, m: by(r, 1.5, 24, 0.5) } }, ({ g, m }) => m * g, ({ where, g, m }, v) => ({ scene: { rows: [['On Earth', 'g = 9.8 m/s²'], ['On the Moon', 'g = 1.6 m/s²'], ['On Mars', 'g = 3.7 m/s²']], text: [`A toolbox has a mass of ${m} kg.`] }, ask: `What does it weigh ${where}, in newtons?`, slips: [[m, 'That’s its mass, in kilograms. Weight is a force.'], ...(g === 9.8 ? [] : [[m * 9.8, 'That’s its weight on Earth.'] as const])], why: `${m} × ${g} = ${v}.` })),
        sum('lift', 1, 'newtons', (r) => ({ m: r.int(2, 30), a: by(r, 0.5, 2, 0.1) }), ({ m, a }) => m * (9.8 + a), ({ m, a }, v) => ({ scene: { text: [`A ${m} kg box stands on a scale in an elevator that’s speeding up on its way up, at ${a} m/s². ${G}`] }, ask: 'How hard does the scale push up on the box, in newtons?', slips: [[m * 9.8, 'That only holds it up. The scale has to speed it up as well.'], [m * a, 'That’s only what speeds it up. The scale carries its weight too.'], [m * (9.8 - a), 'It would push less if the box were speeding up on the way down.']], why: `Its weight is ${num(to(m * 9.8, 1))}, and speeding it up takes ${num(to(m * a, 1))} more: ${v}.` })),
      ],
    },
    items: `
@all wrench weight planets own
You take a 1 kg wrench from Earth to the Moon.
? What changes?
= Its weight
= How hard it presses on your palm
= How long it takes to fall from your hand
- Its mass ~ It’s the same metal, and as much of it.
- How hard a shove it takes to get it moving sideways ~ That depends on its mass, and that’s the same.
> Weight takes two: the thing, and whatever pulls on it. Mass is the thing’s own.
@wrong units newton weight
| What | Unit
| Force | newtons
| Mass | kilograms
| Acceleration | meters per second
| Weight | newtons
? One unit is off. Which?
- Force ~ Right.
- Mass ~ Right.
= Acceleration
- Weight ~ Right. It’s a force, whatever a kitchen scale says.
> Meters per second is a speed. Acceleration is how much speed is gained each second: meters per second, per second.
@predict carts newton
You push an empty cart. Then you push a loaded one with four times the mass, just as hard. Leave rubbing aside.
? How does the loaded one speed up?
- Exactly as quickly as before ~ The push is the same, but there’s more to get moving.
- Half as quickly ~ Four times the mass needs four times the push to keep up.
= A quarter as quickly
< In the time the empty cart takes to reach 4 m/s, the loaded one gets to 1 m/s.
> Same force, four times the mass, so a quarter of the acceleration.
@sure steady-lift newton own
? In an elevator going up at a steady speed, a box on a scale shows more than its ordinary weight.
= false
> At a steady speed the pushes cancel, so the scale pushes up with exactly its weight. On the way up, it shows more only while the elevator is speeding up.
@choose alike newton weight own
Gravity pulls a bowling ball much harder than a marble.
? Why do they fall side by side, leaving the air aside?
= The ball needs that much more pull to speed up as quickly
- The ball falls faster at first, and the marble catches up ~ They’re together the whole way down.
- The Earth is too far below to pull on one more than the other ~ It does pull harder on the ball. You feel it when you lift it.
- The marble is smaller, so gravity gets a better grip on it ~ Gravity pulls on mass, and size by itself doesn’t matter.
> More pull and more mass, in the same measure. The acceleration comes out the same: 9.8 m/s².
@order speedy newton own
Four carts roll without rubbing. Each gets its own steady push.
? Put them in order by acceleration, smallest first.
+ 10 newtons on 20 kg
+ 30 newtons on 15 kg
+ 20 newtons on 5 kg
+ 12 newtons on 2 kg
> In m/s² they’re 0.5, 2, 4 and 6. Neither the biggest push nor the biggest cart wins.`,
  }),
  skill({
    id: 'sci.phys.pairs', title: 'Pushes come in pairs', facts: 'newton rocket own',
    idea: 'You can’t push something without being pushed back, just as hard. When you walk, your foot pushes the ground backward, and the ground pushes you forward. The two never cancel, since each acts on a different thing. A rocket does the same where there’s no air. It throws gas out behind it, and the gas pushes it ahead. Equal pushes don’t mean equal results, though. A truck and a bug hit each other equally hard, and the truck hardly notices.',
    hint: 'If A pushes B, then B pushes A just as hard, the other way.',
    example: `| You push the wall | 80 N, to the right
| The wall pushes you | 80 N, to the left
| You’re on ice | so you slide away to the left
> To find the partner, swap the two names: you on the wall, the wall on you.
> The wall gets as big a push as you do. It’s fixed to a building, so it stays put.`,
    make: {
      number: [
        sum('skaters', 1, 'm/s²', (r) => ({ m: r.int(4, 9) * 10, a: by(r, 1, 3, 0.1), n: r.int(4, 9) * 10 }), ({ m, a, n }) => m * a / n, ({ m, a, n }, v) => ({ scene: { rows: [['Loaded sled A', `${m} kg`], ['Loaded sled B', `${n} kg`]], text: [`Two sleds on smooth ice have a spring between them. It pushes them apart, and A speeds up at ${a} m/s².`] }, ask: 'What’s B’s acceleration at that moment, in m/s²?', slips: [[a, 'The pushes are equal. The masses aren’t, so they speed up differently.'], [n * a / m, 'It’s the lighter one that speeds up more.']], why: `The push on A is ${m} × ${a} = ${num(to(m * a, 1))} newtons, and B gets the same. ÷ ${n} is ${v}.`, look: 'Find the push on A first. B gets the same one, the other way.' })),
        sum('earth', 1, 'newtons', (r) => by(r, 0.2, 9, 0.1), (m) => m * 9.8, (m, v) => ({ scene: { text: [`A ${m} kg ball is falling. ${G}`] }, ask: 'How hard does the ball pull up on the Earth, in newtons?', slips: [[0, 'It does pull. The Earth is so big that nothing shows.'], [m, 'That’s its mass, in kilograms.']], why: `The Earth pulls the ball with ${m} × 9.8 = ${v} newtons, and the ball pulls the Earth just as hard.` })),
        sum('rope', 0, 'newtons', (r) => r.int(6, 60) * 5, (f) => f, (f, v) => ({ scene: { text: [`Two people pull on the two ends of a rope, each with ${f} newtons. A spring scale is tied into the middle, and nothing moves.`] }, ask: 'What does the scale show, in newtons?', slips: [[2 * f, 'Tie one end to a wall in place of a person. The wall pulls just as hard, and the scale shows the same.'], [0, 'The forces on the scale add to zero, but it’s being stretched.']], why: `A scale always has to be held at one end. It shows the pull on the other: ${v}.` })),
      ],
    },
    items: `
@wrong rocket rocket newton
? Someone explains how a rocket speeds up in space. Which line is wrong?
- The engine throws hot gas out of the back. ~ Right.
= The gas pushes on the air behind the rocket.
- Throwing the gas back pushes the rocket forward. ~ Right. That’s the pair.
- With nothing slowing it, it keeps the speed it gains. ~ Right.
> There’s no air to push on up there, and a rocket works all the better for it.
@all horse newton own
A horse gets a cart moving on a level road.
? What’s true?
= The cart pulls back on the horse as hard as the horse pulls it
= The horse’s hooves push the ground backward
= The cart speeds up because the horse pulls harder than its wheels rub
- The horse’s pull and the cart’s pull cancel, so neither can move ~ They act on two different things. Only forces on the same thing can cancel.
> To see whether the cart moves, count only the forces on the cart.
@predict bug newton own
A car on the highway hits a bug.
? Which one gets the bigger push?
- The bug, by a long way ~ It gets the bigger change, not the bigger push.
- The car, since it’s so much heavier ~ It’s bigger and faster, but the push goes both ways equally.
= They get equal pushes
< The same push has the bug going as fast as the car in an instant, and slows the car by far too little to feel.
> It’s one push between the two of them. What it does depends on the mass.
@choose partner newton
A book lies on a table. The Earth pulls down on the book.
? What’s the other half of that pair?
= The book pulls up on the Earth
- The table pushes up on the book ~ That’s half of another pair, the table’s and the book’s.
- The book presses down on the table ~ Its partner is the table pushing up.
- The table presses down on the floor ~ That’s between the table and the floor.
> Swap the names: the Earth on the book, the book on the Earth. And it’s the same kind of force, a pull of gravity.
@sure jump newton own
? When you jump, you push the Earth away from you, by far too little to measure.
= true
> The push on it is as big as the push on you. Its mass is so huge that nothing shows.
@sure cancel newton own
? Equal and opposite pushes between two things always cancel, so neither can start moving.
= false
> One push acts on each. If you push off a boat, you go one way and the boat goes the other.`,
  }),
  skill({
    id: 'sci.phys.friction', title: 'Grip and slip', facts: 'friction brake own',
    idea: 'Friction holds back things that slide, or are about to. It grows with how hard two surfaces are pressed together, and the size of the patch usually hardly matters. Things grip a little better before they slip than while they do. So a crate is harder to start than to keep going. Friction also drives you: tires push the road backward. And once it’s braking, a car going twice as fast needs about four times the distance to stop.',
    hint: 'Friction = how hard they’re pressed together × how grippy they are.',
    example: `| Crate’s weight | 200 N
| Grip before it slips | 0.5
| Rubbing once it slides | 0.3
| To start it | 0.5 × 200 = 100 N
| To keep it going | 0.3 × 200 = 60 N
> The two numbers belong to the pair of surfaces, like wood on wood. Each has no unit.
> Push with 80 N on the resting crate, and friction pushes back with just 80. It doesn’t move.`,
    make: {
      number: [
        sum('keep', 1, 'newtons', (r) => ({ w: r.int(8, 60) * 10, k: by(r, 0.15, 0.5, 0.05), s: by(r, 0.05, 0.2, 0.05) }), ({ w, k }) => w * k, ({ w, k, s }, v) => ({ scene: { rows: [['Crate’s weight', `${w} newtons`], ['Grip before it slips', num(to(k + s, 2))], ['Rubbing while it slides', num(k)]], text: ['The crate is already sliding on a level floor.'] }, ask: 'How hard do you push to keep its speed steady, in newtons?', slips: [[w * (k + s), 'That’s what it takes to get it started. It’s already moving.'], [w, 'You aren’t lifting it. You only have to match the rubbing.']], why: `Steady speed means that your push equals the rubbing: ${num(k)} × ${w} = ${v}.` })),
        sum('start', 1, 'newtons', (r) => ({ m: r.int(5, 60), k: by(r, 0.2, 0.5, 0.05), s: by(r, 0.05, 0.2, 0.05) }), ({ m, k, s }) => m * 9.8 * (k + s), ({ m, k, s }, v) => ({ scene: { rows: [['Box', `${m} kg`], ['Grip before it slips', num(to(k + s, 2))], ['Rubbing while it slides', num(k)]], text: [`The box stands still on a level floor. ${G}`] }, ask: 'How hard can you push it before it starts to slide, in newtons?', slips: [[m * 9.8 * k, 'That’s the rubbing once it slides. Before that, it grips better.'], [m * (k + s), 'Kilograms are mass. Turn it into weight first, times 9.8.']], why: `Its weight is ${num(to(m * 9.8, 1))} newtons. × ${num(to(k + s, 2))} is ${v}.` })),
        sum('brake', 0, 'meters', (r) => { const [v, w] = r.pick([[30, 60], [30, 90], [40, 80], [40, 120], [50, 100], [20, 60]] as const); return { v, w, d: Math.round(v * v / 181 + r.next() * 2) } }, ({ v, w, d }) => d * (w / v) ** 2, ({ v, w, d }, a) => ({ scene: { text: [`Once the brakes grip, a car stops from ${v} km/h in ${d} meters. The road and the grip stay the same.`] }, ask: `About how many meters does it need from ${w} km/h?`, slips: [[d * w / v, 'It’s going faster and takes longer to stop, so the speed counts twice.']], why: `${w} is ${w / v} times ${v}. So it takes ${w / v} times as long, at ${w / v} times the average speed: ${(w / v) ** 2} × ${d} = ${a}.` })),
      ],
    },
    items: `
@predict shove friction
You push on a heavy box, harder and harder. At last it starts to slide, and you keep pushing just that hard.
? What does the box do next?
= It speeds up
- It slides at a steady speed ~ That would take less push, now that it’s sliding.
- It stops again ~ You’re pushing with more than it takes to keep it going.
< It lurches forward, the way a stuck drawer does.
> It rubs less once it slides, so part of your push is left over.
@all needs friction own
? Which of these work only because of friction?
= Walking
= A nail staying in a wall
= A knot holding
- A satellite staying in orbit ~ Up there is almost nothing to rub on. It’s falling around the Earth.
- A dropped plate reaching the floor ~ Gravity does that, and friction with the air only slows it.
> Without friction your shoes would slip, the nail would slide out, and the rope would come undone by itself.
@wrong robot friction own
? A robot’s wheels keep slipping when it pushes. Someone lists what gives more push. Which line is wrong?
- Put more of its weight over the wheels that drive. ~ Right. It presses them down harder.
- Use a grippier material on the wheels. ~ Right.
- Add power slowly enough that they don’t spin. ~ Right. They grip better before they slip.
= Make the motor stronger.
> The motor is already strong enough to spin the wheels. What’s missing is grip.
@sure locked friction
On a dry road, a car’s wheels lock and the tires slide.
? It stops sooner than if the tires had kept rolling and gripping.
= false
> Sliding rubber usually holds the road less well than rubber that grips. And a car with locked wheels can’t steer.
@order stopping brake own
? Put an emergency stop in order.
+ A ball rolls into the road
+ The driver’s foot reaches the pedal, and the car has already gone many meters
+ The brakes squeeze, and the wheels turn more slowly
+ The tires push the road forward, so the road pushes the car back
+ The car stands still
> The first part of the trip is all reaction. Driving faster makes that part longer too.
@sure bigger-patch friction own
A brick lies on a board, flat or on its narrow side. The board and the brick are hard and even.
? Lying flat, on the bigger side, it takes about twice the push to slide.
= false
> It takes about the same. The bigger patch is pressed less hard in each spot, and the two even out.`,
  }),
  skill({
    id: 'sci.phys.circles', title: 'Circles and orbits', facts: 'centripetal orbit inverse newton own',
    idea: 'To go around in a circle, something has to keep pulling you toward the middle. For a ball it’s a string, and for a car it’s the road’s grip. If the pull stops, you leave in a straight line. For the Moon, the pull is gravity. The space station isn’t beyond it: gravity there is about 90% as strong as here. The station is always falling. But it goes sideways so fast that the ground curves away beneath it.',
    hint: 'Pull toward the middle = mass × speed² ÷ radius.',
    example: `| Ball | 0.2 kg
| String | 1 m
| Speed | 5 m/s
| Pull it takes | 0.2 × 5² ÷ 1 = 5 N
> At twice the speed, it takes four times the pull.
> A tighter circle at the same speed takes more pull, too.`,
    make: {
      number: [
        sum('string', 1, 'newtons', (r) => ({ m: by(r, 0.1, 0.6, 0.05), v: r.int(2, 8), l: by(r, 0.5, 1.5, 0.1) }), ({ m, v, l }) => m * v * v / l, ({ m, v, l }, a) => ({ scene: { text: [`A ${m} kg puck slides in a circle on smooth ice, on a string ${l} meters long, at ${v} m/s.`] }, ask: 'How hard does the string pull on it, in newtons?', slips: [[m * v / l, 'The speed counts twice: multiply by it again.'], [m * v * v, 'Divide by the radius. A wider circle takes less pull.'], [m * v * v * l, 'A longer string makes a gentler curve, so divide by it.']], why: `${m} × ${v} × ${v} ÷ ${l} = ${a}.` })),
        sum('bend', 2, 'times', (r) => r.pick([[20, 30], [20, 50], [30, 40], [30, 45], [40, 50], [40, 60], [40, 70], [30, 60], [50, 60], [50, 80], [60, 90]] as const), ([a, b]) => (b / a) ** 2, ([a, b], v) => ({ scene: { text: [`A car takes a bend at ${a} km/h. Another day it takes the same bend at ${b} km/h.`] }, ask: 'How many times as much grip from the road does it need?', slips: [[b / a, 'That’s how much faster it goes. The speed counts twice.'], [b - a, 'Compare them by dividing.']], why: `${b} ÷ ${a} is ${num(to(b / a, 3))}, and that times itself is ${v}.` })),
        sum('far', 1, 'newtons', (r) => ({ w: r.int(10, 90) * 10, n: r.int(2, 6) }), ({ w, n }) => w / (n * n), ({ w, n }, v) => ({ scene: { text: [`A satellite weighs ${w} newtons on the ground. Gravity fades with the square of the distance from the Earth’s center.`] }, ask: `How hard does the Earth pull on it ${n} times as far from the center as the ground is, in newtons?`, slips: [[w / n, `It fades with the square: divide by ${n}, and then by ${n} again.`], [0, 'Gravity never quite runs out. It gets weaker.']], why: `${n} × ${n} = ${n * n}, and ${w} ÷ ${n * n} = ${v}.` })),
      ],
    },
    items: `
@predict snap centripetal newton
You whirl a ball on a string in a circle. Seen from above, the string snaps.
? Which way does the ball go?
- Straight out, away from your hand ~ It wasn’t moving that way at that moment. It was moving along the circle.
= Straight on, the way it was heading just then
- On around the circle for a little while longer ~ Curving takes a pull, and the pull is gone.
< It leaves along a line that just touches the circle.
> The string was all that bent its path. Without it, the ball goes straight.
@all float orbit own
? What’s true of astronauts who float in the space station?
= They and the station are falling together
= The Earth still pulls on them, about 90% as hard as on the ground
- They float because there’s no air outside ~ The Moon has no air either, and people stand on it.
- They’re too far away for gravity to reach ~ They’re only a few hundred kilometers up. The Moon is a thousand times as far, and gravity holds it.
> You’d float in a falling elevator too. The station just never reaches the ground.
@wrong moon inverse orbit own
? Someone explains why the Moon doesn’t fall down on us. Which line is wrong?
= The Earth’s gravity is too weak to reach that far.
- The Moon is moving sideways all the time. ~ Right.
- Gravity bends its path into a curve. ~ Right.
- If it stopped moving sideways, it would fall to Earth. ~ Right.
> Gravity does reach it, and that’s what keeps it here. Without it, the Moon would head off in a straight line.
@sure left centripetal newton own
A car turns left, and you feel thrown to the right.
? Seen from the sidewalk, something is pushing you to the right.
= false
> You’re trying to go straight, and the car turns left under you. The push on you is to the left, from the seat or the door.
@order cannon orbit inverse own
A cannon stands on an enormously high mountain, above all the air. It fires sideways, faster each time.
? Put what happens in order, slowest shot first.
+ The ball lands near the foot of the mountain
+ It lands on the other side of the ocean
+ It falls all the way around and comes back: an orbit
+ It leaves the Earth and doesn’t come back
> An orbit isn’t a special kind of motion. It’s a throw that keeps missing the ground.`,
  }),
] }
