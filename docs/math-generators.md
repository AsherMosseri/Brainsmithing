# Writing math generators

Math has 342 skills in 26 strands. `data/math/skills.json` lists them all, and the app ships the ones marked `enabled`. Since fold version 19 that's all of them (decision 421). This page is what you need to add a strand, on your own, beside others doing the same.

## The files

| File | What it holds |
|---|---|
| `data/math/skills.json` | The whole map: title, strand, tag, course, direct prerequisites, what each skill also practices, Common Core codes where sure |
| `src/gen/math/skills.gen.json` | The enabled skills as the app loads them. Written by `node scripts/math-map.ts`, never by hand |
| `src/gen/math/sN.ts` | One strand's generators, exported as `SN` |
| `src/gen/math/check/sN.ts` | The same strand's checkers, exported as `CHECK_SN`. Test code: the app never imports it |
| `src/gen/math/stories/` | The story frames, by strand and skill, in a chunk of their own. `story.ts` beside it turns a skill's frames into a generator |
| `src/gen/math/check/story.ts` | One line a frame: what the printed story says, and how to work it out. Test code |
| `src/gen/math/later/` | Makers that load with the stories (decision 226): lines, functions, systems and inequalities. `late.ts` beside it holds their place in the main file until then, and `kit.ts` has what they share |
| `src/gen/math/later/geo/` | Strands 17 to 20 (decisions 240 and 375), in a file of their own that loads with the stories too. `kit.ts` there has the way a skill is written, roots, the table of sines, rounding, and places for a figure |
| `src/gen/math/later/chance/` | The later skills of strand 22 and all of 23 but its two stories (decision 246), in a file of their own that loads the same way. They're written with the geometry kit's `skill()`; `kit.ts` there has counting, choosing and wording ("a, b and c", "three") |
| `src/gen/math/later/fun/` | Strands 12 and 13: functions, exponentials and logs, in a file of their own that loads the same way (decision 375). They're written with the geometry kit's `skill()`; `kit.ts` there has polynomials as printed, smooth graphs through grid points, and logs and powers of e to thirty places for rounded answers |
| `src/gen/math/later/poly/` | The later skills of strands 10 and 11, and strand 14: dividing polynomials, roots, graphs of parabolas and polynomials, rational and radical expressions. `kit.ts` there has polynomials as lists of numbers, with dividing and the working for it. The main file has only `s10-later.ts`, `s11-later.ts` and `s14.ts` |
| `src/gen/math/later/seq/` | Strands 15 and 16: sequences, series, complex numbers and matrices |
| `src/gen/math/later/trig/` | Strand 21: trigonometry past the right triangle, triangles without a right angle, vectors, polar coordinates and conics, in a file of their own that loads the same way. `kit.ts` there has the exact values around the circle, each a fraction times a root, and angles written either way. `s21-proofs.ts` is all written by hand |
| `src/gen/math/later/disc/` | Strands 24 and 26, log scales (13.12) and the statistics about judging (22.11, 22.12, 22.13, 22.16), in a file of their own that loads the same way. `kit.ts` there has numbered claims to judge (`judged`, `mixOf`), words to pick from (`four`) and small networks; `ideas.ts` makes a skill from a bank of contest ideas (`bank`). The map's side of them is `s24.ts`, `s26.ts` and `judging.ts` |
| `src/gen/math/later/proof/` | Geometry written by hand: names and planes (17.01), nets (17.11), cuts and spins (17.15), matching parts (18.06), proofs (18.08 and 18.14), constructions (18.16) and "if and then" (18.17), in a file of their own that loads the same way. `kit.ts` there has how an item is written, with other letters each time; `steps.ts`, how a proof's lines become questions (a step "uses directly" only what its own reason needs). An item marked `plain` is never its lesson's first example. Where the answer is a line's number, no number, nor the last line or the next one down, may be right in more than about a third of a kind's items; a test counts them. The map's side is `hand.ts`, and the checkers are `check/handmade.ts`, which works a proof out from its figure and its rules (`deduce.ts`), folds nets and samples cuts |
| `src/gen/math/later/calc/` | Strand 25: limits, derivatives and integrals, in a file of their own that loads the same way. `kit.ts` there has polynomials with their slopes and areas, and the notation. The stories of 25.11 and 25.12 are in `stories/s25-best.ts` and `s25-rates.ts`. Checkers use no rule of calculus: `check/calculus.ts` goes closer and closer, measures between two near places, or adds up thin strips |
| `data/math/sources.json` | The page behind each figure from the world in the problems |
| `src/gen/math/later/pictures.ts` | The skills of strands 1 to 4 that need a picture, with `check/pictures.ts` |
| `src/diagram/` | Diagrams: `types.ts` is the data, `draw.ts` the drawing, `say.ts` the words, `mark.ts` answers marked on one. `figure.ts` draws geometry’s figures and shapes on a grid, and `chance.ts` scatter plots, two-way tables, trees, bell curves, Venn diagrams, spinners, a shape in a shape and Pascal’s triangle. `plots.ts` draws curves by their rules (polynomials, roots, exponentials, one line over another) and the rows of a synthetic division. `solids.ts` draws solids unfolded, cut and spun. Each loads with its makers |
| `data/math/first-edges.json`, `edges-119.json`, `edges-149.json`, `edges-182.json`, `edges-203.json`, `edges-263.json`, `live-edges.json` | The edges between the first 37 skills, between the 119 live in fold version 11, the 149 live in version 12, the 182 live in version 13, the 203 live in versions 14 and 15, the 263 live in versions 16 and 17 and the 334 live in version 18, kept as they shipped (decisions 126, 221, 232, 245, 374, 410 and 422). When a new version goes live, rename the last one and write the next from its `skills.gen.json` |
| `src/gen/math/index.ts`, `check/index.ts` | The registries: one line a strand in each |
| `src/gen/math/map.ts` | The enabled skills alone, for code that needs the map but no generators (the fold's worker) |
| `src/gen/math/alg/` | Algebra: the notation and its reader (`expr.ts`), exact comparing (`norm.ts`), judging an answer and its form (`judge.ts`; points, lines and inequalities in `plane.ts`), text helpers for generators (`write.ts`) |
| `src/gen/math/check/algebra.ts` | Algebra for checkers, sharing nothing with `alg/`. `check/plane.ts` and `check/lines.ts` do the same for graphs, lines and systems |
| `src/gen/math/seeds/` | The 10,000-seed runs, split so they run side by side. A new strand goes in the list in `run.ts`. Geometry's strands run fewer there, since making one of those problems means drawing it: 3,000 a tier, and 1,500 for circles and trigonometry. So do eleven skills of strands 10, 12, 14, 24 and 25, named one by one in `FEWER`. A strand that takes too long for one file is split by the start of its skills' ids (`'s21.0'`). A checker that tries hundreds of numbers shouldn’t make a new error for each one that has no value: that takes longer than the arithmetic. Run 10,000 once before a change to one of them ships |

Tags: **G** is made by code. **GD** also needs a diagram, **M** a story, **H** hand-written items, picked and put together by code. An M skill needs at least 30 frames before it's switched on, and an H skill at least 30 different problems. A prerequisite that isn't enabled is skipped over to the skills under it, so the order still holds (`scripts/math-map.ts`).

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
  kinds?: [string[], string[], string[]]  // its kinds of problem, each at the tier it first comes
  kindOf?(p: Problem): string   // which one a problem is
  alike?(p: Problem): string | null  // the same for two problems that differ only in letters or in how they're drawn
  tells?(p: Problem): boolean   // every problem of its kind has the same answer
  leads?(p: Problem): boolean   // whether it can be the worked example beside the lesson's words; false for one that doesn't need the idea. A plain skill can have its line in leads.ts instead
}
type Checker = (prompt: string, picture: string, choices?: readonly string[]) => Frac | boolean | string | Point | ((answer: string) => boolean)
```

Rules that tests hold you to (`src/gen/math/math.test.ts` and `seeds/`):

- **Two ways to every answer.** The checker sees only the prompt's text, and the words that go with its picture, and works the answer out another way (brute force, substitution, `calc()` on the printed expression). It shares no code with the generator. 10,000 seeds a tier have to agree.
- **Exact numbers only.** Use the `Dec` and `Frac` helpers in `build.ts`. No floating-point arithmetic decides an answer.
- **The prompt says the form it wants** whenever that isn't plain: "as a fraction in lowest terms", "as a mixed number", "as a decimal", "is what percent?".
- **The keypad can type it.** At most 9 digits and 4 decimal places; a fraction, a mixed number, or yes/no. Tier 2, which the math check uses, has no yes/no, no graphs to pick from and nothing to mark: a guess shouldn't place a skill.
- **`params` is everything `steps` and `slips` need**, as plain numbers, text or lists of text. Never keep state outside it.
- **Every line of working is true.** Any "a = b" between numbers is evaluated. A line with a letter or a "…" beside the equals sign is skipped, so read those yourself.
- **Prompts are at most 110 characters** (a story, 280, its question 130), in glyphs the fonts have (listed in `verify.ts`): ² and ³ but no higher powers, √ but no ∛, and "!" only after a number, for a factorial. Algebra is drawn instead (below).
- **At least 20 different problems a tier**, so a session never repeats one. A different picture makes a different problem.
- **A picture has room for its labels.** `verifyPicture` fails on a label that touches a line or another label. Narrow the numbers, or give the label another place in `draw.ts`; don't make the text smaller.

Tier 2 is the standard problem: it's what the math check asks and what Stats predicts. Tier 1 is a first step, tier 3 is where the skill is really needed (a zero to hold a place, a borrow, a second step). `num`, `fraction`, `mixed`, `cutNum` and `yesNo` in `build.ts` set the difficulty for you.

**Kinds.** A tier often holds problems that are worked in different ways: a line through two points, and an upright line, which has no slope. Name them in `kinds`, at the tier where each first comes, and say which one a problem is in `kindOf` (a story's frames are grouped with `as('kind', [...])`). A lesson then shows a worked example of every kind before it asks one (decision 230), and the explanation shows the first kind listed, so put the plainest there. Two problems are the same kind when someone who followed one could do the other. Skills without `kinds` show two examples from tier 1. `kinds.test.ts` checks the lists against what's made, and that a kind has enough problems.

**Steps are read by someone who can't do it yet.** One thing a line, in plain words. A sign that changes gets its own few words ("That’s a negative, so < turns into >"). End the last line with a colon and the result ("Divide both sides by 5: `x = 3`") where you can: when the line is left to finish, its first words stay.

**A geometry skill is a list of ways of asking**, each with its kind, how often it comes at each tier, how it's made, its working and its slips: `skill(id, when, idea, [{ kind, at: [6, 0, 0], make, steps, slips }])`. Its `when` and `idea` are there too, and load with it. The strand file has only what the planner needs: `lateAll(id, v, softTime, kinds)`.

- **`same`** says what makes two problems of that way the same one, whatever their letters: `same: (v) => ['one', v.k]`. Left out, it's the kind and every number on screen. A problem that is the same isn't asked while there's another in reach, so an example never comes back with new letters on it.
- **`apart: true`** makes a problem again when one of its listed slips would come to the right answer, so nobody gets it right by a wrong way. A pattern in its place (`apart: /upside down/`) names the notes that may.
- **`told: true`** is for a question that needs a sentence or two before it ("A bag has 3 red and 5 blue marbles. Two are picked at random, without putting the first back."). It's laid out as a story is, the situation and then the question, and can be as long as one. Its key for `same` counts numbers written as words too.
- **`tells: true`** is for a way whose problems all have one answer ("HL"). Its example would give the next answer away, so after it the next problem can be of any kind shown so far.
- **A corner is never X when a label has an x in it.** By custom, x would be the side across from X. `trio(r, true)` leaves that set of letters out.
- **Working that solves for x** takes one move a line: `solveLine(a, b, c, d, x)`.

**A probability question says everything it takes for granted:** fair, picked at random, put back or not, whether order matters, "at least", "or both". It names the form of its answer. An answer of 0 or 1 only comes up where the answer is a decimal, since a fraction keypad would hint that it isn't one. A checker for these lists every outcome and counts, where the maker multiplies.

A slip whose answer happens to be right is ignored when it's looked up, so you don't need to guard against it. List the likeliest first, and write the note about the mistake, not the learner. "That fits…" is better than "You…", because the code is guessing.

## Algebra

- **The notation.** `3x^2 − 5x`, `(x + 1)/(x − 2)`, `x^(−2)`, `√(2x)`, `cube root of (x)`, `x ≤ 4`, `3, −5`. Real minus signs, × only between numbers or in scientific notation, · for multiplying powers. `write.ts` builds it: `sum([[3, 'x'], [-5, '']])` is `3x − 5`, with no 1x and no "+ −".
- **Backticks** go round algebra in a prompt, a step, a note, `when` or `idea`: "Factor `x^2 + 5x + 6`." They mark what gets drawn. `Problem.prompt` is made without them, and that's what the checker sees and the log keeps, with ² and ³ for small powers. Plain arithmetic doesn't need them.
- **`algebra(id, tier, params, prompt, answer, form, letters)`** in `build.ts` makes the problem. The form is one of `MathForm` (`alg/types.ts`), and it decides which "Right value. Now …" notes apply. The prompt has to ask for it in words (`ASKS` in `verify.ts`). `letters` are the ones the pad shows, π included, and never fewer than the answer needs. Use `num` or `fraction` when the answer is just a number.
- **A checker** for algebra returns a test of the answer in place of a value: `worth(expr)`, `solvesQuadratic(eq)`, `solvesFor(eq, letter)`, `sameRay(inequality)` and others in `check/algebra.ts`. It tests what the answer is worth; `verify.ts` tests its form.
- **`mistakes`** takes the place of `slips` for these answers: the text the mistake gives, and the note.
- **Working** for an equation is checked against its solution, and every other "=" has to hold for all values. Keep each piece in backticks short: a long one is tested against a 320 px phone (`src/ui/katex.test.ts`).
- The answer has to be one the pad can type, and a test types them all (`src/app/mathpad-answers.test.ts`).

- **Sets and remainders.** `A and B`, `A or B`, `not A`, `{2, 4}` and `47 ≡ 5 mod 6`, in backticks, are drawn with ∩, ∪, ′ and ≡. In plain text they read as words. A list of every number that fits is the form `set`: ask "… List every one." and it's typed as `1, 3`, in any order.

### Points, lines and inequalities

| Form | Takes | Asks for |
|---|---|---|
| `pair` | (x, y), or (x, y, z), any equal numbers | the point |
| `system` | a point, "No solution" or "Every point on the line" | the solution |
| `points` | every point, in any order, or "No solution" | all of them |
| `slope` | a number or "Undefined" (typed, "none" and "no slope" are the same) | "If it has none, say undefined." wherever it could be |
| `line` | any equation of the line | |
| `slope-int` | y = mx + b, its right side in any order | "slope-intercept form" |
| `point-slope` | y − k = m(x − h) through any point of the line | "point-slope form" |
| `standard-line` | Ax + By = C with no fractions, any multiple, either sign | "in standard form, `Ax + By = C`, with no fractions" |
| `region`, `region-y` | any inequality with the same points; `region-y` wants y alone | |
| `interval`, `interval-any` | −2 < x ≤ 5, or two rays with "or"; the second adds the word answers | |
| `set` | numbers in any order, each once | "List the numbers." |
| `circle` | (x − h)² + (y − k)² = r², its two squares in either order | "as `(x − h)^2 + (y − k)^2 = r^2`" |
| `curve` | any equation of the same line, parabola, circle, ellipse or hyperbola | "What equation…" |

### Fractions with x in them, logs, intervals, complex numbers and matrices

| Form | Takes | Asks for |
|---|---|---|
| `rational` | one polynomial over another in lowest terms, factored or not | "Simplify", "as one fraction" |
| `quotient` | a polynomial, plus any remainder over the divisor | "Write any remainder over the divisor." |
| `one-log`, `logs` | one log with nothing in front, or logs of single letters and numbers | "as one log", "as a sum or difference of logs" |
| `log-base` | logs of the base the question names, and no others | "using natural logs only" |
| `log-solutions` | every solution, exactly, with a log or a power of e left in | "Give every exact answer, with logs." |
| `log-eq`, `power-eq` | log_2(8) = 3, and 2^3 = 8 | "as an equation with a log", "with an exponent" |
| `span` | [2, 5) or (7, ∞), typed with ∪ | "in interval notation" |
| `between` | the stretch from one x to another, whether its ends count or not | "as an inequality in x" |
| `complex` | a + bi, either part a fraction or a root | "as `a + bi`" |
| `matrix` | numbers in rows, `[1, 2; 3, 4]`. The pad opens as its empty boxes (`startFor`) | "What matrix…" |

### Trigonometry and vectors

| Form | Takes | Asks for |
|---|---|---|
| `exact-value` | a number with any root or e in it, a root on the bottom, `√(2 − √3)/2` or `5(e^2 − 1)` too, or "undefined" (always a button) | "the exact value" |
| `trig` | anything always equal and as short as the kept answer | "Simplify", "as short as you can write it" |
| `wave` | y = and any equal rule: sin(x + π/2) for cos x | "What equation, starting with y =," |
| `vector` | ⟨3, −2⟩, typed into boxes. Round parentheses get another go | "What vector…" |
| `polar` | (r, θ). Another name for the same place gets another go when the kept one has r above 0 and an angle from 0 up to 2π | "polar coordinates" |

`sin^2 x`, `sin 2x`, `sin(x + π)`, `arcsin(1/2)` and `sin 30°` are all read. An `ƒ` in an answer's `letters` puts the six functions on the pad, and `∿` only sine and cosine. θ, ⟨ and ⟩ are drawn only inside backticks: the reading font has none of them.

### Calculus

| Form | Takes | Asks for |
|---|---|---|
| `limit` | a number, ∞ or −∞ (a key), or "does not exist" (always a button). That button gets another go when the limit is ∞ or −∞ | "What is the limit…" |
| `rule` | any equal function, however it's put together, once its arithmetic is done | "What is the derivative…" |
| `antiderivative` | anything that differs from the kept one by a constant and has its + C. Without the C it gets another go. `letters` needs a `C` | "End with + C." |

In backticks: `limit as x goes to 3 of (x^2 − 1)`, `limit from the left as x goes to 0 of (1/x)`, `integral from 0 to 3 of (x^2) dx`, `integral of (2x) dx`, `d/dx (x^3)` and `f'(x)`. They're drawn with lim, ∫ and ′, and read as those words in plain text. An `ℓ` in an answer's `letters` puts ln on the pad.

