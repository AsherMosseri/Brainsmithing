// The riddles, as one file the app fetches when they open (../riddles.ts). Each is
//
//   towel|What gets wetter the more it dries?
//   ?You’d reach for it after a swim.        a hint
//   =A towel                                 the answer
//   >It dries you, and takes on the water.   a word more, where it helps
//
// "what am I" riddles, ones about words and letters, about numbers, and "how
// can that be". Old ones are in the app's own words. Never rename a riddle's
// id: it's in the log. Other answers worth taking are in ../check/accepts.ts.

const WHAT = `
towel|What gets wetter the more it dries?
?You’d reach for it after a swim.
=A towel
>It dries you, and takes on the water.

footsteps|The more of them you take, the more you leave behind. What are they?
?Look back along a sandy beach.
=Footsteps

hole|What gets bigger the more you take away from it?
?You need a shovel.
=A hole

echo|I answer whenever I’m called, but I never speak first. What am I?
?Try shouting in a canyon.
=An echo

shadow|I follow you all day in the sun, copy every move, and disappear when it’s dark. What am I?
?It’s on the ground, and it’s joined to your feet.
=Your shadow

clock|What has a face and two hands, but no arms or legs?
?It might be on the wall.
=A clock

needle|What has one eye but can’t see?
?Someone with a loose button would want it.
=A needle

comb|What has teeth but can’t bite?
?It goes through your hair.
=A comb
>A zipper or a saw fits too.

table|What has four legs but can’t walk?
?You eat at it.
=A table
>A chair is just as good an answer.

bottle|What has a neck but no head?
?You drink from it.
=A bottle

piano|What has dozens of keys but can’t open a single door?
?It makes music.
=A piano

book|What has a spine but no bones?
?You’ll find a lot of them in a library.
=A book

river|What has a mouth but never talks, and a bed but never sleeps?
?It’s always running.
=A river

stamp|What travels all over the world but stays in one corner?
?It’s small, and it’s stuck there.
=A postage stamp

candle|I’m tall when I’m young and short when I’m old. What am I?
?A breath can put me out.
=A candle
>A pencil works too, though it won’t mind your breath.

secret|If you have it, you want to share it. Once you share it, you don’t have it. What is it?
?You might whisper it.
=A secret

promise|What can you break without touching it?
?You make one with words.
=A promise

name|What belongs to you, but other people use it more than you do?
?They say it to get your attention.
=Your name

age|What goes up and never comes down?
?It changes on your birthday.
=Your age

silence|What is so easily broken that saying its name breaks it?
?A library is full of it.
=Silence

map|I have cities but no houses, forests but no trees, and rivers but no water. What am I?
?I fold up and fit in a glove compartment.
=A map

egg|What do you have to break before you can use it?
?It comes by the dozen.
=An egg

sponge|What’s full of holes but still holds water?
?It lives by the kitchen sink.
=A sponge

stairs|What goes up and down without ever moving?
?Most two-story houses have them.
=Stairs

umbrella|What goes up when the rain comes down?
?You leave it dripping by the door.
=An umbrella

fence|What runs all the way around a yard without moving?
?It might have a gate in it.
=A fence

mirror|I show you everything in front of me, but I turn left into right. What am I?
?You check your hair in me.
=A mirror

glove|What has four fingers and a thumb, but isn’t alive?
?There’s usually another one like it.
=A glove

coin|What has a head and a tail, but no body?
?Flip it.
=A coin

corn|What has ears but can’t hear?
?It grows in rows, taller than you.
=A cornfield

potato|What has eyes but can’t see, and lives underground?
?It could end up as fries.
=A potato

fire|Feed me and I grow. Give me a drink and I’m gone. What am I?
?People sit around me when they camp.
=Fire

ice|I’m made of water, but if you put me in water, I float and then disappear. What am I?
?I clink in your glass.
=Ice

cloud|I fly without wings and cry without eyes. What am I?
?Some people see animals in my shape.
=A cloud

wind|You can hear me and feel me, but you can’t see me, and I can slam a door. What am I?
?A kite needs me.
=The wind

keyboard|What has keys but no locks, space but no rooms, and you can enter but not go in?
?You may have typed on one today.
=A keyboard

deck|I have thirteen hearts, but none of them beats. What am I?
?I also have thirteen diamonds, and none of them is worth a cent.
=A deck of cards

tree|What puts on more clothes in summer and takes them off for the winter?
?Birds nest in it.
=A tree

snowman|I stand in the yard in a hat and scarf, and the sunshine that cheers you up makes me smaller. What am I?
?My nose is often a carrot.
=A snowman

tomorrow|What is always on its way but never arrives?
?It’s one sleep from now.
=Tomorrow

road|I go from town to town and through the hills, but I never take a step. What am I?
?I might have a yellow line down my middle.
=A road

joke|What can be cracked, made, told, and played?
?It works best when someone laughs.
=A joke

anchor|You throw it out when you want to use it and take it in when you don’t. What is it?
?You’d need to be in a boat.
=An anchor

library|I have more stories than the tallest tower, even if I’m only one floor high. What am I?
?Please keep your voice down.
=A library

seesaw|When one end of me is happy to go up, the other has no choice but to go down. What am I?
?Look on a playground.
=A seesaw

elevator-what|I go up and down all day with my mouth opening and closing, but I never eat or say a word. What am I?
?Push a button and wait.
=An elevator

kite|I only fly when I’m tied down. Cut my string, and I fall. What am I?
?March is my best month.
=A kite

calendar|I start with twelve pages that everyone looks at and end the year with none left to turn. What am I?
?I hang on the wall, and I know when your birthday is.
=A calendar

puzzle|I come in hundreds of pieces, and I’m not broken. People are proud when they put me together, and then they take me apart. What am I?
?The corners are the easy part.
=A jigsaw puzzle

shoes|Two of us go everywhere with you, side by side, and take turns going first. We sleep by the door. What are we?
?We have tongues, but we don’t talk.
=Your shoes
`

