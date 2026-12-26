// What things are made of: particles, atoms, the table and ions.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { cap } from '../formula.ts'

/** Atoms that are really found or used: symbol, protons, protons and neutrons together. */
const ISOTOPES: readonly (readonly [string, number, number])[] = [
  ['hydrogen', 1, 2], ['carbon', 6, 12], ['carbon', 6, 13], ['carbon', 6, 14], ['nitrogen', 7, 15], ['oxygen', 8, 18], ['neon', 10, 22], ['sodium', 11, 23], ['chlorine', 17, 35], ['chlorine', 17, 37], ['potassium', 19, 40],
  ['iron', 26, 56], ['iron', 26, 57], ['cobalt', 27, 60], ['copper', 29, 63], ['copper', 29, 65], ['silver', 47, 107], ['iodine', 53, 131], ['gold', 79, 197], ['lead', 82, 208], ['uranium', 92, 235], ['uranium', 92, 238],
]
const BALLS: readonly (readonly [string, number])[] = [['a grain of coarse sand', 1], ['a peppercorn', 5], ['a pea', 8], ['a marble', 15], ['a grape', 20], ['a ping-pong ball', 40], ['a golf ball', 43]]

/** Ions people meet: symbol, name, protons, charge. */
const IONS: readonly (readonly [string, string, number, number])[] = [
  ['Li⁺', 'lithium', 3, 1], ['Na⁺', 'sodium', 11, 1], ['K⁺', 'potassium', 19, 1], ['Mg²⁺', 'magnesium', 12, 2], ['Ca²⁺', 'calcium', 20, 2], ['Al³⁺', 'aluminum', 13, 3], ['Zn²⁺', 'zinc', 30, 2], ['Fe²⁺', 'iron', 26, 2], ['Fe³⁺', 'iron', 26, 3], ['Cu²⁺', 'copper', 29, 2], ['Ag⁺', 'silver', 47, 1],
  ['F⁻', 'fluorine', 9, -1], ['Cl⁻', 'chlorine', 17, -1], ['Br⁻', 'bromine', 35, -1], ['I⁻', 'iodine', 53, -1], ['O²⁻', 'oxygen', 8, -2], ['S²⁻', 'sulfur', 16, -2],
]
const sign = (c: number) => `${Math.abs(c)}${c > 0 ? '+' : '-'}`
/** Every way someone would type it. */
const signs = (c: number) => { const n = Math.abs(c), w = c > 0 ? ['+'] : ['-', '−', '–']; return [sign(c), ...w.flatMap((s) => [`${n}${s}`, `${s}${n}`, ...(n === 1 ? [s] : [])]), `${n} ${c > 0 ? 'plus' : 'minus'}`].filter((x, i, a) => a.indexOf(x) === i) }

