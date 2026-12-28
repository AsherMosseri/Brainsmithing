# Attribution

Brainsmithing's own code is licensed under **MIT** (see [`LICENSE`](LICENSE)). Its question-bank content, in `content/` and `public/bank/`, is licensed under **CC BY-SA 4.0**. That licence is compatible with every CC0, CC BY and CC BY-SA input below.

This file lists every third-party library, font, data set, audio source and text source that the app bundles or derives content from, as named in [`PLAN.md`](PLAN.md).

- **In use now** means it ships in the current build.
- **Planned** means the plan names it for a later phase.
- *To confirm* means the licence hasn't been checked against the source yet. It must be checked before that item ships.

Per-item credit also travels with the content: each bank item carries `licence` and `attribution` fields into its chunk and the manifest, each audio clip's manifest entry names its source, licence and author, and the in-app Credits and Licences screens list them all. Third-party notices for bundled npm packages are generated at build time, because bundling strips them from the shipped JavaScript.

Dev-only tools that never ship and produce no content (Vite, TypeScript, Vitest, Playwright, oxlint, Ajv, the Firebase CLI and emulators) aren't listed.

## Code libraries

### Browser app

| Library | Used for | Licence | Status |
|---|---|---|---|
| React and React DOM | UI | MIT | In use now |
| Firebase JS SDK | Google sign-in (Auth) and Firestore sync. The `/diag` page loads it from gstatic | Apache-2.0 | In use now |
| Workbox | Service worker precaching and routing | MIT | In use now |
| vite-plugin-pwa | Builds the service worker and web manifest | MIT | In use now |
| ts-fsrs 6.0.1 | FSRS spaced-repetition scheduler | MIT | In use now |
| srs-kit | Dependency of ts-fsrs | BSD-3-Clause | In use now |
| `@open-spaced-repetition/binding-wasm32-wasip1` | FSRS optimizer, run in a Worker once there's enough review data | *To confirm* | Planned |
| KaTeX 0.19.1 | Math display, loaded when a screen has algebra on it | MIT | In use now |
| JSXGraph 1.14.3 | Drag and gesture graph items (lazy-loaded) | MIT or LGPL, dual-licensed (*to confirm*) | Planned |
| perfect-freehand | Drawing Pencil ink | MIT | Planned |
| Hanzi Writer | The structure of its `strokeMatches` is adapted for handwriting stroke scoring | MIT | Planned |
| CheerpJ 5.0 | Runs Java in the browser, loaded from the CheerpJ CDN | CheerpJ Community licence, with a "Built with CheerpJ" credit | Planned |
| OpenJDK (a JDK already on the machine) | Checking the Java page's own reader (`scripts/java-truth.ts`). It isn't shipped, and nothing of it is in the app | GPL-2.0 with Classpath Exception | In use now, by the tests only |
| OpenJDK 8 class library and javac (`tools.jar`) | Compiling and running Java 8 under CheerpJ | GPL-2.0 with Classpath Exception | Planned |

### Server functions (Vercel)

| Library | Used for | Licence | Status |
|---|---|---|---|
| jose | Verifying Firebase ID tokens | MIT | Planned |
| ical.js | Parsing the school calendar feed | MPL-2.0 | Planned |
| `@vercel/firewall` | Per-user rate limits | *To confirm* | Planned |

## Fonts

All are self-hosted woff2 subsets, shipped with their OFL.txt. Only the fonts of the design direction picked from `/samples` ship in the app: Field Notes (C) was picked, so the app ships Alegreya and Alegreya Sans. The others stay only in `/samples`.

| Font | Used for | Licence | Status |
|---|---|---|---|
| Literata | Prompts and passages (direction A) | SIL OFL 1.1 | In use in `/samples` (subset, licence in `public/samples/fonts/`) |
| Atkinson Hyperlegible Next | UI text (direction A) | SIL OFL 1.1 | In use in `/samples` (subset, licence in `public/samples/fonts/`) |
| Recursive | UI, math and code (direction B) | SIL OFL 1.1 | In use in `/samples` (subset, licence in `public/samples/fonts/`) |
| Source Serif 4 | Passages (direction B), only if B is picked | SIL OFL 1.1 **with Reserved Font Name "Source"**, so only the unmodified upstream file may keep the name (D37) | Planned, may be replaced |
| Alegreya and Alegreya Sans | All text (direction C, the one picked) | SIL OFL 1.1, no reserved font name | **In the app**: subsets built from the google/fonts upstream files (Latin-1, punctuation, arrows, maths symbols; Alegreya regular and italic as variable fonts, Alegreya Sans 400/500/700) in `src/assets/fonts/`, licences in `public/fonts/` and linked from About. Also in `/samples` |
| Playwrite US Trad and Playwrite US Modern (TypeTogether) | The cursive and print handwriting models, whose stroke paths are derived from these fonts and committed under the OFL with its copyright line | SIL OFL 1.1, no reserved font name | Planned |
| KaTeX's fonts (Main Regular, Math Italic, Size1 to Size4) | Algebra in prompts, working and answers | SIL OFL 1.1, © 2009–2010 Design Science, Inc. and © 2014–2018 Khan Academy, **with Reserved Font Names**, so the files ship exactly as KaTeX publishes them | **In the app**: six woff2 files taken from the npm package at build time, licence in `public/fonts/OFL-KaTeX.txt` and linked from About |

