// Strand I, continued: comparisons that match, and sentences whose parts fit
// together.

import { cap, FITS, gap, w, type EnglishSkill } from './kit.ts'
import { hand } from './hand.ts'

export const I2: readonly EnglishSkill[] = [
  {
    id: 'en.g.i03',
    lesson: {
      idea: 'A comparison has two sides, and they read best in the same form. “To build a wall is harder than to knock one down.” If the first side is “building”, the second is “knocking”. Words like “than” and “as” are the pivot. Ask what’s being compared on the first side, and give the second side the same form.',
      pair: [
        ['Reading it beats hearing about it.', 'Two -ing words.'],
        ['Reading it beats if you hear about it.', 'The second side changed.'],
      ],
    },
    // right / three that change form | before | after
    low: [
      'to put one out/putting one out/that you put one out/when you put one out|It’s easier to start a fire than |.',
      'fixing it/to fix it/it is fixed/when you fix it|Breaking the vase took less time than |.',
      'climbing them/to climb them/when they climb them/that they climb them|My aunts like painting mountains more than |.',
      'to ask twice/asking twice/you ask twice/that you ask twice|It’s better to ask once than |.',
      'fun to listen to/fun listening to/fun when listening to/fun if you listen to|The tuba is as hard to carry as it is |.',
      'from a bowl/a bowl is/if a bowl is used/to use a bowl|The soup tastes better from a mug than |.',
      'in the summer/summer is/when it’s summer/to have summer|The beach is quieter in the fall than |.',
      'with two/two do/that use two/to use two|The guitarist plays better with one hand than most people do |.',
      'what it hides/hiding it/that it hides/to hide it|A magic trick is less about what it shows than about |.',
      'watching it/to watch it/if you watch it/when it’s watched|Playing chess teaches you more than |.',
    ],
    high: [
      'by what it leaves out/that it leaves things out/leaving things out/to leave things out|A map can mislead you as much by what it shows as |.',
      'to admit it afterward/admitting it afterward/that you admit it afterward/if you admit it afterward|It took more courage to stay silent than |.',
      'because of its cook/its cook is good/that its cook is good/having a good cook|The inn is famous less because of its view than |.',
      'how it was found/finding it/that they found it/to find it|What the divers found is no stranger than |.',
      'from working/to work/that you work/when you work|You can learn as much from resting as |.',
      'who listened/listening/that they listened/to listen to it|The speech mattered less for who gave it than for |.',
      'to repairing old ones/to repair old ones/repairing old ones/to have repaired old ones|The clockmaker prefers building new clocks |.',
      'to be quick/being quick/that you are quick/if you are quick|For a beekeeper, it’s more important to be calm than |.',
      'on the soil/if the soil is good/that the soil is good/having good soil|The taste of the tomatoes depends more on the sun than |.',
      'that nobody noticed/nobody noticing/to be unnoticed/when nobody noticed|It wasn’t so much that the painting was gone as |.',
    ],
    make: ([forms, before, after]) => {
      const [key, ...rest] = forms.split('/')
      return { text: gap(before, after), ask: 'Which choice matches the other side of the comparison?', key, why: 'It has the same form as what it’s being compared with.', wrong: rest.map((x) => w(x, 'compare-uneven')) }
    },
  },
  {
    id: 'en.g.i04',
    lesson: {
      idea: 'Strip a sentence to its subject and verb and read just those. “The goal of the meeting discussed a route” becomes “the goal discussed”. Goals don’t talk. A long subject hides that kind of slip, so check that the thing you named could really do it, or be it.',
      pair: [
        ['The goal was to pick a route.', 'A goal can be that.'],
        ['The goal picked a route.', 'It can’t do that.'],
      ],
    },
    low: [
      'The purpose of the meeting ____.|was to choose a mascot~A purpose is “to do” something, so this fits.|chose a mascot~People choose. A purpose can’t.|argued about a mascot~The people argued, not the purpose.|picked a goat~The people picked it. A purpose can’t pick.',
      'The color of the new bus ____.|surprised everyone~A color can surprise people.|drives very smoothly~The bus drives. Its color doesn’t.|holds forty people~The bus holds them, not the color.|arrived on time~It’s the bus that arrived.',
      'The age of the turtle ____.|is a hundred and two~An age can be a number.|walks very slowly~The turtle walks. Its age doesn’t.|has a cracked shell~The turtle has a shell.|likes strawberries~The turtle likes them, not its age.',
      'The sound of the waterfall ____.|reached us in the woods~A sound can reach people.|froze in January~The water froze. A sound can’t.|is sixty feet high~The waterfall has a height. Its sound doesn’t.|was full of trout~Trout live in the water, not in the sound.',
      'The length of the movie ____.|kept some people away~A length can put people off.|starred three dogs~The movie starred them.|was filmed in Peru~The movie was filmed there. A length can’t be.|won two big prizes~The movie won them, not how long it was.',
      'My first impression of the house ____.|was wrong~An impression can be right or wrong.|had nine bedrooms~The house had bedrooms.|was built by a sailor~The house was built.|needed new paint~The house needed it, and not your impression.',
      'The invention of the zipper ____.|changed how clothes were made~An invention can change things.|got stuck on my coat~One zipper got stuck, not the inventing of it.|was made of brass~The zipper was brass. The inventing wasn’t made of anything.|broke last winter~A zipper can break. The event of inventing it can’t.',
      'The weight of the pumpkins ____.|bent the shelf~Weight can bend a shelf.|tasted like squash~The pumpkins had a taste.|rolled down the hill~The pumpkins rolled. Their weight can’t.|were carved on Friday~The pumpkins were carved, and “weight” isn’t plural.',
      'The idea for the song ____.|came from a squeaky door~An idea can come from somewhere.|has three verses~The song has verses.|was sung by a choir~A song is sung. An idea isn’t.|plays on the radio all day~The song plays, not the idea for it.',
      'Fear of flying ____.|kept my uncle on the ground~A fear can keep someone from doing something.|bought a train ticket~Your uncle bought it, not the fear.|landed safely in Denver~A plane lands. A fear doesn’t.|sat by the window~People sit by windows.',
    ],
    high: [
      'The reason for the long delay ____.|was a sheep on the track~A reason can be a sheep on the track.|waited for two hours~The passengers waited. A reason can’t.|apologized to the passengers~Someone from the railroad did that.|happened near Boise~The delay happened there, not the reason for it.',
      'The difference between the two paintings ____.|is a single brushstroke~A difference can be one small thing.|hangs in a separate room~A painting hangs. A difference doesn’t.|was painted in 1880~A painting is painted. A difference isn’t.|sold for the same price~The paintings sold.',
      'The captain’s decision to turn back ____.|saved the crew~A decision can save people.|knew the storm was coming~The captain knew. A decision can’t know.|held the wheel all night~The captain held it.|slept with one eye open~The captain may have. A decision doesn’t sleep.',
      'The arrival of the first train in 1869 ____.|doubled the size of the town~An event can change a town.|carried forty passengers~The train carried them, not its arrival.|was painted bright red~The train was red. An arrival has no color.|ran on burning wood~The train ran on wood.',
      'The secret behind the bakery’s bread ____.|is an old wooden bowl~A secret can be a thing that explains it.|rises for two days~The bread rises.|costs four dollars~The bread has a price.|smells of rosemary~The bread smells, and not the secret behind it.',
      'One advantage of the smaller boat ____.|is that it fits under the bridge~An advantage can be a fact, and this is one.|fits under the bridge~The boat fits. An advantage is a fact about it.|sails faster in light wind~The boat sails.|weighs less than a piano~The boat weighs less.',
      'The popularity of the old arcade games ____.|has surprised the people who made them~Popularity can surprise someone.|costs a quarter to play~The games cost a quarter.|sits in a museum in Rochester~The games sit there.|beeped until closing time~The games beeped.',
      'Our solution to the town’s traffic problem ____.|turned out to be a ferry~A solution can turn out to be something.|got stuck behind a truck~Cars get stuck. A solution doesn’t.|honked for an hour~Drivers honk.|drove across the bridge~People drove, and that was the problem.',
      'The history of the two rival bakeries ____.|goes back to a stolen recipe~A history can go back to an event.|opens at six in the morning~The bakeries open. Their history doesn’t.|sells the same rye bread~The bakeries sell it.|refuses to share a street~The bakeries refuse.',
      'The success of the experiment ____.|depended on a borrowed fan~Success can depend on something.|measured the wind with a fan~The scientists measured it.|wrote down every number~People write things down.|was plugged into the wall~The fan was plugged in.',
    ],
    make: hand('Which ending could be true of the subject?', 'subject-cant'),
  },
  {
    id: 'en.g.i05',
    lesson: {
      idea: 'Sometimes a sentence starts on one plan and finishes on another: “By heating sand makes glass.” Each half is fine, but “by heating” can’t be a subject. Pick a plan and keep it. Either name the thing that does it, or let the opener lead to a full sentence.',
      pair: [
        ['Heating sand makes glass.', '“Heating” is the subject.'],
        ['By heating sand, you get glass.', '“You” is the subject.'],
      ],
    },
    // subject: the gap has to be a subject. opener: it leads into a full sentence | right | three wrong | after
    low: [
      'subject|Mixing blue and yellow|By mixing blue and yellow|When you mix blue and yellow|If blue and yellow are mixed| makes green.',
      'subject|The extra hour|Because of the extra hour|Since there was an extra hour|With the extra hour| gave us time to rest.',
      'subject|A wet towel|By using a wet towel|If you use a wet towel|With a wet towel| keeps the bread soft.',
      'subject|The noise from the roof|Because of the noise on the roof|When there was noise on the roof|From the noise on the roof| woke the whole house.',
      'subject|Our first guess|In our first guess|When we guessed at first|According to our first guess| turned out to be right.',
      'opener|By oiling the hinge|Oiling the hinge|The oil on the hinge|To have oiled the hinge was|, the janitor quieted the door.',
      'opener|In the old photo|The old photo|The old photo shows|It’s the old photo|, my grandmother is riding an ostrich.',
      'opener|Because the bridge was out|The bridge was out|The bridge being out was|The reason was the bridge|, we crossed by boat.',
      'opener|With a longer rope|A longer rope|A longer rope would be|Having a longer rope is|, the climbers could reach the cave.',
      'opener|After the third bell|The third bell|The third bell rings|It’s the third bell|, nobody may enter the theater.',
    ],
    high: [
      'subject|Practicing in the dark|By practicing in the dark|Even though they practiced in the dark|When practicing in the dark| taught the band to listen.',
      'subject|The fact that the ink was blue|Because the ink was blue|Since the ink was blue|Due to the fact that the ink was blue| proved that the letter was a copy.',
      'subject|What the diver saw in the cave|When the diver looked in the cave|From what the diver saw in the cave|Because of what the diver saw in the cave| was a second cave.',
      'subject|Not knowing the answer|By not knowing the answer|Because you don’t know the answer|When not knowing the answer| is a good place to start.',
      'subject|How the pyramid was built|In how the pyramid was built|About how the pyramid was built|As for how the pyramid was built| is still a matter of debate.',
      'subject|Living beside the railroad|Because they lived beside the railroad|By living beside the railroad|While living beside the railroad| made the whole family heavy sleepers.',
      'opener|In the last chapter|The last chapter|The last chapter says|It’s the last chapter|, the cook turns out to be the king.',
      'opener|According to the oldest map|The oldest map|The oldest map says|It’s the oldest map|, the island is shaped like a boot.',
      'opener|Although the recipe calls for butter|The recipe calls for butter|The recipe calling for butter is|The butter in the recipe|, the best bakers use olive oil.',
      'opener|For anyone afraid of heights|Anyone afraid of heights|Anyone is afraid of heights|Being afraid of heights is|, the elevator has a side with no window.',
    ],
    make: ([kind, key, a, b, c, after]) => ({
      text: gap('', after), ask: 'Which opening fits the rest of the sentence?', key,
      why: kind === 'subject' ? 'The rest starts with a verb, so it needs a subject, and this can be one.' : 'The rest is already a full sentence, so it needs an opener that leads into it.',
      wrong: [a, b, c].map((x) => w(x, kind === 'subject' ? 'plan-subject' : 'plan-opener')),
    }),
  },
  {
    id: 'en.g.i06',
    lesson: {
      idea: 'Some words come with a partner: aware of, loyal to, good at. There’s no rule that would tell you which one. You learn the pair as if it were a single word. When you meet a new word like that in your reading, take its little partner home too.',
      pair: [
        ['Kai is good at chess.', '“Good” goes with “at”.'],
        ['Kai is skilled in chess.', 'Close in meaning, but another partner.'],
      ],
    },
    // the word that decides | right / three wrong | before | after
    low: [
      'capable|of/to/for/in|A flea is capable | jumping more than a hundred times its own length.',
      'depends|on/of/from/in|Whether we sail depends | the tide.',
      'afraid|of/from/by/with|The watchdog is afraid | the vacuum cleaner.',
      'belongs|to/for/of/at|That trumpet belongs | the whole neighborhood.',
      'famous|for/of/by/from|The town is famous | its crooked clock.',
      'interested|in/on/for/at|Three buyers are interested | the haunted piano.',
      'full|of/with/by/from|The attic was full | hats.',
      'similar|to/with/as/from|My handwriting is similar | my grandfather’s.',
      'proud|of/for/on/with|The twins are proud | their terrible sandcastle.',
      'waiting|for/to/about/at|A crowd was waiting | the first copy.',
    ],
    high: [
      'responsible|for/of/about/on|One gardener is responsible | eleven thousand tulips.',
      'consists|of/in/from/with|The whole orchestra consists | glass instruments.',
      'insisted|on/for/to/in|The chef insisted | peeling every grape by hand.',
      'familiar|with/of/for/at|Few drivers are familiar | the road behind the quarry.',
      'prevented|from/of/to/for|A single nail prevented the drawer | closing.',
      'accused|of/for/with/from|The goose was accused | stealing the bride’s bouquet.',
      'exception|to/of/for/with|Every rule in the game has an exception, and the joker is the exception | all of them.',
      'comply|with/to/by/on|Kite makers must comply | a long list of rules about string.',
      'specializes|in/on/for/with|The shop on the corner specializes | left-handed scissors.',
      'succeeded|in/to/for/about|After nine tries, the engineers succeeded | landing the rocket on its tail.',
      'apologized|for/of/to/on|The pilot apologized | the bumpy landing.',
    ],
    make: ([word, forms, before, after]) => {
      const [key, ...rest] = forms.split('/')
      return { text: gap(before, after), ask: FITS, key, why: `“${word.charAt(0).toUpperCase()}${word.slice(1)}” goes with “${key}” here.`, wrong: rest.map((x) => w(x, 'wrong-partner', `“${word.charAt(0).toUpperCase()}${word.slice(1)}” doesn’t take “${x}”. Its partner here is “${key}”.`)) }
    },
  },
  {
    id: 'en.g.i07',
    lesson: {
      idea: 'In edited English, one “no” does the job. “We didn’t see nothing” makes readers count. Many songs and dialects double it for force, and that’s a choice of voice. On paper, count the negatives. Watch for the quiet ones: “hardly”, “barely” and “without” are already a “no”.',
      pair: [
        ['We hardly heard anything.', 'One negative: “hardly”.'],
        ['We didn’t hardly hear nothing.', 'Three.'],
      ],
    },
    // before | right | three with one too many | after
    low: [
      'The guard didn’t see |anybody|nobody|no one|none of them neither| on the roof.',
      'We looked everywhere and |found nothing|didn’t find nothing|never found nothing|found nothing nowhere|.',
      'I |have never|haven’t never|have not never|never have not| eaten a purple carrot.',
      'The old elevator doesn’t go |anywhere|nowhere|to no place|nowhere no more| on Sundays.',
      'My uncle |doesn’t need any|doesn’t need no|don’t need no|never needs no| help with the tent.',
      'There |isn’t any|isn’t no|aren’t no|wasn’t never no| bridge between the islands.',
      'The twins don’t like onions |either|neither|neither one|no way neither|.',
      'Nobody |said anything|said nothing|didn’t say anything|never said nothing| about a parade.',
      'The robot |can’t lift anything|can’t lift nothing|can’t never lift anything|can lift nothing neither| heavier than a brick.',
      'This key |opens none|doesn’t open none|won’t open none|never opens none| of the doors.',
    ],
    high: [
      'The fog was so thick that we |could hardly|couldn’t hardly|could hardly not|can’t hardly| see the dock.',
      'The violinist |had barely|hadn’t barely|had barely not|hadn’t hardly| begun when a string snapped.',
      'The captain left for the coast without |any|no|hardly no|not any| maps at all.',
      'The archive has |scarcely any|scarcely no|hardly no|not hardly any| photographs from before the fire.',
      'By noon there |was hardly anyone|wasn’t hardly anyone|was hardly no one|wasn’t hardly no one| left in the square.',
      'The two old rivals |never spoke|didn’t never speak|never didn’t speak|never spoke no more| again, except through a parrot.',
      'Not one of the clocks |shows|doesn’t show|never shows|won’t show| the right time.',
      'The lighthouse stood for a century without |ever|never|not ever|hardly never| losing its lamp.',
      'In forty years the ferry has |hardly ever|hardly never|never hardly|not hardly ever| been late.',
      'The witness claimed that nobody |had ever|hadn’t ever|had never|hadn’t never| entered by the north gate.',
    ],
    make: ([before, key, a, b, c, after]) => ({
      text: gap(before, after), ask: 'Which choice leaves just one “no” in the sentence?', key, why: 'With this one, the sentence says “no” once, and that’s enough.',
      wrong: [a, b, c].map((x) => w(x, 'double-no', /hardly|barely|scarcely/.test(x) ? 'Words like “hardly” are already a “no”, so another one is one too many.' : undefined)),
    }),
  },
  {
    id: 'en.g.i08',
    lesson: {
      idea: 'Readers take the main clause as the news and an “although” clause as the background. So the same two facts can tell opposite stories. Decide which one you want people to walk away with, and put that one in the main clause. Joined with “and”, neither one leads.',
      pair: [
        ['Although it’s small, it’s ours.', 'Ours is the point.'],
        ['Although it’s ours, it’s small.', 'Small is the point.'],
      ],
    },
    // one fact | another | the first again, as it reads after the second | the second again, as it reads after the first
    // Read each pair both ways round: “it” or “they” may have only one thing to stand for.
    all: [
      'the boat leaks|the boat is fast|it leaks|it’s fast', 'the pie looks burned|the pie tastes wonderful|it looks burned|it tastes wonderful', 'the shop is hard to find|the shop is never closed|it’s hard to find|it’s never closed',
      'the robot is clumsy|the robot is cheap|it’s clumsy|it’s cheap', 'the seats are hard|the music is free', 'the trail is steep|the view is worth it', 'our team lost the final|our team set a new record|we lost the final|we set a new record',
      'the car is thirty years old|the car starts every morning|it’s thirty years old|it starts every morning', 'the singer is often late|the singer never misses a note|they’re often late|they never miss a note', 'the bridge is narrow|the bridge saves an hour|it’s narrow|it saves an hour',
      'the experiment failed|the experiment taught us a lot|it failed|it taught us a lot', 'the house is cold|the house is beautiful|it’s cold|it’s beautiful', 'the first chapter is slow|the ending will surprise you', 'the tomatoes are tiny|the tomatoes are full of flavor|they’re tiny|they’re full of flavor',
      'the map is beautiful|the map is half wrong|it’s beautiful|it’s half wrong', 'the phone is thin|the phone is dead by noon|it’s thin|it’s dead by noon', 'the guide is hard to hear|the guide knows the whole cave|they’re hard to hear|they know the whole cave', 'the island is tiny|the island has two airports|it’s tiny|it has two airports',
      'the actor is always nervous|the actor is very funny|they’re always nervous|they’re very funny', 'the old mill is closed|the old mill still turns its wheel|it’s closed|it still turns its wheel',
    ],
    make: ([a, b, a2 = a, b2 = b], tier, r) => {
      const [back, back2, point, point2] = r.pick([0, 1]) ? [a, a2, b, b2] : [b, b2, a, a2], opens = r.pick([true, false]), link = tier === 1 ? 'Although' : r.pick(['Although', 'Even though', 'Though'])
      const leans = (x: string, y: string) => `${link} ${x}, ${y}.`, trails = (x: string, y: string) => `${cap(x)}, even though ${y}.`
      return {
        text: `${['What counts', 'The point', 'Remember this'][a.length % 3]}: ${point}.`, ask: 'Which sentence makes that the main point?', key: opens ? leans(back, point2) : trails(point, back2), why: 'The point is in the main clause, and the other fact leans on it.',
        wrong: [
          w(opens ? leans(point, back2) : trails(back, point2), 'point-buried'),
          w(opens ? trails(back, point2) : leans(point, back2), 'point-buried'),
          w(`${cap(a)}, and ${b2}.`, 'point-level'),
        ],
      }
    },
  },
]