const WORD = `
letter-m|What comes once in a minute, twice in a moment, and never in a thousand years?
?Don’t think about time. Look at the words.
=The letter M

letter-e|I’m at the start of the end and the end of time. What am I?
?It’s about how the words are spelled.
=The letter E
>“End” starts with it, and “time” ends with it.

short|What five-letter word becomes shorter when you add two letters to it?
?The answer describes itself.
=Short
>Short plus “er” is “shorter.”

incorrectly|Which word in the dictionary is spelled incorrectly?
?Read the question again, slowly.
=Incorrectly

queue|Which five-letter word sounds the same if you take away its last four letters?
?You might stand in one, especially in London.
=Queue
>It sounds just like the letter Q.

post-office|What starts with P, ends with E, and has thousands of letters?
?It isn’t a word game. Think of envelopes.
=A post office

seven-even|I’m an odd number. Take away one letter and I become even. What number am I?
?Spell it out.
=Seven

forty|What number’s name has its letters in alphabetical order?
?It’s two digits, and it ends in zero.
=Forty

smiles|Which word has a mile between its first letter and its last?
?It’s on a happy face, more than once.
=Smiles
>It’s “s,” then “mile,” then “s.”

envelope|What starts with E, ends with E, and usually has just one letter in it?
?The mail carrier brings it.
=An envelope
>“Eye” is a clever answer too.

stone|Take two letters away from a five-letter word, and you have one left. What’s the word?
?“One” is what’s left, letter for letter.
=Stone
>“Phone” and “alone” work too.

teapot|What starts with T, ends with T, and has T in it?
?The third T is something to drink.
=A teapot

bark|A tree has it on the outside and a dog has it on the inside until something moves in the yard. What is it?
?One word, two meanings.
=Bark

ring|A bell does it, a bathtub gets one, and a finger can wear one. What’s the word?
?It’s round, or it’s a sound.
=Ring

bat|One hangs upside down in a cave, and one leans in a dugout. What one word names both?
?Neither one plays basketball.
=Bat

light|What’s the opposite of dark, the opposite of heavy, and something you turn off to save power?
?One word covers all three.
=Light

spring|It’s a season, a source of water, and the part that makes a mattress bounce. What’s the word?
?It comes after winter.
=Spring

second|What comes just after first and is also gone in the blink of an eye?
?There are 60 of them in a minute.
=A second

letter-v|What is right at the center of gravity?
?Don’t think like a scientist. Count the letters.
=The letter V
>G, R, A, then V, then I, T, Y.

letter-w|What’s at the end of every rainbow?
?It isn’t gold. Look at how “rainbow” is written.
=The letter W

noon|What time of day is spelled the same forward and backward?
?Lunch is close.
=Noon

racecar|Which vehicle is spelled the same coming and going?
?It’s fast, and it goes in circles.
=A racecar
>A kayak works too.

ton|Turn me around and I weigh a lot. The right way, I turn a yes into a no. What word am I?
?It has three letters, and it means “no way.”
=Not
>Backward, “not” is “ton.”

violin-bow|I’m on a present, at the front of a ship, and in a violinist’s hand. They’re spelled the same but not all said the same. What’s the word?
?It’s also what you do at the end of a play.
=Bow

dictionary|Where does Friday come before Thursday, and July before March?
?Think about how a list can be put in order.
=In the dictionary

unusual-word|Which word begins and ends with “und”?
?It’s where a subway runs.
=Underground
>“Underfund” works too.
`

