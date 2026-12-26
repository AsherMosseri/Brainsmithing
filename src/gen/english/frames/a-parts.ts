// Strand A: the parts of a sentence, by what they do. The questions ask for a
// job, not a label, and most use words that do one job here and another there.

import { cap, w, type EnglishSkill, type Fault, type Rng, type Wrong } from './kit.ts'

/** One job a word or a group of words can do: how a choice says it, why it's right, and why it's wrong when the job is another. */
interface Job { says: string; right: string; wrong: (key: string) => string }
/** The job that's right, and three that aren't. With more than four jobs, the seed picks the three. */
function jobs(all: Readonly<Record<string, Job>>, key: string, r?: Rng): { key: string; why: string; wrong: Wrong[] } {
  const rest = Object.keys(all).filter((k) => k !== key)
  return { key: all[key].says, why: all[key].right, wrong: (r ? r.shuffle(rest) : rest).slice(0, 3).map((k) => w(all[k].says, 'job', all[k].wrong(key))) }
}
/** Words quoted from the sentence, each wrong one with its fault: "to see the ships~v". */
const quoted = (key: string, wrong: readonly string[], faults: Readonly<Record<string, readonly [fault: Fault, why?: string]>>): { key: string; wrong: Wrong[] } => ({
  key: `“${key}”`, wrong: wrong.map((x) => { const [text, f] = x.split('~'); return w(`“${text}”`, ...faults[f]) }),
})

