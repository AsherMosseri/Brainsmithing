// Finding out, and what life is made of: a fair test, what a theory is, four
// kinds of molecule, and enzymes.

import type { Rng } from '../../../engine/rng.ts'
import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { sorted, type Asks, type Item } from '../kit.ts'

const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

// ---------- four pots ----------

const THINGS = ['light', 'water', 'soil'] as const
const LEVELS = [['sun', 'shade'], ['daily', 'weekly'], ['sand', 'clay']] as const
const differ = (a: readonly number[], b: readonly number[]): number[] => [0, 1, 2].filter((i) => a[i] !== b[i])
/** Four different pots, of which one pair alone differs in what's being tested and nothing else. */
function pots(r: Rng) {
  for (;;) {
    const want = r.int(0, 2), all = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4).map((n) => [n & 1, (n >> 1) & 1, (n >> 2) & 1])
    const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b]) => ({ a, b, off: differ(all[a], all[b]) }))
    const fair = pairs.filter((p) => p.off.length === 1 && p.off[0] === want)
    if (fair.length === 1) return { want, all, fair: fair[0], rest: r.shuffle(pairs.filter((p) => p !== fair[0])).slice(0, 3) }
  }
}
/** What's changed, what's measured, and what has to stay the same. */
const TESTS: readonly (readonly [cause: string, effect: string, changed: string, measured: string, same: readonly string[]])[] = [
  ['salt', 'how fast ice melts', 'How much salt goes on', 'How long the ice takes to melt', ['The size of the ice cubes', 'How warm the room is', 'What the ice sits on']],
  ['sleep', 'how well people remember a list', 'How long each group sleeps', 'How many words they remember', ['How long the list is', 'How long they get to study it', 'How the memory test is marked']],
  ['the kind of flour', 'how high bread rises', 'Which flour goes in', 'How tall the loaf is', ['How much yeast goes in', 'How long the dough rests', 'How hot the oven is']],
  ['the color of light', 'how fast beans grow', 'Which color of lamp is used', 'How tall the beans get', ['How much water each pot gets', 'How many hours the lamps are on', 'What kind of bean is planted']],
  ['the kind of wheel', 'how far a toy car rolls', 'Which wheels are on', 'How far it rolls', ['How steep the ramp is', 'How heavy the car is', 'What the floor is made of']],
]

// ---------- what, or why ----------

const CLAIMS: readonly Item[] = [
  ['Ice floats on water', 'what', 'It says what you’d see, and gives no reason.'],
  ['Children look more like their parents than like strangers', 'what', 'It says what you’d see. Genes would be the reason.'],
  ['Things speed up as they fall', 'what', 'It says what happens. The pull that does it isn’t in there.'],
  ['The same side of the Moon always faces us', 'what', 'It’s what anyone can see, with no reason given.'],
  ['Bread left out gets moldy', 'what', 'It says what happens, and nothing about the spores that land on it.'],
  ['The days get shorter in the fall', 'what', 'It says what happens. Earth’s tilt would be the reason.'],
  ['Many sicknesses come from germs that pass between people', 'why', 'It gives a reason why sickness spreads.'],
  ['A gas is made of tiny bits that never stop moving, and their knocks are its pressure', 'why', 'It gives a reason why a balloon pushes back.'],
  ['The continents ride on moving plates, and mountains rise where plates push together', 'why', 'It gives a reason why mountains are where they are.'],
  ['Living things share ancestors, so they share bones and genes', 'why', 'It gives a reason why they’re alike.'],
  ['Traits travel in genes, one copy from each parent, so a hidden one can come back', 'why', 'It gives a reason why a trait can skip a generation.'],
]
const WHAT_WHY: Asks = {
  what: ['Which of these only say what happens?', 'A law is this kind of thing: what happens, often as a formula. It leaves the reason open.'],
  why: ['Which of these say why something happens?', 'A theory is this kind of thing: a reason, big enough to cover many facts at once.'],
}
const NAMED: readonly (readonly [scene: string, word: 'law' | 'theory' | 'hypothesis', why: string])[] = [
  ['“My phone dies early because of that new app. If I delete it, the battery should last.”', 'hypothesis', 'It’s one small explanation, and it says how to test it.'],
  ['“My bread didn’t rise because the yeast was old. I’ll try new yeast.”', 'hypothesis', 'It’s one explanation for one loaf, waiting for its test.'],
  ['“These birds sing at dawn to keep others away. If so, they’ll sing more when a stranger lands.”', 'hypothesis', 'It’s an explanation for one kind of bird, with a test built in.'],
  ['Pull a spring twice as hard and it stretches twice as far, up to a point. A formula says how far. It doesn’t say why.', 'law', 'It says what happens, as a formula, and gives no reason.'],
  ['Squeeze a gas into half the space and its pressure doubles, if it stays as warm. A formula says so, with no reason.', 'law', 'It says what happens, as a formula, and gives no reason.'],
  ['Germs cause many sicknesses. That one explanation covers thousands of cases, and it has passed test after test.', 'theory', 'It’s a broad explanation that has held up through many tests.'],
  ['Everything is made of atoms, joined in different ways. That explains rust, steam and salt, and it has been tested for 200 years.', 'theory', 'It’s a broad explanation that has held up through many tests.'],
  ['All living things come from shared ancestors. That explains bones, fossils and DNA together, and it keeps passing tests.', 'theory', 'It’s a broad explanation that has held up through many tests.'],
]
const NOT: Readonly<Record<string, string>> = { law: 'A law says what happens, not why.', theory: 'A theory is broad, and has passed many tests already.', hypothesis: 'A hypothesis is one small explanation still waiting for its test.' }

