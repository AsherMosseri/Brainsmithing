// How life changes, how we know, who's related to whom; and living together:
// where the energy goes, how many there can be, and what people change.

import type { Rng } from '../../../engine/rng.ts'
import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { branch, drawn, LIFE, prune, sorted, tips, turned, type Asks, type Item, type Tree } from '../kit.ts'

// ---------- will the next generation differ? ----------

const PASSED: readonly (readonly [scene: string, passes: boolean, why: string])[] = [
  ['For 20 years a gardener saves seed only from the shortest sunflowers. Height is partly inherited.', true, 'Short plants hand on whatever made them short. Tall ones left no seed.'],
  ['For 20 years a gardener cuts every sunflower down to knee height, then saves seed from all of them.', false, 'Scissors don’t change a plant’s genes. Every plant left seed, tall kinds and short.'],
  ['On dark rocks, owls catch more of the pale mice. Coat color runs in families. This goes on for many generations.', true, 'Dark mice live to have more young, and the young are dark too.'],
  ['Someone dyes every white mouse in a barn brown, each year for 20 years.', false, 'Dye isn’t in the genes. The young are born white.'],
  ['A drug kills most of the bacteria in a flask. The few that live through it had a gene that protects them.', true, 'The survivors hand the gene on, so the flask fills up with cells that have it.'],
  ['For ten generations, a family all lift weights and get strong arms.', false, 'Muscle that’s earned in a gym isn’t written into an egg or a sperm.'],
  ['A fishing crew keeps only big fish, and throws back the ones that are small when grown. Size runs in families.', true, 'The small kind is left to have the young.'],
  ['Every lamb on a farm has its tail docked, for 50 years.', false, 'Nothing was chosen: all of them had young, and the genes for a tail are still there.'],
]

// ---------- letters of DNA, side by side ----------

const LETTERS = ['A', 'C', 'G', 'T'] as const
const change = (r: Rng, s: string, places: readonly number[]): string => [...s].map((x, i) => (places.includes(i) ? r.pick(LETTERS.filter((y) => y !== x)) : x)).join('')
const off = (a: string, b: string): number => [...a].filter((x, i) => x !== b[i]).length

// ---------- a tree ----------

function someTree(r: Rng, n: number): Tree { return turned(prune(LIFE, new Set(r.shuffle(tips(LIFE)).slice(0, n)))!, r) }

// ---------- what goes round ----------

const ROUND: readonly Item[] = [
  ['The carbon in a leaf', 'round', 'Something eats the leaf or rots it, and the carbon goes back to the air.'], ['The nitrogen in a feather', 'round', 'When the feather rots, the nitrogen goes back into the soil.'], ['The water a tree draws up', 'round', 'It leaves through the leaves, and comes back as rain.'], ['The phosphorus in a bone', 'round', 'It ends up in the soil again, slowly.'],
  ['The light that lands on a leaf', 'once', 'It’s used where it lands, and new light has to come in.'], ['The warmth a running deer gives off', 'once', 'It spreads out, and no living thing can build with it.'], ['The energy a rabbit spends on hopping', 'once', 'It ends up as heat, and leaves.'],
]
const TURNS: Asks = {
  round: ['Which of these go around and get used again?', 'Atoms aren’t used up. They only change places.'],
  once: ['Which of these pass through once and are gone?', 'Energy comes in as light and leaves as heat. That’s why life needs the sun every day.'],
}
const CHAINS = [['grass', 'grasshoppers', 'frogs', 'herons'], ['algae', 'water fleas', 'minnows', 'pike'], ['oak leaves', 'caterpillars', 'songbirds', 'hawks'], ['seaweed', 'sea snails', 'crabs', 'gulls']] as const

const one = (plant: string): boolean => plant === 'grass' || plant === 'seaweed'

// ---------- old carbon and new ----------

const CARBON: readonly Item[] = [
  ['Burning coal in a power plant', 'old', 'Coal is plants that were buried for millions of years.'], ['Driving a car on gasoline', 'old', 'Gasoline is made from oil, which was buried for millions of years.'], ['Cooking on a natural gas stove', 'old', 'The gas was buried for millions of years.'], ['Flying a plane on jet fuel', 'old', 'Jet fuel is made from oil, which was buried for millions of years.'],
  ['Breathing out', 'new', 'That carbon was in food, and in the air not long before.'], ['A fallen log rotting away', 'new', 'The tree took that carbon from the air while it grew.'], ['A campfire of fallen branches', 'new', 'The tree took that carbon from the air while it grew.'], ['A cow digesting grass', 'new', 'The grass took that carbon from the air this year.'],
]
const AGES: Asks = {
  old: ['Which of these put carbon into the air that had been buried for millions of years?', 'Coal, oil and gas are old carbon. Burning them adds to what was going around.'],
  new: ['Which of these only give back carbon that was in the air not long ago?', 'That carbon was already going around. The trouble is with what was buried.'],
}

