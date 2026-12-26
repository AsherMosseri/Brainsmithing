// Pressure and heat: water and air pressing, why things float, and where heat
// goes.

import { num, skill, type Unit } from '../../plain/kit.ts'
import { by, G, many, sum, to } from '../help.ts'

export const MATTER: Unit = { title: 'Pressure and heat', skills: [
  skill({
    id: 'sci.phys.pressure', title: 'Pressure', facts: 'press ocean pump pascal own',
    idea: 'Pressure is a force spread over an area. A thumbtack’s point is so small that a light push sends it in. Water presses too, and more the deeper you go: about one extra atmosphere for every 10 meters. Only the depth counts, not how much water there is. The air above us also has weight, and it presses on everything. When you drink through a straw, you take air out of it, and the air outside pushes the drink up.',
    hint: 'Pressure = force ÷ area. In water it grows with the depth.',
    example: `| Box | 20 kg, which weighs 196 N
| Its bottom | 0.5 m by 0.4 m = 0.2 m²
| Pressure under it | 196 ÷ 0.2 = 980 Pa
| Stood on a 0.1 m² side | 196 ÷ 0.1 = 1,960 Pa
> Pa is short for pascals: newtons on each square meter.
> The air at sea level presses with about 101,000 Pa, on all sides at once.`,
    make: {
      number: [
        sum('box', 0, 'pascals', (r) => ({ m: r.int(4, 60), a: by(r, 0.2, 0.9, 0.1), b: by(r, 0.2, 0.9, 0.1) }), ({ m, a, b }) => m * 9.8 / (a * b), ({ m, a, b }, v) => ({ scene: { text: [`A ${m} kg box stands on a floor. Its bottom is ${a} meters by ${b} meters. ${G}`] }, ask: 'What’s the pressure under it, in pascals?', slips: [[m * 9.8, 'That’s its weight. Divide it by the area it stands on.'], [m / (a * b), 'Kilograms are mass. Times 9.8 makes them newtons.'], [m * 9.8 * a * b, 'A bigger area spreads the weight out, so divide.']], why: `${m} × 9.8 = ${num(to(m * 9.8, 1))} newtons on ${num(to(a * b, 2))} m². That’s ${v}.` })),
        sum('deep', 1, 'kilopascals', (r) => by(r, 0.5, 40, 0.5), (h) => 9.8 * h, (h, v) => ({ scene: { text: [`A diver is ${h} meters down in a lake. A cubic meter of fresh water has a mass of 1,000 kg. ${G}`] }, ask: 'How much pressure does the water add, in kilopascals? One is 1,000 pascals.', slips: [[9800 * h, 'That’s in pascals.'], [h, 'Turn the water’s mass into weight: times 9.8.']], why: `Above each square meter are ${h} cubic meters of water: ${num(1000 * h)} kg. × 9.8 is ${num(to(9800 * h, 0))} pascals, or ${v} kilopascals.` })),
        sum('jack', 0, 'newtons', (r) => ({ a: r.int(2, 9), A: r.int(5, 40) * 10, f: r.int(4, 30) * 5 }), ({ a, A, f }) => f * A / a, ({ a, A, f }, v) => ({ scene: { rows: [['Small piston', `${a} cm²`], ['Big piston', `${A} cm²`], ['You push the small one', `${f} newtons`]], text: ['Two pistons press on the same oil. The pressure is the same all through it.'] }, ask: 'How hard does the oil push the big piston, in newtons?', slips: [[f, 'The pressure is the same, and it acts on a bigger area.'], [f * a / A, 'The bigger piston gets the bigger push.']], why: `${f} newtons on ${a} cm², and ${num(to(A / a, 2))} times that area on the other side: ${v}. The small piston has to move that many times as far.` })),
      ],
    },
    items: `
@predict long-straw pump own
You stand on a balcony with a 15-meter straw that reaches down into a bucket of water. A pump takes all the air out of the straw.
? How high does the water climb?
- About 1 meter ~ The air outside can hold up far more than that.
= About 10 meters
- About 15 meters, all the way ~ Nothing pulls the water up. The air pushes it, and only so hard.
< It climbs to about 10 meters and stays there, however good the pump is.
> The air at sea level can hold up about 10 meters of water. That’s its whole push.
@all same-depth press own
? Where does fresh water press as hard as it does 3 meters down in a big lake?
= 3 meters down in a swimming pool
= 3 meters down in a pipe as thin as your arm
- 1 meter down in the middle of an enormous reservoir ~ Only depth counts, and this is less of it.
- 6 meters down in a narrow tank ~ That’s twice as deep, so the water presses twice as hard.
> Each spot carries the water straight above it, however much there is off to the sides.
@wrong areas press own
| What | Force | Area it presses on
| Sharpening a knife | the same | smaller
| Putting on snowshoes | the same | bigger
| Standing up on tiptoe | the same | smaller
| Wide straps on a full backpack | less | the same
? One row is wrong. Which?
- Sharpening a knife ~ Right. So the pressure goes up, and it cuts.
- Putting on snowshoes ~ Right. So the snow holds you.
- Standing up on tiptoe ~ Right. Your weight doesn’t change, just where it rests.
= Wide straps on a full backpack
> The pack weighs as much as before. Wide straps spread that over more of your shoulders, so the pressure drops.
@sure hose press own
? Two meters down, a big lake presses harder than a narrow well full of the same water.
= false
> Two meters is two meters. The rest of the lake is held up by its own bottom.
@sure vacuum pump own
? A straw works because the air outside pushes on the drink.
= true
> Taking air out of the straw makes room, and the air outside does the pushing. A vacuum can’t pull.`,
  }),
  skill({
    id: 'sci.phys.floating', title: 'Why things float', facts: 'archimedes density own',
    idea: 'Water holds a thing up with a force equal to the weight of the water it pushes aside. If that can match the thing’s own weight, it floats. So a steel ship floats because of its shape. It’s mostly air inside, and pushes a great deal of water aside. Load it, and it sinks lower until it pushes aside enough. Ice is about 9% less dense than water, so a floating ice cube shows only about a tenth of itself.',
    hint: 'A floating thing pushes aside its own weight in water.',
    example: `| A log | 60 kg
| Water it pushes aside as it floats | 60 kg, so 60 liters
| The whole log | 100 liters
| Under water | 60%
> A liter of fresh water has a mass of about 1 kg.
> So for something that floats, the share under water is its density compared with the water’s.`,
    make: {
      number: [
        sum('under', 0, '%', (r) => r.int(20, 96), (d) => d, (d, v) => ({ scene: { rows: [['Block of wood', `${d * 10} kg per cubic meter`], ['Fresh water', '1,000 kg per cubic meter']] }, ask: 'The block floats. What percent of it is under water?', slips: [[100 - d, 'That’s the part that shows.']], why: `It has to push aside its own weight in water, and ${d * 10} ÷ 1,000 of its size is enough: ${v}%.` })),
        sum('raft', 1, 'centimeters', (r) => ({ a: r.int(2, 14), m: r.int(4, 60) * 10 }), ({ a, m }) => m / a / 10, ({ a, m }, v) => ({ scene: { text: [`A flat raft covers ${many(a, 'square meter')} of a lake. ${m} kg of gear is loaded on it, and it still floats. A cubic meter of water is 1,000 kg.`] }, ask: 'How many centimeters deeper does it sit?', slips: [[m / a / 1000, 'That’s in meters.'], [m / 10, `The gear pushes water aside under all ${a} square meters.`]], why: `It pushes aside ${m} kg more water, which is ${m / 1000} cubic meters. Spread over ${a} square meters, that’s ${v} cm.` })),
        sum('rock', 1, 'newtons', (r) => { const v = r.int(1, 12); return { v, m: to(v * by(r, 2.4, 2.9, 0.1), 1) } }, ({ v, m }) => (m - v) * 9.8, ({ v, m }, f) => ({ scene: { text: [`A ${m} kg rock takes up ${many(v, 'liter')}. It’s under water, and a liter of water is 1 kg. ${G}`] }, ask: 'How hard do you have to pull to hold it off the bottom, in newtons?', slips: [[m * 9.8, 'That’s what it takes in air. The water helps.'], [v * 9.8, 'That’s how much the water helps. You carry the rest.'], [m - v, 'Turn the kilograms into newtons: times 9.8.']], why: `It weighs ${m} × 9.8, and the water holds up ${v} × 9.8. That leaves ${num(to(m - v, 1))} × 9.8 = ${f}.` })),
      ],
    },
    items: `
@predict melting archimedes density own
An ice cube floats in a glass of fresh water that’s full to the brim.
? What has happened once it melts?
- Some water has run over ~ The ice shrinks as it melts, by just the part that was showing.
- The level has dropped ~ The melted ice fills the very space it took up in the water.
= The level is where it was
< Not a drop runs over.
> The ice pushed aside its own weight in water. Melted, it is that much water.
@all clay archimedes own
A ball of clay sinks to the bottom of a tub.
? What would make that clay float?
= Shaping it into a wide, thin bowl
= Using a liquid that’s denser than clay
- Cutting it in half ~ Each half is as dense as before, so each one sinks.
- Filling the tub deeper ~ The water pushes up just as hard at any depth.
> It has to push aside its own weight. Either it takes up more room, or the liquid weighs more.
@wrong ship archimedes own
? Someone explains why a steel ship floats. Which line is wrong?
- Steel is denser than water. ~ Right. A steel bolt sinks.
= The deeper the sea, the harder it holds the ship up.
- With the air inside, the ship is less dense than water. ~ Right.
- Take on more cargo, and it sits lower. ~ Right. It has to push more water aside.
> The push depends on the water moved aside, not on what’s underneath. A ship floats as high in a harbor as far out.
@sure salty density archimedes
? The same ship sits a little higher in the sea than in a freshwater lake.
= true
> Salt water is denser. So a little less of it already weighs as much as the ship.
@sure tip density own
? About half of a floating iceberg is hidden under water.
= false
> It’s about nine tenths. Ice is only a little less dense than water, so nearly all of it has to be under.
@order dense density own
? Put these in order, least dense first.
+ Cork
+ Ice
+ Fresh water
+ Sea water
+ Steel
> A solid floats in any liquid that’s denser than it is. So cork and ice float in both kinds of water, and steel floats in neither.`,
  }),
  skill({
    id: 'sci.phys.heat', title: 'Heat and temperature', facts: 'heat metal specific boiling evaporate own',
    idea: 'Temperature tells how hard the particles in a thing are jiggling, on average. Heat is energy on its way from something hotter to something cooler. In one room, metal feels colder than wood. It isn’t. It carries heat out of your hand faster. Water is slow to warm: a kilogram takes 4,184 joules for each degree Celsius, over ten times what copper takes. And boiling water stays at its boiling point. The extra heat goes into making steam.',
    hint: 'Heat to warm water = kilograms × 4,184 × degrees.',
    example: `| Water in a pot | 2 kg
| From | 20 °C to 50 °C, so 30 degrees
| Heat it takes | 2 × 4,184 × 30 = 251,040 J
| The same for 2 kg of copper | 2 × 385 × 30 = 23,100 J
> A liter of water is about 1 kg.
> That’s why a pan gets hot long before the water in it does.`,
    make: {
      number: [
        sum('warm', 0, 'kilojoules', (r) => { const a = r.int(5, 30); return { m: by(r, 0.5, 5, 0.5), a, b: a + r.int(10, 60) } }, ({ m, a, b }) => m * 4.184 * (b - a), ({ m, a, b }, v) => ({ scene: { text: [`You warm ${m} kg of water from ${a} °C to ${b} °C. Each kilogram takes 4,184 joules a degree.`] }, ask: 'How much heat is that, in kilojoules? One is 1,000 joules.', slips: [[m * 4184 * (b - a), 'That’s in joules.'], [m * 4.184 * b, `It didn’t start from zero. It warmed by ${b - a} degrees.`]], why: `${m} × 4,184 × ${b - a} = ${num(to(m * 4184 * (b - a), 0))} joules, or ${v} kilojoules.` })),
        sum('kettle', 0, 'seconds', (r) => ({ p: r.pick([1000, 1200, 1500, 1800, 2000]), m: by(r, 0.3, 1.5, 0.1), a: r.int(8, 25) }), ({ p, m, a }) => m * 4184 * (100 - a) / p, ({ p, m, a }, v) => ({ scene: { text: [`A ${num(p)}-watt kettle heats ${m} kg of water from ${a} °C to 100 °C. It takes 4,184 joules for each kilogram and degree. Leave lost heat aside.`] }, ask: 'How many seconds does it take?', slips: [[m * 4184 * 100 / p, `The water started at ${a} °C, not at zero.`], [m * 4184 * (100 - a) / p / 60, 'That’s in minutes.']], why: `${m} × 4,184 × ${100 - a} = ${num(to(m * 4184 * (100 - a), 0))} joules. A ${num(p)}-watt kettle gives ${num(p)} of them a second, so ${v} seconds.` })),
        sum('mix', 1, '°C', (r) => ({ a: r.int(1, 9), s: r.int(5, 25), b: r.int(1, 9), t: r.int(50, 90) }), ({ a, s, b, t }) => (a * s + b * t) / (a + b), ({ a, s, b, t }, v) => ({ scene: { text: [`You pour ${a} kg of water at ${s} °C and ${b} kg of water at ${t} °C into one bucket. Leave lost heat aside.`] }, ask: 'What temperature does it settle at, in °C?', slips: [[(s + t) / 2, 'That’s halfway, which is right only for equal amounts.'], [s + t, 'Temperatures don’t add. It ends up somewhere between the two.']], why: `The hot water gives what the cold water takes. (${a} × ${s} + ${b} × ${t}) ÷ ${a + b} = ${v}.` })),
      ],
    },
    items: `
@predict ice-pan metal heat
You take two equal ice cubes. One goes on a metal pan and the other on a wooden board. The pan and the board have been in the same warm room all day.
? Which cube melts first?
= The one on the metal pan
- The one on the wooden board, since wood feels warmer ~ It feels warmer because it takes little heat from your hand. It gives little to the ice, too.
- Both at the same time, since the room is the same ~ They’re at the same temperature, but heat doesn’t travel through them equally fast.
< The cube on the metal is a puddle while the other still looks like a cube.
> Metal carries heat to the ice quickly, just as it carries heat away from your hand.
@wrong blanket heat own
? Someone says what happens if you wrap a block of ice in a wool blanket on a warm day. Which line is wrong?
- Heat goes from the warm air to the cold ice. ~ Right. It goes from hotter to cooler.
= The blanket makes heat, so the ice melts sooner.
- Wool slows heat down, whichever way it’s going. ~ Right. It’s full of still air.
- Under the blanket, it’s cooler than outside. ~ Right, since the ice keeps it cool there.
> A blanket has no heat of its own to give. It keeps you warm since you make heat, and it keeps the ice cold.
@all flask heat own
A vacuum bottle has a double wall with almost no air in between.
? Which ways for heat to cross does the empty gap block?
= Passing from particle to particle
= Being carried by moving air
- Shining across as infrared light ~ That needs nothing to travel through. The walls are shiny for this reason.
- Leaving with the steam when the cap is off ~ That goes out through the top, not across the gap.
> Moving air and touching particles need something in the gap to carry the heat. Infrared doesn’t: sunlight crosses empty space.
@sure hard-boil boiling
? Water at a wild boil is hotter than water at a gentle boil in the same open pot.
= false
> Both are at the boiling point. A higher flame makes more steam, not hotter water.
@choose windy evaporate own
You step out of a pool on a warm, windy day and feel cold at once.
? What’s cooling you?
= Water takes heat out of your skin as it evaporates
- The wind is a good deal colder than the air around you ~ Wind is that same air, moving.
- Being wet lets cold soak in through your skin ~ Cold isn’t a thing that moves. Heat is leaving you.
- The sun can’t warm you through a layer of water ~ Sunlight gets through a thin film easily.
> Turning water into vapor takes a lot of energy, and here some of it comes from you. Wind speeds that up.
@all calm heat own
A cup of hot cocoa is left in a cool room.
? What’s true?
= Heat goes from the cocoa to the room
= The room gets a tiny bit warmer
= The cocoa stops cooling when it’s as warm as the room
- Cold moves from the room into the cocoa ~ There’s no such thing to move. The cocoa’s own heat leaves.
- It cools just as fast the whole time ~ It cools fastest at first, when the difference is biggest.
> Heat goes from hotter to cooler, and stops when there’s no hotter side left.`,
  }),
] }