// ---------- four kinds of molecule ----------

const STUFF: readonly Item[] = [
  ['Table sugar', 'carb', 'Sugars are the smallest carbohydrates.'], ['The starch in a potato', 'carb', 'Starch is a long chain of sugars.'], ['The cellulose in paper', 'carb', 'Cellulose is a long chain of sugars, linked another way than starch.'],
  ['An enzyme in your spit', 'protein', 'Most enzymes are proteins.'], ['Hemoglobin, which carries oxygen in blood', 'protein', 'It’s a protein, with iron held inside it.'], ['Gelatin', 'protein', 'It’s a protein, and that’s why some enzymes can cut it.'],
  ['Olive oil', 'lipid', 'Oils are lipids. They don’t mix with water.'], ['The fat in butter', 'lipid', 'Fats are lipids.'], ['The two layers of a cell’s membrane', 'lipid', 'Those layers are lipids, with proteins set into them.'],
  ['DNA', 'nucleic', 'DNA is a nucleic acid: a chain of nucleotides.'], ['Messenger RNA', 'nucleic', 'RNA is a nucleic acid: a chain of nucleotides.'], ['What a gene is made of', 'nucleic', 'A gene is a stretch of DNA.'],
]
const KIND: Asks = {
  carb: ['Which of these are carbohydrates?', 'Carbohydrates are sugars, and chains of sugars.'],
  protein: ['Which of these are proteins?', 'Proteins are chains of amino acids, folded up. They do most of the work in a cell.'],
  lipid: ['Which of these are lipids?', 'What lipids have in common is that they don’t mix with water.'],
  nucleic: ['Which of these are nucleic acids?', 'Nucleic acids are chains of nucleotides. They hold instructions and pass them on.'],
}
const FORMULAS: readonly (readonly [name: string, formula: string, atoms: Readonly<Record<string, number>>])[] = [
  ['glucose', 'C₆H₁₂O₆', { carbon: 6, hydrogen: 12, oxygen: 6 }], ['table sugar', 'C₁₂H₂₂O₁₁', { carbon: 12, hydrogen: 22, oxygen: 11 }],
  ['glycine, an amino acid,', 'C₂H₅NO₂', { carbon: 2, hydrogen: 5, nitrogen: 1, oxygen: 2 }], ['alanine, an amino acid,', 'C₃H₇NO₂', { carbon: 3, hydrogen: 7, nitrogen: 1, oxygen: 2 }],
]