## Data sets

| Data set | Used for | Licence | Status |
|---|---|---|---|
| Achieve the Core coherence map | Cross-checking math's cross-grade prerequisite links | ODC-By | Planned |
| Common Core State Standards | Standard codes (such as 5.NF.A.1) on math skills in `data/math/skills.json`, so the map can be checked against them. Only codes, no standard text | © 2010 National Governors Association Center for Best Practices and Council of Chief State School Officers | In use now (not in the shipped app) |
| NGSS disciplinary core ideas | The science skill map (about 80 nodes) | *To confirm* | Planned |
| New General Service List 1.2 (NGSL) and New Academic Word List 1.2 (NAWL) | Choosing the English tier-2 vocabulary | CC BY-SA | Planned |
| Open English WordNet | Checking English glosses | CC BY 4.0 | Planned |
| wordfreq | Zipf word frequencies, at build time | CC BY-SA (data) | Planned |
| Hermit Dave's FrequencyWords | Spanish and Italian frequency bands, from subtitles | CC BY-SA | Planned |
| CMUdict | Syllable counts | BSD-style (*to confirm*) | Planned |
| Wiktionary, via kaikki.org | Spanish and Italian dictionary data | CC BY-SA and GFDL, per Wiktionary's terms | Planned |
| Tatoeba sentences | Example sentences, kept with sentence ids and authors | CC BY 2.0 FR | Planned |
| Wikidata | Countries, flags metadata and history dates | CC0 | Planned |
| world-atlas 2.0.2 (countries-50m), which is Natural Earth's data | 17 maps of countries in Maps and flags, redrawn and simplified by `scripts/maps.ts` into `data/maps` | ISC, © 2013–2019 Michael Bostock. Natural Earth is in the public domain | In use now. Its notice is in `data/maps/licenses` and in the app's `licenses.txt` |
| Natural Earth 5.1.2 (50 m lakes) | The 21 biggest lakes on those maps | Public domain | In use now |
| us-atlas 3.0.1 (states), which is the US Census Bureau's data | 4 maps of the states, made the same way | ISC, © 2013–2019 Michael Bostock. The Census Bureau's data is in the public domain | In use now, notice as above |
| flag-icons 7.10.0 | 63 flags in Maps and flags (`data/maps/flags.json`) | MIT, © 2013 Panayiotis Lipiridis | In use now, notice as above |
| LDNOOBW word list | Swear-word detection, stored base64 | *To confirm* | Planned |
| Public-domain natural-history plates | Imagery for design direction C | Public domain, per image | Planned |

Third-party word and sentence data lives in `data/third_party/`, each set with its own LICENSE file.

## Audio

| Source | Used for | Licence | Status |
|---|---|---|---|
| Lingua Libre recordings, via Wikimedia Commons | Word audio, only for words in the app's lists | CC0, CC BY or CC BY-SA, per file | Planned |
| OpenSLR 61 and 71–75 (crowdsourced Latin American Spanish) | An "accent tour" of about 1,200 sentences; the transcripts are the answer keys | CC BY-SA | Planned |
| Mozilla Common Voice, Mexican Spanish | Mexican Spanish clips | CC0. The dataset's terms on redistribution are checked first; if they restrict it, the clips stay out of the public audio repository | Planned |
| Tatoeba audio (one Castilian speaker) | The Spain-note listening track only, shipped as the original bytes | CC BY-NC-ND 3.0. The NC term keeps the app non-commercial | Planned |
| NASA, *Universo curioso* | Spanish listening, cached for offline use | Public domain | Planned |
| Radio Ambulante, El Hilo, Dreaming Spanish, Españolistos | Authentic listening, as linked segments with the app's own questions | Publishers' terms. Linked, never rehosted | Planned |
| Qwen3-TTS, CosyVoice 3, Piper (es_MX voice), Chatterbox (es-mx-latam) | Pre-rendered Spanish and Italian voices, only if the device voices fail a listening test | CosyVoice 3: Apache-2.0. Others: *to confirm*, per model and voice | Planned, conditional |

