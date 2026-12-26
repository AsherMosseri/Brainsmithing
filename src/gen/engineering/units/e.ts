// Making it move: fitting a gear ratio to a motor, turning into straight lines,
// looking and correcting, and the wires that feed it all.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import { sum, to } from '../help.ts'

/** Real motors with their gears on, from a maker's page: top speed with nothing to turn, and the push when jammed. */
const MOTORS = [[6000, 0.105], [300, 2.1], [150, 4.2], [317, 1.98], [1147, 0.55]] as const
/** Ohms in a meter of copper wire, by its gauge. */
const WIRE = { 12: 0.0052, 14: 0.0083, 16: 0.0132, 18: 0.0209, 20: 0.0332, 22: 0.0527 } as const
/** The most amps a sum puts through each: what the FAA's chart gives its breaker, which is under what FIRST allows a robot. */
const SAFE = { 12: 30, 14: 20, 16: 15, 18: 10, 20: 7, 22: 5 } as const
const GAUGES = [12, 14, 16, 18, 20, 22] as const
const FUSES = [3, 5, 7.5, 10, 15, 20, 25, 30, 40]

/** What an arm did that was told to go to 80 degrees: seven looks, a second apart. */
const RUNS: Readonly<Record<'ease' | 'settle' | 'short' | 'swing', readonly (readonly number[])[]>> = {
  ease: [[0, 40, 60, 70, 80, 80, 80], [0, 30, 50, 70, 80, 80, 80], [0, 50, 70, 80, 80, 80, 80]],
  settle: [[0, 60, 120, 60, 90, 70, 80], [0, 70, 110, 70, 90, 80, 80], [0, 90, 120, 60, 100, 70, 80]],
  short: [[0, 30, 50, 60, 60, 60, 60], [0, 40, 60, 70, 70, 70, 70], [0, 30, 40, 50, 50, 50, 50]],
  swing: [[0, 60, 100, 60, 100, 60, 100], [0, 50, 110, 50, 110, 50, 110], [0, 70, 100, 60, 100, 60, 100]],
}
const TOLD = { ease: 'It eases in and stays on the mark', settle: 'It goes past, then settles on the mark', short: 'It stops before the mark and stays there', swing: 'It keeps going past the mark, both ways' }
const FIX = { ease: 'It gets there without going past. That’s what most jobs want.', settle: 'A bit less push, or a bit more braking, would calm it down.', short: 'Close to the mark, the push has become too small to beat the rubbing.', swing: 'Full push one way, then full push the other: that’s how on-off control looks.' }

