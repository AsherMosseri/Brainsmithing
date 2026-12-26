// Around the house: rust, batteries, soap, cooking and fuels.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { cap, low } from '../formula.ts'

/** Metals, the ones that let go of electrons most easily first, with how strongly each pulls electrons (volts, against hydrogen). */
const METALS: readonly (readonly [string, number])[] = [['magnesium', -2.36], ['zinc', -0.76], ['iron', -0.44], ['nickel', -0.24], ['copper', 0.34], ['silver', 0.8]]
/** What gives electrons away, how many each, and what takes them. */
const GIVE: readonly (readonly [string, number])[] = [['magnesium', 2], ['aluminum', 3], ['zinc', 2]], TAKE: readonly (readonly [string, number])[] = [['copper', 2], ['silver', 1], ['iron(III)', 3]]
const volts = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}`
const two = (n: number) => Math.round(n * 100) / 100

/** How hard water is, as the USGS sorts it: up to so many milligrams per liter. */
const HARD: readonly (readonly [string, number])[] = [['soft', 60], ['moderately hard', 120], ['hard', 180], ['very hard', Infinity]]
const hard = (mg: number) => HARD.find(([, top]) => mg <= top)![0]
const ALKANES = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane'] as const
const alkane = (n: number) => low(`C${n > 1 ? n : ''}H${2 * n + 2}`)

export const HOUSE: Unit = { title: 'Around the house', skills: [
  skill({
    id: 'sci.chem.rust', title: 'Rust and moving electrons', facts: 'rust electrons zinc oxide-skin order patina own',
    idea: 'Iron rusts when it gives electrons up to oxygen, with water there to help. Giving up electrons is called oxidizing, and what takes them is reduced. One never happens without the other. Rust flakes off, so fresh iron keeps getting exposed. Aluminum gives up electrons to oxygen too, but its oxide is a tight skin that seals it. Zinc gives up electrons more easily than iron does. So a coat of zinc goes first, even where it’s scratched.',
    hint: 'Something gives electrons and something takes them. The one that gives most easily goes first.',
    example: `| 4 Fe + 3 O₂ → 2 Fe₂O₃ | Electrons
| Each iron | gives 3
| Four irons | give 12
| Each O₂ | takes 4
| Three O₂ | take 12
> The numbers match, because electrons don’t vanish.
> Iron is oxidized here, and oxygen is reduced.`,
    make: {
      number: [
        ['heavier', (r) => { const k = r.int(1, 60); return { scene: { text: ['When iron turns to Fe₂O₃, every 7 grams of iron take in 3 grams of oxygen.'] }, ask: `A ${num(7 * k)}-gram piece of iron turns completely into Fe₂O₃. How many grams does it weigh then?`, num: count(10 * k, 'grams'), slips: [[3 * k, 'That’s the oxygen. The iron is still there too.'], [7 * k, 'It took oxygen in from the air, and that has weight.'], [4 * k, 'It gains oxygen. Nothing is taken away.']], why: `${num(7 * k)} ÷ 7 = ${k}, so it takes in ${num(3 * k)} grams: ${num(10 * k)} in all.` } }],
        ['swap', (r) => { const [g, p] = r.pick(GIVE), [t, q] = r.pick(TAKE), k = r.int(1, 8) * q; return { scene: { text: [`Each ${g} atom gives up ${p} electrons. Each ${t} ion takes ${q} to become plain metal.`] }, ask: `How many ${t} ions can ${k} ${g} ${k === 1 ? 'atom' : 'atoms'} turn into metal?`, num: count(k * p / q, 'ions'), slips: [[k * p, q > 1 ? 'That’s how many electrons there are to go around.' : ''], [k, 'It isn’t one for one. Count the electrons.']].filter(([, w]) => w) as [number, string][], why: `${k} × ${p} = ${k * p} electrons, and at ${q} each that’s enough for ${k * p / q}.` } }],
      ],
      predict: [['dip', (r) => {
        const a = r.int(1, METALS.length - 1), b = r.pick(METALS.map((_, i) => i).filter((i) => i > 0 && Math.abs(METALS[i][1] - METALS[a][1]) > 0.45)), [x] = METALS[a], [y] = METALS[b], yes = a < b
        return { scene: { text: ['Some metals let go of electrons more easily than others do. From the easiest to the hardest:'], code: [METALS.map(([n]) => n).join(', ')] }, ask: `A clean strip of ${x} goes into water with dissolved ${y} ions. What happens?`, options: [{ text: `A coat of ${y} forms on the strip`, right: yes, ...(yes ? {} : { why: `For that, ${x} would have to give electrons to ${y}, and ${y} lets go of them more easily.` }) }, { text: `The strip stays as it is`, right: !yes, ...(yes ? { why: `${cap(x)} lets go of electrons more easily than ${y}, so it hands them over.` } : {}) }], then: yes ? `${cap(x)} dissolves a little at a time, and ${y} comes out as metal.` : `The ${y} ions stay dissolved.`, why: yes ? `${cap(x)} comes earlier in the list, so its electrons go to the ${y} ions.` : `${cap(y)} comes earlier in the list, so ${x} can’t push electrons onto it.` }
      }]],
    },
    items: `
