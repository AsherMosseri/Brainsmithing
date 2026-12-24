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
      'The picnic was |postponed|postponed until later|delayed and postponed|=canceled~A canceled picnic doesn’t get a new date, and this one was moved to June.| from May to June.',
      'The two halves of the shell are |identical|exactly identical to each other|identical and the same|=similar~“Similar” leaves room for differences, and these match in every stripe.|, down to the last stripe.',
      'The printer checked |every page|each and every page|every single individual page|#all page~“All” would need “pages” after it.| by hand.',
      'The elevator that carries the miners can |descend|descend down|go down and descend|=fall~“Fall” means that nobody’s in control, and miners ride this one to work.| a mile in four minutes.',
      'The pond is |round|round in shape|circular and round|=curved~Plenty of curved shapes don’t have the same distance all the way around.|, so every point on its edge is the same distance from the middle.',
      'The poster said 6 p.m., but the ferry left at |6 a.m.|6 a.m. in the morning|6 a.m. early in the morning|=6~“6” alone doesn’t say how the real time differed from the one on the poster.|, so we missed it.',
      'The two rivers |merge|merge together|join and merge into one|=cross~Rivers that only crossed wouldn’t flow on as one.| below the town and flow on as one.',
      'The key was so |small|small in size|tiny and small|=light~Being light wouldn’t make it fit. Being small does.| that it fit inside a walnut shell.',
      'The puppet show is |free|free at no cost|free of charge, at no cost|=cheap~A cheap show still costs something.|, so leave your money at home.',
      'The twins planned the |surprise|unexpected surprise|surprise that no one expected|#surprised~That spot needs a noun, the thing they planned.| in secret for a month.',
    ],
    high: [
      'The committee reached a |consensus|general consensus of opinion|consensus that everyone agreed on|=majority~A majority can leave some people objecting, and here nobody did.| after an hour, and nobody objected.',
      'The explorer is writing |an autobiography|an autobiography of their own life|a self-written autobiography|=a biography~It opens with “I”, so the explorer is telling their own story, not someone else’s.| that begins, “I was lost.”',
      'The desert town depends on |its history|its past history|its history from the past|#it’s history~“It’s” means “it is”. The history belongs to the town, so the word is “its”.| to draw visitors, so it tells old stories well.',
      'Because any light fades the ink, the map is kept |in the dark|in the dark, away from light|in darkness without any light|=in the shade~Shade still lets some light in, and any light fades this ink.| and shown only once a year.',
      'Both teams |collaborated|collaborated together|worked together in collaboration|#collaborate~“Met” is in the past, so this verb has to be too.| on the bridge until its two halves met in the middle.',
      'A |temporary|temporary and not permanent|temporary, short-term|#temporarily~It describes the support, a thing, so it takes “temporary”.| support will hold up the roof until the new beam arrives.',
      'After working out the orbit, the astronomer made a |prediction|prediction in advance|prediction about the future|=guess~A guess doesn’t have a worked-out orbit behind it.| that the comet would return in seventy-six years.',
      'The caves are |completely dark|completely and totally dark|completely dark, with no light at all|=dim~Dim light would still give a fish something to see by.|, so the fish in them have no need of eyes.',
      'The author |alternated|alternated back and forth|took turns alternating|#alternate~“Alternate” doesn’t match one author.| between two notebooks, one for facts and one for guesses.',
      'The tour is half over, but the orchestra plans to |continue|continue on further|keep on continuing|#continuing~“Plans to” needs the plain verb after it.| until spring.',
    ],
    make: ([before, key, a, b, short, after]) => pick(before, key, a, b, short, after, 'redundant', 'Every word in it adds something the others don’t.'),
  },
  {
    id: 'en.g.k02',
    lesson: {
      idea: 'Long phrases often stand in for one plain word: “at this point in time” is “now”. The long version isn’t wrong, but it makes readers wait. Choose the short one when it says the same thing, and spend the room you save on details that matter.',
      pair: [
        ['The shop is closed now.', 'Straight to the point.'],
        ['The shop is closed at this point in time.', 'Five words for one.'],
      ],
    },
    low: [
      'The game was moved |because|due to the fact that|for the reason that|=so~“So” would make the wet field the result, not the reason.| the field was under water.',
      'The bus has forty seats, so it |can|has the ability to|is in a position to|#can to~“Can” goes right before the verb, with no “to”.| carry all thirty singers.',
      'Stay under the awning |until|until such time as|up until the point when|=when~“When” would send you under the awning just as the rain ends.| the rain stops.',
      'The crew met |to plan|for the purpose of planning|with the aim of planning|#for plan~After “for”, the word would have to be “planning”.| the last day of the trip.',
      '|When|At the time when|At the point at which|#Then~“Then” can’t join the two halves of the sentence.| the snow melts, the road opens.',
      'The guard hums that tune |often|on a frequent basis|on a great many occasions|#frequent~It tells how the guard hums, so it can’t be “frequent”, which describes a thing.|, and now we all know it.',
      'The cat slept |during|throughout the duration of|during the course of|#while~“While” needs a subject and a verb after it.| the whole concert.',
      '|If|In the event that|Under circumstances in which|=Unless~“Unless” would send the market indoors on dry days.| it rains, the market moves indoors.',
      'The new bridge is |near|in close proximity to|in the vicinity of|#nearly~“Nearly” means “almost”, not “close to”.| the old one.',
      'We should |decide|make a decision|come to a decision|#deciding~“Should” needs the plain verb after it.| before the paint dries.',
    ],
    high: [
      '|Although|In spite of the fact that|Regardless of the fact that|#Despite~“Despite” needs a noun after it, not a subject and a verb.| the tower leans, it has stood for eight centuries.',
      'The letter is |about|with regard to|on the subject of|#related~“Related” would need “to” after it.| a missing shipment of clocks.',
      'The volunteers |tested|conducted a test of|performed testing on|#tests~As a verb, “tests” goes with one volunteer, not several.| every bulb before hanging the lights.',
      'The curator |believes|is of the opinion|holds the belief|#believe~“Believe” would go with more than one curator.| that the vase is much older than its label says.',
      'The harbor freezes |every year|on an annual basis|each and every year|=some years~If the ferries never run in January, it has to freeze every time.|, so the ferries never run in January.',
      '|Many|A large number of|A considerable number of|#Much~“Much” goes with things you can’t count, and tunnels can be counted.| old tunnels under the city have never been mapped.',
      'The team changed the design |after|subsequent to|at a time following|#afterward~“Afterward” can’t lead into “the first test”.| the first test, when a wheel came loose.',
      'The two scientists |agreed|came to an agreement|were in agreement|#agreed on~“Agreed on” needs a thing after it, not a whole idea that starts with “that”.| that the bone belonged to a whale.',
      'The play has |enough|a sufficient number of|an adequate number of|#plenty~“Plenty” would need “of” after it.| jokes to keep children laughing.',
      'Nobody knows |why|the reason why|the reason for which|=because~That would make the green paint the thing that keeps people from knowing.| the lighthouse was painted green.',
    ],
    make: ([before, key, a, b, short, after]) => pick(before, key, a, b, short, after, 'wordy', 'It says the same thing as the longer ones, in fewer words.'),
  },
]