export const MOVING: Unit = { title: 'Making it move', skills: [
  skill({
    id: 'eng.drive', title: 'Fitting a motor to a job', facts: 'motor peak drives own',
    idea: 'A motor’s sheet gives two numbers that never come together: its speed with nothing to turn, and its torque when it’s jammed. In between, speed it gives up is torque it gains. Half of each is where it gives the most power. Near jammed, all that current turns to heat. So take the torque your job needs, divide by what the motor gives comfortably, and that’s your gear ratio. Then check the speed.',
    hint: 'Ratio = torque needed ÷ torque the motor gives comfortably. Then see if the speed will do.',
    example: `| This motor, no load | 6,000 turns a minute
| Jammed | 0.105 N·m
| Half and half | 3,000 turns, and about 0.05 N·m
| With a 20 to 1 gear set | 150 turns, and about 1 N·m
> The gears trade speed for torque. They never add power.
> Each pair of gears loses a few percent, so 1 is a little hopeful.`,
    make: {
      number: [
        sum('under-load', 0, 'turns a minute', (r) => { const m = r.pick(MOTORS); return { m, p: r.int(2, 16) * 5 } }, ({ m, p }) => m[0] * (1 - to(m[1] * p / 100, 6) / m[1]), ({ m, p }, v) => ({ scene: { rows: [['Speed, no load', `${num(m[0])} turns a minute`], ['Torque, jammed', `${m[1]} N·m`], ['Your load', `${num(to(m[1] * p / 100, 6))} N·m`]] }, ask: 'How many turns a minute does this motor make with your load on it?', slips: [[m[0] * p / 100, 'That’s the speed it gives up. Take it off the top speed.'], [m[0], 'That’s with nothing to turn.']], why: `The load is ${p}% of the jammed torque, so it gives up ${p}% of its speed: ${v} are left.${p > 50 ? ' With that much load, it won’t take long to get hot.' : ''}`, look: 'What part of the jammed torque is the load? It gives up that part of its speed.' })),
        sum('ratio', 'whole', 'to 1', (r) => { for (;;) { const need = r.int(5, 60) / 10, gives = r.pick([0.03, 0.04, 0.05, 0.08, 0.1]), loss = r.pick([10, 20]), n = need / (gives * (100 - loss) / 100); if (Math.abs(n - Math.round(n)) < 1e-9) return { need, gives, loss } } }, ({ need, gives, loss }) => need / (gives * (100 - loss) / 100), ({ need, gives, loss }, v) => ({ scene: { rows: [['The arm needs', `${need} N·m`], ['The motor gives', `${gives} N·m, comfortably`], ['The gears lose', `${loss}% of it`]] }, ask: 'What gear ratio does it take, as a number to 1?', slips: [[need / gives, 'That’s with perfect gears. Some of the torque never gets through.'], [need * gives, 'How many times does the motor’s torque go into what the arm needs?']], why: `${gives} N·m less ${loss}% is ${num(to(gives * (100 - loss) / 100, 4))}. ${need} ÷ ${num(to(gives * (100 - loss) / 100, 4))} = ${v}. If nobody sells that one, take the next bigger.` })),
        sum('swing', 2, 'seconds', (r) => ({ n: r.int(6, 80), deg: r.pick([45, 60, 90, 120, 135, 180]) }), ({ n, deg }) => deg / 360 / n * 60, ({ n, deg }, v) => ({ scene: { text: [`After its gears, a shaft turns ${n} times a minute. It swings an arm through ${deg} degrees. A full turn is 360. Leave starting and stopping aside.`] }, ask: 'How many seconds does the swing take?', slips: [[60 / n, `That’s a full turn. The arm swings only ${deg} degrees.`], [deg / 360 / n, 'That’s in minutes.']], why: `A full turn takes 60 ÷ ${n} seconds, and ${deg} ÷ 360 of that is ${v}. If that’s too slow, the ratio is too big.` })),
      ],
    },
    items: `
@all chain-far drives own
A motor sits at the back of a robot and has to drive a wheel at the front, 40 cm away.
? Which would do it well?
= A chain and two toothed wheels
= A toothed belt and two pulleys
- Two gears that touch each other ~ They’d each have to be about 40 cm across.
- A smooth belt, pulled hard, for a very heavy load ~ It holds only by rubbing, so it slips just when you need it.
> Gears suit short gaps. Chains and toothed belts reach across, and their teeth can’t slide.
@wrong stall motor peak own
? Someone plans a robot’s lift. Which line is a mistake?
- The lift needs 3 N·m, so we need more than that at the drum. ~ Right. You want some to spare.
= This motor gives 3 N·m when it’s jammed, so it fits exactly.
- With a bigger ratio, the motor works less hard. ~ Right, and the lift goes slower.
- Let’s time the lift once the ratio is picked. ~ Right. Enough torque at half the speed may be too slow.
> At its jammed torque a motor doesn’t turn at all. It just gets hot.
@sure more-power drives
? Gears of 20 to 1 make a motor 20 times as powerful.
= false
> They make it push about 20 times as hard and turn 20 times as slowly. Power is the two multiplied, so it stays the same, less a bit lost to rubbing.
@predict half peak own
One motor lifts weights with a string on its axle. You try light ones and heavy ones, and work out the power each time.
? Which weight gets the most power out of it?
- The lightest, since it spins fastest ~ It’s fast, but it’s hardly lifting anything.
- The heaviest it can barely hold ~ It’s pulling as hard as it can, and going nowhere.
= The one that halves its speed
< Too light or too heavy, and the power drops off.
> Power is speed times pull. At either end, one of the two is nearly nothing.
@order choose-ratio own
? You’re picking gears for an arm. Put the steps in order.
+ Work out the torque the arm needs at its worst spot
+ Divide by the torque your motor gives comfortably
+ Pick the next bigger ratio that you can buy
+ Work out how fast the arm will move with it
+ If that’s too slow, look for a stronger motor
> The torque comes first, since an arm that can’t lift isn’t slow. It’s stuck.`,
  }),
  skill({
    id: 'eng.motion', title: 'From turning to straight', facts: 'linkage screw cam own',
    idea: 'Most motors turn, and most jobs go straight. A drum that winds up a string is quick: each turn pulls in one trip around the drum. A screw is slow and very strong: each turn moves the nut by one step of its thread, and many hold still with the power off. Two equal hinged bars, side by side, keep a tray level all the way up. And a cam, a bump on a wheel, lifts something once each turn.',
    hint: 'How far does it go in one turn? Then count the turns.',
    example: `| In one turn | It moves
| A screw with 8 mm steps | 8 mm
| A drum 3 cm across | about 94 mm
> The drum goes almost 12 times as far.
> So the screw pushes many times as hard, though it loses more to rubbing.`,
    make: {
      number: [
        sum('screw-time', 1, 'seconds', (r) => ({ d: r.int(6, 60) * 5, l: r.pick([1, 2, 4, 5, 8]), n: r.int(4, 24) * 25 }), ({ d, l, n }) => d / l / n * 60, ({ d, l, n }, v) => ({ scene: { text: [`A lift rides on a screw that moves it ${l} mm in each turn. The motor turns the screw ${n} times a minute. The lift has to go up ${d} mm.`] }, ask: 'How many seconds does it take?', slips: [[d / n * 60, `That has the lift going 1 mm a turn. It goes ${l}.`], [d / l / n, 'That’s in minutes.']], why: `${d} ÷ ${l} = ${num(to(d / l, 2))} turns, and at ${n} a minute that’s ${v} seconds.` })),
        sum('drum', 1, 'cm', (r) => ({ d: r.int(2, 12), n: r.int(2, 20) / 2 }), ({ d, n }) => 3.14 * d * n, ({ d, n }, v) => ({ scene: { text: [`A string winds onto a drum ${d} cm across, in a single layer. The drum makes ${n} turns. Use 3.14 for π.`] }, ask: 'How much string does it pull in, in centimeters?', slips: [[d * n, 'That’s across the drum. The string goes around it.'], [3.14 * d / 2 * n, `${d} cm is all the way across already.`]], why: `Once around is 3.14 × ${d} = ${num(to(3.14 * d, 2))} cm. × ${n} is ${v}.` })),
        sum('rack', 'whole', 'mm', (r) => ({ t: r.int(10, 30), p: r.pick([2, 3, 4, 5]), n: r.int(2, 9) }), ({ t, p, n }) => t * p * n, ({ t, p, n }, v) => ({ scene: { text: [`A gear with ${t} teeth rolls along a flat bar that has matching teeth, one every ${p} mm. The gear makes ${n} turns.`] }, ask: 'How far does it move along the bar, in millimeters?', slips: [[t * n, 'That’s how many teeth go by. Each one is some millimeters.'], [t * p, 'That’s one turn.']], why: `${t} × ${p} = ${t * p} mm in one turn, and × ${n} is ${v}. Teeth can’t slip, so you can count on it.` })),
      ],
      predict: [['crank', (r) => {
        for (const want = r.int(0, 1) === 1; ;) {
          const a = r.int(2, 9), b = r.int(6, 16), c = r.int(6, 16), d = r.int(6, 18), all = [a, b, c, d].sort((x, y) => x - y), ends = all[0] + all[3], mids = all[1] + all[2]
          if (all[0] !== a || all[1] === a || Math.abs(ends - mids) < 2 || all[3] >= a + mids) continue
          const goes = ends < mids
          if (goes !== want) continue
          return { scene: { text: ['Four bars are hinged into a loop. For the shortest bar to spin all the way around, the shortest and the longest together must be no longer than the other two together.'], rows: [['Shortest', `${a} cm`], ['The others', `${b}, ${c} and ${d} cm`]] }, ask: 'You hold one of the bars next to the shortest still, and turn the shortest. Does it go all the way around?', options: [goes ? good('Yes') : opt('Yes', `${all[0]} + ${all[3]} = ${ends}, and the two in between make only ${mids}. It jams on the way.`), goes ? opt('No', `${all[0]} + ${all[3]} = ${ends}, and the two in between make ${mids}. That leaves it enough room.`) : good('No')], then: goes ? 'It spins, and the bar across from it rocks back and forth.' : 'It gets partway and stops. It can only rock.', why: `${all[0]} + ${all[3]} = ${ends}, against ${all[1]} + ${all[2]} = ${mids}.` }
        }
      }]],
    },
    items: `
@all screw-for screw own
? When is a screw a better choice than a drum and a string?
= It has to stay where it is when the power goes off
= A small motor has to push very hard
- It has to move a meter in half a second ~ A screw takes many turns for that. A drum takes a few.
- It has to follow a curve ~ A screw goes in one straight line.
> A screw with small steps gives up speed. It gets a hard push, and often a free brake.
@predict level linkage own
A tray rides on two bars of the same length, one above the other. Each is hinged to a post at one end and to the tray’s side at the other. The hinges on the post are as far apart as the ones on the tray.
? What does the tray do as the bars swing up?
- It tips backward ~ The two bars turn together, so neither pulls ahead of the other.
- It tips forward, then comes back ~ Bars of different lengths might do that.
= It stays level all the way
< It rises along a curve, and never spills a drop.
> The four hinges always make a slanted box with equal opposite sides. Loaders use the same trick to keep a bucket from tipping.
@wrong cam cam own
A cam is a wheel with a bump. A rod rests on top of it.
? Which line is wrong?
- The rod rises when the bump comes around. ~ Right.
- One bump lifts it once in each turn. ~ Right. Two bumps would lift it twice.
- The bump’s shape sets how gently it rises. ~ Right.
= The cam pulls the rod back down.
> It can only push. Gravity or a spring has to bring the rod back.
@sure drill own screw
? If a screw moves 2 mm in each turn, changing to one that moves 8 mm makes the lift 4 times as fast, with the motor at the same speed.
= true
> It also needs a good deal more torque for the same load. If the motor can’t give that, it slows down or stops.
@order travel own
In one turn, how far does each one move?
? Put them in order, the shortest first.
+ A screw with steps of 2 mm
+ A gear with 10 teeth, on a bar with a tooth every 3 mm
+ A drum 2 cm across
+ A wheel 10 cm across, rolling
> 2 mm, 30 mm, about 63 mm, and about 314 mm.`,
  }),
  skill({
    id: 'eng.feedback', title: 'Look, compare, correct', facts: 'pid onoff loop own',
    idea: '“Full power for three seconds” is a guess. “Go until the sensor says 1 meter” is feedback: look, compare, correct, over and over. The simplest kind is on or off, and it swings around the mark. Proportional pushes harder the farther off it is, so it eases in. Too much push, and it wobbles. Too little, and it stops short. PID adds two helpers. D brakes when things change fast. I adds up the error that won’t go away.',
    hint: 'Push = gain × how far off. Too much gain wobbles, too little stops short.',
    example: `| Off by | Push, at 2% a degree
| 40 degrees | 80%
| 10 degrees | 20%
| 3 degrees | 6%
> If the arm needs 6% just to beat the rubbing, it stops 3 degrees short.
> A higher gain gets it closer. Too high, and it starts to wobble.`,
    make: {
      number: [
        sum('push', 'whole', '%', (r) => { const k = r.pick([1, 2, 3, 4, 5]), goal = r.int(6, 24) * 5; return { k, goal, at: goal - r.int(2, Math.min(goal - 2, Math.floor(95 / k))) } }, ({ k, goal, at }) => k * (goal - at), ({ k, goal, at }, v) => ({ scene: { rows: [['The mark', `${goal} degrees`], ['The arm is at', `${at} degrees`], ['Gain', `${k}% for each degree off`]] }, ask: 'How hard does the motor push, in percent?', slips: [[k * at, 'That uses where it is. What counts is how far it still has to go.'], [goal - at, k === 1 ? 'That’s how far off it is.' : 'That’s how far off it is, in degrees. Multiply by the gain.']], why: `It’s ${goal - at} degrees off, and ${goal - at} × ${k} = ${v}%.` })),
        sum('droop', 1, 'degrees', (r) => ({ k: r.pick([0.5, 1, 1.5, 2, 2.5, 4]), f: r.int(3, 15) }), ({ k, f }) => f / k, ({ k, f }, v) => ({ scene: { text: [`An arm’s motor pushes ${k}% for each degree that it’s off. It takes ${f}% just to beat the rubbing, and with less than that the arm doesn’t move.`] }, ask: 'How many degrees short of the mark can it get stuck?', slips: [[f * k, 'Ask how far off it has to be to push that hard.'], [f, 'That’s in percent. Turn it into degrees with the gain.']], why: `It stops when gain × error is down to ${f}%. ${f} ÷ ${k} = ${v}. More gain would shrink that, and so would less rubbing.` })),
        sum('steps', 1, 'cm', (r) => ({ d: r.int(5, 20) * 10, p: r.pick([20, 30, 40, 50]), n: r.int(2, 4) }), ({ d, p, n }) => d * (1 - p / 100) ** n, ({ d, p, n }, v) => ({ scene: { text: [`A robot is ${d} cm from a wall. Each time it looks, it drives ${p}% of what’s left.`] }, ask: `How far from the wall is it after ${n} looks, in centimeters?`, slips: [[Math.max(0, d * (1 - n * p / 100)), 'It takes a share of what’s left each time, not of the whole way.'], [d * (1 - (1 - p / 100) ** n), 'That’s how far it has driven.']], why: `Each look leaves ${100 - p}% of the gap. ${d}${` × ${num(1 - p / 100)}`.repeat(n)} = ${v}. Quick at first, gentle at the end.` })),
        sum('cycle', 1, 'minutes', (r) => ({ lo: r.int(16, 21), gap: r.pick([1, 2, 3]), up: r.int(2, 8) / 10, down: r.int(1, 4) / 10 }), ({ gap, up, down }) => gap / up + gap / down, ({ lo, gap, up, down }, v) => ({ scene: { text: [`A heater turns on at ${lo} °C and off at ${lo + gap}. While it’s on, the room warms ${up} °C a minute. While it’s off, it cools ${down} °C a minute.`] }, ask: 'How many minutes is it from one switch-on to the next?', slips: [[gap / up, 'That’s only the time it’s on. The room has to cool again.'], [gap / down, 'That’s only the time it’s off.']], why: `${gap} ÷ ${up} minutes up and ${gap} ÷ ${down} down: ${v}. Closer settings would keep the room steadier, and switch the heater more often.` })),
      ],
      choose: [['read-graph', (r) => {
        const kind = r.pick(['ease', 'settle', 'short', 'swing'] as const), v = r.pick(RUNS[kind])
        const chart: Diagram = { kind: 'chart', form: 'trend', title: 'An arm’s angle, in degrees', along: v.map((_, i) => `${i} s`), values: [...v], step: 20 }
        const off = { ease: 'Then it would reach 80 and stay, without going past.', settle: 'Then it would go over 80 first, and end up on 80.', short: 'Then it would go flat below 80.', swing: 'Then the ups and downs would stay as big as they started.' }
        return { scene: { text: ['An arm is told to go to 80 degrees.'], chart }, ask: 'What does the arm do?', options: (Object.keys(TOLD) as (keyof typeof TOLD)[]).map((k) => (k === kind ? good(TOLD[k]) : opt(TOLD[k], off[k]))), why: FIX[kind] }
      }]],
    },
    items: `
@predict tired-battery loop own
A robot drives by the clock: full power for three seconds is 2 meters. That was measured on a fresh battery. Now the battery’s half empty.
? Where does the robot stop?
- At 2 meters, since the time is the same ~ The time is. The speed isn’t.
= Short of 2 meters
- Past 2 meters ~ A tired battery drives the motors slower, not faster.
< It stops early, and has no idea.
> Nothing looked at how far it had gone. A sensor on the wheel would have kept it going.
@all feedback loop own
? Which of these use feedback?
= A fridge that starts cooling when it gets too warm inside
= Your hand, as you fill a glass and watch the water
= A robot that steers back when its sensor loses the line
- A toaster that runs for two minutes ~ It never looks at the bread.
- Sprinklers that come on at 6 every morning ~ They come on in the rain, too.
> Ask what it’s looking at. If it’s only the clock, it isn’t feedback.
@wrong pid pid own
? Someone explains PID. Which line is wrong?
- P pushes harder when it’s farther off. ~ Right.
- D pushes back when it’s closing in fast, like a brake. ~ Right.
- I adds up small errors that hang around. ~ Right. After a while, they add up to a push.
= Turn all three up, and it gets there faster and steadier.
> Too much P or I, and it goes past the mark and wobbles. People often start with P alone, and add only what’s missing.
@sure more-gain loop pid
? If a robot’s arm wobbles around its mark, more gain on P will usually calm it.
= false
> It’s already pushing too hard for how far off it is. Turn P down, or add some D.
@order tune pid own
? An arm needs tuning. Put the steps in order.
+ Set all three to zero, and check that the sensor reads right
+ Raise P until the arm gets there fast but wobbles
+ Add D until the wobble is gone
+ Only if it still stops short, deal with that
> Check the sensor first. No tuning can fix a wrong number. And stay out of the arm’s reach, since it’s meant to wobble.`,
  }),
  skill({
    id: 'eng.wire', title: 'Wires, plugs and fuses', facts: 'wires amps fuse harness own',
    idea: 'Every wire has a little resistance. So a long thin one uses up some of your volts before the motor sees them. A thicker or shorter one loses less. A fuse is a weak link on purpose. It sits near the battery and melts before the wire gets too hot, so its size has to suit the wire. Never put in a bigger one to stop it blowing. And wires fail where they bend and rub, so hold them down.',
    hint: 'Lost volts = amps × ohms, out and back. The fuse guards the wire.',
    example: `| Battery | 12 V
| Current | 10 A
| Wire, 1 m out and 1 m back | 2 × 0.0209 ohms
| Lost on the way | 10 × 0.0418, about 0.42 V
> The motor gets about 11.6 volts.
> The current goes out and comes back, so both wires count.`,
    make: {
      number: [
        sum('lost', 2, 'volts', (r) => { const g = r.pick(GAUGES); return { g, m: r.int(2, 8) / 4, a: r.int(Math.ceil(SAFE[g] / 2), SAFE[g]) } }, ({ g, m, a }) => a * 2 * m * WIRE[g], ({ g, m, a }, v) => ({ scene: { text: [`A motor draws ${a} amps. It’s ${m} meters from the battery, with one wire out and one back. The wire has ${WIRE[g]} ohms for each meter. On a short run inside a machine, it’s safe up to ${SAFE[g]} amps.`] }, ask: 'How many volts are lost in the wires?', slips: [[a * m * WIRE[g], 'The current comes back too, so there’s twice as much wire.'], [2 * m * WIRE[g], 'Those are the ohms. Multiply by the amps.']], why: `${num(2 * m)} m of wire is ${num(to(2 * m * WIRE[g], 4))} ohms. × ${a} amps is ${v} volts.` })),
        sum('motor-gets', 1, 'volts', (r) => { for (;;) { const b = r.pick([12, 24]), g = r.pick([14, 16, 18, 20, 22] as const), m = r.int(3, 8) / 4, a = r.int(Math.ceil(SAFE[g] / 2), SAFE[g]); if (a * 2 * m * WIRE[g] > 0.15) return { b, g, m, a } } }, ({ b, g, m, a }) => b - a * 2 * m * WIRE[g], ({ b, g, m, a }, v) => ({ scene: { text: [`On a short run inside a machine, this wire is safe up to ${SAFE[g]} amps.`], rows: [['Battery', `${b} volts`], ['Current', `${a} amps`], ['Wire', `${num(2 * m)} meters, there and back`], ['Resistance', `${WIRE[g]} ohms a meter`]] }, ask: 'How many volts does the motor get?', slips: [[a * 2 * m * WIRE[g], 'That’s what the wire uses up. Take it from the battery’s.'], [b, 'That’s at the battery. Some is lost on the way.']], why: `The wire uses ${a} × ${num(2 * m)} × ${WIRE[g]} = ${num(to(a * 2 * m * WIRE[g], 2))} volts, and ${b} less that is ${v}.` })),
      ],
      choose: [['which-fuse', (r) => {
        const i = r.int(2, 6), f = FUSES[i], draw = Math.floor(f * 0.75), wire = r.int(Math.ceil(f), Math.ceil(FUSES[i + 1]) - 1), others = [...FUSES.slice(0, i).filter((x) => x < draw).slice(-1), ...FUSES.slice(i + 1)].slice(0, 3)
        return { scene: { rows: [['The wire is safe to', `${wire} amps`], ['The motor draws', `up to ${draw} amps`]] }, ask: 'Which fuse goes in, by the battery?', options: [good(`${f} amps`), ...others.map((x) => opt(`${x} amps`, x < draw ? 'It would blow while everything is working.' : `Between ${wire} and ${x} amps, the wire would overheat and the fuse would let it.`))], why: `It has to let ${draw} amps through all day, and give up before the wire’s ${wire}.` }
      }]],
    },
    items: `
@predict bigger fuse own
A 10-amp fuse on a robot keeps blowing. Someone puts in a 30-amp one, and the robot runs. The wire is good for 12 amps.
? What’s the danger now?
- None, since it runs ~ Whatever made the first fuse blow is still there.
= The wire is now the weakest link
- The battery starts to run backward ~ A fuse can’t turn the current around.
< At 25 amps the fuse sits there quietly while the wire’s covering melts.
> A fuse that keeps blowing is telling you something. Look for a jammed motor or two bare wires that touch.
@all lasts harness own
Which of these help a wire on a moving arm last?
? Pick every one.
= A loop of slack where the arm bends
= A clip that holds the wire just before its plug
= A rubber ring where it goes through a plate
= A sleeve over it where it might rub
- Pulling it tight so that it looks tidy ~ Then each move tugs at the plug.
- Bending it sharply, always at the same spot ~ The strands get tired and break there, like a paper clip.
> Plugs are for current. Let something else take the pull.
@sure thin-wire wires own
Wire sizes are numbers, and a bigger number is a thinner wire.
? Going from size 12 to size 18 makes the resistance of each meter about 4 times as big.
= true
> Every three sizes, it about doubles: 12 to 15, then 15 to 18.
@wrong intermittent harness own
A robot stops now and then, and starts again by itself.
? Which step is the least use in finding out why?
- With the motors unplugged and the rest switched on, wiggle each wire. ~ Good. If its lights go out, you’ve found the spot, and nothing can move.
- Tug gently at every plug. ~ Good. A loose one is a common cause.
- Look for a wire that has rubbed on an edge. ~ Good. It touches metal only now and then.
= Rewrite the program from the start.
> If it works, stops and works again, think of something loose before you think of the code.
@order fault fuse own
A fuse has blown. Put the steps in order.
? What do you do?
+ Unplug the battery
+ Look for what caused it: a jam, or bare wires that touch
+ Fix that
+ Put in a new fuse of the same size
+ Plug the battery in and watch
> Same size, every time. The number was picked for the wire, and the wire hasn’t changed.`,
  }),
] }