@all nails rust
Four iron nails sit in test tubes for a week.
? Which will rust?
= One half in tap water, open to the air
= One in salty tap water, open to the air
- One in completely dry air ~ There’s oxygen, but no water.
- One in boiled water with a layer of oil on top ~ Boiling drove the air out, and the oil keeps it out.
> It takes both, air and water. Salt only speeds it up, so that nail is the worst of them.
@predict bucket zinc
A steel bucket is coated in zinc. You scratch it down to the steel and leave it in the rain.
? What rusts?
= Hardly anything: the zinc goes first
- The bare steel, right away ~ Zinc next to it gives up electrons more easily, and that protects the scratch.
- The steel under the whole coat ~ It’s covered, and the zinc is on guard besides.
< The scratch stays clean for a long time, as the zinc around it slowly wears away.
> A coat of paint only covers. Zinc also takes iron’s place in the reaction.
@sure aluminum oxide-skin
? Aluminum lasts outdoors because its surface reacts with oxygen so readily.
= true
> It gets a thin oxide almost at once, and that sticks tight and seals the rest off. Rust is loose and lets air and water through.
@sure liberty patina
? The green coat on the Statue of Liberty helps protect the copper under it.
= true
> The copper reacted with the air, and what it made stays put as a skin. It had turned green all over by 1906.
@wrong pair electrons
2 Na + Cl₂ → 2 NaCl
? Which line about it is wrong?
- Each sodium gives up an electron. ~ It’s left as Na⁺.
- Each chlorine atom takes one. ~ It’s left as Cl⁻.
- Sodium is oxidized. ~ That’s the word for giving electrons up.
= It can’t be oxidizing, since there’s no oxygen in it.
> The word came from oxygen, but it’s about electrons now. Chlorine takes them here.`,
  }),
  skill({
    id: 'sci.chem.batteries', title: 'What’s inside a battery', facts: 'battery cell order dry-cell fuel-cell liberty own',
    idea: 'A battery is two reactions kept apart. At one end, atoms give up electrons. At the other, something takes them. Connect the ends and the electrons go the long way around, through your flashlight, because that’s the only way open. Inside, ions move to keep the charges even. When the chemicals are used up, the battery is dead. Charging pushes the electrons back and undoes the reactions, but only some batteries are built for it.',
    hint: 'Electrons go around outside, and ions move inside. One end gives, and the other takes.',
    example: `| Metal | Pull on electrons, in volts
