# Everyday skills

24 skills in six units: cooking, around the house, first aid right now, first aid by its signs, getting around, and work, papers and plans. What the lesson pages share is in `docs/lessons.md`.

The page's opening line has to say, once, that the first aid in it is practice and not certification.

## What it's made of

278 questions are written and 27 are made: recipe amounts, start times, meters, pushes a minute, buses, time zones, leases. Each made one is worked out a second time in `check.ts` from what's printed, by stepping a clock, counting up or trying every answer.

- **Something to use tomorrow.** Each lesson has one idea and a situation to use it in. The wrong answers are what sensible people do, with what goes wrong.
- **No preaching.** A test looks for "should", "make sure" and the like.
- **Any family's kitchen.** Nothing on what anyone eats, and no calories, weights or diets. The meat temperatures say "if you cook meat".
- **Habits are tied to a moment and a place.** No streaks and no "21 days". Missing a day is said to be no harm, because a study found that.
- **What's not yours to open** is taught as that: a gas pipe, the inside of the electric panel, the case of a microwave. Nothing says how.

## First aid

This is the one place where a wrong answer could hurt someone, so it has rules of its own.

- **Where it's from.** Only the American Heart Association (2024 first aid guidelines with the Red Cross, 2025 CPR guidelines), the Red Cross's own pages, 911.gov, the Poison Help line, Poison Control and the American Stroke Association. A test refuses any other site for these seven skills, and any question there that names no source.
- **Two details come from elsewhere.** The American Red Cross says to hold an auto-injector for 3 seconds, and the label of one sold in the U.S. says 10 (DailyMed). And no page on the list says how a chest thrust is done (MedlinePlus). Both sites are the National Library of Medicine's, part of the NIH. Each stands beside a page of the first list that it doesn't go against, and the test allows those two hosts for those two facts only.
- **The newer page wins.** Choking is the 2025 way: 5 back blows, then 5 abdominal thrusts, and for a baby 5 back blows, then 5 chest thrusts.
- **What saves a life is on the card, and first.** The lesson says it before any question does: how deep to push on an adult, a child and a baby; breaths for babies, children, drowning and overdose, and naloxone; chest thrusts late in a pregnancy; when a nosebleed, a burn or too much heat is a 911 call, with heat stroke ahead of milder trouble; no touching someone who's had a shock until the power's off; a second dose of epinephrine; BE FAST for a stroke, with no food, drink or medicine; checking for breath after a seizure.
- **Burns of the face, hands or feet.** The Red Cross lists them all as emergencies, and the Heart Association sends deep and blistered ones to be seen. The lesson says 911 if it's blistered, white, dark or deep, and a doctor for anything more than a red patch.
- **What two pages say differently isn't asked.** They differ on ice in a cloth for a burn, and on whether an AED is turned on before or after the chest is bared. The last is one step here.
- **What no page said isn't in.** Slings and splints, what to do with a small blister, allergy pills, aspirin for a heart attack, holding someone's head up in a cooling bath, moving someone with a hurt neck, whether anyone can swallow their tongue, and whether butter holds heat in are left out.
- **Read again each year,** by December 2027 at the latest, and whenever the guidelines change. The date they were read is in `data/lessons/skills.json`.

## Where facts are thin

- Cooking by eye, sorting a wash, naming files and planning a Saturday rest on sense, and are marked `own`.
- Browning and salting come from a university page and two food writers. The rest of the kitchen is USDA, CDC, NIST and state extension offices.
- The circuit a bedroom has, and what it carries, comes from a heater maker and a repair company.
- Leases differ by state, so the lesson stays with what words mean: "jointly and severally", "renews automatically", "in writing".
