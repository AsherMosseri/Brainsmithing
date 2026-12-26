# Geography

24 skills in six units: maps and numbers, people, culture and countries, land and cities, work and trade, and weather, water and rock. What the lesson pages share is in `docs/lessons.md`.

Each lesson has one idea that explains something already seen (why Greenland looks huge, why most languages say either "tea" or "cha", why a city sits at a waterfall), then asks for it to be used. No capitals, flags or dates to learn. It covers what a high-school course in human geography covers, and every question is written here: none is from an exam or a textbook.

It builds on Clear thinking (averages, causes), Money and Physics, and doesn't teach those again.

## What it's made of

Much of it is a small table, a chart or a described map, and then why. The questions with numbers are made by code. `src/gen/geography/help.ts` draws numbers until the answer isn't near a half, says how to round every time, and drops slips that match the answer. Where a count has to go up to the next whole thing, like towns enough to keep a hospital open, it asks for a whole number, since rounding to the nearest would be wrong.

- **Towns and countries in made questions are made up.** Teval, Orland, Northland and the rest can't be looked up. Real places are only in written questions, with the year beside any count that changes.
- **A model is a rough drawing.** Von Thünen's rings, the city drawings, the rank-size rule and the demographic transition each come with a place where they fail.
- **`src/gen/geography/check.ts`** works each made question out again from what's printed: it walks a sea a mile at a time, doubles a population year by year, tries numbers until one fits.
- **A district map** is five lines of letters, P and Q. The parties have no other name, and no real party is mentioned.

## Easy to get wrong

- **Africa's borders** weren't drawn at one meeting in Berlin with a ruler. Most were settled between about 1891 and 1908, most follow water somewhere, and many followed older African states. They still split peoples.
- **Most of the world's Muslims don't live in the Middle East.** The figures are Pew's for 2020, and its "Asia and the Pacific" takes in Turkey and Iran.
- **Uyghurs' own clock.** China has one official time. Many Uyghurs have long kept a local one two hours behind, so a question says "by that clock" and doesn't say "China uses one time".
- **Religions** are told as where people live, how a faith got there and what it does to a place. No ranking, and nothing on who's right or how one began. The table goes by Pew's groups, Buddhists included, and says nothing of size.
- **A nation isn't a state.** The example is the Sámi. No border that's being fought over is in here.
- **Jakarta** is the biggest city on the UN's 2025 list. Older lists say Tokyo, since the UN has changed how it counts. The question asks why lists differ, not which is right.
- **Deaths fall before births.** Families don't start having more children in a boom.
- **A tariff** is owed by the one who brings the goods in. Who ends up bearing it is said to be shared, and no current one is named.
- **Building lanes** doesn't cure a jam, by a study of U.S. cities. More people do get to travel, and the note says so.

## Counts that will go out of date

| What | Year | Where to look again |
|---|---|---|
| World population, its peak, children per woman | 2024 | UN, World Population Prospects |
| Births, deaths, ages, land, life expectancy, GDP | 2022 and 2023 | World Bank |
| People living abroad, refugees | 2024 | UN and UNHCR |
| Money sent home | 2024 | World Bank |
| Share of people in cities, the biggest city | 2025 | UN, World Urbanization Prospects |
| Religions by region | 2020 | Pew Research Center |

Each is in `data/lessons/geography.json` with the page it was read on. The CIA's World Factbook closed in February 2026, so nothing rests on it. A few facts rest on open university textbooks or a museum, since no office publishes them, and the words for "three" on a site about languages.

## What it leaves out

A map to look at: the kit draws charts, not maps, so places are told in words. Names of countries and capitals, flags, dependency theory and the stages of growth, central places as hexagons, unions of states like the EU, and which countries are poor or rich today beyond a handful with their year. Climate change isn’t a lesson of its own.