const NUMBER = `
number-x|I’m a number between 1 and 10. Add me to myself or multiply me by myself, and you get the same thing. What am I?
?Try the small ones.
=2
>Two and two make 4, and so does two times two.

half-of-eight|How can half of 8 be 0?
?Get out a pencil and draw a line across it.
=Cut the figure 8 in half across the middle, and each half is a 0

months-28|How many months have 28 days?
?The question doesn’t say “only.”
=All twelve
>Some have a few more, but every one has a 28th.

take-apples|There are five apples on the table and you take away three. How many do you have now?
?You took them.
=Three

sheep|A farmer has 17 sheep, and all but 9 wander off. How many are still there?
?Read “all but 9” again.
=Nine

dirt|How much dirt is in a hole that’s two feet deep and two feet wide?
?What makes it a hole?
=None

birthday-two|How many birthdays does the average person have?
?The rest are anniversaries.
=One
>You’re born once. After that you celebrate the date.

stairs-snail|A snail climbs a 10-foot post. Each day it goes up 3 feet, and each night it slips back 2. On which day does it reach the top?
?Once it gets there, it doesn’t slip back.
=The eighth day
>After seven days and nights it’s at 7 feet. On day eight it climbs the last 3.

lily|A patch of lily pads doubles in size every day and covers a pond on day 48. On what day did it cover half?
?Go backward one step.
=Day 47
>If it doubles each day, it was half as big the day before.

siblings|In a family, each of four sisters has one brother. How many children are there?
?Do the sisters each need their own?
=Five
>All four share the same brother.

nines|How many times do you write the digit 9 when you write the numbers from 1 to 100?
?Don’t forget the ninety-somethings, and what’s in 99.
=20
>Ten in the ones place and ten in the tens place.

socks|In a dark drawer are ten black socks and ten white ones. How many do you have to take out to be sure of a matching pair?
?There are only two colors.
=Three
>With three socks and two colors, two have to match.

eggs-boil|If it takes 4 minutes to boil one egg, how long does it take to boil three?
?Is there room in the pot?
=4 minutes
>They can all cook at once.

handshakes|Four people meet, and each shakes hands once with each of the others. How many handshakes are there?
?It takes two people to make one.
=Six
>Four people with three handshakes each makes twelve, but that counts every one twice.

cat-corners|A square room has a cat in each corner. Each cat sees three other cats. How many cats are there?
?Each cat sees the same ones the others do.
=Four

race-second|You’re in a race and you pass the person in second place. What place are you in now?
?Whose spot did you take?
=Second
>The one in first is still ahead of you.

cake-eight|How can you cut a round cake into 8 equal pieces with only 3 cuts?
?Not every cut has to go from top to bottom.
=Cut a cross from above, then slice once sideways through the middle

coins-30|Two American coins add up to 30 cents, and one of them isn’t a nickel. What are they?
?Only one of them isn’t.
=A quarter and a nickel
>The quarter isn’t a nickel. The other one is.

page-between|A coin fell out of a book from between pages 25 and 26. Why can’t that be?
?Open any book and look at which numbers share a sheet.
=Pages 25 and 26 are two sides of the same sheet

age-double|When I was 6, my sister was half my age. Now I’m 40. How old is my sister now?
?How many years apart are the two?
=37
>A sister half your age at 6 is 3 years younger, and always will be.

clock-strike|A clock takes 6 seconds to strike 4, from the first strike to the last. How long does it take to strike 8?
?Count the gaps, not the strikes.
=14 seconds
>Four strikes have three gaps of 2 seconds. Eight strikes have seven.

rope-ends|How many ends are there on two and a half ropes?
?A half rope is still a rope.
=Six
>Every piece of rope, however short, has two ends.
`

