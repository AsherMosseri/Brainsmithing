// Cells: their parts, what gets through the membrane, leaves and breathing as
// one loop, and how one cell becomes two.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { sorted, type Asks, type Item } from '../kit.ts'

// ---------- who has which part ----------

const PARTS: readonly Item[] = [
  ['A nucleus', 'leaf skin', 'Plant and animal cells have one. Bacteria don’t.'], ['Mitochondria', 'leaf skin', 'Plant and animal cells both have them. Bacteria don’t.'], ['Chloroplasts', 'leaf', 'Green plants and algae have them. Animals and bacteria don’t.'],
  ['A stiff outer wall', 'leaf bacterium', 'Plants and most bacteria have one. Animal cells don’t.'], ['Ribosomes', 'leaf skin bacterium', 'Plants, animals and bacteria all need them, to build proteins.'], ['A membrane', 'leaf skin bacterium', 'Every cell has one. It’s what keeps the inside in.'],
  ['DNA that lies loose, with no nucleus around any of it', 'bacterium', 'That’s how bacteria keep it. Plant and animal cells keep nearly all of theirs in a nucleus.'],
]
const WHO: Asks = {
  leaf: ['Which of these would you find in a green cell of a leaf?', 'A leaf cell has what an animal cell has, and a wall and chloroplasts as well.'],
  skin: ['Which of these would you find in a living cell of your skin?', 'An animal cell has a nucleus and mitochondria. It has no wall and no chloroplasts.'],
  bacterium: ['Which of these would you find in a typical bacterium?', 'A bacterium is small and simple: a wall, a membrane, ribosomes and loose DNA.'],
}

// ---------- leaves and breathing ----------

const LOOP: readonly Item[] = [
  ['Takes in carbon dioxide', 'build', 'Leaves take it in to build sugar.'], ['Gives off oxygen', 'build', 'Oxygen is what’s left over when a leaf builds sugar.'], ['Needs light', 'build', 'Light is where the energy to build sugar comes from.'], ['Happens in chloroplasts', 'build', 'That’s where a green cell builds sugar.'],
  ['Takes in oxygen', 'burn', 'Oxygen is used to take sugar apart.'], ['Gives off carbon dioxide', 'burn', 'It’s what’s left when sugar has been taken apart.'], ['Goes on all night', 'burn', 'Cells need energy at every hour, in the dark too.'], ['Happens in your muscles', 'burn', 'Muscles take sugar apart. Nothing in you builds it out of light.'],
  ['Happens in a leaf at noon', 'build burn', 'A leaf at noon does both at once: it builds sugar, and it uses some.'],
]
const WAYS: Asks = {
  build: ['Which of these go with photosynthesis, building sugar out of light, water and air?', 'Photosynthesis: carbon dioxide and water in, sugar and oxygen out, with light to drive it.'],
  burn: ['Which of these go with respiration, taking sugar apart for its energy?', 'Respiration: sugar and oxygen in, carbon dioxide and water out, and energy to use.'],
}

