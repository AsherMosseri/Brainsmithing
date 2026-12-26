# Maps and flags

24 skills in six units: the world and Europe, Asia and the Pacific, Africa, the Americas, the fifty states, and flags. It's at `/maps`, on the Lessons page under "The world". What the lesson pages share is in `docs/lessons.md`.

Each lesson on places takes one group of neighbors, 8 to 14 of them, and gives a way to hold it together: a stack, a row along a coast, one big one with the rest around it. Then come questions about the map. Nothing is a list to learn by heart, and nothing ranks countries or people.

| Kind | What it asks, made by code from the map |
|---|---|
| One of four | Which one is marked. Which of four numbers is on Ghana. Going straight east from the middle of Mali, what's entered first |
| Typed | The marked one's name, by any name it goes by. A capital |
| Every one that holds | What touches Mali |
| In order | From west to east, or north to south, by the middle of each one. It's the same order by their edges, or it isn't asked |
| The line that's off | Four lines on borders, coasts and capitals, with no place in two of them |
| True or false | Whether two share a border |

Flags have the same kinds with a flag to look at, or none ("Picture each flag"). There are 91 written questions besides, on why a border or a flag is as it is.

## The maps

`scripts/maps.ts` makes everything in `data/maps`, once, and its output is committed. It has its own reader for TopoJSON, its own projections, its own thinning and its own cutting to a window (`scripts/map-geometry.ts`), and what it draws is listed in `scripts/map-lists.ts`:

```
node scripts/maps.ts <world-atlas 2.0.2> <us-atlas 3.0.1> <flag-icons 7.10.0> <ne_50m_lakes.geojson>
```

The last one is Natural Earth's own file of lakes, version 5.1.2 (`geojson/ne_50m_lakes.geojson` in nvkelso/natural-earth-vector).

| File | What it holds |
|---|---|
| 21 maps, 4 to 14 KB each | A path for every country in the window, and for the ones asked about, a place inside, a place for its number, how much room it has, and a ring if it's small. Then what's under or over them: Canada and Mexico beside the states, lakes, the boxes around Alaska and Hawaii |
| `links.json` | Who touches whom, whether there's water, the middle, and what's entered first going north, east, south or west |
| `sizes.json` | How tall each map is, so the page keeps room for it, and the middle of each place on it and how far it reaches |
| `flags.json`, 36 KB | 63 flags, the largest 6.8 KB |

A map is 640 units across, whole numbers, thinned to less than half a pixel at 286 px. Regions are laid flat with Lambert's equal-area projection around their middle, the world with Equal Earth, and the states come in the Albers projection the atlas has. Each map is a file of its own, fetched when it's first shown, and all are kept for offline use with the rest of the app. Nothing comes from another site.

`src/ui/maps/Atlas.tsx` draws them, in the design's own colors. The marked country has stripes and a thick edge, so it isn't told by color alone. One that's under 60 units from end to end has a ring around it, and in the ring a dot where the place itself is too small to see. Land is lighter than the sea, by day and by night. The countries in the list `PINS` have a pin and no stripes.

**Numbers.** A number is on its country where it fits. Where it doesn't, it's beside it with a line: at sea first, then on land nobody asks about. No line crosses another or runs over another's end, and no number is on another country that has one. The script refuses to make a map that breaks this, and a test looks again.

**Lakes.** The 21 biggest are drawn (`LAKES` in `scripts/map-lists.ts`), so that Lake Victoria or Lake Malawi isn't land. A border that runs through one is drawn over the water. The states come cut at their shores already.

**In the kit**, a scene may have an `atlas` (`src/gen/plain/kit.ts`): a map with a mark or with numbers, or flags. It comes with `said`, what it shows in words. A screen reader hears that, the log keeps it, and `scripts/lessons-blind.ts` prints it. For a marked country it's the countries it touches and whether it has a coast, for an island where it lies, for a flag what's on it. It never has the name in it.

## What the maps show, and what isn't asked

Natural Earth draws who runs a place, which isn't always who claims it. The page says so in small print (`NOTE` in `src/gen/maps/index.ts`).