In the notation, `log_2(8)` has its base after a low dash, `log(100)` is base 10, and `infinity` is ∞. The pad's log key opens a box for the base, and leaving it empty means 10.

**Room at 320 px.** `needsRoom` in `src/ui/dock.ts` says which questions keep the keypad docked at the bottom of a phone: ones with a picture, a story, a matrix, one of the forms above, or drawn algebra longer than two lines. A new form with a tall question or a tall answer goes in its list.

An answer in words that a kind of question can have is named in every question of that kind ("Answer as (x, y), or say no solution."), or has its button on the pad every time. Then neither gives anything away.

**Exact answers.** Set `exact: true` on an answer with a root or π in it. A decimal close to it then gets "Now give it exactly…" and another go, not a wrong. The prompt says "in simplest radical form" or "in terms of π". π over a number is written `(5π)/6`, the whole top over the bottom, so that it's drawn as one fraction.

**Answers to round.** Give `raw`, the value before rounding, beside the rounded one. The prompt says to what place. A number typed with places to spare, or one step off in the last place, gets another go; two steps off is wrong (decision 235). `settled()` in the geometry kit turns down numbers where the table's three places and a calculator's nine would round differently, or that sit close to where rounding turns.

A right line in another form gets "Right value. Now …" and another go, never a wrong. `judge.test.ts` has the accept and reject cases: add to them whenever a form changes.