export const CELLS: Unit = { title: 'Cells', skills: [
  skill({
    id: 'sci.bio.cells', title: 'Cells and their parts', facts: 'parts endo sizes',
    idea: 'Everything alive is made of cells. A bacterium is one small cell with its DNA loose inside. Plant and animal cells are bigger, and have rooms: a nucleus for the DNA, and mitochondria that turn food into energy the cell can use. Plant cells add a wall, and green ones add chloroplasts. Cells stay small for a reason. Everything comes in through the surface, and when a cell grows, its inside grows faster than its surface.',
    hint: 'Make something twice as wide, and its surface grows 4 times, but its inside grows 8 times.',
    example: `| Side of a cube | Surface | Inside | Surface for each 1 of inside
| 1 | 6 | 1 | 6
| 2 | 24 | 8 | 3
| 3 | 54 | 27 | 2
> The bigger the cube, the less surface there is to feed each bit of its inside.
> So a whale doesn’t have giant cells. It has more of them.`,
    make: {
      all: [['who-has', sorted(PARTS, WHO)]],
      number: [
        ['ratio', (r) => { const s = r.pick([1, 2, 3, 4, 5, 6, 10, 12]), v = 6 / s; return { scene: { text: [`Think of a cell as a cube, ${s} units on each side.`] }, ask: 'How many units of surface does it have for each unit of inside? Divide the surface by the inside.', num: count(v, '', v.toString().split('.')[1]?.length ?? 0), slips: [[6 * s * s, 'That’s all of its surface. Divide it by the inside.'], [s / 6, 'That’s the other way up.']], why: `The surface is 6 × ${s} × ${s} = ${num(6 * s * s)}. The inside is ${s} × ${s} × ${s} = ${num(s ** 3)}. So it’s ${num(v)} for each one.`, look: 'A cube has 6 faces. Its inside is side × side × side.' } }],
        ['cut', (r) => { const s = r.int(2, 6); return { scene: { text: [`A cube has ${s} units on each side. You cut it into little cubes with a side of 1 unit.`] }, ask: 'How much surface do all the little cubes have together?', num: count(6 * s ** 3, 'square units'), slips: s === 6 ? [[216, 'That’s the big cube before it was cut, and it’s also how many little cubes there are. Each of those has 6 faces.']] : [[6 * s * s, 'That’s the big cube before it was cut.'], [s ** 3, 'That’s how many little cubes there are. Each one has 6 faces.']], why: `There are ${num(s ** 3)} little cubes with 6 faces each: ${num(6 * s ** 3)}. The big cube had ${num(6 * s * s)}, so cutting it gave ${s} times the surface for the same stuff.` } }],
        ['across', (r) => { const small = r.pick([1, 2, 3, 4]), k = r.int(4, Math.floor(50 / small)); return { scene: { rows: [['A bacterium', `${small} µm long`], ['An animal cell', `${small * k} µm across`]], text: ['1,000 µm make a millimeter.'] }, ask: 'How many of those bacteria fit end to end across the animal cell?', num: count(k, 'bacteria'), slips: [[small * k * small, 'Divide, to see how many times the small one fits.']], why: `${small * k} ÷ ${small} = ${k}. A cell that’s ${k} times as wide has room for far more than ${k} of them inside, since it’s bigger in every direction.` } }],
      ],
    },
    items: `
@all tenants endo
Mitochondria are thought to come from bacteria that moved into a bigger cell long ago, and stayed.
? Which of these point that way?
= They have a small loop of DNA of their own
= They split in two, as bacteria do
= A new one only ever comes from an old one
- They sit inside the nucleus ~ They’re outside it, in the rest of the cell.
- They can move out and live alone ~ Not any more. They lean on the big cell for too much.
> The loop of DNA is hard to explain any other way.
@wrong jobs parts
? Which line is wrong?
- The nucleus holds the DNA. ~ Right, in plant and animal cells.
- Ribosomes build proteins. ~ Right, in bacteria as well.
- Mitochondria turn food into energy the cell can use. ~ Right.
= Plant cells have chloroplasts in place of mitochondria.
> Plant cells have both. The chloroplasts build sugar, and the mitochondria get the energy back out of it.
@order ship parts
A gland cell makes a protein that has to leave it.
? Put its trip in order.
+ In the nucleus, the gene is copied into RNA
+ A ribosome reads the RNA and builds the protein
+ The ER, a maze of membranes, gets the protein ready
+ The Golgi packs it for the trip
+ The package opens at the outer membrane
> It’s like a workshop: plans, building, finishing, packing, shipping.
@sure basketball own
? If a cell grew to the size of a basketball and kept its shape, it would have far less surface for each bit of its inside.
= true
> And its middle would starve, since food comes in at the surface.`,
  }),
  skill({
    id: 'sci.bio.membranes', title: 'What gets in and out', facts: 'membrane osmosis saline seawater turgor pump',
    idea: 'Molecules never stop moving, so they spread from where there are many to where there are few. That’s diffusion, and it costs nothing. A cell’s membrane lets some things through and holds others back. Water gets through, and salt mostly doesn’t. So it’s the water that moves, toward the saltier side. That’s osmosis. To push something the other way, from few to many, a cell has to spend energy.',
    hint: 'Water moves toward the saltier side. Going from few to many costs energy.',
    example: `| A red blood cell in | Water goes | The cell
| pure water | in | swells, and may burst
| 0.9% salt | both ways alike | stays the same
| 5% salt | out | shrinks
> Blood is about as salty as 0.9% salt water. That’s why a drip bag in a hospital isn’t plain water.`,
    make: {
      predict: [
        ['salt', (r) => { const x = r.pick([0, 0.2, 0.4, 0.9, 2, 3, 5]), now = x < 0.9 ? 0 : x > 0.9 ? 1 : 2, all = [['It swells', 'The water outside isn’t the saltier side.', 'There’s nothing to pull water in more than out.'], ['It shrinks', 'The saltier side is the inside, so water comes in.', 'There’s nothing to pull water out more than in.'], ['It stays the same size', 'The two sides aren’t equally salty, so water moves.', '']] as const; return { scene: { text: [`A red blood cell’s inside is like 0.9% salt water. You put it in ${x === 0 ? 'pure water, with 0% salt' : `${x}% salt water`}.`] }, ask: 'What happens to the cell?', options: all.map(([t, why, even], i) => (i === now ? good(t) : opt(t, now === 2 ? even : why))), then: ['Water moves in, and the cell gets rounder and tighter.', 'Water moves out, and the cell goes small and wrinkled.', 'As much water goes in as out.'][now], why: ['The inside is the saltier side, so that’s where the water goes.', 'The outside is the saltier side, so that’s where the water goes.', 'Both sides are equally salty. Water still crosses, the same amount each way.'][now] } }],
      ],
      number: [
        ['pump', (r) => { const n = r.int(3, 60) * 10, way = r.int(0, 2), ask = ['How many sodium ions leave the cell?', 'How many potassium ions come in?', 'How many more ions leave than come in?'][way], per = [3, 2, 1][way]; return { scene: { text: [`A pump in a cell’s membrane takes 3 sodium ions out and brings 2 potassium ions in each time it turns. Each turn uses up one ATP, the cell’s small change for energy. The cell spends ${num(n)} ATP on it.`] }, ask, num: count(n * per, 'ions'), slips: [[n, 'That’s how many times it turns.'], [n * 5, 'That’s both kinds together.'], [n * 3, 'That’s the sodium.'], [n * 2, 'That’s the potassium.']], why: `${num(n)} turns, ${per === 1 ? '3 out and 2 in: 1 more out each time' : `${per} each time`}. That’s ${num(n * per)}. About a third of the ATP your cells make goes into pumps like this.` } }],
        ['even', (r) => { const b = r.int(1, 20) * 10, a = b + r.int(1, 20) * 20; return { scene: { text: [`A box has two equal halves with a membrane between them. Sugar can cross it. There are ${num(a)} sugar molecules on the left and ${num(b)} on the right. You wait a long time.`] }, ask: 'About how many are on the left at the end?', num: count((a + b) / 2, 'molecules'), slips: [[(a - b) / 2, 'That’s how many more went right than came back.'], [0, 'They don’t all leave. They spread out until it’s even.']], why: `It evens out: ${num(a + b)} in all, half on each side. Molecules go on crossing after that, as many one way as the other.` } }],
      ],
    },
    items: `
@predict lettuce turgor
You put limp lettuce in a bowl of plain cold water for half an hour.
? What does it do?
= It gets crisp
- It gets limper ~ That’s what salty water would do.
- It stays as it is ~ The insides of the cells are saltier than the bowl, so water moves.
< Water moves into the cells. They fill up and press against their walls.
> A plant stands up because its cells are full. A wilting one is short of water inside.
@predict cucumber osmosis
You sprinkle salt on slices of cucumber and wait ten minutes.
? What do you find?
= A puddle under the slices
- Slices that have swollen up ~ The saltier side is the outside, so water goes that way.
- Dry, crisp slices ~ The water that comes out has to go somewhere.
< Water has been drawn out of the cells, toward the salt.
> Salt kept meat and fish from spoiling long before fridges did. Germs lose their water in the same way.
@sure sea seawater
? Drinking sea water leaves your body with less water than it had before.
= true
> Your kidneys can’t make urine as salty as the sea. To get rid of the salt, you lose more water than you drank.
@all costs membrane pump
? Which of these cost the cell energy?
= Pushing sodium out, where there’s already more of it
= Taking in the last of a mineral, when most of it is already inside
- Oxygen drifting in, where there’s less of it ~ From many to few happens by itself.
- Water moving toward the saltier side ~ That happens by itself.
> Downhill is free. Uphill, from few to many, has to be paid for.
@wrong perfume own
Someone opens a bottle of perfume in one corner of a room. Soon the whole room smells of it.
? Which line is wrong?
= Each molecule heads for the part of the room with the least perfume.
- Molecules bounce around in every direction. ~ Right. None of them has a plan.
- At first more of them leave the corner than come back. ~ Right, since that’s where most of them are.
- When it’s even, they’re still moving. ~ Right. As many come as go.
> Nothing steers them. When most of the crowd is in one place, wandering spreads it out.
@choose wall osmosis turgor
An animal cell and a plant cell are put in pure water. The animal cell bursts. The plant cell doesn’t.
? What saves it?
= A stiff wall that pushes back
- A membrane that keeps water out ~ Water gets through its membrane too. It fills up and goes tight.
- Having no salt inside it ~ It has some, and that’s what draws the water in.
- Leaves that use the water up ~ It’s one cell in a dish.
> Water comes into both. In the plant cell, the wall holds until the push out matches the pull in.`,
  }),
  skill({
    id: 'sci.bio.loop', title: 'Where a tree comes from', facts: 'photo respire plant-mass plant-night atp lactate ocean carbon',
    idea: 'A tree can weigh tons, and hardly any of that is soil. It was built from air and water. In a leaf, light drives carbon dioxide and water together into sugar, and oxygen is left over. That’s photosynthesis. Then cells take sugar apart again with oxygen, to get the energy back, and carbon dioxide and water are left. That’s respiration, and the tree does it too. Each one’s leftovers are what the other needs.',
    hint: 'Leaves build sugar from carbon dioxide and water. Cells take it apart again, day and night.',
    example: `\` 6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂
\` C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + energy
> Overall, the second line is the first one run backward. Inside a cell, the steps are different.
> Count the atoms on each side: the same. Only the energy comes in as light and leaves as work and heat.`,
    make: {
      all: [['which', sorted(LOOP, WAYS)]],
      number: [
        ['count', (r) => { const n = r.int(2, 40), what = r.pick(['carbon dioxide molecules go in', 'oxygen molecules come out', 'water molecules go in', 'carbon atoms end up in the sugar']); return { scene: { code: ['6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂'], text: [`A leaf builds ${n} molecules of the sugar.`] }, ask: `How many ${what}?`, num: count(6 * n), slips: [[n, 'That’s how many sugars. Each one takes 6.'], [6, 'That’s for one sugar.']], why: `It’s 6 for each sugar, and 6 × ${n} = ${6 * n}.${what.startsWith('carbon atoms') ? ' Every one of those carbons was in the air.' : ''}` } }],
        ['day', (r) => { const make = r.int(6, 15), use = r.int(1, 3), light = r.int(8, 15); return { scene: { rows: [['Oxygen the plant makes in light', `${make} mL an hour`], ['Oxygen it uses, day and night', `${use} mL an hour`], ['Light each day', `${light} hours`]] }, ask: 'Over 24 hours, how many mL of oxygen does it give off beyond what it uses?', num: count(make * light - use * 24, 'mL'), slips: [[make * light, 'That’s what it makes. It uses some itself.'], [(make - use) * light, 'It uses oxygen in the dark as well.'], [make * light - use * (24 - light), 'It uses oxygen in the light as well.']], why: `It makes ${make} × ${light} = ${make * light} and uses ${use} × 24 = ${use * 24}. That leaves ${make * light - use * 24} mL.`, look: 'Making goes on only in the light. Using goes on for all 24 hours.' } }],
        ['atp', (r) => { const n = r.int(2, 12); return { scene: { text: ['ATP is what a cell spends on its work. With oxygen, one glucose pays for about 32 of them. Without oxygen, it pays for 2.'] }, ask: `A muscle cell gets the ATP from ${n} glucoses with oxygen. How many glucoses would it need without oxygen, for the same ATP?`, num: count(16 * n, 'glucoses'), slips: [[32 * n, 'That’s how much ATP it needs. Each glucose gives 2 of them.'], [64 * n, 'Divide by the 2, don’t multiply.']], why: `${n} × 32 = ${32 * n} ATP, and at 2 each that takes ${16 * n}. Most of the energy is still in what’s left over, called lactate.` } }],
      ],
    },
    items: `
@predict pot plant-mass
Someone plants a small tree in a big tub of soil, and gives it nothing but water. In five years the tree has gained 70 kg.
? How much lighter is the soil, not counting water?
= Hardly any lighter
- About 70 kg lighter ~ Then the tub would be nearly empty, and it isn’t.
- About 35 kg lighter ~ Soil gives a tree minerals, and it needs very little of them.
< The soil weighs almost what it did.
> The tree is built from air and water. The carbon in its wood came in through the leaves.
@sure uses plant-night
? Plants take in oxygen, too.
= true
> Their cells need energy at every hour, just as yours do. In good light they make far more oxygen than they use.
@wrong breath respire carbon
You breathe out carbon dioxide.
? Which line about its carbon is wrong?
- It was in your food. ~ Right. You took that food apart to get its energy.
- Before that, a plant took it out of the air. ~ Right, whether you ate the plant or what ate the plant.
= Your lungs made it out of the air you breathed in.
- Another plant may take it in next. ~ Right. Around it goes.
> Lungs only trade. The carbon dioxide was made in cells all over you, and blood brought it there.
@order atom photo respire carbon
A carbon atom is in the air, in carbon dioxide.
? Put its trip in order.
+ A blade of grass takes it in and builds it into sugar
+ A cow eats the grass
+ A cell in the cow takes the sugar apart
+ Blood carries it to the cow’s lungs
+ It’s breathed out, back into the air
> The atom is the same one all the way. Only its company changes.
@all oxygen ocean plant-night
? Which of these are true of the oxygen we breathe?
= About half of what’s made each year is made in the sea
= Most of the sea’s share comes from living things too small to see
- Nearly all of it is made in rainforests ~ Forests make a lot, and what lives in them uses a lot of it up.
- Plants make it at night and use it by day ~ They make it in light, and use it at all hours.
> Tiny drifting algae and bacteria do photosynthesis, too. There are an enormous number of them.`,
  }),
  skill({
    id: 'sci.bio.division', title: 'One cell into two', facts: 'mitosis meiosis cancer ecoli',
    idea: 'You started as one cell. It copied its DNA and split, and so did the next ones, over and over. Each new cell gets a full set: 46 chromosomes, in most people. That’s mitosis. Eggs and sperm are made another way, and get half: 23, so that two of them make 46. Certain genes decide when a cell may split. If enough of those get damaged, a cell can go on splitting when it shouldn’t. That’s how cancer can start.',
    hint: 'Copy, line up, pull apart, split. Eggs and sperm get half.',
    example: `| | Body cells | Eggs and sperm
| Made by | mitosis | meiosis
| Chromosomes, in a person | 46 | 23
| Alike? | copies of each other | all different
> Without the halving, each generation would have twice the DNA of the one before.`,
    make: {
      number: [
        ['double', (r) => { const s = r.int(1, 9), h = r.int(1, 3); return { scene: { text: ['In warm broth, a gut bacterium called E. coli can split every 20 minutes.'] }, ask: `If you start with ${s === 1 ? '1 cell' : `${s} cells`} and nothing slows them down, how many are there after ${h === 1 ? '1 hour' : `${h} hours`}?`, num: count(s * 8 ** h, 'cells'), slips: [[s * 2 * 3 * h, 'Each split doubles them all, so multiply by 2 again each time.'], [s * 2 ** h, 'An hour holds three splits, not one.'], [s * 3 * h + s, 'It isn’t one more each time. Every cell splits.']], why: `${3 * h} splits: ${s === 1 ? '' : `${s} × `}${3 * h > 3 ? `2 multiplied ${3 * h} times` : '2 × 2 × 2'} = ${num(s * 8 ** h)}. It soon stops: food runs out.`, look: `How many times does 20 minutes go into ${h === 1 ? 'an hour' : `${h} hours`}?` } }],
        ['jar', (r) => { const d = r.pick([15, 20, 30]), at = r.int(8, 20) * d, back = r.int(1, 3), part = ['half', 'a quarter', 'an eighth'][back - 1]; return { scene: { text: [`Bacteria on a dish double every ${d} minutes. After ${at} minutes they cover the whole dish.`] }, ask: `After how many minutes did they cover ${part} of it?`, num: count(at - back * d, 'minutes'), slips: [[at / 2 ** back, 'They don’t spread at a steady pace. Step back from the full dish, one doubling at a time.'], [back * d, 'That’s how long before the end. Take it off the total.']], why: `One doubling before full is half, two is a quarter, three is an eighth. So go back ${back} × ${d} minutes: ${at - back * d}. For most of the time the dish looked nearly empty.` } }],
        ['sets', (r) => { const n = r.int(4, 39) * 2, way = r.int(0, 2), [who, ask, v] = ([['skin cell splits', 'How many does each of the two new cells have?', n], ['cell makes sperm', 'How many does each sperm have?', n / 2], ['body cell has copied all its DNA and is about to split', 'How many chromosomes’ worth of DNA is in it?', 2 * n]] as const)[way]; return { scene: { text: [`An animal’s body cells have ${n} chromosomes. One ${who}.`] }, ask, num: count(v, 'chromosomes'), slips: [[n / 2, 'Halving is only for eggs and sperm.'], [n, way === 1 ? 'Then a fertilized egg would have twice too many.' : 'It has just made a second copy of each one.'], [2 * n, 'That’s after the copying and before the split.']], why: [`It copies all ${n} first, so each new cell gets ${n}.`, `Sperm get one of each pair: ${n} ÷ 2 = ${n / 2}. An egg brings the other ${n / 2}.`, `Two copies of ${n} make ${2 * n}. The split shares them out again.`][way] } }],
      ],
    },
    items: `
@order mitosis mitosis
? Put the steps of a body cell’s division in order.
+ All the DNA is copied
+ The chromosomes coil up, thick enough to see
+ They line up across the middle
+ The two copies of each are pulled to opposite ends
+ The cell pinches in two
> Lining up is what makes it fair: one copy of each goes to each side.
@all cancer cancer
? Which of these are true of cancer cells?
= They split without being told to
= Changes have piled up in their DNA
= They can spread to other parts of the body
- They’re germs that got in from outside ~ They’re the body’s own cells, and that’s why they’re hard to fight.
> The body normally clears cells away when their DNA is damaged. Cancer can start when that fails.
@choose sun cancer
? How can too much sun lead to skin cancer?
= It damages the DNA in skin cells
- It opens the skin to germs ~ Sunlight does its harm to the DNA, not by letting germs in.
- It feeds cells and makes them grow ~ Skin can’t feed on sunlight. Leaves can.
- It dries the cells out until they split ~ Dry skin peels. That isn’t cancer.
> Cells mend most of the damage. Some gets through, and it can add up.
@wrong cut mitosis
You have a cut on your finger, and it heals.
? Which line is wrong?
- Cells near the edge split to fill the gap. ~ Right.
- Each new cell gets a full set of your DNA. ~ Right. That’s mitosis.
= Each new cell gets half of your chromosomes.
- Once the gap is closed, the splitting slows down again. ~ Right. Genes tell the cells when to stop.
> Half is only for eggs and sperm. A skin cell needs the whole set.
@sure same-eggs meiosis
? Two egg cells from the same person are nearly certain to carry different mixes of genes.
= true
> For each pair of chromosomes, chance picks which one goes in, and the pairs swap pieces first. That’s why brothers and sisters differ.`,
  }),
] }