const HOW = `
ladder-boat|A ship’s rope ladder has its bottom rung just touching the water. The tide comes in and rises 4 feet. How many rungs go under?
?What else rises with the tide?
=None
>The ship floats, so the ladder goes up along with it.

rooster|A rooster sits on the peak of a barn and lays an egg. Which side does it roll down?
?Think about who’s doing the laying.
=Neither, since roosters don’t lay eggs

match-first|You’re in a cold, dark cabin with one match, a candle, a wood stove, and an oil lamp. What do you light first?
?You can’t light any of them without it.
=The match

daughters|Two mothers and two daughters share three muffins, and each eats a whole one. How?
?Someone is both.
=They’re a grandmother, a mother, and a daughter

letter-elevator|A child who lives on the tenth floor rides the elevator up only to the seventh and takes the stairs from there, unless it’s raining. Why?
?On rainy days the child carries something long.
=The child can’t reach the button for ten, except with an umbrella

basketball-score|Without knowing the teams, someone can tell you the score of any basketball game before it starts, and is always right. How?
?The question is about before it starts.
=Before it starts, the score is 0 to 0

truck-bridge|A truck is stuck under a bridge, just an inch too tall to go through. A child tells the driver how to get out without harm to either. What’s the idea?
?What’s holding the truck up?
=Let some air out of the tires

chess-five|Two friends played five games of chess, and each won the same number, with no ties. How can that be?
?Did it say that they played each other?
=They weren’t playing against each other

river-dry|Without a bridge, a boat, or a swim, two people cross a river and stay dry. How?
?It happened in January.
=The river was frozen, and they walked across the ice

ball-back|How can you throw a ball as hard as you can and have it come back to you, with no wall, string, or person to send it?
?You don’t have to throw it forward.
=Throw it straight up

twins-not|Two girls have the same parents and were born in the same hour of the same day, but they aren’t twins. How can that be?
?There’s more to the family.
=They’re two of a set of triplets

field-carrots|Two pebbles, a carrot, and a scarf are lying together on a lawn. Nobody dropped them there. How did they get there?
?It was colder last week.
=They were on a snowman that melted

cup-coffee|Someone’s ring falls into a full cup of coffee, and the ring stays perfectly dry. How?
?It wasn’t a drink yet.
=The coffee was dry grounds or beans

dark-reader|The power goes out at midnight and there’s no light at all, yet someone goes right on reading a book. How?
?You don’t always need eyes to read.
=The book is in braille

hotel-monopoly|Someone pushes a car up to a hotel, pays a big rent, and laughs about it. What’s going on?
?The car is very small, and so is the hotel.
=It’s a board game

photo-shoot|A photographer takes a picture of a lion from three feet away, with no cage or glass between them, and isn’t worried at all. Why not?
?Where might you find a lion that never moves?
=It’s a statue, or a toy

driver-walk|A bus driver goes the wrong way down a one-way street, right past a police officer, and isn’t stopped. Why?
?Nobody said anything about the bus.
=The driver was walking

twelve-again|When is it right to say that 11 plus 2 is 1?
?Look at the wall.
=On a clock
>Two hours after 11 o’clock, it’s 1 o’clock.

february-young|Someone is having a sixth birthday party and is 24 years old. How?
?Look closely at the calendar.
=They were born on February 29

friday-horse|Someone rides into town on Friday, stays three days, and rides out on Friday. How?
?What is being ridden, and does it have a name?
=The horse is named Friday

egg-concrete|How can you drop a raw egg onto a concrete floor without cracking it?
?Without cracking which one?
=Any way you like, since an egg can’t crack a concrete floor

before-everest|Before anyone knew that Mount Everest was the highest mountain, which mountain was the highest?
?Mountains don’t wait to be measured.
=Mount Everest
`

export interface Riddle { id: string; ask: string; hint: string; answer: string; more?: string }
const read = (file: string): Riddle[] => file.trim().split(/\n{2,}/).map((e) => {
  const [head, hint, answer, more, ...rest] = e.split('\n'), i = head.indexOf('|')
  if (i < 1 || hint?.[0] !== '?' || answer?.[0] !== '=' || (more !== undefined && more[0] !== '>') || rest.length) throw new Error(`not a riddle: ${e}`)
  return { id: `rd.${head.slice(0, i)}`, ask: head.slice(i + 1), hint: hint.slice(1), answer: answer.slice(1), ...(more ? { more: more.slice(1) } : {}) }
})
/** The four kinds spread evenly through the whole. */
export const RIDDLES: readonly Riddle[] = [WHAT, WORD, NUMBER, HOW]
  .flatMap((file) => { const all = read(file); return all.map((riddle, i) => ({ riddle, at: (i + 0.5) / all.length })) })
  .sort((a, b) => a.at - b.at).map((x) => x.riddle)