| Zinc | −0.76
| Copper | 0.34
| The gap | 1.10
> Zinc is lower, so it gives electrons and copper’s side takes them.
> The voltage is the gap: 0.34 − (−0.76) = 1.10 volts.
> Bigger gap, bigger push.`,
    make: {
      number: [
        ['gap', (r) => { const [i, j] = r.shuffle(METALS.map((_, k) => k)).slice(0, 2).sort((x, y) => x - y), [a, x] = METALS[i], [b, y] = METALS[j], v = two(y - x); return { scene: { text: ['How hard each metal’s ions pull on electrons, in volts:'], rows: r.shuffle([[cap(a), volts(x)], [cap(b), volts(y)]]) }, ask: 'What voltage could a battery made from these two give, at best? Go to two decimal places.', num: count(v, 'volts', 2), slips: [[two(Math.abs(y + x)), 'Take the lower one away from the higher. Taking away a minus adds it.']], why: `${volts(y)} − ${x < 0 ? `(${volts(x)})` : volts(x)} = ${v.toFixed(2)}.` } }],
        ['row', (r) => { const n = r.int(2, 12); return { scene: { text: ['A new AA battery gives about 1.5 volts. In a row, plus to minus, their volts add up.'] }, ask: `How many in a row make about ${num(n * 1.5)} volts?`, num: count(n, 'batteries'), slips: [[n * 1.5, 'Then each one would give 1 volt.']], why: `${num(n * 1.5)} ÷ 1.5 = ${n}.${n === 6 ? ' Many 9-volt batteries have six small ones inside.' : ''}` } }],
        ['hours', (r) => { const h = r.int(2, 30), ma = r.pick([50, 100, 150, 200, 250, 400]); return { scene: { text: [`A battery is marked ${num(h * ma)} mAh. That means it can give ${num(h * ma)} milliamps for one hour, or half as much for two. A gadget draws ${ma} milliamps.`] }, ask: 'About how many hours does it last?', num: count(h, 'hours'), slips: [[h * ma * ma, 'More draw means less time, so divide.']], why: `${num(h * ma)} ÷ ${ma} = ${h}. In the cold it would be less, since the reactions slow down.` } }],
      ],
      predict: [['gives', (r) => { const [i, j] = r.shuffle(METALS.map((_, k) => k)).slice(0, 2), lo = Math.min(i, j), hi = Math.max(i, j); return { scene: { text: ['A battery is made from two metals. How hard each one’s ions pull on electrons, in volts:'], rows: [i, j].map((k) => [cap(METALS[k][0]), volts(METALS[k][1])]) }, ask: 'Which metal gives up its electrons?', options: [good(cap(METALS[lo][0])), opt(cap(METALS[hi][0]), 'It pulls harder on electrons, so they come toward it.')], then: `Electrons leave the ${METALS[lo][0]} and go through the wire to the ${METALS[hi][0]}.`, why: 'The lower number lets go. The higher one takes.' } }]],
    },
    items: `
@sure empty battery
? A dead battery has run out of electrons.
= false
> For each one that leaves one end, another comes in at the other. What runs out is the chemicals that push them.
@order discharge battery
You switch on a flashlight.
? Follow one electron. What’s the order?
+ An atom at the minus end gives it up
+ It goes out through the wire
+ It passes through the bulb and helps light it
+ It comes in at the plus end, where something takes it
> Inside the battery, ions move at the same time. Without that, charge would pile up and it would stop at once.
@all charge battery
? What happens when you charge a phone’s battery?
= The reactions run backward
= Ions move back to the side they came from
- New electrons are poured in to fill it up ~ They’re pushed from one side to the other. The count stays the same.
- Fresh chemicals flow in through the cable ~ Nothing is added. The ones already in there are turned back into what they were.
> The charger pushes harder than the battery does, so everything goes the other way.
@all statue liberty
Inside the Statue of Liberty, an iron frame held up a copper skin. The layer that kept them apart broke down.
? Why did the iron waste away?
= Two metals touched, with salty damp around them
= Iron gives up electrons more easily than copper
- Copper rusts onto iron ~ Rust is iron’s own oxide. Copper makes green stuff, not rust.
- The iron was too heavy for the copper ~ The trouble was electrons, not weight.
> Two metals and salt water make a battery. Nobody wanted one there, and the iron was the end that got used up.
@wrong fuel fuel-cell
Someone explains a car that runs on a hydrogen fuel cell.
? Which line is wrong?
= It burns hydrogen to spin a generator.
- Hydrogen gives up its electrons at one end. ~ A thin coat of catalyst helps with that.
- They go through the motor to get to the oxygen. ~ That’s the current that drives the car.
- What’s left over is water. ~ Hydrogen and oxygen, joined.
> A fuel cell doesn’t burn anything. It’s like a battery that’s fed from a tank, so it runs as long as there’s hydrogen.`,
  }),
  skill({
    id: 'sci.chem.soap', title: 'How soap works', facts: 'soap tension hard-water scum oil own',
    idea: 'Water can’t grab grease, and rinsing won’t shift it. A soap molecule holds on to both. One end has a charge and likes water. The other is a long oily tail that likes grease. The tails dig into the grease, the heads face the water, and the grease comes off in tiny balls that rinse away. Hard water has calcium in it, which grabs soap and makes scum. So there it takes more soap to get clean.',
    hint: 'One end of soap likes water, and the other likes grease.',
    example: `| Hardness | Minerals in a liter
