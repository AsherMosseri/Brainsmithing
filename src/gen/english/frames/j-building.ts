// Strand J, continued: building longer sentences, breaking them up, and putting
// the weight where it's wanted.

import { cap, COMBINES, w, type EnglishSkill } from './kit.ts'
import { hand } from './hand.ts'

export const J2: readonly EnglishSkill[] = [
  {
    id: 'en.g.j02',
    lesson: {
      idea: 'A sentence that only adds one detail doesn’t need to be a sentence. “The kite was in the tree. It was red.” The detail can move in beside the noun: “the red kite in the tree”. Put a single word before the noun and a phrase after it, and give the verb to the news.',
      pair: [
        ['The red kite in the tree is mine.', 'Two details, one verb.'],
        ['The kite is red, it’s in the tree, it’s mine.', 'Three small sentences.'],
      ],
    },
    // The | detail | noun | phrase | the news | a version that says something else
    low: [
      'old|key|under the mat|opens nothing|The key under the old mat opens nothing.~Now it’s the mat that’s old.',
      'One tiny|frog|on the soap|sang all night|The frog on the tiny soap sang all night.~It moves “tiny” to the soap.',
      'brass|bell|at the front desk|summons the cat|The bell at the brass front desk summons the cat.~That makes the desk brass.',
      'wet|dog|in the lobby|belongs to the judge|The dog in the wet lobby belongs to the judge.~Now the lobby is wet, not the dog.',
      'Omar’s yellow|boat|by the bridge|is a restaurant|The boat by the yellow bridge is a restaurant.~It paints the bridge yellow.',
      'My striped|umbrella|behind the door|leaks|The umbrella behind the striped door leaks.~The door gets the stripes.',
      'nervous|singer|near the curtain|forgot the words|The singer near the nervous curtain forgot the words.~A curtain can’t be nervous.',
      'wooden|clock|in the hall|runs backward|The clock in the wooden hall runs backward.~That makes the hall wooden.',
      'Our hungry|goat|on the porch|ate the mail|The goat on the hungry porch ate the mail.~The porch isn’t hungry.',
      'blue|door|at the top of the stairs|is painted on|The door at the top of the blue stairs is painted on.~It’s the stairs that turn blue.',
    ],
    high: [
      'crooked|chimney|above the bakery|has leaned that way since 1904|The chimney above the crooked bakery has leaned that way since 1904.~The bakery leans now.',
      'abandoned|lighthouse|on the north shore|is full of swallows|The lighthouse on the abandoned north shore is full of swallows.~That empties the shore, not the lighthouse.',
      'My handwritten|recipe|inside the piano|calls for forty eggs|The recipe inside the handwritten piano calls for forty eggs.~Nobody can write a piano by hand.',
      'frozen|footprints|beside the pond|lead only one way|The footprints beside the frozen pond lead only one way.~Now it’s the pond that’s frozen.',
      'unfinished|statue|in the mayor’s garden|has no face|The statue in the mayor’s unfinished garden has no face.~It says that the garden isn’t finished.',
      'silent|film|from the town archive|made everyone laugh|The film from the silent town archive made everyone laugh.~The archive goes silent, and maybe the film talks.',
      'Our retired|pilot|on the third floor|builds model trains|The pilot on the retired third floor builds model trains.~A floor can’t retire.',
      'cracked|violin|in the back row|makes the most noise|The violin in the cracked back row makes the most noise.~A row can’t be cracked. The violin is.',
      'secret|staircase|behind the bookshelf|leads to another bookshelf|The staircase behind the secret bookshelf leads to another bookshelf.~It hides the bookshelf, not the stairs.',
      'borrowed|telescope|on the roof|showed us four moons of Jupiter|The telescope on the borrowed roof showed us four moons of Jupiter.~We borrowed the roof, it says.',
    ],
    make: ([first, noun, phrase, news, off]) => {
      const [det, detail] = first.includes(' ') ? first.split(' ') : ['The', first]
      const many = noun.endsWith('prints'), past = /^(sang|forgot|ate|made|showed)\b/.test(news), it = many ? 'they' : 'it', is = past ? 'was' : many ? 'are' : 'is', [text, why] = off.replace(/^The/, det).split('~')
      return {
        text: `${det} ${noun} ${is} ${detail}. ${cap(it)} ${is} ${phrase}. ${cap(it)} ${news}.`, ask: COMBINES, key: `${det} ${detail} ${noun} ${phrase} ${news}.`,
        why: `Both details sit beside “${noun}”, and the one verb left tells the news.`,
        wrong: [w(text, 'detail-moved', why), w(`${det} ${detail} ${noun}, ${it} ${is} ${phrase}, ${news}.`, 'double-subject'), w(`${det} ${noun} ${phrase} ${detail} ${news}.`, 'detail-late', `“${cap(detail)}” is stranded there. A single word like that goes before “${noun}”.`)],
      }
    },
  },
  {
    id: 'en.g.j07',
    lesson: {
      idea: 'Film cuts from a wide shot to a close one. You can do that in a sentence: “The horse waited, its ears flat.” The close-up has its own noun, but no full verb. Drop “was” or “were” and a comma can hold it. Keep “was”, and you’ve got two sentences.',
      pair: [
        ['Omar bowed, one shoe untied.', 'A close-up on the shoe.'],
        ['Omar bowed, one shoe was untied.', 'Two sentences and a weak comma.'],
      ],
    },
    // the wide shot | the close-up's noun | was or were | what follows
    low: [
      'The dog waited at the gate|its tail|was|thumping the mat', 'Lena crossed the finish line|both arms|were|raised', 'Our cat sat on the keyboard|its eyes|were|half closed', 'The old truck climbed the hill|its engine|was|coughing',
      'Two clowns walked away|one shoe|was|squeaking', 'The choir stood in the rain|their songbooks|were|wet', 'A crane lifted the piano|its legs|were|wrapped in blankets', 'My uncle opened the oven|flour|was|on both elbows',
      'The owl watched us|its head|was|turned all the way around', 'Our kite rose over the lake|its string|was|humming',
    ],
    high: [
      'The astronaut stepped onto the ladder|one glove|was|gripping the rail', 'One last ship left the harbor|its lights|were|fading into the fog', 'The judge listened without a word|the famous pen|was|still in its cap', 'Two chess players sat in the park all afternoon|their coffee|was|untouched',
      'The whale rolled onto its side|one eye|was|fixed on our little boat', 'The magician left the stage|the audience|was|still searching the hats', 'The old hotel stood empty|its curtains|were|drawn', 'The drummer kept playing|one stick|was|broken in half',
      'The library closed for the night|the last lamp|was|burning on the second floor', 'The climbers reached the top at noon|their shadows|were|short and blue on the snow',
    ],
    make: ([wide, noun, was, rest]) => ({
      text: `${wide}. ${cap(noun)} ${was} ${rest}.`, ask: COMBINES, key: `${wide}, ${noun} ${rest}.`, why: `Without “${was}”, the close-up isn’t a sentence anymore, so a comma can hold it.`,
      wrong: [w(`${wide}, ${noun} ${was} ${rest}.`, 'splice', `“${cap(was)}” makes the second part a full sentence, and a comma alone can’t join two.`), w(`${wide}. ${cap(noun)} ${rest}.`, 'cut-after'), w(`${wide}, and ${noun} ${rest}.`, 'and-half')],
    }),
  },
  {
    id: 'en.g.j08',
    lesson: {
      idea: 'A whole idea can do the work of one noun. “We know it. The boat is gone.” Drop the idea in where “it” stood: “We know that the boat is gone.” A question can go in too: “We know where the boat is.” Inside another sentence, it loses its question order.',
      pair: [
        ['I asked where the boat was.', 'The question is inside a statement.'],
        ['Where was the boat?', 'The question stands on its own.'],
      ],
    },
    // two sentences | right | three wrong: question order (o), two joining words (d), a comma or nothing (s)
    low: [
      'Why does the tower lean? The guide explained it.|The guide explained why the tower leans.|o:The guide explained why does the tower lean.|s:The guide explained, why the tower leans.|d:The guide explained that why the tower leans.',
      'Where is the key? Nobody remembers.|Nobody remembers where the key is.|o:Nobody remembers where is the key.|s:Nobody remembers, where the key is.|d:Nobody remembers that where the key is.',
      'The bridge is safe. The engineers proved it.|The engineers proved that the bridge is safe.|s:The engineers proved it, the bridge is safe.|d:The engineers proved it that the bridge is safe.|o:The engineers proved is the bridge safe.',
      'What did the parrot say? I’ll never tell.|I’ll never tell what the parrot said.|o:I’ll never tell what did the parrot say.|s:I’ll never tell, what the parrot said.|d:I’ll never tell it what the parrot said.',
      'What does the wall hide? The letter reveals it.|The letter reveals what the wall hides.|s:The letter reveals, what the wall hides.|d:The letter reveals it what the wall hides.|o:The letter reveals what does the wall hide.',
      'How deep is the lake? We measured it.|We measured how deep the lake is.|o:We measured how deep is the lake.|d:We measured it how deep the lake is.|s:We measured, how deep the lake is.',
      'Is the store open? Call and ask.|Call and ask whether the store is open.|o:Call and ask is the store open.|d:Call and ask whether if the store is open.|s:Call and ask, whether the store is open.',
      'The twins are lying. Everyone suspects it.|Everyone suspects that the twins are lying.|s:Everyone suspects it, the twins are lying.|d:Everyone suspects it that the twins are lying.|o:Everyone suspects are the twins lying.',
      'When does the tide turn? The sailor knew.|The sailor knew when the tide turns.|o:The sailor knew when does the tide turn.|d:The sailor knew that when the tide turns.|s:The sailor knew, when the tide turns.',
      'Whose hat is that? The mayor wondered.|The mayor wondered whose hat that was.|o:The mayor wondered whose hat was that.|s:The mayor wondered, whose hat that was.|d:The mayor wondered that whose hat that was.',
    ],
    high: [
      'The map was wrong. That surprised no one.|That the map was wrong surprised no one.|s:That the map was wrong, surprised no one.|d:That the map was wrong it surprised no one.|o:That was the map wrong surprised no one.',
      'What did the divers find? It changed the history of the port.|What the divers found changed the history of the port.|o:What did the divers find changed the history of the port.|d:What the divers found it changed the history of the port.|s:What the divers found, changed the history of the port.',
      'How do eels find their way? Scientists are still studying it.|Scientists are still studying how eels find their way.|o:Scientists are still studying how do eels find their way.|d:Scientists are still studying it how eels find their way.|s:Scientists are still studying, how eels find their way.',
      'Did the message ever arrive? The historians can’t say.|The historians can’t say whether the message ever arrived.|o:The historians can’t say did the message ever arrive.|d:The historians can’t say that whether the message ever arrived.|s:The historians can’t say, whether the message ever arrived.',
      'Why had the lamps gone out? The keeper wrote it down.|The keeper wrote down why the lamps had gone out.|o:The keeper wrote down why had the lamps gone out.|d:The keeper wrote it down why the lamps had gone out.|s:The keeper wrote down, why the lamps had gone out.',
      'The soil was too dry. That was the trouble.|The trouble was that the soil was too dry.|s:The trouble was, that the soil was too dry.|d:The trouble was that because the soil was too dry.|o:The trouble was that was the soil too dry.',
      'When will the comet return? It’s printed on the last page.|When the comet will return is printed on the last page.|o:When will the comet return is printed on the last page.|d:When the comet will return it is printed on the last page.|s:When the comet will return, is printed on the last page.',
      'How much does a cloud weigh? The answer surprises most people.|How much a cloud weighs surprises most people.|o:How much does a cloud weigh surprises most people.|d:How much a cloud weighs it surprises most people.|s:How much a cloud weighs, surprises most people.',
      'Which road did they take? The reporter asked it twice.|The reporter asked twice which road they had taken.|o:The reporter asked twice which road had they taken.|d:The reporter asked twice that which road they had taken.|s:The reporter asked twice, which road they had taken.',
      'The town has two names. Few visitors realize it.|Few visitors realize that the town has two names.|s:Few visitors realize it, the town has two names.|d:Few visitors realize that how the town has two names.|o:Few visitors realize does the town have two names.',
    ],
    make: ([text, key, ...rest]) => ({
      text, ask: COMBINES, key, why: 'The whole idea fits in where a noun would go, in ordinary word order, with nothing extra around it.',
      wrong: rest.map((x) => (x.startsWith('o:') ? w(x.slice(2), 'asked-order') : x.startsWith('d:') ? w(x.slice(2), 'noun-extra') : / it, /.test(x) ? w(x.slice(2), 'splice') : w(x.slice(2), 'noun-cut'))),
    }),
  },
  {
    id: 'en.g.j09',
    lesson: {
      idea: 'Give a child four facts and you’ll hear “and then, and then”. Rank them. Find the main one and give it the main verb. Hang the rest on it: a word before a noun, a phrase, one “because”. Then check that nothing got lost or changed.',
      pair: [
        ['Tired and wet, we ate cold soup.', 'Four facts, one verb.'],
        ['We were tired and wet and we ate and it was cold.', 'Four in a row.'],
      ],
    },
    low: [
      'The fox was thin. It was red. It crossed the road. It carried a glove.|The thin red fox crossed the road, carrying a glove.~One main verb, and the other three facts lean on it.|The fox was thin and red, it crossed the road with a glove.~A comma alone can’t join two sentences.~splice|The thin red fox carrying a glove across the road.~It never says what the fox did.~no-verb|The thin fox crossed the red road, carrying a glove.~The road wasn’t red.',
      'Snow covered the tracks. That made the train late. We waited. We played cards for two hours.|Snow on the tracks made the train late, and we played cards for two hours while we waited.~The cause gets one verb, the cards get another, and nothing is lost.|The train was late because we played cards for two hours in the snow.~It blames the cards for the delay.|Snow covered the tracks, the train was late, we waited, we played cards for two hours.~Four sentences are held by commas alone.~splice|Playing cards for two hours, the train was late because of the snow.~The train seems to be playing cards.~dangler',
      'The tower is old. It is made of stone. It leans. Tourists love it.|Tourists love the old, leaning stone tower.~Three facts become single words, and one gets the verb.|The old stone tower, it leans, and tourists love it.~“It” repeats the subject and starts over.~double-subject|The tower is old because it is stone, and it leans because tourists love it.~The reasons are made up, and backward.|Loved by tourists. The old stone tower leans.~The first part can’t stand alone.~cut-before',
      'Rosa found a violin. It was in the attic. It had no strings. Rosa fixed it.|In the attic, Rosa found a violin with no strings and fixed it.~Two verbs for the two things Rosa did.|With no strings, Rosa found a violin in the attic and fixed it.~It’s Rosa who has no strings here.|Rosa found a violin in the attic, it had no strings, and fixed it.~A full sentence is wedged in with commas.~splice|Rosa fixed a violin that had no attic and no strings.~The attic was a place, not something missing.',
      'Children ran outside. They were barefoot. The storm had ended. The sky was green.|When the storm ended, the barefoot children ran out under a green sky.~“When” sets the time, and the rest fit around one verb.|The storm ended, the barefoot children ran out under a green sky.~A comma alone can’t join them.~splice|When the barefoot storm ended, the children ran out under a green sky.~It takes the storm’s shoes off.|When the storm ended and the barefoot children under a green sky.~Everything waits for a main verb.~no-verb',
      'The soup was hot. It was made of pumpkins. My aunt spilled it. It landed on the cat.|My aunt spilled hot pumpkin soup on the cat.~Four facts in nine words, with one verb.|My aunt spilled soup on the hot cat, which was made of pumpkins.~The cat isn’t made of pumpkins.|The hot pumpkin soup was spilled, my aunt did it, on the cat.~It stops in the middle to say who.~splice|The cat spilled my aunt’s hot pumpkin soup.~It was my aunt who spilled it.',
      'The pilot was new. The fog was thick. The runway was short. The landing was perfect.|Despite thick fog and a short runway, the new pilot made a perfect landing.~The trouble goes first, and the landing gets the main verb.|Because the fog was thick and the runway short, the new pilot landed perfectly.~Fog doesn’t cause a perfect landing.~wrong-link|The new pilot landed perfectly the thick fog on the short runway.~Nobody lands a fog.|The pilot was new, the fog was thick, the runway was short, perfect landing.~It’s a list of pieces, and the last one has no verb.~splice',
      'The shop is small. It sells one thing. That thing is buttons. It is always full.|Though it’s small and sells only buttons, the shop is always full.~The surprise, a full shop, gets the main clause.|The small shop is always full of buttons.~It’s full of people. The buttons are what it sells.|The shop, small and always full, selling only buttons.~It never gets to a main verb.~no-verb|The shop is small, and sells buttons, and one thing, and is always full.~Buttons are the one thing, and this counts them twice.',
      'The statue is of a horse. A storm knocked it over. The town raised money. They put it back.|After a storm knocked over the horse statue, the town raised money to put it back.~“After” and “to” show how the four events connect.|The town raised money to knock over the horse statue in a storm.~The storm did that for free.|A storm knocked over the horse, the town raised money and put it back.~A comma alone joins two sentences.~splice|After a storm, the horse raised money and put the statue back.~The horse does all the work here.',
      'One second was left. The game was tied. Kai threw the ball. It went in.|With the game tied and one second left, Kai threw the ball in.~The first two facts set the scene, and Kai gets the verb.|With one second left, the ball tied the game when Kai threw it in.~The game was already tied, so this changes the score.|The game tied, one second left, and Kai throwing the ball in.~No verb here can carry the sentence.~no-verb|The game was tied, one second was left, Kai threw the ball, it went in.~Four sentences are held by commas alone.~splice',
    ],
    high: [
      'Workers found a letter. It was sealed. It was in a wall. They found it in 1956. It was a recipe.|In 1956, workers found a sealed letter in a wall, and it turned out to be a recipe.~Four facts build up to the fifth, the surprise.|In 1956, workers sealed a letter in a wall, and it was a recipe.~They found it that year. Somebody else had sealed it.|Found in a wall in 1956, workers read a sealed letter that was a recipe.~The workers weren’t found in a wall.~dangler|A sealed letter found by workers in a wall in 1956 that was a recipe.~It’s one long name with no main verb.~no-verb',
      'The island is remote. It has 200 people. It has 9,000 sheep. A ferry comes on Fridays. Nobody misses it.|On the remote island of 200 people and 9,000 sheep, nobody misses the Friday ferry.~The first three facts become the setting, and the fun one gets the verb.|On the remote island, 9,000 people and 200 sheep wait for the Friday ferry.~It swaps the people and the sheep.|The remote island, with 200 people and 9,000 sheep, where nobody misses the Friday ferry.~It’s all description, with no main verb.~no-verb|The island is remote with 200 people and 9,000 sheep, nobody misses the Friday ferry.~A comma alone can’t join two sentences.~splice',
      'The recipe is old. It came from a sailor. The ink has faded. One word can’t be read. It’s the main ingredient.|In the sailor’s old recipe, the one word too faded to read is the main ingredient.~It saves the bad news for the end.|The faded old sailor left a recipe with no main ingredient.~The ink faded, not the sailor, and there is an ingredient.|The sailor’s old recipe, with one faded word that is the main ingredient.~There’s no main verb.~no-verb|The recipe is old and faded, one word can’t be read, it’s the main ingredient.~Commas alone can’t join three sentences.~splice',
      'The cave is deep. No light gets in. The fish there are white. They have no eyes. They find food by touch.|In the deep, lightless cave, white fish with no eyes find food by touch.~The place opens, and the one verb is the thing worth knowing.|In the deep cave, white fish have no eyes because they find food by touch.~It makes up a reason, and gets it backward.~wrong-link|The deep cave, where no light gets in and eyeless white fish find food by touch.~“Where” makes it all wait for a main verb.~no-verb|Finding food by touch, the deep and lightless cave has white fish with no eyes.~The cave isn’t the one finding food.~dangler',
      'The Brooklyn Bridge was new. It was the longest of its kind. People doubted it. In 1884, 21 elephants crossed it. It held.|People doubted the new Brooklyn Bridge, the longest of its kind, until it held 21 elephants in 1884.~“Until” turns two facts into a story.|The new Brooklyn Bridge, doubted by 21 elephants in 1884, was the longest of its kind.~The people did the doubting.|Doubting the new bridge, 21 elephants crossed the longest of its kind in 1884.~It’s the elephants who seem to be in doubt.~dangler|The Brooklyn Bridge was new and long, people doubted it, 21 elephants crossed it in 1884.~Commas alone can’t join three sentences.~splice',
      'The clockmaker was blind. The clock had no numbers. It was for the square. It rang the hours. It still runs.|The blind clockmaker’s clock for the square has no numbers, but it rings the hours and still runs.~The clock is the subject from start to finish, and every fact hangs on it.|The blind clock in the square has no numbers, but the clockmaker still runs.~The clock is what still runs.|Having no numbers, the blind clockmaker made a clock for the square that still runs.~It’s the clock that has no numbers.~dangler|The blind clockmaker’s clock for the square, with bells in place of numbers and still running.~There’s no main verb.~no-verb',
      'The desert was dry. Seeds had waited in it for years. Rain fell in March. It fell for one night. The sand turned purple.|One night of March rain woke seeds that had waited for years, and the dry desert turned purple.~The rain starts it, and the purple finishes it.|Seeds waited for one night in March, and years of rain turned the dry desert purple.~It swaps the years and the night.|Waiting for years in the sand, one night of March rain woke the seeds and turned the desert purple.~The rain wasn’t waiting. The seeds were.~dangler|One night of rain fell in March, the seeds had waited for years, the desert turned purple.~Commas alone can’t join three sentences.~splice',
      'The robot has six wheels. It is as big as a car. It landed on Mars in 2012. Ten years later, it was still driving.|The six-wheeled robot, as big as a car, landed on Mars in 2012 and was still driving ten years later.~One subject carries two verbs, and the size folds in.|The robot landed on Mars in a car in 2012, and its six wheels drove for ten years.~It’s as big as a car. It didn’t come in one.|The six-wheeled robot as big as a car, landing on Mars in 2012 and still driving ten years later.~There’s no main verb.~no-verb|Still driving ten years later, Mars has a car-sized robot that landed in 2012.~Mars isn’t the one driving.~dangler',
      'The play had one actor. The actor played nine parts. One part was a horse. The critics hated it. It ran for years.|Though critics hated it, the play ran for years with one actor in nine parts, including a horse.~The run gets the main verb, and the rest leans on it.|Because critics hated it, the play ran for years with one actor in nine parts, including a horse.~Hating a play doesn’t keep it running.~wrong-link|The critics hated the nine actors and the horse, but the play ran for years.~There was only one actor.|The play, hated by critics, with one actor in nine parts and a horse, running for years.~There’s no main verb.~no-verb',
      'Our river flooded. The library was in its path. Neighbors formed a line. They passed books by hand. They saved 4,000.|When the river flooded, neighbors formed a line and saved 4,000 library books, passing each one by hand.~The flood sets the time, and the neighbors get the verbs.|When the river flooded, 4,000 neighbors formed a line and passed the library by hand.~The 4,000 were books, and the library stayed where it was.|When the river flooded the library, neighbors in a line passing 4,000 books by hand.~There’s no main verb.~no-verb|Passed by hand down a line, neighbors saved 4,000 library books from the flooding river.~The books were passed by hand, not the neighbors.~dangler',
    ],
    make: hand(COMBINES, 'fact-lost'),
  },
]