- **Not asked:** Crimea, Kosovo, Northern Cyprus, Somaliland, Western Sahara, Palestine and Taiwan. They're on the maps in the same color as everything else.
- **Named once, in a note, where someone looking at the map would wonder.** Each note says who runs the place and who claims it, or how many call it a country, in as few words as will do, and each rests on a page in `data/lessons/maps.json`. No question names them.
- **Two places aren't drawn as the atlas has them.** It has Crimea as a piece of Russia, and the script gives it to nobody. It has Western Sahara cut at the sand wall, with the coast joined to Morocco. The script draws it whole, up to the 27°40' line, as most maps do, and the note says that Morocco runs most of it.
- **A pin and not stripes** for 19 countries whose drawn outline isn't all they claim or all the world agrees on: Ukraine, Russia, Serbia, Moldova, Cyprus, Georgia, Armenia, Azerbaijan, Israel, Syria, India, Pakistan, China, Morocco, Somalia, Venezuela, Guyana, Guatemala and Belize. The pin is in a place nobody disputes.
- **No border that hangs on a dispute.** Pakistan and China touch only through Kashmir, so no question says whether they do. India and China touch whoever is right, so that's fair to ask. The list is `UNSURE` in `src/gen/maps/places.ts`, with a few that are too short or too far from home: Botswana and Zambia meet for 135 meters, and France meets the Netherlands on Saint Martin. Two with only a bridge between them, like Malaysia and Singapore, are in it too. For the states it's `UNSURE_STATES`: two pairs that meet at a corner, and three whose border is all on the water, like New York and Rhode Island. A country or a state with a border like that is never said to touch "these and no more".
- **No capital where there's more than one, a move under way, or a dispute:** Benin, Bolivia, Burundi, Côte d'Ivoire, Cyprus, Equatorial Guinea, Eswatini, Indonesia, Israel, the Netherlands, South Africa, Sri Lanka, Switzerland, Tanzania and Yemen. The table in the lesson still says something for each.
- **No capital that has its country's name in it, or is in it:** "What's the capital of Djibouti?" answers itself. Neither Kuwait City, Panama City, Bissau nor Oklahoma City is asked, or used in "which line is wrong".
- **Names** are the ones countries ask for in English, by the UN's list, in their short form. Older and other ones count when they're typed: Burma, Ivory Coast, Turkey, Swaziland, DR Congo.
- **No names of waters that are fought over** in a question. The water between Iran and Arabia is "the Gulf", and a note says what else it's called.
- **Typed names and capitals** count by any usual name, by a state's two letters, and in the form the UN lists. `NUDGES` in `places.ts` has a line for what's close: "England", "Korea", "Delhi". It's for countries only.

## Easy to get wrong

- **Equatorial Guinea** moved its capital from Malabo to Ciudad de la Paz in January 2026, by most reports. It isn't asked.
- **The flags are drawn 4 by 3** whatever their real shape. So Indonesia's and Monaco's look the same here, and Switzerland's isn't square. Neither those two, nor Chad's and Romania's, nor the Netherlands' and Luxembourg's, are ever asked by their picture alone or offered together.
- **`country.json` in the flags package** isn't used. Capitals were written by hand and held against two lists.
- **The line between Europe and Asia** is a custom. The world map cuts Russia at the Urals and puts Türkiye, Georgia, Armenia, Azerbaijan, Cyprus and Kazakhstan with Asia. No question asks which continent any of those is on.
- **The Caspian and the Great Lakes** aren't the sea. Michigan has "no coast on the sea", and its lesson says why. Of Kazakhstan, Turkmenistan and Azerbaijan nothing asks about a coast, and what's said of them is that their only coast is on the Caspian.
- **States share their two letters with countries:** Massachusetts has Morocco's, Indiana India's, Illinois Israel's. Anything looked up by letters has to know which it is, and a test reads what's said of the states for it.
- **A place's line** (`places.ts`) is also said on the maps next door, of a wrong answer. So it can't say "here", "the middle of the map" or which edge something runs off, unless it's only ever said on its own map.
- **Hairlines on a flag.** The sun on Argentina's has a face drawn in brown, and on Uruguay's in black. They're in brackets in `flags.ts`, and no question turns on them.
- **Mexico's northwest** is off its map. A window that held it would make the eleven others a fifth smaller.
- **An idea is 60 words at most,** and a note 30. What doesn't fit goes in a note, or isn't needed.

## How it's checked

- The maker goes by a table of who touches whom. The checker (`src/gen/maps/check.ts`) goes by the drawing: it puts known cities on the map and reads which shape each falls in, finds shared lines between outlines, and walks across the map a step at a time. 400 of each made question come out the same.
- Who touches whom was held against an open list of the world's borders (mledoze/countries) while this was written. They differed only where the lists above say, and over Spain's and France's land outside Europe.
- A flag's colors are read out of its drawing and have to be the ones in its description. Its name has to be the one the computer has for its two letters.
- What's said of each marked place is different from what's said of every other on its map, and isn't true of another one either.
- The pictures were looked at, at the size a 320 px phone gives: every map with its numbers and with each place marked, by day, and the numbers by night.

## Sources

`data/lessons/maps.json`. No page of the UN's was used for borders. What a flag means comes from the country's own government or crown for Denmark, France, Ireland, New Zealand and the United Kingdom, and from Wikipedia for the rest, since their own pages couldn't be opened. A second look at those is worth having.

## What it leaves out

- 31 of the 195 UN members and observers aren't asked about on a map: the smallest islands, Europe's five smallest, Malta, Palestine, and Canada and the United States, which are taken as known.
- Rivers, mountains and the names of lakes and seas. The Mekong, the Mississippi and a few others come up in words.
- Districts, territories, and any flag that isn't a country's.

## What ATTRIBUTION.md credits

| What | License | Notice |
|---|---|---|
| Natural Earth 5.1.2 (lakes) | Public domain | None is needed |
| world-atlas 2.0.2 (countries), which is Natural Earth's data | ISC, © 2013–2019 Michael Bostock. Natural Earth is in the public domain | The ISC text goes with copies |
| us-atlas 3.0.1 (states), which is the US Census Bureau's data | ISC, © 2013–2019 Michael Bostock. The Census Bureau's data is in the public domain | The ISC text goes with copies |
| flag-icons 7.10.0, 63 flags, one line each | MIT, © 2013 Panayiotis Lipiridis | The MIT text goes with copies |