const ROWS = [['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'], ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr']]
const grid = (n: number) => ROWS.slice(0, n).map((r) => r.map((x) => x.padEnd(3)).join('').trimEnd())
/** The one between, and what the two around it weigh. */
const TRIOS: readonly (readonly [string, number, string, number, string, number])[] = [['lithium', 6.9, 'potassium', 39.1, 'sodium', 23], ['chlorine', 35.5, 'iodine', 126.9, 'bromine', 79.9], ['calcium', 40.1, 'barium', 137.3, 'strontium', 87.6], ['sulfur', 32, 'tellurium', 127.6, 'selenium', 79], ['phosphorus', 31, 'antimony', 121.8, 'arsenic', 74.9], ['silicon', 28.1, 'tin', 118.7, 'germanium', 72.6]]

export const MADE_OF: Unit = { title: 'What things are made of', skills: [
  skill({
    id: 'sci.chem.phases', title: 'Solid, liquid, gas', facts: 'particles plateau altitude vapor evaporate own',
    idea: 'Everything is made of particles that never stop moving. In a solid they shake in place. In a liquid they slide past each other. In a gas they fly around, far apart. Warmer means they’re moving faster. But while ice melts or water boils, the temperature stops climbing. Heat is still going in. It’s spent pulling the particles away from each other, not speeding them up.',
    hint: 'While something melts or boils, heat pulls its particles apart and the temperature holds still.',
    example: `| Minutes on the stove | Water
| 0 | 20 °C
| 2 | 60 °C
| 4 | 100 °C, starting to boil
| 6 | 100 °C, boiling
| 8 | 100 °C, boiling
> The burner gives the same heat all the way through.
> From 4 minutes on, that heat turns water into gas, so the water doesn’t get any hotter.`,
    make: {
      number: [
        ['warm', (r) => { const m = r.int(1, 10) * 100, a = r.int(5, 30), d = r.int(2, 12) * 5; return { scene: { text: [`Warming 1 gram of water by 1 °C takes about 4.2 joules. You heat ${num(m)} grams of water from ${a} °C to ${a + d} °C.`] }, ask: 'About how many joules does that take?', num: count(Math.round(4.2 * m * d), 'joules'), slips: [[Math.round(4.2 * m * (a + d)), 'Use how far it climbed, not where it ended up.'], [Math.round(4.2 * d), 'That’s for one gram.'], [m * d, 'Each gram takes 4.2 joules for each degree, not 1.']], why: `${num(m)} grams × ${d} degrees × 4.2 = ${num(Math.round(4.2 * m * d))}.` } }],
        ['dry', (r) => { const p = r.pick([500, 1000, 1500, 2000]), m = r.pick(Array.from({ length: 18 }, (_, i) => 150 + 50 * i).filter((x) => Math.abs((x * 2260 / p / 60) % 1 - 0.5) > 0.08)), s = m * 2260 / p, right = Math.round(s / 60); return { scene: { text: [`A pot holds ${num(m)} grams of water, already boiling. Turning 1 gram into gas takes about 2,260 joules. The burner puts ${num(p)} joules into the water each second.`] }, ask: 'About how many minutes until it has boiled dry? Round to the nearest minute.', num: count(right, 'minutes'), slips: [[Math.round(s), 'That’s in seconds.']], why: `${num(m)} × 2,260 = ${num(m * 2260)} joules. Divide by ${num(p)} for ${num(Math.round(s))} seconds, then by 60.`, look: 'Find all the joules first, then the seconds.' } }],
        ['altitude', (r) => { const k = r.int(4, 20); return { scene: { text: ['Water boils at 212 °F at sea level. Take 1 °F off for each 500 feet you climb, which is close to right.'] }, ask: `About what temperature does water boil at ${num(k * 500)} feet?`, num: count(212 - k, '°F'), slips: [[212 + k, 'Higher up there’s less air pressing on the water, so it boils at a lower temperature.'], [k, 'That’s how far it drops. Take it from 212.']], why: `${num(k * 500)} ÷ 500 = ${k}, and 212 − ${k} = ${212 - k}. Pasta takes longer up there, since the water is cooler.` } }],
      ],
    },
    items: `
@predict burner plateau altitude
Two pots of water are boiling, with the same potatoes in each. One burner is on low, just enough to keep it boiling. The other is on high.
? Which potatoes are done first?
= They’re done together
- The ones on high ~ Boiling water stays at its boiling point, however hard you heat it.
- The ones on low ~ The water is just as hot in both pots.
< Both pots sit at the boiling point, so the potatoes cook at the same speed. The one on high loses its water faster.
> Past that point, extra heat makes more steam, not hotter water.
@predict cup particles evaporate
You put a plate over a cup of hot water and wait a minute.
? What’s on the bottom of the plate?
= Drops of water
- Nothing ~ Some particles are always leaving the water as a gas, and the cooler plate slows them down.
- A film of steam that stays a gas ~ On a cooler surface the particles slow and clump into liquid again.
< The plate is wet underneath.
> Particles left the water as a gas, hit the cooler plate, slowed down, and stuck together again.
@all kettle vapor
Look closely at a boiling kettle. Right at the spout there’s a clear gap. After it comes a white cloud.
? What’s true?
= The clear gap is water as a gas
= The white cloud is tiny drops of liquid water
- The white cloud is water as a gas ~ Water as a gas can’t be seen. What you see has already turned back into drops.
- The clear gap is empty ~ It’s full of water you can’t see, and it’s hot enough to burn. So is the cloud.
> The gas cools as it meets the air and turns to drops. That’s when it shows.
@choose bubbles vapor
A pot of water has been boiling hard for ten minutes.
? What’s inside the big bubbles?
= Water, as a gas
- Air from the room ~ They form at the bottom, down in the water, where no air gets in.
- Hydrogen and oxygen ~ Boiling moves whole water molecules apart. It doesn’t break them.
- Nothing at all ~ An empty bubble would be crushed at once by the water around it.
> At the bottom the water gets enough heat to turn to gas, and the bubble floats up.
@order steam plateau particles
Steam goes into a very cold freezer. Follow its particles.
? What’s the order?
+ They fly around, far apart
+ They slow down and clump into drops
+ The drops cool to 0 °C, with particles still sliding around
+ The particles lock into a pattern, and the temperature holds still
+ The ice gets colder than 0 °C
> It’s melting and boiling run backward. The heat they took in comes out again.
@sure sweat evaporate
? Sweat would cool you even if it came out as warm as your skin.
= true
> It cools you by evaporating. Turning water into a gas takes a lot of heat, and that heat comes out of your skin.
@wrong puddle evaporate
A puddle dries on a cool morning. Someone explains it.
? Which line is wrong?
- The water’s particles don’t all move at one speed. ~ True. Some are much faster than others.
- A few at the surface are fast enough to get away. ~ That’s how evaporating works.
= The puddle has to reach 100 °C before any leave.
- The ones that leave mix into the air as a gas. ~ They do, and the wind carries them off.
> Boiling is when bubbles of gas form all through the water. At the surface, particles leave at any temperature.`,
  }),
  skill({
    id: 'sci.chem.atoms', title: 'Atoms and isotopes', facts: 'nucleus parts isotopes abundance own',
    idea: 'An atom is tens of thousands of times as wide as its nucleus, yet the nucleus holds nearly all the weight. That’s the protons and neutrons, with light electrons around them. The number of protons says which element it is. Carbon has 6, every time. Neutrons can vary: carbon-12 has 6 and carbon-14 has 8. Those are two isotopes of carbon. The number after the name counts protons and neutrons together.',
    hint: 'Protons say which element. The number after the name is protons plus neutrons.',
    example: `| Atom | Protons | Neutrons | Electrons
| Carbon-12 | 6 | 6 | 6
| Carbon-14 | 6 | 8 | 6
| Nitrogen-14 | 7 | 7 | 7
> Carbon-12 and carbon-14 differ only in neutrons, so they’re both carbon.
> Carbon-14 and nitrogen-14 weigh nearly the same, but they’re two elements.
> With no charge, an atom has as many electrons as protons.`,
    make: {
      number: [
        ['neutrons', (r) => { const [el, z, a] = r.pick(ISOTOPES); return { scene: { text: [`Every atom of ${el} has ${z} ${z === 1 ? 'proton' : 'protons'}.`] }, ask: `How many neutrons are in ${el}-${a}?`, num: count(a - z, 'neutrons'), slips: [[a, 'That’s protons and neutrons together.'], [z, 'That’s the protons.'], [a + z, 'The number after the name already has the protons in it. Take them away.']], why: `${a} − ${z} = ${a - z}.` } }],
        ['average', (r) => { const a = r.int(20, 120), d = r.pick([1, 2]), p = r.int(11, 19) * 5; return { scene: { text: [`A metal is dug up and tested. ${p}% of its atoms weigh ${a} units each. The rest are another isotope, and weigh ${a + d}.`] }, ask: 'What do its atoms weigh on average? Go to two decimal places.', num: count((p * a + (100 - p) * (a + d)) / 100, 'units', 2), slips: [[a + d / 2, 'That would be right if there were as many of one as the other.']], why: `Of 100 atoms, ${p} weigh ${a} and ${100 - p} weigh ${a + d}. That’s ${num(p * a + (100 - p) * (a + d))} in all, over 100. It’s why weights on a periodic table aren’t whole.` } }],
        ['model', (r) => { const [thing, mm] = r.pick(BALLS); return { scene: { text: [`You build a model of an atom, with ${thing} for its nucleus. That’s ${mm} mm across. Real atoms are tens of thousands of times as wide as their nuclei. Take 50,000.`] }, ask: 'About how many meters across is your model atom?', num: count(mm * 50, 'meters'), slips: [[mm * 50_000, 'That’s in millimeters. There are 1,000 in a meter.'], [mm / 20, 'That’s in kilometers.']], why: `${mm} mm × 50,000 = ${num(mm * 50_000)} mm, and that’s ${num(mm * 50)} meters. The electrons have all of that to themselves.` } }],
      ],
      word: [
        ['name', (r) => {
          const list = r.shuffle(ISOTOPES.filter(([, z], i) => z > 1 && ISOTOPES.findIndex((x) => x[1] === z) === i)).slice(0, 4).sort((x, y) => x[1] - y[1]), [el, z] = r.pick(list), a = r.pick(ISOTOPES.filter((x) => x[1] === z))[2]
          return { scene: { text: ['How many protons each of these has:'], rows: list.map(([n, p]) => [cap(n), String(p)]) }, ask: `An atom has ${z} protons and ${a - z} neutrons. What is it? Write it like carbon-14.`, words: [`${el}-${a}`], slips: [...(a - z === a ? [] : [[`${el}-${a - z}`, 'The number counts protons and neutrons together.'] as const]), [`${el}-${z}`, 'The number counts protons and neutrons together.'], [el, 'Right element. Add the number: protons plus neutrons.']], why: `${z} protons make it ${el}, and ${z} + ${a - z} = ${a}.` }
        }],
      ],
    },
    items: `
@all same isotopes parts
Two atoms are isotopes of one element, and neither has a charge.
? What do they have in common?
= How many protons they have
= How many electrons they have
= The way they react with other atoms
- How many neutrons they have ~ That’s just what makes them two isotopes, not one.
- How much they weigh ~ More neutrons weigh more.
> Reacting is up to the electrons, and those match. So a plant takes in carbon-14 as readily as it would carbon-12, give or take a little.
@sure gold isotopes parts
? Add one proton to the nucleus of a gold atom, and it’s not gold anymore.
= true
> Gold has 79 protons. With 80 it’s mercury. The count of protons is what makes an element that element.
@sure electrons nucleus
? Most of an atom’s weight is in its electrons, since they take up most of its space.
= false
> Electrons weigh almost nothing. Nearly all the weight is in the tiny nucleus.
@wrong rows parts
Four atoms, none with a charge.
| Atom | Protons | Neutrons | Electrons
| Carbon-13 | 6 | 7 | 6
| Oxygen-16 | 8 | 8 | 8
| Sodium-23 | 11 | 12 | 11
| Chlorine-35 | 17 | 35 | 17
? Which row is wrong?
- Carbon-13 ~ 6 + 7 is 13.
- Oxygen-16 ~ 8 + 8 is 16.
- Sodium-23 ~ 11 + 12 is 23.
= Chlorine-35
> 35 is protons and neutrons together, so it has 35 − 17 = 18 neutrons.
@wrong dating isotopes
Someone explains how carbon-14 can date old wood.
? Which line is wrong?
= Carbon-14 has two more protons than carbon-12.
- Its nucleus is unstable, and sooner or later it breaks down. ~ True. Carbon-12 never does.
- After about 5,730 years, half of what was there is gone. ~ That’s its half-life.
- So the less that’s left, the older the wood. ~ That’s the whole idea.
> It has two more neutrons. Two more protons would make it oxygen.`,
  }),
  skill({
    id: 'sci.chem.table', title: 'How the periodic table works', facts: 'table trends size mendeleev noble own',
    idea: 'The periodic table is more than a list. Elements go in order of protons, and each row starts a new outer layer of electrons. So in a tall column, the atoms have the same number of outer electrons, and those decide how an atom reacts. That’s why lithium, sodium and potassium act so much alike. An early table had gaps in it, and its maker used the neighbors to say what would fill them. It worked.',
    hint: 'Same column, same number of outer electrons, so they react in the same way.',
    example: `\` 1  2  3  4  5  6  7  8
\` Li Be B  C  N  O  F  Ne
\` Na Mg Al Si P  S  Cl Ar
> These are two rows of the table, with the outer electrons counted on top.
> Fluorine and chlorine both have 7, one short of a full 8. Both react with nearly any metal.
> Neon and argon have a full 8. They hardly react at all.`,
    make: {
      number: [
        ['outer', (r) => { const row = r.int(0, 1), at = r.int(0, 7), el = ROWS[row][at]; return { scene: { text: ['Two rows of the periodic table. Outer electrons go up by one with each step, starting from 1.'], code: grid(2) }, ask: `How many outer electrons does ${el} have?`, num: count(at + 1, 'electrons'), slips: el === 'B' ? [[5, 'That’s all its electrons, and it’s also how many it’s short of 8. Count only from the start of its row.']] : [[8 - at - 1, 'That’s how many it’s short of 8.'], [row * 8 + 3 + at, 'That’s all its electrons. Count only from the start of its row.']], why: `${el} is number ${at + 1} in its row, so it has ${at + 1}.` } }],
        ['between', (r) => { const [a, x, b, y, mid, real] = r.pick(TRIOS), g = Math.round((x + y) * 5) / 10; return { scene: { text: [`In one column, ${mid} sits between ${a} and ${b}. An atom of ${a} weighs ${x} units, and one of ${b} weighs ${y}.`] }, ask: `Guess what ${mid} weighs, by taking the average of the two. Go to one decimal place.`, num: count(g, 'units', 1), slips: [[Math.round((x + y) * 10) / 10, 'That’s the two added. Take half.']], why: `(${x} + ${y}) ÷ 2 is ${g.toFixed(1)}${Math.abs(g - real) < 0.05 ? ', and that’s what it really weighs' : `. Really it’s ${real}`}. Guesses like this helped people find elements nobody had seen.` } }],
      ],
      all: [['alike', (r) => {
        const at = r.pick([0, 1, 2, 3, 4, 5, 6, 7]), row = r.int(0, 2), el = ROWS[row][at], right = [0, 1, 2].filter((x) => x !== row).map((x) => ROWS[x][at])
        const wrong = r.shuffle([0, 1, 2].flatMap((x) => [at - 1, at + 1, at + 2].filter((c) => c >= 0 && c < 8).map((c) => [x, c] as const))).slice(0, 3)
        return { scene: { text: ['Three rows of the periodic table. In the bottom one, a block from the middle is left out.'], code: grid(3) }, ask: `Which have the same number of outer electrons as ${el}?`, options: [...right.map((x) => good(x, `It’s in the same column as ${el}.`)), ...wrong.map(([x, c]) => opt(ROWS[x][c], `It’s in another column, with ${c + 1}. ${el} has ${at + 1}.`))], why: `Look up and down from ${el}: a column shares its outer electrons.` }
      }]],
      predict: [['bigger', (r) => {
        const down = r.bool(), row = r.int(0, 1), at = r.pick(down ? [0, 1, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5]), a = ROWS[row][at], b = down ? ROWS[row + 1][at] : ROWS[row][r.int(at + 1, 6)]
        const big = down ? b : a, small = down ? a : b
        return { scene: { text: ['As a rule, atoms get bigger going down a column, since each row adds a layer of electrons. Going right along a row they shrink, since more protons pull the same layers in.'], code: grid(3) }, ask: `Which atom is bigger, ${a} or ${b}?`, options: [good(big), opt(small, down ? `It’s higher up in the column, so it has fewer layers.` : 'It’s farther right in the row, so its nucleus pulls harder on the same layers.')], then: `${big} is the bigger one.`, why: down ? `${b} is below ${a}, with more layers.` : `They have the same layers, and ${b} has more protons pulling them in.` }
      }]],
    },
    items: `
@all helium noble table
Hydrogen lifts a balloon even better than helium does.
? Why do party balloons have helium in them?
= Helium’s outer layer is full, so it hardly reacts
= Hydrogen catches fire easily, and helium won’t burn
- Helium is the lightest element there is ~ Hydrogen is lighter. It has one proton, and helium has two.
- Helium atoms have no electrons ~ They have two, and that fills the only layer they’ve got.
> A full outer layer leaves nothing to gain or lose. That’s safe to have near birthday candles.
@predict potassium trends
Drop a bit of sodium in water and it fizzes and skates around. Potassium is right below it in the table.
? What does potassium do in water?
= Much the same, only more violently
- The same, only more gently ~ Going down that column, the outer electron is farther out and easier to lose.
- Nothing ~ It has one outer electron to lose, as sodium does.
< It reacts faster and harder than sodium.
> Its outer electron is farther from the nucleus, so it’s held more weakly and lets go sooner.
@order metals trends
Three metals from one column, going down: lithium, sodium, potassium.
? Put them in order, from the least reactive to the most.
+ Lithium
+ Sodium
+ Potassium
> Each one down has another layer, so its outer electron is farther away and easier to lose.
@order halogens trends
Fluorine, chlorine and bromine are in one column, in that order going down. Each is one electron short.
? Put them in order, from the least reactive to the most.
+ Bromine
+ Chlorine
+ Fluorine
> These want an electron, so being small helps. The nucleus is closer to the gap and pulls harder.
@sure gap mendeleev
? From a gap in the table, someone worked out gallium’s density before gallium was found, and came within 2%.
= true
> The guess in 1871 was 6.0 grams per cubic centimeter. Gallium turned up in 1875, and it’s 5.91.`,
  }),
  skill({
    id: 'sci.chem.ions', title: 'Full layers and ions', facts: 'ions shells noble salt own',
    idea: 'An atom is at its most settled with a full outer layer of electrons. For most small ones that’s eight. Sodium has one electron too many, and chlorine is one short. So sodium’s electron moves over to chlorine, and both end up full. Now protons and electrons don’t match, and each has a charge. That makes it an ion. Lose an electron and you’re positive, Na⁺. Gain one and you’re negative, Cl⁻.',
    hint: 'Electrons are negative. Lose some and the atom turns positive. Gain some and it turns negative.',
    example: `| | Protons | Electrons | Charge
| Sodium atom | 11 | 11 | 0
| Sodium ion, Na⁺ | 11 | 10 | 1+
| Chlorine atom | 17 | 17 | 0
| Chloride ion, Cl⁻ | 17 | 18 | 1−
> The protons never move. Only electrons do.
> 10 and 18 are the counts neon and argon have: full layers.`,
    make: {
      number: [
        ['electrons', (r) => { const [ion, el, z, c] = r.pick(IONS); return { scene: { text: [`${cap(el)} has ${z} protons.`] }, ask: `How many electrons does the ion ${ion} have?`, num: count(z - c, 'electrons'), slips: [[z + c, c > 0 ? 'A plus charge means electrons were lost.' : 'A minus charge means electrons were gained.'], [z, 'That’s the atom before it lost or gained any.']], why: c > 0 ? `It lost ${c}: ${z} − ${c} = ${z - c}.` : `It gained ${-c}: ${z} + ${-c} = ${z - c}.` } }],
      ],
      word: [
        ['charge', (r) => { const [, el, z, c] = r.pick(IONS); return { ask: `An atom of ${el} has ${z} protons and ends up with ${z - c} electrons. What’s its charge? Write it like 3+ or 3-.`, words: signs(c), slips: signs(-c).map((x) => [x, 'Right size, other sign. Electrons are the negative ones.'] as const), why: c > 0 ? `It has ${c} more ${c === 1 ? 'proton' : 'protons'} than electrons, so it’s ${sign(c)}.` : `It has ${-c} more ${c === -1 ? 'electron' : 'electrons'} than protons, so it’s ${sign(c).replace('-', '−')}.` } }],
        ['full', (r) => { const [el, n] = r.pick([['lithium', 1], ['sodium', 1], ['potassium', 1], ['magnesium', 2], ['calcium', 2], ['aluminum', 3], ['oxygen', 6], ['sulfur', 6], ['fluorine', 7], ['chlorine', 7], ['bromine', 7], ['iodine', 7]] as const), c = n < 4 ? n : n - 8; return { ask: `${cap(el)} has ${n} outer ${n === 1 ? 'electron' : 'electrons'}. What charge does its ion have? Write it like 4+ or 4-.`, words: signs(c), slips: signs(-c).map((x) => [x, c > 0 ? 'Losing electrons leaves it positive.' : 'Gaining electrons makes it negative.'] as const), why: c > 0 ? `Losing ${c} is easier than finding ${8 - n}, and the full layer below is then on the outside.` : `It’s ${-c} short of 8, so it takes in ${-c}.`, look: 'Which is less trouble: losing the ones it has, or filling up to 8?' } }],
      ],
    },
    items: `
@all neon ions
Neon has 10 electrons and a full outer layer.
| Element | Protons
| Oxygen | 8
| Fluorine | 9
| Sodium | 11
| Magnesium | 12
| Chlorine | 17
? Which of these ions have 10 electrons too?
= F⁻
= Na⁺
= Mg²⁺
= O²⁻
- Cl⁻ ~ 17 + 1 is 18, the same as argon.
> They come from both sides of neon and end up at the same count.
@all in-salt salt ions
Sodium metal bursts into action in water. Table salt has sodium in it, and it just dissolves.
? What’s different about the sodium in salt?
= It has already lost its outer electron
= It has a plus charge
- It has fewer protons ~ Then it would be another element.
- There’s too little of it to react ~ Salt is about 40% sodium by weight.
> The metal reacts in order to lose that electron. In salt it’s already gone, so the trouble is over.
@sure protons ions
? An atom turns positive by picking up extra protons.
= false
> Protons stay put in the nucleus. It turns positive by losing electrons, so the protons outnumber them.
@wrong rows ions
| Ion | Protons | Electrons
| K⁺ | 19 | 18
| S²⁻ | 16 | 18
| Al³⁺ | 13 | 16
| Br⁻ | 35 | 36
? Which row is wrong?
- K⁺ ~ One electron fewer than protons is 1+.
- S²⁻ ~ Two more electrons than protons is 2−.
= Al³⁺
- Br⁻ ~ One more electron than protons is 1−.
> 3+ means it lost three, so 13 − 3 = 10 electrons.
@order making salt
Sodium metal and chlorine gas turn into table salt.
? What’s the order?
+ A sodium atom has one outer electron, and a chlorine atom has seven
+ The one electron moves over to the chlorine
+ Now one is positive and the other is negative
+ Opposite charges pull them together
+ More ions stack up on all sides, into a crystal
> That stacking is regular, which is why salt grains are little cubes.
@choose noble noble shells
? Why does neon hardly react with anything?
= Its outer layer is already full
- It has no electrons to share ~ It has ten. They’re just settled.
- Its atoms are too heavy to move ~ It’s a gas, and lighter than sodium.
- It has as many electrons as protons ~ So does any atom with no charge, sodium included.
> There’s nothing to gain by swapping. In a neon sign the gas glows, and stays neon.`,
  }),
] }