## Story skills

A story skill is a list of **frames**: situations written by hand, with numbers filled in by code. In the strand file it's `storySkill({ id, v, when, idea, softTime })`, with no `gen` of its own. Its frames go in `stories/` under its id.

```ts
interface Frame {
  key: string                   // unique in the skill, and kept: sessions remember it
  tiers: readonly Tier[]
  pick(r, tier): numbers | null // null: try again
  story(v): string              // one to three short sentences
  ask(v): string                // one question, with the form and unit wanted
  solve(v): { value, money?, frac?, steps, slips }
  extra?: { lo, hi, step, text, spare? } // at tier 3 only: a sentence with a number nobody needs
}
```

- **At least 30 frames a skill, 15 a tier and 5 with an extra number.** Thirty different situations and structures, not one sentence with thirty nouns. Fifteen a tier is what keeps a session from telling a story twice.
- **Numbers stay sensible** through `pick`: whole people, plausible speeds and prices, an answer someone could say out loud. Limit what the numbers come to as well as each one: a walk at 18 to 25 minutes a mile, adults at a fifth to three fifths of a crowd, a gift card that runs out evenly. `kinds.test.ts` holds some of these.
- **No sentence starts with a digit.** `Say(n)` writes a small number as a word.
- **The extra number is named in the working** when `extra` has `spare`: "minutes" gives "You don’t need the 7 minutes." before the first line. Its sentence goes before a line on what to work with ("Use a calculator.").
- **The question names the form and the unit**: "How many vans are needed?", "in dollars", "as a decimal", "as a fraction in lowest terms". Money is typed without the dollar sign.
- **Steps say why, not only what.** The first line is about the situation ("The leftover people still need a van, so round up"), and the arithmetic comes after it.
- **The checker is a second solution.** For each frame, `check/story.ts` has the printed text with `#` for each number and `..` for what doesn't matter, and an expression on those numbers in the order they're printed. Write it from the printed story, not from the frame's code. Every printed story has to match exactly one line.
- **Settings**: everyday ones a teenager would know, neutral about food, faith and family. Nothing about bodies, dieting, illness, alcohol, gambling or weapons. People are "they".
- **Read each frame back with several sets of numbers**, trying to misread it. Which number is the whole? Does "left" mean time or things? Is the extra number tempting for a fair reason?

