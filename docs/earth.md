# Earth and space

24 skills in six units: rocks tell time, the ground moves, air and water, climate, the Moon, Sun and seasons, and what's out there. What the lesson pages share is in `docs/lessons.md`.

Each lesson has one idea that explains something seen before (why it's cold in January though the Sun is nearer, why a glass drips, why one volcano pours and another blows up), then asks for it to be used. An idea has 60 words at most.

It builds on what other pages have and doesn't teach it again. Geography has the three kinds of plate edge, hot spots, rain shadows, and weather against climate. Physics has gravity, falling around the Earth, light, and how far off thunder is. Here a plate's edge is read from its quakes, a storm's speed from two claps of thunder, and an orbit is changed.

## What it's made of

70 of its questions are made by code, and `src/gen/earth/check.ts` works each one out again from what's printed: it puts a cliff in order from its letters alone, sends two waves off and times them, halves atoms until they match, and counts leap years one at a time.

- **A cliff** (`earth.layers`) is rows of letters: one for each layer, X for melted rock in a crack, a bar for a break. `cliff.ts` makes it by doing to it what time does, in order. There's one order that fits, and the checker fails if there are two. Letters are in no order, so they give nothing away.
- **A map of air pressure** (`earth.wind`) is three rows of three numbers, with north at the top.
- `said.ts` has both in words for a screen reader: "Row 2: D, four wide; X, one wide; D, four wide."
- **A grid** with three stations and three spots (`earth.quakes`) is drawn by the same code as in Math. A line graph is in `earth.trend` and `earth.worlds`.
- Lakes, planets, stars and volcanoes in made questions are made up, and say so.

Made numbers stay where real ones are, and the checker fails if they don't:

| Question | Kept to |
|---|---|
| `earth.edges/slab` | a plate 600 km down at most, sloping less than 45 degrees |
| `earth.edges/parting` | a ridge that opens 1 to 15 cm a year |
| `earth.storms/coming` | thunder from 10 miles off at most |
| `earth.planets/rock-or-gas` | rock that's denser in a bigger planet, by Weiss and Marcy's line (2014), up to 1.5 Earths wide |
| `earth.worlds/how-wide` | a planet 280 thousand km wide at most, about two Jupiters |

The checker also fails where a likely mistake would come out right (`earth.quakes/how-far`), where the answer could be copied off the page (`earth.tides/under-keel`), and where a graph's claim doesn't start at a high or a low point (`earth.trend/whole-line`).

## Climate

Facts, with where they're from: NASA, NOAA, the USGS, Scripps and the UN's climate panel. No politics, no doom, no advice, and nothing on what anyone should do. It shows how a graph misleads in both directions. Its three lessons are how to read a line that jumps, what warms the planet and how that's known, and what's certain against what's a range.

- The real yearly temperatures aren't drawn, since NASA's file of them doesn't let programs read it. The graphs are of a made-up lake, and say so.
- The high air has cooled for two reasons, more greenhouse gas and less ozone. The question asks only what the first would do.

## Safety

What to do in a quake, a tornado, lightning, a flooded street, a rip current and an eclipse is taken only from Ready.gov, the National Weather Service, NOAA and NASA. A test holds those questions to pages that end in `.gov`. Read them again by December 2027.

## Counts that will go out of date

| What | As of | Where to look again |
|---|---|---|
| Carbon dioxide, 427 parts in a million | October 2026 | NASA, Earth indicators |
| 2025 at 1.19°C above 1951 to 1980, 2024 the hottest | January 2026 | NASA, Earth indicators |
| Voyager 1, one light-day away | November 2026 | NASA |
| 6,000 planets of other stars | September 2025 | NASA |
| People add over 40 billion tons of carbon dioxide | 2024 | the Global Carbon Budget |
| The two rates for how fast space grows don't agree | 2026 | NASA |
| The oldest rocks agreed on, 4,030 million years. Some in Quebec may be 4,160 | 2025 | news of the Quebec rocks |
| `earth.far/back-then` counts back from 2026 | 2026 | its maker, in `units/e.ts` |

## Simplified on purpose

- P and S waves keep one speed each, so distance is the wait times a number. Really both speed up with depth.
- Plates slide down in a straight line, and both sides of a ridge move alike.
- A step of magnitude is 32 times the energy, and the reason says that it's nearer 31.6.
- Tides are the pull of the Moon and the Sun on a sea that covers everything, then the coast gets its say.
- A transit covers a share of a star's face that's the same all over. Real stars are a bit darker at the edge.
- Potassium-40 turns into two things. The question says "what it turned into".
- The Sun's 10 billion years scale with fuel over how fast it's burned.
- Space grows by 21 km each second for each million light-years. Measured values run from about 21 to 23, and the lesson says so.
- Each element has only two or three of its lines.

## Where the facts are from

`data/lessons/earth.json`: USGS, NASA, NOAA, the National Weather Service, the National Park Service, NIST, the U.S. Naval Observatory, the UN's climate panel, the Smithsonian and the American Museum of Natural History, the British Geological Survey, Scripps, and Georgia State's physics pages for water vapor. A few came later, to settle one point each: Columbia, Stanford, Berkeley, the Global Carbon Budget, and CBC News for the Quebec rocks. None is an encyclopedia. Pages were read through a tool that sums them up, not word for word.

## What it leaves out

Names of periods and minerals to learn by heart, soils, glaciers and landforms, which way water drains in a sink (the page on it couldn't be opened), black holes beyond one question, dark matter and dark energy, space travel's history, and what to do about the climate.