const CLASS: Record<string, Job> = {
  T: { says: 'It names something (noun)', right: 'It names something. You could ask “which one?” or “how much of it?”', wrong: () => 'If it named something, it could be what a sentence is about. Here it can’t.' },
  V: { says: 'It’s what happens (verb)', right: 'It’s what happens, and it changes with time: put the sentence in the past and see.', wrong: () => 'If it were the verb, it would change when you move the sentence to yesterday.' },
  J: { says: 'It describes something named (adjective)', right: 'It describes the thing named right beside it.', wrong: () => 'If it described something named, it would sit next to that noun or after “is”.' },
  A: { says: 'It tells how, when, or where (adverb)', right: 'It tells how, when, or where the action happens.', wrong: () => 'It doesn’t answer “how”, “when”, or “where” about the action.' },
}
const PRONOUN: Record<string, Job> = {
  P: { says: 'It stands for someone or something known (personal)', right: 'It stands in for people or things that readers already know about.', wrong: () => 'A word that only stands in would be one like “they”, “it”, or “us”.' },
  Q: { says: 'It asks a question (interrogative)', right: 'It opens a question and holds the place of the answer.', wrong: () => 'It isn’t what the question is after, if there’s a question at all.' },
  R: { says: 'It ties a clause to a noun (relative)', right: 'It comes right after a noun and ties a clause about it to that noun.', wrong: () => 'It doesn’t follow a noun and start a clause about it.' },
  D: { says: 'It points something out (demonstrative)', right: 'It points at something, as a finger would.', wrong: () => 'If it pointed something out, you could swap in “this” or “these”, and here you can’t.' },
  N: { says: 'It leaves out exactly who or what (indefinite)', right: 'It says that there’s someone, something, or some number, and not exactly which.', wrong: () => 'A vague one would be a word like “someone”, “few”, or “anything”.' },
  S: { says: 'It points back to the subject (reflexive)', right: 'It ends in -self or -selves and points back to the subject.', wrong: () => 'That takes a word that ends in -self or -selves.' },
}
const JOINER: Record<string, Job> = {
  C: { says: 'It joins two equal parts (coordinating)', right: 'The parts on each side of it are equal, and neither leans on the other.', wrong: (k) => (k === 'S' ? 'What follows it leans on the rest, so the two parts aren’t equal.' : k === 'P' ? 'It works with a partner word, so it’s half of a pair.' : 'There aren’t two parts here for it to join.') },
  S: { says: 'It makes a clause lean on another (subordinating)', right: 'A clause follows, and this word makes it lean on the main one.', wrong: (k) => (k === 'C' ? 'What follows it doesn’t lean on anything. It’s the equal of what came before.' : k === 'P' ? 'It works with a partner word, so it’s half of a pair.' : 'No subject and verb follow it, so there’s no clause to lean.') },
  P: { says: 'It’s half of a matched pair (correlative)', right: 'It works together with a partner word later or earlier in the sentence.', wrong: () => 'It has no partner word in this sentence.' },
  O: { says: 'It isn’t a joining word here', right: 'It leads to a noun, or tells how much or how long, so it isn’t joining two parts.', wrong: () => 'Take it out, and the two parts of the sentence are no longer joined.' },
}
const GROUP: Record<string, Job> = {
  F: { says: 'A phrase, with no subject and verb of its own', right: 'Nothing in it is a subject with its own main verb.', wrong: () => 'It has a subject with its own verb, so it’s more than a phrase.' },
  L: { says: 'A clause that leans on the rest', right: 'It has a subject and a verb, and its first word ties it to the rest.', wrong: (k) => (k === 'F' ? 'A clause needs a subject with its own verb, and this has none.' : 'Nothing at the start makes it lean. Put a period after it, and it’s a sentence.') },
  M: { says: 'One clause that could stand alone', right: 'It has a subject and a verb, and nothing makes it lean.', wrong: (k) => (k === 'F' ? 'It has no subject with its own main verb, so it can’t stand alone.' : k === 'L' ? 'Its first word makes it lean, so readers would wait for the rest.' : 'There are two subjects here, each with a verb of its own.') },
  T: { says: 'Two clauses that could each stand alone', right: 'There are two subjects, each with a verb, and each half could be a sentence.', wrong: (k) => (k === 'F' ? 'There isn’t even one subject here with its own main verb.' : 'There’s only one clause here.') },
}
const SENTENCE: Record<string, Job> = {
  S: { says: 'Simple: one clause', right: 'There’s one clause. Extra phrases and a second verb for the same subject don’t change that.', wrong: () => 'More than one subject has a verb of its own here.' },
  C: { says: 'Compound: two equal clauses', right: 'It has two clauses, and each could stand alone.', wrong: (k) => (k === 'S' ? 'It has just one clause, whatever its length.' : k === 'X' ? 'One of the clauses leans on the other, so they aren’t equal.' : 'That leaves out the clause that leans.') },
  X: { says: 'Complex: one clause leans on another', right: 'One clause could stand alone, and the other leans on it.', wrong: (k) => (k === 'S' ? 'It has just one clause, whatever its length.' : k === 'C' ? 'Neither clause leans. Each could be a sentence.' : 'That leaves out the second clause that could stand alone.') },
  B: { says: 'Compound-complex: both at once', right: 'Two clauses could stand alone, and a third one leans.', wrong: (k) => (k === 'S' ? 'It has just one clause, whatever its length.' : k === 'C' ? 'No clause leans here.' : 'Only one of the clauses could stand alone.') },
}
const PHRASE: Record<string, Job> = {
  R: { says: 'Prepositional: a preposition and its noun', right: 'It starts with a preposition and ends at a noun.', wrong: () => 'It doesn’t start with a preposition that leads to a noun.' },
  P: { says: 'Participial: a verb form that describes a noun', right: 'It’s built on an -ing or past form, and it describes a noun beside it.', wrong: (k) => (k === 'G' ? 'It doesn’t describe a noun. It is the activity.' : k === 'B' ? 'It has a noun of its own in front of the describing word.' : 'Its main word isn’t an -ing or past form.') },
  G: { says: 'Gerund: an -ing form that names an activity', right: 'It’s built on an -ing form, and it names an activity, as a noun would.', wrong: (k) => (k === 'P' ? 'It doesn’t name an activity. It describes a noun.' : k === 'B' ? 'Its main word is the noun at its start.' : 'It has no -ing form that names an activity.') },
  I: { says: 'Infinitive: “to” and a verb', right: 'It starts with “to” and a verb.', wrong: () => 'It doesn’t start with “to” and a verb.' },
  A: { says: 'Appositive: a second name for a noun', right: 'It names the noun beside it a second time, in other words.', wrong: () => 'It doesn’t give another name to a noun beside it.' },
  B: { says: 'Absolute: a noun and what describes it, set apart', right: 'It has a noun of its own with a describing word after it, and it goes with the whole sentence.', wrong: () => 'It isn’t a separate noun with its own describing word.' },
}
const CLAUSE: Record<string, Job> = {
  N: { says: 'It stands where a noun would', right: 'It fills a noun’s place. You could put “it” or “someone” there instead.', wrong: () => 'It isn’t filling a noun’s place. “It” or “someone” couldn’t replace it.' },
  R: { says: 'It describes the noun before it', right: 'It comes right after a noun and says which one, or tells more about it.', wrong: () => 'There’s no noun right before it for it to describe.' },
  A: { says: 'It tells when, where, why, or on what condition', right: 'It goes with the main clause and tells when, where, why, or on what condition.', wrong: () => 'It doesn’t tell when, where, why, or on what condition the main thing happens.' },
  M: { says: 'It’s the main clause', right: 'It could stand alone, and the other clause leans on it.', wrong: () => 'It’s only a part. The main clause is around it or beside it.' },
}
/** Between the wrong words picked from a sentence and what they really are. */
const PREPS = { v: ['prep-verb'], c: ['prep-clause'], n: ['prep-none'], s: ['prep-short'] } as const
const CENTERS = { n: ['center-near'], i: ['center-inner'], f: ['center-form'] } as const
const VERBS = { v: ['verbal'], i: ['center-inner'], n: ['not-verb'], d: ['not-verb', 'It describes something here. It isn’t what happens.'] } as const