| Soft | 0 to 60 milligrams
| Moderately hard | 61 to 120
| Hard | 121 to 180
| Very hard | over 180
> The minerals are mostly calcium and magnesium, picked up from rock.
> In very hard water some of your soap goes to making scum instead of washing.`,
    make: {
      word: [['class', (r) => { const ml = r.pick([100, 200, 250, 500]), per = r.pick([r.int(2, 14) * 4, r.int(16, 29) * 4, r.int(31, 44) * 4, r.int(46, 90) * 4]), mg = per * ml / 1000; return { scene: { text: ['A liter of soft water has 0 to 60 milligrams of minerals. Moderately hard is 61 to 120, hard is 121 to 180, and very hard is more.', `You test ${ml} mL of tap water and find ${say(mg)} milligrams.`] }, ask: 'How hard is it? Type soft, moderately hard, hard or very hard.', words: [hard(per)], slips: HARD.map(([w]) => w).filter((w) => w !== hard(per)).map((w) => [w, w === hard(mg) ? `That goes by ${ml} mL. Work out how much is in a whole liter.` : `Work out the milligrams in a whole liter: 1,000 mL.`] as const), why: `A liter is ${1000 / ml} times as much: ${say(mg)} × ${1000 / ml} = ${per} milligrams. That’s ${hard(per)}.` } }]],
      number: [
        ['liter', (r) => { const ml = r.pick([100, 200, 250, 500]), per = r.int(2, 90) * 4, mg = per * ml / 1000; return { scene: { text: [`You boil ${ml} mL of tap water dry and find ${say(mg)} milligrams of white crust.`] }, ask: 'How many milligrams were in each liter?', num: count(per, 'milligrams'), slips: [[mg * ml / 1000, 'A liter is more water, so it holds more.']], why: `A liter is ${1000 / ml} times ${ml} mL, and ${say(mg)} × ${1000 / ml} = ${per}. That crust is what builds up in kettles.` } }],
        ['pipes', (r) => { const l = r.int(5, 40) * 10, per = r.int(5, 30) * 10, d = 30; return { scene: { text: [`A home uses ${l} liters of hot water a day. Each liter has ${per} milligrams of minerals in it.`] }, ask: `How many grams of minerals go through in ${d} days?`, num: count(l * per * d / 1000, 'grams'), slips: [[l * per * d, 'That’s in milligrams. There are 1,000 in a gram.'], [l * per / 1000, 'That’s one day.']], why: `${l} × ${per} × ${d} = ${num(l * per * d)} milligrams, or ${num(l * per * d / 1000)} grams.` } }],
      ],
    },
    items: `