export const CHANGE: Unit = { title: 'How life changes', skills: [
  skill({
    id: 'sci.bio.selection', title: 'Natural selection', facts: 'selection evo-myths finches resistance mustard',
    idea: 'It takes three things. Living things of one kind differ. Some of the differences are inherited. And because of those, some leave more young than others. Then, generation after generation, whatever helped gets more common. Nobody tries, and no single animal changes: the mix in the population does. “The fittest” are the ones that leave the most young, in this place, right now. They needn’t be the strongest. When the place changes, so does what helps.',
    hint: 'Ask three things. Do they differ? Is it inherited? Do some leave more young because of the difference?',
    example: `| Before 1977 | Finches on one small island have beaks of many sizes
| 1977 | A drought. Small seeds run out, and big hard ones are left
| Who lived | Mostly the bigger birds, with deep, strong beaks
| Their young | Bigger beaks, on average, than before
> No bird’s beak grew. More of the small-beaked birds died, so the mix changed.`,
    make: {
      number: [
        ['beetles', (r) => { for (;;) { const g = r.int(1, 9) * 100, b = r.int(1, 5) * 100, x = r.int(1, 4) * 10, y = r.int(5, 9) * 10; if (Number.isInteger(b * y * 100 / (g * x + b * y))) return beetle(g, b, x, y) } }],
        ['survivors', (r) => { const n = r.int(2, 9), per = r.pick([10_000, 100_000]), all = n * 1_000_000, left = all / per, d = r.int(3, 6); return { scene: { text: [`There are ${num(all)} bacteria in a flask, and 1 in ${num(per)} happens to resist a drug. You add the drug, and all the others die. The ones left double every half hour.`] }, ask: `How many bacteria are in the flask after ${d} doublings?`, num: count(left * 2 ** d, 'bacteria'), slips: [[left, 'That’s how many were left at the start.'], [left * 2 * d, 'Each doubling multiplies by 2 again.']], why: `${num(all)} ÷ ${num(per)} = ${num(left)} were left. Doubled ${d} times, that’s ${num(left * 2 ** d)}, and nearly every one of them resists the drug.` } }],
      ],
      predict: [['next', (r) => { const [scene, passes, why] = r.pick(PASSED); return { scene: { text: [scene] }, ask: 'Would you expect the ones born after all that to be different from the first ones?', options: [['Yes', 'Nothing here changed which genes get handed on.'], ['No', 'Something here decided whose genes get handed on.']].map(([t, w], i) => (i === (passes ? 0 : 1) ? good(t) : opt(t, w))), then: passes ? 'Yes. The mix has shifted.' : 'No. They’re born just as the first ones were.', why } }]],
    },
    items: `
@wrong drug resistance
A drug stops working on a kind of bacteria.
? Which line is wrong?
- A few of them happened to resist it before it was ever used. ~ Right, or a chance change came along later.
- The drug killed most of the others. ~ Right. That left them room.
= The drug taught the survivors how to resist it.
- Their young resist it, too. ~ Right. It’s in their genes.
> Nothing is learned. The drug only picks. That’s why it isn’t used for a cold, where it can’t help and still does the picking.
@sure whose resistance
? When an antibiotic stops working, it’s because the person’s body has got used to it.
= false
> It’s the germs that have changed, not the person. Someone who has never taken the drug can catch them.
@all broccoli mustard
Broccoli, cabbage, kale and cauliflower were all bred by farmers from one wild plant, a mustard.
? What did it take?
= Plants that differed a little from each other
= Keeping seed from the ones people liked
= Many generations
- Knowing about DNA ~ They had no idea. They only had to choose.
> People did the choosing in place of drought or owls. The rest works the same way.
@predict rains finches
After the drought, a very wet year covers the island in small, soft seeds.
? Which finches leave the most young now?
= Those with smaller beaks
- Those with bigger beaks ~ They did best when only hard seeds were left. Now they aren’t.
- The ones that lived through the drought ~ That was then. What counts is who does well on small seeds.
< It turned around. In those years, birds with smaller beaks did best.
> There’s no best beak. There’s only a beak that suits the seeds you’ve got.
@order brown selection
? Put this story of green and brown beetles in order.
+ By chance, a beetle is born brown among green ones
+ Birds miss the brown ones more often
+ More of the brown ones live to have young
+ Their young are brown, too
+ After many generations, brown is the usual color
> The brown came first, by chance. It didn’t come because it was needed.`,
  }),
  skill({
    id: 'sci.bio.evidence', title: 'How do we know?', facts: 'layers limbs whales tiktaalik dna-apes clock evo-myths',
    idea: 'Nobody watched whales leave the land. So how can anyone say they did? By many clues that didn’t have to agree, and do. In layers of rock, older fossils lie deeper. A whale’s flipper has the same bones as your arm. Whales 40 million years ago had tiny back legs, too small to walk on. And DNA puts whales next to hippos. Any one clue could mislead. It’s hard to see why they’d all mislead the same way.',
    hint: 'Look for clues of different kinds that point the same way.',
    example: `| Clue | What it says about whales
| Old fossils | legs that shrink as time goes on
| Ankle bones | the same odd shape as in hippos and cows
| Flippers | an upper arm bone, then two, as in you
| DNA | hippos are the closest relatives alive
> Four kinds of clue, found by people who couldn’t have planned it, and one story.`,
    make: {
      number: [
        ['differ', (r) => { const n = 16, s = Array.from({ length: n }, () => r.pick(LETTERS)).join(''), k = r.int(2, 7), t = change(r, s, r.shuffle([...Array(n).keys()]).slice(0, k)); return { scene: { text: ['The same bit of a gene in two animals:'], code: [s, t] }, ask: 'In how many places do they differ?', num: count(k, 'places'), slips: [[n - k, 'That’s how many are the same.']], why: `${k} of ${n} letters differ. The more time since two lines parted, the more changes have piled up.`, look: 'Go along one letter at a time, and mark each column where the two aren’t the same.' } }],
        ['clock', (r) => { const per = r.int(2, 6), t = r.int(4, 40) * 5; return { scene: { text: [`In one stretch of DNA, two lines of animals have drifted apart by ${per} letters every million years. That rate comes from fossils of known age. Today the two differ by ${num(per * t)} letters there.`] }, ask: 'About how many million years ago did the two lines part?', num: count(t, 'million years'), slips: [[per * per * t, `Divide: how many times does ${per} fit into all of it?`]], why: `${num(per * t)} ÷ ${per} = ${t}. It’s a rough clock, since changes don’t come evenly, so people check it against fossils.` } }],
      ],
      predict: [['closest', (r) => { const n = 14, s = Array.from({ length: n }, () => r.pick(LETTERS)).join(''), [a, b, c] = r.shuffle([r.int(1, 2), r.int(4, 5), r.int(7, 8)]).map((k) => change(r, s, r.shuffle([...Array(n).keys()]).slice(0, k))), names = ['Animal B', 'Animal C', 'Animal D'], d = [a, b, c].map((x) => off(s, x)), at = d.indexOf(Math.min(...d)); return { scene: { rows: [['Animal A', s], ...[a, b, c].map((x, i) => [names[i], x])], text: ['The same bit of a gene in four animals:'] }, ask: 'Going by this, which is the closest relative of animal A?', options: names.map((x, i) => (i === at ? good(x) : opt(x, `It differs from A in ${d[i]} places. Another differs in fewer.`))), then: `${names[at]}, with ${d[at]} ${d[at] === 1 ? 'difference' : 'differences'}.`, why: `Count what differs from A: ${d.map((x, i) => `${names[i].at(-1)} ${x}`).join(', ')}. In real work it’s thousands of letters, so luck evens out.` } }]],
    },
    items: `
@order hunt tiktaalik layers
Fish are known from old rocks, and four-legged animals only from younger ones. In 2004 a team found one in between, a fish with a neck and wrists.
? How did they go about it? Put it in order.
+ Work out how old the in-between animal should be
+ Look for places where rocks of that age come to the surface
+ Of those, pick rocks laid down by a river
+ Dig there, summer after summer
+ Find a fish with wrists
> They said where and in rocks of what age before they dug. A theory that can do that is doing its job.
@all flipper limbs
A whale’s flipper, a bat’s wing and your arm all have one upper bone, then two, then a lot of small ones.
? What fits with that?
= All three come from an ancestor with those bones
= The same bones can be reshaped for a new job
- Any good flipper needs those bones ~ A shark swims very well without them.
- The three live in the same kinds of places ~ Sea, air and a chair have little in common.
> If each had been made for its own job from nothing, there’d be no reason for them to match.
@sure from-chimps dna-apes evo-myths
? People come from chimpanzees.
= false
> We share an ancestor with them, some millions of years back. It was neither a person nor a chimp. They’re cousins, not grandparents.
@wrong gaps evo-myths
? Which line is wrong?
- Most living things rot, and leave no fossil. ~ Right. It takes luck to be buried in time.
- New in-between fossils keep turning up. ~ Right. The fish with wrists was found in 2004.
- DNA can show who’s related even with no fossils at all. ~ Right.
= Where there’s a gap in the fossils, the idea has failed.
> A missing page doesn’t spoil the story. What would spoil it is a page in the wrong place, like a rabbit from before there were fish.`,
  }),
  skill({
    id: 'sci.bio.tree', title: 'The tree of life', facts: 'tree-read birds whales domains two-domains fungi dna-apes wings chickens evo-myths',
    idea: 'All living things are on one family tree. Each fork is an ancestor that two lines share. To see who’s closest to whom, don’t look at whose names are side by side. Go back to the fork where their lines meet. The later it is, the closer the cousins. Life is sorted by descent now, not by looks. So a crocodile is closer to a bird than to a lizard, and a mushroom to you than to a tree.',
    hint: 'Go back from both names until the lines meet. The later the fork, the closer they are.',
    example: `The oldest fork is on the left. Names on the right are alive today.
\` ┌───── Lizard
\` ┤
\` │  ┌── Crocodile
\` └──┤
\`    └── Chicken
> The chicken and the crocodile meet at the later fork. The lizard joins further back.
> Turn a fork over, top for bottom, and the tree still says the same.`,
    make: {
      predict: [['closer', (r) => {
        for (;;) {
          const t = someTree(r, 5), [x, y, z] = r.shuffle(tips(t)), size = (a: string) => tips(branch(t, [x, a])).length, a = size(y), b = size(z), now = a < b ? 0 : b < a ? 1 : 2
          if (now === 2 && r.bool(0.4)) continue
          const all = [[y, 'Follow both lines back from the right. That one joins further to the left.'], [z, 'Follow both lines back from the right. That one joins further to the left.'], ['Neither: it’s the same for both', 'The two join at different forks.']]
          return { scene: { text: ['The oldest fork is on the left.'], code: drawn(t) }, ask: `Which is more closely related to the ${x.toLowerCase()}: the ${y.toLowerCase()} or the ${z.toLowerCase()}?`, options: all.map(([n, w], i) => (i === now ? good(n) : opt(n, now === 2 ? 'Follow both lines back. They reach the same fork.' : w))), then: now === 2 ? `Both join the ${x.toLowerCase()}’s line at the same fork.` : `The ${[y, z][now].toLowerCase()} joins at a later fork.`, why: now === 2 ? `The ${y.toLowerCase()} and the ${z.toLowerCase()} are closer to each other than either is to the ${x.toLowerCase()}.` : 'How far apart the names are written tells you nothing. The fork does.' }
        }
      }]],
      number: [['share', (r) => { const t = someTree(r, r.int(5, 6)), [x, y] = r.shuffle(tips(t)), all = tips(branch(t, [x, y])); return { scene: { text: ['The oldest fork is on the left.'], code: drawn(t) }, ask: `Find the fork where the ${x.toLowerCase()} and the ${y.toLowerCase()} meet. How many of the names here come from it, those two included?`, num: count(all.length, 'names'), slips: [[tips(t).length, 'That’s everything here. Start from the fork where the two meet.'], [2, 'Others come from that fork as well.']], why: `From that fork come ${all.map((n) => n.toLowerCase()).sort().join(', ')}. An ancestor and all that came from it make one branch, and that’s what a group is now.` } }]],
    },
    items: `
@order cousins dna-apes chickens
? Going by DNA, put these in order, from the closest to you to the farthest.
+ Chimpanzee
+ Gorilla
+ Orangutan
+ Rhesus monkey
+ Chicken
> In the letters that can be lined up, about 1.2% differ between you and a chimpanzee, 1.6% for a gorilla and 3.1% for an orangutan.
@all nucleus domains two-domains
Life is often sorted into three big groups. Ours is the one whose cells keep their DNA in a nucleus.
? Which of these are in our group?
= An oak
= A mushroom
= A jellyfish
- The bacteria in yogurt ~ A bacterium has no nucleus.
- Archaea, one-celled things often found in hot springs ~ They have no nucleus. They’re closer to us than bacteria are, and our group may have grown out of theirs.
> Nearly everything you can see without a microscope is in our group. Most of the tree is too small to see.
@wrong reading tree-read evo-myths
? Which line about these trees is wrong?
= The name at the top is the most advanced.
- A fork stands for an ancestor that two lines share. ~ Right.
- Turning a fork over changes nothing. ~ Right. It’s like a mobile: the arms can swing.
- Everything alive today has been evolving for just as long. ~ Right. It all goes back to the same start.
> A tree has tips, not a top. A chimp isn’t on its way to being a person, and a fish isn’t behind.
@sure wings wings
? Birds and bats both got their wings from one winged ancestor.
= false
> The arm bones, yes: those are old. But wings came twice. A bird’s is feathers along the arm, and a bat’s is skin stretched between long fingers.
@predict hippo whales
You compare a blue whale with four other animals.
? Which is its closest living relative?
= A hippo
- A shark ~ It’s shaped for the same water. That’s looks, not descent.
- A sea lion ~ It went back to the sea from another branch of land animals.
- A tuna ~ A whale has lungs, warm blood and milk. It’s no fish.
< The hippo. DNA and ankle bones agree.
> Living in the same water makes animals look alike. It doesn’t make them family.`,
  }),
] }