An algebra story gives `algebra: { text, form, letters }` and `mistakes` in place of `value` and `slips`, and its question names the letter: "What expression gives…", "What equation, starting with y =, gives…". Its line in `check/story.ts` compares what's typed with an expression or an equation on the printed numbers. A frame can use `x` for its own number; the extra one is `more` then.

A skill's frames go in the list in `stories/index.ts`, and its lines in `STORIES`. Frames and the makers in `later/` are loaded by `loadStories()`, which the session screen waits for. In a test, `import '…/stories/load-now.ts'` first. Bump the skill's `v` when a frame changes what a seed gives: a paused session showing a story from the old version then starts fresh.

## Claims, and estimates

- **Numbered lines.** A told prompt can hold claims or the lines of a proof: `(1) … (2) …`, then one question. Each gets a line of its own on the page, a size smaller than other stories on a phone, so that a proof and its figure show together or nearly. The whole may run to 380 characters. Answers are typed as numbers ("1, 3"), so tier 2 can ask for a judgment without a guess at yes or no.
- **A judged claim** is `[says, holds, why]`. The checker holds its own key: a rule or a sum where there is one, and otherwise a list by phrase that has to know every claim, so that one it doesn't know fails.
- **`near`** is an estimate: `{ q: 'About how many …', near: 1482800 }`. Anything within 3 times either way is right. The working rounds as someone would in their head, and its last number has to be right by the same rule. No answer may need more than 9 digits.
- **Contest problems** are the app's own. Never use one from a contest, a book or a site, or one with its numbers changed.

