// Around the house: the wash, the breakers, a toilet that won't stop, and what's
// for a professional.

import { count, dollars, num, skill, usd, type Unit } from '../../plain/kit.ts'
import { placesOf } from '../help.ts'

const NAMES = ['Amara', 'Diego', 'Mei', 'Tomasz', 'Leila', 'Kofi', 'Ingrid', 'Ravi'] as const

export const HOME: Unit = { title: 'Around the house', skills: [
  skill({
    id: 'life.do.laundry', title: 'Labels and stains', facts: 'labels label-rule stains bleach own',
    idea: 'A clothing label is a row of small pictures. A tub is washing, a triangle is bleach, a square is drying, an iron is an iron, and a plain circle is dry cleaning. More dots mean more heat. Lines underneath mean go gentler. An X means don’t. With a stain, be quick, and keep heat away, since a dryer can set it for good. Blot it, work in some detergent, wash it, and look again before you dry.',
    hint: 'Dots are heat, lines are gentle, X is don’t. Check for the stain before the dryer.',
    example: `| Tub, one line under it | Wash on a gentler cycle
| Triangle with an X | No bleach
| Square with a circle and one dot | Dryer on low
| Iron with three dots | A hot iron is fine
> The shape says which machine. The dots and lines say how.`,
    items: `
@wrong symbols labels
| Picture on the label | Someone’s guess
| Tub of water | Washing
| Triangle | Drying
| Square with a circle in it | Dryer
| Iron with one dot | Cool iron
? Which guess is wrong?
- Tub of water ~ That’s washing.
= Triangle
- Square with a circle in it ~ That’s a tumble dryer.
- Iron with one dot ~ One dot is the lowest heat.
> A triangle is about bleach. An empty one means any bleach is fine.
@choose one-dot labels
A label has a square with a circle in it, and one dot inside.
? What’s it telling you?
= Dryer on low heat
- Dryer for one hour ~ Dots are about heat. The label doesn’t give a time.
- Dry this one by itself ~ It isn’t about how many things go in.
- Dryer on the hottest setting ~ That’s three dots.
> One dot is low, two is medium and three is high, for dryers and irons alike.
@all allowed labels
| Tub with one line under it
| Triangle with an X
| Square, circle, one dot
? That’s a shirt’s label. What’s fine to do with it?
= Wash it on a gentle cycle
= Tumble dry it on low
- Put bleach on a spot ~ The X on the triangle says no bleach.
- Tumble dry it on high ~ One dot is the lowest heat.
> Read the shape first, then what’s been added to it.
@order sauce stains
? Sauce lands on your shirt. Put these in order.
+ Scrape or blot off as much as you can
+ Work some liquid detergent into the spot
+ Wash it
+ Look for the spot before it goes near the dryer
> If it’s still there, do it again while the cloth is wet. Heat is what makes it stay.
@sure dryer-sets stains
? If a stain is still there after the wash, a hot dryer makes it harder to get out.
= true
> Let it hang, or treat it and wash it again. The dryer can wait.
@choose blood stains
There’s blood on a sleeve from a scraped elbow.
? What do you rinse it with?
= Cool water
- The hottest water it can take ~ Heat can set blood, milk and egg.
- Water with bleach and dish soap ~ Bleach never gets mixed with other cleaners.
- Nothing, until it’s dried ~ A fresh stain comes out far more easily.
> Blood, milk and egg are proteins. Heat fixes them in place, the way it does an egg in a pan.
@wrong mystery stains
There’s a spot on a jacket, and nobody knows what it is.
? Which plan could make it permanent?
= “I’ll start with very hot water.”
- “I’ll blot it now, and not rub hard.” ~ Good. Hard rubbing can spread it and wear the cloth.
- “I’ll try the cleaner on a hidden seam first.” ~ Good. Some cleaners take the color out too.
- “I’ll dry it on a line, not in the dryer, until I’m sure it’s gone.” ~ Good. No heat until then.
> If it’s milk, egg or blood, hot water sets it. Cool is safe for all of them.
@sure mix bleach
? Bleach and another cleaner are fine to mix, as long as a window’s open.
= false
> Mixed, they can give off a gas that’s dangerous to breathe. One cleaner at a time, window or not.
@all against label-rule own
A label says: machine wash cold, only non-chlorine bleach, tumble dry low, cool iron.
? Which of these go against it?
= A hot wash, since it’s really dirty
= Chlorine bleach on the collar
= The dryer on high, since you’re late
- Not ironing it at all ~ It says how to iron it if you do. You don’t have to.
> Cold, low and cool: this one can’t take heat.
@sure no-temperature label-rule
? In the U.S., if a label says “machine wash” and no temperature, hot water won’t harm it.
= true
> The label has to warn you if hot water would do damage. No warning means it’s fine.
@wrong wool own
? Which load will somebody be sorry about?
= A hand-wash wool sweater with the towels, on hot
- Towels and socks, on hot ~ Cotton can take it.
- Dark jeans with dark shirts, on cold ~ If color comes out, it lands on more dark things.
- T-shirts turned inside out, on warm ~ That’s easy on whatever’s printed on them.
> Its label said by hand, and that’s for a reason. Wool that’s been hot and tumbled can shrink a lot.
@order load own
? You’re doing a week of wash. Put these in order.
+ Read the labels of anything you’re not sure about
+ Make piles that want the same kind of wash
+ Set the machine for one of the piles
+ Check for spots before that pile goes in the dryer
> Sorting by what each thing can take is most of the work. The machine does the rest.`,
  }),
  skill({
    id: 'life.do.power', title: 'Breakers and the electric meter', facts: 'breaker panel overload circuit kwh own',
    idea: 'A breaker is a switch that turns itself off when a circuit carries too much. If the panel’s dry, cool and quiet, unplug what was on that circuit, then push the switch all the way off, and on. If it trips again, or the panel’s wet, hot, buzzing or smells burnt, leave it for an electrician. Electricity is sold by the kilowatt-hour, or kWh: watts times hours, divided by 1,000. The meter only counts up, so subtract the old reading.',
    hint: 'All the way off, then on, once. kWh = watts × hours ÷ 1,000.',
    example: `| Space heater | 1,500 watts
| On for | 4 hours
| Energy | 1,500 × 4 ÷ 1,000 = 6 kWh
| At 20 cents each | $1.20
> Things that make heat use far more than things that make light or sound.
> 1,500 watts is most of what an ordinary bedroom circuit can carry.
> If anything electric smells burnt or smokes, that isn’t a reset. Get out and call 911.`,
    make: {
      number: [
        ['reading', (r) => {
          const from = r.int(1200, 9400) * 10 + r.int(0, 9), used = r.int(28, 94) * 10 + r.int(1, 9), to = from + used
          return {
            scene: { rows: [['Last month', `${num(from)} kWh`], ['Today', `${num(to)} kWh`]] }, ask: 'How many kWh were used in between?', num: count(used, 'kWh'),
            slips: [[to, 'That’s everything since the meter was put in. Take last month’s off.']], why: `${num(to)} − ${num(from)} = ${num(used)}.`, look: 'The meter never goes back to zero. How much did it go up?',
          }
        }],
        ['bill', (r) => {
          const used = r.int(30, 90) * 10, c = r.pick([12, 14, 15, 16, 18, 20, 25])
          return {
            scene: { rows: [['Used', `${used} kWh`], ['Price', `${c} cents per kWh`]] }, ask: 'What does the electricity itself cost, in dollars?', num: dollars(used * c / 100),
            slips: [[used * c, 'That’s in cents. Divide by 100.']], why: `${used} × ${c} = ${num(used * c)} cents, which is ${usd(used * c / 100)}.`,
          }
        }],
        ['energy', (r) => {
          const [what, w] = r.pick([['A space heater', 1500], ['A hair dryer', 1600], ['A window fan', 50], ['A game console', 200], ['An air conditioner', 1000], ['A bright lamp', 100], ['A toaster oven', 1200]] as const)
          const h = r.pick([2, 3, 4, 5, 6, 8, 10, 20].filter((x) => placesOf(w * x / 1000) < 2 && (w < 1200 || x < 6))), right = w * h / 1000
          return {
            scene: { text: [`${what} uses ${num(w)} watts and runs for ${h} hours in all.`] }, ask: 'How many kWh is that?', num: count(right, 'kWh', placesOf(right)),
            slips: [[w * h, 'That’s watt-hours. A kilowatt-hour is 1,000 of them.'], ...(placesOf(w / 1000) <= placesOf(right) ? [[w / 1000, 'That’s one hour of it. Multiply by the hours.'] as const] : [])], why: `${num(w)} × ${h} = ${num(w * h)}, and ÷ 1,000 is ${num(right)}.`,
          }
        }],
      ],
    },
    items: `
@order reset breaker panel
Half the outlets in the kitchen just went dead. The panel’s dry and cool, nothing smells burnt, and you’ve found the switch that’s out of line with the others. Put the fix in order.
? What comes first?
+ Turn off and unplug what was running there
+ Push the switch all the way to off
+ Push it to on
+ If it trips again, leave it off and call an electrician
> A tripped switch often sits in the middle. It has to go fully off before it’ll stay on. If the panel’s wet, hot, buzzing or smells burnt, don’t touch it. Get an adult and an electrician.
@choose again breaker
You reset a breaker with nothing plugged in, and it trips again right away.
? What now?
= Leave it off, and get an electrician
- Hold it in the “on” position ~ It’s turning off for a reason. Holding it takes the safety away.
- Put in a breaker that allows more ~ Then the wires could overheat before it trips.
- Keep trying every few minutes ~ Each try sends power into whatever’s wrong.
> With nothing plugged in, too many gadgets can’t be the cause. It could be the wiring.
@all signs overload
? Which of these are signs that a circuit or outlet is in trouble?
= A warm outlet cover
= A burning smell with nothing cooking
= Lights that keep flickering or dimming
= Buzzing from an outlet
- A bulb that burned out after two years ~ Bulbs wear out. That’s not the wiring.
> Heat, smell, flicker and buzz. Stop using it and tell someone. If you smell burning or see smoke, get out and call 911.
@sure strip overload
? Plugging a power strip into an outlet lets that outlet give more power.
= false
> It gives you more places to plug in. The wire in the wall can carry just as much as before.
@sure middle breaker
? A breaker that’s tripped can be sitting in the middle, neither on nor off.
= true
> That’s how you spot it. Look for the one that’s out of line.
@wrong breakfast overload own
Four plans for one kitchen outlet.
? Which is most likely to trip the breaker?
- “Charge two phones there.” ~ Phones use very little.
- “Run the radio while I cook.” ~ That’s a few watts.
- “Unplug the toaster, then plug in the kettle.” ~ One thing that makes heat at a time. That’s the way.
= “Toaster, kettle and microwave, all at once.”
> Things that make heat want an outlet to themselves, one at a time.
@predict dryer overload circuit
A space heater is running in a bedroom. Someone plugs in a hair dryer on the same circuit.
? What’s likely to happen?
= All of that circuit goes off
- Only the hair dryer goes off ~ The breaker is for the whole circuit, not one plug.
- The bill goes up, and that’s all ~ It would, if the circuit could carry both.
< The breaker trips, and the lights in there go with it.
> About 1,500 watts each is 3,000 in all. An ordinary bedroom circuit carries about 1,800.
@wrong sums kwh own
| Thing | Someone’s math
| 1,000 watts for 3 hours | 3 kWh
| 1,500 watts for 2 hours | 3 kWh
| 100 watts for 24 hours | 24 kWh
| 50 watts for 10 hours | 0.5 kWh
? Which line is off?
- 1,000 watts for 3 hours ~ 3,000 ÷ 1,000 is 3.
- 1,500 watts for 2 hours ~ 3,000 ÷ 1,000 is 3.
= 100 watts for 24 hours
- 50 watts for 10 hours ~ 500 ÷ 1,000 is 0.5.
> 100 × 24 = 2,400, and ÷ 1,000 is 2.4 kWh.
@sure wet-panel panel
? The basement has flooded and the power’s still on. It’s fine to wade over and switch it off, since the panel’s up on the wall.
= false
> The water could be carrying electricity, so nobody steps into it. Stay upstairs, and have an electrician turn it off.`,
  }),
  skill({
    id: 'life.do.water', title: 'A running toilet, and finding a leak', facts: 'toilet water-meter main-valve panel own',
    idea: 'A toilet that won’t stop running usually has one of two problems. Lift the lid and look. If water’s spilling into the tube in the middle, it’s set too high. If it isn’t, put a few drops of food coloring in the tank and wait ten minutes. Color in the bowl means the rubber flap at the bottom is leaking. For any repair, close the valve by the toilet first. And know where the main one is.',
    hint: 'Water going into the tube: it’s set too high. If not, and color reaches the bowl: the flap leaks.',
    example: `| 8:00, meter | 5,210.0 gallons
| Nobody uses any water |
| 10:00, meter | 5,214.0 gallons
> The meter moved with every tap off, so there’s a leak.
> 4 gallons in 2 hours is 48 gallons a day.`,
    make: {
      number: [
        ['per-day', (r) => {
          const from = r.int(1000, 9800), lost = r.int(2, 9), to = from + lost
          return {
            scene: { text: ['Everything’s off for two hours.'], rows: [['Meter at the start', `${num(from)} gallons`], ['Two hours later', `${num(to)} gallons`]] }, ask: 'At that rate, how many gallons leak out in a day?', num: count(lost * 12, 'gallons'),
            slips: [[lost, 'That’s two hours’ worth. A day has twelve of those.'], [lost * 24, 'That’s as if it were lost every hour. It took two.']], why: `${lost} gallons in 2 hours, and 12 times that in 24: ${lost * 12}.`, look: 'How many two-hour stretches are there in a day?',
          }
        }],
        ['month', (r) => {
          const who = r.pick(NAMES), a = r.pick([20, 30, 40, 50, 60, 80]), c = r.pick([1, 2])
          return {
            scene: { text: [`${who}’s toilet leaks ${a} gallons a day. Water and sewer together cost ${c} cent${c > 1 ? 's' : ''} a gallon.`] }, ask: 'What does the leak cost in a 30-day month, in dollars?', num: dollars(a * 30 * c / 100),
            slips: [[a * 30 * c, 'That’s in cents. Divide by 100.'], ...(a * 30 * c / 100 !== a * 30 && c > 1 ? [[a * 30, 'That’s the gallons. Now the price.'] as const] : [])], why: `${a} × 30 = ${num(a * 30)} gallons. At ${c} cent${c > 1 ? 's' : ''} each that’s ${usd(a * 30 * c / 100)}.`,
          }
        }],
      ],
    },
    items: `
@order dye toilet
? You think a toilet is leaking without a sound. Put the test in order.
+ Lift the lid off the tank
+ Put a few drops of food coloring in the tank
+ Wait ten minutes or so without flushing
+ Look for color in the bowl
> Then flush, so the color doesn’t stain the tank.
@choose colored toilet
The water in the tank stays well below the tube in the middle. You add blue, and ten minutes later, with no flush, the bowl is blue.
? What does that tell you?
= The flap isn’t sealing
- The handle has to be replaced ~ Nobody touched it, and water still got through.
- The pipe to the street is blocked ~ Then the bowl would fill up and stay full.
- The valve by the floor is closed ~ Then the tank wouldn’t have filled again.
> Without a flush, water gets to the bowl past the flap or over the top of the tube. It isn’t reaching the tube.
@choose too-high toilet
The toilet runs all day. You lift the lid, and water is spilling into the tube in the middle of the tank.
? What’s the fix?
= Lower the float
- Replace the flap at the bottom ~ A leak there lowers the water. This is too high.
- Open the valve by the floor more ~ It would fill faster, to the same height.
- Shorten the chain ~ That’s for a handle that won’t flush, or one that holds the flap up.
> The float decides how high it fills. The water wants to stop an inch or so under the top of the tube.
@all before toilet
? You’re about to change a worn-out flap. Which of these are part of doing it right?
= Close the valve by the toilet
= Flush, so the tank empties
= Take the old one along to the store, to match it
- Turn off the electricity ~ There isn’t any in there.
- Pour in some drain cleaner ~ It’s the tank. There’s no drain to clear.
> A flap costs a few dollars. It’s a good first repair, since the worst that can happen is a wet floor.
@wrong spoiled water-meter own
You’re using the water meter to look for a leak.
? Which step spoils the test?
- Write down the reading ~ You need something to compare with.
= Run the dishwasher while you wait
- Wait two hours ~ Long enough for a small leak to show.
- Read the meter again ~ That’s the answer.
> The meter counts all water, wanted or not. For two hours, nobody can use any.
@sure moved water-meter
? If no one used water for two hours and the meter still moved, water is probably leaking somewhere.
= true
> The toilets are a good first place to look, since they can leak without a sound.
@predict handle toilet
A toilet keeps running until somebody jiggles the handle.
? What’s most likely going on in the tank?
= The flap isn’t dropping all the way shut
- The tank has a crack in it ~ Then water would be on the floor, handle or no handle.
- There’s too much water coming in ~ Jiggling the handle wouldn’t change that.
< The chain’s caught or too short, or the handle’s loose, and the flap hangs open a little.
> The jiggle lets it fall. Fix the chain or the handle, and no one has to jiggle it.
@sure clockwise main-valve toilet
? A round valve handle closes when you turn it clockwise.
= true
> Righty-tighty works for water too. A lever closes with a quarter turn instead.
@order burst main-valve panel own
? Water is spraying from under the kitchen sink. Put these in order.
+ Close the small valve under the sink
+ If it’s still coming, close the main valve for the home
+ Open a faucet to check that the water has stopped
+ Call a plumber
> Stop it close by if you can. If the water’s near an outlet or anything plugged in, stay out of it and go straight to the main valve.
@all main main-valve
? You’re looking for the main water valve in a new home. Which are good places to try?
= Where the pipe comes into the basement
= Near the water heater
= Under the kitchen sink
- Behind the toilet ~ That one only turns off the toilet.
- In the electric panel ~ That’s where the breakers are.
> It takes five minutes on a dry day. On a wet one, it’s the only thing you want to know.`,
  }),
  skill({
    id: 'life.do.tools', title: 'The right tool, and what’s never yours to open', facts: 'tools gas co microwave dig breaker wires own',
    idea: 'A tool that nearly fits does damage. A screwdriver has to fill the slot, and a nut wants a wrench, since pliers slip and round off its corners. Right tightens, left loosens, almost always. And some things aren’t yours to open, whatever the video says: a gas pipe, the inside of the electric panel, the case of a microwave. If you smell gas, touch no switches. Go outside, get well away, then call.',
    hint: 'Use what fits. Gas, the electric panel and the inside of a microwave are for a professional.',
    example: `| Loose cabinet handle | A screwdriver that fits
| Dripping faucet | Close its valve, then a wrench
| Rotten-egg smell | Out, away, then call 911
| Dead microwave | Leave its case closed
> The first two can go wrong for the price of a new part. The others can’t be undone.`,
    items: `
@wrong jobs tools own
| Job | Tool
| Pull out a bent nail | The claw of a hammer
| Tighten a six-sided nut | A wrench
| Hold two glued boards | A clamp
| Tap a wooden joint shut | A steel hammer
? Which tool is wrong for its job?
- Pull out a bent nail ~ That’s what the claw is for. A scrap of wood under it saves the wall.
- Tighten a six-sided nut ~ A wrench holds the flat sides.
- Hold two glued boards ~ A clamp can wait all night. Your hands can’t.
= Tap a wooden joint shut
> A rubber mallet does it without the dents. A steel hammer is for nails.
@predict small-driver tools own
Someone uses a screwdriver that’s one size too small, and pushes hard.
? What happens to the screw?
= The slot gets chewed up
- It goes in, just more slowly ~ For a turn or two, maybe. Then the tip starts to slip.
- It snaps in half ~ The tip slips long before that much force gets to the screw.
< The tip slips out and spins, and takes some metal with it.
> Once the slot’s gone, nothing can grip it. Find the driver that fills it first.
@order gas-smell gas
? The kitchen smells of rotten eggs, and nothing’s cooking. Put these in order.
+ Leave right away and take everyone along, touching no switches
+ Get well away from the building
+ Call 911
+ Wait until they say it’s safe before going back
> Gas has that smell added so you’ll notice it. A light switch or a phone can make a spark, so both wait until you’re away.
@choose phone gas
You smell gas indoors, and your phone’s in your hand.
? What do you do with it?
= Take it outside, then call
- Call right there, to save time ~ A phone can make a spark. A few steps are worth it.
- Use its light to find the leak ~ Finding it is the gas company’s job, from outside.
- Search what gas smells like ~ If you’re wondering, you’re out the door already.
> Out first, then call. They come at any hour, and nobody minds a false alarm.
@all professional gas microwave breaker own
? Which of these are for a professional?
= A gas pipe that needs moving
= The inside of a microwave
= A breaker that keeps tripping with nothing plugged in
- A new flap in the toilet ~ With its valve closed, that’s only water.
- A loose cabinet handle ~ A screwdriver and a minute.
> Water and wood forgive a beginner. Gas and electricity may not.
@sure unplugged microwave
? Once a microwave’s been unplugged, it’s safe to open its case and fix it.
= false
> Parts inside can hurt someone badly even with the plug out. If it’s dead, get it repaired or replaced.
@choose alarm co
The carbon monoxide alarm goes off. Nothing smells, and everyone feels fine.
? What do you do?
= Go outside and call 911
- Open a window and wait a bit ~ It may still be filling the house, and you can’t tell.
- Take out the battery ~ The alarm is the only thing in the house that can notice it.
- Check the stove first ~ Someone will, with a meter, once you’re all outside.
> It has no color and no smell. So “nothing smells” is just what it’s like.
@all tree dig
? You’re about to plant a small tree in the yard. What comes before the shovel?
= Contact 811 a few business days ahead
= Wait until the buried lines have been marked
- Ask the neighbors where their pipes run ~ They can guess. The utility companies have maps.
- Plan to dig only a foot down ~ Some lines are only inches under the grass.
> 811 is free in the U.S., and it’s for small jobs too. Shovels hit a lot of lines.
@sure right-turn tools
? Turning an ordinary screw clockwise tightens it.
= true
> Righty-tighty, lefty-loosey. A few special threads go the other way, and they’re rare.
@wrong nut tools own
A nut won’t come loose.
? Which idea will make things worse?
- “A wrench with a longer handle.” ~ That gives you more push for the same effort.
= “Grab it with pliers and squeeze harder.”
- “A few drops of penetrating oil, and wait.” ~ That’s made for rusty ones.
- “Check that I’m turning it left.” ~ Worth a look. From underneath, it’s easy to get backward.
> Pliers slip and round off the corners. After that a wrench can’t hold it either.
@order hook wires own
? You’re putting up a shelf with two brackets. Put these in order.
+ Hold it up and mark one hole
+ Use a level to mark where the other goes
+ Make the holes
+ Put in the screws
> Measuring is free, and holes aren’t. Don’t drill straight above or below an outlet or a switch, since wires often run there.
@sure relight gas
? After the gas has been shut off for a safety problem, it’s fine to turn it back on once the smell’s gone.
= false
> Turning it back on is the gas company’s job. They check for the leak before they do it.`,
  }),
] }
