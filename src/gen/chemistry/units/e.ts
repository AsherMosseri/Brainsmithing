// What makes reactions go: acids and bases, where the heat comes from, and how
// fast it happens.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'

/** Things with a pH, sour to soapy, far enough apart to put in order. */
const PH: readonly (readonly [string, number])[] = [['Lemon juice', 2.3], ['Apple juice', 3.7], ['Tomatoes', 4.6], ['Milk', 6.5], ['Seawater', 8.1], ['An antacid', 10], ['Laundry bleach', 12.6]]

/** Bonds: what it takes to break a mole of each, in kilojoules. */
const BOND: Readonly<Record<string, number>> = { 'H–H': 436, 'Cl–Cl': 242, 'F–F': 155, 'Br–Br': 193, 'O=O': 498, 'N≡N': 945, 'H–Cl': 432, 'H–F': 565, 'H–Br': 366, 'O–H': 463, 'N–H': 391, 'C–H': 413, 'C=O': 799, 'C–Cl': 339 }
type Bonds = readonly (readonly [number, string])[]
/** An equation, the bonds that break and the ones that form, and what there’s one mole of. */
const SUMS: readonly (readonly [string, Bonds, Bonds, string])[] = [
  ['H₂ + Cl₂ → 2 HCl', [[1, 'H–H'], [1, 'Cl–Cl']], [[2, 'H–Cl']], 'H₂'], ['H₂ + F₂ → 2 HF', [[1, 'H–H'], [1, 'F–F']], [[2, 'H–F']], 'H₂'], ['H₂ + Br₂ → 2 HBr', [[1, 'H–H'], [1, 'Br–Br']], [[2, 'H–Br']], 'H₂'], ['2 H₂ + O₂ → 2 H₂O', [[2, 'H–H'], [1, 'O=O']], [[4, 'O–H']], 'O₂'],
  ['N₂ + 3 H₂ → 2 NH₃', [[1, 'N≡N'], [3, 'H–H']], [[6, 'N–H']], 'N₂'], ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', [[4, 'C–H'], [2, 'O=O']], [[2, 'C=O'], [4, 'O–H']], 'CH₄'], ['CH₄ + Cl₂ → CH₃Cl + HCl', [[1, 'C–H'], [1, 'Cl–Cl']], [[1, 'C–Cl'], [1, 'H–Cl']], 'CH₄'],
]
const adds = (b: Bonds) => b.reduce((s, [n, k]) => s + n * BOND[k], 0)
const listed = (b: Bonds) => b.map(([n, k]) => `${n} ${k}`).join(' and ')
const summed = (b: Bonds) => b.map(([n, k]) => (n > 1 ? `${n} × ${BOND[k]}` : String(BOND[k]))).join(' + ')

const hms = (s: number) => `${num(s)} ${s === 1 ? 'minute' : 'minutes'}`

