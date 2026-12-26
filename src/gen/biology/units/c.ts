// Genes: DNA and how it's copied, from gene to protein, changes in a letter,
// and how traits are handed down. Every cross and family here is worked out,
// not typed in.

import type { Rng } from '../../../engine/rng.ts'
import { count, good, num, opt, skill, type Option, type Unit } from '../../plain/kit.ts'
import { acid, boxes, chain, CODONS, partner, RNA, SENSE, share, STOPS, table, threes, toDna, toRna } from '../kit.ts'

const letters = (r: Rng, n: number, from = 'ACGT'): string => Array.from({ length: n }, () => r.pick([...from])).join('')
const spaced = (s: string): string => threes(s).join(' ')
/** A message that starts with AUG, has no stop inside, and stops at the end. */
const message = (r: Rng, inside: number): string[] => ['AUG', ...Array.from({ length: inside }, () => r.pick(SENSE)), r.pick(STOPS)]

// ---------- crosses ----------

/** `is`: what the young themselves are, where they are the trait: a pea is smooth, a plant has purple flowers. */
interface Trait { who: string; young: string; strong: string; hidden: string; shows: string; hides: string; is?: readonly [string, string] }
const TRAITS: readonly Trait[] = [
  { who: 'cats', young: 'kittens', strong: 'D', hidden: 'd', shows: 'a dark coat', hides: 'a paler coat' }, { who: 'cats', young: 'kittens', strong: 'S', hidden: 's', shows: 'short hair', hides: 'long hair' },
  { who: 'pea plants', young: 'peas', strong: 'R', hidden: 'r', shows: 'smooth peas', hides: 'wrinkled peas', is: ['smooth', 'wrinkled'] }, { who: 'pea plants', young: 'peas', strong: 'Y', hidden: 'y', shows: 'yellow peas', hides: 'green peas', is: ['yellow', 'green'] }, { who: 'pea plants', young: 'plants', strong: 'P', hidden: 'p', shows: 'purple flowers', hides: 'white flowers' },
]
/** How many of the strong copy each parent has. */
const CROSSES = [[1, 1], [1, 0], [2, 0], [2, 1]] as const
const pair = (t: Trait, n: number): string[] => [...Array<string>(n).fill(t.strong), ...Array<string>(2 - n).fill(t.hidden)]
/** "be smooth", "have purple flowers". */
const look = (t: Trait, hidden: boolean): string => (t.is ? `be ${t.is[hidden ? 1 : 0]}` : `have ${hidden ? t.hides : t.shows}`)
/** "is smooth", "has purple flowers". */
const looks = (t: Trait, hidden: boolean): string => look(t, hidden).replace(/^be /, 'is ').replace(/^have /, 'has ')
const setup = (t: Trait): string => `In ${t.who}, ${t.strong} gives ${t.shows} and hides ${t.hidden}, which gives ${t.hides}.`

const HORSES = ['chestnut', 'palomino', 'cremello'] as const
/** Two copies of A, B or O, and the type they make. */
const BLOOD = [['A', 'A'], ['A', 'O'], ['B', 'B'], ['B', 'O'], ['A', 'B'], ['O', 'O']] as const
const TYPES = ['A', 'B', 'AB', 'O'] as const
const typeOf = (two: readonly string[]): string => (two.includes('A') ? (two.includes('B') ? 'AB' : 'A') : two.includes('B') ? 'B' : 'O')
const saidPair = ([a, b]: readonly string[]): string => (a === b ? `two ${a} copies` : `one ${a} copy and one ${b} copy`)

// ---------- a family ----------

