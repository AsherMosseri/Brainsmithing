// Writing it down: what a formula counts, charges that cancel, balancing, and
// the patterns reactions follow.

import type { Rng } from '../../../engine/rng.ts'
import { count, good, opt, skill, type Unit } from '../../plain/kit.ts'
import { atomsOf, cap, low, NAME, reaction, shown, type Reaction, type Side } from '../formula.ts'

const FORMULAS: readonly (readonly [string, string])[] = [
  ['H2O', 'water'], ['CO2', 'carbon dioxide'], ['C6H12O6', 'glucose, a sugar'], ['Ca(OH)2', 'slaked lime, for mortar'], ['Al2(SO4)3', 'alum, for cleaning water'], ['(NH4)2SO4', 'a fertilizer'], ['Mg(OH)2', 'milk of magnesia'], ['C3H8', 'propane'], ['Fe2O3', 'the main thing in rust'], ['NaHCO3', 'baking soda'],
  ['CaCO3', 'chalk'], ['C12H22O11', 'table sugar'], ['Al(OH)3', 'an antacid'], ['Ca3(PO4)2', 'found in bones'], ['Na2CO3', 'washing soda'], ['C8H18', 'octane'], ['(NH4)2CO3', 'an old baking powder'], ['CH3COOH', 'the acid in vinegar'],
]
const PREFIX: readonly (readonly [string, string, readonly string[]])[] = [
  ['carbon monoxide', 'CO', ['CO2']], ['carbon dioxide', 'CO2', ['CO', 'C2O']], ['sulfur dioxide', 'SO2', ['S2O', 'SO']], ['sulfur trioxide', 'SO3', ['S3O', 'SO2']], ['carbon tetrachloride', 'CCl4', ['C4Cl', 'CCl2']], ['phosphorus trichloride', 'PCl3', ['P3Cl', 'PCl5']], ['phosphorus pentachloride', 'PCl5', ['P5Cl', 'PCl3']],
  ['sulfur hexafluoride', 'SF6', ['S6F', 'SF5']], ['dinitrogen monoxide', 'N2O', ['NO2', 'NO']], ['nitrogen trifluoride', 'NF3', ['N3F', 'NF4']], ['dinitrogen tetroxide', 'N2O4', ['NO4', 'N4O2', 'NO2']], ['carbon disulfide', 'CS2', ['C2S', 'CS']], ['silicon tetrafluoride', 'SiF4', ['Si4F', 'SiF3']],
]
const COUNT_WORDS = 'Mono is 1, di is 2, tri is 3, tetra is 4, penta is 5 and hexa is 6. A first element with no count in front is 1.'