/** Green and brown beetles, how many of each the birds leave, and the new share of brown. */
function beetle(g: number, b: number, x: number, y: number) {
  const gl = g * x / 100, bl = b * y / 100, p = b * y * 100 / (g * x + b * y)
  return { scene: { rows: [['Beetles', 'At first', 'Left after the birds'], ['Green', String(g), `${x}% of them`], ['Brown', String(b), `${y}% of them`]] }, ask: 'What percent of the beetles that are left are brown?', num: count(p, '%'), slips: [[y, 'That’s how many of the brown ones live. The question is their share of all that are left.'], [b / (g + b) * 100, 'That was their share at first.']] as const, why: `${num(gl)} green and ${num(bl)} brown are left, so ${num(bl)} of ${num(gl + bl)} are brown: ${num(p)}%. If color is inherited, the next generation starts from there.` }
}

export const TOGETHER: Unit = { title: 'Living together', skills: [
  skill({
    id: 'sci.bio.energy', title: 'Energy runs through, matter goes round', facts: 'tenth matter nitrogen',
    idea: 'A field can feed hundreds of mice and only a few owls. Why so few? Much of what an animal eats goes out in droppings, or is burned just to live and leaves as heat. As a rough rule, a tenth gets built into its body, for the next eater to have. So each step up has far less to live on. Energy passes through once. Matter isn’t used up: things rot, and the same atoms are built in again.',
    hint: 'Take a tenth at each step up. Energy leaves as heat, and atoms stay.',
    example: `| Grass | 100,000 units of energy
| Mice that eat it | about 10,000
| Snakes that eat them | about 1,000
| Owls that eat those | about 100
> So one owl needs a great deal of field.
> The tenth is only a rough rule. Real food chains run from about 1% to 15%.`,
    make: {
      number: [
        ['up', (r) => { const c = r.pick(CHAINS), e = r.int(2, 90) * 1000, n = r.int(2, 3); return { scene: { text: [`The ${c[0]} in one place ${one(c[0]) ? 'holds' : 'hold'} ${num(e)} units of energy.`, `The chain goes ${c.slice(0, n + 1).join(', then ')}.`] }, ask: `If a tenth gets passed on at each step, how many units reach the ${c[n]}?`, num: count(e / 10 ** n, 'units'), slips: [[e / 10 ** (n - 1), 'Count the steps again. Each arrow in the chain takes a tenth.'], [e / 10 ** (n + 1), 'That’s one step too many.'], [e * (1 - n / 10), 'It keeps a tenth. It doesn’t lose a tenth.']], why: `There are ${n} steps, so divide by 10 ${n === 2 ? 'twice' : 'three times'}: ${num(e / 10 ** n)}.` } }],
        ['down', (r) => { const c = r.pick(CHAINS), e = r.int(2, 60) * 10, n = r.int(2, 3); return { scene: { text: [`The ${c[n]} in one place need ${num(e)} units of energy a year. The chain goes ${c.slice(0, n + 1).join(', then ')}.`] }, ask: `If a tenth gets passed on at each step, how many units must the ${c[0]} hold?`, num: count(e * 10 ** n, 'units'), slips: [[e * 10 ** (n - 1), 'Count the steps again. Each arrow in the chain takes 10 times as much below it.'], [e * 10 * n, 'Multiply by 10 again for each step.']], why: `Going down the chain it’s 10 times as much at each of ${n} steps: ${num(e * 10 ** n)}. That’s why there’s always far more plant than hunter.` } }],
        ['passed', (r) => { const p = r.int(3, 15), e = r.int(4, 60) * 100; return { scene: { rows: [['Energy in the plants', `${num(e)} units`], ['Energy built into the animals that eat them', `${num(e * p / 100)} units`]] }, ask: 'What percent was passed on?', num: count(p, '%'), slips: [[100 - p, 'That’s the share that wasn’t passed on.']], why: `${num(e * p / 100)} ÷ ${num(e)} = ${p}%. Some was never eaten, some went through undigested, and a good deal was burned to stay alive.` } }],
      ],
      all: [['around', sorted(ROUND, TURNS)]],
    },
    items: `
@order nitrogen nitrogen
Air is about 78% nitrogen, and nearly nothing alive can use it in that form.
? Put the trip of one nitrogen atom in order.
+ It drifts in the air, as nitrogen gas
+ Bacteria on a bean plant’s roots turn it into something plants can use
+ The plant builds it into protein
+ A deer eats the plant
+ What the deer leaves behind rots, and the nitrogen is back in the soil
> Farmers grow beans and clover partly for this. The bacteria on the roots feed the field.
@sure most-gets tenth
? Most of the energy in what a rabbit eats ends up in the fox that eats the rabbit.
= false
> Most of it goes out in droppings, or is burned keeping warm and running from foxes. The fox gets a small part of what’s left.
@wrong top tenth
Grass, grasshopper, frog, hawk.
? Which line is wrong?
- The hawk’s energy came from the sun at the start. ~ Right, by way of the grass.
- The grass holds more energy than the frogs do. ~ Right. Each step up has less.
= The hawk gets the most energy, being at the top.
- Some of the energy leaves as heat at every step. ~ Right. Every one of them burns food.
> The top is where the least arrives. Hawks need huge areas for that reason.
@predict no-rot matter nitrogen
Suppose everything that makes dead things rot stopped working: the fungi, the bacteria, the worms.
? What would trouble the plants first?
= They’d run short of nutrients
- They’d run short of sunlight ~ Leaves would pile up on the ground, not in the sky.
- Nothing, since they make their own food ~ They make sugar. For protein they need nitrogen from the soil.
< Dead leaves would pile up with the nutrients locked inside.
> Rot is how a forest gets its materials back.`,
  }),
  skill({
    id: 'sci.bio.populations', title: 'How many can live here?', facts: 'growth recapture reindeer otter',
    idea: 'With room and food, living things multiply, and the more of them there are, the faster they do it: 2, 4, 8, 16. It can’t last. Food runs short, sickness spreads, hunters come. Growth slows, and the number settles near what the place can keep feeding. That’s its carrying capacity. A herd that shoots past it can crash. You can’t count most wild animals one by one, so people mark some, and see how many marks turn up later.',
    hint: 'Marked in the lake is to all in the lake as marked in the net is to all in the net.',
    example: `| 1944 | 29 reindeer are set down on an island with no wolves
| 1957 | 1,350
| 1963 | about 6,000
| 1966 | 42
> Nothing stopped them but the food. They ate the lichen faster than it grew back.
> Then came a very hard winter.`,
    make: {
      number: [
        ['mark', (r) => { const k = r.int(3, 12), m = r.int(4, 16) * 10, back = r.int(4, 20), c = back * k; return { scene: { text: [`People catch ${m} fish in a lake, mark them and let them go. A week later they catch ${c}, and ${back} of those have a mark.`] }, ask: 'About how many fish are in the lake?', num: count(m * k, 'fish'), slips: [[m + c - back, 'That only counts fish they’ve held. Most were never caught.'], [m + c, 'That adds the two catches. The marks can tell you about the rest.'], [c * k, `The share with a mark goes with the ${m} that were marked.`]], why: `${back} of ${c} is 1 in ${k}. If 1 fish in ${k} has a mark, and ${m} were marked, there are about ${m} × ${k} = ${num(m * k)}.`, look: 'What share of the second catch has a mark?' } }],
        ['change', (r) => { const n = r.int(10, 60) * 10, b = r.int(20, 90), d = r.int(10, 80), i = r.int(2, 20), o = r.int(2, 20); return { scene: { rows: [['Deer on January 1', num(n)], ['Born', String(b)], ['Died', String(d)], ['Moved in', String(i)], ['Moved away', String(o)]] }, ask: 'How many deer are there at the end of the year?', num: count(n + b + i - d - o, 'deer'), slips: [[n + b - d, 'Some moved in and some moved away, too.'], [b + i - d - o, 'That’s the change. Add it to the deer that were there.']], why: `${num(n)} + ${b} + ${i} − ${d} − ${o} = ${num(n + b + i - d - o)}. Being born and moving in add. Dying and moving away take off.` } }],
        ['double', (r) => { const s = r.int(2, 9) * 2, y = r.int(3, 7); return { scene: { text: [`${s} rabbits land on an island with plenty of food and nothing that eats them. For now, the number doubles every year.`] }, ask: `How many are there after ${y} years?`, num: count(s * 2 ** y, 'rabbits'), slips: [[s * 2 * y, 'It doubles each year. Multiply by 2 again and again.'], [s * 2 ** (y - 1), 'That’s one year short.'], [s + s * y, 'That adds the same number every year. The more there are, the more get born.']], why: `${s} × 2, ${y} times over, is ${num(s * 2 ** y)}. The last year alone added ${num(s * 2 ** (y - 1))}, as many as there were before it.` } }],
        ['settle', (r) => { const k = r.int(3, 9) * 100, at = [0.1, 0.25, 0.55, 0.85].map((x) => Math.round(k * x / 10) * 10), near = [r.int(5, 20), -r.int(5, 20), r.int(2, 12)].map((x) => k + x); return { scene: { text: ['Fish are put in a new pond, and counted every spring.'], rows: [['Spring', 'Fish'], ...[...at, ...near].map((n, i) => [String(i + 1), num(n)])] }, ask: 'How many fish can this pond support? Give it to the nearest hundred.', num: count(k, 'fish'), slips: [[Math.max(...near), 'That’s the most it ever had. Look at where it settles, then round.']], why: `The number climbs, then stays around ${num(k)}, a little over and a little under. That’s the pond’s carrying capacity.`, look: 'Look at the last few springs. Where does the number stop climbing?' } }],
      ],
    },
    items: `
@predict otters otter
In a bay, sea otters eat sea urchins, and sea urchins eat kelp. Hunters take nearly all the otters.
? What happens to the kelp?
= Most of it disappears
- It grows thicker than before ~ Otters don’t eat kelp. They eat what eats it.
- Nothing, since otters don’t touch it ~ They matter to it all the same, one step away.
< The urchins multiply, and graze the kelp down to bare rock.
> An animal that so much hangs on is called a keystone, after the stone that holds up an arch.
@all crowded growth
? Which of these hit harder when the animals are crowded?
= Food runs short
= A sickness spreads
- An early frost ~ It comes just the same, for ten or for a thousand.
- A flood ~ It doesn’t ask how many there are.
> The ones that bite harder in a crowd are what settles a population near one number.
@sure same-each own
? A herd that grows by 10% every year adds more animals each year than the year before.
= true
> The 10% stays the same, and what it’s taken from grows: 10% of 100 is 10, and 10% of 1,000 is 100.
@wrong assume recapture
You mark 50 frogs in a pond, and catch 50 again a week later.
? Which of these would NOT throw off your count?
- Marked frogs are easier to catch the second time. ~ It would. You’d see too many marks, and guess too low.
- Some of the marks wash off. ~ It would. You’d see too few marks, and guess too high.
= Your second net is blue, and the first one was green.
- Most of the marked frogs move to another pond. ~ It would. You’d see too few marks, and guess too high.
> The sum works if a marked frog is as likely to be caught as any other.
@order crash reindeer
? Put what happened on the reindeer’s island in order.
+ A few are set down where nothing hunts them
+ The herd grows faster and faster
+ The lichen is eaten faster than it grows back
+ A long, snowy winter comes
+ The herd collapses
> The winter finished it. But a smaller herd on good ground could have come through.`,
  }),
  skill({
    id: 'sci.bio.people', title: 'What people change', facts: 'bay lionfish carbon co2 acid mercury eagles',
    idea: 'Much of the harm people do to nature isn’t meant. Fertilizer washes into a bay. Algae bloom on it and die, and the bacteria that rot them use up the oxygen the fish need. A pet fish let go in the wrong sea has few enemies there. Burning coal and oil brings back carbon that was buried for millions of years. But a chain can be stopped. A pesticide called DDT was banned in 1972, and bald eagles came back.',
    hint: 'Follow the chain, one step at a time: what does this feed, and what does that use up?',
    example: `| 1963 | 417 pairs of bald eagles known in the lower 48 states
| Why so few | DDT went from water to fish to eagles, and their eggshells broke
| 1972 | DDT is banned in the U.S.
| By 2019 | more than 71,000 pairs
> Nobody sprayed the eagles. It reached them through their food.`,
    make: {
      number: [
        ['build-up', (r) => { const a = r.int(1, 9), by = r.pick([4, 5, 10]), n = r.int(2, 4), who = ['the tiny plants', 'the tiny animals', 'the small fish', 'the big fish', 'the fish-eating birds']; return { scene: { text: [`Mercury leaves a body very slowly. In one lake it’s ${by} times as strong at each step up the food chain. The steps are tiny plants, tiny animals, small fish, big fish, fish-eating birds.`] }, ask: `If the tiny plants have ${a} ${a === 1 ? 'unit' : 'units'} per kilogram, how much is in ${who[n]}?`, num: count(a * by ** n, 'units per kilogram'), slips: [[a * by * n, `Multiply by ${by} again at each step.`], [a * by ** (n - 1), 'That’s one step short.'], [a * by ** (n + 1), 'That’s one step too far. The plants are where you start.']], why: `It’s ${n} steps up: ${a} × ${Array.from({ length: n }, () => by).join(' × ')} = ${num(a * by ** n)}. So a lake can look clean and its biggest fish still hold a lot.` } }],
        ['co2', (r) => { const [year, ppm] = r.pick([[2016, 403], [2017, 405], [2018, 408], [2019, 410], [2020, 412], [2021, 415], [2022, 417], [2023, 419]] as const), p = Math.round((ppm - 280) / 280 * 100); return { scene: { rows: [['Carbon dioxide in the air before 1750', 'about 280 parts per million'], [`In ${year}`, `${ppm} parts per million`]] }, ask: 'By what percent had it gone up? Round to the nearest whole percent.', num: count(p, '%'), slips: [[ppm - 280, 'That’s the rise in parts per million. Divide it by where it started.'], [Math.round((ppm - 280) / ppm * 100), 'Divide by where it started, not by where it ended.'], [Math.round(ppm / 280 * 100), 'That’s the new amount as a share of the old. Take off the 100% that was there.']], why: `It rose by ${ppm - 280}, and ${ppm - 280} ÷ 280 is about ${p}%. Most of that came from burning coal, oil and gas.` } }],
      ],
      all: [['whose', sorted(CARBON, AGES)]],
    },
    items: `
@order bloom bay
? Rain washes fertilizer into a bay. Put what follows in order.
+ Algae grow into a thick green bloom
+ The algae die and sink
+ Bacteria rot them, and use up oxygen
+ The deep water runs low on oxygen
+ Fish leave, or die
> It isn’t poison that does it. It’s too much food in one place.
@all lionfish lionfish
Lionfish come from the Pacific and Indian oceans. People probably let some go from tanks, and now they’re all over the Caribbean.
? Why have they spread so far there?
= Few animals there hunt them
= There’s plenty for them to eat, such as young reef fish
- They were let go on purpose, to help the reefs ~ As far as anyone knows, nobody meant to help the reefs. They were probably pets.
- The water there is too cold for their enemies ~ Sharks and groupers live there. They just don’t hunt lionfish much.
> At home, a lionfish has things that eat it and things that dodge it. In a new sea, neither has had time to come about.
@wrong sour acid
? Which line is wrong?
- The sea takes in about 30% of the carbon dioxide we give off. ~ Right. It slows the warming of the air.
= The sea has turned into an acid.
- Oysters and corals have a harder time building shells. ~ Right. Less of what they build with is left over.
- Its pH has dropped by about 0.1 since the 1700s. ~ Right. That sounds small, and it means about 30% more acidity.
> It’s about 8.1 on the pH scale, still on the other side of 7 from acids. “More acidic” says which way it’s going, not what it is.
@predict ban eagles
In 1972 the U.S. bans DDT, which had made eagles’ eggshells thin.
? What do you expect for the eagles over the next 50 years?
= A slow start, then faster and faster growth
- They’re back to full strength within a year or two ~ A pair raises only a few young, and those take years to grow up.
- They stay as rare as they were ~ Once the shells hold, more hatch than die.
< From hundreds of pairs, to about 10,000 by 2007, to over 70,000 by 2019.
> A small population grows slowly, since there are few to do the growing. It takes patience, and it can work.
@sure big-fish mercury
? In a lake with a little mercury, a big old pike will have more of it in each bite than a minnow.
= true
> The pike holds on to most of the mercury from the fish it eats, and each of those had held on to its own.`,
  }),
] }
