# Biology

24 skills in six units: finding out and what life is made of, cells, genes, how life changes, living together, and the body. What the lesson pages share is in `docs/lessons.md`.

Each lesson has one idea that explains something they've seen: where a tree's weight comes from, why orange cats are mostly male, why pineapple won't set in gelatin. A term comes after the idea it names. Nothing is asked for its own sake: no list of parts, no phases of mitosis by name.

## Worked out, not typed in

`src/gen/biology/kit.ts` has what the questions with answers to compute are made from, and `check.ts` gets each answer again another way, from the printed text.

| What | Made from | Checked by |
|---|---|---|
| RNA and proteins | The genetic code as one string of 64 letters | The code typed again, amino acid by amino acid, which the table on the screen has to agree with |
| Crosses, blood types, coats | The boxes of a square | Counting pairs of letters read from the question |
| Families | Copies handed down at random, and a carrier is someone who has one hidden copy in every way that fits | A parent or a child who has the trait |
| Dominant or recessive | Which of three kinds of family it is | Trying every pair of parents under both rules |
| Trees of animals | One tree of 12, with some names taken out and branches turned over | Following the lines on the page from each name |
| Things to sort | A list with a group and a note for each | A list of the same things typed apart |

## Where the facts are from

`data/lessons/biology.json`: 104 facts, each read on its page on December 25, 2026. NIH, CDC, NOAA, NASA, USGS and the Fish and Wildlife Service where they had it, then universities and museums. NCBI's bookshelf wouldn't open here, so its books aren't used. OpenStax and CK-12 aren't used, nor anything made from them.

Its test also looks after its own sources, as `scripts/lesson-sources.test.ts` does for the three older subjects.

## What it says simply

- A tenth of the energy passes up a food chain. The lesson says it's a rough rule, and runs from 1% to 15%.
- One gene, two versions, for pea seeds and cats' coats. Tongue rolling is there as one that was taught that way and isn't so.
- The share that has to be immune is 1 − 1/R₀. The note says the model treats everyone as equally likely to meet.
- Life in three groups, bacteria, archaea and those with a nucleus. The note says that ours may have grown out of the archaea.
- "Most females have two Xs, and most males an X and a Y."

## Health

Plain facts and no advice. Nothing about weight or diets, or about anyone's own body or family. Cancer starts with cells that go on splitting when they shouldn't, and sickle cell is what one letter can do. The family trees are made-up people with a trait that has no name.

## What will date

Carbon dioxide (`co2`) has world averages through 2023. `eagles` counts through 2019, and `flu` and `measles` are what the CDC says now. The rest should keep.

## What it leaves out

Lab tools for DNA (cutting it, sorting it by size, editing it), the names of the steps inside photosynthesis and respiration, plant hormones, how embryos grow, and most of the body: digestion, kidneys, bones.
