// Strand E, the rest: which form of a pronoun, and what it points to.

import { cap, FITS, gap, w, type EnglishSkill, type Fault, type Wrong } from './kit.ts'

/** A pronoun's forms: doing, receiving, -self, and owning alone or before a noun. */
const FORMS: readonly (readonly [subject: string, object: string, self: string, alone: string, own: string])[] = [
  ['I', 'me', 'myself', 'mine', 'my'], ['we', 'us', 'ourselves', 'ours', 'our'], ['they', 'them', 'themselves', 'theirs', 'their'],
]
const formsOf = (x: string) => FORMS.find((f) => f.includes(x))!
const selfWhy = (self: string) => `“${cap(self)}” has to point back to the subject, and it doesn’t here.`

/** What a relative word can't do, said when it's the wrong pick. */
const RELATIVE: Record<string, [fault: Fault, why?: string]> = {
  which: ['which-for-who'], who: ['who-for-thing'], what: ['what-rel'], where: ['where-rel'],
}

export const E2: readonly EnglishSkill[] = [
  {
    id: 'en.g.e02',
    lesson: {
      idea: 'After “than” and “as”, finish the thought in your head. “Taller than I am” has “I”. “It trusts you more than me” means it trusts me less, so “me”. With nothing after it, “taller than me” is fine in everyday English. So is “it’s me”. “It is I” is formal.',
      pair: [
        ['The cat likes you more than I do.', 'You against my own liking.'],
        ['The cat likes you more than me.', 'You against me, as its favorites.'],
      ],
    },
    // v: a verb follows. o: it receives the action. b: after a form of "be". The forms that writers differ on are never both offered.
    low: [
      'v|Rosa climbs faster than |I| do.',
      'v|The twins read twice as much as |we| do.',
      'v|Few choirs sing as loudly as |they| can.',
      'v|My cousin is two inches taller than |I| am.',
      'v|Few people know the trails as well as |we| do.',
      'o|My cat hides from me and sleeps on Omar. It trusts Omar more than |me|.',
      'o|The coach picked Lena twelve times and us twice. The coach picked Lena more often than |us|.',
      'o|The noise woke the baby but not the twins. It bothered the baby more than |them|.',
      'b|It was |I| who left the gate open.',
      'b|“Don’t worry, it’s only |me|,” said a voice in the dark.',
      'b|It was |we| who painted the bridge green.',
    ],
    high: [
      'v|The other team had practiced far longer than |we| had.',
      'v|The guide knew the cave better than |they| did, so the argument was short.',
      'v|Everyone on the boat rowed as hard as |I| did, and we still lost.',
      'v|Our neighbors travel more in a month than |we| do in a year.',
      'o|The heat wore out the runners, but we sat in the shade. It hurt the runners more than |us|.',
      'o|The bees sting Kofi every summer and have never touched me. They bother Kofi more than |me|.',
      'o|The riddle stumped the teachers for a week, and the children got it at once. It puzzled the teachers more than |them|.',
      'b|If the gong is broken, it is |they| who broke it.',
      'b|“Who’s up there?” “It’s just |me|,” said four people at once.',
      'b|It was |I| who mailed the letter, but it was Dev who wrote it.',
    ],
    make: ([kind, before, key, after]) => {
      const [subject, object, self, alone, own] = formsOf(key)
      const verb = after.trim().split(/[ ,.]/)[0]
      return {
        text: gap(before, after), ask: kind === 'o' ? 'Which choice matches the story?' : FITS, key,
        why: kind === 'v' ? `The verb “${verb}” follows, and “${key}” is its subject.` : kind === 'o' ? 'The pronoun receives the action, just as the other name does.' : key === object ? 'In everyday speech, this is what people say after “it’s”.' : `“${cap(key)}” goes with “who” and does the action.`,
        // “Theirs” could be their guide before “did”, so what stands before a verb is the form that needs a noun.
        wrong: kind === 'b' ? [w(self, 'case-self', selfWhy(self)), w(alone, 'case-owner'), w(own, 'case-owner')]
          : [kind === 'v' ? w(object, 'case-object', `“${cap(object)}” can’t be the subject of “${verb}”.`) : w(subject, 'case-subject', `That would mean “than ${subject} ${/picked/.test(before) ? 'did' : 'do'}”, and the story says something else.`), w(self, 'case-self', selfWhy(self)), w(kind === 'v' ? own : alone, 'case-owner')],
      }
    },
  },
  {
    id: 'en.g.e05',
    lesson: {
      idea: 'A -self word is a mirror. It needs someone earlier in the sentence to reflect: “I taught myself”. With nobody to reflect, use the plain word. “Myself” can sound more polite in “send it to Omar or myself”, but there’s no “I” in that sentence. “Me” is exactly right.',
      pair: [
        ['I blamed myself.', '“Myself” reflects “I”.'],
        ['They blamed Omar and me.', 'No “I” to reflect.'],
      ],
    },
    // r: points back. n: doesn't. | before | right | wrong with its fault, three times | after
    low: [
      'r|I taught |myself|me/self-needed|mine/case-owner|my self/no-word| to whistle with two fingers.',
      'r|We painted the whole boat by |ourselves|us/self-needed|ours/case-owner|ourselfs/no-word|.',
      'r|The robot switches |itself|themselves/self-number|its/case-owner|itselfs/no-word| off at midnight.',
      'r|The twins built the raft |themselves|them/self-needed|theirself/no-word|theirselves/no-word| last summer.',
      'r|Did you cut your hair |yourself|you/self-needed|yours/case-owner|yourselfs/no-word|?',
      'n|Send the photos to Omar or |me|I/case-subject|myself/case-self|mine/case-owner|.',
      'n|My cousin and |I|me/case-object|myself/case-self|mine/case-owner| found a nest in the mailbox.',
      'n|The prize went to Lena and |me|I/case-subject|myself/case-self|mine/case-owner|.',
      'n|Tara and |I|me/case-object|myself/case-self|mine/case-owner| will carry the tent.',
      'n|Save a slice for |us|we/case-subject|ourselves/case-self|our/case-owner|, please.',
    ],
    high: [
      'r|I told |myself|me/self-needed|my/case-owner|my self/no-word| that the last mile would be flat.',
      'r|A glacier grinds down rock but also wears |itself|itselfs/no-word|its/case-owner|themselves/self-number| away.',
      'r|Nobody else was there, so the actors had to applaud |themselves|them/self-needed|itself/self-number|theirselves/no-word|.',
      'r|If you and the crew finish early, help |yourselves|you/self-needed|yours/case-owner|yourselfs/no-word| to the soup.',
      'r|Although the signs were clear, we got |ourselves|us/self-needed|ours/case-owner|ourself/self-number| lost in ten minutes.',
      'n|If you have questions, ask the stage manager or |me|I/case-subject|myself/case-self|my/case-owner| before Friday.',
      'n|After the show, the director and |I|me/case-object|myself/case-self|mine/case-owner| argued about the ending.',
      'n|The report was written by three students and |me|I/case-subject|myself/case-self|my/case-owner|.',
      'n|There was only one coat between the two of |us|we/case-subject|ourselves/case-self|ours/case-owner|.',
      'n|The wind kept Kofi and |me|I/case-subject|myself/case-self|mine/case-owner| awake until three.',
      'n|Quinn and |I|me/case-object|myself/case-self|mine/case-owner| wrote the song, but somebody else sang it.',
    ],
    make: ([kind, before, key, x, y, z, after]) => ({
      text: gap(before, after), ask: FITS, key,
      why: kind === 'r' ? 'It points back to the subject of the same sentence, so it takes the -self form.' : key === 'I' ? 'It’s part of the subject, so it’s “I”, with nothing for “myself” to point back to.' : `Leave out the rest of the phrase, and “${key}” is what you’d say.`,
      wrong: [x, y, z].map((o): Wrong => { const [text, fault] = o.split('/') as [string, Fault]; return w(text, fault) }),
    }),
  },
  {
    id: 'en.g.e06',
    lesson: {
      idea: '“Who” goes back to people. “That” and “which” go back to things, and “that” works for people too. “Where” and “when” are pickier. They fit only if the words after them are already complete. “We met” is complete, so “the town where we met”. “Won” isn’t, so “the town that won”.',
      pair: [
        ['the hill where we camped', '“We camped” is whole.'],
        ['the hill that we climbed', '“We climbed” is missing its hill.'],
      ],
    },
    // p: a person. t: a thing. l: a place where. n: a place that does or receives something. d: a time when.
    low: [
      'p|The baker |who| lives next door sings to the dough.',
      'p|We met a diver |who| had seen the wreck.',
      'p|The clerk thanked the child |who| found the ring.',
      't|The bus |that| stops here goes to the beach.',
      't|I lost the key |that| opens the shed.',
      't|Every song |that| we learned has the same three chords.',
      'l|This is the room |where| the band practices.',
      'l|The hill |where| we camped had no trees.',
      'n|The town |that| won the contest has three traffic lights.',
      'n|We passed a farm |that| sells honey.',
      'd|Do you remember the day |when| the lake froze?',
    ],
    high: [
      'p|The architect hired a mason |who| had never built a straight wall.',
      'p|The people |who| run the lighthouse museum live upstairs.',
      't|The game has a rule |that| lets a losing player start over.',
      't|Nobody believed the story |that| the old sailor told about the ice.',
      'l|The valley |where| the two rivers meet floods every April.',
      'l|The library keeps a shelf |where| readers can leave notes for strangers.',
      'n|The island |that| disappeared from the maps had never existed.',
      'n|An old hotel |that| faces the sea was used in the film.',
      'n|The theater |that| the twins bought has a hole in its roof.',
      'd|The poem describes the hour |when| the street lamps go out.',
      'd|The festival marks the week |when| the geese return.',
    ],
    make: ([kind, before, key, after]) => {
      const noun = before.trim().split(' ').at(-1)!, others = kind === 'p' ? ['which', 'what', 'where'] : kind === 'l' ? ['which', 'that', 'what'] : kind === 'd' ? ['which', 'where', 'what'] : ['who', 'what', 'where']
      const bare = (x: string) => `“${cap(x)}” needs a job inside the clause, and the words after it are already complete.`
      return {
        text: gap(before, after), ask: FITS, key,
        why: kind === 'p' ? `“${cap(noun)}” means people here, and “who” does the action in the clause.` : kind === 'l' ? `“${cap(noun)}” is a place, and the clause after “where” is complete without it.` : kind === 'd' ? `“${cap(noun)}” is a time, and the clause after “when” is complete without it.`
          : kind === 'n' ? `It’s a place, but the clause is missing something, and “that” stands in for the ${noun}.` : `“That” stands in for the ${noun} inside the clause.`,
        wrong: others.map((x) => {
          if ((kind === 'l' || kind === 'd') && (x === 'which' || x === 'that')) return w(x, 'which-bare', bare(x))
          return w(x, RELATIVE[x][0], kind === 'n' && x === 'where' ? 'It’s a place, but the clause after it is missing a piece, and “where” can’t fill in for it.' : kind === 'd' && x === 'where' ? '“Where” goes back to a place, and this is a time.' : undefined)
        }),
      }
    },
  },
  {
    id: 'en.g.e07',
    lesson: {
      idea: 'You know who “they” is, because you were there. Readers only have the page. When two nouns could fit a pronoun, they pick one, and they may pick wrong. Say the noun again, or turn the sentence around until only one can fit. A repeated word is a small price.',
      pair: [
        ['When the vase hit the shelf, it cracked.', 'The vase, or the shelf?'],
        ['The vase cracked when it hit the shelf.', 'Only the vase has been named so far.'],
      ],
    },
    // what happened | clear and true | two meanings | clear and wrong | two meanings
    low: [
      'The gate broke. The truck was fine.|The truck hit the gate, and the gate broke.|When the truck hit the gate, it broke.|The truck hit the gate and broke down.|The truck hit the gate, and it broke.',
      'Dana won the raffle. Priya had the news first.|Priya told Dana, “You won the raffle.”|Priya told Dana that they had won the raffle.|Priya told Dana, “I won the raffle.”|Dana heard from Priya that they had won.',
      'The soup was too salty. The bread was perfect.|We ate all the bread, but the soup was too salty.|We ate the bread with the soup, but it was too salty.|We ate all the soup, but the bread was too salty.|The bread went well with the soup, though it was too salty.',
      'The glass cracked. The plate did not.|The glass cracked under the falling plate.|The plate fell on the glass, and it cracked.|The plate fell on the glass and cracked.|When the plate fell on the glass, it cracked.',
      'Wen was late. Tara was on time.|Wen was late, so Tara had to wait.|Tara was looking for Wen because they were late.|Tara was late, so Wen had to wait.|Wen met Tara at the station, but they were late.',
      'The robot fell down the stairs. The cat stayed at the top.|The robot fell down the stairs with the cat watching.|The cat chased the robot until it fell down the stairs.|The cat fell down the stairs with the robot watching.|When the cat chased the robot, it fell down the stairs.',
      'The map was wrong. The guidebook was right.|We checked the map against the guidebook, and the map was wrong.|We checked the map against the guidebook, and it was wrong.|We checked the map against the guidebook, which was wrong.|The map didn’t match the guidebook because it was wrong.',
      'The lamp is for sale. The table is not.|The lamp on the table is for sale.|The table has a lamp on top, and it is for sale.|The table under the lamp is for sale.|There’s a lamp on the table, and it is for sale.',
      'The drum is new. The guitar is forty years old.|The band has a new drum and an old guitar.|The drum sounds good with the guitar because it is new.|The band has an old drum and a new guitar.|The guitar goes well with the drum, since it is new.',
      'The boat sank. The dock is still standing.|The boat drifted into the dock and sank.|The boat drifted into the dock, and it sank.|The dock sank after the boat ran into the posts.|After the boat hit the dock, it sank.',
    ],
    high: [
      'The reviewers were nervous. The actors were calm.|The nervous reviewers sat down across from the calm actors.|When the reviewers met the actors, they were nervous.|The nervous actors sat down across from the calm reviewers.|The reviewers sat far from the actors because they were nervous.',
      'The engine was rebuilt. The wing was left alone.|Mechanics took the engine off the wing and rebuilt the engine.|Mechanics took the engine off the wing and rebuilt it.|Mechanics took the engine off and rebuilt the wing.|Once the engine was off the wing, mechanics rebuilt it.',
      'The letter is in French. The diary is in English.|The letter tucked inside the English diary was written in French.|The letter was tucked inside the diary, and it was in French.|The letter tucked inside the French diary was written in English.|When we opened the diary and found the letter, it was in French.',
      'The students had a plan. The teachers did not.|The students had a plan by the time the teachers arrived.|The students met the teachers once they had a plan.|The teachers had a plan by the time the students arrived.|When the students met the teachers, they had a plan.',
      'Marta owns the telescope. Jonah used it last night.|Jonah took Marta’s telescope up to the roof.|Jonah told Marta that their telescope was on the roof.|Marta took Jonah’s telescope up to the roof.|Marta was surprised when Jonah brought back their telescope.',
      'The bridge needs paint. The road is fine.|The road is fine as far as the bridge, which needs paint.|The road leads to the bridge, but it needs paint.|The road that leads to the bridge needs paint.|The bridge is at the end of the road, and it needs paint.',
      'The foxes were frightened. The geese were not.|The geese charged, and the frightened foxes ran.|When the geese charged the foxes, they were frightened.|The foxes charged, and the frightened geese ran.|The geese stared at the foxes until they were frightened.',
      'The violin is expensive. The bow is cheap.|The violin costs a fortune, but the bow is cheap.|The violin comes with a bow, and it costs a fortune.|The bow costs a fortune, but the violin is cheap.|The bow was sold with the violin even though it costs a fortune.',
      'The old stove smokes. The new chimney works.|The new chimney works, but the old stove still smokes.|The new chimney is joined to the old stove, and it still smokes.|The old stove works, but the new chimney still smokes.|The stove has a new chimney, but it still smokes.',
      'Nadia speaks at noon. Viktor speaks at one.|Nadia speaks at noon, an hour before Viktor.|Nadia told Viktor that they would speak at noon.|Viktor speaks at noon, an hour before Nadia.|Viktor asked Nadia whether they would speak at noon.',
    ],
    make: ([fact, key, a, wrong, b]) => ({
      text: fact, ask: 'Which sentence fits the facts, and can’t be read another way?', key, why: 'It names what it means, so there’s nothing to guess.',
      wrong: [w(a, 'ref-two'), w(wrong, 'ref-wrong'), w(b, 'ref-two')],
    }),
  },
  {
    id: 'en.g.e08',
    lesson: {
      idea: '“This” can point at everything you just said. You know which part you mean, and readers can’t tell. Name it: “the delay”, “the wrong turn”. A noun helps only when it picks out one thing. After two bits of bad luck, “this problem” could still be either.',
      pair: [
        ['We lost the map and got wet. This ruined the trip.', 'The map, the rain, or both?'],
        ['We lost the map and got wet. Losing the map ruined the trip.', 'Now it’s plain.'],
      ],
    },
    // before | names it | vague | vague | vague | after
    low: [
      'The team rewired the arm and swapped the wheels. |The new wiring|This|That|This change| doubled the robot’s speed.',
      'The bus was late, and the tickets were in the wrong bag. |The mix-up with the tickets|This|It|That problem| made the group miss the first act.',
      'The band got a new drummer and a new van. |The van|This|That|The addition| changed everything about the tour.',
      'Dev studied the map and talked to a ranger. |The ranger’s advice|This|That|That information| saved the trip.',
      'We moved the beans closer to the corn and watered less. |The move|This|That|The new method| doubled the harvest.',
      'The museum lowered its prices and stayed open late. |The longer hours|This|That|The new policy| brought in students.',
      'Someone fixed the clock and washed the windows. |The clean glass|This|It|This work| made the square feel new.',
      'The new recipe has less sugar and more salt. |The salt|This|That|The difference| is what people notice.',
      'The lights flickered, and a door slammed. |The slam|This|It|The surprise| scared the dog.',
      'The author cut a chapter and changed the ending. |The new ending|This|That|The edit| won over the critics.',
      'Our street got trees and a lower speed limit. |The trees|This|That|The improvement| made people want to sit outside.',
    ],
    high: [
      'The inventor sold the patent and closed the lab. |The sale|This|It|That decision| is what the family regretted.',
      'The printer ran out of ink, and Quinn missed the meeting. |The missed meeting|This|That|That mishap| cost us a week.',
      'The river changed course and left the mill dry. |The loss of the mill|This|That|This event| is what the town never got over.',
      'Critics praised the costumes but walked out before the end. |Their early exit|This|That|Their reaction| became the story of the night.',
      'The company moved overseas and dropped its oldest product. |The move|This|That|That decision| surprised its workers.',
      'Astronomers built a bigger telescope and left the city behind. |The darker sky|This|It|This improvement| let them see fainter stars.',
      'The town banned cars on Main Street and added benches. |The ban|This|That|The plan| divided the shop owners.',
      'The director cut the music and dimmed the lights. |The silence|This|That|The effect| made the audience lean forward.',
      'The students shortened the pendulum and used a heavier weight. |The shorter string|This|That|The change| made it swing faster.',
      'Volunteers cleared the trail and repaired the bridge. |The repaired bridge|This|It|The effort| brought hikers back.',
      'The editor fixed the spelling and moved the last paragraph to the top. |The new opening|This|That|The revision| made the letter work.',
    ],
    make: ([before, key, x, y, z, after]) => ({
      text: gap(before, after), ask: 'Which choice names the one thing that is meant?', key, why: 'It names one thing from the sentence before, so readers don’t have to guess which.',
      wrong: [x, y, z].map((o) => w(o, 'ref-vague', / /.test(o) ? 'It has a noun, but one that could cover both things in the sentence before.' : undefined)),
    }),
  },
  {
    id: 'en.g.e09',
    lesson: {
      idea: 'An -ing word can name an action: “their winning surprised us”. The winning did it, so formal writing says whose. In speech, “them winning” is common, and nobody is confused. After “saw” or “heard”, you’re noticing the people. Then it’s “we saw them winning”, in any kind of writing.',
      pair: [
        ['Their arguing kept us awake.', 'The arguing did it.'],
        ['We heard them arguing.', 'We heard the people.'],
      ],
    },
    // a: about the action. w: about the people. | before | right | the other form | two that fit neither | after
    low: [
      'a|We were proud of |their|them|they|there| finishing the race in the rain.',
      'a|The neighbors complained about |our|us|we|ours| practicing the tuba after ten.',
      'a|Nobody objected to |my|me|I|mine| opening a window.',
      'a|The captain insisted on |their|them|they|theirs| wearing life jackets.',
      'a||Your|You|Yours|You’re| remembering the key saved the day.',
      'w|From the roof, we watched |them|their|they|theirs| climbing the hill.',
      'w|The camera caught |me|my|I|mine| reaching for the last muffin.',
      'w|The cook saw |us|our|we|ours| laughing in the hall.',
      'w|The janitor found |them|their|they|theirs| sleeping under the stage.',
      'w|A guard spotted |us|our|we|ours| waving from the bridge.',
    ],
    high: [
      'a||Our|Us|We|Ours| arriving an hour early turned out to be lucky.',
      'a|The plan depends on |the crew’s|the crew|the crews|the crew is| loading the van before noon.',
      'a|The editor was grateful for |my|me|I|mine| catching the mistake on page nine.',
      'a||The river’s|The river|The rivers|The river is| changing course left the mill without power.',
      'a|The judges were impressed by |their|them|they|there| solving the puzzle without a hint.',
      'a|There is no point in |our|us|we|ours| pretending that the map is right.',
      'w|A trail camera filmed |them|their|they|there| wading through the creek at night.',
      'w|Passengers on the early train saw |us|our|we|ours| running along the platform.',
      'w|The photo shows |me|my|I|mine| holding the lantern.',
      'w|The painter drew |them|their|they|theirs| climbing out of the lake.',
    ],
    make: ([kind, before, key, other, x, y, after]) => {
      const odd = (o: string): Wrong => (/^(I|we|they)$/i.test(o) ? w(o, 'case-subject', `“${cap(o)}” has to be the subject of a main verb, and “${after.trim().split(' ')[0]}” isn’t one.`)
        : /^(there)$/.test(o) ? w(o, 'wrong-form', '“There” names a place.') : /’re$| is$/i.test(o) ? w(o, 'ing-verb') : /s$/.test(o) && / /.test(o) ? w(o, 'no-owner') : w(o, 'own-alone'))
      return {
        text: gap(before, after), ask: 'Which choice fits formal writing?', key, wrong: [w(other, kind === 'a' ? 'ing-object' : 'ing-owner'), odd(x), odd(y)],
        why: kind === 'a' ? 'The sentence is about the action, so formal writing makes its owner possessive.' : 'The sentence is about the people someone saw or heard, so the plain form is right.',
      }
    },
  },
]
