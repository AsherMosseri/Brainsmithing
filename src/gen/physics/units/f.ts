// Electricity: what pushes a current, one path or many, and motors and
// batteries.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, sum, to } from '../help.ts'

export const ELECTRIC: Unit = { title: 'Electricity', skills: [
  skill({
    id: 'sci.phys.circuits', title: 'Volts, amps and ohms', facts: 'charge circuit si own',
    idea: 'A wire is full of charges that can move before you connect anything. A battery pushes on all of them at once, right around the loop. That’s why a light comes on the moment you flip the switch. Volts tell how hard the push is. Amps tell how much charge goes by each second. Ohms tell how much the path holds it back. So amps = volts ÷ ohms. Break the loop anywhere, and it all stops.',
    hint: 'Amps = volts ÷ ohms. Watts = volts × amps.',
    example: `| Battery | 9 volts
| Resistor | 450 ohms
| Current | 9 ÷ 450 = 0.02 amps
| Power | 9 × 0.02 = 0.18 watts
> 0.02 amps is 20 milliamps, about what a small LED uses.
> Twice the ohms, half the current. Twice the volts, twice the current.`,
    make: {
      number: [
        sum('amps', 2, 'amps', (r) => { const v = r.pick([1.5, 3, 4.5, 5, 6, 9, 12]); return { v, o: r.int(3, v * 8) } }, ({ v, o }) => v / o, ({ v, o }, a) => ({ scene: { text: [`A ${v}-volt battery is connected to a ${o}-ohm resistor.`] }, ask: 'How much current flows, in amps?', slips: [[o / v, 'That’s upside down. More ohms means less current.'], [v * o, 'The resistor holds the current back, so divide by it.']], why: `${v} ÷ ${o} = ${a}.` })),
        sum('led', 0, 'ohms', (r) => ({ b: r.pick([5, 6, 9, 12]), v: by(r, 1.8, 3.4, 0.1), i: r.int(2, 6) * 5 }), ({ b, v, i }) => (b - v) * 1000 / i, ({ b, v, i }, o) => ({ scene: { rows: [['Battery', `${b} volts`], ['The LED keeps', `${v} volts`], ['Current you want', `${i} milliamps`]], text: ['An LED and a resistor are in one loop with a battery.'] }, ask: 'How many ohms should the resistor have? 1,000 milliamps is 1 amp.', slips: [[b * 1000 / i, 'The LED takes some of the volts. The resistor gets only the rest.'], [(b - v) / i, 'Turn the milliamps into amps first.']], why: `The resistor gets ${b} − ${v} = ${num(to(b - v, 1))} volts. ${num(to(b - v, 1))} ÷ ${i / 1000} amps = ${o}.` })),
        sum('plug', 1, 'amps', (r) => r.int(3, 36) * 50, (p) => p / 120, (p, a) => ({ scene: { text: [`An appliance is marked ${num(p)} watts and runs on 120 volts.`] }, ask: 'How much current does it draw, in amps?', slips: [[p * 120, 'Watts are volts times amps, so divide by the volts.'], [120 / p, 'That’s upside down.']], why: `Watts = volts × amps, so ${num(p)} ÷ 120 = ${a}.` })),
      ],
    },
    items: `
@predict cut circuit
A battery and two bulbs are in one loop. You cut the wire just after the second bulb.
? What happens?
- Only the second bulb goes out ~ The first one needs the whole loop too.
= Both go out
- Both stay lit, since the current gets that far ~ With no way around, no current flows anywhere in the loop.
< Everything stops at once, wherever the cut is.
> The charges push each other around the loop. If they can’t get past one place, none of them can move on.
@wrong used-up charge circuit own
A battery lights one bulb.
? Someone explains what goes on. Which line is wrong?
- The wire was full of charges before it was connected. ~ Right. The battery only gets them moving.
- The battery pushes them around the loop. ~ Right.
= Less current comes out of the bulb than went in.
- In the bulb, electrical energy turns into light and heat. ~ Right.
> The same current goes in and comes out. What the bulb takes is energy, not charge.
@all balloon charge
You rub a balloon on your hair, and the hair stands up toward it.
? What happened?
= Electrons moved from one to the other
= The balloon and the hair ended up with opposite charges
- Rubbing made new charge out of nothing ~ The total stays the same. It only got sorted.
- Each hair pulls on the hair beside it ~ They have the same kind of charge, so they push each other apart.
> One got extra electrons and the other is short of them, by exactly as many.
@sure bird circuit own
? A bird can sit on one high-voltage wire because both its feet are at nearly the same voltage.
= true
> Current needs a difference to push it. If the bird touched a second wire or the ground at the same time, there would be a huge one.
@order small-current si own
? Put these in order by current, smallest first.
+ 1.5 volts across 1,500 ohms
+ 9 volts across 900 ohms
+ 5 volts across 50 ohms
+ 12 volts across 24 ohms
> In amps they’re 0.001, 0.01, 0.1 and 0.5. The biggest voltage isn’t always the biggest current.
@sure more-ohms si own
? With the same battery, twice the ohms means twice the current.
= false
> It’s half the current. The push is the same and the path holds back twice as hard.`,
  }),
  skill({
    id: 'sci.phys.branches', title: 'One path or many', facts: 'series strings-lights breaker own',
    idea: 'In a single loop, everything shares the same current, and the resistances add up. Put in another bulb and they all get dimmer. Give each bulb a branch of its own, and each gets the battery’s full push. That’s how a home is wired, so one lamp can be off while others are on. But every branch adds to the current in the wire that feeds them. Too much, and that wire gets hot. A breaker cuts the power first.',
    hint: 'One loop: add the ohms. Branches: add the amps.',
    example: `| Two 6-ohm bulbs, 12 volts | One loop | A branch each
| Ohms the battery sees | 12 | 3
| Current in each bulb | 1 amp | 2 amps
| Current from the battery | 1 amp | 4 amps
> In branches, each bulb gets the full 12 volts, so it’s brighter.
> The battery pays for it, with four times the current.`,
    make: {
      number: [
        sum('loop', 2, 'amps', (r) => ({ v: r.pick([6, 9, 12, 24]), a: r.int(3, 40), b: r.int(3, 40) }), ({ v, a, b }) => v / (a + b), ({ v, a, b }, i) => ({ scene: { rows: [['Battery', `${v} volts`], ['First resistor', `${a} ohms`], ['Second resistor', `${b} ohms`]], text: ['Both resistors are in one loop, one after the other.'] }, ask: 'How much current flows, in amps?', slips: [[v / a + v / b, 'That’s for a branch each. In one loop the ohms add up.'], [v / a, 'The current has to get through both.']], why: `${a} + ${b} = ${a + b} ohms, and ${v} ÷ ${a + b} = ${i}.` })),
        sum('split', 2, 'amps', (r) => ({ v: r.pick([6, 9, 12, 24]), a: r.int(4, 40), b: r.int(4, 40) }), ({ v, a, b }) => v / a + v / b, ({ v, a, b }, i) => ({ scene: { rows: [['Battery', `${v} volts`], ['First resistor', `${a} ohms`], ['Second resistor', `${b} ohms`]], text: ['Each resistor has a branch of its own, straight across the battery.'] }, ask: 'How much current does the battery give in all, in amps?', slips: [[v / (a + b), 'That’s for one loop. Here each one gets the full voltage.'], [v / a, 'That’s only one branch.']], why: `${v} ÷ ${a} is ${num(to(v / a, 3))} and ${v} ÷ ${b} is ${num(to(v / b, 3))}. Together, ${i}.` })),
        sum('kitchen', 1, 'amps', (r) => { const all = r.shuffle([['Toaster', 900], ['Coffee maker', 1000], ['Microwave', 1100], ['Lamp', 60], ['Blender', 400], ['Laptop', 65], ['Phone charger', 20], ['Fan', 75], ['Rice cooker', 500]] as const); return all.slice(0, 3) }, (all) => all.reduce((s, x) => s + x[1], 0) / 120, (all, v) => ({ scene: { rows: all.map(([n, p]) => [n, `${num(p)} watts`]), text: ['These are all on at once, on one 120-volt circuit.'] }, ask: 'How much current does the circuit carry, in amps?', slips: [[all.reduce((s, x) => s + x[1], 0) / 120 / 3, 'Each one adds its own current. They don’t share one.'], [all[0][1] / 120, 'That’s only the first one.']], why: `${all.map((x) => num(x[1])).join(' + ')} = ${num(all.reduce((s, x) => s + x[1], 0))} watts. ÷ 120 is ${v}.` })),
        sum('equal', 1, 'ohms', (r) => ({ n: r.int(2, 8), o: r.int(3, 48) * 5 }), ({ n, o }) => o / n, ({ n, o }, v) => ({ scene: { text: [`${n} equal bulbs of ${o} ohms each have a branch of their own across one battery.`] }, ask: 'How many ohms do they come to together?', slips: [[n * o, 'That’s in one loop. More branches give the current more ways through.'], [o, 'That’s one of them. The others open more paths.']], why: `${n} equal paths let through ${n} times the current, so together they hold it back ${n} times less: ${o} ÷ ${n} = ${v}.` })),
      ],
      predict: [['trip', (r) => {
        const over = r.bool(), heavy = r.shuffle([['a space heater', 1500], ['a hair dryer', 1600], ['a kettle', 1400]] as const), light = r.shuffle([['a lamp', 60], ['a laptop', 65], ['a radio', 15], ['a phone charger', 20]] as const)
        const on = over ? [heavy[0], heavy[1], light[0]] : [r.pick([['a blender', 400], ['a rice cooker', 500], ['a toaster', 900]] as const), light[0], light[1]], w = on.reduce((s, x) => s + x[1], 0)
        return { scene: { rows: on.map(([n, p]) => [n.replace(/^a /, '').replace(/^./, (c) => c.toUpperCase()), `${num(p)} watts`]), text: ['They’re all switched on, on one 120-volt circuit with a 15-amp breaker.'] }, ask: 'What does the breaker do?', options: [over ? good('It cuts the power') : opt('It cuts the power', `They draw only ${num(to(w / 120, 1))} amps together.`), over ? opt('It stays on', `They draw ${num(to(w / 120, 1))} amps together, far more than 15.`) : good('It stays on')], then: over ? 'Everything on that circuit goes off.' : 'Everything keeps running.', why: `${num(w)} watts ÷ 120 volts is ${num(to(w / 120, 1))} amps, and the breaker is made for 15.` }
      }]],
    },
    items: `
@all rewire series strings-lights own
Two equal bulbs are in one loop with a battery. You rewire them so that each has a branch of its own.
? What changes?
= Each bulb gets brighter
= If one burns out, the other stays lit
= The battery runs down sooner
- The battery’s voltage doubles ~ It’s the same battery. Each bulb just gets all of its volts now, in place of half.
> Branches don’t make extra energy. They let each bulb draw what it wants.
@wrong bigger-breaker breaker own
? Someone explains why a breaker keeps switching off. Which line is wrong?
- Each thing plugged in adds to the current in the wires. ~ Right.
- Too much current heats the wires in the walls. ~ Right.
- The breaker cuts the power before that gets dangerous. ~ Right.
= Putting in a breaker for more amps would solve it.
> The wires would still be the same ones, and now they’d get too hot with nothing to stop it. Use fewer things at once, or call an electrician.
@sure less-with-more series own
? If you add a resistor on a branch of its own, the battery sees fewer ohms than before.
= true
> It’s one more way through. Another door in a crowded room lets people out faster, even a narrow one.
@choose old-lights strings-lights own
An old string of lights goes completely dark when a single bulb burns out.
? How is it wired?
= In one loop, so the dead bulb is a gap in it
- With a branch for each bulb, all across the plug ~ Then the others would stay lit.
- With a fuse in each bulb that turns off the others ~ A fuse opens a gap. One gap does this only if there’s just one path.
- In two loops, with the bulbs shared out equally ~ Then half of them would stay lit.
> In a single loop, a break anywhere stops the current everywhere.
@sure same-current series
? In a single loop, the bulb nearest the battery gets more current than the one after it.
= false
> The current is the same all the way around. If it weren’t, charge would pile up somewhere.`,
  }),
  skill({
    id: 'sci.phys.motors', title: 'Motors and batteries', facts: 'motor generator battery regen own',
    idea: 'A wire carrying a current gets pushed near a magnet. Wind the wire into a coil, and the push turns it: that’s a motor. Turn the coil by hand and it works backward, as a generator. A spinning motor makes a voltage of its own, which holds its current down. So a stuck motor draws the most, and can burn out. A battery keeps energy in chemicals. Its amp-hours tell how long it can keep up a current.',
    hint: 'Hours = amp-hours ÷ amps. A stuck motor draws the most.',
    example: `| Robot’s battery | 12 volts, 3 amp-hours
| Motors draw, on average | 15 amps
| It lasts | 3 ÷ 15 = 0.2 hours, or 12 minutes
| Energy inside | 12 × 3 = 36 watt-hours
> 3 amp-hours is 3 amps for one hour, or 1 amp for three.
> A phone’s 4,000 milliamp-hours is 4 amp-hours, at a lower voltage.`,
    make: {
      number: [
        sum('last', 0, 'minutes', (r) => ({ c: by(r, 1, 6, 0.5), a: r.int(4, 40) }), ({ c, a }) => c * 60 / a, ({ c, a }, v) => ({ scene: { text: [`A robot’s battery holds ${c === 1 ? '1 amp-hour' : `${c} amp-hours`}. Its motors draw ${a} amps on average.`] }, ask: 'How many minutes does a full battery last?', slips: [[a / c, 'Divide the battery by the current, not the other way around.'], [c * a, 'More current empties it sooner, so divide.']], why: `${c} ÷ ${a} is ${num(to(c / a, 3))} hours. × 60 is ${v} minutes.` })),
        sum('spin', 1, 'amps', (r) => { const stuck = r.bool(); return { stuck, o: by(r, 0.4, 2.5, 0.1), e: by(r, 6, 11, 0.5) } }, ({ stuck, o, e }) => (stuck ? 12 : 12 - e) / o, ({ stuck, o, e }, v) => ({ scene: { rows: [['Battery', '12 volts'], ['The motor’s coil', `${o} ohms`], ['Voltage it makes when spinning', `${e} volts, against the battery`]], text: [stuck ? 'A robot’s arm is jammed, and its motor can’t turn.' : 'A robot’s motor is turning steadily while it drives a heavy load.'] }, ask: 'How much current does the motor draw, in amps?', slips: [[(stuck ? 12 - e : 12) / o, stuck ? 'It isn’t turning, so it makes no voltage of its own.' : 'That’s when it’s stuck. Spinning, it pushes back against the battery.'], [e / o, 'That leaves out the battery. What drives the current is what’s left of its 12 volts.']], why: stuck ? `Nothing pushes back, so all 12 volts drive the current: 12 ÷ ${o} = ${v}.` : `Only 12 − ${e} = ${num(to(12 - e, 1))} volts are left to drive the current. ÷ ${o} is ${v}.` })),
        sum('energy', 1, 'watt-hours', (r) => ({ v: r.pick([1.2, 3.7, 3.8, 7.4, 11.1, 12, 18]), c: r.int(8, 60) * 100 }), ({ v, c }) => v * c / 1000, ({ v, c }, e) => ({ scene: { text: [`A battery is marked ${v} volts and ${num(c)} milliamp-hours. 1,000 milliamp-hours is 1 amp-hour.`] }, ask: 'How much energy does it hold, in watt-hours?', slips: [[c / 1000, 'That’s amp-hours. Multiply by the volts.'], [v * c, 'Turn the milliamp-hours into amp-hours first.']], why: `${num(c)} milliamp-hours is ${num(c / 1000)} amp-hours. × ${v} volts is ${e}.` })),
      ],
    },
    items: `
@wrong jammed motor own
A robot’s arm is jammed against a post, and its motor is still switched on.
? Which line is wrong?
- The motor isn’t turning. ~ Right.
- So it makes no voltage of its own. ~ Right. It takes motion to do that.
= So it draws less current than when it’s spinning.
- Its coil gets hot. ~ Right. All of the energy going in turns into heat.
> With no voltage of its own to push back, only the coil’s few ohms hold the current down, so it draws the most it ever does. That’s how motors burn out, so let go of the button.
@all by-motion generator regen own
? Which of these make electricity by turning a coil and a magnet past each other?
= A wind turbine
= A dam’s generators
= An electric car’s motor, as it slows the car down
- A solar panel ~ Nothing moves in it. Light sets the charges going.
- The battery in a flashlight ~ Its chemicals do the pushing.
> A motor and a generator are the same machine, used in opposite directions.
@predict two-motors motor generator own
Two small motors are wired to each other, with no battery. You spin one by hand.
? What does the other one do?
- Nothing, since there’s no battery ~ Your hand puts in the energy. The first motor turns it into current.
= It turns too
- It makes the first one easier to turn ~ It takes energy from it, so the first gets harder to turn.
< The second one starts to turn, a bit slower than the first.
> The first works as a generator, and its current drives the second.
@order drive battery motor own
? Put in order how a battery moves a robot.
+ Chemicals in the battery push charge around the loop
+ Current flows through a coil near a magnet
+ The magnet’s push turns the coil
+ The motor’s shaft turns the wheel
+ The wheel pushes the floor back, and the floor pushes the robot on
> Chemical energy becomes electrical, then motion. A bit of it turns into heat at each step.
@sure empty battery
? A flat battery has run out of electrons.
= false
> As many go in at one end as come out at the other. What has run down is the chemical energy that pushed them.
@sure braking regen
? An electric car can get back some of the energy of its motion when it slows down.
= true
> Its motor runs as a generator and charges the battery. In stop-and-go traffic that adds up.`,
  }),
] }
