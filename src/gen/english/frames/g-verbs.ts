// Strand G: the forms and tenses of verbs.

import { cap, FITS, gap, w, type EnglishSkill, type Wrong } from './kit.ts'

/** base: simple past, participle, and the -ed form people try. */
const IRREGULAR: Record<string, readonly [past: string, part: string, odd: string]> = {
  freeze: ['froze', 'frozen', 'freezed'], swim: ['swam', 'swum', 'swimmed'], write: ['wrote', 'written', 'writed'], break: ['broke', 'broken', 'breaked'], sing: ['sang', 'sung', 'singed'],
  ring: ['rang', 'rung', 'ringed'], begin: ['began', 'begun', 'beginned'], steal: ['stole', 'stolen', 'stealed'], grow: ['grew', 'grown', 'growed'], blow: ['blew', 'blown', 'blowed'],
  throw: ['threw', 'thrown', 'throwed'], fall: ['fell', 'fallen', 'falled'], drive: ['drove', 'driven', 'drived'], ride: ['rode', 'ridden', 'rided'], see: ['saw', 'seen', 'seed'],
  choose: ['chose', 'chosen', 'choosed'], draw: ['drew', 'drawn', 'drawed'], fly: ['flew', 'flown', 'flied'], hide: ['hid', 'hidden', 'hided'], go: ['went', 'gone', 'goed'],
}

/** The three pairs that get mixed up. For each form: which verb it is, and how it's used. */
const PAIRS: Record<string, { verb: string; now: string; past: string; part: string; ing: string }> = {
  lie: { verb: 'lie', now: 'lies', past: 'lay', part: 'lain', ing: 'lying' }, lay: { verb: 'lay', now: 'lays', past: 'laid', part: 'laid', ing: 'laying' },
  rise: { verb: 'rise', now: 'rises', past: 'rose', part: 'risen', ing: 'rising' }, raise: { verb: 'raise', now: 'raises', past: 'raised', part: 'raised', ing: 'raising' },
}