## Pictures

Wrap the problem: `drawn(num(...), { kind: 'triangle', angles: [50, 60, 70], texts: ['50°', '60°', '?'] })`. The data says what is there, with "?" on the part being asked for ("marked ?" in the words). Everything else follows from it: the drawing, its words for a screen reader, and what the checker reads. Keep the prompt short and leave the numbers in the picture.

- `check/see.ts` reads the words for a checker: a point on a number line, a point on a grid, labels with an x in them.
- `spot(...)` makes a problem answered on the picture ("Mark 3/4 on the number line."), on a `line` or a `grid` only. The prompt starts with "Mark", and tier 2 can't use it.
- To look at pictures: `node scripts/diagram-samples.mjs <folder> 4` writes SVG files, light and dark, for every skill that has them, with an `index.txt` of prompts, words and answers.

- **A coordinate plane** is a `grid` with any of `points`, `lines` (dashed or not, named or not), `shade` (which side of which lines), `runs` (pieces of a graph, each end a filled circle, an open one or an arrow) and a `curve` (a parabola). Give a line by two grid points it goes through. Ask only for what sits on a grid point, and keep two lines well apart in direction so that where they cross is plain. The words never say where two lines cross: each line's list of grid points has the shared one in it. A piece or a curve that goes on is said to, "past the edge, with an arrow", and drawn with one. `table` is a two-row table.
- **Four graphs to pick from:** `pick(r, id, tier, params, prompt, right, wrong)`, tier 3 only. Each wrong one is a slip someone would make and has a `why`, shown when it's chosen. The four are drawn small under "Graph A" to "Graph D", and each one's words are its button's description. A last argument gives another word where they aren't graphs: hand-written geometry has "Picture A", on the button, in the verdict, in the working and in the log. Lines on them go by P and Q, never A to D. No two of the four may draw the same picture: `verify` compares what's drawn, so the same two lines in another order fail (`lookOf` in `plane.ts`).