interface Person { name: string; parents: readonly [number, number] | null; has: boolean }
const CAST = ['Ana', 'Ben', 'Cal', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jo']
/** Ana and Ben, two children of theirs, Dee who married one of them, and the two children they had. */
const SHAPE: readonly (readonly [number, number] | null)[] = [null, null, [0, 1], [0, 1], null, [2, 4], [2, 4]]
/** Who can have one hidden copy, both, or neither, in every way that fits what's seen. */
function mustCarry(family: readonly Person[]): boolean[] {
  const fits: number[][] = [], hidden: number[] = []
  const go = (i: number) => {
    if (i === family.length) { fits.push([...hidden]); return }
    const p = family[i]
    for (const n of p.has ? [2] : [0, 1]) {
      if (p.parents) { const [a, b] = p.parents.map((x) => hidden[x]), least = (a === 2 ? 1 : 0) + (b === 2 ? 1 : 0), most = (a ? 1 : 0) + (b ? 1 : 0); if (n < least || n > most) continue }
      hidden[i] = n; go(i + 1)
    }
  }
  go(0)
  return family.map((_, i) => fits.length > 0 && fits.every((f) => f[i] === 1))
}
function family(r: Rng): { people: Person[]; carry: boolean[] } {
  for (;;) {
    const names = r.shuffle(CAST).slice(0, SHAPE.length), copies: number[] = []
    for (const parents of SHAPE) copies.push(parents ? parents.reduce((n, p) => n + (r.next() < copies[p] / 2 ? 1 : 0), 0) : r.pick([0, 0, 1, 1, 2]))
    const people = SHAPE.map((parents, i) => ({ name: names[i], parents, has: copies[i] === 2 })), carry = mustCarry(people), clear = people.filter((p) => !p.has).length, sure = carry.filter(Boolean).length
    if (people.some((p) => p.has) && sure > 0 && clear >= 4 && clear <= 6 && sure < clear) return { people, carry }
  }
}

// ---------- the X ----------

const COAT: Readonly<Record<string, string>> = { OO: 'all orange', oo: 'black', Oo: 'orange and black' }
const coat = (xs: readonly string[]): string => COAT[xs.length === 1 ? xs[0] + xs[0] : [...xs].sort().join('')]
const MOTHERS: readonly (readonly [said: string, xs: readonly [string, string]])[] = [['The mother is orange and black, with one X of each kind', ['O', 'o']], ['The mother is all orange, with two orange Xs', ['O', 'O']], ['The mother is black, with two black Xs', ['o', 'o']]]
const FATHERS: readonly (readonly [said: string, x: string])[] = [['The father is orange', 'O'], ['The father is black', 'o']]

export const GENES: Unit = { title: 'Genes', skills: [
  skill({
    id: 'sci.bio.dna', title: 'DNA, and how it’s copied', facts: 'dna copying express',
    idea: 'DNA is two long strands wound around each other. Each one carries letters: A, T, C and G. Across from an A there’s a T, and across from a C there’s a G. So each strand spells out the other. To copy it, the cell pulls the two apart and builds a new partner along each. Now there are two, each half old and half new. That’s how some 3 billion letters get handed on with very few mistakes.',
    hint: 'A goes with T, and C goes with G.',
    example: `\` A T G C C A G T
\` T A C G G T C A
> Cover either strand, and you can write it again from the one that’s left.
> So the count of A equals the count of T, and C equals G. That was a big clue to how DNA is built.`,
    make: {
      word: [['partner', (r) => { const s = letters(r, r.int(6, 9)); return { scene: { code: [s] }, ask: 'This is one strand of DNA. Type the strand across from it, letter by letter.', words: [partner(s)], slips: [[toRna(s), 'U is in RNA. DNA has T.'], [s, 'That’s the same strand. Put each letter’s partner.'], [[...partner(s)].reverse().join(''), 'Right letters, but keep them in line with the ones they go with.']], why: `A with T, C with G: ${s} goes with ${partner(s)}.` } }]],
      number: [
        ['share', (r) => { const given = r.pick(['A', 'T', 'C', 'G']), p = r.int(11, 39), ask = r.pick(['A', 'T', 'C', 'G'].filter((x) => x !== given)), same = 'AT TA CG GC'.split(' ').includes(given + ask), v = same ? p : 50 - p; return { scene: { text: [`In the DNA of some living thing, ${p}% of all the letters are ${given}.`] }, ask: `What percent are ${ask}?`, num: count(v, '%'), slips: [[p, `${ask} isn’t ${given}’s partner.`], [50 - p, `${ask} is ${given}’s partner, so there’s one for each.`], [100 - p, 'That’s the three other letters together.'], [100 - 2 * p, 'That’s two kinds of letter together. Halve it.']], why: same ? `Every ${given} has ${ask === 'A' ? 'an A' : `a ${ask}`} across from it, so they’re equal: ${p}%.` : `${given} and its partner make ${2 * p}%. The other two share ${100 - 2 * p}%, so ${50 - p}% each.` } }],
        ['copies', (r) => { const n = r.int(3, 10); return { scene: { text: ['A lab machine copies a piece of DNA. In every round, each double strand becomes two.'] }, ask: `Starting from 1 double strand, how many are there after ${n} rounds?`, num: count(2 ** n), slips: [[2 * n, 'It doubles each round, so multiply by 2 again, not add 2.'], [n + 1, 'Every one of them is copied, not just the first.'], [2 ** (n - 1), 'That’s one round short.']], why: `2 multiplied ${n} times is ${num(2 ** n)}. That’s how a speck of DNA too small to see becomes enough to test.` } }],
      ],
    },
    items: `
@order copying copying
? Put the steps of copying DNA in order.
+ The two strands are pulled apart
+ Loose letters pair up along each old strand
+ The letters are joined into new strands
+ Mistakes that slipped through are found and mended
> No strand has to be read from start to end before the work begins. It’s copied at many places at once.
@sure halves copying
? When a cell has copied its DNA, each of the two copies has one old strand in it.
= true
> The old strands are pulled apart, and each gets a new partner. No copy is all new.
@choose eye-liver express
An eye cell and a liver cell have the same DNA.
? Then how can they be so different?
= Each reads some genes and leaves others shut
- Each threw away the genes it had no use for ~ The rest are still there, shut.
- Each got a different half when cells split ~ Each new cell gets the full set.
- Each comes from a different egg ~ All of you comes from one egg.
> It’s one big cookbook. An eye cell cooks from some pages, and a liver cell from others.
@wrong mine dna express
? Which line is wrong?
- More than 99% of my letters are the same as yours. ~ Right. That’s so for any two people.
- A full set is about 3 billion pairs of letters. ~ Right.
- About half of my DNA came from each parent. ~ Right.
= My skin has the skin genes, and my blood has the blood genes.
> Nearly every cell has them all. What differs is which ones it reads.`,
  }),
  skill({
    id: 'sci.bio.protein', title: 'From gene to protein', facts: 'code parts gene',
    idea: 'A gene is a stretch of DNA that says how to build something, often a protein. First the cell copies it into messenger RNA. It pairs up as DNA does, with U in place of T. A ribosome reads the RNA three letters at a time. Each three is a codon, and calls for one amino acid. It starts at AUG and goes on until a codon says stop. Then the chain folds up.',
    hint: 'To copy into RNA: A gives U, T gives A, C gives G, G gives C. Then read in threes.',
    example: `| The DNA strand that’s read | TAC GGT TTC ATT
| Messenger RNA | AUG CCA AAG UAA
| Protein | M, P, K, stop
> M, P and K are short for three amino acids: methionine, proline and lysine.
> The code has a table: 64 codons for 20 amino acids and stop. You’ll always get the part you need.`,
    make: {
      word: [
        ['copy', (r) => { const s = letters(r, 9); return { scene: { code: [spaced(s)], text: ['A cell copies this strand of DNA into messenger RNA.'] }, ask: 'What does the RNA say? Type its 9 letters.', words: [toRna(s)], slips: [[partner(s), 'That’s DNA. RNA has U where DNA has T.'], [s.replace(/T/g, 'U'), 'That’s the same strand with U in it. Put each letter’s partner.']], why: `A gives U, T gives A, C gives G, G gives C: ${spaced(toRna(s))}.` } }],
        ['read', (r) => { const m = message(r, r.int(2, 4)), past = r.bool() ? [r.pick(SENSE)] : [], all = [...m, ...past], rows = table([...all, ...r.shuffle(CODONS).slice(0, 2)]); return { scene: { code: [all.join('')], rows }, ask: 'What chain does a ribosome build from this RNA? Type the letters for the amino acids, in order.', words: [chain(all)], slips: past.length ? [[chain(m) + acid(past[0]), 'A stop codon ends the chain. Nothing after it is read.']] : [], why: `${all.join(' ')}: it reads ${chain(all).split('').join(', ')}, and stops at ${m.at(-1)}.${past.length ? ' What comes after the stop isn’t read.' : ''}`, look: 'Mark the RNA off in threes, from the left. Then look each one up.' } }],
        ['both', (r) => { const m = message(r, 2), rows = table([...m, ...r.shuffle(CODONS).slice(0, 2)]); return { scene: { text: ['This strand of DNA is copied into RNA, and the RNA is read.'], code: [spaced(toDna(m.join('')))], rows }, ask: 'What chain does it make? Type the letters for the amino acids, in order.', words: [chain(m)], why: `The RNA is ${m.join(' ')}, and that reads ${chain(m).split('').join(', ')}, stop.`, look: 'The table is for RNA. Copy the DNA into RNA first: A gives U, T gives A, C gives G, G gives C.' } }],
      ],
      number: [['long', (r) => { const n = r.int(5, 60) * 5; return { scene: { text: [`A protein is a chain of ${n} amino acids.`] }, ask: 'How many letters of messenger RNA does that take, from the first codon through the stop codon?', num: count(3 * n + 3, 'letters'), slips: [[3 * n, 'The stop codon takes three letters, too.'], [n, 'Each amino acid takes three letters.'], [n + 1, 'That’s how many codons. Each one has three letters.']], why: `${n} codons for the chain and 1 for stop: ${n + 1} × 3 = ${num(3 * n + 3)}.` } }]],
    },
    items: `
@number two-letters code
RNA has 4 letters, and proteins need 20 amino acids.
? If a codon were two letters long, how many different codons would there be?
= 16
- 8 ~ Each of 4 first letters can go with any of 4 second ones. Multiply.
- 64 ~ That’s for three letters.
> 4 × 4 = 16, and that’s too few for 20. Three letters give 64, which is plenty, so most amino acids have more than one codon.
@order path code parts
One of your cells needs a protein.
? Put these in order.
+ The gene’s two strands open up
+ A messenger RNA copy is made
+ The copy leaves the nucleus
+ A ribosome reads it, three letters at a time
+ The finished chain is folded and ready
> The DNA stays safe inside. What travels is a copy.
@wrong talk code
? Which line is wrong?
- The ribosome reads RNA, not DNA. ~ Right. The gene itself stays put.
- Two codons can mean the same amino acid. ~ Right. Most amino acids have several.
= One codon can mean several different amino acids.
- Three of the codons mean stop. ~ Right: UAA, UAG and UGA.
> Each codon has one meaning. If it had several, one gene would make a different protein every time.
@all differ code
? How is messenger RNA different from the gene it’s copied from?
= It has U where DNA has T
= It can leave the nucleus
- It’s made of amino acids ~ That’s the protein. RNA is a chain of letters, as DNA is.
- It lasts for as long as you live ~ It’s broken up once it has been used.
> It’s a working copy, made to be used and thrown out.`,
  }),
  skill({
    id: 'sci.bio.mutation', title: 'When a letter changes', facts: 'variants neutral noncoding causes-dna repair sickle',
    idea: 'A mutation is a change in DNA: a letter swapped, lost or added. Slips in copying cause some, and things like sunlight and smoke cause others. Many do nothing: they’re in DNA that builds no protein, or the new codon means the same amino acid. A swap can change one amino acid. A lost letter is often worse, because every codon after it is read wrong. It’s handed on to children only if it’s in an egg or a sperm.',
    hint: 'A swap touches one codon. Lose or add one letter, and everything after it shifts.',
    example: `\` THE CAT ATE THE RAT
\` THE CAR ATE THE RAT
\` THE CAA TET HER AT
> In the second line one letter was swapped. One word changed.
> In the third one letter was lost, and it’s still read in threes. All the rest is nonsense.`,
    make: {
      predict: [
        ['swap', (r) => {
          const kind = r.int(0, 2)
          for (;;) {
            const from = r.pick(SENSE), at = r.int(0, 2), to = from.slice(0, at) + r.pick([...RNA].filter((x) => x !== from[at])) + from.slice(at + 1), now = acid(to) === acid(from) ? 0 : acid(to) === '*' ? 2 : 1
            if (now !== kind || from === 'AUG') continue
            const all: readonly (readonly [string, string])[] = [['Nothing changes in it', now === 1 ? 'The two codons mean different things. Look them both up.' : 'The new codon doesn’t mean an amino acid at all.'], ['One amino acid is different', now === 0 ? 'Look them both up: they mean the same.' : 'The new codon doesn’t mean an amino acid. It means stop.'], ['The chain stops early', now === 0 ? 'The new codon still means an amino acid, and the same one.' : 'The new codon still means an amino acid.']]
            return { scene: { text: [`In the middle of a gene, a swap changes the codon ${from} to ${to}.`], rows: table([from, to, ...r.shuffle(CODONS).slice(0, 2)]) }, ask: 'What happens to the protein?', options: all.map(([t, w], i): Option => (i === now ? good(t) : opt(t, w))), then: [`Nothing. ${from} and ${to} both mean ${rowName(from)}.`, `It has ${rowName(to)} where it had ${rowName(from)}.`, `${to} means stop, so the rest of the chain is never built.`][now], why: ['Most amino acids have more than one codon, so many swaps don’t show.', 'That may matter a lot or not at all. It depends on what that spot does.', 'A chain cut short usually can’t do its job.'][now] }
          }
        }],
        ['frame', (r) => { const n = r.int(1, 9), lost = r.bool(), whole = n % 3 === 0; return { scene: { text: [`In a gene, ${n} ${n === 1 ? 'letter is' : 'letters in a row are'} ${lost ? 'lost' : 'added'}.`] }, ask: 'What happens to the codons after that spot?', options: [['They’re read just as before', `${n} isn’t a multiple of 3, so the reading shifts.`], ['They’re all read out of step', `${n} letters are ${n / 3 === 1 ? 'one whole codon' : `${n / 3} whole codons`}, so the reading stays in step.`]].map(([t, w], i) => (i === (whole ? 0 : 1) ? good(t) : opt(t, w))), then: whole ? `The chain is ${n / 3 === 1 ? 'one amino acid' : `${n / 3} amino acids`} ${lost ? 'shorter' : 'longer'}, and nearly all the rest is right.` : 'Every codon from there on is cut in the wrong place.', why: whole ? 'A ribosome counts in threes. Take out or put in a whole number of threes, and it doesn’t notice.' : 'A ribosome counts in threes, and it can’t tell that the count is off.' } }],
      ],
      word: [['lost', (r) => {
        for (;;) {
          const m = ['AUG', ...Array.from({ length: 4 }, () => r.pick(SENSE))].join(''), at = r.int(3, 6), cut = m.slice(0, at) + m.slice(at + 1), after = threes(cut)
          if (after.some((c) => acid(c) === '*') || chain(after) === chain(threes(m)).slice(0, after.length)) continue
          return { scene: { code: [`before  ${m}`, `after   ${cut}`], text: ['One letter was lost from this RNA. It goes on past what’s shown.'], rows: table(after) }, ask: `What do its first ${after.length} codons spell now? Type the letters for the amino acids.`, words: [chain(after)], why: `${after.join(' ')} reads ${chain(after).split('').join(', ')}. Before, it was ${chain(threes(m).slice(0, after.length)).split('').join(', ')}.`, look: 'Work from the “after” line. Cut it in threes from the left.' }
        }
      }]],
      number: [['slips', (r) => { const m = r.pick([1, 2, 3, 5, 6]), per = r.pick([100_000, 1_000_000]), miss = r.pick([100, 1000]), first = m * 1e9 / per, left = first / miss; return { scene: { rows: [['Letters to copy', `${m} billion`], ['Wrong at first', `1 in ${num(per)}`], ['Not caught when it’s checked', `1 in ${num(miss)} of those`]] }, ask: 'How many mistakes are left at the end?', num: count(left, 'mistakes'), slips: [[first, 'That’s before the checking.'], [first - left, 'That’s how many are caught.']], why: `${num(m * 1e9)} ÷ ${num(per)} = ${num(first)} at first, and ÷ ${num(miss)} leaves ${num(left)}. One good check after another makes a very good one.` } }]],
    },
    items: `
@all handed causes-dna
? Which of these changes could be handed on to a child?
= One in an egg cell
= One in a sperm cell
- One in a skin cell, from the sun ~ No child is made from a skin cell.
- One in a lung cell, from smoke ~ It stays in that lung, and in the cells that come from it.
> A change in your body’s other cells begins and ends with you.
@sure most-harm neutral
? Most of the differences between people’s DNA do harm.
= false
> Most have no effect that anyone can find. A few do harm, and a few turn out to help.
@wrong shifts variants
? Which line is wrong?
= Losing three letters in a row throws off every codon after them.
- Adding one letter throws off every codon after it. ~ Right. The count is off by one from there on.
- A swap can leave the protein just as it was. ~ Right. Several codons can mean the same thing.
- A swap can cut the chain short. ~ Right, when the new codon means stop.
> Three letters are one whole codon. The chain loses about one amino acid, and the rest stays in step.
@predict one-spot sickle
In the gene for part of hemoglobin, one swap puts valine where glutamic acid was. The rest of the chain is as it should be.
? How much can one amino acid matter?
= It can change the shape of a whole blood cell
- It can’t matter, with so many others in the chain ~ This one sits where chains can touch, and it’s sticky.
- It changes the person’s blood type ~ That’s another gene.
< The hemoglobin can stick together in long, stiff rods, and round red cells bend into a curve.
> That’s sickle cell. It’s one letter of DNA, and you can see what it does under a microscope.`,
  }),
  skill({
    id: 'sci.bio.punnett', title: 'Two copies of each gene', facts: 'mendel cat-dilute cat-hair tongue',
    idea: 'You have two copies of most genes, one from each parent. They can be different versions, and often one hides the other. The one that shows is called dominant, and the hidden one recessive. Each parent hands on one of its two copies, picked by chance. Put one parent’s two along the top of a square, the other’s down the side, and fill in four equally likely boxes. The hidden version shows only when it comes twice.',
    hint: 'Fill in four boxes. The hidden trait shows only in a box with two hidden copies.',
    example: `In cats, D gives a dark coat and hides d, which gives a paler one. Both parents are Dd.
| | D | d
| D | DD | Dd
| d | Dd | dd
> One box in four is dd, so each kitten has a 25% chance of being pale, with two dark parents.
> Each kitten is a new draw. Four kittens don’t have to come out three and one.`,
    make: {
      number: [
        ['percent', (r) => { const t = r.pick(TRAITS), [a, b] = r.pick(CROSSES), hidden = r.bool(), p = share(boxes(pair(t, a), pair(t, b)), (x) => x.includes(t.strong) !== hidden); return { scene: { text: [setup(t), `One parent is ${pair(t, a).join('')} and the other is ${pair(t, b).join('')}.`] }, ask: `What percent of their ${t.young} would you expect to ${look(t, hidden)}?`, num: count(p, '%'), slips: [[100 - p, `That’s the share that would ${look(t, !hidden)}.`], ...(p === 75 ? [[50, `Count the ${t.strong}${t.strong} box as well.`]] as const : [])], why: `The boxes are ${boxes(pair(t, a), pair(t, b)).map((x) => [...x].sort().join('')).join(', ')}. ${p === 0 ? 'None' : p === 100 ? 'All four' : `${p / 25} of the 4`} would ${look(t, hidden)}.` } }],
        ['expect', (r) => { const t = r.pick(TRAITS.slice(2)), [a, b] = r.pick(CROSSES.slice(0, 2)), hidden = r.bool(), n = r.int(2, 60) * 20, p = share(boxes(pair(t, a), pair(t, b)), (x) => x.includes(t.strong) !== hidden), v = n * p / 100; return { scene: { text: [setup(t), `You cross ${pair(t, a).join('')} with ${pair(t, b).join('')}, and get ${num(n)} ${t.young}.`] }, ask: `About how many of them would ${look(t, hidden)}?`, num: count(v, t.young), slips: [[n - v, `That’s about how many would ${look(t, !hidden)}.`]], why: `${p / 25} box${p === 25 ? '' : 'es'} in 4, so ${p}% of ${num(n)}: ${num(v)}. The real count lands near it, seldom right on it.` } }],
        ['two-genes', (r) => { const other = r.bool(), strongA = r.bool(), strongB = r.bool(), a = strongA ? 3 : 1, b = other ? 2 : strongB ? 3 : 1; return { scene: { text: ['In peas, R gives smooth ones and hides r, wrinkled. Y gives yellow ones and hides y, green. The two genes are handed on separately.', `You cross RrYy with Rr${other ? 'yy' : 'Yy'}, and draw a square with 16 equal boxes.`] }, ask: `How many of the 16 boxes are ${strongA ? 'smooth' : 'wrinkled'} and ${strongB ? 'yellow' : 'green'}?`, num: count(a * b, 'boxes'), slips: [[a + b, 'Both have to happen, so multiply.']], why: `${a} in 4 are ${strongA ? 'smooth' : 'wrinkled'}, and ${b} in 4 are ${strongB ? 'yellow' : 'green'}. Of 16 boxes that’s ${a} × ${b} = ${a * b}.`, look: 'Do one gene at a time, as shares of 4. Then multiply.' } }],
      ],
      choose: [['parents', (r) => {
        const t = r.pick(TRAITS.slice(2)), now = r.int(0, 2), n = r.int(20, 90) * 4, off = r.int(-3, 3), hid = now === 0 ? n / 4 + off : now === 1 ? n / 2 + off : 0
        const all = [['Both have one of each', 'That gives about 3 to 1.'], [`One has one of each, and the other has two ${t.hidden}`, 'That gives about half and half.'], [`One has two ${t.strong}, and the other has two ${t.hidden}`, `Then every one of them ${looks(t, false)}.`], [`Both have two ${t.hidden}`, `Then every one of them ${looks(t, true)}.`]]
        return { scene: { text: [setup(t)], rows: [false, true].map((h) => [t.is ? `${t.is[h ? 1 : 0].replace(/^./, (x) => x.toUpperCase())} peas` : `With ${h ? t.hides : t.shows}`, num(h ? hid : n - hid)]) }, ask: 'You don’t know the parents. Which copies do they have, going by these young ones?', options: all.map(([x, w], i) => (i === now ? good(x) : opt(x, w))), why: [`It’s close to 3 to 1. That’s two parents with one ${t.strong} each, hiding one ${t.hidden}.`, `It’s close to half and half. The parent with a ${t.strong} hides one ${t.hidden}, or none would ${look(t, true)}.`, `None ${looks(t, true)}, so every one got one ${t.strong}, and from the same parent each time.`][now] }
      }]],
    },
    items: `
@sure due own
? Two dark cats, both Dd, have had three dark kittens. That makes the fourth more likely than 25% to be pale.
= false
> The draw starts fresh each time. It’s 25% for the fourth, and it was 25% for the first.
@all rolling tongue
Rolling your tongue used to be taught as one gene with two versions, where rolling hides not rolling.
? Which findings go against that?
= In some pairs of identical twins, one can and one can’t
= Some people learn to do it
- Some people can and some can’t ~ One gene with two versions would give you that, too.
- More people can than can’t ~ That fits one gene just as well. It doesn’t tell you either way.
> Identical twins have the same genes. If they differ, something besides that gene is at work.
@wrong words mendel
? Which line is wrong?
- A recessive version can stay hidden for generations. ~ Right. It’s still handed on.
- One dominant copy is enough for it to show. ~ Right. That’s what the word means.
- Each parent hands on one of its two copies. ~ Right, and chance picks which.
= The dominant version is the one that most of them have.
> Dominant says which one shows when both are there. A rare version can be dominant, and a common one recessive.
@order mendel mendel
? Put this experiment with peas in order.
+ Cross purebred smooth peas with wrinkled ones
+ All the young ones are smooth
+ Cross those with each other
+ About a quarter are wrinkled
+ So the wrinkled version was hidden, not lost
> That was in the 1860s. Nobody had heard of a gene, and most people took it that traits blend like paint.`,
  }),
  skill({
    id: 'sci.bio.blends', title: 'When neither one hides', facts: 'cream blood codominant',
    idea: 'Not every pair of versions has a winner. A reddish-brown chestnut horse with one cream copy comes out gold: a palomino. With two, it’s nearly white. One copy does half the job. In blood it’s different again. A and B both show, side by side, so AB is a type of its own. O adds nothing, so either of the others covers it. The square still works. You just read the boxes another way.',
    hint: 'Fill in the four boxes first. Then ask what each pair of copies looks like.',
    example: `| Copies in the blood gene | Type
| A and A, or A and O | A
| B and B, or B and O | B
| A and B | AB
| O and O | O
> Type A can hide an O. Type O can’t hide anything.
> So two parents with type A can have a child with type O.`,
    make: {
      number: [
        ['horses', (r) => { const a = r.int(0, 2), b = r.int(0, 2), at = r.int(0, 2), copy = (n: number) => [...Array<string>(n).fill('C'), ...Array<string>(2 - n).fill('n')], p = share(boxes(copy(a), copy(b)), (x) => x.filter((y) => y === 'C').length === at); return { scene: { rows: [['No cream copy', 'chestnut, reddish brown'], ['One cream copy', 'palomino, gold'], ['Two cream copies', 'cremello, nearly white']], text: [`A ${HORSES[a]} mare and a ${HORSES[b]} stallion have a foal.`] }, ask: `What’s the chance, in percent, that the foal is ${HORSES[at]}?`, num: count(p, '%'), slips: [[100 - p, 'That’s the chance that it isn’t.']], why: `The mare has ${a} cream ${a === 1 ? 'copy' : 'copies'} and the stallion ${b}. ${p === 0 ? 'No box' : p === 100 ? 'Every box' : `${p / 25} of the 4 boxes`} ${p === 100 || p === 25 || p === 0 ? 'has' : 'have'} ${['none', 'one', 'two'][at]}.` } }],
        ['blood-odds', (r) => { const a = r.pick(BLOOD), b = r.pick(BLOOD), all = boxes(a, b), t = r.pick([...new Set(all.map(typeOf)), r.pick(TYPES)]), p = share(all, (x) => typeOf(x) === t); return { scene: { text: [`For blood type, one parent has ${saidPair(a)}. The other has ${saidPair(b)}.`] }, ask: `What’s the chance, in percent, that a child of theirs has type ${t}?`, num: count(p, '%'), slips: [[100 - p, 'That’s the chance of any other type.']], why: `The four boxes are ${all.map((x) => x.join(' and ')).join('; ')}. ${p === 0 ? 'None' : p === 100 ? 'All' : p / 25} of them ${p === 25 || p === 0 ? 'is' : 'are'} type ${t}.`, look: 'O shows only when it comes twice. A and B show whenever they’re there.' } }],
      ],
      all: [
        ['blood', (r) => { let a, b, can: Set<string>; do { a = r.pick(BLOOD); b = r.pick(BLOOD); can = new Set(boxes(a, b).map(typeOf)) } while (can.size === 4); return { scene: { text: [`For blood type, one parent has ${saidPair(a)}. The other has ${saidPair(b)}.`] }, ask: 'Which types can their children have?', options: TYPES.map((t) => (can.has(t) ? good(`Type ${t}`, 'It’s there among the four boxes.') : opt(`Type ${t}`, 'None of the four boxes gives it.'))), why: `The boxes are ${boxes(a, b).map((x) => x.join(' and ')).join('; ')}.` } }],
        ['who-parents', (r) => { const kid = r.pick(TYPES), all: string[][] = []; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) all.push([TYPES[i], TYPES[j]]); const can = (p: readonly string[]) => BLOOD.some((x) => typeOf(x) === p[0] && BLOOD.some((y) => typeOf(y) === p[1] && boxes(x, y).some((z) => typeOf(z) === kid))); const yes = r.shuffle(all.filter(can)), no = r.shuffle(all.filter((p) => !can(p))), n = r.int(Math.max(1, 5 - no.length), Math.min(4, yes.length)); return { scene: { text: [`A child has type ${kid} blood. You know the parents’ types, but not what they hide.`] }, ask: 'Which pairs of parents could that child have?', options: [...yes.slice(0, n).map(([x, y]) => good(`One with ${x}, one with ${y}`, 'With the right hidden copies, they could.')), ...no.slice(0, 5 - n).map(([x, y]) => opt(`One with ${x}, one with ${y}`, 'Whatever they hide, none of the boxes gives it.'))], why: { A: 'It needs an A, and no B. So one parent has type A or AB, and the other can hand on an A or an O.', B: 'It needs a B, and no A. So one parent has type B or AB, and the other can hand on a B or an O.', AB: 'It needs an A from one and a B from the other.', O: 'It needs an O from each. A parent with type AB has none to give.' }[kid], look: 'Type A could be A and A, or A and O. AB hides nothing, and neither does O.' } }],
      ],
    },
    items: `
@predict herd cream
Someone wants a herd of golden palominos, and breeds only palominos with palominos.
? What are the foals like?
= Half are palominos, on average
- Nearly all are palominos ~ Each parent hands on a cream copy only half the time.
- Three in four are palominos, on average ~ That would fit if gold were dominant. Here two copies look different from one.
- One in four are palominos, on average ~ That’s the share of chestnuts, and of nearly white ones.
< About a quarter are chestnut, half palomino and a quarter nearly white.
> Palomino can’t breed true. It takes one copy of each, and a pair like that never hands on only one kind.
@sure two-as blood
? Two parents with type A blood can have a child with type O.
= true
> If each hides an O, the child has a 25% chance of getting both.
@wrong markers blood codominant
Red blood cells can carry A markers, B markers, both or neither.
? Which line is wrong?
- Type AB cells carry both markers. ~ Right. Neither one hides the other.
= Someone with type A must have two A copies.
- Type O cells carry neither marker. ~ Right. The O copy doesn’t make one that works.
- One O copy can hide behind an A. ~ Right. That’s why type O can turn up as a surprise.
> A and O gives type A as well. From the outside you can’t tell the two apart.`,
  }),
  skill({
    id: 'sci.bio.x-linked', title: 'Genes on the X', facts: 'x-chrom colorblind orange',
    idea: 'Most chromosomes come in matching pairs. One pair is different: most females have two Xs, and most males have an X and a Y. The X carries many genes that the Y doesn’t have. So a male has one copy of those, and whatever it says, shows. That’s why red-green color blindness is much more common in men. It’s also why most orange cats are male, and why a cat that’s both orange and black is almost always female.',
    hint: 'A son gets an X from the mother and a Y from the father. A daughter gets an X from each.',
    example: `The mother cat is orange and black, with one X of each kind. The father is black.
| | Orange X | Black X
| Father’s X (daughters) | orange and black | black
| Father’s Y (sons) | orange | black
> Half of the sons are orange. None of the daughters is all orange, since the father’s X is black.`,
    make: {
      number: [
        ['kittens', (r) => { const [m, xs] = r.pick(MOTHERS), [f, x] = r.pick(FATHERS), sons = r.bool(), all = sons ? xs.map((y) => coat([y])) : xs.map((y) => coat([y, x])), want = r.pick([...new Set(all), sons ? 'all orange' : r.pick(['all orange', 'orange and black'])]), p = all.filter((c) => c === want).length * 50; return { scene: { text: ['In cats, one gene on the X makes the coat orange or black. A cat with one X of each kind is orange and black.', `${m}. ${f}.`] }, ask: `What percent of their ${sons ? 'sons' : 'daughters'} would you expect to be ${want}?`, num: count(p, '%'), slips: [...(p === 50 ? [[25, `That’s out of all the kittens. This asks about the ${sons ? 'sons' : 'daughters'}.`] as const] : []), [100 - p, 'That’s the share that isn’t.']], why: sons ? `A son has one X, and it’s the mother’s. ${p === 50 ? 'Half get each kind.' : `Here they’re all ${all[0]}.`}` : `A daughter gets one X from each parent. ${p === 50 ? 'What the mother hands on makes half of them one way and half the other.' : `Here they’re all ${all[0]}.`}` } }],
        ['color', (r) => { const m = r.int(0, 2), f = r.bool(), way = r.int(0, 2), sons = m * 50, both = f ? m * 50 : 0, carry = f ? (2 - m) * 50 : m * 50, [ask, v] = ([['sons are color blind', sons], ['daughters are color blind', both], ['daughters see color well but carry one copy', carry]] as const)[way]; return { scene: { text: ['Red-green color blindness sits on the X, and one normal copy is enough to see color well.', `The mother ${['has two normal copies', 'sees color well, with one copy for color blindness', 'is color blind'][m]}. The father ${f ? 'is color blind' : 'sees color well'}.`] }, ask: `What percent of their ${ask}, on average?`, num: count(v, '%'), slips: [...(v === 50 ? [[25, `That’s out of all the children. This asks about the ${way === 0 ? 'sons' : 'daughters'}.`] as const] : []), [100 - v, 'That’s the share that isn’t so.']], why: way === 0 ? `Sons get a Y from the father, so only the mother’s Xs count: ${v}%.` : `Every daughter gets the father’s one X, ${f ? 'with' : 'without'} the color blind copy, and one of the mother’s two. That makes ${v}%.` } }],
      ],
      all: [['can-be', (r) => { const [m, xs] = r.pick(MOTHERS), [f, x] = r.pick(FATHERS), sons = new Set(xs.map((y) => coat([y]))), girls = new Set(xs.map((y) => coat([y, x]))); return { scene: { text: ['In cats, one gene on the X makes the coat orange or black. A cat with one X of each kind is orange and black.', `${m}. ${f}.`] }, ask: 'Which kittens can these two have?', options: ([['An all orange son', sons.has('all orange')], ['A black son', sons.has('black')], ['An all orange daughter', girls.has('all orange')], ['A black daughter', girls.has('black')], ['An orange and black daughter', girls.has('orange and black')]] as const).map(([t, ok]) => (ok ? good(t, 'One of the four boxes gives it.') : opt(t, t.endsWith('son') ? 'A son’s one X is from the mother, and there isn’t one like that to give.' : 'It takes an X from each parent, and those two can’t come together here.'))), why: 'Sons go by the mother alone. Daughters need one X from each parent.' } }]],
    },
    items: `
@predict patches orange x-chrom
A stranger’s cat has patches of orange and black. You can’t see anything else.
? Male or female?
= Almost certainly female
- Almost certainly male ~ Most all-orange cats are male. This one needs two different Xs.
- Even odds ~ It would be, if the gene weren’t on the X.
< Female, nearly every time.
> It takes two Xs of different kinds, and most males have one. The rare male like this usually has an extra X.
@sure father-son x-chrom colorblind
? When a father and a son are both color blind for red and green, the son got it from the father.
= false
> A son gets the father’s Y, and the gene isn’t on it. The son’s X is from the mother, who may see color perfectly well.
@wrong lines x-chrom colorblind
A mother sees color well, and carries one copy for red-green color blindness. The father sees color well.
? Which line is wrong?
- Each son has a 50% chance of being color blind. ~ Right. It depends on which of the mother’s Xs comes.
- Each daughter has a 50% chance of carrying it. ~ Right.
- No daughter will be color blind. ~ Right. The father’s X covers for the other one.
= With two sons, one will be color blind and one won’t.
> It’s 50% for each, one draw at a time. Both could be, or neither.
@choose mosaic orange
A cat has one orange X and one black X.
? Why does it have patches, and not one mixed color?
= Early on, each cell shuts off one X by chance
- The orange hair grows in after the black hair ~ Each patch keeps its color for life.
- Each side of the cat came from one parent ~ Every cell got an X from both.
- The cat’s skin is orange where the sun hits it ~ The patches are there at birth.
> Each cell passes its choice on when it splits. So a patch of fur comes from cells with the same X shut.`,
  }),
  skill({
    id: 'sci.bio.pedigrees', title: 'Reading a family tree', facts: 'patterns x-chrom penetrance',
    idea: 'Write down who in a family has a trait, and you can often tell how it’s handed down. First, look for two parents without it and a child with it. It was hiding, so it’s recessive. Unless the gene is on the X, both parents carry it. Or two parents who have it, with a child who doesn’t. Then the other version was hiding, so it’s dominant. If you see neither, you may not be able to tell yet.',
    hint: 'Two without it have a child with it: recessive. Two with it have a child without it: dominant.',
    example: `| Person | Parents | Has it?
| Ana | not shown | no
| Ben | not shown | no
| Cal | Ana and Ben | yes
> Neither parent has it, and a child does. So it’s recessive.
> If the gene isn’t on the X, Cal has two copies, one from each parent. So Ana and Ben each carry one, and hide it.`,
    make: {
      all: [['carriers', (r) => {
        const { people, carry } = family(r), name = (i: number) => people[i].name, near = (i: number): string => { const p = people[i], up = p.parents?.find((x) => people[x].has), down = people.findIndex((q) => q.has && q.parents?.includes(i)); return down >= 0 ? `${name(down)}, a child of ${p.name}, has it, so one copy came from ${p.name}.` : `A parent, ${name(up!)}, has two copies and handed one on.` }
        return { scene: { text: ['This trait is recessive: it shows only with two copies.'], rows: [['Person', 'Parents', 'Has it?'], ...people.map((p) => [p.name, p.parents ? `${name(p.parents[0])} and ${name(p.parents[1])}` : 'not shown', p.has ? 'yes' : 'no'])] }, ask: 'Who must carry one hidden copy, for certain?', options: people.flatMap((p, i) => (p.has ? [] : [carry[i] ? good(p.name, near(i)) : opt(p.name, 'It could be so. Nothing in the table proves it.')])), why: 'Someone without it must be a carrier if a parent or a child of theirs has it. For anyone else you can’t be certain.', look: 'Find each person with it. Then look one step up and one step down.' }
      }]],
      predict: [['pattern', (r) => {
        const [x, y, a, b, c] = r.shuffle(CAST).slice(0, 5), way = r.int(0, 2), kids = r.shuffle([a, b, c]), n = r.int(1, 2)
        const has = (i: number) => (way === 0 ? i < n : way === 1 ? i >= n : i < n), parents = way === 0 ? ['no', 'no'] : way === 1 ? ['yes', 'yes'] : r.shuffle(['yes', 'no'])
        const odd = kids[0], all = [['It’s recessive', way === 1 ? 'Two parents with only recessive copies have nothing else to hand on. So every child would have it.' : 'One parent has it here. That fits a dominant trait just as well.'], ['It’s dominant', way === 0 ? 'Then the parent it came from would show it, and neither does.' : 'One parent has it here. That fits a recessive trait just as well.'], ['You can’t tell yet', way === 0 ? 'You can: find a child with it, and look at both parents.' : 'You can: find a child without it, and look at both parents.']]
        return { scene: { rows: [['Person', 'Parents', 'Has it?'], [x, 'not shown', parents[0]], [y, 'not shown', parents[1]], ...[a, b, c].map((k) => [k, `${x} and ${y}`, has(kids.indexOf(k)) ? 'yes' : 'no'])], text: ['One gene decides this trait, and it isn’t on the X.'] }, ask: 'How is it handed down?', options: all.map(([t, w], i) => (i === way ? good(t) : opt(t, w))), then: [`Recessive. ${odd} has it, and neither parent does.`, `Dominant. ${odd} doesn’t have it, and both parents do.`, 'Either way would give you this family.'][way], why: ['It must have been hidden in both parents.', `Both parents hid a version without the trait, and ${odd} got two of those.`, 'With one parent who has it and one who doesn’t, both stories work. You’d need more of the family.'][way] }
      }]],
      number: [['next', (r) => {
        const a = r.int(0, 2), b = a === 0 ? r.int(1, 2) : r.int(0, 2), k = r.int(1, 4), carry = r.bool(0.35), who = (n: number) => ['has no copy of it', 'carries one hidden copy', 'has the trait'][n], all = boxes(['x', 'x'].map((_, i) => (i < a ? 'h' : 'N')), ['x', 'x'].map((_, i) => (i < b ? 'h' : 'N'))), p = share(all, (x) => x.filter((y) => y === 'h').length === (carry ? 1 : 2)), v = all.filter((x) => x.filter((y) => y === 'h').length === (carry ? 1 : 2)).length, healthy = a === 2 && b === 2 ? 'with the trait' : a * b === 0 ? 'without the trait' : ''
        return { scene: { text: [`This trait is recessive, and its gene isn’t on the X. One parent ${who(a)}, and the other ${who(b)}.${healthy ? ` They have ${k === 1 ? 'one child' : `${k} children`}, ${k === 1 ? '' : 'all '}${healthy}.` : ` They have ${k === 1 ? 'one child' : `${k} children`} already.`}`] }, ask: `What’s the chance, in percent, that their next child ${carry ? 'carries one hidden copy' : 'has the trait'}?`, num: count(p, '%'), slips: [[100 - p, 'That’s the chance that it won’t.']], why: `${v === 0 ? 'None' : v === 4 ? 'All' : v} of the four boxes ${v < 2 ? 'gives' : 'give'} that. The children they already have change nothing: each one is a new draw.` }
      }]],
    },
    items: `
@number brother patterns
Two parents each carry one hidden copy of a recessive trait. Their daughter Mia doesn’t have the trait.
? What’s the chance that Mia carries a hidden copy? Give it to the nearest whole percent.
= 67 %
- 50 ~ That’s before you know anything about Mia. You know the box with two hidden copies is out.
- 25 ~ That’s the chance of having the trait.
- 75 ~ That’s the chance of not having the trait.
^ Draw the four boxes, and cross out the one that Mia can’t be in.
> Of the four boxes, one is ruled out. Two of the three that are left carry a copy: 2 ÷ 3 is 67%.
@sure skipped patterns
Rosa has a recessive trait. None of Rosa’s children has it, and neither does Theo, Rosa’s grandchild.
? The trait could still turn up in a child of Theo’s.
= true
> Rosa has two copies, so each of Rosa’s children got one for certain, and hides it. One of them may have handed it on to Theo.
@order read-tree patterns
? You want the odds for a couple’s next child. Put the steps in order.
+ Mark everyone in the family who has the trait
+ Look for a child with it whose parents both lack it
+ Finding one, call the trait recessive
+ Work out which copies the couple must have
+ Draw the square for the two of them
> You need to know which one hides before you can say what anyone carries.
@wrong claims patterns x-chrom penetrance
? Which line is wrong?
- A carrier can go a whole life without knowing it. ~ Right. Nothing shows.
= A recessive trait has to be rare.
- A dominant trait usually shows in anyone who has the copy. ~ Right. One copy is enough to show, with a few exceptions.
- A trait on the X can’t come to a son from the father. ~ Right. A son gets the father’s Y.
> Hidden and rare are two different things. Green is recessive in peas, and you can have a whole field of them.`,
  }),
] }
/** What a codon means, in words. */
function rowName(codon: string): string { return table([codon])[1][2] }