export const GOING: Unit = { title: 'What makes reactions go', skills: [
  skill({
    id: 'sci.chem.acids', title: 'Acids, bases and pH', facts: 'ph sour basic acid strong neutral leaven bleach own',
    idea: 'An acid in water puts out H⁺, a hydrogen without its electron. A base takes H⁺ up. The pH scale counts H⁺ backward and in tens: each step down means ten times as much. Pure water is 7. Lemon juice is a bit over 2, so it’s tens of thousands of times as acidic as water. Mix an acid with a base and they cancel out. That’s neutralizing, and it’s how an antacid settles things.',
    hint: 'Each step of pH is ten times. Lower is more acidic, and 7 is neutral.',
    example: `| pH 3 against pH 7 | 4 steps
| Each step | 10 times
| So | 10 × 10 × 10 × 10 = 10,000 times as acidic
> It’s easy to read pH 3 as “about twice as acidic as 7”. It’s nothing like that.
> Rain is about 5.6, a little acidic, since carbon dioxide from the air dissolves in it.`,
    make: {
      number: [
        ['times', (r) => { const a = r.int(1, 8), d = r.int(1, 5); return { scene: { text: [`One liquid has a pH of ${a}. Another has a pH of ${a + d}.`] }, ask: 'How many times as acidic is the first one?', num: count(10 ** d, 'times'), slips: [[d, 'That’s how many steps. Each one is ten times.'], [10 * d, 'The tens multiply. They don’t add up.']], why: `${d} ${d === 1 ? 'step' : 'steps'}, ten times each: ${Array.from({ length: d }, () => '10').join(' × ')}${d > 1 ? ` = ${num(10 ** d)}` : ''}.` } }],
        ['thin', (r) => { const a = r.int(1, 3), d = r.int(1, 5 - a); return { scene: { text: [`A strong acid has a pH of ${a}. You add water until it takes up ${num(10 ** d)} times the room.`] }, ask: 'About what is its pH now?', num: count(a + d), slips: [[a - d, 'Water makes it less acidic, so the pH goes up.'], [a * 10 ** d, 'The H⁺ is spread ten times thinner for each step, and each step is 1 on the scale.']], why: `Ten times thinner is one step up. ${num(10 ** d)} is ${d} ${d === 1 ? 'ten' : 'tens multiplied'}, so ${a} + ${d} = ${a + d}.` } }],
        ['cancel', (r) => { const n = r.int(2, 20), two = r.bool(); return { scene: { text: [two ? 'Each sulfuric acid, H₂SO₄, gives up two H⁺. Each sodium hydroxide, NaOH, takes one.' : 'Each hydrochloric acid, HCl, gives up one H⁺. Each magnesium hydroxide, Mg(OH)₂, takes two.'] }, ask: two ? `How many moles of NaOH does it take to neutralize ${n} moles of H₂SO₄?` : `How many moles of HCl do ${n} moles of Mg(OH)₂ neutralize?`, num: count(2 * n, 'moles'), slips: [[n, 'One gives or takes two H⁺, and the other only one.'], [n / 2, 'Turn it around: which one is needed twice?']], why: `${n} × 2 = ${2 * n} moles of H⁺, one for each ${two ? 'NaOH' : 'HCl'}.` } }],
      ],
      order: [['sour', (r) => { const mixed = r.shuffle(PH), pair = mixed.filter(([n]) => n === 'Apple juice' || n === 'Tomatoes'), four = mixed.filter((x) => x !== pair[1]).slice(0, 4).sort((a, b) => a[1] - b[1]); /* Nobody can tell which of apple juice and tomatoes is lower, so it’s one or the other. */ return { ask: 'Put these in order, from the most acidic to the most basic.', steps: four.map(([n]) => n), why: `Their pH is about ${four.map(([, p]) => p).join(', ')}. Sour things are low, and cleaners are often high.` } }]],
    },
    items: `
@all bleach bleach
A bottle of bleach says never to mix it with other cleaners.
? Why take that seriously?
= It can react with them and give off gas that’s dangerous to breathe
= Two cleaners that are fine apart can turn into something else together
- Mixed cleaners just cancel out and stop cleaning ~ That’s not the worry. The vapor is.
- It only matters if the window is shut ~ The advice is never to mix it, window open or not.
> A mix isn’t just both at once. New substances can form, and with bleach some of them are harmful.
@sure strong strong
? A strong acid is one with a lot of acid in it.
= false
> That’s concentrated. Strong means nearly every molecule gives up its H⁺ in water. In vinegar fewer than 1 in 100 do, so its acid is weak even when there’s a lot of it.
@wrong fizz leaven neutral
Baking soda goes into vinegar.
? Which line is wrong?
- The vinegar is an acid and the baking soda is a base. ~ Right on both counts.
- They react, and the mix ends up nearer to 7. ~ That’s neutralizing.
= The bubbles are air that was trapped in the powder.
- Once the vinegar is used up, more baking soda makes no more bubbles. ~ There’s no acid left to react with.
> The bubbles are carbon dioxide, made on the spot. It’s the same gas that puffs up a pancake.
@wrong rows ph sour basic
| Liquid | pH | It’s
| Lemon juice | 2.3 | acidic
| Pure water | 7 | neutral
| Seawater | 8.1 | acidic
| Laundry bleach | 12.6 | basic
? Which row is wrong?
- Lemon juice ~ Well under 7.
- Pure water ~ 7 is the middle.
= Seawater
- Laundry bleach ~ Well over 7.
> Over 7 is basic, so the sea is slightly basic.`,
  }),
  skill({
    id: 'sci.chem.energy', title: 'Where the heat comes from', facts: 'bond-heat bond-table warmer start own',
    idea: 'Here’s what’s easy to get backward: breaking a bond takes energy, and making one gives it out. Burning gas heats a room because the new bonds, in water and carbon dioxide, give out more than it cost to break the old ones. When the new bonds give out less, the reaction takes heat in, and it feels cold. Even one that gives out heat needs a start, like a spark, to break the first few bonds.',
    hint: 'Breaking bonds costs energy. Making them gives it back. Compare the two.',
    example: `| H₂ + Cl₂ → 2 HCl | kilojoules
| Break H–H and Cl–Cl | 436 + 242 = 678 in
| Make two H–Cl | 2 × 432 = 864 out
| Left over | 186 out, as heat
> More comes out than went in, so it warms up.
> Turn it around, and splitting the 2 HCl would cost 186.`,
    make: {
      number: [
        ['net', (r) => { const [eq, broke, made, of] = r.pick(SUMS), a = adds(broke), b = adds(made), kinds = [...new Set([...broke, ...made].map(([, k]) => k))]; return { scene: { text: [eq, `It breaks ${listed(broke)}, and makes ${listed(made)}. To break a mole of each, in kilojoules:`], rows: kinds.map((k) => [k, String(BOND[k])]) }, ask: `How many kilojoules of heat come out for each mole of ${of}?`, num: count(b - a, 'kJ'), slips: [[a, 'That’s what it costs to break the old bonds.'], [b, 'Take away what it cost to break the old ones.'], [a + b, 'One is paid in and the other comes out, so subtract.']], why: `Out: ${summed(made)} = ${num(b)}. In: ${summed(broke)} = ${num(a)}. The difference is ${num(b - a)}.`, look: 'Add up the broken ones, then the new ones.' } }],
        ['gap', (r) => { const a = r.int(20, 120) * 10, d = r.int(3, 60) * 10, out = r.bool(); return { scene: { text: [`In a reaction, breaking the old bonds takes ${num(out ? a : a + d)} kilojoules, and making the new ones gives out ${num(out ? a + d : a)}.`] }, ask: out ? 'How many kilojoules are left over as heat?' : 'How many kilojoules does it take from its surroundings?', num: count(d, 'kJ'), slips: [[2 * a + d, 'One goes in and the other comes out, so subtract.']], why: `${num(a + d)} − ${num(a)} = ${num(d)}. ${out ? 'More came out than went in.' : 'More went in than came out, so things around it get colder.'}` } }],
      ],
      predict: [['feel', (r) => { const a = r.int(20, 120), d = r.int(5, 30), warm = r.bool(); return { scene: { rows: [['Breaking the old bonds takes', `${num(warm ? a : a + d)} kJ`], ['Making the new ones gives out', `${num(warm ? a + d : a)} kJ`]] }, ask: 'The reaction runs in a beaker you’re holding. What do you feel?', options: ['It gets warmer', 'It gets colder', 'It stays as it was'].map((t, i) => (i === (warm ? 0 : 1) ? good(t) : opt(t, i === 2 ? 'The two numbers differ, so heat has to move.' : warm ? 'More energy comes out than goes in.' : 'More energy goes in than comes out, and it’s taken from what’s nearby.'))), then: warm ? `${num(d)} kJ comes out as heat.` : `${num(d)} kJ is taken from the water, the glass and your hand.`, why: warm ? 'New bonds paid back more than the old ones cost.' : 'New bonds didn’t pay back what the old ones cost.' } }]],
    },
    items: `
@sure break bond-heat
? Fuel gives off heat because breaking its bonds lets the energy out.
= false
> Breaking them costs energy. The heat comes from the new bonds that form with oxygen, which give out more than that.
@all warmer warmer
A hand warmer comes sealed in plastic. Open it and it warms up for hours.
? What’s going on?
= Iron powder inside is joining with oxygen from the air
= It’s rusting, spread out over hours
- Heat was stored in it at the factory and leaks out ~ It would have cooled within the hour. The heat is made as you hold it.
- The plastic warms your hand ~ It only keeps the air away until you want it.
> Making the bonds in iron oxide gives out heat. Fine powder rusts much faster than a nail does.
@order flame start bond-heat
Follow a gas flame from the first spark.
? What’s the order?
+ A spark breaks the first few bonds
+ Loose atoms form new bonds with oxygen
+ Those give out more energy than the breaking cost
+ The heat breaks bonds in the gas next to it
+ The flame keeps going by itself
> The spark is needed only once. After that the reaction pays its own way.
@wrong paper start
Paper sits in air for years and doesn’t catch fire. Someone explains it.
? Which line is wrong?
- Burning paper gives out more energy than it takes in. ~ It does, once it’s going.
- The first bonds still have to be broken. ~ That’s what a match is for.
= So a match has to supply all the heat the fire gives off.
- Without that start, paper and air can sit side by side. ~ And they do, in every library.
> A match only gets it over the first bump. The fire’s own heat does the rest.`,
  }),
  skill({
    id: 'sci.chem.speed', title: 'How fast it goes', facts: 'collide surface catalyst converter glow own',
    idea: 'To react, two particles have to hit each other, and hard enough. So anything that gives more hard hits speeds things up. Heat makes them move faster. More particles in the same room means more hits. Grinding a solid finer puts more of it within reach. And a catalyst opens an easier way to the same result, without being used up. Your cells are full of them, and there’s one in a car’s exhaust pipe.',
    hint: 'More hits, or harder ones, make it faster: heat, crowding, finer pieces, or a catalyst.',
    example: `| A sugar cube, 1 cm on a side | Surface
| Whole | 6 square centimeters
| Cut into 1,000 tiny cubes | 60 square centimeters
> It’s the same sugar, with ten times as much of it touching the water.
> That’s why powder dissolves so much sooner.`,
    make: {
      number: [
        ['cut', (r) => { const n = r.int(2, 10); return { scene: { text: [`A cube ${n} cm on a side is cut into cubes 1 cm on a side.`] }, ask: 'How many square centimeters of surface do the small cubes have together?', num: count(6 * n ** 3, 'square centimeters'), slips: n === 6 ? [[216, 'That’s the big cube before it was cut, and it’s also how many small cubes there are. Each of those has 6 sides.']] : [[6 * n * n, 'That’s the big cube, before it was cut.'], [n ** 3, 'That’s how many small cubes there are. Each has 6 sides.']], why: `${n} × ${n} × ${n} = ${num(n ** 3)} small cubes with 6 sides each. It was ${num(6 * n * n)} before, so there’s ${n} times as much to react.` } }],
        ['tens', (r) => { const k = r.int(1, 4), last = r.int(1, 6), a = r.int(1, 5) * 5; return { scene: { text: [`Say a reaction goes twice as fast for every 10 °C warmer it gets. At ${a} °C it takes ${hms(last * 2 ** k)}.`] }, ask: `How many minutes does it take at ${a + 10 * k} °C?`, num: count(last, 'minutes'), slips: [[last * 2 ** (2 * k), 'Twice as fast means half the time.'], [last * 2 ** k / (2 * k), 'It doubles again with each step, and doubles multiply.']].filter(([v]) => Number.isInteger(v)) as [number, string][], why: `${k} ${k === 1 ? 'step' : 'steps'} of 10 °C, so ${2 ** k} times as fast: ${last * 2 ** k} ÷ ${2 ** k} = ${last}.` } }],
        ['rate', (r) => { const v = r.int(3, 14), t = r.int(3, 7) * 5; return { scene: { text: [`An antacid tablet in water gives off ${v * t} mL of gas in ${t} seconds, and then it’s done.`] }, ask: 'How many mL is that each second, on average?', num: count(v, 'mL'), why: `${v * t} ÷ ${t} = ${v}. It’s faster than that at first and slower near the end, as the tablet runs out.` } }],
      ],
    },
    items: `
@predict catalyst catalyst
Two cups hold the same amount of hydrogen peroxide, which slowly turns into water and oxygen. You add a catalyst to one.
? When both are done, which has given off more oxygen?
= Neither: they gave off the same
- The one with the catalyst ~ It only gets there sooner. The peroxide decides how much there is.
- The one without it ~ It’s slower, but it ends in the same place.
< The one with the catalyst finishes long before the other, with the same amount of gas.
> A catalyst changes how fast, not how much. And it’s still there at the end.
@predict stick glow
You put a glowing light stick in the freezer.
? What happens to its light?
= It gets dimmer
- It gets brighter ~ That’s what warm water does. Heat speeds the reaction up.
- Nothing ~ The light comes from a reaction, and cold slows that down.
< It glows weakly, and picks up again as it warms.
> In the cold fewer hits are hard enough. It also uses itself up more slowly, so it lasts longer.
@order tablet collide surface
The same kind of antacid tablet goes into three cups of water.
? Put them in order, from the slowest to the fastest.
+ A whole tablet in ice water
+ A crushed tablet in ice water
+ A crushed tablet in hot water
> Each one keeps what the one before it had going for it and adds something: more surface, then harder hits.
@all kindling surface
? Kindling catches fire easily, and a log doesn’t. Why?
= More of the wood in kindling touches the air
= Thin sticks heat up right through in no time
- Kindling is made of different atoms ~ It’s the same wood, cut thinner.
- A log gives off less heat in the end ~ Pound for pound they give off the same.
> Only the surface can meet the oxygen. Split the wood and there’s more of it.
@all car converter catalyst
A car’s exhaust passes over a thin coat of platinum and similar metals.
? What’s true?
= It helps carbon monoxide turn into carbon dioxide
= The metals do their job without being used up
- The metals burn up and have to be refilled ~ A catalyst comes out as it went in.
- They filter the bad gases out like a net ~ The gases go right through, and change on the way.
> The metal surface gives the gases an easier way to react with each other. That’s all a catalyst does.
@sure used catalyst
? A tiny amount of a catalyst can help a huge amount of something react.
= true
> It takes part and then comes back as it was, so it can do the job over and over.
@wrong lines collide
Someone explains why milk sours more slowly in the fridge.
? Which line is wrong?
- The reactions that sour it need particles to meet. ~ As every reaction does.
- In the cold, particles move more slowly. ~ That’s what cold is.
- So fewer of the hits are hard enough. ~ And that slows everything down.
= Below 7 °C the particles stand still.
> They never stop. That’s why milk goes sour in the fridge in the end too.`,
  }),
] }
