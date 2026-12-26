// The body: how oxygen gets around, how signals keep it steady, and how it
// fights germs. Plain facts, and nothing about anyone's own health.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { sorted, type Asks, type Item } from '../kit.ts'

// ---------- blood on its way round ----------

const ROUTE = ['the right atrium', 'the right ventricle', 'the lungs', 'the left atrium', 'the left ventricle', 'the leg'] as const
const STATIONS = ['The right atrium, where blood from the body comes in', 'The right ventricle, which pumps to the lungs', 'The lungs', 'The left atrium, where blood from the lungs comes in', 'The left ventricle, which pumps to the body', 'A muscle in the leg'] as const
const BLOOD: readonly Item[] = [
  ['In a vein coming from the lungs', 'rich', 'It has just picked up oxygen.'], ['In the left atrium', 'rich', 'It has just come from the lungs.'], ['In the left ventricle', 'rich', 'It has come from the lungs, and it’s about to go to the body.'], ['In the big artery out of the heart to the body', 'rich', 'It has been to the lungs, and hasn’t dropped any off yet.'], ['In an artery on the way to the arm', 'rich', 'It hasn’t reached the muscles yet.'],
  ['In a vein coming back from the leg', 'poor', 'The leg has taken a good deal of its oxygen.'], ['In the right atrium', 'poor', 'It has just come back from the body.'], ['In the right ventricle', 'poor', 'It has come back from the body, and it’s about to go to the lungs.'], ['In the artery from the heart to the lungs', 'poor', 'It’s on its way to get oxygen. It’s an artery because it leads away from the heart.'],
]
const OXYGEN: Asks = {
  rich: ['Where is blood carrying a full load of oxygen?', 'From the lungs, through the left side of the heart, and out to the body: that’s the full stretch.'],
  poor: ['Where is blood short of oxygen, on its way to get more?', 'From the body, through the right side of the heart, and on to the lungs: that’s the empty stretch.'],
}

// ---------- nerves and hormones ----------

const SIGNALS: readonly Item[] = [
  ['Pulling your hand off a hot pan', 'nerve', 'That takes a fraction of a second. Only nerves are that quick.'], ['Catching a ball', 'nerve', 'Eyes, brain and arm trade signals in a fraction of a second.'], ['Blinking when something flies at your face', 'nerve', 'It’s over before you can think about it.'], ['Feeling which finger was touched', 'nerve', 'The signal comes up one line, from one spot.'],
  ['Growing taller over the years', 'hormone', 'It’s slow, and it reaches bones all over the body.'], ['Bringing blood sugar down after lunch', 'hormone', 'Insulin travels in the blood, and reaches cells all over.'], ['A voice getting deeper in the teens', 'hormone', 'It takes months, and other parts of the body change at the same time.'], ['Bringing blood sugar up between meals', 'hormone', 'Glucagon travels in the blood, to the liver.'],
]
const HOW: Asks = {
  nerve: ['Which of these are the work of nerves, mostly?', 'Nerves are for what’s quick and in one place.'],
  hormone: ['Which of these are the work of hormones, mostly?', 'Hormones are for what’s slower and all over.'],
}
const STEADY: readonly (readonly [scene: string, fix: number, then: string])[] = [
  ['A runner’s temperature has gone up during a race on a warm day.', 0, 'Sweat comes out and dries off, and that carries heat away.'], ['Someone digging a garden in July is getting hotter.', 0, 'Sweat comes out and dries off, and that carries heat away.'],
  ['Someone waits for a bus in the wind, and their temperature starts to drop.', 1, 'Muscles that work make heat, even when they’re only shaking.'], ['A swimmer has been in cold water too long, and is getting colder.', 1, 'Muscles that work make heat, even when they’re only shaking.'],
  ['It’s half an hour after a big plate of pasta, and there’s a lot of sugar in the blood.', 2, 'Insulin lets cells take the sugar in, and the liver stores some.'], ['Someone has drunk a tall glass of juice, and the sugar in their blood is climbing.', 2, 'Insulin lets cells take the sugar in, and the liver stores some.'],
  ['It’s early morning, long after dinner, and blood sugar is getting low.', 3, 'Glucagon tells the liver to let some of its store out.'], ['Three hours into a hike with no snack, blood sugar is getting low.', 3, 'Glucagon tells the liver to let some of its store out.'],
]
const FIXES = [['The skin sweats', 'Sweat cools the body down.'], ['The muscles shiver', 'Shivering warms the body up.'], ['The pancreas lets out insulin', 'Insulin brings blood sugar down.'], ['The pancreas lets out glucagon', 'Glucagon brings blood sugar up.']] as const

