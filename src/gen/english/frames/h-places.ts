// Strand H, continued: comparing, and where a describing word or phrase goes.

import { FITS, gap, w, type EnglishSkill } from './kit.ts'
import { hand } from './hand.ts'

/** plain: for two, for more than two, both ways at once, and one more that isn't used. */
const DEGREES: Record<string, readonly [two: string, many: string, twice: string, off: string]> = {
  tall: ['taller', 'tallest', 'more taller', 'tall'], quiet: ['quieter', 'quietest', 'more quieter', 'quiet'], heavy: ['heavier', 'heaviest', 'more heavier', 'heavy'], old: ['older', 'oldest', 'more older', 'old'],
  loud: ['louder', 'loudest', 'most loudest', 'loud'], thin: ['thinner', 'thinnest', 'more thinner', 'thin'], small: ['smaller', 'smallest', 'most smallest', 'small'], strange: ['stranger', 'strangest', 'more stranger', 'strange'],
  good: ['better', 'best', 'more better', 'gooder'], bad: ['worse', 'worst', 'more worse', 'badder'], far: ['farther', 'farthest', 'more farther', 'far'],
  careful: ['more careful', 'most careful', 'more carefuller', 'carefuller'], famous: ['more famous', 'most famous', 'most famousest', 'famouser'], useful: ['more useful', 'most useful', 'most usefulest', 'usefuller'],
  dangerous: ['more dangerous', 'most dangerous', 'more dangerouser', 'dangerouser'], comfortable: ['more comfortable', 'most comfortable', 'most comfortablest', 'comfortabler'], patient: ['more patient', 'most patient', 'more patienter', 'patienter'],
}
const KIND = { o: ['An opinion', 'an opinion'], s: ['A size', 'a size'], a: ['An age', 'an age'], c: ['A color', 'a color'], n: ['Where it’s from', 'where it’s from'], m: ['What it’s made of', 'what it’s made of'] } as const
type Kind = keyof typeof KIND

