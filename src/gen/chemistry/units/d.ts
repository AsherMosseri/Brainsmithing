// Counting what you can't see: moles, recipes, how strong a solution is, and
// gases.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { atomsOf, cap, low, MASS, NAME, reaction, shown, weigh, type Reaction } from '../formula.ts'

const THINGS: readonly (readonly [string, string])[] = [['H2O', 'water'], ['CO2', 'carbon dioxide'], ['NaCl', 'table salt'], ['NaHCO3', 'baking soda'], ['CaCO3', 'chalk'], ['C6H12O6', 'glucose'], ['C3H8', 'propane'], ['CH4', 'methane'], ['NH3', 'ammonia'], ['C2H5OH', 'alcohol'], ['Fe2O3', 'iron oxide'], ['MgO', 'magnesium oxide'], ['O2', 'oxygen gas'], ['Al2O3', 'aluminum oxide']]
const say = (n: number) => num(Math.round(n * 100) / 100)
const weights = (f: string) => Object.keys(atomsOf(f)).map((el) => [cap(NAME[el]), String(MASS[el])])
const adding = (f: string) => Object.entries(atomsOf(f)).map(([el, n]) => (n > 1 ? `${n} × ${MASS[el]}` : String(MASS[el]))).join(' + ')
const LUMPS = ['He', 'C', 'Mg', 'Al', 'S', 'Fe', 'Cu', 'Zn', 'Ag', 'Au'] as const

/** Reactions to cook with: what goes in, and one of what comes out. */
const RECIPES: readonly Reaction[] = ['2 H2 + O2 > 2 H2O', 'N2 + 3 H2 > 2 NH3', '4 Fe + 3 O2 > 2 Fe2O3', '2 Mg + O2 > 2 MgO', '4 Al + 3 O2 > 2 Al2O3', 'CH4 + 2 O2 > CO2 + 2 H2O', 'C3H8 + 5 O2 > 3 CO2 + 4 H2O', '2 Na + Cl2 > 2 NaCl', 'CaCO3 + 2 HCl > CaCl2 + H2O + CO2', '6 CO2 + 6 H2O > C6H12O6 + 6 O2'].map(reaction)
const moles = (n: number) => `${say(n)} ${n === 1 ? 'mole' : 'moles'}`

const DRINKS = [['lemonade', 'sugar'], ['salt water', 'salt'], ['iced tea', 'tea'], ['fertilizer mix', 'fertilizer']] as const
/** What's done to a jug, how strong it leaves it, and why. */
const DOINGS: readonly (readonly [string, string, string])[] = [
  ['You pour half of it away.', 'Just as strong', 'What’s left has half the water and half of what’s dissolved, so each sip is the same.'], ['You top it up with as much water again.', 'Half as strong', 'The same stuff is spread through twice as much.'], ['It sits in a dry room until half the water is gone.', 'Twice as strong', 'Only the water leaves. The same stuff is in half the room.'],
  ['You pour half away, then fill it back up with water.', 'Half as strong', 'Half of what was dissolved went out, and the jug is as full as before.'], ['You pour it all into a wider jug.', 'Just as strong', 'The shape changed. How much is in it didn’t.'], ['You mix it with a second jug made just the same way.', 'Just as strong', 'There’s twice as much of both, so nothing changes in a sip.'],
]