// ---------- two lines of defense ----------

const DEFENSE: readonly Item[] = [
  ['Skin that keeps germs out', 'first', 'It works against anything, and it’s there from birth.'], ['Mucus that traps germs in the nose', 'first', 'It catches whatever comes, known or not.'], ['Acid in the stomach', 'first', 'It kills most of what’s swallowed, known or not.'], ['White blood cells that swallow whatever looks foreign', 'first', 'They come fast, and treat every kind of germ alike.'], ['A cut that gets red and swollen within hours', 'first', 'That’s the quick, general answer, the same for any germ.'],
  ['Antibodies that fit one germ', 'learned', 'They’re made to match a germ the body has met.'], ['Memory cells that stay for years', 'learned', 'They remember one germ, and are quick when it comes back.'], ['Cells that multiply because they match this germ', 'learned', 'Only the few that fit get to multiply, and that takes days.'], ['Not catching chickenpox a second time', 'learned', 'That’s memory of one germ. It does nothing against others.'],
]
const LINES: Asks = {
  first: ['Which of these belong to the fast defense that treats every germ alike?', 'You’re born with this part. It doesn’t need to have met the germ.'],
  learned: ['Which of these belong to the slower defense, the one that learns?', 'This part has to meet a germ first. Then it remembers.'],
}