/** Ions with their charges: symbol, name, charge. */
const PLUS: readonly (readonly [string, string, number])[] = [['Li', 'lithium', 1], ['Na', 'sodium', 1], ['K', 'potassium', 1], ['Mg', 'magnesium', 2], ['Ca', 'calcium', 2], ['Al', 'aluminum', 3], ['Zn', 'zinc', 2]]
const MINUS: readonly (readonly [string, string, number])[] = [['F', 'fluoride', 1], ['Cl', 'chloride', 1], ['Br', 'bromide', 1], ['O', 'oxide', 2], ['S', 'sulfide', 2]]
/** Metals whose charge has to be said. */
const SAID: readonly (readonly [string, string, number, string])[] = [['Fe', 'iron', 2, 'II'], ['Fe', 'iron', 3, 'III'], ['Cu', 'copper', 1, 'I'], ['Cu', 'copper', 2, 'II']]
const GROUPS: readonly (readonly [string, string, number])[] = [['OH', 'hydroxide', 1], ['SO4', 'sulfate', 2], ['PO4', 'phosphate', 3]]
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** The smallest numbers that cancel. */
const cancel = (p: number, m: number): [number, number] => { const g = gcd(p, m); return [m / g, p / g] }
const write = (a: string, x: number, b: string, y: number) => `${a}${x > 1 ? x : ''}${y > 1 && /[A-Z].*[A-Z]/.test(b) ? `(${b})` : b}${y > 1 ? y : ''}`
const even1 = (x: number, p: number, y: number, m: number) => (x === 1 && y === 1 ? `One ${p}+ and one ${m}− cancel` : `${x} × ${p}+ and ${y} × ${m}− cancel`)
/** Wrong ways someone would put the numbers. */
const muddled = (a: string, x: number, b: string, y: number, p: number, m: number): (readonly [string, string])[] => {
  const right = write(a, x, b, y), out: (readonly [string, string])[] = [
    [write(a, y, b, x), 'Those are the right numbers, the wrong way around. Count the charges.'], [write(a, p, b, m), 'Those are the charges. The numbers say how many of each it takes to cancel them.'], [write(a, 1, b, 1), `Then it’s ${p}+ with ${m}−, and that doesn’t cancel.`], [write(a, m, b, p), 'That cancels, but smaller numbers do too.'], [`${a}${x > 1 ? x : ''}${b}${y > 1 ? y : ''}`, `The ${y} is for the whole group, so put brackets around it.`],
  ]
  return out.filter(([f], i) => f !== right && out.findIndex(([g]) => g === f) === i).flatMap(([f, w]) => [[f, w] as const, ...(low(f) === f ? [] : [[low(f), w] as const])])
}
const typed = (f: string) => (low(f) === f ? [f] : [low(f), f])

/** Real reactions, balanced. */
export const REACTIONS: readonly Reaction[] = [
  '2 H2 + O2 > 2 H2O', 'N2 + 3 H2 > 2 NH3', '4 Fe + 3 O2 > 2 Fe2O3', '2 Mg + O2 > 2 MgO', '4 Al + 3 O2 > 2 Al2O3', '2 Na + Cl2 > 2 NaCl', 'CH4 + 2 O2 > CO2 + 2 H2O', 'C3H8 + 5 O2 > 3 CO2 + 4 H2O', '2 H2O2 > 2 H2O + O2', 'Fe2O3 + 3 CO > 2 Fe + 3 CO2', 'Zn + 2 HCl > ZnCl2 + H2',
  'CaCO3 + 2 HCl > CaCl2 + H2O + CO2', '2 NaHCO3 > Na2CO3 + H2O + CO2', '6 CO2 + 6 H2O > C6H12O6 + 6 O2', 'C6H12O6 > 2 C2H5OH + 2 CO2', '3 CuCl2 + 2 Al > 2 AlCl3 + 3 Cu', '2 AgNO3 + Cu > Cu(NO3)2 + 2 Ag', 'Mg(OH)2 + 2 HCl > MgCl2 + 2 H2O', '2 CO + O2 > 2 CO2', '2 CO + 2 NO > N2 + 2 CO2', 'C2H5OH + 3 O2 > 2 CO2 + 3 H2O', '4 NH3 + 5 O2 > 4 NO + 6 H2O',
].map(reaction)
const numbers = ([l, r]: Reaction) => [...l, ...r].map(([n]) => n)
const total = (s: Side) => { const out: Record<string, number> = {}; for (const [n, f] of s) for (const [el, k] of Object.entries(atomsOf(f))) out[el] = (out[el] ?? 0) + n * k; return out }
const even = ([l, r]: Reaction) => { const a = total(l), b = total(r); return Object.keys(a).every((el) => a[el] === b[el]) }
const spoil = (x: Reaction, r: Rng): Reaction => {
  for (;;) {
    const at = r.int(0, numbers(x).length - 1), by = r.pick([-1, 1]); let i = 0
    const side = (s: Side): Side => s.map(([n, f]) => [i++ === at ? n + by : n, f] as const), out: Reaction = [side(x[0]), side(x[1])]
    if (numbers(out).every((n) => n > 0) && !even(out)) return out
  }
}
/** The first element whose count is off, in words. */
const off = ([l, r]: Reaction): string => { const a = total(l), b = total(r), el = Object.keys(a).find((k) => a[k] !== b[k])!; return `Count the ${NAME[el]}: ${a[el]} on the left and ${b[el] ?? 0} on the right.` }