export const H2: readonly EnglishSkill[] = [
  {
    id: 'en.g.h02',
    lesson: {
      idea: 'Comparing two things? Use “taller” or “more careful”. Picking one out of three or more? Use “tallest” or “most careful”. Short words take the ending and long ones take “more” or “most”. One or the other is enough: “more taller” says it twice. Watch for two things hiding in a crowd of words.',
      pair: [
        ['Of the two maps, mine is older.', 'Two, so “older”.'],
        ['Of all the maps, mine is oldest.', 'Many, so “oldest”.'],
      ],
    },
    // two or many | word | before | after
    low: [
      'two|tall|A giraffe’s neck is | than a tall man.',
      'many|old|Of the ninety trees in the park, the | was here before the town.',
      'two|quiet|The new engine is | than the wind.',
      'many|loud|Of all the animals on the farm, the donkey is the |.',
      'two|good|My second try was | than my first.',
      'many|bad|It was the | pancake any of us had ever eaten.',
      'two|careful|You’ll need to be | with the glass one than with the wooden one.',
      'many|famous|Halley’s is the | of all the comets.',
      'two|far|Mars is | from the Sun than Earth is.',
      'many|useful|Of the thirty tools in the box, the | is the one with no name.',
    ],
    high: [
      'two|old|Rosa’s two brothers are twelve and nineteen, and the | of the two builds boats.',
      'two|small|Both keys fit the lock, but only the | of the two turns.',
      'two|good|Between the bus and the train, which is the | way to get there?',
      'two|heavy|I weighed the pumpkin and the dog, and the dog was the |.',
      'two|patient|The twins look alike, but Dev is by far the | one.',
      'many|strange|Of the nine doors in the hall, the | is the one that’s painted on.',
      'many|dangerous|Of the six parts of the climb, the | is the walk back down.',
      'many|thin|Of the dozen brushes, the sign painter chose the |, the one with three hairs.',
      'many|comfortable|After trying every chair in the store, the cat picked the | one.',
      'many|far|Voyager 1 has gone the | of anything people have ever built.',
    ],
    make: ([n, word, before, after]) => {
      const [two, many, twice, off] = DEGREES[word], key = n === 'two' ? two : many
      return {
        text: gap(before, after), ask: FITS, key, why: n === 'two' ? 'Two things are being compared, so it’s the form for two, made just one way.' : 'One is being picked out of three or more, so it’s the form for many, made just one way.',
        wrong: [w(n === 'two' ? many : two, n === 'two' ? 'degree-many' : 'degree-two'), w(twice, 'degree-twice'), off === word ? w(off, 'degree-none') : w(off, 'degree-form', `Nobody says “${off}”. The form is “${two}”.`)],
      }
    },
  },
  {
    id: 'en.g.h04',
    lesson: {
      idea: 'You’d say “two big old brown boots” without thinking, and any other order sounds wrong. The order runs like this: opinion, size, age, color, where it’s from, what it’s made of. The closer a word is to what the thing really is, the closer it sits to the noun.',
      pair: [
        ['that lovely old silver spoon', 'Opinion, age, material.'],
        ['that silver old lovely spoon', 'Same words, and it jars.'],
      ],
    },
    // before | the words in order, each with its kind | after
    low: [
      'We gave away the |big:s wooden:m| table.',
      'Three |tiny:s green:c| frogs sat on the soap.',
      'My aunt wears those |lovely:o silver:m| boots.',
      'The band rides in an |old:a yellow:c| bus.',
      'The movers dropped both |small:s glass:m| owls.',
      'Someone left two |ugly:o orange:c| lamps on the curb.',
      'The players share one |huge:s Italian:n| sandwich.',
      'My |new:a leather:m| gloves squeak.',
      'I’d know that |strange:o little:s| hat anywhere.',
      'Those |ancient:a stone:m| steps lead nowhere.',
    ],
    high: [
      'The museum bought two |beautiful:o old:a Japanese:n| fans.',
      'A family of owls lives in that |big:s old:a red:c| barn.',
      'The thief took only the |small:s French:n wooden:m| clock.',
      'My uncle still drives that |tiny:s white:c Italian:n| car.',
      'We ate off those |awful:o green:c plastic:m| plates for a year.',
      'The attic held three |long:s black:c wool:m| coats.',
      'You can hear the |lovely:o ancient:a bronze:m| bell for miles.',
      'The clowns squeezed into one |silly:o little:s pink:c| car.',
      'Every table has a pair of |new:a blue:c glass:m| candlesticks.',
      'Nobody could lift the |huge:s old:a Mexican:n silver:m| mirror.',
    ],
    make: ([before, list, after], _tier, r) => {
      const all = list.split(' ').map((x) => { const [t, k] = x.split(':'); return { t, k: k as Kind } }), n = all.length
      const say = (o: typeof all) => o.map((x) => x.t).join(' ')
      const orders = (xs: typeof all): (typeof all)[] => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest])))
      const slip = (o: typeof all) => { const i = o.findIndex((x, j) => j > 0 && all.indexOf(o[j - 1]) > all.indexOf(x)); return `${KIND[o[i].k][0]} (“${o[i].t}”) goes before ${KIND[o[i - 1].k][1]} (“${o[i - 1].t}”).` }
      const wrong = r.shuffle(orders(all).filter((o) => say(o) !== say(all))).slice(0, 3).map((o) => w(say(o), 'word-order', slip(o)))
      if (n === 2) wrong.push(w(`${all[0].t} and ${all[1].t}`, 'word-order', 'These describe in different ways, so they stack up with no “and”.'), w(`${all[1].t} and ${all[0].t}`, 'word-order', 'It’s in the wrong order, and words of different kinds take no “and”.'))
      return { text: gap(before, after), ask: 'Which order sounds natural?', key: say(all), why: `It runs ${all.map((x) => KIND[x.k][1]).join(', then ')}.`, wrong }
    },
  },
  {
    id: 'en.g.h05',
    lesson: {
      idea: 'A phrase describes whatever it’s standing next to. Move it, and the picture changes. “I saw a dog on the bus” and “On the bus, I saw a dog” may be one event, but only one of them could put the dog outside. Set each phrase beside the word it’s about.',
      pair: [
        ['The chef in the red hat waved at us.', 'The chef’s hat.'],
        ['The chef waved at us in the red hat.', 'Are we wearing it?'],
      ],
    },
    low: [
      'The soup was in paper cups. The guests weren’t.|The cook served soup in paper cups to the guests.~“In paper cups” sits right beside the soup.|The cook served soup to the guests in paper cups.~Now the guests are in the cups.|In paper cups, the cook served soup to the guests.~Now the cook is in the cups.|The cook in paper cups served soup to the guests.~That puts the cook in the cups for good.',
      'The bike has the flat tire.|The bike with the flat tire belongs to my neighbor.~The tire is next to the bike.|The bike belongs to my neighbor with the flat tire.~It gives your neighbor a flat tire.|With the flat tire, my neighbor owns the bike.~Your neighbor seems to have the tire, and to have used it.|My neighbor with the flat tire owns the bike.~It’s the neighbor who’s flat here.',
      'You were on the roof when you saw the fox.|From the roof, I saw a fox.~The phrase comes right before “I”, the one on the roof.|I saw a fox from the roof in the yard.~Now there’s a roof in the yard, and the fox may come from it.|I saw a fox on the roof.~That puts the fox up there.|I saw the fox that was on the roof.~It says outright that the fox was up there.',
      'The kitten was asleep. The mail carrier was awake.|The mail carrier found a kitten asleep in the box.~“Asleep” follows the kitten.|Asleep in the box, the mail carrier found a kitten.~Now the mail carrier is napping in the box.|The mail carrier, asleep in the box, found a kitten.~That’s a very relaxed mail carrier.|The mail carrier found a kitten while asleep in the box.~“While asleep” goes with the one who found it.',
      'The poster has a picture of a whale. You don’t.|I hung a poster with a whale on it in my room.~The whale stays on the poster.|With a whale on it, I hung a poster in my room.~The opener points at “I”.|I hung a poster in my room with a whale on it.~Now it’s the room that has a whale on it.|In my room with a whale on it, I hung a poster.~The room gets the whale, and the poster gets nothing.',
      'The birthday cake was shaped like a shoe.|They brought me a cake shaped like a shoe.~The shape is next to the cake.|They brought a cake to me shaped like a shoe.~“Shaped like a shoe” lands on “me”.|Shaped like a shoe, they brought me a cake.~“They” are the ones shaped like a shoe.|They, shaped like a shoe, brought me a cake.~That’s a strange party.',
      'The tuba was in its case, and the case was in the closet. The janitor wasn’t in either.|The janitor found a tuba in its case in the closet.~Each phrase follows what it’s about.|In its case, the janitor found a tuba in the closet.~The janitor seems to be in the case.|The janitor in its case found a tuba in the closet.~The janitor is in the case now.|The janitor found a tuba in the closet in its case.~Now it’s the closet that’s in a case.',
      'The letters were tied with a blue ribbon.|My aunt keeps old letters tied with a blue ribbon.~The ribbon goes around the letters.|Tied with a blue ribbon, my aunt keeps old letters.~The ribbon goes around your aunt.|My aunt, tied with a blue ribbon, keeps old letters.~Someone should untie your aunt.|My aunt keeps old letters in a box tied with a blue ribbon.~The ribbon goes around the box.',
      'Only the statue is made of butter.|At the fair we saw a statue made of butter.~The butter follows the statue.|Made of butter, we saw a statue at the fair.~“We” would melt.|We saw a statue at the fair made of butter.~It says that the fair is made of butter.|At the fair made of butter, we saw a statue.~That’s a whole fair of butter.',
      'You wore the raincoat. The dog didn’t.|In my yellow raincoat, I walked the dog.~“I” comes right after the coat.|I walked the dog in my yellow raincoat.~The dog could be the one wearing it.|Walking in my yellow raincoat, the dog pulled me along.~The opener lands on the dog, so the dog has the coat.|The dog in my yellow raincoat got a walk.~That gives the dog your coat.',
    ],
    high: [
      'The piano had three broken legs. The students didn’t.|For the students, the school bought a piano with three broken legs.~The legs stay with the piano.|The school bought a piano for the students with three broken legs.~It breaks the students’ legs.|With three broken legs, the school bought the students a piano.~The opener lands on the school.|The students with three broken legs were bought a piano.~That gives the legs to the students.',
      'The meteor was over the lake. The campers were eating.|While eating, the campers saw a meteor over the lake.~The campers eat, and the meteor stays over the lake.|The campers saw a meteor eating over the lake.~The meteor is having dinner.|Over the lake while eating, the campers saw a meteor.~It hangs the campers over the water, plates and all.|The campers over the lake saw a meteor while eating.~The campers are the ones over the lake.',
      'The scientist gave a talk about sharks. It was given in the library.|In the library, the scientist gave a talk about sharks.~The place comes first, so the sharks stay in the talk.|The scientist gave a talk about sharks in the library.~That could be a talk about library sharks.|The scientist in the library gave a talk about sharks.~That says which scientist, and the talk could be anywhere.|The talk by the scientist was about sharks in the library.~It moves the sharks into the library.',
      'The sign was written by hand. The car had a price of $900.|A handwritten sign offered the car for $900.~The sign is handwritten, and the price goes with the car.|A sign offered the handwritten car for $900.~Nobody writes a car by hand.|A sign for $900 offered the car, handwritten.~Now the sign costs $900.|Handwritten, the car was offered by a sign for $900.~The opener lands on the car.',
      'The astronaut had dreamed of space since childhood.|Since childhood, the astronaut had dreamed of walking on the Moon.~The dreaming started in childhood.|The astronaut had dreamed of walking since childhood on the Moon.~Now it’s the walk that has gone on since childhood.|The astronaut dreamed of a childhood walk on the Moon.~That moves the childhood to the Moon.|The astronaut had dreamed of a Moon that had been walking since childhood.~Now the Moon does the walking.',
      'The thief hid the coins, and the coins were in a jar of honey.|The thief hid the coins in a jar of honey behind the stove.~First the jar, then where the jar is.|The thief hid the coins behind the stove in a jar of honey.~It puts the stove in the honey.|In a jar of honey, the thief hid the coins behind the stove.~It’s the thief who’s in the honey.|The thief in a jar of honey hid the coins behind the stove.~The thief would be easy to catch.',
      'The bakery almost never closes.|The bakery closes about twice a year.~It says when, right after “closes”.|The bakery almost closes twice a year.~That says it comes close and stays open.|The bakery never almost closes.~That says it doesn’t even come close to closing.|Almost no bakery closes.~“Almost” counts bakeries now, and this is about one.',
      'Nearly all of the $50 is gone.|I spent almost $50 on stamps.~“Almost” is next to the amount.|I almost spent $50 on stamps.~That says you came close and spent nothing.|Almost everyone spent $50 on stamps.~“Almost” counts people now, and each one spent it all.|I spent $50 on almost all the stamps.~“Almost” is with the stamps now, so the $50 is all gone.',
      'The guide told the story. It happened in the tower.|The guide told a story that took place in the tower.~“That took place” ties the tower to the story.|In the tower, the guide told a story.~That only says where the guide was standing.|The guide in the tower told a story.~It’s the guide who’s in the tower.|The guide told a story in the tower.~The telling may be in the tower, and the story anywhere.',
      'The judge had a parrot on one shoulder.|The judge with a parrot on one shoulder called for silence.~The parrot is beside the judge.|The judge called for silence with a parrot on one shoulder.~The silence seems to have the shoulder.|The judge called for silence from a parrot on one shoulder.~Now it’s the parrot that has to be quiet.|On one shoulder, the judge with a parrot called for silence.~“On one shoulder” has lost the parrot.',
    ],
    make: hand('Which sentence says that clearly?', 'phrase-far'),
  },
  {
    id: 'en.g.h06',
    lesson: {
      idea: '“Only” limits the word that comes right after it. Slide it along a sentence and the meaning changes at every stop. In speech it often floats up beside the verb, and people understand. On paper, putting it right before what it limits saves readers a guess.',
      pair: [
        ['Only Kai has a key.', 'Nobody else has one.'],
        ['Kai has only a key.', 'And nothing else.'],
      ],
    },
    // who | did | what | when (t) or where (p)
    all: [
      'Kai|fed|fish|t on Sunday', 'The mayor|painted|bench|t in April', 'Ruth|tuned|piano|t before the show', 'The night guard|heard|owl|p on the roof', 'My cousin|wound|clock|t at noon',
      'The robot|opened|box|t during the test', 'Our neighbor|watered|rosebush|t in the fall', 'The captain|checked|map|t at midnight', 'Tomas|polished|trophy|t on Friday', 'The new cook|burned|soup|t on Monday',
      'The pilot|spotted|island|t at dawn', 'The oldest student|solved|puzzle|t during lunch', 'A magpie|stole|ring|t during the wedding', 'The composer|played|song|p in Vienna', 'The diver|photographed|wreck|t at low tide',
      'The architect|sketched|staircase|p in the train station', 'The youngest climber|carried|rope|t on the first day', 'The detective|read|letter|p in the elevator', 'Two of the actors|practiced|scene|t in the morning', 'The museum|displayed|statue|t before the flood',
    ],
    make: ([who, did, what, when], _tier, r) => {
      const kind = when[0], at = when.slice(2), At = at.charAt(0).toUpperCase() + at.slice(1), pick = r.pick(['who', 'what', 'one', 'when'] as const), low = /^(The|My|Our|A|Two) /.test(who) ? who.charAt(0).toLowerCase() + who.slice(1) : who
      const say = { who: `Only ${low} ${did} the ${what} ${at}.`, what: `${who} ${did} only the ${what} ${at}.`, one: `${who} ${did} the only ${what} ${at}.`, when: `${who} ${did} the ${what} only ${at}.` }
      const means = {
        who: `Nobody but ${low} ${did} the ${what} ${at}.`, what: `${At}, ${low} ${did} the ${what} and nothing else.`,
        one: `There was just one ${what}, and ${low} ${did} it ${at}.`, when: `${who} ${did} the ${what} ${at} and ${kind === 't' ? 'at no other time' : 'nowhere else'}.`,
      }
      const why = { who: 'Here “only” limits who did it.', what: `Here “only” limits what ${low} ${did}.`, one: `Here “only” says that there was a single ${what}.`, when: `Here “only” limits ${kind === 't' ? 'when' : 'where'} it happened.` }
      return { text: means[pick], ask: 'Which sentence says that?', key: say[pick], why: `“Only” sits right before what it limits. ${why[pick]}`, wrong: (['who', 'what', 'one', 'when'] as const).filter((k) => k !== pick).map((k) => w(say[k], 'only-place', why[k])) }
    },
  },
  {
    id: 'en.g.h08',
    lesson: {
      idea: 'It isn’t only -ing openers that dangle. “At the age of six”, “As a child” and “Tired of waiting” all describe whoever comes right after the comma. “At the age of six, my family moved” makes the whole family six. Put the right one there, or give the opener its own subject.',
      pair: [
        ['As a child, I hated beets.', 'I was the child.'],
        ['As a child, beets tasted awful.', 'The beets were children?'],
      ],
    },
    low: [
      'At the age of six, |Noor built a raft.|the raft;was built by Noor.|the pond;looked like an ocean.|a raft;seemed like a good idea.',
      'As a beginner, |you should start with the short trail.|the short trail;is best.|the map;is hard to read.|there;are three easy trails.',
      'Slow but sure, |the turtle won by a foot.|the crowd;cheered for the turtle.|a nap;cost the hare the race.|there;was a surprise at the finish.',
      'While asleep, |the dog kicked the wall.|the wall;was kicked by the dog.|the bed;shook.|dreams;came and went.',
      'Down to one shoe, |the runner finished third.|the race;was hard to finish.|the track;felt cold.|third place;was a surprise.',
      'As the captain, |Lena spoke first.|the first speech;was given.|the boat;depended on Lena.|the crew;listened to Lena.',
      'When only a puppy, |Biscuit ate a whole phone book.|a whole phone book;was eaten.|my shoes;were never safe.|the sofa;lost a leg.',
      'Too tired to talk, |the hikers ate in silence.|dinner;was eaten in silence.|the soup;went cold.|silence;filled the tent.',
      'Too short for the top shelf, |the clerk stood on a crate.|the jars;were out of reach.|a tall ladder;was needed.|the shelf;stayed dusty.',
      'Unlike my sister, |I like the rain.|the rain;doesn’t bother me.|rainy days;are fine with me.|my umbrella;stays at home.',
    ],
    high: [
      'Born during an eclipse, |the twins were named Sol and Luna.|the names;were easy to choose.|the sky;was dark at noon.|a dark sky;greeted them.',
      'As a former sailor, |the judge could tie any knot.|knots;came easily to the judge.|the rope;was tied in seconds.|the judge’s hands;knew every knot.',
      'Crowded into one small boat, |the scientists listened for whales.|the whales;sang below.|a microphone;was lowered.|silence;fell for an hour.',
      'Though older than the castle, |the oak still grows an inch a year.|the gardener;measures the oak every year.|acorns;still fall from the oak.|people;walk past the oak.',
      'If kept in a cool place, |the cheese will last a year.|you;can eat the cheese for a year.|there;is no need to worry about the cheese.|nobody;will notice the smell of the cheese.',
      'After eleven years at sea, |the explorer had forgotten how to sleep in a bed.|a bed;felt strange to the explorer.|the explorer’s hometown;looked smaller.|sleep;was hard to find.',
      'Once painted, |the boat looked almost new.|we;could launch the boat.|the owner;loved the boat.|the smell;stayed for a week.',
      'Known for exact measurements, |the baker weighed every egg.|every egg;was weighed.|the bakery’s scale;was never wrong.|the cakes;came out the same each time.',
      'Full of holes, |the boat sank at the dock.|we;sold the boat for a dollar.|the captain;gave up on the boat.|the repair;would take a year.',
      'Afraid of losing the mural, |the students cut the wall out in one piece.|the wall;was cut out in one piece.|one piece of the wall;was cut out.|careful cutting;was needed.',
    ],
    make: ([opener, key, ...rest]) => ({
      text: gap(opener, ''), ask: 'Which ending goes with the opener?', key, why: 'The opener describes the first noun after the comma, and here that’s the right one.',
      wrong: rest.map((x) => { const [s, does] = x.split(';'); return w(`${s} ${does}`, 'dangler', s === 'there' ? '“There” isn’t anyone or anything, so the opener has nothing to describe.' : `That makes “${s}” what the opener describes.`) }),
    }),
  },
  {
    id: 'en.g.h09',
    lesson: {
      idea: 'Some phrases sit between two words and could belong to either one. “The coach said on Monday we’d rest”: said it Monday, or rest Monday? You know what you meant, so you won’t notice. Look for a phrase with a neighbor on each side, and move it so that it has only one.',
      pair: [
        ['On Monday the coach said we’d rest.', 'Monday was the talk.'],
        ['The coach said that on Monday we’d rest.', 'Monday is the rest.'],
      ],
    },
    low: [
      'The practicing happens every day.|If players practice every day, they get better quickly.~“Every day” sits inside the “if” part, so it goes with the practicing.|Players who practice quickly get better.~“Quickly” could go with either verb, and “every day” is gone.|Players who practice every day get better quickly.~“Every day” sits between “practice” and “get better”. It could go with either.|Players who quickly practice get better every day.~Now it’s the getting better that happens every day.',
      'The phone call was last night.|Last night Omar told me that the store had closed.~“Last night” goes with “told”, and there’s nothing else near it.|Omar told me last night the store had closed.~It could be the telling or the closing that was last night.|Omar told me that the store had closed last night.~That’s when the store closed.|Omar told me the store last night had closed.~It says that the closing was last night, and stumbles.',
      'You want them to answer slowly.|Ask them to answer slowly.~“Slowly” follows “answer”, and only that.|Ask them slowly to answer.~“Slowly” could be about asking or about answering.|Slowly ask them to answer.~That tells you to slow down, not them.|Ask slowly for them to answer.~The asking is slow here too.',
      'The dog has the spots.|The dog with spots belongs to the girl.~The spots are right beside the dog.|The girl with the dog has spots.~Now it’s the girl who has them.|The dog of the girl with spots is here.~The spots could be the dog’s or the girl’s.|The girl with spots owns the dog.~That gives the girl the spots.',
      'The boss agreed today. The start date is open.|Today the boss agreed to let us start.~“Today” goes with “agreed”.|The boss agreed today to let us start today.~It sets a start date, and there isn’t one yet.|The boss agreed to let us today start.~Now the starting is today.|The boss agreed to let us start today.~That’s a start date.',
      'You heard about it at lunch.|At lunch I heard that the pool would open.~Lunch is when you heard.|I heard at lunch the pool would open.~It could be the hearing or the opening that’s at lunch.|I heard that the pool would open at lunch.~That’s when the pool opens.|I heard that at lunch the pool would open.~It puts the opening at lunch.',
      'You used the telescope.|Through the telescope, I saw a bird watcher.~The telescope is yours, because “I” comes next.|I saw a bird watcher with a telescope.~The bird watcher may be the one holding it.|I saw a bird watcher through whose telescope I looked.~The telescope belongs to the other person here.|A bird watcher with a telescope was seen.~Now only the bird watcher has one.',
      'The sign should be big. The letters can be any size.|Make a big sign with the names on it.~“Big” sits right before “sign”.|Make a sign with the names on it big.~It could be the sign or the names that are big.|Make a sign with the big names on it.~That makes the names big.|Make a sign with names, big.~“Big” hangs at the end with two things to choose from.',
      'The students were the older ones. The books may be new.|The older students carried in the books.~“Older” goes with “students” alone.|The older students and books came in.~“Older” could cover the books too.|The students carried in the older books.~It’s the books that are old now.|The students and older books came in.~“Older” only reaches the books.',
      'You want the answer by Friday.|By Friday, please tell me whether you can come.~“By Friday” comes before “tell me”, far from “come”.|Please tell me whether you can come by Friday.~It could be the coming or the telling that’s due by Friday.|Please tell me whether by Friday you can come.~That’s a deadline for coming.|I’d like to know whether you can come by Friday.~It could be the knowing or the coming that’s due by Friday.',
    ],
    high: [
      'The mayor spoke in June. When the bridge opens isn’t known.|In June the mayor promised that the bridge would open.~June is beside the promise and nothing else.|The mayor promised in June the bridge would open.~It could be a promise in June or an opening in June.|The mayor promised that the bridge would open in June.~That gives the bridge a date.|The mayor promised that in June the bridge would open.~That gives the bridge a date too.',
      'The reading has to happen often. That’s what helps.|If you read poems often, your ear for rhythm improves.~“Often” sits inside the “if” part, so it goes with the reading.|Reading poems often improves your ear.~Read often, or often improves? It could be both.|Reading poems improves your ear often.~Now the improving is what happens often.|Often reading poems improves your ear.~It could mean that poems often help, or that often reading them does.',
      'All the visitors were from Peru. The guides may not have been.|The visitors from Peru met the guides.~“From Peru” belongs to the visitors only.|The visitors and guides from Peru met.~It could be everyone from Peru, or just the guides.|The guides met the visitors, from Peru.~The comma leaves “from Peru” hanging over both.|The guides from Peru met the visitors.~It’s the guides who are from Peru.',
      'The chickens will be eaten by people, not fed.|The chickens are ready to be eaten.~“To be eaten” can only mean one thing.|The chickens are ready to eat.~They could be dinner, or they could be hungry.|The chickens are ready for eating.~It’s still open who’s doing the eating.|The chickens are ready to eat now.~“Now” doesn’t say who eats.',
      'You decided it on the train. The leaving comes later.|On the train, I decided to leave the band.~The train is where the deciding happened.|I decided on the train to leave the band.~It could be read as choosing the train, or as leaving by it.|I decided to leave the band on the train.~That abandons the band in its seats.|I decided to leave on the train the band.~The band is still being left on the train.',
      'It was a story about a town, and the story was funny.|It was a funny story about a small town in winter.~“Funny” is beside “story”.|It was a story about a small town in winter that was funny.~The funny one could be the town, the winter, or the story.|It was a story about a funny small town in winter.~That makes the town funny.|It was a story, about a town in winter, funny.~“Funny” comes last, with three things to choose from.',
      'The report was about noise, and it was sent to the owners of the arcade.|The owners of the arcade got a report about noise.~Each phrase has one neighbor it can belong to.|The report about noise to the owners of the arcade was sent.~It could be the noise or the report that went to the owners.|The owners got a report about noise from the arcade.~The arcade could be where the noise or the report came from.|A report to the owners about noise of the arcade was sent.~It isn’t clear whose noise it is, or what was sent where.',
      'The boxes are heavy. Nobody said that the lamps are.|The movers brought some lamps and some heavy boxes.~“Heavy” touches only the boxes.|The movers brought heavy boxes and lamps.~The lamps could be heavy too.|The movers brought boxes and lamps that were heavy.~“That were heavy” may cover one or both.|The movers brought some heavy lamps and boxes.~Now it’s surely the lamps, and maybe the boxes.',
      'One person has no fear of heights: the painter.|The painter, who had no fear of heights, waved to the crowd.~“Who” follows the painter.|The painter waved to the climber who had no fear of heights.~It’s the climber who’s fearless.|The painter waved to the climber, having no fear of heights.~It could be either of them.|The painter and climber with no fear of heights waved.~It could be one of them or both.',
      'You’d like the drummer to come alone. The singer can bring friends.|Ask the singer to come, and ask the drummer to come alone.~“Alone” has only the drummer beside it.|Ask the singer and the drummer to come alone.~It could mean each one alone, or the two with nobody else.|Ask the drummer and the singer alone to come.~“Alone” could mean only those two.|Ask alone the drummer and the singer to come.~It sounds as if you should be alone when you ask.',
    ],
    make: hand('Which sentence can only mean that?', 'two-ways'),
  },
]