export const COUNTING: Unit = { title: 'Counting what you can’t see', skills: [
  skill({
    id: 'sci.chem.mole', title: 'The mole', facts: 'mole masses own',
    idea: 'Atoms are far too small to count, so chemists weigh them. A mole is a count, like a dozen, only enormous: about 602 billion trillion. It’s set so that a mole of anything weighs, in grams, what one of its particles weighs in atomic units. Carbon is 12, so a mole of carbon is 12 grams. Water is 1 + 1 + 16 = 18, so a mole of water is 18 grams, a little over a tablespoon.',
    hint: 'Add up the atoms’ weights. That many grams is one mole.',
    example: `| Water, H₂O | 1 + 1 + 16 = 18 grams a mole
| 36 grams of water | 36 ÷ 18 = 2 moles
| 0.5 moles of water | 0.5 × 18 = 9 grams
> Grams to moles: divide by what a mole weighs.
> Moles to grams: multiply.
> It’s how a bank counts coins: weigh the bag, and divide by the weight of one.`,
    make: {
      number: [
        ['weigh', (r) => { const [f, name] = r.pick(THINGS); return { scene: { text: ['What one atom weighs, rounded:'], rows: weights(f).length > 1 ? weights(f) : [...weights(f), ['How many in O₂', '2']] }, ask: `How many grams is one mole of ${low(f)} (${name})?`, num: count(weigh(f), 'grams', Number.isInteger(weigh(f)) ? 0 : 1), slips: [[Object.keys(atomsOf(f)).reduce((s, el) => s + MASS[el], 0), 'Count every atom the formula has, not one of each.']], why: `${adding(f)} = ${say(weigh(f))}.` } }],
        ['to-moles', (r) => { const [f, name] = r.pick(THINGS.filter(([x]) => Number.isInteger(weigh(x)))), n = r.int(1, 16) / 2, g = n * weigh(f); return { scene: { text: [`A mole of ${name} weighs ${weigh(f)} grams. You have ${say(g)} grams.`] }, ask: 'How many moles is that? Go to one decimal place.', num: count(n, 'moles', 1), slips: [[g * weigh(f), 'That’s for going from moles to grams. Here, divide.']], why: `${say(g)} ÷ ${weigh(f)} = ${n.toFixed(1)}.` } }],
        ['to-grams', (r) => { const [f, name] = r.pick(THINGS.filter(([x]) => Number.isInteger(weigh(x)))), n = r.pick([2, 3, 4, 5, 6, 10, 0.5, 1.5, 2.5]), g = n * weigh(f); return { scene: { text: [`A mole of ${name} weighs ${weigh(f)} grams.`] }, ask: `How many grams is ${moles(n)} of it?`, num: count(g, 'grams', Number.isInteger(g) ? 0 : 1), slips: [[Math.round(weigh(f) / n * 10) / 10, 'More moles weigh more, so multiply.']], why: `${say(n)} × ${weigh(f)} = ${say(g)}.` } }],
        ['share', (r) => { const [f, name] = r.pick(THINGS.filter(([x]) => Object.keys(atomsOf(x)).length > 1)), all = atomsOf(f), el = r.pick(Object.keys(all)), part = all[el] * MASS[el], right = Math.round(100 * part / weigh(f)); return { scene: { text: [`A mole of ${low(f)} (${name}) weighs ${say(weigh(f))} grams, and ${say(part)} of those are ${NAME[el]}.`] }, ask: `What percent of its weight is ${NAME[el]}? Round to the nearest whole percent.`, num: count(right, '%'), slips: [[Math.round(100 * all[el] / Object.values(all).reduce((a, b) => a + b, 0)), 'That’s its share of the atoms. Go by weight.']], why: `${say(part)} ÷ ${say(weigh(f))} is about ${right}%.` } }],
      ],
      predict: [['more', (r) => { const [a, b] = r.pick(LUMPS.flatMap((x) => LUMPS.filter((y) => MASS[x] / MASS[y] > 1.4 || MASS[y] / MASS[x] > 1.4).map((y) => [x, y] as const))), g = r.pick([5, 10, 20, 50]), x = MASS[a] < MASS[b] ? a : b, y = x === a ? b : a; return { scene: { rows: [['Element', 'One atom weighs', 'You have'], [cap(NAME[a]), String(MASS[a]), `${g} grams`], [cap(NAME[b]), String(MASS[b]), `${g} grams`]] }, ask: 'Which pile has more atoms in it?', options: [good(`The ${NAME[x]}`), opt(`The ${NAME[y]}`, `Each of its atoms is heavier, so it takes fewer to make ${g} grams.`), opt('Neither', 'They weigh the same, but their atoms don’t.')], then: `The ${NAME[x]} has about ${say(Math.round(MASS[y] / MASS[x] * 10) / 10)} times as many.`, why: 'Same weight, lighter atoms: there have to be more of them.' } }]],
    },
    items: `
@all same mole masses
You have a mole of iron and a mole of carbon.
? What’s true?
= They have the same number of atoms
= The iron weighs more
- They weigh the same ~ A dozen eggs and a dozen grapes don’t, and it’s the same here.
- They take up the same room ~ How much room depends on the size of the atoms and how they’re packed.
> A mole is a count. What it weighs depends on what you’re counting.
@all weight masses
Hydrogen is 1, carbon is 12 and oxygen is 16.
? Which of these weigh 32 grams?
= 1 mole of O₂
= 2 moles of CH₄
- 2 moles of H₂O ~ A mole of water is 18 grams, so that’s 36.
- 1 mole of CO₂ ~ That’s 12 + 32 = 44 grams.
> O₂ is 2 × 16. CH₄ is 12 + 4 = 16, and there are two moles of it.
@wrong steps masses
Someone works out how many moles are in 88 grams of CO₂. Carbon is 12 and oxygen is 16.
? Which step is wrong?
- One CO₂ has one carbon and two oxygens. ~ That’s what the formula says.
= So a mole weighs 12 + 16 = 28 grams.
- To go from grams to moles, divide. ~ Right: how many of these fit into 88?
- The answer should come out small, since a mole is a lot. ~ A sensible check.
> Both oxygens count: 12 + 16 + 16 = 44. So it’s 88 ÷ 44 = 2 moles.`,
  }),
  skill({
    id: 'sci.chem.recipes', title: 'Reactions as recipes', facts: 'recipe masses conserve own',
    idea: 'A balanced equation is a recipe, and it counts in moles, not grams. 2 H₂ + O₂ → 2 H₂O says two hydrogen molecules for each oxygen molecule. So turn grams into moles, use the recipe, and turn back into grams. What runs out first decides how much you get. It’s like sandwiches: with 10 slices of bread and 3 slices of cheese, you make 3. The other bread is left over, and more of it wouldn’t help.',
    hint: 'Moles first, then the recipe, then back to grams. What runs out first sets the limit.',
    example: `| 2 H₂ + O₂ → 2 H₂O | Hydrogen | Oxygen | Water
| The recipe, in moles | 2 | 1 | 2
| You have | 6 | 5 | ?
| Used | 6 | 3 | 6 made
> 6 moles of hydrogen need 3 of oxygen, and there are 5. So hydrogen runs out first.
> 2 moles of oxygen are left over.`,
    make: {
      number: [
        ['need', (r) => { const x = r.pick(RECIPES), [a, b] = r.shuffle([...x[0], ...x[1]]).slice(0, 2), k = r.int(2, 9), given = a[0] * k; return { scene: { text: [shown(x)] }, ask: `How many moles of ${low(b[1])} go with ${given} moles of ${low(a[1])}?`, num: count(b[0] * k, 'moles'), slips: [[given, 'Look at the numbers in front. It isn’t one for one.'], [given * a[0] / b[0], 'Turn it around: that’s the share the other way.']].filter(([v]) => Number.isInteger(v)) as [number, string][], why: `The recipe says ${b[0]} for every ${a[0]}. There are ${k} lots of ${a[0]}, so ${k} × ${b[0]} = ${b[0] * k}.` } }],
        ['limit', (r) => { const x = r.pick(RECIPES), [[a, fa], [b, fb]] = x[0], [c, fc] = r.pick(x[1]), k = r.int(1, 6), more = r.int(1, 4), first = r.bool(), ha = a * k + (first ? 0 : more), hb = b * k + (first ? more : 0); return { scene: { text: [shown(x), `You have ${moles(ha)} of ${low(fa)} and ${moles(hb)} of ${low(fb)}. They react until one is gone.`] }, ask: `How many moles of ${low(fc)} do you get?`, num: count(c * k, 'moles'), slips: [...((first ? hb * c / b : ha * c / a) % 1 === 0 ? [[first ? hb * c / b : ha * c / a, `There isn’t enough ${low(first ? fa : fb)} for that. It runs out first.`] as const] : []), [ha + hb, 'Moles don’t just add up. Go by the recipe.']], why: `There’s enough for ${k} ${k === 1 ? 'round' : 'rounds'} of the recipe, and then ${low(first ? fa : fb)} is gone. ${k} × ${c} = ${c * k}.`, look: 'How many rounds of the recipe does each one allow?' } }],
        ['grams', (r) => {
          const x = r.pick(RECIPES), inn = r.pick(x[0]), out = r.pick(x[1]), k = r.pick([1, 2, 3, 5, 10]), g = inn[0] * k * weigh(inn[1]), got = out[0] * k * weigh(out[1])
          return { scene: { text: [shown(x)], rows: [[`A mole of ${low(inn[1])}`, `${say(weigh(inn[1]))} grams`], [`A mole of ${low(out[1])}`, `${say(weigh(out[1]))} grams`]] }, ask: `How many grams of ${low(out[1])} come from ${say(g)} grams of ${low(inn[1])}, with plenty of anything else?`, num: count(got, 'grams', Number.isInteger(got) ? 0 : 1), slips: [[g * out[0] / inn[0], 'The recipe counts moles, not grams. Turn grams into moles first.']], why: `${say(g)} ÷ ${say(weigh(inn[1]))} = ${moles(inn[0] * k)}, which makes ${out[0] * k}. ${out[0] * k} × ${say(weigh(out[1]))} = ${say(got)}.`, look: 'Grams to moles, moles by the recipe, moles to grams.' }
        }],
      ],
      predict: [['first', (r) => { const x = r.pick(RECIPES), [[a, fa], [b, fb]] = x[0], k = r.int(2, 6), w = r.pick(['a', 'b', 'n'] as const), ha = a * k + (w === 'b' ? r.int(1, a + 1) : 0), hb = b * k + (w === 'a' ? r.int(1, b + 1) : 0); const said = (f: string, me: boolean) => (me ? good(low(f)) : opt(low(f), w === 'n' ? 'They run out together. Go through the recipe a round at a time.' : `There’s more than enough of it for ${k} rounds.`)); return { scene: { text: [shown(x), `You have ${moles(ha)} of ${low(fa)} and ${moles(hb)} of ${low(fb)}.`] }, ask: 'Which one runs out first?', options: [said(fa, w === 'a'), said(fb, w === 'b'), w === 'n' ? good('They run out together') : opt('They run out together', `${low(w === 'a' ? fb : fa)} is left over.`)], then: w === 'n' ? 'Nothing is left over.' : `${low(w === 'a' ? fa : fb)} is gone, and some ${low(w === 'a' ? fb : fa)} is left.`, why: `${say(ha)} ÷ ${a} is ${say(ha / a)} rounds, and ${say(hb)} ÷ ${b} is ${say(hb / b)}.` } }]],
    },
    items: `
@sure equal recipe masses
? Take 10 grams of hydrogen and 10 grams of oxygen, and make water. The oxygen runs out first.
= true
> 10 grams of hydrogen is 5 moles of H₂. 10 grams of oxygen is only about 0.3 moles of O₂. The oxygen is gone when most of the hydrogen is still there.
@sure fewer conserve recipe
In N₂ + 3 H₂ → 2 NH₃, 4 moles go in and 2 moles come out.
? So half of the atoms are lost.
= false
> Count atoms, not molecules: 2 nitrogen and 6 hydrogen on each side. They’re only packed into fewer pieces.
@wrong steps conserve recipe
4 Fe + 3 O₂ → 2 Fe₂O₃
? One of these lines about it is wrong. Which?
- 4 moles of iron use up 3 moles of oxygen. ~ That’s what the numbers in front say.
- The rust weighs what the iron and the oxygen weighed together. ~ No atoms are lost.
- With plenty of iron, more oxygen means more rust. ~ Then oxygen is what sets the limit.
= 4 grams of iron use up 3 grams of oxygen.
> The numbers count moles. 4 moles of iron is 224 grams, and 3 of O₂ is 96.`,
  }),
  skill({
    id: 'sci.chem.strength', title: 'Concentration and dilution', facts: 'molar own',
    idea: 'How strong a drink tastes depends on how much is in it and how much water it’s spread through. Chemists count moles in a liter, and write M: 2 M means two moles in each liter. Pour out a cup and it’s just as strong. Add water, and what’s dissolved is still all there, only spread thinner. So strength times volume stays the same: 1 liter at 2 M turns into 2 liters at 1 M.',
    hint: 'Adding water doesn’t change how much is dissolved. Strength × volume stays the same.',
    example: `| | Volume | Strength | Dissolved
| Before | 1 liter | 3 M | 3 moles
| Add 2 liters of water | 3 liters | 1 M | 3 moles
> The 3 moles didn’t go anywhere.
> Three times the room, a third of the strength.`,
    make: {
      number: [
        ['molar', (r) => { const v = r.pick([0.5, 2, 2.5, 4, 5]), m = v % 1 ? r.int(1, 10) / 2 : r.int(1, 20) / 4; return { scene: { text: [`${moles(m * v)} of salt ${m * v === 1 ? 'is' : 'are'} dissolved in enough water to make ${v} liters.`] }, ask: 'How strong is it, in moles per liter (M)? Go to two decimal places.', num: count(m, 'M', 2), slips: [[Math.round(m * v * v * 100) / 100, 'It’s moles for each liter, so divide.']], why: `${say(m * v)} ÷ ${v} = ${m.toFixed(2)}.` } }],
        ['becomes', (r) => { const f = r.int(2, 10), c = r.int(1, 12) / 2, v = r.int(1, 8) * 50; return { scene: { text: [`You take ${v} mL of a solution at ${c} M, and add water until there are ${num(v * f)} mL.`] }, ask: 'How strong is it now, in M? Round to two decimal places.', num: count(Math.round(c / f * 100 + 1e-7) / 100, 'M', 2), slips: [[c * f, 'Adding water makes it weaker.']], why: `It takes up ${f} times the room, so it’s ${c} ÷ ${f}, which comes to ${(Math.round(c / f * 100 + 1e-7) / 100).toFixed(2)}.` } }],
        ['add', (r) => { const f = r.int(2, 8), v = r.int(1, 10) * 50, c = r.pick([0.1, 0.2, 0.25, 0.5, 1, 1.5]); return { scene: { text: [`A solution is at ${say(c * f)} M, and there are ${v} mL of it. You want it at ${c} M.`] }, ask: 'How many mL of water do you add?', num: count(v * (f - 1), 'mL'), slips: [[v * f, `That’s how much there is in the end. ${v} mL of it was there already.`]], why: `It has to be ${f} times weaker, so ${f} times the volume: ${num(v * f)} mL. You start with ${v}, so add ${num(v * (f - 1))}.` } }],
        ['scoop', (r) => { const c = r.pick([0.5, 1, 1.5, 2, 3]), v = r.pick([0.5, 1, 2, 4]); return { scene: { text: [`A mole of table salt weighs 58.5 grams. You want ${v} ${v === 1 ? 'liter' : 'liters'} of salt water at ${c} M.`] }, ask: 'How many grams of salt do you weigh out? Round to one decimal place.', num: count(Math.round(c * v * 585 + 1e-7) / 10, 'grams', 1), slips: [[Math.round(c * 585 + 1e-7) / 10, 'That’s for one liter.']], why: `${c} × ${v} = ${moles(c * v)}, and × 58.5 is ${(Math.round(c * v * 585 + 1e-7) / 10).toFixed(1)}.` } }],
      ],
      predict: [['now', (r) => { const [drink, stuff] = r.pick(DRINKS), [what, right, why] = r.pick(DOINGS); return { scene: { text: [`You have a jug of ${drink}. ${what}`] }, ask: 'How strong is it now?', options: ['Half as strong', 'Just as strong', 'Twice as strong'].map((t) => (t === right ? good(t) : opt(t, `Strength is how much ${stuff} there is for each cup of water. Follow both.`))), then: `It’s ${right.toLowerCase()}${right === 'Just as strong' ? ' as before' : ' as it was'}.`, why } }]],
    },
    items: `
@sure bottle own
? A full bottle of cola is a stronger solution than one glass poured from it.
= false
> There’s more sugar in the bottle, and more water to match. Any sip from either is the same.
@sure ice own
? Iced tea gets weaker as the ice in it melts.
= true
> The melted ice is water with no tea in it, so the same tea is spread through more.
@all same molar own
? Which of these hold as much salt as 1 liter of salt water at 2 M?
= 2 liters at 1 M
= Half a liter at 4 M
- 2 liters at 2 M ~ That’s 4 moles, twice as much.
- Half a liter at 2 M ~ It’s just as strong, but there’s half as much of it: 1 mole.
> 1 liter at 2 M holds 2 moles. Multiply strength by liters each time.
@wrong steps molar
Someone wants 1 liter of sugar water at 1 M. A mole of table sugar is 342 grams.
? Which step is wrong?
- Weigh out 342 grams of sugar. ~ That’s one mole.
= Measure 1 liter of water and pour it onto the sugar.
- Stir until it’s all dissolved. ~ It has to be spread evenly.
- Each half liter of it holds half a mole. ~ Right, if it’s 1 M.
> The sugar takes up room too, so that makes more than a liter. Dissolve it in less water first, then fill up to 1 liter.`,
  }),
  skill({
    id: 'sci.chem.gases', title: 'Gases under pressure', facts: 'gas kelvin particles tires altitude own',
    idea: 'Gas pressure is particles hitting the walls. Squeeze a gas into half the space and they hit twice as often, so the pressure doubles. Warm it in a closed can and they hit harder and more often, so pressure climbs. To do sums with temperature, count from the coldest there is, −273 °C. That’s 0 kelvin, so 27 °C is 300 K. From 10 °C to 20 °C isn’t doubling. From 300 K to 600 K is.',
    hint: 'Less room, more pressure. Hotter, more pressure. For sums, add 273 to °C first.',
    example: `| A sealed tank | Pressure
| 27 °C, or 300 K | 100 kPa
| 57 °C, or 330 K | 110 kPa
| 327 °C, or 600 K | 200 kPa
> From 27 to 57 looks like double. In kelvin it’s only 10% more, and so is the pressure.
> kPa is a unit of pressure. The air around you is near 100, at sea level.`,
    make: {
      number: [
        ['squeeze', (r) => { const f = r.pick([2, 3, 4, 5]), v = r.int(2, 12), p = 100, down = r.bool(0.7); return { scene: { text: [down ? `A cylinder with a piston holds ${v * f} liters of air at ${p} kPa. You push it down to ${v} ${v === 1 ? 'liter' : 'liters'}, and it stays at the same temperature.` : `A steel tank holds ${v} liters of air at ${p * 2} kPa. A valve opens to an empty tank, and the air spreads through ${v * f} liters in all, at the same temperature.`] }, ask: 'What’s the pressure now, in kPa? Round to the nearest whole number.', num: count(Math.round(down ? p * f : p * 2 / f), 'kPa'), slips: [[Math.round(down ? p / f : p * 2 * f), down ? 'Less room means more hits on the walls.' : 'More room means fewer hits on the walls.']], why: `${down ? `${{ 2: 'Half', 3: 'A third of', 4: 'A quarter of', 5: 'A fifth of' }[f as 2]} the room, so ${f} times the pressure: ${p} × ${f}` : `${f} times the room, so the pressure is ${p * 2} ÷ ${f}`} = ${Math.round(down ? p * f : p * 2 / f)}.` } }],
        ['kelvin', (r) => { const c = r.int(-60, 400); return { scene: { text: [`${num(c)} °C`] }, ask: 'What’s that in kelvin? Use 273.', num: count(c + 273, 'K'), slips: [[c - 273, 'Kelvin starts at −273 °C, so its numbers are bigger. Add.']], why: `${num(c)} + 273 = ${c + 273}.` } }],
        ['warm', (r) => { const k = r.pick([-3, -2, -1, 1, 2, 3]), c = 27 + 30 * k, p = r.pick([100, 200, 300]); return { scene: { text: [`A steel tank of air is sealed at 27 °C, with ${p} kPa inside. It ends up at ${num(c)} °C. Take 273 for the change to kelvin.`] }, ask: 'What’s the pressure now, in kPa?', num: count(p * (300 + 30 * k) / 300, 'kPa'), slips: c < 0 ? [] : [[Math.round(p * c / 27), 'Change to kelvin first. Degrees Celsius don’t start from zero motion.']], why: `27 °C is 300 K and ${num(c)} °C is ${300 + 30 * k} K. ${p} × ${300 + 30 * k} ÷ 300 = ${p * (10 + k) / 10}.` } }],
      ],
      predict: [['double', (r) => { const a = r.int(5, 60), up = Math.round((2 * a + 273) / (a + 273) * 100 - 100); return { scene: { text: [`A sealed metal bottle of air goes from ${a} °C to ${2 * a} °C.`] }, ask: 'What happens to the pressure inside?', options: [good('It goes up, but nowhere near double'), opt('It doubles', 'Doubling the number in °C isn’t doubling the temperature. 0 °C isn’t the coldest there is.'), opt('It more than doubles', 'From the coldest there is, that’s a small step.'), opt('It stays the same', 'Warmer particles hit the walls harder and more often.')], then: `It goes up by about ${up}%.`, why: `In kelvin that’s ${a + 273} to ${2 * a + 273}.` } }]],
    },
    items: `
@predict chips gas altitude
You drive a sealed bag of chips up a tall mountain.
? What does the bag do?
= It puffs up
- It shrinks ~ Up there the air outside presses less, so the air inside has the upper hand.
- Nothing ~ The air inside is the same, but the push from outside isn’t.
< It swells, tight as a pillow.
> The air in the bag spreads out until it presses no harder than the thinner air outside.
@all tire tires gas
On the first cold morning of fall, a car says its tires are low.
? What’s going on?
= The air in the tires is colder, so it presses less
= They may read higher again in the afternoon sun
- Cold air leaks out through the rubber faster ~ Air does leak slowly, but one night doesn’t explain it.
- There are fewer particles of air in them ~ Hardly fewer than last night. They’re hitting the walls less hard.
> Tires lose about 1 psi for every 10 °F it gets colder. They still need to be filled to the right number.
@sure zero kelvin
? Something at 20 °C is twice as hot as something at 10 °C.
= false
> In kelvin it’s 293 against 283, about 4% more. 0 °C is only where water freezes, not where heat runs out.
@wrong steps gas kelvin
Air in a rigid tank goes from 27 °C to 127 °C. It started at 90 kPa.
? Which step is wrong?
- 27 °C is 300 K. ~ 27 + 273.
- 127 °C is 400 K. ~ 127 + 273.
- The room it has doesn’t change. ~ The tank is rigid.
= So the pressure is 90 × 127 ÷ 27.
> Use kelvin: 90 × 400 ÷ 300 = 120 kPa.`,
  }),
] }