export const BODY: Unit = { title: 'The body', skills: [
  skill({
    id: 'sci.bio.heart', title: 'Getting oxygen around', facts: 'heart lungs output blood-red',
    idea: 'Your heart is two pumps side by side. The right side sends blood to the lungs. There it trades carbon dioxide for oxygen, through very thin walls. It comes back to the left side, which pushes it out to all the rest of you. So blood goes through the heart twice on every trip. No part works alone. The gut loads fuel, the lungs load oxygen, the blood carries both, and nerves set the pace.',
    hint: 'Right side to the lungs, left side to the body. Lungs come between the two.',
    example: `| Body | uses oxygen, gives off carbon dioxide
| Right side of the heart | pumps to the lungs
| Lungs | trade carbon dioxide for oxygen
| Left side of the heart | pumps to the body
> Follow it down and back up to the top: it’s a loop with two pumps in it.
> An artery is a vessel that leads away from the heart. It needn’t be full of oxygen.`,
    make: {
      order: [['route', (r) => { const s = r.int(0, 5), at = (i: number) => (s + i) % 6; return { ask: `A red blood cell is in ${ROUTE[s]}. Where does it go next? Put the next five in order.`, steps: [1, 2, 3, 4, 5].map((i) => STATIONS[at(i)]), why: 'Body, right atrium, right ventricle, lungs, left atrium, left ventricle, and body again. An atrium takes blood in, and a ventricle pushes it out.', look: 'Blood comes into an atrium and leaves by the ventricle on the same side.' } }]],
      all: [['where', sorted(BLOOD, OXYGEN)]],
      number: [
        ['output', (r) => { const rate = r.int(12, 34) * 5, ml = r.pick([60, 70, 80, 90, 100]); return { scene: { rows: [['Beats', `${rate} a minute`], ['Blood pushed out each beat', `${ml} mL`]], text: ['1 liter is 1,000 mL.'] }, ask: 'How many liters does this heart pump in a minute?', num: count(rate * ml / 1000, 'liters', String(rate * ml / 1000).split('.')[1]?.length ?? 0), slips: [[rate * ml, 'That’s in mL. Divide by 1,000.'], [rate * ml / 100, 'It takes 1,000 mL to make a liter.']], why: `${rate} × ${ml} = ${num(rate * ml)} mL, or ${num(rate * ml / 1000)} liters. For a grown person at rest, 5 to 6 liters a minute is usual.` } }],
        ['pulse', (r) => { const s = r.pick([10, 15, 20, 30]), rate = r.int(8, 14) * 12, n = rate * s / 60; return { scene: { text: [`After a run, you put two fingers on a friend’s wrist and count ${num(n)} beats in ${s} seconds.`] }, ask: 'How many beats a minute is that?', num: count(rate, 'beats'), slips: [[n * s, `How many times does ${s} go into 60? Multiply by that.`], [n, `That’s for ${s} seconds.`]], why: `${s} seconds goes into a minute ${60 / s} times, and ${num(n)} × ${60 / s} = ${rate}.` } }],
        ['day', (r) => { const rate = r.int(11, 17) * 5; return { scene: { text: [`A heart beats ${rate} times a minute, on average, all day and all night.`] }, ask: 'How many times is that in 24 hours?', num: count(rate * 1440, 'beats'), slips: [[rate * 60, 'That’s for one hour.'], [rate * 24, 'Each hour has 60 minutes.']], why: `${rate} × 60 × 24 = ${num(rate * 1440)}. It rests between beats, and never for longer than that.` } }],
      ],
    },
    items: `
@sure blue blood-red
? Blood in your veins is blue, and turns red when air gets to it.
= false
> It’s dark red with less oxygen, and bright red with more. Veins can look blue because of how light goes into skin and comes back out.
@wrong arteries heart
? Which line is wrong?
- Blood goes through the heart twice on each trip around the body. ~ Right: once on the right side, once on the left.
- Oxygen crosses from the air into the blood in the lungs. ~ Right, through very thin walls.
= Arteries always carry blood that’s full of oxygen.
- Valves in the heart keep blood from going backward. ~ Right. They’re doors that open one way.
> The artery from the heart to the lungs carries blood that’s short of it. “Artery” means it leads away from the heart.
@all stairs output lungs
You run up four flights of stairs.
? What does your body do to get more oxygen to your legs?
= The heart beats faster
= The heart pushes out more with each beat
= You breathe faster and deeper
- The blood starts to move the other way ~ The valves see to it that it can’t.
> The two changes in the heart multiply. Half again as fast, with half again as much each time, is more than double.`,
  }),
  skill({
    id: 'sci.bio.nerves', title: 'Signals, and staying steady', facts: 'neuron speed reflex sugar warmth',
    idea: 'Touch a hot pan, and your hand is back before it hurts. The signal runs to the spinal cord, and the order comes straight back. The brain hears later. Along a nerve cell the signal is electric. At the gap to the next cell it crosses as a chemical. Hormones are slower: they go by blood, to all of you. Both help your body work like a thermostat: when something drifts, that sets off what brings it back.',
    hint: 'Nerves: quick, and to one place. Hormones: slower, and all over. Both push back against a change.',
    example: `| What drifts | What the body does
| Too warm | sweats
| Too cold | shivers
| Too much sugar in the blood | lets out insulin
| Too little sugar in the blood | lets out glucagon
> Each answer undoes the change that set it off, and then it stops.
> That’s why your temperature stays close to 37 °C, in July and in January.`,
    make: {
      predict: [['fix', (r) => { const [scene, fix, then] = r.pick(STEADY); return { scene: { text: [scene] }, ask: 'What does the body do about it?', options: FIXES.map(([t, w], i) => (i === fix ? good(t) : opt(t, w))), then, why: ['Too warm, so what follows is what cools. When it has cooled, the sweating stops.', 'Too cold, so what follows is what warms. When it has warmed up, the shivering stops.', 'Sugar is up, so what follows brings it down. As it falls, less insulin is let out.', 'Sugar is down, so what follows brings it up. As it rises, less glucagon is let out.'][fix] } }]],
      number: [
        ['trip', (r) => { const v = r.pick([40, 50, 80, 100]), cm = r.int(2, 16) * 10, ms = cm * 10 / v; if (!Number.isInteger(ms)) return trip(50, 100); return trip(v, cm) }],
        ['react', (r) => { const eye = r.int(3, 6) * 10, think = r.int(7, 14) * 10, down = r.int(2, 4) * 10, move = r.int(3, 6) * 10; return { scene: { text: ['A light flashes, and someone presses a button.'], rows: [['Eye to brain', `${eye} ms`], ['The brain decides', `${think} ms`], ['Brain to hand', `${down} ms`], ['The muscle moves the finger', `${move} ms`]] }, ask: 'How many ms pass from the flash to the press?', num: count(eye + think + down + move, 'ms'), slips: [[eye + down, 'That’s only the time spent in nerves.'], [eye + think + down, 'The muscle needs time as well.']], why: `${eye} + ${think} + ${down} + ${move} = ${eye + think + down + move} ms. The longest wait is in the brain. A reflex skips that part, and that’s why it’s quicker.` } }],
      ],
      all: [['which', sorted(SIGNALS, HOW)]],
    },
    items: `
@order hot reflex
You touch a hot pan.
? Put what happens in order.
+ Nerve endings in the skin fire
+ The signal reaches the spinal cord
+ The cord sends an order to the arm
+ The hand jerks back
+ You feel the burn
> The pain comes last. If your hand waited for the brain, it would be on the pan for longer.
@sure mind reflex
? When a doctor taps your knee, the order to kick goes out without waiting for your brain.
= true
> The signal goes from the knee to the spinal cord and straight back. The kick comes about 50 thousandths of a second after the tap.
@wrong gap neuron
? Which line about nerve cells is wrong?
- They pass signals to other nerve cells across tiny gaps. ~ Right. Such a gap is called a synapse.
- The signal runs along the cell as a kind of electricity. ~ Right.
= At the gap, a spark jumps across to the next cell.
- One cell can pass signals to more than a thousand others. ~ Right, and that’s what makes a brain hard to map.
> A chemical is let out on one side and fits into the other, like a key in a lock. Many medicines work at that gap.
@predict stuck own
A heater is wired backward. When the room gets warm, it turns up. When the room gets cold, it turns down.
? What happens to the room?
= It runs away, hotter and hotter or colder and colder
- It stays near one temperature, whatever the weather does ~ That takes a heater that pushes back.
- It swings gently up and down around one temperature ~ A swing needs something that turns it around.
< A little warm becomes very warm. Every change feeds itself.
> Your body mostly does the reverse: a change sets off what undoes it. That’s called negative feedback, and it’s what keeps things steady.`,
  }),
  skill({
    id: 'sci.bio.immune', title: 'How you fight germs', facts: 'defense memory vaccines smallpox herd measles flu allergy resistance',
    idea: 'Skin and mucus keep most germs out. What gets in meets white blood cells that swallow whatever’s foreign. That’s quick, and always the same. Meanwhile the few cells that happen to fit this germ multiply, and some make antibodies that stick to it. That takes days. A few stay on for years as memory, so the next time is quicker. A vaccine shows your body a harmless piece or form of a germ. You get the memory without the sickness.',
    hint: 'First defense: fast, the same for any germ. Second: slow the first time, then it remembers.',
    example: `| | First time you meet a germ | Second time
| Cells that fit it | a few | many, kept as memory
| The answer comes | slowly, over days | quickly
| You feel | sick | often nothing
> Your body isn’t stronger the second time. It’s ready.
> A vaccine makes the real thing your second time.`,
    make: {
      all: [['which', sorted(DEFENSE, LINES)]],
      number: [
        ['threshold', (r) => { const n = r.pick([2, 4, 5, 10, 20]); return { scene: { text: [`With nobody immune, each person sick with this germ passes it to ${n} others, on average.`] }, ask: `What percent of people have to be immune, so that each sick person passes it to only 1?`, num: count(100 - 100 / n, '%'), slips: [[100 / n, 'That’s the share who may still catch it. The rest have to be immune.']], why: `Of every ${n} it would have reached, ${n - 1} must be immune. ${n - 1} ÷ ${n} is ${num(100 - 100 / n)}%. Above that, it dies out. It’s a simple model: it treats everyone as equally likely to meet.`, look: `Out of the ${n} it would reach, how many may still catch it?` } }],
        ['reach', (r) => { const n = r.pick([5, 10, 12, 15, 18]), p = r.pick([20, 40, 50, 60, 80, 90]), v = Math.round(n * (100 - p)) / 100; return { scene: { rows: [['Passed on by each sick person, with nobody immune', `${n} people`], ['Immune', `${p}% of people`]] }, ask: 'On average, how many people does each sick person pass it to now?', num: count(v, 'people', String(v).split('.')[1]?.length ?? 0), slips: [[n * p / 100, 'Those are the ones who were immune. Count the others.'], [n, 'Some of those are immune now.']], why: `${100 - p}% of ${n} is ${num(v)}. ${v > 1 ? 'That’s still more than 1, so it goes on spreading.' : v === 1 ? 'At just 1, it neither grows nor shrinks.' : 'That’s less than 1, so it dies out.'}` } }],
        ['rounds', (r) => { const n = r.int(2, 5), k = r.int(3, 5); return { scene: { text: [`One person catches something new. Each person who has it passes it to ${n} others, and nobody is immune yet.`] }, ask: `How many people catch it in round ${k}? Round 1 is the first ${n}.`, num: count(n ** k, 'people'), slips: [[n * k, `Each of them passes it to ${n}, so multiply each time.`], [n ** (k - 1), 'That’s the round before.'], [Array.from({ length: k }, (_, i) => n ** (i + 1)).reduce((a, b) => a + b), 'That’s all the rounds together.']], why: `${Array.from({ length: k }, () => n).join(' × ')} = ${num(n ** k)}. If each passed it to just 1, round ${k} would have 1.` } }],
      ],
    },
    items: `
@order first-time defense memory
A germ your body has never met gets in through a cut.
? Put its answer in order.
+ White blood cells close by start swallowing germs
+ Pieces of the germ are shown to other cells
+ The few cells that fit this germ multiply
+ They make a flood of antibodies
+ When it’s over, some stay on as memory
> The first step takes minutes to hours, and works on any germ. The rest takes days, and works on this one.
@number measles measles herd
Measles is one of the easiest things to catch. Where nobody is immune, one case leads to somewhere from 12 to 18 more.
? Say it’s 18. What percent of people must be immune, so that each case leads to only 1? Round to the nearest whole percent.
= 94 %
- 6 ~ That’s the share who may still catch it. The rest have to be immune.
- 90 ~ Then 10% of 18 is 1.8, and it goes on spreading.
^ Out of the 18, only 1 may still catch it.
> 17 of 18 is 94%. That’s why health agencies ask for about 95%, more than for most things.
@sure antibiotic resistance
? An antibiotic helps you get over a cold faster.
= false
> A cold is a virus, and antibiotics work on bacteria. Your own immune system does the job.
@wrong flu-shot flu memory vaccines
? Which line about the flu vaccine is wrong?
- It’s updated because flu viruses keep changing. ~ Right. This year’s may not look like last year’s.
- It’s given each year, partly because protection fades. ~ Right.
= It goes after the virus, the way a medicine does.
- After it, your body needs some time to build up protection. ~ Right. The cells that fit have to multiply first.
> A vaccine doesn’t fight anything. It shows your body what to look for, and your body does the rest.
@all pollen allergy
Someone sneezes every spring when the grass blooms.
? What’s true of that?
= The immune system is treating pollen as a danger
- Pollen is a kind of germ ~ It’s dust from a flower, and harmless in itself.
- A weak immune system is to blame ~ It’s working hard, at the wrong target.
- It’s a cold that comes back each year ~ No germ is in it, and nobody can catch it.
> An allergy is a false alarm. The sneezing is the body’s own doing.
@predict cows smallpox vaccines
People had noticed that milkmaids who had caught cowpox, a mild sickness, hardly ever got smallpox. In 1796 a doctor gave a boy cowpox on purpose.
? What happened when the boy was later exposed to smallpox?
= Nothing: no sickness at all
- A worse case than most ~ The two are close relatives, so cowpox was good practice.
- A mild case that lasted for months ~ The boy’s body knew it well enough to stop it at once.
< The boy stayed well. Cowpox was close enough for the memory to work.
> That was the first vaccine. By 1980 smallpox was gone from the world. It’s also a test nobody would be allowed to do on a child today.`,
  }),
] }

/** A signal's time along a nerve: centimeters at meters a second is hundredths of a second, given in thousandths. */
function trip(v: number, cm: number) {
  const ms = cm * 10 / v
  return { scene: { text: [`A signal runs ${cm} cm along a nerve, at ${v} meters a second. 1 meter is 100 cm, and 1 second is 1,000 ms.`] }, ask: 'How many ms does it take?', num: count(ms, 'ms'), slips: [[cm / v, 'Mind the units: turn the cm into meters, and the seconds into ms.'], [cm / 100 * v, 'Divide the distance by the speed.'], [v / cm * 1000, 'That’s the other way up.']] as const, why: `${num(cm / 100)} m ÷ ${v} is ${num(cm / 100 / v)} seconds, or ${ms} ms. The quickest nerves run at about 120 meters a second, and the slowest at less than 1.` }
}
