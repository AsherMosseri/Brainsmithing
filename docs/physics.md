# Physics

24 skills in six units: motion, forces, energy and machines, pressure and heat, waves and light, and electricity. What the lesson pages share is in `docs/lessons.md`.

Each lesson has one idea that explains something seen before (why you lurch when a bus brakes, why metal feels cold), then asks for it to be used. The word for a thing comes after the idea.

## The sums

`src/gen/physics/help.ts` makes them. `sum()` draws numbers until the answer isn't near a half, so rounding along the way can't change it. It adds how to round to every question, and it says "about" where the shown answer is rounded. Slips are rounded like the answer, and ones that match it are dropped.

- Units are metric, spelled out where there's room, and always shown.
- Every question that needs it says `Use g = 9.8 m/s²`. The Moon is 1.6 and Mars 3.7, printed in the question.
- Numbers look real: a car goes up to 130 km/h, a river 2 m/s, a robot's arm holds a few kilograms.
- `src/gen/physics/check.ts` works each one out again from what's printed. It falls in small time steps, tries values until one fits, or keeps a total. It never uses the maker's own formula where there's another way.

The graphs are line graphs from `src/diagram`. Circuits are told in words and rows, since the kit has no picture for them.

## Easy to get wrong

- **Tacoma Narrows** is flutter, not resonance. The bridge's own twisting set the timing.
- **Friction** hardly depends on the size of the patch for hard, dry things. Rubber tires are more complicated, so no question says that wide tires don't help.
- **A bird on a wire**, **a breaker** and **an overloaded cord** are there for understanding. Nothing asks anyone to try them, and the fix for a breaker that keeps tripping is fewer things at once or an electrician.
- **A nearsighted eye** is told as optics, with no advice.
- NASA's sheet on the speed of sound gives 331 m/s at 21 °C, which is the value for 0 °C. The lessons use 340, which the same sheet gives for 15 °C.

## Where the facts are from

`data/lessons/physics.json`: NIST for units, NASA, NOAA, the National Weather Service, USGS, the Department of Energy, the Consumer Product Safety Commission and the National Eye Institute, then university physics pages. None is an encyclopedia.

## What it leaves out

Sums with angles (sines and cosines), so projectiles start level or go straight up. Rotational energy, gas laws, static electric force as a formula, magnetism beyond motors, alternating current, atoms and nuclei, and relativity.