const PATTERNS = ['Two things join into one', 'One thing breaks up', 'One element takes another’s place', 'Two pairs swap partners'] as const
const SORTS: readonly (readonly [string, number])[] = [
  ['N2 + 3 H2 > 2 NH3', 0], ['CaO + H2O > Ca(OH)2', 0], ['2 Na + Cl2 > 2 NaCl', 0], ['SO3 + H2O > H2SO4', 0], ['2 H2O2 > 2 H2O + O2', 1], ['CaCO3 > CaO + CO2', 1], ['2 NaHCO3 > Na2CO3 + H2O + CO2', 1], ['2 H2O > 2 H2 + O2', 1], ['Zn + 2 HCl > ZnCl2 + H2', 2], ['2 AgNO3 + Cu > Cu(NO3)2 + 2 Ag', 2], ['Fe + CuSO4 > FeSO4 + Cu', 2], ['Mg + CuCl2 > MgCl2 + Cu', 2],
  ['AgNO3 + KCl > AgCl + KNO3', 3], ['NaOH + HCl > NaCl + H2O', 3], ['BaCl2 + Na2SO4 > BaSO4 + 2 NaCl', 3], ['CaCl2 + Na2CO3 > CaCO3 + 2 NaCl', 3],
]
const PATTERN_WHY = ['There’s one thing on the right and more than one on the left.', 'There’s one thing on the left and more than one on the right.', 'A lone element goes in, and another lone element comes out.', 'Nothing here is a lone element. Two compounds trade parts.']
/** What each pattern would look like, for someone who took it by mistake. */
const PATTERN_NOT = ['That would leave just one thing on the right.', 'That would start from just one thing on the left.', 'That takes a lone element going in, and another lone one coming out.', 'That takes two compounds going in, and two coming out.']
/** Swaps with one thing hidden: what it is, and its place on the right. */
const HIDDEN: readonly (readonly [string, string])[] = [['AgNO3 + KCl > KNO3 + ?', 'AgCl'], ['NaOH + HCl > H2O + ?', 'NaCl'], ['BaCl2 + Na2SO4 > 2 NaCl + ?', 'BaSO4'], ['CaCl2 + Na2CO3 > 2 NaCl + ?', 'CaCO3'], ['KOH + HBr > H2O + ?', 'KBr'], ['Fe + CuSO4 > Cu + ?', 'FeSO4'], ['Mg + CuCl2 > Cu + ?', 'MgCl2'], ['Zn + 2 HCl > H2 + ?', 'ZnCl2'], ['CaCO3 > CO2 + ?', 'CaO'], ['Mg(OH)2 + 2 HCl > 2 H2O + ?', 'MgCl2'], ['CaO + H2O > ?', 'Ca(OH)2'], ['2 NaHCO3 > H2O + CO2 + ?', 'Na2CO3']]

