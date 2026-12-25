# Chemistry

24 skills in six units: what things are made of, what holds them together, writing it down, counting what you can’t see, what makes reactions go, and around the house. What the lesson pages share is in `docs/lessons.md`.

It starts from things people have seen (a kettle, a hand warmer, a scratched bucket) and names the idea after it’s been used. It needs no chemistry to know first. The periodic table is taught as a pattern, so questions print the bit of it they need, and every weight, charge and bond energy a question uses is printed with it. How to round is said wherever an answer isn’t whole.

## Formulas

They’re written plainly in the code (`Ca(OH)2`) and shown with small numbers (Ca(OH)₂) by `src/gen/chemistry/formula.ts`. The small numbers and charges are ordinary characters, so nothing has to be drawn. Typed with ordinary numbers a formula is right, and with small ones too. A wrong number in one is always a miss, never a slip of spelling: the likely wrong ones are listed with each question, as slips, and say what went wrong.

`src/gen/chemistry/check.ts` shares nothing with that file. It writes every atom out one by one, balances equations by trying numbers, and cancels charges by adding one ion at a time.

## What its test adds

- What’s said about an answer never points at a place or at another note.
- No “1 moles” and no “a 8”.
- Every way a right answer can be typed is right, and none of them is listed as a slip.
- Equations are in their smallest whole numbers.
- Each fact has a page, and none is left over. `scripts/lesson-sources.test.ts` checks the same for every subject, once this one is joined to it.
- Words that would belong in a recipe for harm aren’t in it, and bleach is never named beside what not to mix it with.

## What it says about danger

Bleach isn’t mixed with other cleaners, and why, in one question. Carbon monoxide can’t be seen or smelled. A lid goes on a burning pan, never water. It’s there to be understood, and nothing says what to combine, or how much, to make anything harmful. The metals and nitrides that make touchy compounds are left out of the formulas made at random.

## Where the facts are from

`data/lessons/chemistry.json`. NIST, CIAAW (the body that sets atomic weights), NASA, NOAA, the USGS, CDC, USDA, DOE and EIA where they have a page, then universities, the American Chemical Society and the Royal Society of Chemistry. Chemguide for a few of the plain explanations, and Wikipedia once, for what was predicted of gallium.

## Simplified on purpose

- Atoms want a full outer layer of eight. It holds for the small ones the lessons use, and the lesson says “most small ones”.
- A bond is ionic or covalent. A question says that the two are ends of one scale.
- Weights are rounded: H 1, C 12, O 16, Cl 35.5.
- Rust is counted as Fe₂O₃. Really it holds water too.
- Bond energies are averages, so the heat they give is close, not exact.
- A strong acid’s pH goes up by 1 for every ten times it’s thinned, only as far as 5. Near 7 water’s own H⁺ counts.
- Gases are ideal, and pressures are counted from a vacuum.

## What it leaves out

Electron shells past the outer one, orbitals and molecule shapes, equilibrium, buffers, pKa, enthalpy by name, reaction order, nuclear reactions beyond a half-life, and most organic chemistry.