export const G: readonly EnglishSkill[] = [
  {
    id: 'en.g.g01',
    lesson: {
      idea: 'Some old verbs have two past forms. The first stands alone: “the lake froze”. The second leans on a helper like “had” or “have”: “the lake had frozen”. So before you choose, look for a helper, and let it decide.',
      pair: [
        ['The bell rang.', 'No helper.'],
        ['The bell had rung.', '“Had” calls for the second form.'],
      ],
    },
    // past or part (after a helper) | verb | before | after
    low: [
      'past|freeze|Last night the pond | from edge to edge.',
      'past|begin|The show | ten minutes late.',
      'past|throw|The pitcher | the ball into the river by mistake.',
      'past|fly|The kite | higher than the steeple.',
      'past|ring|The phone | twice and stopped.',
      'part|write|Somebody has | a poem on the fence.',
      'part|break|The clock has | again.',
      'part|fall|A tree has | across the path.',
      'part|swim|I have never | in the ocean.',
      'part|hide|The dog has | your other shoe.',
    ],
    high: [
      'past|swim|In 1926, Gertrude Ederle | the English Channel faster than anyone before.',
      'past|draw|On the back of the menu, the architect | the first plan of the tower.',
      'past|blow|The wind | so hard that the scarecrow turned around.',
      'past|sing|The whole crowd | while the lights were being repaired.',
      'past|ride|For three weeks the mail carrier | a horse through the snow.',
      'part|choose|By morning the committee had | a name for the new bridge.',
      'part|steal|The detective proved that nobody had | the painting at all.',
      'part|drive|The snowplow driver had | the same road for thirty years.',
      'part|go|When the ranger returned, the bear had | back into the trees.',
      'part|see|Few people have | the inside of the old clock tower.',
    ],
    make: ([use, verb, before, after]) => {
      const [past, part, odd] = IRREGULAR[verb]
      return {
        text: gap(before, after), ask: FITS,
        ...(use === 'past' ? {
          key: past, why: `There’s no helper like “had”, so the simple past “${past}” stands alone.`,
          wrong: [w(part, 'form-part'), w(odd, 'form-false', `“${cap(verb)}” doesn’t take the usual -ed ending.`), w(`had ${past}`, 'form-past')],
        } : {
          key: part, why: `After “has”, “have” or “had”, the form is “${part}”.`,
          wrong: [w(past, 'form-past'), w(odd, 'form-false', `“${cap(verb)}” doesn’t take the usual -ed ending.`), w(verb, 'form-base', 'After a helper like “has” or “had”, the plain form of the verb doesn’t fit.')],
        }),
      }
    },
  },
  {
    id: 'en.g.g06',
    lesson: {
      idea: 'Tense sets the clock for a passage. The past reports; the present puts readers beside you. Either one works, as long as the clock doesn’t jump. When one action follows another in the same scene, keep them in the same tense.',
      pair: [
        ['The fox stops, listens, and leaps.', 'We watch it happen.'],
        ['The fox stopped, listened, and leapt.', 'We hear about it later.'],
      ],
    },
    // past or now | before | this verb: now, past, plain | after
    low: [
      'now|The diver checks the tank, waves to the crew, and |slips|slipped| into the water.',
      'now|Every morning the baker lights the oven and |mixes|mixed| the first dough.',
      'now|The cat climbs the shelf, looks around, and |knocks|knocked| over a plant.',
      'now|When the bell rings, the guard opens the gate and |counts|counted| the visitors.',
      'now|The artist fills a brush with ink and |draws|drew| one long line.',
      'past|The kite dipped, spun, and |crashed|crashes| into the hedge.',
      'past|We packed the van, locked the door, and |drove|drive| north.',
      'past|The magician bowed and |vanished|vanishes| behind the curtain.',
      'past|The storm reached the coast at noon and |turned|turns| back to sea.',
      'past|The goalie dove to the left and |caught|catches| the ball.',
    ],
    high: [
      'now|In the first scene, the detective finds a torn ticket and |hides|hid| it from the others.',
      'now|As the Moon passes in front of the Sun, the sky darkens and the birds |go|went| quiet.',
      'now|The machine lifts each bottle, turns it over, and |rinses|rinsed| it with hot water.',
      'now|A young salmon leaves its stream, spends years at sea, and |returns|returned| to the same stream.',
      'now|The recipe tells you to toast the spices first, and then it |warns|warned| you not to burn them.',
      'past|The engineers studied the old drawings, measured the arch, and |found|find| that it leaned.',
      'past|The expedition ran out of matches, so the cook |guarded|guards| a single flame for nine days.',
      'past|The violinist broke a string, borrowed another instrument, and |finished|finishes| the piece.',
      'past|The town lost power at eight, and neighbors |carried|carry| candles from door to door.',
      'past|The first balloon passengers were a sheep, a duck, and a rooster, and they |landed|land| safely.',
    ],
    make: ([when, before, right, other, after]) => {
      const now = when === 'now', past = now ? other : right, present = now ? right : other, many = !present.endsWith('s')
      const plain = BASE[present] ?? present.replace(/s$/, ''), be = now ? (many ? 'were' : 'was') : many ? 'are' : 'is'
      const third = w(now ? `had ${PARTS[past] ?? past}` : `will ${plain}`, 'tense-shift'), fourth = w(`${be} ${GERUND[plain] ?? `${plain}ing`}`, 'tense-shift')
      return { text: gap(before, after), ask: 'Which choice keeps the sentence in one tense?', key: right, why: `The other verbs are in the ${now ? 'present' : 'past'}, and “${right}” stays there with them.`, wrong: [w(other, 'tense-shift'), third, fourth] }
    },
  },
  {
    id: 'en.g.g07',
    lesson: {
      idea: 'Words about time set up a tense. “In 1990” points to a finished moment. “Since 1990” reaches from then to now. “By next year” looks ahead to something already done. Read the time words first, and choose the tense that agrees with them.',
      pair: [
        ['The mill closed in 1990.', 'One finished moment.'],
        ['The mill has been closed since 1990.', 'From then until now.'],
      ],
    },
    // before | right | wrong | wrong | wrong | after | what the clue says
    low: [
      'In 1969, two astronauts |walked|have walked|are walking|will walk| on the Moon.|“In 1969” is a finished time.',
      'The theater |has been|is|will be|was being| closed since March.|“Since March” reaches from then until now.',
      'Right now the crew |is raising|raised|had raised|will have raised| the sails.|“Right now” is happening as we speak.',
      'Tomorrow the comet |will pass|passed|has passed|was passing| over the city.|“Tomorrow” hasn’t happened yet.',
      'Yesterday the bakery |sold|has sold|is selling|will sell| four hundred rolls.|“Yesterday” is a finished time.',
      'The twins |have known|know|are knowing|will know| the pilot since kindergarten.|“Since kindergarten” reaches from then until now.',
      'Last winter the lake |froze|is freezing|has frozen|will freeze| solid.|“Last winter” is a finished time.',
      'Next spring the city |will plant|planted|has planted|was planting| a thousand trees.|“Next spring” hasn’t happened yet.',
      'A hundred years ago, ice |came|is coming|has come|will come| to the door by wagon.|“A hundred years ago” is a finished time.',
      'So far this year, the team |has won|wins|will win|had been winning| every match.|“So far” counts from the start of the year until now.',
    ],
    high: [
      'By the time the rescue boat arrived, the sailors |had patched|have patched|will patch|are patching| the hole.|The patching was over before the boat came, so it’s one step further back: “had”.',
      'By next summer, the tunnel |will have reached|reached|has reached|had reached| the far side of the hill.|“By next summer” looks ahead to something finished by then.',
      'The painter |had finished|has finished|finishes|will finish| only half the ceiling when the money ran out.|The painting came before the money ran out, so it takes “had”.',
      'For the past ten years, volunteers |have counted|count|had counted|will count| the birds on this beach.|“For the past ten years” reaches from then until now.',
      'When the vault was opened last week, nobody |had touched|has touched|touches|will touch| the coins for a century.|The untouched century came before the opening, so it takes “had”.',
      'The river |has moved|moves|will move|had been moving| half a mile since the first map was drawn.|“Since the first map was drawn” reaches from then until now.',
      'In the 1800s, whale oil |lit|has lit|will have lit|will light| lamps in cities around the world.|“In the 1800s” is a finished time.',
      'By 2050, some of these seedlings |will have grown|grew|have grown|had grown| taller than the school.|“By 2050” looks ahead to something finished by then.',
      'Long before cameras existed, artists |were using|have used|use|will use| mirrors to study faces.|“Long before cameras existed” is a stretch of the past that’s over.',
      'Until the bridge opened in 1937, ferries |carried|have carried|carry|will carry| every car across the strait.|It stopped in 1937, so it’s a finished time.',
    ],
    make: ([before, right, a, b, c, after, why]) => ({ text: gap(before, after), ask: 'Which choice fits the time in the sentence?', key: right, why, wrong: [a, b, c].map((x) => w(x, 'tense-clue')) }),
  },
  {
    id: 'en.g.g14',
    lesson: {
      idea: 'To imagine a different past, step back once in the “if” part and save “would” for the result: “If we had left early, we would have seen it.” Putting “would” in both halves blurs which one is the cause.',
      pair: [
        ['If it had rained, the game would have stopped.', 'It didn’t rain.'],
        ['If it rains, the game will stop.', 'It might rain.'],
      ],
    },
    // p, a past that didn’t happen: before the verb | its participle | after. r, something that may: before | present | plain | past participle | after
    all: [
      'p|If the crew |left| an hour sooner, they would have missed the storm.',
      'p|If we |brought| a second rope, we would have reached the ledge.',
      'p|If the baker |used| salt instead of sugar, everyone would have noticed.',
      'p|If the letter |arrived| on time, the story would have ended differently.',
      'p|If the goalie |stepped| to the right, the shot would have missed.',
      'p|The boat would have floated if somebody |sealed| the bottom.',
      'p|The plants would have lived if we |watered| them on Friday.',
      'p|I would have called if I |known| you were awake.',
      'p|The cake would have risen if the oven |been| hot enough.',
      'p|Nobody would have found the cave if the dog |followed| the path.',
      'p|If the inventor |given| up after the ninth try, there would have been no tenth.',
      'p|If the mapmakers |asked| the people who lived there, the river would have been in the right place.',
      'p|If the two trains |taken| the same track, both would have been late.',
      'p|If the architect |chosen| lighter stone, the tower would not have leaned.',
      'p|If the clouds |cleared| before midnight, we would have seen the comet.',
      'p|The bridge would have opened in May if the river |stayed| low.',
      'p|The old film would have been lost if a student |found| it a week later.',
      'p|The band would have played longer if the drummer |remembered| the ending.',
      'p|More people would have come if the posters |shown| the right date.',
      'p|The code would have worked if someone |tested| it on a slower computer.',
      'r|If the wind |drops|drop|dropped| tonight, the balloons will fly at dawn.',
      'r|If you |water|water|watered| the seeds this week, they will sprout by Sunday.',
      'r|The path will flood if the river |rises|rise|risen| another inch.',
      'r|If the bus |comes|come|come| on time, we will catch the last ferry.',
      'r|The bread will burn if nobody |sets|set|set| a timer.',
      'r|If the snow |melts|melt|melted| by April, the pass will open early.',
      'r|You will see the comet if you |look|look|looked| north after ten.',
      'r|If the glue |dries|dry|dried| overnight, the model will be ready to paint.',
    ],
    make: ([kind, before, ...f]) => {
      if (kind === 'r') {
        const [now, plain, part, after] = f
        return {
          text: gap(before, after), ask: FITS, key: now, why: 'It may still happen, so the “if” part takes the present and the result takes “will”.',
          wrong: [w(`will ${plain}`, 'if-real'), w(`would ${plain}`, 'if-real'), w(`had ${part}`, 'if-real')],
        }
      }
      const [part, after] = f
      return {
        text: gap(before, after), ask: FITS, key: `had ${part}`, why: 'It imagines a past that didn’t happen, so the “if” part takes “had” and the result takes “would have”.',
        wrong: [w(`would have ${part}`, 'if-would'), w(`would of ${part}`, 'if-of'), w(`${/(\b(we|I)|s)$/.test(before.trimEnd()) ? 'have' : 'has'} ${part}`, 'if-time')],
      }
    },
  },
  {
    id: 'en.g.g16',
    lesson: {
      idea: 'A sentence turns on one verb that can stand on its own: “wrote”, “writes”, “has written”. Forms like “writing” and “to write” add color, but they can’t carry the sentence. Read from the subject to the period and check that something actually happens.',
      pair: [
        ['The poet, writing by candle, finished at dawn.', '“Finished” carries it.'],
        ['The poet, writing by candle, finishing at dawn.', 'Nothing does.'],
      ],
    },
    // subject and anything after it | main verb | base verb | -ing form | after
    low: [
      'The oldest tree in the forest |leans|lean|leaning| over the creek.',
      'A group of dolphins |followed|follow|following| our boat into the harbor.',
      'A girl with a telescope |spotted|spot|spotting| the new star.',
      'The smallest dog in the show |won|win|winning| every ribbon.',
      'One owner of the bookstore |reads|read|reading| to the cat.',
      'The road to the summit |closes|close|closing| when it snows.',
      'A noise from the attic |scared|scare|scaring| the whole house.',
      'The last person on the bus |sang|sing|singing| all the way home.',
      'The clock above the station |stopped|stop|stopping| at midnight.',
      'One tiny shop beside the bridge |sells|sell|selling| only buttons.',
    ],
    high: [
      'Ada Lovelace, working from notes about a machine that was never finished, |described|describe|describing| how it could follow a program.',
      'One potter, after throwing away a dozen bowls, |kept|keep|keeping| the first one.',
      'The wind that carries dust from the Sahara |feeds|feed|feeding| plants as far away as the Amazon.',
      'Twelve coins found under the kitchen floor |came|come|coming| from three different countries.',
      'An octopus, changing its color to match the sand, |waited|wait|waiting| for a crab to pass.',
      'The engineer who designed the first Ferris wheel |hoped|hope|hoping| to outdo the Eiffel Tower.',
      'The village, cut off by snow from December to March, |stores|store|storing| enough food for a year.',
      'The letters that the sailor tossed overboard in bottles |reached|reach|reaching| four continents.',
      'The oldest known map of the city, drawn on a clay tablet, |shows|show|showing| the river and both gates.',
      'The actor, having forgotten every line, |danced|dance|dancing| until the curtain fell.',
    ],
    make: ([before, right, plain, gerund, after]) => ({
      text: gap(before, after), ask: 'Which choice makes a complete sentence?', key: right, why: `“${cap(right)}” can carry the sentence by itself, so it has a main verb.`,
      wrong: [w(gerund, 'verb-left-out'), MAYBE.test(before) ? w(`to ${plain}`, 'verb-left-out') : w(plain, 'verb-plural', `It’s a real main verb, but “${plain}” goes with a plural subject, and this one is singular.`), w(`which ${right}`, 'joiner-left-over')],
    }),
  },
  {
    id: 'en.g.g20',
    lesson: {
      idea: '“Lie” and “rise” happen to something by itself. “Lay” and “raise” are done to something: you lay a book down, you raise a flag. The trap is that the past of “lie” is “lay”. Ask whether anyone is doing it to anything.',
      pair: [
        ['The cat lay on the map yesterday.', 'The cat did it by itself.'],
        ['I laid the map on the desk.', 'I did it to the map.'],
      ],
    },
    // verb | form: now, past, part, ing, base | before | after
    low: [
      'lie|now|The old anchor | half buried in the sand today.',
      'lay|past|Yesterday the mason | the first row of bricks.',
      'lie|past|Last night the dog | by the door until we came home.',
      'lay|base|Please | your coat on the chair.',
      'rise|past|The bread | an inch in ten minutes.',
      'raise|past|The crew | the flag at dawn.',
      'rise|now|The road | steeply after the bridge.',
      'raise|base|Can you | the shelf a little higher?',
      'lie|ing|Your keys are | under the newspaper.',
      'rise|ing|Smoke was | from the chimney.',
    ],
    high: [
      'lie|part|The ship had | on the seafloor for four hundred years.',
      'lie|past|When the archaeologists arrived, the statue | face down in the mud.',
      'lie|base|The swimmers like to | on the warm rocks after a race.',
      'lay|part|By noon the workers had | a mile of track.',
      'lay|ing|The turtles were | their eggs in the soft sand.',
      'rise|part|The river had | six feet by the time the rain stopped.',
      'raise|part|Divers have | a cannon from the wreck.',
      'raise|ing|The town is | money to repair the clock.',
      'lie|now|The secret of the recipe | in the slow heat.',
      'rise|past|At the end of the speech, the whole crowd | to its feet.',
    ],
    make: ([verb, form, before, after]) => {
      const other = { lie: 'lay', lay: 'lie', rise: 'raise', raise: 'rise' }[verb]!
      const word = (v: string, f: string) => (f === 'base' ? v : PAIRS[v][f as 'now'])
      const key = word(verb, form), same = ({ lie: 'lie-lay', lay: 'lay-lie', rise: 'rise-raise', raise: 'raise-rise' } as const)[verb as 'lie']
      // The other verb in the same form first, then forms of either that can't fit here. A past beside a present would only change the time.
      const tries: [string, string][] = form === 'ing' ? [[other, 'ing'], [verb, 'base'], [verb, 'part']]
        : form === 'now' ? [[other, 'now'], [verb, 'part'], [other, 'part']] : [[other, form], [verb, 'part'], [verb, 'past'], [other, 'past'], [other, 'part'], [other, 'ing']]
      const pool: Wrong[] = []
      for (const [v, f] of tries) {
        const text = word(v, f)
        if (text === key || pool.some((x) => x.text === text)) continue
        pool.push(v === verb ? w(text, 'lie-form') : text === 'lay' && verb === 'lay' ? w(text, same, 'As a past form, “lay” belongs to “lie”, to rest. The past of “lay” is “laid”.') : w(text, same))
      }
      return {
        text: gap(before, after), ask: FITS, key, wrong: pool.slice(0, 3),
        why: verb === 'lie' || verb === 'rise' ? `Nobody is doing it to anything, so the verb is “${verb}”, and this form of it is “${key}”.` : `It’s done to something, so the verb is “${verb}”, and this form of it is “${key}”.`,
      }
    },
  },
]

/** Subjects a plain verb could fit: they're plural, or close to it. */
const MAYBE = /^(A group|The coins|The letters)/
const PARTS: Record<string, string> = { drew: 'drawn', hid: 'hidden', went: 'gone' }
const BASE: Record<string, string> = { crashes: 'crash', vanishes: 'vanish', catches: 'catch', finishes: 'finish', mixes: 'mix' }
const GERUND: Record<string, string> = { slip: 'slipping', drive: 'driving', rinse: 'rinsing', hide: 'hiding' }
