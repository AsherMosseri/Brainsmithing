// Strand G, continued: more tenses, helping verbs, voice and mood.

import { cap, FITS, gap, w, type EnglishSkill, type Fault, type Wrong } from './kit.ts'
import { hand } from './hand.ts'

/** Four forms with "/" between them: the right one, then three wrong ones with their mistakes in order. */
const four = (before: string, forms: string, after: string, faults: readonly [Fault, Fault, Fault], why: string, ask = FITS) => {
  const [key, ...rest] = forms.split('/')
  return { text: gap(before, after), ask, key, why, wrong: rest.map((x, i) => w(x, faults[i])) }
}

export const G2: readonly EnglishSkill[] = [
  {
    id: 'en.g.g02',
    lesson: {
      idea: 'Most sentences carry a clue to when: “yesterday”, “these days”, “in fifty years”. Match the verb to it. One spot is odd. After “when”, “until”, “before” or “if”, English talks about the future in the present tense. The “will” goes in the other half.',
      pair: [
        ['I’ll call when the train stops.', 'Still ahead, but “stops” is present.'],
        ['I called when the train stopped.', 'Over and done.'],
      ],
    },
    // when: past, now, next, or clause (after "when" and its kind) | past, present, plain | before | after
    low: [
      'past|rang/rings/ring|Yesterday the school bell | an hour late.',
      'past|grew/grows/grow|The pumpkin on this poster | in my aunt’s yard two summers ago.',
      'past|cost/costs/cost|In 1950, a ride on this subway | a dime.',
      'past|took/takes/take|Last week the same drive | three hours, because of the snow.',
      'now|had/has/have|The island still | no bridge at the moment, so everyone arrives by boat.',
      'now|kept/keeps/keep|These days our library | a drawer full of seeds that anyone can borrow.',
      'now|knew/knows/know|As of today, nobody in my family | how to whistle.',
      'next|towered/towers/tower|In fifty years this tiny oak | over the house.',
      'next|rained/rains/rain|Judging by those clouds, it | before dinner.',
      'next|found/finds/find|Whoever opens this box a century from now | our letters inside.',
      'next|swelled/swells/swell|Astronomers expect that billions of years from now, the Sun | to many times its size.',
    ],
    high: [
      'clause|rang/rings/ring|The runners will start when the bell |.',
      'clause|came/comes/come|Nobody will touch the cake until the guest of honor |.',
      'clause|got/gets/get|I’ll text you as soon as the bus | to Tulsa.',
      'clause|broke/breaks/break|If the drought | next month, the farmers will plant a second crop.',
      'clause|closed/closes/close|We’ll need the tickets before the office | tonight.',
      'clause|reached/reaches/reach|By the time the letter | Alaska, the news in it will be old.',
      'clause|dried/dries/dry|Don’t hang the painting tomorrow until the varnish |.',
      'past|sank/sinks/sink|The ferry that | here in 1911 still shows up on sonar.',
      'now|showed/shows/show|The clock in the square stopped in 1962 and | the wrong time to this day.',
      'now|lay/lies/lie|The town the lake covered in 1938 still | under forty feet of water today.',
      'next|knew/knows/know|I promise that by this time tomorrow everyone | the answer.',
    ],
    make: ([when, forms, before, after]) => {
      const [past, now, base] = forms.split('/'), all: Record<string, string> = { past, now, next: `will ${base}` }
      const slot = when === 'clause' ? 'now' : when, faults: Record<string, Fault> = { past: 'time-past', now: 'time-now', next: when === 'clause' ? 'will-twice' : 'time-next' }
      const wrong: Wrong[] = ['past', 'now', 'next'].filter((k) => k !== slot && all[k] !== all[slot]).map((k) => w(all[k], faults[k]))
      wrong.push(w(past === base ? `will ${now}` : `will ${past}`, 'will-form'))
      return {
        text: gap(before, after), ask: 'Which choice fits the time in the sentence?', key: all[slot], wrong,
        why: { past: 'The sentence names a time that’s over, so the verb is in the past.', now: 'The sentence is about how things are now, so the verb is in the present.', next: 'It hasn’t happened yet, so the verb takes “will”.', clause: 'It’s still ahead, but after a word like “when” or “until” the present does that job.' }[when]!,
      }
    },
  },
  {
    id: 'en.g.g03',
    lesson: {
      idea: 'An -ing verb with “was” or “is” catches an action halfway. It makes good background: one thing was going on when another cut in. Some verbs can’t be caught halfway. You need a bike or you don’t, so “need”, “cost” and “believe” stay plain.',
      pair: [
        ['We were eating when the lights died.', 'Halfway through.'],
        ['We needed one lamp.', 'A state, so no -ing.'],
      ],
    },
    // past or now | one or many | the -ing word | before | after. state: the right form, then three wrong ones | before | after
    low: [
      'past|1|raining|It | when we left, so the umbrellas were already open.',
      'past|2|singing|The twins | in the kitchen when the smoke alarm joined in.',
      'past|1|sleeping|The night guard | when the parrot escaped.',
      'past|2|building|Two beavers | a dam last spring when the hikers spotted them.',
      'past|1|holding|I dropped the tray because I | a phone in the other hand.',
      'now|1|circling|Look up: a hawk | the parking lot.',
      'now|2|painting|Please use the back door today, because the workers | the front one as we speak.',
      'now|1|melting|Hurry, the ice cream | while you read this.',
      'now|2|waiting|Your friends | at the gate right now.',
      'state|owns/is owning/owning/own|The museum | one of the first typewriters ever sold.',
      'state|knows/is knowing/knowing/know|Our neighbor | the name of every star in the Big Dipper.',
    ],
    high: [
      'past|2|loading|When the drawbridge began to rise, three trucks | crates on the far side.',
      'past|1|tuning|The pianist | the last string when the doors opened and the crowd poured in.',
      'past|2|drifting|The searchers had almost given up, but the rafts | toward shore the whole time.',
      'past|1|carrying|The runner who tripped at the finish line | someone else’s shoes at the time.',
      'now|1|filling|At this very moment, the tide | the footprints we left an hour ago.',
      'now|2|learning|Until the new projector comes, the students | the constellations from a painted umbrella.',
      'state|contains/is containing/containing/contain|A single teaspoon of this soil | more living things than there are people on Earth.',
      'state|belonged/was belonging/belonging/belong|The brass telescope once | to a lighthouse keeper who never went to sea.',
      'state|weighs/is weighing/weighing/weigh|The bell in the north tower | as much as three elephants.',
      'state|consists/is consisting/consisting/consist|The whole orchestra | of instruments made from scrap.',
      'state|deserves/is deserving/deserving/deserve|A joke that old | a rest.',
    ],
    make: ([kind, a, b, before, after]) => {
      if (kind === 'state') {
        const [key, be, ing, off] = a.split('/')
        return { text: gap(b, before), ask: FITS, key, why: 'It’s a state, not an action in progress, so the plain verb does it.', wrong: [w(be, 'state-ing'), w(ing, 'ing-bare'), w(off, 'verb-plural')] }
      }
      const one = a === '1', me = / I $/.test(before), was = one ? 'was' : 'were', is = one ? 'is' : 'are', past = kind === 'past', be = past ? was : is
      return {
        text: gap(before, after), ask: FITS, key: `${be} ${b}`,
        why: past ? `It was already going on when something else happened, so “${be}” and an -ing word catch it halfway.` : `It’s going on right now, so “${be}” and an -ing word catch it halfway.`,
        wrong: [w(b, 'ing-bare'), w(`${past ? (one ? 'were' : 'was') : one ? 'are' : 'is'} ${b}`, one && !me ? 'verb-plural' : me ? 'verb-plural' : 'verb-singular', me ? 'With “I”, the form is “was”.' : undefined), w(`${past ? (me ? 'am' : is) : was} ${b}`, past ? 'time-now' : 'time-past')],
      }
    },
  },
  {
    id: 'en.g.g04',
    lesson: {
      idea: '“Has” with a participle ties the past to now: something started or happened, and it still counts. “Had” ties it to an earlier moment, and “will have” to a later one. The helper tells which. The participle stays the same: “has fallen”, “had fallen”, “will have fallen”.',
      pair: [
        ['Our sign has fallen.', 'So nobody can find us now.'],
        ['Our sign had fallen.', 'So nobody could find us then.'],
      ],
    },
    // one or many, or fixed (no number to get wrong) | right / simple past after the helper / other number, or another tense / wrong tense | before | after
    low: [
      'one|has grown/has grew/have grown/is growing|The coral in this bay | a foot since 1990.',
      'many|have flown/have flew/has flown/are flying|Those geese | over our roof every fall since I was four.',
      'one|has written/has wrote/have written/is writing|My grandmother | me a postcard every week since June.',
      'many|have known/have knew/has known/are knowing|The two cooks | each other for thirty years.',
      'one|has begun/has began/have begun/will begin|The river | to freeze already, and it’s only November.',
      'many|have drawn/have drew/has drawn/are drawing|So far this month, the twins | forty-one dragons.',
      'one|has broken/has broke/have broken/is breaking|Our printer | three times since Monday.',
      'many|have eaten/have ate/has eaten/will eat|By now the raccoons | every ear of corn in the field.',
      'one|has seen/has saw/have seen/is seeing|Nobody here | the owl since it left the barn.',
      'many|have gone/have went/has gone/go|All but three of the guests | home by now, yet the band won’t stop.',
    ],
    high: [
      'fixed|had taken/had took/has taken/takes|By the time I got there, somebody | the last map.',
      'fixed|had stolen/had stole/has stolen/steals|When the curtain rose, the lead actor saw that somebody | the last page of the script.',
      'fixed|will have run/will have ran/has run/ran|By the end of next month, the comedy | for a thousand nights.',
      'fixed|will have worn/will have wore/has worn/wore|In another ten thousand years, the stream | a cave into this cliff.',
      'fixed|had sunk/had sank/has sunk/sinks|Before the lighthouse was lit in 1870, dozens of ships | on that reef.',
      'one|has risen/has rose/have risen/is rising|The price of a ticket | four times since the theater opened.',
      'one|has driven/has drove/have driven/is driving|The oldest of the three cousins | the mail route since the bridge washed out.',
      'many|have shrunk/have shrank/has shrunk/are shrinking|The glaciers above the village | by half since the first photographs were taken.',
      'many|have spoken/have spoke/has spoken/are speaking|The last two speakers of the language | it to each other every Sunday for years.',
      'one|has come/has came/have come/is coming|The letter that everyone was waiting for | at last, and it’s blank.',
    ],
    make: ([kind, forms, before, after]) => {
      const q = four(before, forms, after, ['form-past', kind === 'one' ? 'verb-plural' : kind === 'many' ? 'verb-singular' : 'tense-clue', 'tense-clue'], '')
      const helper = q.key.split(' ').slice(0, -1).join(' ')
      return { ...q, why: { has: 'It reaches from the past to now, so it takes “has” and the participle.', have: 'It reaches from the past to now, so it takes “have” and the participle.', had: 'It was over before another moment in the past, so it takes “had” and the participle.', 'will have': 'It’ll be over before a moment still to come, so it takes “will have” and the participle.' }[helper]! }
    },
  },
  {
    id: 'en.g.g05',
    lesson: {
      idea: 'Two things happened, and one was already over. “Had” marks the earlier one, so you can tell them in any order. Where the order is plain, as in “the bell rang and we ran”, you don’t need it. Save “had” for a step back in time.',
      pair: [
        ['When we came, the band had finished.', 'They were already done.'],
        ['When we came, the band finished.', 'They stopped because we came?'],
      ],
    },
    // back: a step back in time. then: the next thing to happen | right / simple past or "had" / two other tenses | before | after
    low: [
      'back|had left/left/has left/leaves|When we reached the station, the train | an hour earlier.',
      'back|had eaten/ate/has eaten/eats|When the guests sat down, the cat | the fish long before.',
      'back|had set/set/has set/sets|We came back at noon to move the tiles, but by then the glue |.',
      'back|had brought/brought/has brought/brings|By the time the fire truck came, the twins | the kitten down by themselves.',
      'back|had emptied/emptied/has emptied/empties|When the treasure hunters opened the chest, somebody else | it years before.',
      'then|ran/had run/has run/runs|The gate swung open, and then the goats | straight into the bakery.',
      'then|fell/had fallen/has fallen/falls|The wind picked up, and then the scarecrow | over.',
      'then|answered/had answered/has answered/answers|I knocked twice, waited, and knocked again, and then a parrot |.',
      'then|froze/had frozen/has frozen/freezes|The driver opened the bus door, saw the size of the tuba, and |.',
      'then|laughed/had laughed/has laughed/laughs|The magician pulled out a sock, and the whole room | at once.',
    ],
    high: [
      'back|had flown/flew/has flown/flies|When the keeper opened the cage on Monday, the owl | out two nights before.',
      'back|had built/built/has built/builds|By the time the explorers thought of building a wall, somebody else | one.',
      'back|had learned/learned/has learned/learns|When the voyage began, the cook | to tie every knot from a retired sailor the year before.',
      'back|had paid/paid/has paid/pays|When we finally asked for the bill, a stranger at another table | it an hour earlier.',
      'back|had promised/promised/has promised/promises|By the time the bridge opened, three mayors in a row | it and lost the job.',
      'back|had rehearsed/rehearsed/has rehearsed/rehearses|When the lights came up that night, the comedian | every pause for weeks.',
      'then|turned/had turned/has turned/turns|The guide checked the map, sighed, and without a word | the whole group around.',
      'then|sold/had sold/has sold/sells|The painter gave up in 1889, walked home, and | every brush to a sign maker.',
      'then|sent/had sent/has sent/sends|The first message got no reply, so the captain sat down and | another.',
      'then|became/had become/has become/becomes|The mill shut down, stood empty for ten years, and then | a school for clowns.',
    ],
    make: ([kind, forms, before, after]) => four(before, forms, after, [kind === 'back' ? 'order-lost' : 'had-extra', 'tense-clue', 'tense-clue'],
      kind === 'back' ? 'It was over before the other event, and “had” says so.' : 'It’s the next thing that happened, so the simple past is enough.', 'Which choice puts the two events in the right order?'),
  },
  {
    id: 'en.g.g08',
    lesson: {
      idea: 'A story happens again each time someone opens the book, so writers tell its events in the present: “Peter Pan fights Captain Hook.” Facts that are still true get the present too. What a real person did once stays in the past, and that includes the author.',
      pair: [
        ['In the story, Peter Pan fights Captain Hook.', 'It happens on the page.'],
        ['Barrie wrote it over a hundred years ago.', 'It happened in a life.'],
      ],
    },
    // book, fact or life | right / the other tense / two more | before | after
    low: [
      'book|climbs/climbed/had climbed/will climb|Early in the play, Romeo | the garden wall and listens to Juliet.',
      'book|falls/fell/had fallen/will fall|On the first page of the book, Alice sees a rabbit with a watch and | down its hole.',
      'book|builds/built/had built/will build|Alone on the island, Robinson Crusoe | a shelter and keeps a calendar.',
      'book|tricks/tricked/had tricked/will trick|In the poem, Odysseus | the Cyclops and then boasts about it.',
      'fact|boils/boiled/had boiled/was boiling|Cooks in the high mountains still learn to wait: up there, water | before it’s as hot as at sea level.',
      'fact|has/had/had had/was having|Galileo counted four moons around Jupiter in 1610. We know now that the planet | many more.',
      'fact|travels/traveled/had traveled/was traveling|You’ll see the lightning before you hear it, because light always | faster than sound.',
      'life|wrote/writes/has written/will write|Mary Shelley | the first pages of Frankenstein at the age of eighteen.',
      'life|died/dies/has died/will die|Shakespeare | in 1616, seven years before his plays came out in one big book.',
      'life|taught/teaches/has taught/will teach|Louisa May Alcott | school and sewed for a living before Little Women came out.',
    ],
    high: [
      'book|refuses/refused/had refused/will refuse|The clerk in Melville’s story | every task politely, and nobody in the office knows what to do.',
      'book|hides/hid/had hidden/will hide|Throughout the novel the narrator | the letter from us, and only the last chapter tells why.',
      'book|discovers/discovered/had discovered/will discover|The essay argues that Frankenstein’s creature | kindness by watching a family through a wall.',
      'book|repeats/repeated/had repeated/will repeat|The poet | one line at the end of each verse, and each time it means something new.',
      'fact|floats/floated/had floated/was floating|The divers were amazed at how light the ice felt. That’s how it is with ice: it | because it’s less dense than water.',
      'fact|bends/bent/had bent/was bending|An old experiment with a straw still works: water | light, so the straw looks broken.',
      'fact|makes/made/had made/was making|Merchants once paid for saffron in gold, and it still isn’t cheap, since one flower | only three threads of it.',
      'life|burned/burns/has burned/will burn|Charles Dickens | thousands of old letters in a field behind the house in 1860.',
      'life|kept/keeps/has kept/will keep|Emily Dickinson | hundreds of poems in a locked chest, and only about ten were printed in the poet’s lifetime.',
      'life|sailed/sails/has sailed/will sail|Herman Melville | on a whaling ship at twenty-one, and ten years later the hero of Moby-Dick goes looking for one.',
    ],
    make: ([kind, forms, before, after]) => {
      const f: Record<string, [Fault, Fault, Fault]> = { book: ['book-past', 'book-past', 'time-next'], fact: ['fact-past', 'fact-past', 'fact-past'], life: ['life-now', 'tense-clue', 'time-next'] }
      return four(before, forms, after, f[kind], { book: 'It’s part of the story or the text, so it’s told in the present.', fact: 'It’s still true, whenever the rest happened, so it’s in the present.', life: 'It’s something a real person did, so it’s in the past.' }[kind]!)
    },
  },
  {
    id: 'en.g.g09',
    lesson: {
      idea: 'Small helpers change what you’re claiming. “Might” leaves room. “Can” is about being able to. “Should” advises, or says what you’d expect. “Can’t be” rules it out. So look at what the sentence knows for sure, and claim that much and no more.',
      pair: [
        ['The cat must be inside.', 'The evidence leaves no doubt.'],
        ['The cat might be inside.', 'A guess.'],
      ],
    },
    low: [
      '?choice claims just what the clues show|All the boots by the door are dripping and the thunder is loud. It ____ be raining.|must~Everything points to it, so it’s a sure conclusion.|might~“Might” would be a guess, and there’s no doubt left.|must to~~modal-form|can~“Can be raining” isn’t how English says that something is likely.',
      '?choice claims just what the clues show|I haven’t looked in the shed yet, so the ladder ____ be there.|might~You haven’t checked, so it’s only possible.|must~“Must” claims that you’re sure, and you haven’t looked.|might to~~modal-form|can’t~“Can’t” rules out the shed before you’ve looked.',
      'A gentoo penguin ____ swim faster than most people can sprint, but it will never fly.|can~It’s about what a penguin is able to do.|must~“Must” would mean that it has no choice.|can to~~modal-form|should~“Should” would be advice to a penguin.',
      'The sign says no exceptions: every rider ____ wear a helmet.|must~There’s no way around it.|might~“Might” makes it a maybe, and the sign allows none.|musts~~modal-form|can~“Can” only gives permission. The sign gives an order.',
      'You don’t have to, but you ____ try the plum cake. It’s the best thing on the menu.|should~It’s advice, and the person is free to say no.|must to~~modal-form|would~“Would” says what you’d do if something else happened.|can’t~“Can’t” says that it’s impossible.',
      'The key turned and the door still ____ open, so we climbed through the window.|wouldn’t~“Wouldn’t” says that it refused, in the past.|shouldn’t~That would be about what’s right for a door.|mightn’t to~~modal-form|mustn’t~That would forbid the door to open.',
      'There’s only one seat left, so just one of us ____ go.|can~One seat makes only one trip possible.|cans~~modal-form|could have~That’s about a chance that’s already gone, and the seat is still there.|can to~~modal-form',
      'The label says to keep the plant dry. You ____ water it more than once a month.|shouldn’t~It’s advice against doing it.|couldn’t~That says it was impossible, and it’s only a bad idea.|shouldn’t to~~modal-form|might not~That’s a guess about what happens, not advice.',
      'My phone is dead. ____ I use yours for a minute?|Could~It asks politely for permission.|Must~That asks whether you’re being forced to.|Could to~~modal-form|Will~“Will I” asks the other person to predict what you’ll do.',
      '?choice claims just what the clues show|The bakery opens at six, and it’s seven now, so the bread ____ be ready.|should~It’s what you’d expect, though nobody has looked.|can~“Can” is about being able, not about what you’d expect.|should to~~modal-form|shouldn’t~By seven you’d expect bread, not the lack of it.',
    ],
    high: [
      '?choice claims just what the clues show|This morning the safe was empty. Nobody had forced it, and only the owner knew the code. The owner ____ opened it.|must have~Nobody else could, so it’s a sure conclusion about the past.|must of~It’s “have”. “Of” only sounds like it.~have-of|might~“Might opened” is missing “have”.~modal-form|should have~“Should have” would say that it was right to, not that it happened.',
      '?choice claims just what the clues show|The letter was mailed on Friday and the post office was closed all weekend, so it ____ arrived on Sunday.|can’t have~The facts rule it out.|might have~The post was closed all weekend, so there’s no “maybe” left.|can’t of~It’s “have”. “Of” only sounds like it.~have-of|should have~A closed post office delivers nothing, so you wouldn’t expect it.',
      'We got lost in the first five minutes. We ____ brought the map.|should have~It would have been right, and it didn’t happen.|must have~That says it surely happened, and it didn’t.|should~“Should brought” is missing “have”.~modal-form|can have~English doesn’t use “can have” for a regret.',
      'The path is steep but safe, and children ____ walk it if they hold the rope.|may~The rope makes it allowed.|must~Nobody is making them walk it.|may to~~modal-form|might have~That moves it into the past, and it’s about any child, any day.',
      'When I was ten, I ____ walk on my hands across the whole gym.|could~It’s something you were able to do in the past.|can~“Can” is about now, and you were ten then.|should~That would make it good advice at the age of ten.|could to~~modal-form',
      '?choice claims just what the clues show|Two of the five witnesses saw a green car. The thief ____ left in it, but nobody is sure.|may have~The evidence is thin, so it’s only possible.|must have~“Must have” is a sure conclusion, and nobody is sure.|may of~It’s “have”. “Of” only sounds like it.~have-of|may had~After a helper like “may”, the word is “have”.~modal-form',
      'Every evening that summer, my uncle ____ sit on the roof and play the clarinet.|would~“Would” can tell about a habit in the past.|will~“Will” looks ahead, and that summer is over.|must~“Must” would say that there was no choice.|woulds~~modal-form',
      'You ____ feed the seals. The zoo has three keepers who do nothing else.|don’t have to~There’s no need, because the job is done.|must to~~modal-form|might~The second sentence says why there’s no need, not that you’ll maybe do it.|couldn’t~Nothing says that it was impossible.',
      'The recipe is only a suggestion. You ____ use pears if you’ve run out of apples.|could~It’s one of several things that would work.|must~A suggestion doesn’t force you.|could to~~modal-form|can’t~The recipe leaves room, and “can’t” takes it away.',
      '?choice claims just what the clues show|That ____ be the captain. The captain is in Norway until Tuesday.|can’t~One person can’t be in two places, so it’s ruled out.|must~Norway rules it out, and “must” says that it’s certain.|can’t to~~modal-form|may~If the captain is in Norway, there’s no “maybe”.',
    ],
    make: hand('Which choice fits what the rest says?', 'modal-sense'),
  },
  {
    id: 'en.g.g10',
    lesson: {
      idea: 'In an active sentence, the subject does it: “Bees made the honey.” In a passive one, it’s done to the subject: “The honey was made by bees.” The passive needs two parts, a form of “be” and a participle. Leave out either one and the sentence falls over.',
      pair: [
        ['The dog chased the goose.', 'The dog did it.'],
        ['The dog was chased by the goose.', 'It was done to the dog.'],
      ],
    },
    // passive: right / no "be" / wrong form after "be" / -ing. active: right / two passive forms / no simple verb | before | after
    low: [
      'passive|was stolen/stole/was stole/was stealing|The painting | by a thief in a clown suit.',
      'passive|were written/wrote/were wrote/were writing|These songs | by a bus driver between shifts.',
      'passive|was bitten/bit/was bit/was biting|My sandwich | by something with very small teeth.',
      'passive|was built/built/was build/was building|The treehouse | by three grandparents over one weekend.',
      'passive|were chosen/chose/were chose/were choosing|The colors of the flag | by the students themselves.',
      'active|broke/was broken/is broken/broken|The youngest player | the record in under a minute.',
      'active|swallowed/was swallowed/is swallowed/swallowing|The whale | the diver’s camera and swam off.',
      'active|threw/was thrown/is thrown/thrown|The clown | a pie at the conductor.',
      'active|found/was found/is found/finding|A child with a toy metal detector | the coins.',
      'active|sang/was sung/is sung/sung|The whole bus | the same song until the driver begged for silence.',
    ],
    high: [
      'passive|are worn/wear/are wore/are wearing|These wooden shoes | by farmers whose fields never dry out.',
      'passive|is spoken/speaks/is spoke/is speaking|The whistled language of La Gomera | by islanders across deep valleys.',
      'passive|was driven/drove/was drove/was driving|The first bus over the new pass | by a retired acrobat.',
      'passive|were taken/took/were took/were taking|Most of the photographs in the book | from a kite.',
      'passive|was drawn/drew/was drew/was drawing|The border | by people who had never seen the river it follows.',
      'passive|has been eaten/has eaten/has been ate/has been eating|The bottom half of the tapestry | by moths.',
      'active|shook/was shaken/is shaken/shaken|The bell’s first note | dust from every beam in the tower.',
      'active|wove/was woven/is woven/woven|The blind weaver | the whole pattern by touch.',
      'active|gave/was given/is given/given|The retiring conductor | a ticket punch to every child on the train.',
      'active|hid/was hidden/is hidden/hidden|A family of foxes | our garden gloves under the shed.',
    ],
    make: ([kind, forms, before, after]) => {
      const q = four(before, forms, after, kind === 'passive' ? ['passive-bare', 'passive-form', 'passive-ing'] : ['active-be', 'active-be', 'no-verb'], kind === 'passive' ? 'It’s done to the subject, so the verb is a form of “be” and a participle.' : 'The subject is the one doing it, so the verb stands on its own.')
      return kind === 'active' ? { ...q, wrong: [...q.wrong.slice(0, 2), w(q.wrong[2].text, 'no-verb', `“${cap(q.wrong[2].text)}” can’t be the main verb without a helper.`)] } : q
    },
  },
]