Runtime browser voices (Web Speech API) belong to the device and aren't redistributed. Apple's voices are never recorded.

## Text sources

| Source | Used for | Licence | Status |
|---|---|---|---|
| Standard Ebooks | Reading passages | CC0 | Planned |
| US federal government works | Reading passages, and tax figures from IRS Rev. Proc. 2025-32 and 2026-35 | Public domain | Planned |
| Homer's *Odyssey*, Samuel Butler's 1900 translation | Epic poetry reading | Public domain | Planned |
| Shakespeare, public-domain editions | Drama reading | Public domain | Planned |
| Wikipedia (English and Spanish) | Fact-check grounding; any stored quote keeps its oldid link | CC BY-SA 4.0 | Planned |
| Italian Wikipedia's false-friends glossary and article | About 150 verified Spanish–Italian false friends | CC BY-SA 4.0 | Planned |
| MERLIN learner corpus | Italian anchor texts for the writing-grading evaluation (not shipped in the app) | CC BY-SA | Planned |
| CEFR descriptors (Council of Europe) | Paraphrased, with a citation, in the language-writing rubric | Cited, not copied | Planned |
| AHA/ARC 2024 and AHA 2025 first-aid guidance | Facts for first-aid items | Followed, not copied | Planned |
| Wikipedia and Wiktionary | Consulted to check the trivia facts, page by page (`data/trivia/sources.json`) | Consulted only. No text is copied | In use now |
| The FTC SDK's Javadoc and samples, and the FTC docs (FIRST) | Consulted for the names, signatures and behavior the Java page's FTC lessons use (`docs/java.md`) | Consulted only. No code or text is copied | In use now |
| The conjugation models of the Real Academia Española (rae.es) | Consulted to check the Spanish page's own conjugator, 48 verbs (`docs/spanish.md`) | Consulted only. No text or table is copied | In use now |
| Official pages for the three plain subjects (IRS, SSA, Labor, FTC, CFPB, FDIC, SEC, BLS, SBA; NIST, IETF, CISA, NASA, NOAA, USGS, Census), with MDN, OWASP, Git, PostgreSQL, a university textbook and Wikipedia | Consulted to check the facts in Money, Clear thinking and How computers work, page by page (`data/lessons/`) | Consulted only. No text is copied | In use now |
| Official pages for the sciences (NIH, CDC, NOAA, NASA, USGS, NIST, CIAAW, USDA, DOE, EIA and others), with universities, museums, the American Chemical Society, the Royal Society of Chemistry and Chemguide | Consulted to check the facts in Biology, Chemistry and Physics, page by page (`data/lessons/`) | Consulted only. No text is copied | In use now |
| The American Heart Association and the Red Cross, with 911.gov, the Poison Help line and Poison Control | Consulted to check the first aid in Everyday skills, step by step (`docs/skills.md`) | Consulted only. No text is copied. Neither has reviewed it or stands behind it | In use now |
| Official pages for the rest (FTC, the Copyright Office, USDA, CDC, NIST, EPA, CPSC and others), with universities and their extension offices, published studies, a few trade and news sites, and Wikipedia | Consulted to check the facts in Business, Everyday skills, and Speaking and people, page by page (`data/lessons/`) | Consulted only. No text is copied | In use now |
| World Development Indicators, World Bank | A few dozen figures on countries, rounded, in Geography (`data/lessons/geography.json`) | CC BY 4.0. Credited in About | In use now |
| Official pages for the three on the world and how it's built (the UN, USGS, NOAA, the Census Bureau, the FAO; the Library of Congress, the National Archives of the U.S. and of Britain, the State Department's historians; NASA, NIST, the FAA), with universities, museums, Pew Research Center, Our World in Data, engineering societies, part makers, a few encyclopedias and news sites, and Wikipedia | Consulted to check the facts in Geography, History and Engineering, page by page (`data/lessons/`) | Consulted only. No text is copied | In use now |
| The College Board's own pages on the SAT (satsuite.collegeboard.org) | Consulted for how the test is built, in SAT (`data/lessons/sat.json`) | Consulted only. No question or text is copied, and none is made to look like one. SAT is a trademark of the College Board, which isn't connected with this app | In use now |
| Official pages for the short texts in SAT and Spanish reading (the National Park Service, NASA, NOAA, the Library of Congress, the Smithsonian, the FAO, the Panama Canal Authority and others), with universities, museums and a few magazines | Consulted to check the facts in the true ones, page by page (`data/lessons/`) | Consulted only. No text is copied | In use now |
| Treccani, the Accademia della Crusca, the Real Academia Española and its dictionary, with university pages and Wiktionary | Consulted to check the rules and words in Italian and Spanish reading (`data/lessons/`) | Consulted only. No text or table is copied | In use now |
| Published studies (PubMed Central, arXiv), universities, NIST, NASA, Cochrane, BMJ, the Internet Encyclopedia of Philosophy, Full Fact, a few news and magazine sites, and Wikipedia | Consulted to check the facts in the second half of Clear thinking, page by page (`data/lessons/thinking.json`) | Consulted only. No text is copied | In use now |
| The Online Etymology Dictionary (etymonline.com), Merriam-Webster and Wikipedia | Consulted to check where the last 300 words and 90 word parts come from, and the facts in their sentences (`data/words/sources.json`) | Consulted only. No text is copied | In use now |
| Apple's user guides for iPad and Mac, its page on Live Speech, and Microsoft's list of Narrator voices | Consulted for how to add a voice, in Spanish by ear and Italian by ear (`docs/listening.md`) | Consulted only. No text is copied | In use now |
| NIST, the U.S. Office of Personnel Management, MacTutor (University of St Andrews), Scientific American, the American Statistical Association, arXiv, webexhibits.org, Art of Memory and Wikipedia | Consulted to check units, hours in a year, and where the tricks for doubling, weekdays and number words come from, in strand E of mental math (`docs/mental-strand-e.md`) | Consulted only. No text is copied | In use now |
| U.S. agencies (BLS, CDC, EIA, EPA, FAA, FHWA, NASA, NCES, NOAA, the National Park Service, the Postal Service), the Library of Congress, Cleveland Clinic, the American Lung Association, Harvard's BioNumbers, the Empire State Building, DTN and United Egg Producers | One figure each, or a few, in Rough guesses (`content/mental/guesses.json`), with a link to the page beside each | Consulted for the figure only. No text is copied | In use now |
| Wikipedia, the State Department's historians, the National Archives, the UN, government or crown pages of Denmark, France, Ireland, New Zealand and Britain, and a few encyclopedias and news sites | Consulted to check names, capitals and what flags mean, in Maps and flags (`data/lessons/maps.json`, `docs/maps.md`) | Consulted only. No text is copied | In use now |
| SIFT, by Mike Caulfield (hapgood.us) | The four moves for checking a source, in Clear thinking | CC BY 4.0. Credited in About, told in our own words | In use now |
| NASA, NOAA, NIST, Wiktionary, Centro Virtual Cervantes | Consulted to verify facts in bank items | Consulted only. Nothing copyrighted is redistributed | Planned |
| Arthur Benjamin's mental-math sequence; Vedic and Trachtenberg methods | The order and origin of mental-math techniques, written in the app's own words | Methods, credited | Planned |

### Embedded and linked

| Source | Used for | Licence | Status |
|---|---|---|---|
| PhET Interactive Simulations (University of Colorado Boulder) | Embedded science simulations, on iPad and Mac only | CC BY-NC 4.0, attributed | Planned |
| Desmos | Calculator, as a link-out only | Desmos terms. Not embedded | Planned |

## Not used

These are excluded, on licence or terms grounds unless it says otherwise:

- MathLive and math.js, which the plan named for algebra. The app has its own answer pad and checker (decisions 112 and 113).
- OpenStax (CC BY-NC-SA, and its terms forbid LLM use) and CK-12.
- College Board, MAA, AMC, MATHCOUNTS and AoPS text. Their problems may be linked to, never copied.
- Folger Shakespeare editions (non-commercial).
- The AVL and AWL word lists, and Jehle, ELELex and Kelly data.
- 6+1 Trait and VALUE rubric text.
- VOA audio, TTS models with non-commercial licences, and recordings of Apple's voices.

## Trademarks

SAT and AP are trademarks of the College Board. PSAT/NMSQT is a trademark of the College Board and the National Merit Scholarship Corporation. FIRST Tech Challenge (FTC) is a trademark of FIRST. None of them is affiliated with this app.
