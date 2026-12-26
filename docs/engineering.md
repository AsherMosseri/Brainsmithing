# Engineering

24 skills in six units: the job, measuring and drawing, materials and shapes, how things break and hold, making it move, and made to last. What the lesson pages share is in `docs/lessons.md`.

It builds on Physics, which has levers, gear teeth, torque and Ohm's law, and on Money, which has breaking even. Here they're used to choose something: a ratio for a motor, a fuse for a wire, printing or a mold.

## What it's made of

- **An idea is a way of working, not a word.** "Say the problem first", "A prototype is a question", "Tests that could fail". The words (criterion, tolerance, fatigue) come with the example that needs them.
- **Robots, shelves, bikes and printers** are the examples. A team is only ever "a team", and no question says which contest or school.
- **An order has one good answer.** Each step uses what the one before it gave, or the question says what to sort by.
- **There are no drawings to look at.** The kit can draw a line graph, and the geometry pictures aren't loaded on a lesson page, so a view or a frame is told in words. One question has a graph: what an arm did that was told to go to 80 degrees.

## The sums

`src/gen/engineering/help.ts` makes them. It's Physics' helper with two things added: three decimal places, for calipers in inches, and "It comes out as a whole number" where it always does. Every sum says one or the other, and shows its unit.

- Numbers look real. The motors are one maker's, with its gears on. The metals are from two universities' tables, and copper wire from the national standard's.
- A sag, a buckling load and a shelf's stiffness are ratios, so no question needs a formula with E and I in it. The rule is in the hint: depth counts three times, length counts three times for sag and twice for buckling.
- `src/gen/engineering/check.ts` works each one out again from what's printed: it slices a beam into 20,000 layers, turns a crank through 720 steps, tries every pin in every hole, and moves a frame's corner to see if its bar gets longer.

- **A sum that sets a limit never rounds past it.** An allowed load, a gear ratio, a glued patch and the years a rusting wall lasts are drawn so that they come out even, and a test checks each one against its limit.
- **No wire gets more amps than it's safe to carry.** The caps are the breaker sizes in the FAA's chart, 30 amps for gauge 12 down to 5 for gauge 22, which are under what FIRST's robot rules allow. The question says the limit, for a short run inside a machine.

## The real failures

Each has two pages or more in `data/lessons/engineering.json`.

| What | Where | What it's there for |
|---|---|---|
| Hubble's mirror | Precise isn't the same as right | Careful work toward the wrong target |
| Ariane 5's first flight | Tests that could fail | "It worked before", in another machine |
| The Comet | Tired metal | Fatigue at a corner |
| The Statue of Liberty's bars | Buckling, rust and wear | Two metals and salty water |
| Boeing's Model 299 | Chains, spares and checklists | Skill isn't memory |
| The Vasa | Weight and balance | A test that said no, and nobody acted |
| The Hyatt walkways, Tacoma Narrows, a Mars orbiter, Challenger | When something isn't right | A small change, moving air, units, and who was told |

- **Tacoma Narrows** is flutter. The wind that day was weaker than ones it had stood up to. Tests on models had shown the twisting five days before, so no line says that nobody looked.
- **The Hyatt walkways** were too weak in the first design too, and the lesson says so. ASCE and NIST's own page differ by one on how many died (114 and 113), so the lesson says more than 100. The steel company said that the engineers agreed to the change by phone, and the engineers denied it, so the question says both.
- **Challenger** is told as a decision. The one question on it is about who had been told. It names nobody, and no question asks for a number of people.
- **The Comet's** first crack is put at the corner of an opening by the FAA and at rivet holes by a Cambridge page. The lesson says "near the corner of an opening".

## Easy to get wrong

- **A safety factor isn't spare load.** One question is only about that.
- **Nobody reaches into a machine that can move.** Loose wires are hunted with the motors unplugged, and whoever tunes an arm stays out of its reach.
- **A split lock washer** is called useless for locking by NASA's manual, once it's flat. The question says whose view it is.
- **Walls or infill:** the printer maker says walls matter more. One study found that infill mattered most of the things it tried, and it didn't try walls. So the lesson says walls first, and names the source.
- **A deeper beam is 8 times as stiff only if it's solid and one piece.** Two boards that aren't glued are twice as stiff.
- **Side views on a drawing** go on different sides in different countries, so no question asks where they go.
- **A fuse is for the wire.** Every question picks it that way, and the steps after one blows start with unplugging the battery.

## What it leaves out

Reading a drawing by eye, isometric sketching, welding and soldering, statics with angles and trusses worked out bar by bar, fluid power, life cycles, patents, and anything on electricity from the wall.