export const WRITING: Unit = { title: 'Writing it down', skills: [
  skill({
    id: 'sci.chem.formulas', title: 'Reading a formula', facts: 'names co own',
    idea: 'A formula is a count. In H₂O, the small 2 says two hydrogens, and no number means one. A small number after a bracket counts everything inside it, so Ca(OH)₂ has two oxygens and two hydrogens. A big number in front counts the whole thing: 3 H₂O is three waters, with six hydrogens. Names of nonmetal pairs count too. Di is two and tri is three, so carbon dioxide is CO₂.',
    hint: 'Small number: what’s right before it. Bracket: all of what’s inside. Big number in front: the whole thing.',
    example: `| 2 Al₂(SO₄)₃ | In one | In two
| Aluminum | 2 | 4
| Sulfur | 1 × 3 = 3 | 6
| Oxygen | 4 × 3 = 12 | 24
> The 3 outside the bracket multiplies both the sulfur and the oxygen.
> The big 2 multiplies everything.`,
    make: {
      number: [
        ['atoms', (r) => { const [f, what] = r.pick(FORMULAS), n = r.int(1, 5), all = atomsOf(f), el = r.pick(Object.keys(all)); const last = [...f.matchAll(new RegExp(`${el}(?![a-z])(\\d*)`, 'g'))].reduce((s, m) => s + Number(m[1] || 1), 0); return { scene: { text: [`${n > 1 ? `${n} ` : ''}${low(f)} (${what})`] }, ask: `How many ${NAME[el]} atoms is that?`, num: count(n * all[el], 'atoms'), slips: n > 1 && n * last === all[el] ? [[all[el], `Two numbers count here: the one after the bracket, for everything inside it, and the ${n} in front, for the whole thing.`]] : [...(n > 1 ? [[all[el], `That’s in one. The ${n} in front counts the whole thing.`] as const] : []), ...(last !== all[el] ? [[n * last, 'The number after the bracket counts everything inside it.'] as const] : [])], why: `${all[el]} in each${n > 1 ? `, times ${n}, is ${n * all[el]}` : ''}.` } }],
        ['all', (r) => { const [f, what] = r.pick(FORMULAS), all = atomsOf(f), sum = Object.values(all).reduce((a, b) => a + b, 0); return { scene: { text: [`${low(f)} (${what})`] }, ask: 'How many atoms does it have in all?', num: count(sum, 'atoms'), slips: [[Object.keys(all).length, 'That’s how many different elements.']], why: `${Object.entries(all).map(([el, n]) => `${n} ${NAME[el]}`).join(', ')}: ${sum} in all.` } }],
      ],
      word: [['named', (r) => { const [name, f, wrong] = r.pick(PREFIX); return { scene: { text: [COUNT_WORDS] }, ask: `Write the formula of ${name}. Type small numbers as ordinary ones, like H2O.`, words: typed(f), slips: wrong.flatMap((w) => typed(w).map((x) => [x, 'Check which element the count belongs to, and what it says.'] as const)), why: `${cap(name)}: ${Object.entries(atomsOf(f)).map(([el, n]) => `${n} ${NAME[el]}`).join(' and ')}, so ${low(f)}.` } }]],
    },
    items: `
@all pair co names
? CO and CO₂ differ by one small number. What’s true of them?
= One has twice as much oxygen for each carbon
= One is a poison you can’t smell, and the other is in every breath you let out
- One is just a weaker kind of the other ~ They’re two substances. In the body they do quite different things.
- One has more carbon atoms in it ~ Each has one.
> Change the count and you’ve changed the substance. That’s why the small numbers matter.
@sure front own
? 2 CO₂ and C₂O₄ mean the same thing.
= false
> The atoms add up the same. But 2 CO₂ is two separate molecules, and C₂O₄ would be a single big one.
@wrong rows own
| Formula | Oxygen atoms
| 3 H₂O | 3
| 2 CO₂ | 4
| Mg(OH)₂ | 1
| 2 Fe₂O₃ | 6
? Which row is wrong?
- 3 H₂O ~ Three waters with one each.
- 2 CO₂ ~ Two molecules with two each.
= Mg(OH)₂
- 2 Fe₂O₃ ~ Two with three each.
> The 2 outside counts everything in the bracket, so there are two oxygens and two hydrogens.`,
  }),
  skill({
    id: 'sci.chem.names', title: 'From charges to formulas', facts: 'names own',
    idea: 'A compound made of ions has no charge overall, so the pluses and minuses have to cancel. Magnesium is 2+ and chloride is 1−, so each magnesium needs two chlorides: MgCl₂. Aluminum is 3+ and oxide is 2−. Two aluminums make 6+ and three oxides make 6−: Al₂O₃. In the name the metal comes first, and the other one ends in -ide. Iron can be 2+ or 3+, so the name says which: iron(III).',
    hint: 'Take as many of each as it takes for the pluses and minuses to cancel.',
    example: `| Ions | It takes | Formula
| Na⁺ and O²⁻ | two of the first | Na₂O
| Ca²⁺ and O²⁻ | one of each | CaO
| Al³⁺ and S²⁻ | two and three | Al₂S₃
> Use the smallest numbers that cancel.
> For Al and S: 2 × 3+ is 6+, and 3 × 2− is 6−.`,
    make: {
      word: [
        ['formula', (r) => { const [a, an, p] = r.pick(PLUS), [b, bn, m] = r.pick(MINUS), [x, y] = cancel(p, m); return { scene: { text: [`${cap(an)} ions are ${p}+ and ${bn} ions are ${m}−.`] }, ask: `Write the formula of ${an} ${bn}. Type small numbers as ordinary ones, like H2O.`, words: typed(write(a, x, b, y)), slips: muddled(a, x, b, y, p, m), why: `${even1(x, p, y, m)}, so it’s ${low(write(a, x, b, y))}.`, look: 'How many of each make the pluses equal the minuses?' } }],
        ['group', (r) => { const [a, an, p] = r.pick(PLUS.filter(([, , c]) => c > 1)), [b, bn, m] = r.pick(GROUPS), [x, y] = cancel(p, m); return { scene: { text: [`Some ions are groups that stay together. ${cap(bn)} is ${low(b)}, and the whole group is ${m}−. ${cap(an)} is ${p}+.`] }, ask: `Write the formula of ${an} ${bn}. If it takes more than one of the group, put it in brackets, like Cu(NO3)2.`, words: typed(write(a, x, b, y)), slips: muddled(a, x, b, y, p, m), why: `${even1(x, p, y, m)}, so it’s ${low(write(a, x, b, y))}.` } }],
        ['roman', (r) => { const [a, an, p, roman] = r.pick(SAID), [b, bn, m] = r.pick([['O', 'oxide', 2], ['Cl', 'chloride', 1]] as const), [x, y] = cancel(p, m); return { scene: { text: [`The Roman numeral says the metal’s charge. ${cap(bn)} is ${m}−.`] }, ask: `Write the formula of ${an}(${roman}) ${bn}. Type small numbers as ordinary ones, like H2O.`, words: typed(write(a, x, b, y)), slips: muddled(a, x, b, y, p, m), why: `${roman} means ${p}+. ${even1(x, p, y, m)}: ${low(write(a, x, b, y))}.` } }],
      ],
      number: [
        ['back', (r) => { const [a, an, p] = r.pick([['Fe', 'iron', 2], ['Fe', 'iron', 3], ['Cu', 'copper', 1], ['Cu', 'copper', 2], ['Sn', 'tin', 4], ['Pb', 'lead', 2], ['Pb', 'lead', 4], ['Cr', 'chromium', 3], ['Ti', 'titanium', 4], ['Mn', 'manganese', 4]] as const), [x, y] = cancel(p, 2); return { scene: { text: [`Each oxide ion is 2−. You find a compound with the formula ${low(write(a, x, 'O', y))}.`] }, ask: `What’s the charge on each ${an}? Type the number, without the plus.`, num: count(p), slips: 2 * y === x ? [[x, `That’s how many there are, and it’s also what they have together. Share it out.`]] : [[2 * y, `That’s what the ${x} of them have together. Share it out.`], [x, 'That’s how many there are, not the charge on each.']], why: `${y} ${y === 1 ? 'oxide makes' : 'oxides make'} ${2 * y}−, so the ${an} makes ${2 * y}+${x > 1 ? `, shared by ${x}: ${p}+ each` : ' on its own'}.` } }],
        ['pieces', (r) => { const [, an, p] = r.pick(PLUS), [, bn, m] = r.pick([...MINUS, ...GROUPS]), [x, y] = cancel(p, m), k = r.int(1, 6) * x; return { scene: { text: [`${cap(an)} ions are ${p}+ and ${bn} ions are ${m}−. A crystal of ${an} ${bn} has no charge overall.`] }, ask: `It has ${k * 100} ${an} ions. How many ${bn} ions does it have?`, num: count(k * 100 * p / m, 'ions'), slips: [[k * 100, 'Then the charges wouldn’t cancel.'], ...(Number.isInteger(k * 100 * m / p) ? [[k * 100 * m / p, 'Turn it around: the ones with less charge have to be more in number.'] as const] : [])], why: `${k * 100} × ${p}+ is ${k * 100 * p}+. ${y > x ? 'More' : y < x ? 'Fewer' : 'As many'} ${bn} ions cancel it: ${k * 100 * p} ÷ ${m} = ${k * 100 * p / m}.` } }],
      ],
    },
    items: `
@wrong rows names
| Name | Formula
| Sodium chloride | NaCl
| Calcium oxide | CaO
| Aluminum chloride | AlCl₂
| Potassium sulfide | K₂S
? Which row is wrong?
- Sodium chloride ~ 1+ and 1− cancel.
- Calcium oxide ~ 2+ and 2− cancel.
= Aluminum chloride
- Potassium sulfide ~ Two of 1+ cancel 2−.
> Aluminum is 3+ and chloride is 1−, so it takes three: AlCl₃.
@wrong name names
| Formula | Name
| MgBr₂ | magnesium dibromide
| CO₂ | carbon dioxide
| FeCl₃ | iron(III) chloride
| Na₂O | sodium oxide
? One name isn’t how chemists write it. Which?
= MgBr₂
- CO₂ ~ Two nonmetals, so the name counts.
- FeCl₃ ~ Three chlorides make 3−, so this iron is 3+.
- Na₂O ~ Sodium is always 1+ here, so nothing needs saying.
> With a metal like magnesium the charges already say how many. It’s magnesium bromide.
@sure iii names
? The III in iron(III) oxide says there are three irons in the formula.
= false
> It’s the charge on each iron: 3+. The formula is Fe₂O₃, with two irons.`,
  }),
  skill({
    id: 'sci.chem.balance', title: 'Balancing equations', facts: 'conserve own',
    idea: 'A reaction only rearranges atoms. None appear and none vanish. So both sides of an equation need the same count of each element. You get there with the big numbers in front. Leave the small ones alone, since turning H₂O into H₂O₂ makes it another substance. Start with an element that shows up in one place on each side, save anything that’s on its own for last, and count again at the end.',
    hint: 'Count each element on both sides, and change only the big numbers in front.',
    example: `| | Left | Right
| CH₄ + O₂ → CO₂ + H₂O | 4 H, 2 O | 2 H, 3 O
| CH₄ + O₂ → CO₂ + 2 H₂O | 4 H, 2 O | 4 H, 4 O
| CH₄ + 2 O₂ → CO₂ + 2 H₂O | 4 H, 4 O | 4 H, 4 O
> Carbon was fine from the start: one on each side.
> Hydrogen next. Oxygen is on its own on the left, so it’s easy to fix last.`,
    make: {
      number: [
        ['blank', (r) => { const x = r.pick(REACTIONS), ns = numbers(x), at = r.int(0, ns.length - 1); return { scene: { text: [shown(x, (n, i) => (i === at ? '__' : n === 1 ? '' : String(n)))] }, ask: 'What number goes in the blank to balance it?', num: count(ns[at]), why: `With ${ns[at]} there, the atoms match: ${Object.entries(total(x[0])).map(([el, n]) => `${n} ${NAME[el]}`).join(', ')} on each side.`, look: 'Pick an element in the blank’s formula, and count it on the other side.' } }],
        ['count', (r) => { const x = r.pick(REACTIONS), t = total(x[0]), el = r.pick(Object.keys(t)); return { scene: { text: [`This one is balanced: ${shown(x)}`] }, ask: `How many ${NAME[el]} atoms are on each side?`, num: count(t[el], 'atoms'), slips: x[0].filter(([, f]) => atomsOf(f)[el]).slice(0, 1).map(([, f]) => [atomsOf(f)[el], `That’s in one ${low(f)}. Look at the number in front, and at what else has ${NAME[el]}.`] as const), why: `Left: ${x[0].filter(([, f]) => atomsOf(f)[el]).map(([n, f]) => `${n} × ${atomsOf(f)[el]}`).join(' + ')} = ${t[el]}. The right side adds up to the same.` } }],
      ],
      word: [['balance', (r) => { const x = r.pick(REACTIONS), ns = numbers(x); return { scene: { text: [shown(x, () => '__')] }, ask: 'Balance it with the smallest whole numbers. Type them in order with spaces, 1s too, like 2 1 2.', words: [ns.join(' ')], slips: [[ns.map((n) => 2 * n).join(' '), 'That balances, but every number can be halved.'], [ns.filter((n) => n > 1).join(' '), 'Those are right as far as they go. Type the 1s too.'], [ns.map(() => 1).join(' '), 'Count each side: that isn’t even yet.']].filter(([x]) => x !== ns.join(' ')) as [string, string][], why: `${shown(x)}. That’s ${Object.entries(total(x[0])).map(([el, n]) => `${n} ${NAME[el]}`).join(', ')} on each side.`, look: 'Start with an element that’s in one place on each side.' } }]],
      all: [['which', (r) => { const four = r.shuffle(REACTIONS).slice(0, 4), n = r.int(1, 3); return { ask: 'Which of these are balanced?', options: four.map((x, i) => { if (i < n) return good(shown(x), 'Each element comes out the same on both sides.'); const y = spoil(x, r); return opt(shown(y), off(y)) }), why: 'Count one element at a time, on the left and then on the right.' } }]],
    },
    items: `
@sure ash conserve
? Catch all the ash, smoke and gas from a burning log, and together they weigh more than the log did.
= true
> Every atom of the log is still there, and oxygen from the air has joined them. The ashes are light because most of it went up the chimney.
@wrong steps conserve own
Someone balances H₂ + O₂ → H₂O.
? Which step is wrong?
- Count: 2 oxygens on the left and 1 on the right. ~ Right. That’s what’s off.
= Write H₂O₂ on the right, and oxygen matches.
- Or put a 2 in front of H₂O. Now there are 4 hydrogens on the right. ~ That works, and hydrogen comes next.
- So put a 2 in front of H₂. ~ That finishes it: 2 H₂ + O₂ → 2 H₂O.
> H₂O₂ is hydrogen peroxide. The atoms match, but it isn’t water anymore.`,
  }),
  skill({
    id: 'sci.chem.types', title: 'What kind of reaction is it?', facts: 'types signs conserve own',
    idea: 'Most reactions you’ll meet follow one of a few patterns. Two things join into one. One thing breaks up. An element takes another’s place: A + BC → AC + B. Or two pairs swap partners: AB + CD → AD + CB. A swap often happens because one of the new pairs won’t stay dissolved, so it drops out as a solid. Know the pattern and you can often guess what comes out.',
    hint: 'Count what goes in and what comes out, then look for an element on its own.',
    example: `| CaCO₃ → CaO + CO₂ | one breaks up
| Fe + CuSO₄ → FeSO₄ + Cu | iron takes copper’s place
| AgNO₃ + KCl → AgCl + KNO₃ | the pairs swap
> In the last one, two clear liquids turn cloudy. AgCl doesn’t dissolve, so it shows up as a white solid.
> The names in chemistry books are combination, decomposition, and single and double displacement.`,
    make: {
      choose: [['pattern', (r) => { const [s, k] = r.pick(SORTS); return { scene: { text: [shown(reaction(s))] }, ask: 'Which pattern is it?', options: PATTERNS.map((p, i) => (i === k ? good(p) : opt(p, PATTERN_NOT[i]))), why: PATTERN_WHY[k] } }]],
      word: [['hidden', (r) => { const [s, f] = r.pick(HIDDEN), [l, rest] = s.split(' > '), known = reaction(`${l} > ${rest.replace(/ \+ \?|\?/, '') || 'H2'}`), a = total(known[0]), b = rest === '?' ? {} : total(known[1]) as Record<string, number>, left = Object.entries(a).map(([el, n]) => [el, n - (b[el] ?? 0)] as const).filter(([, n]) => n); return { scene: { text: [`${rest === '?' ? shown(known).split(' → ')[0] : shown(known)}${rest === '?' ? ' →' : ' +'} __`] }, ask: 'One thing is missing. Which formula makes it balance? Type small numbers as ordinary ones, like H2O.', words: typed(f), why: `What’s left over is ${left.map(([el, n]) => `${n} ${NAME[el] ?? 'barium'}`).join(', ')}: ${low(f)}.`, look: 'Count what goes in, and take away what you can see coming out.' } }]],
      number: [
        ['gas', (r) => { const m = r.int(5, 60) * 2, g = Math.round(m * 4.4) / 10; return { scene: { text: [`You heat ${m} grams of limestone until no more gas comes off. The gas weighs ${g.toFixed(1)} grams.`] }, ask: 'How many grams of solid are left? Go to one decimal place.', num: count(Math.round((m - g) * 10) / 10, 'grams', 1), slips: [[Math.round((m + g) * 10) / 10, 'The gas came out of the limestone, so take it away.']], why: `Nothing is lost, only moved: ${m} − ${g.toFixed(1)} = ${(m - g).toFixed(1)}. That solid is lime, for cement.` } }],
        ['gain', (r) => { const k = r.int(4, 40), m = (k * 0.3).toFixed(1), t = (k * 0.5).toFixed(1), o = Math.round(k * 2) / 10; return { scene: { text: [`${m} grams of magnesium ribbon burns, and the white ash is caught and weighed: ${t} grams.`] }, ask: 'How many grams of oxygen joined it? Go to one decimal place.', num: count(o, 'grams', 1), slips: [[Math.round(k * 8) / 10, 'The magnesium is already in the ash.']], why: `${t} − ${m} = ${o.toFixed(1)}. It got heavier because it took oxygen from the air.` } }],
      ],
    },
    items: `
@all signs signs
? Which of these show that something new has formed?
= Two clear liquids turn cloudy with a solid when they’re mixed
= A gas bubbles up when a powder is stirred into cold vinegar
- An ice cube melts ~ It’s water before and water after.
- Sugar disappears into tea ~ Its molecules are still there, spread out. You can taste them.
> New substances, new behavior: a solid that won’t dissolve, or a gas where there was none.
@sure one-way types
? A reaction can fit only one pattern.
= false
> Zinc in acid pushes hydrogen out, which is one element taking another’s place. It also hands electrons over. The names are ways to look at it, not boxes.
@wrong rows types
| Reaction | Someone’s label
| 2 H₂O₂ → 2 H₂O + O₂ | breaks up
| Zn + 2 HCl → ZnCl₂ + H₂ | pairs swap
| 2 Na + Cl₂ → 2 NaCl | joins
| NaOH + HCl → NaCl + H₂O | pairs swap
? Which row has the wrong label?
- 2 H₂O₂ → 2 H₂O + O₂ ~ One thing in, two out.
= Zn + 2 HCl → ZnCl₂ + H₂
- 2 Na + Cl₂ → 2 NaCl ~ Two in, one out.
- NaOH + HCl → NaCl + H₂O ~ Na goes with Cl, and H with OH.
> Zinc is alone going in, and hydrogen is alone coming out. So zinc took its place.`,
  }),
] }