@predict pepper tension
You shake pepper onto a bowl of water, and it floats. Then you touch the middle with a drop of dish soap.
? What does the pepper do?
= It shoots to the edges
- It gathers around the soap ~ The soap weakens the pull there, so the water around it pulls away.
- Nothing ~ Soap changes how the water’s surface pulls, and pepper shows it.
< It rushes out to the rim in a blink.
> Water’s surface pulls on itself from all sides. Soap weakens it in the middle, and the edges win.
@order plate soap
A greasy plate goes into soapy water.
? What’s the order?
+ Soap’s oily tails dig into the grease
+ Bits of grease lift off, wrapped in soap
+ The wrapped bits float around in the water
+ They go down the drain when you rinse
> Hot water helps too: it makes grease softer.
@all ball soap
Soap in water gathers into tiny balls.
? What’s true of them?
= The oily tails point inward
= Grease can hide in the middle
- The charged heads point inward ~ Water pulls on the heads, so they stay on the outside.
- They’re bubbles of air ~ They’re far too small to see, and they’re full of tails.
> Tails stay away from water, and heads stay close to it. A ball lets both have their way.
@all scum hard-water scum
? The same bar of soap lathers well at home and badly at a friend’s house. What could explain it?
= Your friend’s water has more calcium in it
= Some of the soap there is turning into scum
- Your friend’s water is dirtier ~ Hard water can be clean and fine to drink. It has minerals in it.
- Your friend’s water has no minerals ~ Then it would lather better.
> Calcium grabs the end of soap that likes water. The two drop out together as scum.
@sure kill soap
? Soap gets grease off a plate by turning it into something else.
= false
> The grease is still grease. It’s only wrapped up so that water can carry it off.
@wrong lines tension oil
Someone explains soap bubbles.
? Which line is wrong?
- Water alone pulls on itself too hard to stretch into a thin skin. ~ Its bubbles pop at once.
- Soap crowds onto the surface and weakens that pull. ~ To about a third.
= Soap makes the water’s surface pull harder, so the bubble holds.
- Oily tails sticking out slow the water from drying up. ~ That’s part of why they last.
> A weaker pull is what lets the skin stretch.`,
  }),
  skill({
    id: 'sci.chem.cooking', title: 'Chemistry in the kitchen', facts: 'brown egg leaven yeast apple altitude own',
    idea: 'Cooking changes molecules. Above about 250 °F, sugars and proteins on the surface react and turn brown, with new smells and tastes. Boiling water stays near 212 °F, so boiled meat never gets a brown crust and roasted meat does. Heat also uncurls the proteins in an egg, and they tangle into a solid. Cooling it won’t undo that. And baking soda meets something sour and gives off carbon dioxide, which puffs up a pancake.',
    hint: 'Ask how hot the surface gets, whether water is in the way, and where a gas could come from.',
    example: `| | How hot its surface gets | What you see
| Boiled potato | 212 °F | soft and pale
| Roasted potato | over 250 °F, once it’s dry | brown and crisp
> As long as the outside is wet, the heat goes into drying it.
> That’s why it helps to pat food dry before it hits the pan.`,
    make: {
      number: [
        ['celsius', (r) => { const k = r.int(7, 27); return { scene: { text: ['To turn °F into °C, take away 32, then multiply by 5 and divide by 9.'] }, ask: `A recipe says ${32 + 18 * k} °F. What’s that in °C?`, num: count(10 * k, '°C'), slips: [[Math.round((32 + 18 * k) * 5 / 9), 'Take away 32 first.'], [Math.round(18 * k * 9 / 5), 'Multiply by 5 and divide by 9, not the other way.']], why: `${32 + 18 * k} − 32 = ${18 * k}, and ${18 * k} × 5 ÷ 9 = ${10 * k}.${10 * k > 121 ? ' That’s hot enough to brown things, once they’re dry.' : ''}` } }],
        ['puff', (r) => { const k = r.int(1, 12), g = k * 2.1; return { scene: { text: ['With enough of something sour, every 84 grams of baking soda give off 44 grams of carbon dioxide.'] }, ask: `A batter has ${g.toFixed(1)} grams of baking soda. How many grams of gas can it give? Go to one decimal place.`, num: count(Math.round(k * 11) / 10, 'grams', 1), slips: [[Math.round(g * 84 / 44 * 10) / 10, 'It gives off less than it weighs. Multiply by 44 and divide by 84.']], why: `${g.toFixed(1)} × 44 ÷ 84 = ${(k * 1.1).toFixed(1)}. It doesn’t weigh much, but as a gas it takes up a lot of room.` } }],
        ['lose', (r) => { const p = r.pick([70, 75, 80, 90]), g = r.int(2, 20) * 100, left = g * (100 - p) / 100; return { scene: { text: [`A tray of vegetables weighs ${num(g)} grams, and ${p}% of that is water. You dry them in a low oven until all the water is gone.`] }, ask: 'How many grams are left?', num: count(left, 'grams'), slips: [[g * p / 100, 'That’s the water, and it went.']], why: `The other ${100 - p}% stays: ${num(left)}. Until the outside is dry, nothing browns.` } }],
      ],
    },
    items: `
