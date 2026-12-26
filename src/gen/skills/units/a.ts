// Cooking: a recipe, more or less of it, heat and salt, knives and hot oil, and
// keeping food safe. Any family's kitchen, and no word on what anyone eats.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { clock, placesOf } from '../help.ts'

/** Two things that cook together: the slow one and its minutes, the quick one and its minutes. */
const PAIRS = [['the rice', 'takes', [35, 40, 45], 'the lentils', 'take', [15, 20, 25]], ['the potatoes', 'take', [45, 50, 55], 'the fish', 'takes', [12, 15, 18]], ['the bread', 'takes', [30, 35, 40], 'the soup', 'takes', [10, 20]], ['the squash', 'takes', [40, 50, 60], 'the green beans', 'take', [6, 8, 10]], ['the beans', 'take', [60, 75, 90], 'the corn', 'takes', [5, 10, 12]]] as const
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const DISH = ['Lasagna', 'Enchiladas', 'Vegetable pie', 'Baked ziti', 'Cornbread'] as const
const AMOUNT = [['rice', 'cups'], ['flour', 'cups'], ['broth', 'cups'], ['lentils', 'cups'], ['oats', 'cups']] as const

export const COOKING: Unit = { title: 'Cooking', skills: [
  skill({
    id: 'life.do.recipe', title: 'Reading a recipe', facts: 'recipe-read recipe-comma flour terms own',
    idea: 'Read the whole recipe once before you touch anything. You’re looking for what has to happen early: an oven to heat, butter to soften, beans to soak. Then look at the commas. “1 cup nuts, chopped” means measure, then chop. “1 cup chopped nuts” means chop, then measure. To have everything hot together, start from when you want to eat and count backward. The slowest thing goes on first.',
    hint: 'Look for what has to start early, then count backward from when you want to eat.',
    example: `| Dinner | 6:30
| Rice | 40 minutes, so it goes on at 5:50
| Lentils | 25 minutes, so they go on at 6:05
| Salad | 10 minutes, so it starts at 6:20
> Every start is 6:30 less that dish’s minutes.
> Nothing sits and gets cold, and you’re never doing three things at once.`,
    make: {
      number: [['apart', (r) => {
        const [slow, takes, a, quick, take, b] = r.pick(PAIRS), long = r.pick(a), short = r.pick(b)
        return {
          scene: { text: [`${slow.replace('t', 'T')} ${takes} ${long} minutes, and ${quick} ${take} ${short}. You want both ready at the same moment.`] },
          ask: `How many minutes after you start ${slow} do you start ${quick}?`, num: count(long - short, 'minutes'),
          slips: [[short, `That’s how long ${quick} ${take}. Count back from the end.`], [long, `By then ${slow} would be done and getting cold.`], [long + short, 'That’s one after the other. They cook side by side.']],
          why: `${long} − ${short} = ${long - short}. That’s when there are ${short} minutes to go.`, look: 'How many minutes before the end does the quick one go on?',
        }
      }]],
      choose: [['oven-on', (r) => {
        const dish = r.pick(DISH), eat = r.pick([1080, 1095, 1110, 1125, 1140, 1155]), heat = r.pick([15, 20]), bake = r.pick([30, 35, 40, 45, 50]), rest = r.pick([5, 10])
        const at = (m: number) => clock(eat - m)
        return {
          scene: { rows: [['Dish', dish], ['Oven needs', `${heat} minutes to get hot`], ['Bakes for', `${bake} minutes`], ['Rests for', `${rest} minutes before it’s cut`]] },
          ask: `You want to eat at ${clock(eat)}. When does the oven go on?`,
          options: [good(at(heat + bake + rest)), opt(at(bake + rest), 'That leaves the oven no time to get hot.'), opt(at(heat + bake), 'That leaves no time for it to rest.'), opt(at(heat + rest), 'That leaves out the baking.')],
          why: `${heat} + ${bake} + ${rest} = ${heat + bake + rest} minutes. Count that back from ${clock(eat)}.`,
        }
      }]],
    },
    items: `
@all early recipe-read own
A recipe says: heat the oven to 400°F, toss the carrots in oil, mix in softened butter, and chill for 30 minutes before serving.
? Which of these does a first read warn you about, because they take waiting?
= The oven getting hot
= The butter getting soft
= The half hour in the fridge
- The carrots getting oiled ~ That takes a minute, whenever you get to it.
> Waiting is easy when you know it’s coming. It’s only a problem at 6:25.
@wrong comma recipe-comma own
A recipe says “1 cup walnuts, chopped”.
? Who’s reading it the way it’s written?
- “Chop a pile, then fill the cup from it.” ~ That’s “1 cup chopped walnuts”.
- “Either way. A cup is a cup.” ~ Small pieces leave smaller gaps, so more walnut fits.
- “Fill the cup from a bag of chopped ones.” ~ Those were chopped before they were measured.
= “Fill the cup, then chop what’s in it.”
> What comes after the comma is done after the measuring.
@sure more-nuts recipe-comma own
? “1 cup chopped walnuts” is more walnut than “1 cup walnuts, chopped”.
= true
> Whole ones leave big gaps in the cup. Small pieces fill them.
@order first-time recipe-read own
You’re making a stew you’ve never made before.
? Put these in order.
+ Read it from the top to the bottom
+ Check that you have everything it lists
+ Measure and chop it all
+ Turn on the heat under the pot
> Each one stops a surprise in the next. Nobody wants to look for cumin with onions burning.
@wrong divided recipe-comma own
The list says “4 tablespoons butter, divided”.
? Which reading is right?
- Cut the butter into four equal squares. ~ How it’s cut doesn’t matter. When it’s used does.
- Use half of it and leave out the rest. ~ All four go in, just not all together.
= Some goes in now, and the rest in a later step.
- Each person gets a piece at the table. ~ It’s in the list, so it’s for the cooking.
> “Divided” is a warning: don’t put it all in the first time you see it.
@choose heavy flour own
A cake came out dry and heavy. The baker had pushed the cup down into the bag of flour and scooped.
? What’s the likely reason?
= The cup held too much of it
- The cup held too little of it ~ Pushing packs it down, so more fits, not less.
- It wasn’t stirred for long enough ~ Stirring flour a lot makes a cake tougher.
- The sugar and the eggs were left out ~ You’d know. It’s a common slip with a much smaller cause.
> Spoon it in lightly, then level the top. That’s the cup the recipe means.
@sure eye-level flour
? To read a measuring cup of milk, set it on the counter and look at it from straight overhead.
= false
> Set it down, then bend until your eye is level with the line. From overhead it reads wrong.
@wrong start-times own
| Dish | Takes | Goes on at
| Potatoes | 50 minutes | 6:10
| Fish | 15 minutes | 6:45
| Green beans | 8 minutes | 6:42
| Sauce | 20 minutes | 6:40
? You want it all ready at 7:00. Which start time is off?
- Potatoes ~ 6:10 and 50 minutes is 7:00.
- Fish ~ 6:45 and 15 minutes is 7:00.
= Green beans
- Sauce ~ 6:40 and 20 minutes is 7:00.
> 8 minutes before 7:00 is 6:52. At 6:42 they’d be done ten minutes too soon.
@wrong terms terms
| Word | Someone’s note
| Dice | Cut into small cubes
| Sauté | Cook in a little fat
| Simmer | Boil as hard as it’ll go
| Fold | Turn it over gently to mix it
? Which note is wrong?
- Dice ~ Small cubes is right.
- Sauté ~ A little fat in the pan is right.
= Simmer
- Fold ~ Right. It keeps the air in.
> A simmer stays just short of a boil. It’s where you turn a pot down to.
@order backward own
Soup takes 45 minutes, bread takes 20, and a salad takes 5. You want them all at 6:00.
? What do you start, in order?
+ The soup
+ The bread
+ The salad
> The longest goes first: 5:15, then 5:40, then 5:55.
@sure listed recipe-comma
? In a well-written recipe, the ingredients are listed in the order you’ll use them.
= true
> So if you’ve reached the last step and something near the top is still in its bag, you’ve missed a line.`,
  }),
  skill({
    id: 'life.do.scale', title: 'More of it, or less', facts: 'scale measures own',
    idea: 'To change a recipe, divide the people you have by the people it serves. Six people from a recipe for four is 6 ÷ 4 = 1.5, so every amount gets multiplied by 1.5. Adding two of everything doesn’t work. Time isn’t like that. A second tray of cookies takes as long as the first, and a deeper dish takes longer than a shallow one. So choose a pan that keeps the food about as deep, and start checking early.',
    hint: 'People you have ÷ people it serves. Multiply every amount by that.',
    example: `| | Serves 4 | Serves 6
| Rice | 2 cups | 3 cups
| Broth | 3 cups | 4.5 cups
| Eggs | 2 | 3
> 6 ÷ 4 = 1.5
> 2 × 1.5 = 3, and 3 × 1.5 = 4.5. The heat stays the same.`,
    make: {
      number: [
        ['amount', (r) => {
          const [what, unit] = r.pick(AMOUNT), serves = r.pick([4, 8]), have = r.pick([2, 3, 5, 6, 10, 12].filter((x) => x !== serves)), a = r.pick([1, 2, 3, 4].filter((x) => x * have % (serves / 4) === 0)), right = a * have / serves
          return {
            scene: { text: [`A recipe for ${serves} people uses ${num(a)} ${a === 1 ? unit.slice(0, -1) : unit} of ${what}. You’re cooking for ${have}.`] }, ask: `How many cups of ${what} is that?`, num: count(right, unit, placesOf(right)),
            slips: ([[a + have - serves, 'That adds the extra people as cups. Multiply instead.'], [a * serves / have, 'That’s upside down. Divide the people you have by the people it serves.'], [a * have, `That’s ${num(a)} for each person. It’s ${num(a)} for all ${serves}.`]] as const).filter(([x]) => x > 0 && Number.isInteger(Math.round(x * 1e6) / 1e4)),
            why: `${have} ÷ ${serves} = ${num(have / serves)}, and ${num(a)} × ${num(have / serves)} = ${num(right)}.`, look: `What’s ${have} ÷ ${serves}?`,
          }
        }],
        ['times', (r) => {
          const serves = r.pick([2, 4, 5]), have = r.pick([3, 6, 7, 9, 10, 14, 15].filter((x) => x % serves)), right = have / serves
          return {
            scene: { text: [`A recipe serves ${serves}. ${have} people are coming.`] }, ask: 'What do you multiply every amount by?', num: count(right, '', placesOf(right)),
            slips: [[have - serves, 'That’s how many more people there are. It isn’t what to multiply by.'], ...(placesOf(serves / have) < 2 && Number.isInteger(serves / have * 10) ? [[serves / have, 'That would make less of it. Turn the division around.'] as const] : [])],
            why: `${have} ÷ ${serves} = ${num(right)}.`,
          }
        }],
        ['spoons', (r) => {
          const each = r.pick([1, 2, 3]), times = r.pick([3, 4, 6, 9].filter((t) => each * t % 3 === 0)), tsp = each * times
          return {
            scene: { text: [`A recipe uses ${each} teaspoon${each > 1 ? 's' : ''} of cinnamon. You’re making ${times} times as much. 3 teaspoons make 1 tablespoon.`] }, ask: 'How many tablespoons of cinnamon is that?', num: count(tsp / 3, 'tablespoons'),
            slips: [[tsp, 'That’s in teaspoons. Divide by 3.'], [tsp * 3, 'A tablespoon is bigger than a teaspoon, so there are fewer of them. Divide by 3.']],
            why: `${each} × ${times} = ${tsp} teaspoons, and ${tsp} ÷ 3 = ${tsp / 3}.`,
          }
        }],
        ['short', (r) => {
          const makes = r.pick([12, 18, 24]), uses = r.pick([2, 3, 6]), have = r.pick([1, 2, 4, 5, 9].filter((h) => h !== uses)), right = makes / uses * have
          return {
            scene: { text: [`A recipe makes ${makes} muffins with ${uses} eggs. You have ${have} egg${have > 1 ? 's' : ''}, and plenty of everything else.`] }, ask: 'How many muffins can you make?', num: count(right, 'muffins'),
            slips: [[makes * have, `That gives every egg ${makes} muffins. It takes ${uses} eggs to make ${makes}.`], ...(makes + have - uses > 0 ? [[makes + have - uses, 'An egg more or less is several muffins, not one.'] as const] : [])],
            why: `One egg goes into ${makes / uses} muffins. ${have} × ${makes / uses} = ${right}.`, look: 'How many muffins does one egg make?',
          }
        }],
      ],
    },
    items: `
@wrong added own
| | Serves 4 | Serves 6
| Rice | 2 cups | 3 cups
| Broth | 4 cups | 6 cups
| Carrots | 6 | 8
| Salt | 1 teaspoon | 1.5 teaspoons
? Someone wrote out a bigger batch. Which row is off?
- Rice ~ 2 × 1.5 = 3. That’s right.
- Broth ~ 4 × 1.5 = 6. That’s right.
= Carrots
- Salt ~ 1 × 1.5 = 1.5. That’s right.
> 6 × 1.5 = 9 carrots. Two were added, because there are two more people.
@wrong same-size measures
| Someone’s chart | Is the same as
| 3 teaspoons | 1 tablespoon
| 2 cups | 1 pint
| Half a cup | 4 tablespoons
| 4 cups | 1 quart
? Which row is wrong?
- 3 teaspoons ~ That’s a tablespoon.
- 2 cups ~ That’s a pint.
= Half a cup
- 4 cups ~ That’s a quart.
> A cup is 16 tablespoons, so half of one is 8.
@sure second-tray own
? Twice as many cookies, on two trays baked one after the other, need twice as long in the oven for each tray.
= false
> Each cookie is as thick as before, so each tray takes as long as before. It’s your evening that’s twice as long.
@all halve scale
You’re making half of a baked pasta.
? What changes?
= How much of everything goes in
= The size of the dish
= When you start checking if it’s done
- The oven’s temperature ~ It stays the same. There’s only less food to heat.
> A smaller dish keeps the food about as deep. Then it bakes much like the big one, or a bit quicker.
@choose egg scale
You’re halving a recipe that has one egg.
? What’s the usual way?
= Beat it, and use 2 tablespoons
- Use the yolk and save the white ~ They do different jobs, so half an egg needs some of each.
- Leave it out this time ~ The egg holds the thing together. You’d notice.
- Use a whole one anyway ~ In a small batch that’s twice the egg it wants.
> A beaten egg is the same all through, so it’s easy to split. The other half keeps in the fridge for a day or two.
@order steps scale own
A stew serves 4 and you need to feed 10.
? Put these in order.
+ Divide 10 by 4
+ Multiply every amount by the answer
+ Find a pot big enough for all that
+ Taste before you add the last of the salt
> 2.5 times as much of everything needs a bigger pot. Better to know before it’s full.
@predict same-pan scale own
Someone doubles a brownie recipe and pours it all into the pan they always use.
? How do they come out at the usual time?
= Raw in the middle
- Just the same as before ~ The heat has twice as far to go to reach the middle.
- Dry and overcooked ~ Thinner ones would be. These are thicker.
< The edges are done, and the middle runs when it’s cut.
> Keep the depth the same. Twice the batter wants two pans, or one that’s twice the size.
@sure salt-half scale
? When you halve a soup, it’s smart to put in a bit less than half the salt, then taste.
= true
> You can add a pinch at the end. Nobody has found a way to take one out.`,
  }),
  skill({
    id: 'life.do.heat', title: 'Heat, salt, and what went wrong', facts: 'brown salt own',
    idea: 'Food browns when its surface is hot and dry. Water gets in the way, so a wet or crowded pan steams, and what comes out is pale and soft. Heat the pan, dry the food, leave gaps. High heat isn’t just “faster”, either: it burns the outside while the middle’s still cold. Salt is easy to add and very hard to take out. As water boils away what’s left gets saltier, so taste near the end.',
    hint: 'Brown needs hot, dry and room. Salt gets stronger as water boils away.',
    example: `| What came out | Why
| Pale, soggy mushrooms | A cold, crowded pan
| Black pancakes, raw inside | Heat too high
| Stew too salty at the end | Salted to taste, then boiled down
> The first needs more heat and more room. The second needs less heat and more time.
> In the third the salt never changed. The water left.`,
    items: `
@wrong potatoes brown own
Roast potatoes came out soft and pale. Here’s what the cook did.
? Which line explains it?
- “I cut them all about the same size.” ~ That helps. They finish together.
= “I piled them up so they’d all fit on one tray.”
- “I let the oven get hot first.” ~ That helps. A hot start dries the outside.
- “I turned them over once.” ~ That helps the other side brown too.
> In a pile, the steam from one potato lands on the next. Two trays would have been crisp.
@predict mushrooms brown own
A whole bag of wet mushrooms goes into a small pan that’s barely warm.
? What happens over the next few minutes?
= They sit in a gray puddle
- They brown at the edges ~ Not with that much water in the pan.
- They stick and burn ~ That’s too much heat. This is too little.
< Water comes out of them faster than the pan can boil it off.
> Keep going and the water does cook away. Then they brown, late and a lot smaller.
@all tofu brown own
? You want crisp, brown tofu. Which of these help?
= Patting it dry with a towel
= Getting the pan hot first
= Leaving gaps between the pieces
- Putting a lid on ~ That traps the steam, and steam keeps things soft.
- Adding a splash of water ~ Then the pan spends its heat on the water.
> All the good ones do the same thing: they get water out of the way.
@choose pancakes own
Pancakes come out dark outside and wet in the middle.
? What’s the best change for the next one?
= Turn it down, and wait longer
- Turn it up, and flip sooner ~ The middle would get even less time.
- Leave the heat, and flip it more ~ The outside still cooks faster than the middle.
- Make them bigger, so they cook slower ~ The outside would still be dark by then.
> Heat needs time to reach the middle. With a gentler pan, the outside can wait for it.
@sure brown-first brown
? Browning onions in a hot pan before the broth goes in does something that boiling them in broth can’t.
= true
> Browning needs a hot, fairly dry surface. In broth it’s wet all the time, so the flavor has to be made first.
@wrong too-salty salt own
A soup came out too salty.
? Which fix doesn’t work?
= A raw potato, boiled in it and taken out
- More water, and more vegetables ~ That works. The same salt gets spread through more soup.
- Plain rice in the bowl with it ~ That works. Each spoonful has less salt in it.
- A squeeze of lemon at the end ~ The salt’s still there, but sour can hide some of it.
> A potato soaks up salty water, salt and water together. What’s left is exactly as salty.
@sure boil-down salt
? A sauce that tastes just right now will taste saltier once half of it has boiled away.
= true
> Water leaves as steam and the salt stays. So season when it’s nearly as thick as you want it.
@order season salt own
? A tomato sauce is thin and needs salt. Put these in order.
+ Let it bubble until it’s about as thick as you want
+ Taste it
+ Stir in a pinch of salt
+ Taste it again before adding more
> Salting first would mean guessing how much water is going to leave.
@all hold-back salt own
A recipe has store-bought broth, a lot of cheese and a teaspoon of salt.
? Why might you leave the salt until the end?
= The broth may be salty already
= The cheese may be salty already
= It’s easy to add some later
- Salt stops working if it’s cooked ~ It’s just as salty after an hour.
> Taste first. You might not need the teaspoon at all.
@wrong next-time own
| What you see | What to try next time
| Black outside, raw inside | Lower heat, for longer
| Pale and soggy | More room in the pan
| Burnt bits of garlic | Garlic in first, on high
| Mushy pasta | Taste one a minute earlier
? Which plan won’t help?
- Black outside, raw inside ~ Good plan. The middle needs time.
- Pale and soggy ~ Good plan. Steam needs somewhere to go.
= Burnt bits of garlic
- Mushy pasta ~ Good plan. The time on the box is only a guess for your pot.
> Small thin things burn first. Garlic goes in later, or on a gentler heat.
@choose dial own
At a friend’s house, “medium” is burning everything.
? What do you go by?
= How the food looks and sounds
- The number on the dial ~ Every stove’s 5 is a bit different. That’s the trouble here.
- The minutes in the recipe ~ Those were written for a different stove.
- The size of the biggest burner ~ Big or small, it can be turned down.
> A recipe can’t see your pan. You can hear it hiss and watch the edges.
@order sear brown own
? You want a good brown crust on a slice of cauliflower. Put these in order.
+ Dry it with a towel while the pan is still off
+ Heat the pan with a little oil in it
+ Lay it in, and leave it alone
+ Turn it once the underside is brown
> Moving it around keeps it from ever staying hot enough in one place.
@sure lid own
? Putting a lid on helps food in a pan go crisp.
= false
> The lid holds in steam. That’s good for cooking something through, and bad for a crust.`,
  }),
  skill({
    id: 'life.do.knife', title: 'Knives and hot oil', facts: 'knife pan-fire own',
    idea: 'A sharp knife is the safer one: it goes where you point it, while a dull one slips and has to be pushed. Put a damp towel under the board. Make one flat side first, so the food can’t roll. Curl the fingertips of the hand that’s holding. If a knife falls, step back and let it. If oil in a pan catches fire: lid on, heat off, never water. If it’s past the pan, get out, then call 911.',
    hint: 'Stop things from sliding, and keep fingertips curled. Burning oil: lid, heat off, no water. Past the pan: out, then 911.',
    example: `| Slides | The board. A damp towel holds it.
| Rolls | The carrot. A flat side holds it.
| Slips | A dull blade. A sharp one bites.
> Most of knife safety is stopping something from moving when you don’t expect it.`,
    items: `
@wrong setup knife own
Four people get ready to chop.
? Who’s most likely to get cut?
= “I’ll use the blunt one, so I can’t hurt myself.”
- “I’ll put a damp towel under the board.” ~ Good. It can’t slide now.
- “I’ll cut it in half first, so it sits flat.” ~ Good. It can’t roll now.
- “I’ll curl my fingers in and go slowly.” ~ Good. There’s nothing for the blade to reach.
> A blunt knife needs a hard push, and a hard push goes somewhere when it slips.
@order onion knife
? You’re slicing an onion. Put these in order.
+ Lay a damp towel down and set the board on it
+ Cut the onion in half
+ Put a half with its flat side down
+ Slice it, with your fingertips curled under
> Each step stops something from moving before the slicing starts.
@choose falling knife
A knife slides off the counter.
? What do you do?
= Step back and let it land
- Grab it by the handle ~ It’s turning as it falls. You can’t choose which end you get.
- Stop it with your foot ~ That puts your foot where the blade is going.
- Push it back with your arm ~ There’s no time to see which way it’s pointing.
> A chipped tile is a much better day than a cut hand.
@all left-out knife own
? Where could a knife hurt someone who doesn’t know it’s there?
= In a sink full of soapy water
= Loose in a drawer with the spoons
= Under a towel on the counter
- In a knife block ~ Only the handle shows, and that’s the part you reach for.
- On a magnetic strip on the wall ~ Everyone can see it there.
> Wash it right after you use it, dry it, and put it back where it lives.
@choose pass knife
Someone at the next board needs the knife you’re holding.
? What’s the safest way to give it to them?
= Set it down, and let them pick it up
- Hold out the handle, blade in your fist ~ If they pull, your hand is around the blade.
- Point it at them, handle in your hand ~ Then the first thing they meet is the tip.
- Slide it quickly across the counter ~ Now nobody’s holding it, and it’s moving.
> Only one person has it at any moment, and nobody’s near the sharp end.
@sure dull knife
? Someone who’s just learning is safer with a dull knife.
= false
> They’d have to push harder, and it slips more. Learn on a sharp one, slowly.
@predict water pan-fire
Oil in a pan has caught fire, and someone pours a glass of water on it.
? What happens?
= Burning oil jumps out of the pan
- It goes out, with a lot of smoke ~ That’s a paper fire. Oil doesn’t work like that.
- Nothing changes, since it’s so little ~ A little is enough to spread it.
< The fire spreads out of the pan and across the stove.
> Never water on burning oil. A lid takes away its air instead.
@all put-out pan-fire
A small fire has started in a pan of oil.
? Which of these help put it out?
= Sliding a lid or a baking sheet over it
= Turning off the burner
= Leaving the lid on until the pan is cool
- Carrying the pan outside ~ Moving it can spill burning oil on you and the floor.
- Throwing flour on it ~ Never flour, and never water.
> Slide the lid on, turn off the heat, and don’t peek. Lifting it lets the air back in.
@choose oven pan-fire
There are flames inside the oven.
? What’s the first thing to do?
= Keep the door shut and turn it off
- Open the door to let the smoke out ~ That feeds the fire air, and lets it reach you.
- Pull out the tray and put it in the sink ~ Now it’s in your hands, and it’s burning.
- Spray some water in through the gap ~ Opening it even a little gives the fire air.
> With the door shut, the fire uses up its air. Call 911 too, so someone can check the wall behind it.
@sure get-out pan-fire
? If the fire has spread past the pan, everyone leaves, and someone calls 911 from outside.
= true
> And nobody goes back in for anything. A lid is only for a fire that’s still in the pan.
@wrong habits knife own
? Which habit is asking for a cut?
= “I hold the bagel in my palm and cut toward it.”
- “I carry it by my side with the tip pointing down.” ~ That’s how to walk with one.
- “I stop cutting before I look up to talk.” ~ That’s the right order.
- “I wash it as soon as I’m done with it.” ~ Good. Nobody finds it by surprise.
> Your hand isn’t a board. Lay the bagel flat, or stand it up and hold the top.
@all flat-side knife own
? Which of these are worth giving a flat side before you slice them?
= A carrot
= A potato
= An onion
- A loaf of flat bread ~ It’s flat already, so it won’t roll.
- A handful of parsley ~ It’s a pile of leaves. It won’t roll anywhere.
> Anything round can turn under the blade. One cut and it sits still.`,
  }),
  skill({
    id: 'life.do.food-safe', title: 'Keeping food safe', facts: 'temps chill thaw clean chicken thermometer own',
    idea: 'Looks won’t tell you whether food is safe, so cooks go by numbers. Wash your hands with soap for 20 seconds. If you cook meat, keep it raw on its own board, and check the inside with a thermometer: 165°F for poultry, 160°F for ground meat, 145°F and a 3-minute rest for whole cuts. Leftovers go in the fridge within 2 hours, or 1 hour if it’s over 90°F out. They keep 3 to 4 days.',
    hint: 'Two hours out, or one in the heat. 165 for poultry, 160 for ground, 145 for whole cuts.',
    example: `| What | The number
| Chicken or turkey, whole or ground | 165°F
| Other ground meat | 160°F
| Steaks, chops, roasts | 145°F, then 3 minutes
| Fish | 145°F
| Leftovers, heated again | 165°F
> Ground meat is higher than a whole cut, since grinding mixes the outside all through it.
> These are the U.S. government’s numbers.`,
    make: {
      choose: [['fridge-by', (r) => {
        const from = r.pick([720, 750, 765, 780, 1080, 1095, 1110, 1140]), hot = r.pick([true, false]), what = r.pick(['A pot of rice and beans', 'A tray of samosas', 'A bowl of potato salad', 'A pan of noodles', 'A platter of dumplings']), where = hot ? `outside, where it’s ${r.pick([92, 95, 98])}°F` : `on the counter, in a room at ${r.pick([68, 70, 72, 74])}°F`
        const right = hot ? 60 : 120, wrong = (n: number) => (n === 60 ? 'That’s sooner than it has to be. In a cool room there are two hours.' : n === 120 ? 'Two hours is for a cooler place. Over 90°F it’s one.' : `That’s ${n / 60} hours. It’s been out too long by then.`)
        return {
          scene: { text: [`${what} is put out at ${clock(from)}, ${where}.`] }, ask: 'When does it need to be back in the fridge at the latest?',
          options: [60, 120, 180, 240].map((n) => (n === right ? good(clock(from + n)) : opt(clock(from + n), wrong(n)))),
          why: hot ? 'Over 90°F, food gets one hour out.' : 'At room temperature, food gets two hours out.',
        }
      }]],
      word: [['last-day', (r) => {
        const i = r.int(0, 6), what = r.pick(['soup', 'chili', 'curry', 'fried rice', 'stew']), on = DAYS[i], day = (n: number) => DAYS[(i + n) % 7]
        return {
          scene: { text: [`Leftover ${what} goes in the fridge on ${on}. Leftovers keep for 3 to 4 days, so the longest is 4 days after ${on}.`] }, ask: 'What’s the last day to eat it?', words: [day(4), day(4).slice(0, 3)],
          slips: [[day(3), 'That’s 3 days. It has one more.'], [day(5), 'That’s 5 days, one too many.'], [day(0), 'That’s the day it was made, or a whole week later.']],
          why: `${on} and 4 days is ${day(4)}. If you won’t get to it by then, freeze it.`,
        }
      }]],
    },
    items: `
@wrong inside temps
| Food | Inside, on the thermometer
| Chicken thighs | 165°F
| Beef burgers | 145°F
| Pork chop, then a rest | 145°F
| Salmon | 145°F
? Which one isn’t done yet?
- Chicken thighs ~ 165°F is right for poultry.
= Beef burgers
- Pork chop, then a rest ~ 145°F and 3 minutes is right for a whole cut.
- Salmon ~ 145°F is right for fish.
> Ground meat needs 160°F. What was on the outside is now all through it.
@all thaw thaw
? You need to thaw frozen meat. Which ways are safe?
= In the fridge overnight
= In a sealed bag in cold water, changed every half hour, then cooked right away
= In the microwave, then cooked right away
- On the counter while you’re out ~ The outside warms up for hours while the middle’s still ice.
> The fridge takes a day and some planning. Water and the microwave are for when you forgot, and then it goes straight into the pan.
@sure brown-burger thermometer
? If a burger is brown all the way through, it’s hot enough inside.
= false
> Color isn’t a safe sign. The thermometer is.
@wrong wash chicken
Four cooks open a pack of raw chicken.
? Who’s most likely to spread germs around the kitchen?
= “I’ll rinse it under the tap first.”
- “Straight from the pack to the pan.” ~ Fewer things touched, fewer things to wash.
- “It gets a board of its own.” ~ Good. Nothing else picks up the juice.
- “Soap for my hands before I touch the salt.” ~ Good. The salt gets used again tomorrow.
> Splashes land on the sink and whatever’s near it. Cooking to 165°F does what the rinse can’t.
@order one-board clean own
There’s one cutting board, and both salad and raw chicken to cut.
? Put these in order.
+ Cut the salad vegetables
+ Move the salad off the counter
+ Cut the chicken
+ Wash the board, the knife and your hands with soap
> Salad isn’t going to be cooked, so it goes first, while the board is clean.
@choose where-probe thermometer
? Where does the tip of the thermometer go in a roast?
= The thickest part, away from bone
- Just under the skin, where it’s brown ~ That gets hot long before the middle does.
- Right up against the bone ~ Bone doesn’t heat like the meat does, so the number’s off.
- The juice at the bottom of the tray ~ That tells you about the juice.
> The thickest part is the last to get hot. If that’s ready, so is the rest.
@sure cool-first chill
? Hot soup has to come all the way down to room temperature on the counter before it goes in the fridge.
= false
> Two hours is all it gets. Split it into shallow boxes, and it cools quickly in the fridge.
@predict pot chill own
Half a big pot of chili goes in the fridge as it is. The other half goes in, spread over three shallow boxes.
? Which cools down first?
= The shallow boxes
- The big pot ~ It’s deep, so the middle stays warm for hours.
- They cool at the same speed ~ The same food, but the pot’s middle is much farther from the cold.
< The boxes are cold while the middle of the pot is still warm.
> Warm is where germs grow fastest: between 40°F and 140°F.
@all numbers chill temps
? Which of these are right?
= Heat leftovers to 165°F
= Keep the fridge at 40°F or colder
= Keep the freezer at 0°F or colder
- Food’s fine to eat if it smells fine ~ Germs that make you sick don’t have to smell.
> Cold slows germs down, and real heat gets rid of most of them.
@wrong picnic chill own
It’s 95°F at the park. The food was put out at noon, and now it’s 1:30.
? Which one goes in the trash?
- A bag of pretzels ~ Dry, so nothing much grows on them.
- Whole apples ~ They were sitting out at the store too.
= Egg salad in a bowl
- A jar of peanut butter ~ It lives in the cupboard at home.
> Food that lives in the fridge gets one hour at that heat. It’s had an hour and a half.
@sure twenty clean
? Twenty seconds with soap is how long handwashing takes.
= true
> Before you handle food, after raw meat or eggs, and again when you’re done.`,
  }),
] }

