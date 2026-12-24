// Strand K: concise, clear wording.

import { gap, w, type EnglishSkill, type Fault, type Made } from './kit.ts'

/** A frame's three wrong choices: two that say too much, then a short one that says something else ("=") or doesn't fit ("#"). */
const pick = (before: string, key: string, a: string, b: string, short: string, after: string, over: Fault, why: string): Made => {
  const [text, note] = short.slice(1).split('~')
  return {
    text: gap(before, after), ask: 'Which choice says it best?', key, why,
    wrong: [w(a, over), w(b, over), short.startsWith('=') ? w(text, 'lost-sense', note) : w(text, 'lost-grammar', note)],
  }
}

export const K: readonly EnglishSkill[] = [
  {
    id: 'en.g.k01',
    lesson: {
      idea: 'Some phrases say one thing twice: a “free gift”, or a crowd that “returned back”. Readers slow down to look for a difference that isn’t there. Keep the word that does the work and let the other go, unless it adds something new.',
      pair: [
        ['The crew returned at dawn.', 'Everything counts.'],
        ['The crew returned back again at dawn.', '“Returned” already says it.'],
      ],
    },
    // before | right | says it twice | says it twice | too short: = changes the sense, # breaks the sentence, then ~why | after
    low: [
      'Our museum’s |new wing|recent new wing|newly added new wing|=old wing~The sentence says it opened for the first time in May.| opened for the first time in May.',
      'The two halves of the shell are |identical|exactly identical to each other|identical and the same|=similar~“Similar” leaves room for differences, and these match in every stripe.|, down to the last stripe.',
      'The guide will |repeat|repeat again|repeat once more again|=skip~Skipping them wouldn’t help anyone who missed them.| the instructions for anyone who missed them.',
      'We watched the balloon |rise|rise up higher|rise upward into the air above|=sink~A sinking balloon comes closer, and this one shrank to a dot.| until it was a dot in the clouds.',
      'Our bakery offers |three choices|three different choices to choose from|a choice of three choices|#three choose~That spot needs a noun, not a verb.| of bread.',
      'After a night lost in the fog, the hikers |returned|returned back|went back and returned again|=departed~They were lost and got home. They didn’t leave it.| home before noon.',
      'The two rivers |merge|merge together into one|join and merge together|=stop~The next words say that they flow on.| below the town and flow on as one.',
      'The door opens at |noon|12 noon in the middle of the day|noon in the daytime|=night~The Sun is highest at noon, not at night.| sharp, when the Sun is highest.',
      'The puppet show is |free|free at no cost|free of charge for no money|=cheap~A cheap show still costs something.|, so leave your money at home.',
      'The twins planned the |surprise|unexpected surprise|surprise that no one expected|#surprised~That spot needs a noun.| in secret for a month.',
    ],
    high: [
      'The committee reached a |consensus|general consensus of opinion|consensus that everyone agreed on|=deadlock~A deadlock means that nobody could agree.| after an hour, and nobody objected.',
      'The clockmaker’s greatest |hope|hope and wish for the future|hoped-for hope|=fear~A clock like that is something to wish for.| was to build a clock that would run for a thousand years.',
      'The desert town depends on |its history|its past history|its history from the past|#it history~The history belongs to the town, so the word is “its”.| to draw visitors, so it tells old stories well.',
      'Because the ink fades in sunlight, the map is |kept in the dark|kept hidden in the dark without light|kept in the dark, away from light|=kept in the sun~Sunlight is what fades the ink.| and shown only once a year.',
      'Both teams |collaborated|collaborated together jointly|worked together in collaboration|=argued~Their halves met, so they worked together.| on the bridge until its two halves met in the middle.',
      'The engineers added a |temporary|temporary and not permanent|temporary, short-term|=permanent~A permanent support wouldn’t come down in June.| support that will come down in June.',
      'The astronomer’s |prediction|advance prediction made beforehand|prediction about the future|=memory~A memory looks back, and this looks ahead.| was that the comet would return in seventy-six years.',
      'The caves are |completely dark|completely and totally dark|completely dark with no light at all|=bright~Fish in bright water would have a use for eyes.|, so the fish in them have no need of eyes.',
      'The author |alternated|alternated back and forth|took turns alternating|#alternate~“Alternate” doesn’t match one author.| between two notebooks, one for facts and one for guesses.',
      'The orchestra plans to |continue|continue on further|keep continuing onward|=begin~The tour is half over, so it has already begun.| the tour, which is already half over.',
    ],
    make: ([before, key, a, b, short, after]) => pick(before, key, a, b, short, after, 'redundant', 'Every word in it adds something the others don’t.'),
  },
  {
    id: 'en.g.k02',
    lesson: {
      idea: 'Long phrases often stand in for one plain word: “due to the fact that” is “because”. The long version isn’t wrong, but it makes readers wait. Choose the short one when it says the same thing, and spend the room you save on details that matter.',
      pair: [
        ['We stopped because it was dark.', 'Straight to the reason.'],
        ['We stopped due to the fact that it was dark.', 'Five words for one.'],
      ],
    },
    low: [
      'The game was moved |because|due to the fact that|for the reason being that|#so~“So” would make the wet field the result, not the reason.| the field was under water.',
      'The bus has forty seats, so it |can|is able to and can|has the ability to|=can’t~With forty seats, there is room for thirty.| carry all thirty singers.',
      'The shop is closed |now|at this point in time|at the present moment in time|=forever~The rest says it opens again tomorrow.|, but it opens again tomorrow.',
      'The crew met |to plan|for the purpose of planning|in order to be able to plan|#plan~That needs “to” before it.| the last day of the trip.',
      '|When|At the time when|On the occasion when|#Then~“Then” can’t join the two halves of the sentence.| the snow melts, the road opens.',
      'The guard |often|on a great many occasions|on a frequent basis|=never~If the guard never hummed, we wouldn’t know the tune.| hums at closing time, so we all know the tune.',
      'The cat slept |during|throughout the duration of|during the course of|#while~“While” needs a subject and a verb after it.| the whole concert.',
      '|If|In the event that|Under circumstances in which|=Until~“Until” says when something stops, not what makes it happen.| it rains, the market moves indoors.',
      'The new bridge is |near|in close proximity to|in the general area near to|#nearly~“Nearly” means “almost”, not “close to”.| the old one.',
      'We should |decide|make a decision|come to a decision|#decision~That spot needs a verb.| before the paint dries.',
    ],
    high: [
      '|Although|In spite of the fact that|Regardless of the fact that|#But~“But” can’t open the first half of a two-part sentence.| the tower leans, it has stood for eight centuries.',
      'The letter is |about|with regard to the subject of|concerning the matter of|#on that~“On that” doesn’t lead into a noun.| a missing shipment of clocks.',
      'The volunteers |tested|conducted a test of|performed testing on|#a test of~That spot needs a verb.| every bulb before hanging the lights.',
      'The curator |believes|is of the opinion|holds the belief|#belief~That spot needs a verb.| that the vase is much older than its label says.',
      'The harbor freezes |every January|on an annual basis in January|each and every January without exception|=never~If it never froze, the ferries would keep running.|, so the ferries stop until March.',
      '|Many|A large number of|A considerable number of|#Much~“Much” goes with things you can’t count, and tunnels can be counted.| old tunnels under the city have never been mapped.',
      'The team changed the design |after|subsequent to the time of|following on after the time of|#afterward~“Afterward” can’t lead into “the first test”.| the first test, when a wheel came loose.',
      'The two scientists |agreed|came to an agreement|were in agreement with each other|#agreement~That spot needs a verb.| that the bone belonged to a whale.',
      'The play has |enough|a sufficient amount of|an adequate number of|#enough of~“Enough of” needs “the” or “that” after it.| jokes to keep children laughing.',
      'Nobody knows |why|the reason why|the reason for which|#who~“Who” asks about a person, and it leaves the sentence broken.| the lighthouse was painted green.',
    ],
    make: ([before, key, a, b, short, after]) => pick(before, key, a, b, short, after, 'wordy', 'It says the same thing as the longer ones, in fewer words.'),
  },
]
