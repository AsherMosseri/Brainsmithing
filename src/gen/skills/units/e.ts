// Getting around: a map and a timetable, the clocks of other places, and a flat
// tire, to understand before anyone has to change one.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { clock, placesOf, spell } from '../help.ts'

/** Hours from Eastern time, west to east, and minutes in the air to New York: a bit more the other way. All four change their clocks on the same days. */
const US = [['Los Angeles', -3, [300, 330]], ['Denver', -2, [210, 240]], ['Chicago', -1, [120, 150]], ['New York', 0, [0]]] as const
/** Hours ahead of UTC, the same all year. */
const WORLD = [['Tokyo', 9], ['Manila', 8], ['Nairobi', 3], ['Lagos', 1], ['Accra', 0], ['Bogotá', -5]] as const
const sign = (n: number): string => (n === 0 ? 'UTC' : `UTC${n > 0 ? '+' : '−'}${Math.abs(n)}`)
const STREETS = ['Oak Street', 'Mill Road', 'the library', 'Fifth Avenue', 'the river bridge'] as const

export const AROUND: Unit = { title: 'Getting around', skills: [
  skill({
    id: 'life.do.route', title: 'A map and a timetable', facts: 'map timetable own',
    idea: 'A map’s scale turns inches into miles. Measure, then multiply. On a trail map, lines close together mean steep, so the short way isn’t always the quick one. In a timetable, find your stop, then follow one bus along its line to where you’re going. Plan a trip backward. Start from when you have to be there, find the last bus that makes it, and take the one before if being late would hurt.',
    hint: 'Inches × scale is distance. For a trip, start at the end and work back.',
    example: `| Be at work | 9:00
| Walk from the stop | 6 minutes, so off the bus by 8:54
| Bus gets there | 8:31, 8:46 or 9:01
| So take | The one that gets there at 8:46
> 9:01 is only a minute after nine, and still seven minutes too late.
> If it’s your first day, take the 8:31.`,
    make: {
      number: [
        ['scale', (r) => {
          const per = r.pick([0.5, 2, 3, 5, 10, 20]), inches = r.pick([1.5, 2, 2.5, 3, 3.5, 4, 6].filter((x) => x !== per && placesOf(x * per) < 2)), right = inches * per
          return {
            scene: { text: [`On a map, 1 inch is ${per === 0.5 ? 'half a mile' : `${per} miles`}. Two towns are ${num(inches)} inches apart along the road.`] }, ask: 'How many miles is that?', num: count(right, 'miles', placesOf(right)),
            slips: ([[inches / per, 'That’s divided. Every inch is that many miles, so multiply.'], [inches + per, 'That’s added. Every inch is that many miles, so multiply.']] as const).filter(([x]) => Number.isInteger(Math.round(x * 1e6) / 1e4)),
            why: `${num(inches)} × ${num(per)} = ${num(right)}.`,
          }
        }],
        ['walk', (r) => {
          const per = r.pick([15, 16, 18, 20, 24]), half = r.pick([1, 2, 3, 4, 5, 6]), miles = half / 2, right = miles * per
          return {
            scene: { text: [`The map says it’s ${num(miles)} mile${miles > 1 ? 's' : ''} to the station. You walk a mile in ${per} minutes.`] }, ask: 'How many minutes is the walk?', num: count(right, 'minutes', placesOf(right)),
            slips: [[per, 'That’s for one whole mile.'], ...(Number.isInteger(per / miles) ? [[per / miles, 'That’s divided. Each mile takes that long, so multiply.'] as const] : [])], why: `${num(miles)} × ${per} = ${num(right)}.`,
          }
        }],
      ],
      wrong: [['last-bus', (r) => {
        const walk = r.pick([4, 5, 6, 8, 10]), every = r.pick([12, 15, 20]), rides = r.pick([14, 18, 23, 27]), due = r.pick([480, 510, 540, 600, 1020, 1080]), last = due - walk - r.int(0, 6), at = r.int(1, 3)
        const buses = Array.from({ length: 5 }, (_, i) => last + (i - at) * every), from = r.pick(STREETS)
        return {
          scene: { text: [`You have to be there at ${clock(due)}. It’s ${walk === 8 ? 'an' : 'a'} ${walk}-minute walk from the stop where you get off.`], rows: [[`Leaves ${from}`, 'Gets there'], ...buses.map((b) => [clock(b - rides), clock(b)])] },
          ask: `What’s the latest bus you can take from ${from}?`,
          options: buses.map((b) => (b === last ? good(clock(b - rides)) : opt(clock(b - rides), b < last ? 'That one works. There’s a later one that does too.' : b <= due ? `It gets in by ${clock(due)}, and then you still have to walk.` : `It gets in at ${clock(b)}. That’s after ${clock(due)}.`))),
          why: `Take ${walk} minutes off ${clock(due)}, and you have to be off the bus by ${clock(due - walk)}.`,
        }
      }]],
    },
    items: `
@sure close-lines map
? On a trail map, height lines packed close together mean the ground is steep.
= true
> Each line is one height. Close together, you gain a lot of height in a few steps.
@choose two-trails map own
Two trails go to the same lake. One is a mile, straight across many lines packed close together. The other’s a mile and a half, and hardly crosses any.
? What does the map tell you?
= The longer one is a lot flatter
- The shorter one must be quicker ~ Straight up can take longer than half a mile more on the flat.
- They’re the same, since they end at one lake ~ They end at the same height. The way there differs.
- The longer one goes over a mountain ~ Then it would cross a lot of lines.
> Count the lines each one crosses. That’s the climbing.
@wrong scale-notes map
| Scale | Someone’s note
| 1:24,000 | 1 inch is 24,000 inches
| 1:24,000 | 1 inch is 2,000 feet
| 1:63,360 | 1 inch is 1 mile
| 1:250,000 | Shows the most detail
? Which note is wrong?
- 1 inch is 24,000 inches ~ That’s just what 1:24,000 means.
- 1 inch is 2,000 feet ~ 24,000 inches ÷ 12 is 2,000 feet.
- 1 inch is 1 mile ~ A mile has 63,360 inches in it.
= Shows the most detail
> There, an inch covers about four miles, so small things get left out. The 1:24,000 map can show a fence.
@all blank timetable
A timetable has times in most boxes, and one box with nothing in it.
? What could that tell you?
= That trip doesn’t stop there
- That trip isn’t running at all ~ Then its whole line would be missing.
- The bus gets there at any time ~ A blank isn’t a time.
- The bus waits there until it’s full ~ Buses go by the clock.
> So standing at that stop at that hour gets you nowhere. Check the line before you go out.
@order backward own timetable
You need to be at an interview at 2:00, by bus. Put your planning in order.
? What comes first?
+ Take the walk at the far end off 2:00
+ Find the last bus that gets in by then
+ Choose the one before it, to be safe
+ Work out when to leave home for that one
> Going forward you’d ask “when’s the next bus?” Going backward you ask the question that matters.
@wrong which-day timetable own
Four people miss the same bus.
? Whose mistake was in reading the timetable?
- “My shoelace broke.” ~ Bad luck. Nothing to do with the table.
- “The bus came early.” ~ That can happen. Being at the stop a few minutes ahead helps.
- “I stopped to talk.” ~ The table was fine.
= “I read the weekday times, and it’s Saturday.”
> Most timetables have a page for weekdays and others for weekends. Check the day, then the direction, then the time.
@predict compass map own
You hold a compass in the same hand as a steel pocketknife, and read it.
? What happens to the needle?
= It points a bit off
- Nothing, since it knows where north is ~ It only knows which way it’s being pulled.
- It stops moving ~ It still swings. It just settles in the wrong place.
< The steel pulls on it, so it points a little away from north.
> The same goes for cars, belt buckles and power lines. Step away, then read it.
@sure more-ground map
? A map of a whole state shows more detail than a map of one town on the same size of paper.
= false
> It has to fit far more ground on the same page, so most of it gets left out.`,
  }),
  skill({
    id: 'life.do.time-zone', title: 'What time is it there?', facts: 'us-zones world-zones own',
    idea: 'East is later. When it’s 9:00 in Los Angeles it’s 10:00 in Denver, 11:00 in Chicago and noon in New York. Going east you add, and going west you subtract. Around the world, places are written as hours from UTC: Tokyo is UTC+9, Bogotá is UTC−5. Take one from the other, then check whether you’ve crossed midnight, since the day changes too. Most of the U.S. moves its clocks in March and November. Many countries never do.',
    hint: 'East is later, so add. Then check if you crossed midnight.',
    example: `| Bogotá | UTC−5
| Nairobi | UTC+3
| From −5 up to +3 | 8 hours
| 6:00 PM Monday in Bogotá | 2:00 AM Tuesday in Nairobi
> Nairobi is ahead, so add 8 hours.
> 6:00 PM and 8 hours goes past midnight, so it’s already Tuesday there.`,
    make: {
      number: [
        ['gap', (r) => {
          const pair = r.shuffle(WORLD), [a, b] = pair[0][1] > pair[1][1] ? [pair[0], pair[1]] : [pair[1], pair[0]], right = a[1] - b[1]
          return {
            scene: { rows: [[a[0], sign(a[1])], [b[0], sign(b[1])]] }, ask: `How many hours is ${a[0]} ahead of ${b[0]}?`, num: count(right, 'hours'),
            slips: b[1] < 0 ? [[Math.abs(a[1] + b[1]), 'One of them is behind UTC, so the two add up.']] : [[a[1] + b[1], 'They’re both ahead of UTC, so take one from the other.']],
            why: b[1] < 0 ? `${a[0]} is ${a[1]} ahead of UTC and ${b[0]} is ${-b[1]} behind: ${a[1]} + ${-b[1]} = ${right}.` : `${a[1]} − ${b[1]} = ${right}.`, look: 'Picture a line with UTC at zero. How far apart are the two?',
          }
        }],
        ['flight', (r) => {
          const west = r.pick(US.slice(0, 3)), east = r.pick([true, false]), air = r.pick(west[2]) + (east ? 0 : 30), leave = r.pick([420, 480, 540, 600, 780]), gap = -west[1] * 60, land = leave + air + (east ? gap : -gap), [from, to] = east ? [west[0], 'New York'] : ['New York', west[0]]
          return {
            scene: { rows: [[`Leaves ${from}`, clock(leave)], [`Lands in ${to}`, clock(land)], ['New York', `${-west[1]} hour${west[1] < -1 ? 's' : ''} ahead of ${west[0]}`]] }, ask: 'Each time is by the local clock. How many hours is the flight?', num: count(air / 60, 'hours', placesOf(air / 60)),
            slips: land > leave ? [[(land - leave) / 60, 'That takes one clock from the other as if they agreed.']] : [],
            why: `When it’s ${clock(leave)} in ${from}, it’s ${clock(leave + (east ? gap : -gap))} in ${to}. From then to ${clock(land)} is ${spell(air)}.`, look: `What time is it in ${to} when the plane leaves?`,
          }
        }],
      ],
      choose: [['us', (r) => {
        const i = r.int(0, 3), j = r.pick([0, 1, 2, 3].filter((x) => x !== i)), a = US[i], b = US[j], now = 720 + a[1] * 60, t = r.pick([600, 630, 660, 780, 825, 900, 960, 1035].filter((x) => x > now)), d = b[1] - a[1], at = t + d * 60, others = [t - d * 60, t, at + (d > 0 ? 60 : -60)]
        return {
          scene: { rows: [['Los Angeles', '9:00 AM'], ['Denver', '10:00 AM'], ['Chicago', '11:00 AM'], ['New York', '12:00 PM']], text: ['These clocks all show the same moment.'] }, ask: `Later on, it’s ${clock(t)} in ${a[0]}. What time is it in ${b[0]}?`,
          options: [good(clock(at)), opt(clock(others[0]), `That’s the wrong way. ${b[0]} is ${d > 0 ? 'east, so later' : 'west, so earlier'}.`), opt(clock(others[1]), `That’s the time in ${a[0]}.`), opt(clock(others[2]), `One hour too many. They’re ${Math.abs(d)} apart.`)],
          why: `${b[0]} is ${Math.abs(d)} hour${Math.abs(d) > 1 ? 's' : ''} ${d > 0 ? 'ahead' : 'behind'}: ${clock(t)} and ${clock(at)}.`,
        }
      }]],
    },
    items: `
@order west-east us-zones
? One moment, four clocks. Put these from the earliest time to the latest.
+ Los Angeles
+ Denver
+ Chicago
+ New York
> The sun gets to the east first, so its clocks are further along.
@sure arizona us-zones
? Everywhere in the U.S. moves its clocks in March and November.
= false
> Hawaii and most of Arizona don’t. So for part of the year Phoenix matches Denver, and for the rest it matches Los Angeles.
@sure half world-zones
? All the world’s time zones are a whole number of hours apart.
= false
> India is UTC+5:30, and Nepal is UTC+5:45. A call to Delhi starts at a funny minute.
@wrong invite own
You’re in Chicago, setting up a call with someone in Denver.
? Which message can’t be misread?
- “Let’s talk at 3 tomorrow.” ~ Whose 3?
- “Three o’clock, my time.” ~ Better. Now they have to know where you are.
- “Tomorrow afternoon, around 3 or 4.” ~ Now there are two times and two places.
= “3:00 your time, which is 4:00 mine.”
> Both clocks in one line. If one’s wrong, the other person can see it.
@predict spring us-zones own
You go to bed at 11:00 PM on the night the clocks go forward, and your alarm rings at 7:00 AM.
? How long was the night?
= 7 hours
- 8 hours ~ On the clock it’s eight. One of them never happened.
- 9 hours ~ That’s the night in November, when they go back.
< At 2:00 the clock goes straight to 3:00.
> Phones change by themselves. The oven doesn’t.
@all no-change us-zones world-zones
? Which of these places keep the same time all year?
= Tokyo
= Honolulu
= Nairobi
- Chicago ~ It changes in March and in November.
- New York ~ It changes in March and in November.
> So the gap between New York and Tokyo isn’t the same in July as in January.
@wrong online own
It’s an online contest. The page says: “Closes Friday, 11:59 PM UTC.” You’re in New York, which is behind UTC.
? Who’s got the right idea?
- “I have until midnight on Friday.” ~ That’s midnight in New York. It closes hours before.
= “It closes Friday evening here.”
- “I have until Saturday morning.” ~ That’s the wrong way. UTC gets to midnight first.
- “UTC just means my local time.” ~ It’s one clock for everyone, and it’s ahead of yours.
> New York is 4 or 5 hours behind. So it’s 6:59 or 7:59 PM there.
@all same-day world-zones own
It’s 8:00 PM on Monday in Bogotá, which is UTC−5.
? Where is it already Tuesday?
= Accra, UTC
= Lagos, UTC+1
= Tokyo, UTC+9
- Lima, UTC−5 ~ The same as Bogotá, so still Monday evening.
> In Accra it’s 1:00 AM. Anywhere further east is later still.`,
  }),
  skill({
    id: 'life.do.flat', title: 'A flat tire, understood', facts: 'car-tire bike-tire pressure own',
    idea: 'A flat has a cause, so find it before you fix it. On a bike, feel around the inside of the tire and take out what did it, or the new tube goes flat too. On a car, set the parking brake and block a wheel first. Loosen the nuts while the tire’s on the ground, then lift. No part of you ever goes under a car on a jack. The small spare is only for getting to a shop.',
    hint: 'Find the cause. On a car: brake on, a wheel blocked, loosen on the ground, and never go under.',
    example: `| Bike | Look, take out the glass, new tube, pump
| Car | Brake, block a wheel, loosen, lift, swap, lower, tighten
| Either | Get well off the road first
> On a car, the tight turning happens on the ground, at both ends of the job.
> In the air the wheel would just turn with you.`,
    items: `
@order car car-tire
The car’s parked on firm, level ground, away from traffic, with the parking brake on and a wheel at the other end blocked. Put these in order.
? What comes first?
+ Loosen the nuts a little, with the tire on the ground
+ Lift the car with the jack
+ Swap the flat for the spare, and put the nuts on by hand
+ Lower it, then tighten the nuts with the wrench
> The hard pushing comes first and last, when the car’s weight is on the wheel.
@choose loosen car-tire
? Why loosen the nuts before lifting the car?
= The ground keeps the wheel from turning
- The nuts are easier to see from there ~ They’re just as easy to see in the air.
- The jack could bend them ~ The jack touches the frame. It never touches the nuts.
- It lets the last of the air out ~ Air leaves by the valve or the hole.
> In the air, you’d pull on the wrench and the whole wheel would go around.
@sure under car-tire
? It’s fine to reach under a car that’s up on its jack, as long as you’re quick.
= false
> A jack can slip. If something rolls under there, get it with a stick, or lower the car first.
@all call car-tire own
? When is it smarter to call for help than to change it yourself?
= You’re on a narrow shoulder with fast traffic
= The nuts won’t move
= The jack’s missing
- It’s a quiet, level lot and you have the manual ~ That’s as good as it gets.
> Say where you are, what car it is, and the plate number. Wait well away from the road.
@wrong number pressure
You want to know how much air a car’s tires need.
? Who’s looking in the wrong place?
= “It’s the number molded into the tire.”
- “It’s on a label by the driver’s door.” ~ That’s the place.
- “It’s in the owner’s manual.” ~ It’s there too.
- “I’ll check before I drive, while they’re cold.” ~ Good. Driving warms them and pushes the number up.
> The number on a car tire isn’t the target for your car. The label is.
@sure spare car-tire
? The small “donut” spare is fine for a long highway trip.
= false
> It’s for a short, slow drive to a shop. No more than 50 miles an hour.
@predict thorn bike-tire own
A bike tube goes flat. The rider puts in a new one without checking the tire. A thorn is still stuck in it.
? What happens?
= It’s flat again soon
- Nothing, since the new tube is stronger ~ It’s the same rubber, meeting the same thorn.
- The thorn falls out by itself ~ It’s held in from the outside. Riding pushes it in.
< The same thorn goes into the new tube.
> Look at the outside, then feel the inside with care. It takes a minute, and saves a tube.
@order bike bike-tire
? Put a bike’s flat in order.
+ Take the wheel off, and the tube out of the tire
+ Find what made the hole, and take it out of the tire
+ Put in a new or patched tube, with a little air in it
+ Work the tire back on, then pump it up
> A bit of air gives the tube its shape, so it’s less likely to get pinched.
@choose bubbles bike-tire
You can’t see any hole in the tube.
? How do you find it?
= Pump it up and hold it under water
- Hold it up to the light, empty ~ An empty tube folds shut over a small hole.
- Fold it, and look for a crease ~ A crease is only where it was folded.
- Fill it with water and wait ~ Then it’s wet, and there’s no good way to dry the inside.
> Bubbles come up from the hole. With no water around, listen, and feel for air near your cheek.
@wrong tighten car-tire
The spare’s on, and there are five nuts to tighten.
? Which plan makes the wheel sit crooked?
= “All the way on one, then the one beside it.”
- “A little on each, then around again.” ~ Good. It pulls in evenly.
- “Across to the far side each time, like a star.” ~ Good. That’s how it’s done.
- “By hand first, then with the wrench.” ~ Good. They all start straight.
> Tight on one side first, and the wheel can end up sitting a little crooked.
@sure monthly pressure
? Checking a car’s tires about once a month, with the spare too, is what the safety people suggest.
= true
> The dashboard light only comes on when a tire is already quite low.
@all signs car-tire own
? Which of these could mean you’ve got a flat while driving?
= The car pulls to one side
= A steady thumping sound
= The steering wheel shakes
- The engine light comes on ~ That’s about the engine.
> Ease off, lights blinking, and brake gently. Then find somewhere level and well off the road.
@sure brake car-tire
? On level ground a car won’t roll, so the parking brake and the wheel blocks can be skipped.
= false
> With one wheel up in the air, a small push can move it off the jack. Brake on, and a wedge or a big rock against a tire that’s staying down.`,
  }),
] }
