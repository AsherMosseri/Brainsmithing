# Writing math generators

Math has 342 skills in 26 strands. `data/math/skills.json` lists them all, and the app ships the ones marked `enabled`. This page is what you need to add a strand, on your own, beside others doing the same.

## The files

| File | What it holds |
|---|---|
| `data/math/skills.json` | The whole map: title, strand, tag, course, direct prerequisites, what each skill also practices, Common Core codes where sure |
| `src/gen/math/skills.gen.json` | The enabled skills as the app loads them. Written by `node scripts/math-map.ts`, never by hand |
| `src/gen/math/sN.ts` | One strand's generators, exported as `SN` |
| `src/gen/math/check/sN.ts` | The same strand's checkers, exported as `CHECK_SN`. Test code: the app never imports it |
| `src/gen/math/index.ts`, `check/index.ts` | The registries: one line a strand in each |
| `src/gen/math/map.ts` | The enabled skills alone, for code that needs the map but no generators (the fold's worker) |
| `src/gen/math/alg/` | Algebra: the notation and its reader (`expr.ts`), exact comparing (`norm.ts`), judging an answer and its form (`judge.ts`), text helpers for generators (`write.ts`) |
| `src/gen/math/check/algebra.ts` | Algebra for checkers, sharing nothing with `alg/` |
| `src/gen/math/seeds/` | The 10,000-seed runs, split so they run side by side. A new strand goes in the list in `run.ts` |

Tags: **G** is made by code. **GD** also needs a diagram, **M** a story, **H** hand-written items. Only G skills are on now. A prerequisite that isn't enabled is skipped over to the skills under it, so the order still holds (`scripts/math-map.ts`).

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
  mistakes?(p: Problem): Mistake[]  // the same for algebra answers, as text
}
type Checker = (prompt: string) => Frac | boolean | ((answer: string) => boolean)
```

Rules that tests hold you to (`src/gen/math/math.test.ts` and `seeds/`):

- **Two ways to every answer.** The checker sees only the prompt's text and works the answer out another way (brute force, substitution, `calc()` on the printed expression). It shares no code with the generator. 10,000 seeds a tier have to agree.
- **Exact numbers only.** Use the `Dec` and `Frac` helpers in `build.ts`. No floating-point arithmetic decides an answer.
- **The prompt says the form it wants** whenever that isn't plain: "as a fraction in lowest terms", "as a mixed number", "as a decimal", "is what percent?".
- **The keypad can type it.** At most 9 digits and 4 decimal places; a fraction, a mixed number, or yes/no. Avoid yes/no at tier 2, which the math check uses.
- **`params` is everything `steps` and `slips` need**, as plain numbers, text or lists of text. Never keep state outside it.
- **Every line of working is true.** Any "a = b" between numbers is evaluated. A line with a letter or a "…" beside the equals sign is skipped, so read those yourself.
- **Prompts are at most 110 characters**, in glyphs the fonts have (listed in `verify.ts`): ² and ³ but no higher powers, √ but no ∛. Algebra is drawn instead (below).
- **At least 20 different problems a tier**, so a session never repeats one.

Tier 2 is the standard problem: it's what the math check asks and what Stats predicts. Tier 1 is a first step, tier 3 is where the skill is really needed (a zero to hold a place, a borrow, a second step). `num`, `fraction`, `mixed`, `cutNum` and `yesNo` in `build.ts` set the difficulty for you.

A slip whose answer happens to be right is ignored when it's looked up, so you don't need to guard against it. List the likeliest first, and write the note about the mistake, not the learner. "That fits…" is better than "You…", because the code is guessing.

## Algebra

- **The notation.** `3x^2 − 5x`, `(x + 1)/(x − 2)`, `x^(−2)`, `√(2x)`, `cube root of (x)`, `x ≤ 4`, `3, −5`. Real minus signs, × only between numbers or in scientific notation, · for multiplying powers. `write.ts` builds it: `sum([[3, 'x'], [-5, '']])` is `3x − 5`, with no 1x and no "+ −".
- **Backticks** go round algebra in a prompt, a step, a note, `when` or `idea`: "Factor `x^2 + 5x + 6`." They mark what gets drawn. `Problem.prompt` is made without them, and that's what the checker sees and the log keeps, with ² and ³ for small powers. Plain arithmetic doesn't need them.
- **`algebra(id, tier, params, prompt, answer, form, letters)`** in `build.ts` makes the problem. The form is one of `MathForm` (`alg/types.ts`), and it decides which "Right value. Now …" notes apply. The prompt has to ask for it in words (`ASKS` in `verify.ts`). `letters` are the ones the pad shows, π included, and never fewer than the answer needs. Use `num` or `fraction` when the answer is just a number.
- **A checker** for algebra returns a test of the answer in place of a value: `worth(expr)`, `solvesQuadratic(eq)`, `solvesFor(eq, letter)`, `sameRay(inequality)` and others in `check/algebra.ts`. It tests what the answer is worth; `verify.ts` tests its form.
- **`mistakes`** takes the place of `slips` for these answers: the text the mistake gives, and the note.
- **Working** for an equation is checked against its solution, and every other "=" has to hold for all values. Keep each piece in backticks short: a long one is tested against a 320 px phone (`src/ui/katex.test.ts`).
- The answer has to be one the pad can type, and a test types them all (`src/app/mathpad-answers.test.ts`).

## Adding a strand

1. In the map, set `"enabled": true` on the strand's G skills. Keep titles of enabled skills to 38 characters.
2. Write `sN.ts` and `check/sN.ts`, and add a line to each registry. Keep the skills in map order.
3. Add the strand to `SPLIT` in `seeds/run.ts`. Run `node scripts/math-map.ts`, then `npx vitest run src/gen/math scripts src/ui/katex.test.ts src/app`. The graph changed, so bump `FOLD_VERSION` and its pin (`src/engine/fold.test.ts`).
4. Read some. Tests can't tell when a question is dull or a line is clumsy.

After two branches that each add a strand are merged, run step 3 again, with one bump of `FOLD_VERSION` for both.

Notes for later strands: 11.04 and 11.05 (the quadratic formula and the discriminant) keep to real roots, since complex ones belong to 10.17, after complex arithmetic. When a strand is first enabled, the app checks what the learner knows of it in one or more short math checks, with nothing to set up (decision 102).