- **A figure** (`kind: 'figure'`) is named places with sides, angles and maybe a circle, given in any units and drawn to scale: triangles, four-sided shapes, chords, tangents, arcs. A side is `['AB', '7', '|']`: where, its label, and its marks (`|` a tick, `>` an arrow for parallel, `-` dashed). An angle is `['BAC', '40°', '(']`, at the middle letter, with an arc for each `(` or a square corner for `#`. A capital letter is a name that's shown; a small one only holds a line's end. An `n` in the marks says that a label is a number to call the part by. `of` is what the words open with, and it mustn't say more than the picture shows. The words list what's marked, not what follows from it.
- **Shapes on a grid** are `shapes` on a `grid`: corners in order, a name for each or none, and `dash` for the one that moves.
- **A label belongs to what it's nearest.** In `sketch.ts`, `owner` says which place or line a label is for. One that could be taken for another corner's or another line's counts as crowded, as one that touches a line does. `clear` keeps a label away from others. `figure.ts` sets these for every label it draws.
- **Equal angles side by side** have a gap between their arcs and a tick across each, so they don't look like one angle. A length that crosses the edge of its circle is measured off to the side.
- **`letters: true`** on a figure has its words name every angle by three letters. The question should do the same.
- **Not every figure has room for its labels** at every size. Put `tight: true` on that way of asking, and one that comes out crowded is made again with other numbers.