export const A: readonly EnglishSkill[] = [
  {
    id: 'en.g.a01',
    lesson: {
      idea: 'A word isn’t a noun or a verb all by itself. It depends on its job. “Light” can name something, say what happens, or describe a coat. So look at this sentence. Does the word name, happen, describe something named, or tell how, when, or where?',
      pair: [
        ['We light the lamp.', 'It’s what happens.'],
        ['The lamp gives light.', 'It names something.'],
      ],
    },
    // sentence | the word | its job: T, V, J or A
    low: [
      'The light over the stage went out.|light|T', 'At dusk, we light the lanterns.|light|V', 'Pack a light coat for the hike.|light|J',
      'Please close the gate before the goats notice.|close|V', 'The close finish had us on our feet.|close|J', 'Stand close to the fire.|close|A',
      'Nobody on the platform saw the fast train pass.|fast|J', 'The train moved fast through the valley.|fast|A',
      'The water in this well tastes like iron.|water|T', 'They water the ferns every Monday.|water|V', 'One bird always sings early.|early|A',
    ],
    high: [
      'A long wait is easier with a good book.|wait|T', 'The last page explains the title.|last|J', 'These batteries last for years.|last|V', 'The tired runner finished last.|last|A',
      'Paint is peeling off the back wall.|back|J', 'The crew will back the boat into the dock.|back|V', 'Come back before the soup gets cold.|back|A', 'Someone taped a sign to the back of my chair.|back|T',
      'Experts doubt that the letter is real.|doubt|V', 'The detective had one doubt about the story.|doubt|T', 'The deep end of the pool is closed.|deep|J', 'Two divers went deep to find the anchor.|deep|A',
    ],
    make: ([text, word, key]) => ({ text, ask: `What does “${word}” do here?`, ...jobs(CLASS, key) }),
  },
  {
    id: 'en.g.a02',
    lesson: {
      idea: 'Pronouns have different jobs. Some stand in for a noun, like “they”. Some ask, like “who”. Some point, like “this”. Others tie a clause to a noun, stay vague, or point back to the subject. One word can switch jobs. “That” can point, or it can tie.',
      pair: [
        ['That is my boat.', 'It points.'],
        ['The boat that sank was mine.', 'It ties “sank” to “boat”.'],
      ],
    },
    low: [
      'Who left this boot on the stairs?|Who|Q', 'The person who left the boot came back for it.|who|R', 'Somebody left a boot on the stairs.|Somebody|N', 'The twins lost the map, and then they lost the car.|they|P',
      'That is the oldest tree in the park.|That|D', 'The tree that fell was the oldest.|that|R', 'The cat washed itself on the piano.|itself|S', 'These are the shoes for the play.|These|D',
      'Which is heavier, the drum or the harp?|Which|Q', 'We taught ourselves to juggle.|ourselves|S', 'Everything in the shop is for sale.|Everything|N',
    ],
    high: [
      'The harp, which weighs eighty pounds, arrived by boat.|which|R', 'Of all the songs, I like this best.|this|D', 'Few have read the book to the end.|Few|N', 'What did the parrot say?|What|Q',
      'The captain blamed them for the leak.|them|P', 'The door locks itself at midnight.|itself|S', 'Ask anyone in town about the bell.|anyone|N', 'The judges gave us a second chance.|us|P',
      'Is that the same boat we saw yesterday?|that|D', 'The boat that we saw yesterday is gone.|that|R', 'Whom did the letter mention?|Whom|Q', 'The painters locked themselves out.|themselves|S',
    ],
    make: ([text, word, key], _tier, r) => ({ text, ask: `What does “${word}” do here?`, ...jobs(PRONOUN, key, r) }),
  },
  {
    id: 'en.g.a03',
    lesson: {
      idea: 'A prepositional phrase starts with a word like “under”, “with”, or “to” and ends at a noun. Two things look like one and aren’t. “To swim” has a verb after “to”. “After the rain stopped” has a verb of its own. Once you can see these phrases, the real subject is easy to find.',
      pair: [
        ['after the rain', 'It ends at a noun.'],
        ['after the rain stopped', 'A whole clause.'],
      ],
    },
    // sentence | the phrase | not one, and why: v to and a verb, c a clause, n no preposition, s stops short
    low: [
      'After lunch, the crew started to paint the boat.|After lunch|to paint the boat~v|the crew started~n|paint the boat~n',
      'We walked to the harbor to see the ships.|to the harbor|to see the ships~v|see the ships~n|to the~s',
      'Before the rain came, we rolled the hay under a roof.|under a roof|Before the rain came~c|rolled the hay~n|under a~s',
      'Until noon, nobody knew where the key was.|Until noon|where the key was~n|nobody knew~n|knew where~n',
      'A fox with one white ear wants to cross the road.|with one white ear|to cross the road~v|A fox~n|with one white~s',
      'The cat slept until the bell rang at five.|at five|until the bell rang~c|The cat slept~n|the bell rang~n',
      'Everyone hopes to hear the band from Ghana.|from Ghana|to hear the band~v|Everyone hopes~n|hear the band~n',
      'Since Monday, the bakers have used a new oven.|Since Monday|have used a new oven~n|the bakers have used~n|a new oven~n',
      'The note between the pages was written to surprise us.|between the pages|to surprise us~v|was written~n|between the~s',
      'We left after the show ended and walked along the river.|along the river|after the show ended~c|walked along~n|along the~s',
    ],
    high: [
      'The road to the old mine is too steep to drive in winter.|to the old mine|to drive~v|too steep~n|to the old~s',
      'Before you open the box, read the note on the lid.|on the lid|Before you open the box~c|read the note~n|on the~s',
      'The scientist behind the discovery refused to give a speech.|behind the discovery|to give a speech~v|refused to give~n|behind the~s',
      'Since the bridge closed, the ferry has been full by seven.|by seven|Since the bridge closed~c|has been full~n|the ferry~n',
      'The artist added a small red boat to the corner to balance the scene.|to the corner|to balance the scene~v|a small red boat~n|to the~s',
      'As the fog lifted, an island appeared beyond the reef.|beyond the reef|As the fog lifted~c|an island appeared~n|beyond the~s',
      'Nobody except the captain expected to reach land.|except the captain|to reach land~v|Nobody except~n|expected to reach~n',
      'During the second act, a bat flew in to watch the play.|During the second act|to watch the play~v|a bat flew in~n|During the second~s',
      'The shop stays open until the last customer leaves for home.|for home|until the last customer leaves~c|stays open~n|the last customer~n',
      'With great care, the guide showed us how to cross the ice.|With great care|to cross the ice~v|how to cross~n|the guide showed us~n',
    ],
    make: ([text, key, ...wrong]) => ({ text, ask: 'Which words make a prepositional phrase?', ...quoted(key, wrong, PREPS), why: `“${cap(key.split(' ')[0])}” is a preposition here, and the phrase ends at its noun, “${key.split(' ').at(-1)}”.` }),
  },
  {
    id: 'en.g.a04',
    lesson: {
      idea: 'Some joining words set equal things side by side: “and”, “but”, “so”. Some make a part lean: “because”, “until”. Some come in pairs: “either” with “or”. Many have a second life where they join nothing. Look at what comes right after the word, and you’ll see which it is.',
      pair: [
        ['Wait until it rings.', 'A clause follows, so it joins.'],
        ['Wait until noon.', 'Just a time.'],
      ],
    },
    low: [
      'The path was steep but short.|but|C', 'Nobody left until the rain stopped.|until|S', 'Nobody left until noon.|until|O', 'Both the harp and the drum arrived.|Both|P', 'We can take the bus or walk.|or|C',
      'Either the oven or the clock is wrong.|Either|P', 'The soup was so hot.|so|O', 'The soup was hot, so we waited.|so|C', 'We waited because the soup was hot.|because|S', 'Neither the map nor the compass helped.|Neither|P', 'After lunch, we hiked to the falls.|After|O',
    ],
    high: [
      'After we ate, we hiked to the falls.|After|S', 'Since the bell was cracked, nobody rang it.|Since|S', 'Since Tuesday, the fountain has been dry.|Since|O', 'The violin is old, yet its sound is young.|yet|C', 'The train hasn’t left yet.|yet|O',
      'The guide was not only funny but also right.|not only|P', 'I’ll wait here while you park.|while|S', 'We stood there for an hour.|for|O', 'The crew whispered, for the baby owls were asleep.|for|C', 'The play was neither long nor dull.|nor|P', 'Before you open the door, listen.|Before|S',
    ],
    make: ([text, word, key]) => ({ text, ask: `What does “${word}” do here?`, ...jobs(JOINER, key) }),
  },
  {
    id: 'en.g.a05',
    lesson: {
      idea: 'Every sentence has a center: someone or something, and what it does. The rest hangs off it. Phrases get in between. Clauses bring verbs of their own. Sometimes the verb even comes first. Strip the extras, and the two words left over make sense together.',
      pair: [
        ['The cat that we feed sleeps here.', 'The center is “cat … sleeps”.'],
        ['We feed the cat.', 'Now it’s “we … feed”.'],
      ],
    },
    // sentence | the center | not it, and why: n another noun, i a verb from a clause inside, f not a verb here
    low: [
      'The drawer under the stairs sticks in wet weather.|drawer … sticks|stairs … sticks~n|weather … sticks~n|drawer … wet~f',
      'The cat that I feed lives next door.|cat … lives|I … feed~i|cat … feed~i|door … lives~n',
      'Behind the curtain stood two nervous actors.|actors … stood|curtain … stood~n|curtain … nervous~f|actors … nervous~f',
      'The smell of fresh paint fills the hall.|smell … fills|paint … fills~n|hall … fills~n|smell … paint~f',
      'My favorite part of both films is the music.|part … is|films … is~n|music … is~n|part … favorite~f',
      'The keys on the hook open every gate.|keys … open|hook … open~n|gate … open~n|keys … hook~f',
      'A clown selling umbrellas waved at the bus.|clown … waved|clown … selling~f|umbrellas … waved~n|bus … waved~n',
      'When the music stops, the dancers freeze.|dancers … freeze|music … stops~i|dancers … stops~i|music … freeze~n',
      'There are three boats in the bay.|boats … are|There … are~n|bay … are~n|boats … bay~f',
      'The child holding the lantern leads the parade.|child … leads|child … holding~f|lantern … leads~n|parade … leads~n',
    ],
    high: [
      'The scientist who found the bones in the cave still visits every spring.|scientist … visits|scientist … found~i|bones … visits~n|cave … visits~n',
      'The tiles that the twins chose for the kitchen crack in the cold.|tiles … crack|twins … chose~i|tiles … chose~i|kitchen … crack~n',
      'Near the top of the tallest tree sits a single crow.|crow … sits|top … sits~n|tree … sits~n|crow … single~f',
      'The letters that the sailor never mailed fill a whole trunk.|letters … fill|sailor … mailed~i|letters … mailed~i|trunk … fill~n',
      'Painting the ceiling of the theater took nine months.|Painting … took|ceiling … took~n|theater … took~n|months … took~n',
      'The bridge built by the two brothers crosses the gorge.|bridge … crosses|bridge … built~f|brothers … crosses~n|gorge … crosses~n',
      'Because the road was flooded, the twins who sell honey stayed home.|twins … stayed|road … was~i|twins … sell~i|road … stayed~n',
      'Not one of the chairs on the porch matches the table.|one … matches|chairs … matches~n|porch … matches~n|table … matches~n',
      'The river, swollen by weeks of rain, reached the lowest step.|river … reached|river … swollen~f|rain … reached~n|weeks … reached~n',
      'Only a few of the people waiting outside heard the announcement.|few … heard|people … heard~n|people … waiting~f|few … waiting~f',
    ],
    make: ([text, key, ...wrong]) => ({ text, ask: 'Which pair is the main subject and its verb?', ...quoted(key, wrong, CENTERS), why: 'Strip away the phrases and clauses, and these two are what’s left.' }),
  },
  {
    id: 'en.g.a06',
    lesson: {
      idea: 'Use a verb form to name or describe, and it stops being the main verb. In “the broken clock”, “broken” only describes. The main verb changes with time: “stops”, “stopped”, “will stop”. Move the whole sentence to yesterday or tomorrow. The word that changes is the one.',
      pair: [
        ['The broken clock chimes.', '“Chimes” can turn into “chimed”.'],
        ['The clock breaks.', 'Here the breaking is what happens.'],
      ],
    },
    // sentence | main verb | not it, and why: v a verb form that names or describes, i a verb in a clause inside, n a noun, d a describing word
    low: [
      'The cracked bell rings at noon.|rings|cracked~v|bell~n|noon~n', 'Running water cuts through rock.|cuts|Running~v|water~n|rock~n', 'The boat built in Maine leaks.|leaks|built~v|boat~n|Maine~n',
      'To win, the team needs a longer arm.|needs|win~v|team~n|longer~d', 'Dancing in the kitchen woke the baby.|woke|Dancing~v|kitchen~n|baby~n', 'The frozen pond cracked in March.|cracked|frozen~v|pond~n|March~n',
      'A singing kettle danced on the stove.|danced|singing~v|kettle~n|stove~n', 'The broken signal stopped trains for an hour.|stopped|broken~v|signal~n|trains~n', 'The plan to move the statue failed.|failed|move~v|plan~n|statue~n',
      'Fallen leaves covered the parked cars.|covered|Fallen~v|leaves~n|parked~v',
    ],
    high: [
      'The song written to calm the baby woke the whole house.|woke|written~v|calm~v|song~n', 'The ship, battered and leaking, reached the harbor to wild cheering.|reached|battered~v|leaking~v|cheering~v',
      'Anyone hoping to see the comet needs a clear sky.|needs|hoping~v|see~v|clear~d', 'The clerk we met selling maps drew the big one by the door.|drew|met~i|selling~v|maps~n',
      'Climbing the tower built in 1890 takes an hour.|takes|Climbing~v|built~v|tower~n', 'The recipe that calls for dried figs fills a whole page.|fills|calls~i|dried~v|page~n',
      'Left alone, the puppy chewed the chair belonging to the mayor.|chewed|Left~v|belonging~v|chair~n', 'The statue found buried in the garden smiles at visitors.|smiles|found~v|buried~v|visitors~n',
      'The rule that nobody remembers making still stands.|stands|remembers~i|making~v|rule~n', 'A door painted to look like a bookcase hides the stairs.|hides|painted~v|look~v|stairs~n',
      'Having lost the map, the guide followed the running water.|followed|lost~v|running~v|water~n',
    ],
    make: ([text, key, ...wrong]) => ({ text, ask: 'Which word is the main verb?', ...quoted(key, wrong, VERBS), why: 'Move the sentence to yesterday or tomorrow, and this is the word that changes.' }),
  },
  {
    id: 'en.g.a07',
    lesson: {
      idea: 'A clause has a subject and a verb that go together. A phrase doesn’t. Some clauses can stand alone. Others start with a word like “because” or “that”, and they lean. Length tells you nothing. “It snowed” is a clause. “After three long weeks of snow” is only a phrase.',
      pair: [
        ['it snowed', 'A clause that can stand alone.'],
        ['because it snowed', 'A clause that leans.'],
      ],
    },
    low: [
      'After the long rehearsal, the band went out for noodles.|after the long rehearsal|F', 'After the band rehearsed, everyone went out for noodles.|after the band rehearsed|L', 'When it snows, the trains run slowly.|the trains run slowly|M',
      'The dog barked, and the cat left.|the dog barked, and the cat left|T', 'The house at the end of the road is empty.|at the end of the road|F', 'We stayed because the music was good.|because the music was good|L',
      'Covered in mud, the team smiled for the photo.|covered in mud|F', 'If you whistle, the parrot answers.|the parrot answers|M', 'The sun rose, but the fog stayed.|the sun rose, but the fog stayed|T', 'The bridge that we crossed is gone.|that we crossed|L',
    ],
    high: [
      'Long before the invention of the clock, people told time by the sun.|long before the invention of the clock|F', 'The inventor, who never finished school, held forty patents.|who never finished school|L',
      'Although the path was steep, nobody rested, and we all reached the top.|nobody rested, and we all reached the top|T', 'Walking home under a sky full of stars, we forgot the time.|walking home under a sky full of stars|F',
      'We forgot the time as we walked home under the stars.|as we walked home under the stars|L', 'Before the curtain went up, a baby in the front row laughed.|a baby in the front row laughed|M',
      'The cook, an expert with a very old oven, has never burned a loaf.|an expert with a very old oven|F', 'Once the ice melts, the boats can leave.|the boats can leave|M', 'The clock struck twelve; the crowd went silent.|the clock struck twelve; the crowd went silent|T',
      'Nobody knows where the river starts.|where the river starts|L',
    ],
    make: ([text, group, key]) => ({ text, ask: `What is “${group}”?`, ...jobs(GROUP, key) }),
  },
  {
    id: 'en.g.a08',
    lesson: {
      idea: 'Count the clauses, not the words. One clause is a simple sentence, even a long one. Two that could stand alone make it compound. One that leans on another makes it complex. With both, it’s compound-complex. A mix keeps a paragraph from sounding like a drum.',
      pair: [
        ['We sang and danced.', 'Simple: one subject, two verbs.'],
        ['We sang, and they danced.', 'Compound: two clauses.'],
      ],
    },
    low: [
      'The tall clown in the red hat and the yellow boots sells umbrellas.|S', 'It rained, so we stayed in.|C', 'We stayed in because it rained.|X', 'The oven is old, but the bread is perfect.|C', 'When the bell rings, the pigeons scatter.|X',
      'The twins washed, dried, and folded every flag in town.|S', 'The light turned green, and nobody moved.|C', 'The soup that you made is gone.|X', 'Long after midnight, the last train rolled into the station.|S',
      'The map was wrong, and we were lost before the sun went down.|B', 'The dog that follows us barks, but it never bites.|B',
    ],
    high: [
      'Because the power was out, we ate by candlelight, and nobody checked the time.|B', 'After a cold night on the ridge with one blanket and no fire, the hikers cheered at the sight of the hut.|S',
      'The inventor who built the first plow of this kind never sold one, yet the design changed farming.|B', 'Standing on a chair, the conductor waved both arms and shouted over the storm.|S',
      'Nobody believed the story until a second diver saw the statue.|X', 'The Moon has no air; its sky is black at noon.|C', 'Glass looks solid, yet light passes through it.|C',
      'The bread rises while the oven heats, and then the baker cuts each loaf by hand.|B', 'The statue, once painted in bright colors, is now plain white stone.|S', 'The bridge stays closed whenever the wind is strong.|X',
      'If the ice is thin, the crew waits.|X', 'A crow can remember a face, and it may warn other crows.|C',
    ],
    make: ([text, key]) => ({ text, ask: 'What kind of sentence is this?', ...jobs(SENTENCE, key) }),
  },
  {
    id: 'en.g.a09',
    lesson: {
      idea: 'Phrases come in kinds, and each has its own job. The same words can switch jobs. “Swimming in the lake” can name an activity, or it can describe an otter. “To the lake” ends at a noun, and “to swim” has a verb. So look at what the phrase does.',
      pair: [
        ['Swimming in the lake is fun.', 'A gerund: the activity.'],
        ['Swimming in the lake, the otter yawned.', 'A participle: it describes the otter.'],
      ],
    },
    low: [
      'Swimming in cold water wakes you up.|swimming in cold water|G', 'Swimming in cold water, the otter hunted for crabs.|swimming in cold water|P', 'The otter swam under the ice.|under the ice|R', 'Our guide, a former pilot, knew every peak.|a former pilot|A',
      'The crew stopped to fix the sail.|to fix the sail|I', 'Its engine smoking, the bus rolled to a stop.|its engine smoking|B', 'Frightened by the thunder, the goats ran.|frightened by the thunder|P', 'The goats ran to the barn.|to the barn|R',
      'My favorite chore is feeding the goats.|feeding the goats|G', 'Pluto, a dwarf planet, takes 248 years to circle the Sun.|a dwarf planet|A',
    ],
    high: [
      'The pianist sat down, hands shaking, and played from memory.|hands shaking|B', 'Hoping for a better view, we climbed onto the roof.|hoping for a better view|P', 'The judges enjoyed tasting forty kinds of pickle.|tasting forty kinds of pickle|G',
      'To cross the desert by night was the only safe plan.|to cross the desert by night|I', 'The road to the lighthouse washed away.|to the lighthouse|R', 'The letters, tied with blue string, were never sent.|tied with blue string|P',
      'The explorer carried one luxury, a tin of peppermints.|a tin of peppermints|A', 'The storm over, the boats came back one by one.|the storm over|B', 'By counting the rings, you can date a fallen tree.|counting the rings|G',
      'The chef’s secret is to toast the rice first.|to toast the rice first|I', 'Everyone except the drummer had a solo.|except the drummer|R',
    ],
    make: ([text, phrase, key], _tier, r) => ({ text, ask: `What kind of phrase is “${phrase}”?`, ...jobs(PHRASE, key, r) }),
  },
  {
    id: 'en.g.a10',
    lesson: {
      idea: 'A clause can do the job of a single word. It can stand where a noun would. It can describe a noun. It can tell when or why, as an adverb does. Its first word won’t tell you which. “When it sank” can do all three. Its place in the sentence decides.',
      pair: [
        ['I know when it sank.', 'A noun’s place: “I know it.”'],
        ['I was ten when it sank.', 'It tells when.'],
      ],
    },
    low: [
      'What the map left out was the swamp.|what the map left out|N', 'The map that we bought left out the swamp.|that we bought|R', 'We got lost because the map was old.|because the map was old|A', 'Nobody knows who built the wall.|who built the wall|N',
      'The person who built the wall signed one brick.|who built the wall|R', 'When the wall fell, we found the brick.|we found the brick|M', 'I heard that the bridge is open.|that the bridge is open|N', 'The bridge that is open has no toll.|that is open|R',
      'If the bridge is open, we can save an hour.|if the bridge is open|A', 'Although the drum is old, it sounds new.|it sounds new|M',
    ],
    high: [
      'Whoever finds the last egg wins the hat.|whoever finds the last egg|N', 'The hat goes to the player who finds the last egg.|who finds the last egg|R', 'The day when the river froze was the quietest of the year.|when the river froze|R',
      'When the river froze, the town went quiet.|when the river froze|A', 'We asked when the river froze.|when the river froze|N', 'The shop where the clocks are made is silent on Sundays.|where the clocks are made|R',
      'Where the trail splits, take the left fork.|where the trail splits|A', 'The trouble is that the key is inside the box.|that the key is inside the box|N', 'As soon as the paint dries, the crew that built the set goes home.|the crew that built the set goes home|M',
      'The violin, which was carved from one tree, is worth more than the theater.|which was carved from one tree|R', 'The moth survives because its wings look like bark.|the moth survives|M',
    ],
    make: ([text, group, key]) => ({ text, ask: `What does “${group}” do here?`, ...jobs(CLAUSE, key) }),
  },
]