@predict steak brown
Two steaks go into the same hot pan. One was patted dry, and the other is dripping wet.
? Which browns first?
= The dry one
- The wet one ~ Its surface stays near 212 °F until the water has boiled off.
- Neither ~ Water has to go before the surface can get hot enough.
< The dry one browns, while the wet one steams.
> Browning needs over about 250 °F, and wet food can’t get there.
@predict batter leaven
You mix pancake batter with buttermilk and baking soda. Then you let half of it sit for an hour.
? How do the ones from the old batter come out?
= Flatter
- Fluffier ~ The gas was made in the bowl at once, and most of it got away.
- The same ~ The reaction starts as soon as wet and sour meet the soda.
< They’re flat and dense.
> The soda met the sour buttermilk in the bowl, and most of the gas got away. Baking powder saves some for the hot pan.
@order bread yeast
? A loaf of yeast bread, from flour to crust. What’s the order?
+ Water wakes the yeast and joins the flour’s proteins into stretchy gluten
+ The yeast eats sugar and gives off gas
+ The gas is caught in the gluten, and the dough rises
+ In the oven the pockets swell and the gluten sets
> Baking soda gives its gas in minutes. Yeast is alive, so it takes its time.
@all apple apple
A cut apple turns brown on the plate.
? What’s true?
= Oxygen from the air is part of it
= An enzyme in the apple speeds it up
= Lemon juice slows it down
- The sugar in it is getting cooked ~ That kind of browning takes a hot pan.
> Lemon has vitamin C in it, which uses up the oxygen first. Covering the bowl helps too, since less air gets in.
@sure egg egg
? Put a boiled egg in the freezer long enough, and the white goes clear and runny again.
= false
> Its proteins uncurled and hooked onto each other. Cold doesn’t unhook them.
@wrong lines egg brown
Someone explains frying an egg.
? Which line is wrong?
- The clear part has proteins in it, curled up in water. ~ That’s egg white.
- Heat shakes them loose, and they catch on each other. ~ They make a net that holds the water.
- Fry it too long and it turns rubbery. ~ Too many links form.
= The white color is the water boiling out.
> Tangled proteins scatter light, and that looks white. Most of the water is still in there.`,
  }),
  skill({
    id: 'sci.chem.fuels', title: 'Burning and fuels', facts: 'burn co2 co grease start fuel-cell own',
    idea: 'Burning joins a fuel with oxygen. The carbon in it turns into carbon dioxide, and the hydrogen turns into water. The oxygen comes from the air and brings its weight along: a gallon of gasoline weighs about 6 pounds and makes about 20 pounds of CO₂. With too little air, some carbon gets only one oxygen. That’s carbon monoxide, which is poisonous and has no smell. So grills and generators stay outdoors.',
    hint: 'Carbon to CO₂, hydrogen to water, and the oxygen comes from the air.',
    example: `| A gallon of gasoline | pounds