- **Waves, ovals, hyperbolas and arrows** are `waves`, `conics` and `arrows` on a `grid` (`turns.ts`). `pi` on a grid counts its x-axis in parts of π, so many squares to one. A wave's `turn` is in squares too.
- **An angle in a circle** is a `turn`, and **a polar grid** is a `polar`, with points by ring and spoke, or a curve r = a + b·f(nθ).

- **Shading under a curve** is on a `grid` with `plots`: `bars` stand side by side on the axis across, and `fill` shades from one x to another, between the first plot and the next one, a line, or the axis. The words say where it starts and stops and how tall each bar is, never the area.
- **`brief`** on a `grid` says its `runs` in fewer words, for a graph with several holes and jumps.

- **A network** is a `net` (`nets.ts`): places by letter, and lines as `['AB', '7']`, with `true` after it for one drawn thick. Keep lines from crossing and from passing close to a place (`net()` in the disc kit).
- **An axis whose spaces multiply** is a `line` with `names`: what's written under each tick in `show`.

A new kind of diagram is a type in `types.ts`, a function in `draw.ts` and a sentence in `say.ts`. In the sentence, count places rather than giving a number the learner is meant to read.

## A blind packet

`node scripts/math-packet.ts <folder> [skills] [how many each] [seed]` writes problems for someone else to solve: `packet-sN.txt` with the questions and each picture's words, `lessons-sN.txt` with the lessons and an example of each kind, and `key-sN.txt` apart from them. No problem in it is one of the lesson's examples, or has the same numbers as one. Skills are strands or ids, such as `s8,s9,s5.01`.

## Adding a strand

1. In the map, set `"enabled": true` on the strand's G skills, and on M skills once their frames are written. Keep titles of enabled skills to 38 characters.
2. Write `sN.ts` and `check/sN.ts`, and add a line to each registry. Keep the skills in map order.
3. Add the strand to `SPLIT` in `seeds/run.ts`. Run `node scripts/math-map.ts` (it keeps the edges that have already shipped), then `npx vitest run src/gen/math scripts src/ui/katex.test.ts src/app`. The graph changed, so bump `FOLD_VERSION` and its pin (`src/engine/fold.test.ts`).
4. Read some. Tests can't tell when a question is dull or a line is clumsy.

After two branches that each add a strand are merged, run step 3 again, with one bump of `FOLD_VERSION` for both.

Notes for later strands: 11.04 and 11.05 (the quadratic formula and the discriminant) keep to real roots, since complex ones belong to 10.17, after complex arithmetic. When a strand is first enabled, the app checks what the learner knows of it in one or more short math checks, with nothing to set up (decision 102).
