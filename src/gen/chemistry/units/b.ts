// What holds things together: the two ways to bond, what that makes a thing
// like, and water.

import { count, num, skill, type Unit } from '../../plain/kit.ts'
import { cap, low } from '../formula.ts'

/** Outer electrons, and how many more to be full. */
const SHORT: readonly (readonly [string, number])[] = [['carbon', 4], ['silicon', 4], ['nitrogen', 5], ['phosphorus', 5], ['oxygen', 6], ['sulfur', 6], ['fluorine', 7], ['chlorine', 7], ['bromine', 7], ['iodine', 7]]
/** Two elements, what they make, and whether electrons are handed over. */
const PAIRS: readonly (readonly [string, string, string, boolean])[] = [
  ['sodium', 'chlorine', 'NaCl', true], ['potassium', 'bromine', 'KBr', true], ['magnesium', 'oxygen', 'MgO', true], ['calcium', 'fluorine', 'CaF2', true], ['lithium', 'oxygen', 'Li2O', true], ['calcium', 'chlorine', 'CaCl2', true], ['sodium', 'oxygen', 'Na2O', true],
  ['carbon', 'oxygen', 'CO2', false], ['nitrogen', 'hydrogen', 'NH3', false], ['carbon', 'chlorine', 'CCl4', false], ['sulfur', 'oxygen', 'SO2', false], ['phosphorus', 'chlorine', 'PCl3', false], ['hydrogen', 'sulfur', 'H2S', false], ['carbon', 'hydrogen', 'CH4', false],
]
/** What two probes go into, whether the bulb lights, and why. */
const PROBES: readonly (readonly [string, boolean, string])[] = [
  ['dry table salt', false, 'Its ions are locked in place, so no charge can move.'], ['table salt melted until it’s liquid', true, 'Melted, its ions are free to move, and they carry the charge.'], ['strong salt water', true, 'The salt has come apart into ions, and they can move.'], ['a copper pipe', true, 'Its outer electrons roam all through the metal.'], ['aluminum foil', true, 'It’s a metal, with electrons free to move.'],
  ['a diamond', false, 'Every outer electron is held in a bond between two atoms.'], ['a thick bar of graphite', true, 'Each carbon there has one electron that can move along its sheet.'], ['sugar dissolved in pure water', false, 'Sugar comes apart into whole molecules, and those have no charge.'], ['a puddle of melted tin', true, 'Melted or not, a metal has electrons free to move.'], ['mineral oil', false, 'Its molecules have no charge, and none of their electrons are free.'],
]