export const START: Unit = { title: 'Finding out, and what life is made of', skills: [
  skill({
    id: 'sci.bio.fair-test', title: 'A fair test', facts: 'fair trial',
    idea: 'You feed a plant something and it grows. Would it have grown anyway? To know, you need another plant that’s treated just the same, except for that one thing. That’s the control. Change two things at once and you can’t tell which one did it. And one plant can be lucky. So use many, let chance decide which ones get what, and measure them all the same way.',
    hint: 'Change one thing, keep the rest the same, and compare with a group that didn’t get it.',
    example: `| | Group A | Group B
| Plants | 20 | 20
| Light | window | window
| Water | 50 mL a day | 50 mL a day
| Plant food | yes | no
> Only the food differs. So if the heights differ, food is the likely reason.
> Group B is the control. Without it there’s nothing to compare with.`,
    make: {
      choose: [['pots', (r) => {
        const { want, all, fair, rest } = pots(r), name = ({ a, b }: { a: number; b: number }) => `Pots ${a + 1} and ${b + 1}`
        return { scene: { rows: [['Pot', 'Light', 'Water', 'Soil'], ...all.map((p, i) => [String(i + 1), ...p.map((v, k) => LEVELS[k][v])])] }, ask: `Which two pots would you compare, to see what ${THINGS[want]} does?`, options: [good(name(fair)), ...rest.map((x) => opt(name(x), x.off.includes(want) ? `Those differ in ${list(x.off.map((i) => THINGS[i]))}. You couldn’t tell which one did it.` : `Those have the same ${THINGS[want]}.`))], why: `${name(fair)} differ in ${THINGS[want]} and in nothing else.`, look: 'Read two rows side by side, and count what’s different.' }
      }]],
      all: [['same', (r) => { const [cause, effect, changed, measured, same] = r.pick(TESTS), keep = r.shuffle(same).slice(0, r.int(2, 3)); return { scene: { text: [`You want to find out whether ${cause} changes ${effect}.`] }, ask: 'Which of these should be the same for every group?', options: [...keep.map((x) => good(x, 'If it differed, you couldn’t tell which thing made the difference.')), opt(changed, 'That’s the one thing you change on purpose.'), opt(measured, 'That’s what you measure. It has to be free to come out as it will.')], why: 'One thing changes on purpose, one gets measured, and all the rest stays put.' } }]],
      number: [
        ['extra', (r) => { const n = 4, plain = r.int(9, 16), more = r.int(2, 8), spread = (mid: number) => { const a = r.int(1, 3), b = r.int(0, 2); return r.shuffle([mid - a, mid + a, mid - b, mid + b]) }, fed = spread(plain + more), un = spread(plain); return { scene: { text: ['How much each plant grew in four weeks:'], rows: [['With plant food', `${fed.join(', ')} cm`], ['Without it', `${un.join(', ')} cm`]] }, ask: 'On average, how many more centimeters did the plants with food grow?', num: count(more, 'cm'), slips: [[plain + more, 'That’s how much they grew. Take off what plants grow without the food.'], [more * n, 'That’s the difference between the totals. Go by the average plant.']], why: `With food the average is ${plain + more} cm, and without it ${plain} cm. The food gets credit for ${more} cm, not for all of it.`, look: 'Add each row up and divide by 4. Then compare the two.' } }],
        ['points', (r) => { const n = r.pick([20, 25, 40, 50]), step = 100 / n, a = r.int(6, 9) * n / 10, b = r.int(2, 5) * n / 10, x = Math.round(a), y = Math.round(b); return { scene: { text: [`Does a day of soaking help seeds sprout? Each group had ${n} seeds.`], rows: [['Soaked', `${x} sprouted`], ['Dry', `${y} sprouted`]] }, ask: 'How many percentage points higher is the share of soaked seeds that sprouted?', num: count((x - y) * step, 'points'), slips: [[x * step, 'That’s the share of soaked seeds that sprouted. Take off the share that sprouted dry.'], [x - y, `That’s how many more seeds. Turn it into a share of ${n}.`]], why: `${x} of ${n} is ${num(x * step)}%, and ${y} of ${n} is ${num(y * step)}%. The gap is ${num((x - y) * step)} points.` } }],
      ],
    },
    items: `
@wrong window fair
A student’s report on plant food.
? Which line spoils the test?
- Each group had 20 plants. ~ That’s good: the same number, and plenty of them.
- They were bean plants from one packet. ~ That’s good. It keeps the kind of plant the same.
= The fed ones stood in the window, the others by the door.
- Each plant was measured after 30 days. ~ That’s good: the same wait for each of them.
> Now light differs as well as food. If the fed plants win, nobody can say which one did it.
@sure two-plants fair
? If one plant gets food and one doesn’t, and the fed one grows taller, that shows the food works.
= false
> No two plants are quite alike, and the fed one may have come from a better seed. With twenty in each group, luck mostly evens out.
@all pill trial
A new headache pill is tested. By chance, half the people get it. The rest get a pill that looks the same and does nothing.
? What does the second group help you see?
= How many would have felt better anyway
= What just taking a pill does
- How the new pill compares with aspirin ~ Nobody here got aspirin.
- Whether the new pill costs too much ~ That’s a fair question, and no group of patients answers it.
> A headache often goes away by itself. What counts is how much better the first group did than the second.
@predict hopeful trial
The person measuring the plants knows which ones got the food, and hopes it works.
? What’s likely to happen?
= Close calls lean toward the food
- The readings get more exact ~ Caring isn’t the same as seeing straight.
- Nothing, since a ruler is a ruler ~ A plant bends, and someone has to say where the top is.
< When a leaf ends between 14 and 15, a hopeful eye reads 15.
> So the one who measures shouldn’t know which group is which. It’s called a blind test.
@order steps fair
? Put the steps of a fair test in order.
+ Ask a question that a test could answer
+ Split the plants into two groups by chance
+ Give one group the food, and treat them alike otherwise
+ Measure both groups in the same way
+ Compare the two, and say how sure you can be
> The groups come before the food. If you fed the best-looking ones, they’d have won anyway.`,
  }),
  skill({
    id: 'sci.bio.theory', title: '“Just a theory”', facts: 'theory mendel evo-myths',
    idea: 'In everyday talk, a theory is a guess. In science it’s close to the opposite: a broad explanation that ties many facts together and has held up through many tests. A law says what happens, often as a formula. A theory says why. They’re two different jobs, so a theory never grows up into a law. A hypothesis is a smaller explanation, still waiting for its test.',
    hint: 'A law: what happens. A theory: why. A hypothesis: one small explanation to test.',
    example: `| Seen | A trait can skip a generation, then come back
| A pattern, or law | In Mendel’s peas, it came back in about 1 out of 4
| A theory | Traits travel in genes, one copy from each parent
> The pattern lets you predict without knowing why.
> The theory tells you why it’s 1 in 4, and it works for cats and people as well.`,
    make: {
      all: [['what-why', sorted(CLAIMS, WHAT_WHY)]],
      word: [['name', (r) => { const [scene, word, why] = r.pick(NAMED); return { scene: { text: [scene] }, ask: 'What would a scientist call this: a law, a theory or a hypothesis?', words: [word], slips: ['law', 'theory', 'hypothesis'].filter((w) => w !== word).map((w) => [w, NOT[w]] as const), why } }]],
      number: [['foretell', (r) => { const n = r.int(3, 40) * 20; return { scene: { text: ['A pattern from the 1860s: cross purebred smooth peas with wrinkled ones, then cross their offspring with each other, and about 1 pea in 4 is wrinkled.'] }, ask: `Out of ${num(n)} such peas, about how many would you expect to be wrinkled?`, num: count(n / 4, 'peas'), slips: [[n * 3 / 4, 'That’s how many you’d expect to be smooth.'], [Math.round(n / 3), 'It’s 1 in 4 of them all: 3 smooth for each wrinkled one.']], why: `${num(n)} ÷ 4 = ${num(n / 4)}. You didn’t need to know why it’s 1 in 4. That’s what a law can do, and why people wanted more.` } }]],
    },
    items: `
@wrong ladder theory
? Which line has it wrong?
- A theory can be changed when new evidence comes in. ~ True. That’s a strength of it.
= With enough evidence, a theory turns into a law.
- A law can be a formula with no reason given. ~ True. Many of them are.
- A theory covers more ground than a hypothesis. ~ True. That’s the main difference between the two.
> A law and a theory answer different questions, what and why. No amount of evidence turns one into the other.
@sure only evo-myths
? “Evolution is only a theory” means scientists are still guessing about it.
= false
> In science the word means a broad explanation that has passed many tests. Germs and atoms are “only theories” in just the same way.
@all testable theory
? Which of these could no test ever count against?
- Beans grow faster under blue light than under red ~ Grow some under each, and it could turn out wrong.
- Dogs can hear sounds that people can’t ~ Play some, and watch the dog. It could turn out wrong.
= A cat that leaves no trace of any kind lives here
- Seeds sprout sooner if they’re soaked first ~ Soak half of them, and it could turn out wrong.
> If nothing you could ever see would count against an idea, it isn’t one that science can use.
@predict misfit theory
One careful result, seen three times, doesn’t fit a theory that has passed thousands of tests.
? What do scientists do next, most of the time?
= Look for a mistake, and then for a gap in the theory
- Drop the theory, and start on a new one the same week ~ Thousands of results still need explaining, and it explains them.
- Leave the result out, since the theory has done so well ~ That does happen, and it’s how you miss something new.
< First they check the instruments. If the result stands, the theory gets mended, or a better one takes its place.
> A theory isn’t sacred, and it isn’t made of glass either.
@order idea theory
? Put these in order, from a puzzle to an answer.
+ Notice something odd
+ Come up with an explanation
+ Work out what you’d see if it were right
+ Look, and compare that with what you expected
+ Keep the idea, mend it or drop it
> Saying what you expect before you look is what keeps you honest.`,
  }),
  skill({
    id: 'sci.bio.molecules', title: 'What you’re made of', facts: 'molecules fat-water cellulose sizes hemoglobin',
    idea: 'Take away the water, and most of what’s left of you is four kinds of molecule. Carbohydrates, like sugar and starch, are quick fuel. Lipids, like fats and oils, store energy, and since they don’t mix with water they make good membranes for cells. Proteins do most of the work. Nucleic acids, DNA and RNA, hold the instructions. Many of these are long chains of small units, so a few units can spell out a huge number of things.',
    hint: 'Sugars make carbohydrates, amino acids make proteins, nucleotides make DNA. Lipids don’t mix with water.',
    example: `| Kind | Built from | Found in
| Carbohydrate | sugars | bread, wood
| Protein | amino acids | muscle, enzymes
| Nucleic acid | nucleotides | DNA, RNA
| Lipid | often fatty acids | oil, membranes
> Starch and wood fiber are both chains of one sugar, glucose. The links differ, and your enzymes can cut only one of them.
> That’s why a potato is food for you, and a stick isn’t.`,
    make: {
      all: [['which', sorted(STUFF, KIND)]],
      number: [
        ['atoms', (r) => { const [name, formula, has] = r.pick(FORMULAS), k = r.int(1, 5), of = r.pick(Object.keys(has)); return { scene: { text: [`One molecule of ${name} is ${formula}.`] }, ask: `How many ${of} atoms are in ${k === 1 ? 'one molecule' : `${k} molecules`} of it?`, num: count(has[of] * k, 'atoms'), slips: [[Object.values(has).reduce((a, b) => a + b) * k, `That’s every atom. Count only the ${of}.`], ...(k > 1 ? [[has[of], `That’s for one molecule, and there are ${k}.`] as const] : [])], why: `The small number after a letter counts that atom, and no number means 1.${k > 1 ? ` ${has[of]} × ${k} = ${has[of] * k}.` : ` Here it’s ${has[of]}.`}`, look: 'C is carbon, H is hydrogen, O is oxygen, N is nitrogen.' } }],
        ['chains', (r) => { const dna = r.bool(), kinds = dna ? 4 : 20, n = dna ? r.int(2, 6) : r.int(2, 3), unit = dna ? 'letters of DNA' : 'amino acids'; return { scene: { text: [`There are ${kinds} kinds of ${dna ? 'letter in DNA' : 'amino acid'}. In a chain, each place can hold any of them.`] }, ask: `How many different chains of ${n} ${unit} are there?`, num: count(kinds ** n), slips: [[kinds * n, `Every choice for one place goes with every choice for the next, so multiply ${kinds} by itself.`]], why: `${Array.from({ length: n }, () => kinds).join(' × ')} = ${num(kinds ** n)}. ${dna ? 'A gene is often thousands of letters long.' : 'Many proteins are hundreds long.'}` } }],
        ['links', (r) => { const n = r.int(3, 60) * 5, [what, chain] = r.pick([['amino acids', 'protein'], ['sugars', 'starch']] as const); return { scene: { text: [`Each time two ${what} are joined, one water molecule comes off.`] }, ask: `How many water molecules come off when ${n} ${what} are joined into one straight chain of ${chain}?`, num: count(n - 1), slips: [[n, 'Count the joins, not the pieces. Two pieces have one join.']], why: `${n} pieces in a row have ${n - 1} joins. Digesting it runs the other way: one water goes in for each link that’s cut.` } }],
      ],
    },
    items: `
@wrong labels molecules
? Which line is wrong?
- Olive oil is a lipid. ~ Right. It won’t mix with water.
= An enzyme is a kind of sugar.
- Table sugar is a carbohydrate. ~ Right. So is starch, which is sugars in a chain.
- DNA is a nucleic acid. ~ Right. That’s the NA in its name.
> Most enzymes are proteins: chains of amino acids, folded into a shape.
@sure paper cellulose
? Paper and pasta are mostly built from the same small sugar.
= true
> Both are chains of glucose. In paper the links are a kind that people can’t digest, so it goes through as fiber.
@predict dressing fat-water
You shake oil and vinegar, which is mostly water, and leave it on the table.
? What do you see in ten minutes?
= Two layers, with the oil on top
- One even liquid ~ Shaking only breaks the oil into drops. Nothing makes it stay mixed.
- Two layers, with the oil below ~ Oil is lighter than water for its size.
< The drops of oil find each other again, and rise.
> Oil and water keep apart. A cell’s membrane uses exactly that: it’s made of lipids, with water on both sides.
@order small-big sizes molecules hemoglobin
? Put these in order, from smallest to biggest.
+ A water molecule
+ A glucose molecule
+ A hemoglobin molecule
+ A bacterium
+ A red blood cell
> Hemoglobin is four long chains of amino acids, folded up together, and a red blood cell is packed with it.`,
  }),
  skill({
    id: 'sci.bio.enzymes', title: 'Enzymes', facts: 'enzyme catalase pineapple lactase denature',
    idea: 'An enzyme makes one kind of reaction go fast. Most are proteins. Each has a pocket that fits certain molecules, a bit like a lock and its key, and it comes out unchanged, ready for the next. Catalase, which your cells have, can do millions a second. The shape is what makes it work, so heat that ruins the shape ruins the enzyme. Warming one up speeds it along until then. Cold only slows it down.',
    hint: 'The shape does the work. Cold slows it down. Too much heat ruins the shape.',
    example: `| Fresh pineapple in gelatin | never sets
| Canned pineapple in gelatin | sets
> Gelatin sets when its protein strands hold on to water in a net. An enzyme in pineapple cuts the strands up.
> Canning heats the fruit, and that ruins the enzyme.`,
    make: {
      predict: [['back', (r) => { const hot = r.bool(), t = hot ? r.int(14, 20) * 5 : r.int(1, 8), min = r.pick([10, 15, 20, 30]); return { scene: { text: [`This enzyme works best at 37 °C, and loses its shape above 60 °C. You keep it at ${t} °C for ${min} minutes. Then you bring it back to 37 °C.`] }, ask: 'What does it do now?', options: [opt('It works about as well as before', 'At that heat it lost its shape, and cooling doesn’t fold it back.'), opt('It does hardly anything', 'Cold slows an enzyme down and leaves its shape alone.'), opt('It works faster than it did', 'Nothing here gave it a better shape.')].map((o, i) => (i === (hot ? 1 : 0) ? good(o.text) : o)), then: hot ? 'Hardly anything. The chain has come undone, and the pocket is gone.' : 'It picks up where it left off.', why: hot ? 'It’s the same with an egg: once it’s cooked, cooling it changes nothing.' : 'That’s why food keeps in a fridge and spoils again once it’s out: the enzymes in it, and in the germs, were only slowed.' } }]],
      number: [
        ['turns', (r) => { const per = r.pick([40, 100, 250, 600, 1000]), min = r.int(2, 9); return { scene: { text: [`One molecule of an enzyme handles ${num(per)} molecules a second.`] }, ask: `How many can that one enzyme handle in ${min} minutes?`, num: count(per * 60 * min), slips: [[per * min, `That’s for ${min} seconds. A minute has 60 of them.`], [per * 60, `That’s for one minute, and there are ${min}.`]], why: `${num(per)} × 60 × ${min} = ${num(per * 60 * min)}. It comes out of each one unchanged, so a cell needs very little of it.` } }],
        ['best', (r) => { const top = r.int(2, 4), start = r.pick([10, 15]), temps = Array.from({ length: 6 }, (_, i) => start + i * 10), peak = r.int(38, 60), rate = temps.map((_, i) => (i <= top ? Math.round(peak * (0.25 + 0.75 * i / top)) : i === top + 1 ? r.int(4, 9) : 0)); return { scene: { text: ['An enzyme makes oxygen bubbles. This is how many it made in a minute.'], rows: [['Temperature', 'Bubbles'], ...temps.map((t, i) => [`${t} °C`, String(rate[i])])] }, ask: 'Which of these temperatures suits it best, in °C?', num: count(temps[top], '°C'), slips: [[temps[5], 'Hottest isn’t best: it makes nothing there.'], [peak, 'That’s the number of bubbles. Give the temperature.']], why: `It speeds up as it’s warmed, as far as ${temps[top]} °C. Ten degrees more and it falls apart.` } }],
      ],
    },
    items: `
@all milk lactase
An enzyme called lactase cuts the sugar in milk, so your gut can take it in. In about two people out of three, the body makes less of it after early childhood.
? Which of these fit with that?
= Babies can live on milk
= Many adults feel sick after a big glass of milk
- Adults who have no trouble with milk trained their bodies to make the enzyme ~ It’s in their DNA: a change near the gene keeps it switched on.
- Milk sugar gets into the blood whole ~ It’s too big. It has to be cut first.
> With too little lactase the sugar stays in the gut, and that’s where the trouble starts.
@sure used-up enzyme
? One molecule of an enzyme can do the same job thousands of times over.
= true
> It isn’t used up. It lets go of what it made and takes the next one. That’s why a tiny amount goes a long way.
@wrong egg denature
You crack an egg into a hot pan. The clear part is mostly water and protein.
? Which line is wrong?
- The heat shakes the proteins out of their shape. ~ Right. That’s the first thing that happens.
- The loose strands tangle, and it turns white and firm. ~ Right.
= Put it in the fridge and it slowly turns clear again.
- An enzyme in that egg would have stopped working. ~ Right. Its shape is gone as well.
> A cooked egg stays cooked. The strands are tangled, and cooling doesn’t sort them out.
@choose picky enzyme
Lactase cuts the sugar in milk. It does nothing to table sugar.
? Why not?
= Table sugar doesn’t fit its pocket
- Table sugar has no energy in it ~ It has plenty.
- Table sugar is far too sweet for it ~ An enzyme can’t taste. It works by shape.
- Table sugar has already been cut ~ It’s two sugars joined, just as milk sugar is.
> Fitting is everything. Another enzyme, with another pocket, cuts table sugar.
@order works enzyme
? Put what an enzyme does in order.
+ A molecule drifts into the pocket
+ The pocket holds it, and strains one of its bonds
+ The bond breaks
+ The pieces drift out
+ The next molecule comes in
> The enzyme is the same at the end as at the start.`,
  }),
] }
