# Writing math generators

Math has 342 skills in 26 strands. `data/math/skills.json` lists them all, and the app ships the ones marked `enabled`. This page is what you need to add a strand, on your own, beside others doing the same.

## The files

| File | What it holds |
|---|---|
| `data/math/skills.json` | The whole map: title, strand, tag, course, direct prerequisites, what each skill also practices, Common Core codes where sure |
| `src/gen/math/skills.gen.json` | The enabled skills as the app loads them. Written by `node scripts/math-map.ts`, never by hand |
| `src/gen/math/sN.ts` | One strand's generators, exported as `SN` |
| `src/gen/math/check/sN.ts` | The same strand's checkers, exported as `CHECK_SN`. Test code: the app never imports it |
| `src/gen/math/pictures.ts` | The skills of strands 1 to 4 that need a picture, with `check/pictures.ts` |
| `src/diagram/` | Diagrams: `types.ts` is the data, `draw.ts` the drawing, `say.ts` the words, `mark.ts` answers marked on one |
| `data/math/first-edges.json` | The edges between the first 37 skills, kept as they shipped (decision 126) |
| `src/gen/math/index.ts`, `check/index.ts` | The registries: one line a strand in each |

Tags: **G** is made by code. **GD** also needs a diagram, **M** a story, **H** hand-written items. G and GD skills can be on now. A prerequisite that isn't enabled is skipped over to the skills under it, so the order still holds (`scripts/math-map.ts`).

## The contract

`MathGenerator` is in `src/gen/math/types.ts`. It reuses mental math's `Problem`, `Answer` and `Step`.

```ts
interface MathGenerator {
  id: string                    // "ma.s3.04", as in the map
  v: number                     // bump it whenever a fixed seed's output changes
  when: string                  // one sentence: what the skill is for
  idea: string                  // how it works, 65 words at most
  softTime: [number, number, number]  // seconds a tier takes someone who knows it
  gen(r: Rng, tier: 1 | 2 | 3): Problem
  steps(p: Problem): Step[]     // the worked solution; the last line gives the answer
  slips?(p: Problem): Slip[]    // answers that common mistakes give, each with a note
}
type Checker = (prompt: string, picture: string) => Frac | boolean | Point
```

Rules that tests hold you to (`src/gen/math/math.test.ts`):

- **Two ways to every answer.** The checker sees only the prompt's text, and the words that go with its picture, and works the answer out another way (brute force, substitution, `calc()` on the printed expression). It shares no code with the generator. 10,000 seeds a tier have to agree.
- **Exact numbers only.** Use the `Dec` and `Frac` helpers in `build.ts`. No floating-point arithmetic decides an answer.
- **The prompt says the form it wants** whenever that isn't plain: "as a fraction in lowest terms", "as a mixed number", "as a decimal", "is what percent?".
- **The keypad can type it.** At most 9 digits and 4 decimal places; a fraction, a mixed number, or yes/no. Avoid yes/no at tier 2, which the math check uses.
- **`params` is everything `steps` and `slips` need**, as plain numbers, text or lists of text. Never keep state outside it.
- **Every line of working is true.** Any "a = b" between numbers is evaluated. A line with a letter or a "…" beside the equals sign is skipped, so read those yourself.
- **Prompts are at most 110 characters**, in glyphs the fonts have (listed in `verify.ts`): ² and ³ but no higher powers, √ but no ∛.
- **At least 20 different problems a tier**, so a session never repeats one. A different picture makes a different problem.
- **A picture has room for its labels.** `verifyPicture` fails on a label that touches a line or another label. Narrow the numbers, or give the label another place in `draw.ts`; don't make the text smaller.

Tier 2 is the standard problem: it's what the math check asks and what Stats predicts. Tier 1 is a first step, tier 3 is where the skill is really needed (a zero to hold a place, a borrow, a second step). `num`, `fraction`, `mixed`, `cutNum` and `yesNo` in `build.ts` set the difficulty for you.

A slip whose answer happens to be right is ignored when it's looked up, so you don't need to guard against it. List the likeliest first, and write the note about the mistake, not the learner. "That fits…" is better than "You…", because the code is guessing.

## Pictures

Wrap the problem: `drawn(num(...), { kind: 'triangle', angles: [50, 60, 70], texts: ['50°', '60°', '?'] })`. The data says what is there, with "?" on the part being asked for. Everything else follows from it: the drawing, its words for a screen reader, and what the checker reads. Keep the prompt short and leave the numbers in the picture.

- `check/see.ts` reads the words for a checker: a point on a number line, a point on a grid, labels with an x in them.
- `spot(...)` makes a problem answered on the picture ("Mark 3/4 on the number line."), on a `line` or a `grid` only. The prompt starts with "Mark", and tier 2 can't use it.
- To look at pictures: `node scripts/diagram-samples.mjs <folder> 4` writes SVG files, light and dark, for every skill that has them, with an `index.txt` of prompts, words and answers.

A new kind of diagram is a type in `types.ts`, a function in `draw.ts` and a sentence in `say.ts`. In the sentence, count places rather than giving a number the learner is meant to read.

## Adding a strand

1. In the map, set `"enabled": true` on the strand's G skills. Keep titles of enabled skills to 38 characters.
2. Write `sN.ts` and `check/sN.ts`, and add a line to each registry. Keep the skills in map order.
3. Run `node scripts/math-map.ts` (it keeps the edges that have already shipped), then `npx vitest run src/gen/math scripts`.
4. Read some. Tests can't tell when a question is dull or a line is clumsy.

After two branches that each add a strand are merged, run step 3 again.

Notes for later strands: 11.04 and 11.05 (the quadratic formula and the discriminant) keep to real roots, since complex ones belong to 10.17, after complex arithmetic. When a strand is first enabled, the app checks what the learner knows of it in one or more short math checks, with nothing to set up (decision 102).