export const TOGETHER: Unit = { title: 'What holds things together', skills: [
  skill({
    id: 'sci.chem.bonds', title: 'Two ways to bond', facts: 'bonds salt conduct dissolve own',
    idea: 'Two atoms can both end up full in two ways. One hands electrons over, and the opposite charges pull together. That’s an ionic bond, the usual one between a metal and a nonmetal, as in table salt. Or they share, and a shared pair counts for both. That’s a covalent bond, the usual one between two nonmetals, as in water. Carbon is four electrons short, so it makes four bonds. That’s why so much can be built from it.',
    hint: 'Metal with nonmetal: electrons are handed over. Two nonmetals: they’re shared.',
    example: `| Atom | Outer electrons | Bonds it makes
| Carbon | 4 | 4
| Nitrogen | 5 | 3
| Oxygen | 6 | 2
| Hydrogen | 1 | 1
> Each bond is a shared pair, so it brings in one more electron.
> Hydrogen’s only layer is full at 2, so one bond does it.
> Oxygen makes two and hydrogen makes one: that’s H₂O.`,
    make: {
      number: [
        ['bonds', (r) => { const [el, n] = r.pick(SHORT); return { scene: { text: [`An atom of ${el} has ${n} outer electrons. It shares electrons until it has 8.`] }, ask: 'How many bonds does it make, counting each shared pair as one?', num: count(8 - n, 'bonds'), slips: [[n, 'That’s what it has already. Count what’s missing.']], why: `8 − ${n} = ${8 - n}, and each shared pair brings in one.` } }],
        ['chain', (r) => { const n = r.int(2, 14); return { scene: { text: [`${n} carbon atoms are joined in a row, one bond between each two. Each carbon makes 4 bonds in all, and the ones left over go to hydrogen.`] }, ask: 'How many hydrogen atoms does it hold?', num: count(2 * n + 2, 'atoms'), slips: [[4 * n, 'Some of the bonds go from carbon to carbon.'], [2 * n, 'The two at the ends have a neighbor on one side only, so each holds one more.'], [3 * n, 'Carbons in the middle have two carbon neighbors.']], why: `Two for each carbon and one more at each end: 2 × ${n} + 2 = ${2 * n + 2}. ${n === 3 ? 'That’s propane, for grills.' : n === 8 ? 'That’s octane, one of many things in gasoline.' : n === 4 ? 'That’s butane, in lighters.' : 'Fuels like gasoline are full of chains like this.'}`, look: 'Draw three in a row and count, then see what one more adds.' } }],
      ],
      predict: [['which', (r) => { const [a, b, f, over] = r.pick(PAIRS); return { ask: `${cap(a)} and ${b} make ${low(f)}. How are its atoms joined?`, options: [{ text: 'Electrons are handed over', right: over, ...(over ? {} : { why: `Neither ${a} nor ${b} is a metal, so neither gives its electrons up.` }) }, { text: 'Electrons are shared', right: !over, ...(over ? { why: `${cap(a)} is a metal, and it lets its outer electrons go.` } : {}) }], then: over ? 'It’s ionic: made of charged atoms that pull on each other.' : 'It’s covalent: shared pairs hold it together.', why: over ? `${cap(a)} is a metal and ${b} isn’t.` : `${cap(a)} and ${b} are both nonmetals.` } }]],
    },
    items: `
@all stir conduct dissolve
You stir salt into one glass of pure water and sugar into another.
? What’s true once both have dissolved?
= The salt has come apart into charged atoms
= The salt water carries electricity far better
= The sugar is still whole molecules
- The sugar has broken up into carbon, hydrogen and oxygen ~ Then it wouldn’t taste sweet. Water pulls whole molecules apart from each other.
> Salt was held by charges alone, and water pulls those apart. Inside a sugar molecule atoms share, and water leaves that alone.
@wrong rows bonds
| Molecule | Someone’s count
| H₂O | oxygen makes 2 bonds
| NH₃ | nitrogen makes 3 bonds
| CH₄ | carbon makes 4 bonds
| HCl | chlorine makes 2 bonds
? Which row is wrong?
- H₂O ~ Oxygen is 2 short of 8.
- NH₃ ~ Nitrogen is 3 short.
- CH₄ ~ Carbon is 4 short.
= HCl
> Chlorine has 7 outer electrons, so it needs one more: one bond.
@sure line bonds
? There’s a sharp line between bonds that share and bonds that hand electrons over.
= false
> Most sharing is a bit lopsided. Pull harder and harder on one side and you end up with a handover. The two kinds are the ends of one scale.
@sure water bonds
? In a water molecule, hydrogen and oxygen share electrons.
= true
> Both are nonmetals and neither lets go. Oxygen does pull the shared ones closer, and that turns out to matter a lot.`,
  }),
  skill({
    id: 'sci.chem.solids', title: 'Why metal bends and salt shatters', facts: 'metal brittle carbon conduct sugar oil own',
    idea: 'How atoms are joined decides what a thing is like. In a metal the outer electrons roam free. They carry current, and layers can slide without coming apart, so metal bends. In salt, a knock slides the layers until like charges meet. They push apart, and the crystal cracks. In a diamond, every carbon is joined to four others, all the way through. In pencil graphite, carbon lies in flat sheets that slip off onto the paper.',
    hint: 'Ask what’s free to move: electrons, ions, whole layers, or nothing.',
    example: `| | What holds it | So it
| Copper | loose electrons all around | bends, and carries current
| Salt | opposite charges side by side | holds firm, then cracks
| Diamond | shared pairs in every direction | is very hard
| Graphite | shared pairs in flat sheets | rubs off, and carries current
> Diamond and graphite are the same atoms, joined in two ways.`,
    make: {
      predict: [['probe', (r) => { const [thing, on, why] = r.pick(PROBES); return { scene: { text: [`A small battery, a bulb and two metal probes make a tester. You touch both probes to ${thing}.`] }, ask: 'Does the bulb light?', options: [{ text: 'Yes', right: on, ...(on ? {} : { why: 'For that, something with a charge has to be free to move.' }) }, { text: 'No', right: !on, ...(on ? { why: 'Something with a charge is free to move here.' } : {}) }], then: on ? 'It lights.' : 'It stays dark.', why } }]],
      number: [
        ['karat', (r) => { const k = r.pick([9, 10, 14, 18, 22]), g = r.int(1, 12) * 2.4; return { scene: { text: [`Pure gold is soft, so jewelry has other metals mixed in. ${k}-karat means ${k} parts out of 24 are gold. A chain weighs ${g.toFixed(1)} grams and is ${k}-karat.`] }, ask: 'How many grams of it are gold? Go to one decimal place.', num: count(Math.round(g * k / 2.4) / 10, 'grams', 1), slips: [[Math.round((g - g * k / 24) * 10) / 10, 'That’s the other metals.'], [Math.round(g * k / 10) / 10, 'Karats are out of 24, not out of 100.']], why: `${g.toFixed(1)} × ${k} ÷ 24 = ${(g * k / 24).toFixed(1)}. Atoms of another size get in the way of the layers, so the mix is harder.` } }],
        ['mix', (r) => { const kg = r.int(2, 40) * 5, tin = r.pick([10, 12, 20]); return { scene: { text: [`Bronze is copper with tin in it. This one is ${tin}% tin. A bell made of it weighs ${kg} kilograms.`] }, ask: 'How many kilograms of copper went into it? Go to one decimal place.', num: count(kg * (100 - tin) / 100, 'kilograms', 1), slips: [[kg * tin / 100, 'That’s the tin.']], why: `${100 - tin}% of ${kg} is ${(kg * (100 - tin) / 100).toFixed(1)}. The tin atoms jam the copper’s layers, so bronze is harder than copper.` } }],
      ],
    },
    items: `
@predict hammer metal brittle
You hit a big crystal of salt with a hammer, then a lump of copper.
? What happens to each?
= The salt breaks and the copper flattens
- The copper breaks and the salt flattens ~ Copper’s layers can slide. Salt’s can’t, without like charges meeting.
- They both break ~ Copper’s loose electrons hold it together as its layers slide.
- They both flatten ~ Slide salt’s layers a little and plus sits next to plus.
< The salt snaps along flat faces, and the copper gets a dent.
> Salt holds firm until its layers shift. Then like charges push it apart.
@all alloy metal
? Brass is copper with zinc mixed in, and it’s harder than copper. Why?
= Its atoms aren’t all one size
= The layers can’t slide past each other as easily
- It has no loose electrons left ~ It does, and it carries current.
- Copper and zinc turn into one new element ~ No nucleus changes. They’re mixed atoms of two elements.
> Neat rows of one kind of atom slide easily. A few odd ones among them get in the way.
@all pencil carbon
? A diamond and the graphite in a pencil have what in common?
= They’re both made of carbon atoms
- They’re both among the hardest things there are ~ Graphite is one of the softest. Diamond is the hard one.
- They both carry current ~ Graphite does. In a diamond, no electron is free to move.
- They both have lead in them ~ Pencils have none. The name stuck from long ago.
> One element, joined in two ways, makes two things that hardly resemble each other.
@wrong lines brittle conduct
Someone explains why dry salt doesn’t carry current.
? Which line is wrong?
- Salt is made of charged atoms. ~ Yes: Na⁺ and Cl⁻.
- Current is charge on the move. ~ It is, whether electrons or ions do the moving.
= Dry salt has no charges in it at all.
- Dissolve it and the ions can move. ~ That’s why salt water carries current.
> It’s full of charges. They just can’t go anywhere.
@sure slide metal
? Metals bend because their atoms are soft.
= false
> The atoms are fine. Whole layers slip past each other, and the loose electrons keep holding them together.`,
  }),
  skill({
    id: 'sci.chem.water', title: 'Why water is odd', facts: 'polar density heat-capacity tension own',
    idea: 'In water, oxygen pulls the shared electrons closer. So that end is slightly negative, and the hydrogen ends are slightly positive. Plus meets minus, and water molecules cling to each other. That explains a lot. Drops bead up. Water is slow to warm and slow to cool, so coasts have mild weather. And when it freezes, the molecules line up in an open pattern with more room between them. So ice floats.',
    hint: 'Water molecules are a bit positive at one end and a bit negative at the other, so they cling.',
    example: `| 1 kilogram of | Heat to warm it by 1 °C
| Water | 4,184 joules
| Copper | 385 joules
> Water takes about 11 times as much heat as copper.
> Clinging molecules are hard to get moving, so a lot of heat goes in for little change.
> That’s why a pan is hot long before the soup is.`,
    make: {
      number: [
        ['freeze', (r) => { const g = r.int(2, 40) * 25, right = Math.round(g / 0.92); return { scene: { text: [`${num(g)} mL of water weighs ${num(g)} grams. You freeze it. Ice weighs about 0.92 grams per mL.`] }, ask: 'About how many mL does the ice take up? Round to the nearest whole number.', num: count(right, 'mL'), slips: [[Math.round(g * 0.92), 'Then it would shrink. It’s the same weight, spread over more room, so divide.'], [g, 'The weight stays the same. The room it takes doesn’t.']], why: `${num(g)} ÷ 0.92 is about ${num(right)}. That extra room is why a full bottle can crack in the freezer.` } }],
        ['copper', (r) => { const m = r.int(2, 20) * 50, d = r.int(2, 12) * 5, j = m * 4 * d / 10; return { scene: { text: [`Copper takes about 0.4 joules to warm 1 gram by 1 °C. Water takes about 4. You put ${num(j)} joules into ${num(m)} grams of copper.`] }, ask: 'About how many °C does the copper warm up?', num: count(d, '°C'), slips: [[d / 10, 'That’s how far the same heat would warm water.']], why: `Each °C takes ${num(m)} × 0.4 = ${num(m * 4 / 10)} joules, and ${num(j)} ÷ ${num(m * 4 / 10)} = ${d}. As much water would have warmed by only ${num(d / 10)} °C.` } }],
        ['berg', (r) => { const v = r.int(2, 90) * 1000; return { scene: { text: [`An iceberg takes up ${num(v)} cubic meters. Ice is about 90% as heavy as the same amount of water, so about 90% of it sits under the surface.`] }, ask: 'About how many cubic meters show above the water?', num: count(v / 10, 'cubic meters'), slips: [[v * 0.9, 'That’s the part you don’t see.']], why: `The other 10% of ${num(v)} is ${num(v / 10)}.` } }],
      ],
    },
    items: `
@predict coast heat-capacity
Two towns are equally far north. One is on the ocean and the other is far inland.
? Which has hotter summers?
= The one inland
- The one on the ocean ~ The water next to it takes in heat all summer and hardly warms.
- Neither ~ Water warms much more slowly than land, and that shows in the weather nearby.
< Inland, summers are hotter, and winters are colder too.
> In summer the ocean soaks up heat, and in winter it gives it back.
@all cling tension polar
? Which of these come from water molecules clinging to each other?
= A drop on a waxy leaf sits up round
= You can fill a glass a little above its rim
- The sea is salty ~ That’s minerals, mostly washed in from rocks.
- Rain falls ~ That’s gravity. Clinging gathers it into drops first.
> Molecules at the surface are pulled in and sideways, but not out. So the surface acts a bit like a skin.
@sure bottom density
? Under the ice of a frozen pond, the water at the bottom is a bit warmer than the water just below the ice.
= true
> Water is heaviest near 4 °C, so that’s what sinks. Colder water and ice stay on top, which is good news for fish.
@sure hot polar
? Water molecules have a plus end and a minus end because each one has lost an electron.
= false
> None is lost. The electrons are only shared unevenly, closer to the oxygen, so each end has a slight charge and the whole has none.
@order pond density
A still pond cools down on a winter night.
? What’s the order?
+ The top water cools, gets heavier and sinks
+ The whole pond is about 4 °C
+ The top water cools below 4 °C, gets lighter and stays up
+ The top reaches 0 °C, and ice forms there
> Water is at its heaviest near 4 °C. Past that it starts spreading out, on its way to ice.
@wrong ice density
Someone explains why ice floats.
? Which line is wrong?
- When water freezes, its molecules line up in a pattern. ~ They do, and the pattern has gaps in it.
- The pattern spreads them out. ~ Ice takes up about 9% more room.
= So each molecule weighs less than it did.
- The same room holds less weight of ice than of water. ~ That’s what makes it float.
> The molecules haven’t changed at all. There are just fewer of them in the same room.`,
  }),
  skill({
    id: 'sci.chem.dissolving', title: 'What dissolves in what', facts: 'dissolve sugar oil polar warm-water soda sea deice own',
    idea: 'Water’s charged ends tug at salt’s ions and pull them off one by one. They tug at sugar too, since it has slightly charged parts of its own. Oil has none, so water holds on to itself and leaves the oil out. The rough rule: like dissolves like. More sugar dissolves in hot water than in cold. Gases go the other way, so a warm soda goes flat sooner than a cold one.',
    hint: 'Like dissolves like: charged or partly charged things go with water, and oily things with oil.',
    example: `| In 100 mL of water | at 0 °C | at 100 °C
| Sugar | 179 grams | 487 grams
| Salt | 35.5 grams | 39 grams
> Heat makes a big difference for sugar and hardly any for salt.
> Cool a hot, full sugar solution and the extra sugar comes out as crystals. That’s rock candy.`,
    make: {
      number: [
        ['bottom', (r) => { const v = r.int(1, 10), extra = r.int(1, 12) * 5, m = 36 * v + extra; return { scene: { text: [`At room temperature, 100 mL of water can dissolve about 36 grams of salt. You stir ${num(m)} grams into ${num(v * 100)} mL.`] }, ask: 'About how many grams stay at the bottom?', num: count(extra, 'grams'), slips: [[36 * v, 'That’s how much dissolves. The rest stays at the bottom.'], ...(v > 1 ? [[m - 36, `There’s ${v} times 100 mL here.`] as const] : [])], why: `${num(v * 100)} mL holds ${v} × 36 = ${num(36 * v)}. ${num(m)} − ${num(36 * v)} = ${extra}.` } }],
        ['candy', (r) => { const v = r.int(1, 20); return { scene: { text: [`At 100 °C, 100 mL of water holds 487 grams of sugar. At 0 °C it holds 179. You fill ${num(v * 100)} mL of boiling water with all the sugar it can hold, then cool it to 0 °C.`] }, ask: 'How many grams of sugar can come out as crystals?', num: count(308 * v, 'grams'), slips: [[487 * v, 'Some stays dissolved, even in cold water.'], [179 * v, 'That’s what stays dissolved.']], why: `Each 100 mL lets go of 487 − 179 = 308 grams, and 308 × ${v} = ${num(308 * v)}.` } }],
        ['sea', (r) => { const l = r.int(2, 60); return { scene: { text: ['A liter of seawater has about 35 grams of salt in it.'] }, ask: `About how many grams of salt are in ${l} liters?`, num: count(35 * l, 'grams'), why: `35 × ${l} = ${num(35 * l)}. Boil the water away and that’s what’s left in the pan.` } }],
      ],
    },
    items: `
@all water oil dissolve sugar
? Which of these dissolve in water?
= Table salt
= Sugar
= Rubbing alcohol
- Mineral oil ~ Its molecules have no charged ends for water to pull on.
- Candle wax ~ It’s made of long oily chains, so water leaves it alone.
> Salt has full charges. Sugar and alcohol have parts that are slightly charged. Oil and wax have next to none.
@predict soda soda
Two open bottles of soda sit out. One is in the fridge, and the other is on a sunny table.
? Which goes flat first?
= The one on the table
- The one in the fridge ~ Cold water holds on to a gas better.
- They go flat together ~ Warmth helps gas particles get away.
< The warm one is flat first.
> Carbon dioxide is only loosely held by water. The warmer it is, the more of it breaks free.
@all road deice
Salt is spread on an icy road.
? What’s true?
= Salty water freezes at a lower temperature than plain water
= On a very cold night, table-type salt hardly works
- The salt melts ice by warming it up ~ It gives no useful heat. It gets between water molecules, so they can’t lock into ice as easily.
- Salty water can’t freeze ~ It can. It only has to get colder first.
> Road salt works down to about 15 °F. For colder nights there are other salts, like calcium chloride.
@sure ocean sea
? At 30 °F a still lake can freeze over while the sea beside it stays liquid.
= true
> Fresh water freezes at 32 °F and seawater at about 28.5. The salt gets in the way of the ice.
@wrong oil oil polar
Someone explains why oil and vinegar separate.
? Which line is wrong?
- Vinegar is mostly water. ~ It is, with a little acid in it.
- Water molecules cling to each other. ~ Their charged ends do that.
= Oil and water molecules push each other away.
- Oil has no charged ends for water to hold on to. ~ Right, so water sticks with water.
> Nothing pushes. Water just clings to water so well that the oil is left out.`,
  }),
] }