| Weighs | 6.3
| Carbon in it | 5.5
| Each pound of carbon becomes | 44 ÷ 12 = 3.7 of CO₂
| CO₂ from the gallon | about 20
> Carbon is 12 and two oxygens are 32, so CO₂ is 44.
> Most of that weight was in the air a moment before.`,
    make: {
      number: [
        ['co2', (r) => { const k = r.int(1, 60); return { scene: { text: ['Every 12 grams of carbon burn to 44 grams of carbon dioxide.'] }, ask: `Charcoal with ${3 * k} grams of carbon in it burns completely. How many grams of carbon dioxide come off?`, num: count(11 * k, 'grams'), slips: [[3 * k, 'Oxygen from the air joins it, so it’s heavier.'], [8 * k, 'That’s the oxygen that joined. The carbon is in there too.']], why: `${3 * k} ÷ 12 × 44 = ${11 * k}.` } }],
        ['trip', (r) => { const mpg = r.pick([20, 25, 30, 40, 50]), gal = r.int(1, 12); return { scene: { text: [`A car goes ${mpg} miles on a gallon of gasoline. Burning a gallon makes about 20 pounds of carbon dioxide.`] }, ask: `About how many pounds does a trip of ${mpg * gal} miles make?`, num: count(20 * gal, 'pounds'), slips: [[gal, 'That’s the gallons.'], [mpg * gal * 20, 'That would be 20 pounds for each mile.']], why: `${mpg * gal} ÷ ${mpg} = ${gal} ${gal === 1 ? 'gallon' : 'gallons'}, and ${gal} × 20 = ${20 * gal}.` } }],
        ['water', (r) => { const n = r.int(1, 8), k = r.int(2, 6); return { scene: { text: [`${cap(ALKANES[n - 1])} is ${alkane(n)}. It burns completely, with plenty of air.`] }, ask: `How many molecules of water come from ${k} of ${ALKANES[n - 1]}?`, num: count(k * (n + 1), 'molecules'), slips: [[k * (2 * n + 2), 'Each water takes two hydrogens.'], [k * n, 'That’s the carbon dioxide: one for each carbon.']], why: `${2 * n + 2} hydrogens make ${n + 1} waters${k > 1 ? `, and ${k} × ${n + 1} = ${k * (n + 1)}` : ''}.` } }],
        ['oxygen', (r) => { const n = r.pick([1, 3, 5, 7]); const k = r.int(2, 6), o = (3 * n + 1) / 2; return { scene: { text: [`${cap(ALKANES[n - 1])}, ${alkane(n)}, burns to ${n > 1 ? `${n} ` : ''}CO₂ and ${n + 1} H₂O.`] }, ask: `How many molecules of O₂ does it take to burn ${k} of ${ALKANES[n - 1]}?`, num: count(k * o, 'molecules'), slips: [[k * 2 * o, 'That’s oxygen atoms. They come in pairs.']], why: `CO₂ takes ${2 * n} oxygen atoms and the water takes ${n + 1}: ${3 * n + 1}, or ${o} pairs${k > 1 ? `, times ${k}` : ''}.` } }],
      ],
    },
    items: `
@all grease grease
Oil in a pan catches fire on the stove.
? What helps put it out safely?
= Sliding a lid over the pan
= Turning off the burner
- Pouring water on it ~ Water sinks under the oil and turns to steam at once, which throws burning oil around.
- Carrying the pan outside ~ It can spill, and moving air feeds the fire.
> A fire needs fuel, heat and oxygen. The lid takes the oxygen away, so leave it on until the pan is cool. If it spreads or you’re in doubt, get out and call 911 from outside.
@all monoxide co
? Why do people put a carbon monoxide alarm near the bedrooms?
= You can’t see or smell it
= Anything that burns fuel can make some
- It’s the smoky smell from a fire ~ It has no smell at all. That’s the trouble.
- It comes from breathing in a closed room ~ That’s carbon dioxide.
> It forms when fuel doesn’t get enough air. An alarm notices what you can’t.
@sure tailpipe burn
? The water that drips from a cold car’s tailpipe was mostly in the gas tank as water.
= false
> It’s made in the engine: hydrogen from the gasoline and oxygen from the air. In a cold pipe the steam turns to drops.
@sure weight co2
? Most of the weight of the CO₂ from a car was never in its gas tank.
= true
> It’s oxygen from the air. Each pound of carbon in the gasoline takes on about 2.7 pounds of it.
@wrong candle burn
Someone explains a candle.
? Which line is wrong?
- Heat melts the wax, and the wick draws it up. ~ And near the flame it turns to gas.
- The wax joins with oxygen. ~ That’s the burning.
- It turns into carbon dioxide and water. ~ Mostly, if there’s enough air.
= The wax that’s gone has turned into light and heat.
> Its atoms are all still there, in the air of the room. The light and heat come from new bonds.
@order least fuel-cell burn
? For the same energy, some fuels give off more CO₂ where they’re used. Put these in order, from the least to the most.
+ Hydrogen
+ Natural gas, mostly CH₄
+ Coal, mostly carbon
> More hydrogen for each carbon means more of the heat comes from making water. Hydrogen has no carbon at all, though making it can give off CO₂ somewhere else.`,
  }),
] }

function say(n: number): string { return num(Math.round(n * 100) / 100) }
