// Waves and light: sound, shaking in time, and how light bends.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, sum, to } from '../help.ts'

export const WAVES: Unit = { title: 'Waves and light', skills: [
  skill({
    id: 'sci.phys.waves', title: 'Waves and sound', facts: 'wave sound thunder hearing sonar strings own',
    idea: 'A wave moves energy along and leaves the stuff where it was. A stadium wave goes all the way around, and people stay at their seats. Sound is a wave of squeezes in the air. More squeezes a second make a higher note. People can hear about 20 to 20,000 a second. Sound goes about 340 meters a second in air, and over four times that in sea water. In empty space there’s nothing to squeeze, so there’s no sound.',
    hint: 'Speed = squeezes per second × the length of one wave.',
    example: `| A note | 170 squeezes a second, or 170 Hz
| Speed of sound in air | 340 m/s
| Length of one wave | 340 ÷ 170 = 2 m
> Hz is short for hertz: times per second. It’s called the frequency.
> Double the frequency, and each wave is half as long. The speed stays the same.`,
    make: {
      number: [
        sum('thunder', 1, 'km', (r) => by(r, 2, 25, 0.5), (t) => t * 0.34, (t, v) => ({ scene: { text: [`You see lightning, and ${t} seconds later you hear the thunder. Sound goes 340 m/s, and the light takes almost no time.`] }, ask: 'How far away was the lightning, in kilometers?', slips: [[t, 'Sound takes about 3 seconds for each kilometer.'], [t * 340, 'That’s in meters.']], why: `340 × ${t} = ${num(to(340 * t, 0))} meters, or ${v} km. If you can hear thunder, lightning is close enough to strike near you, so go indoors.` })),
        sum('length', 2, 'meters', (r) => r.int(8, 120) * 10, (f) => 340 / f, (f, v) => ({ scene: { text: [`A note has a frequency of ${num(f)} Hz. Sound goes 340 m/s in air.`] }, ask: 'How long is one wave, in meters?', slips: [[f / 340, 'That’s upside down. More waves a second means shorter ones.']], why: `In one second, ${num(f)} waves fill 340 meters. 340 ÷ ${num(f)} = ${v}.` })),
        sum('sonar', 0, 'meters', (r) => by(r, 0.2, 9, 0.1), (t) => t * 750, (t, v) => ({ scene: { text: [`A ship sends a ping straight down, and the echo comes back after ${t} seconds. Sound goes about 1,500 m/s in sea water.`] }, ask: 'How deep is the water, in meters?', slips: [[t * 1500, 'The ping went down and came back. That’s the whole trip.'], [t * 170, 'That’s the speed of sound in air. The ping went through water.']], why: `1,500 × ${t} = ${num(to(1500 * t, 0))} meters there and back. Half of it is ${v}.` })),
      ],
    },
    items: `
@predict ripples wave
A ball floats on a pond. You make ripples, and they pass under the ball.
? What does the ball do?
- It rides along with the ripples to the shore ~ The ripples travel. The water they travel through stays, and the ball with it.
= It bobs up and down where it is
- It drifts toward you, against the ripples ~ Nothing pulls it back toward you.
< It goes up, down and a little to and fro, and ends up where it was.
> The wave carries energy to the shore, not water.
@all higher-note strings
? Which of these make a guitar string’s note higher?
= Tightening it
= Pressing it down at a fret, so that less of it can swing
= Swapping it for a thinner one of the same metal
- Plucking it harder ~ It swings wider, so it’s louder. The number of swings a second hardly changes.
> Shorter, tighter and lighter strings swing back and forth more often.
@wrong space-film wave own
Far out in space, a spaceship blows up. People watch from another ship some way off.
? Which line couldn’t happen?
- They see the flash. ~ It could. Light crosses empty space.
= They hear the bang a moment later.
- A piece hits their hull, and they hear the knock. ~ It could. The hull and the air inside carry the sound.
- They see the flash before any piece reaches them. ~ It could. Light is far faster.
> Between the ships there’s nothing to squeeze, so the sound has no way across.
@sure louder sound own
? When you shout, the sound reaches your friend sooner than when you talk.
= false
> It’s louder, not faster. In the same air, both go at about 340 meters a second.
@order media sound sonar
? Put these in order by how fast sound goes through them, slowest first.
+ Air
+ Sea water
+ Steel
> About 340, 1,500 and 5,000 meters a second. Stiffer stuff passes the squeeze on faster.`,
  }),
  skill({
    id: 'sci.phys.resonance', title: 'Shaking in time', facts: 'resonance flutter strings own',
    idea: 'Most things that can swing or ring have a beat of their own: a swing, a wine glass, a guitar string. Push at that beat and small pushes add up, since each one comes just when it helps. At another beat they get in each other’s way. This is resonance. It isn’t behind every big shake, though. The Tacoma Narrows bridge twisted itself apart in 1940 in a wind that didn’t have to pulse. Engineers call that flutter.',
    hint: 'Small pushes add up only when they come at the thing’s own beat.',
    example: `| A swing’s own beat | 3 seconds, there and back
| Push every 3 seconds | each push helps, and it goes higher
| Push every 4 seconds | some pushes help, and some slow it down
> The push doesn’t have to be big. It has to be on time.
> The beat hardly depends on how high it’s swinging.`,
    make: {
      number: [
        sum('own-beat', 1, 'seconds', (r) => ({ n: r.int(6, 25), t: by(r, 1.6, 3.6, 0.1) }), ({ n, t }) => Math.round(n * t) / n, ({ n, t }, v) => ({ scene: { text: [`A swing goes there and back ${n} times in ${Math.round(n * t)} seconds.`] }, ask: 'You want to push once each time it comes back. How many seconds apart are your pushes?', slips: [[n / Math.round(n * t), 'That’s how many times it swings each second.'], [Math.round(n * t) / n / 2, 'That’s one way only. It has to come back to you.']], why: `${Math.round(n * t)} seconds ÷ ${n} trips = ${v}.` })),
        sum('fret', 0, 'Hz', (r) => ({ f: r.int(80, 330), l: r.pick([64, 65, 66]), s: r.int(30, 58) }), ({ f, l, s }) => f * l / s, ({ f, l, s }, v) => ({ scene: { text: [`A guitar string swings along ${l} centimeters and sounds at ${f} Hz. You press it at a fret, so only ${s} centimeters can swing. Half the length would double the frequency.`] }, ask: 'What’s its frequency now?', slips: [[f * s / l, 'That would be lower. A shorter string sounds higher.'], [f + l - s, 'It goes by how many times shorter it is, not by the difference.']], why: `${l} ÷ ${s} is ${num(to(l / s, 3))}, so it swings that many times as often: ${f} × ${l} ÷ ${s} = ${v} Hz.` })),
        sum('octaves', 0, 'Hz', (r) => ({ f: r.int(28, 220), n: r.int(1, 4) }), ({ f, n }) => f * 2 ** n, ({ f, n }, v) => ({ scene: { text: [`A note has a frequency of ${f} Hz. Going up an octave doubles the frequency.`] }, ask: `What’s the frequency ${n === 1 ? 'one octave' : `${['', '', 'two', 'three', 'four'][n]} octaves`} higher?`, slips: [[f * (n + 1), 'Each octave doubles what the last one reached.'], [f * 2 * n, 'Double it once for each octave. Don’t multiply by twice the number of them.']], why: `${f}${' × 2'.repeat(n)} = ${v} Hz.` })),
      ],
      predict: [['timing', (r) => {
        const beat = r.pick([2, 3, 4]), on = r.bool(), gap = beat * (on ? r.pick([1, 2, 3]) : r.pick([1.5, 2.5]))
        return { scene: { text: [`A swing takes ${beat} seconds to go there and back. With each push the same, you give it a small push forward every ${gap} seconds.`] }, ask: 'What happens after many pushes?', options: [on ? good('It swings higher and higher, until rubbing eats up each push') : opt('It swings higher and higher, until rubbing eats up each push', `Every second push meets it coming the other way and undoes the one before.`), on ? opt('It never gets going, since the pushes undo each other', `Every ${gap} seconds it’s back at the same place, so each push helps.`) : good('It never gets going, since the pushes undo each other')], then: on ? (gap === beat ? 'Each push comes just as it starts forward.' : `It gets a push every ${gap === 2 * beat ? 'second' : 'third'} time, and each of them helps.`) : 'One push helps, and the one after it undoes that.', why: on ? 'Pushes add up when they come at the swing’s own beat. Skipping a few swings is fine.' : 'Half a swing off, the push is against the way it’s moving.' }
      }]],
    },
    items: `
@wrong tacoma flutter own
? Someone explains the Tacoma Narrows bridge’s fall. Which line is wrong?
- It fell in November 1940, a few months after it opened. ~ Right. It opened that July.
- Its deck twisted one way and then the other. ~ Right.
- Each twist changed how the wind pushed on it, and that fed the next twist. ~ Right. That’s flutter.
= The wind came in gusts that matched the bridge’s own beat.
> The wind didn’t need a beat. The bridge’s own motion set the timing, and it took energy from the wind with every twist.
@all which-resonance resonance own
? Which of these are resonance?
= Pushing a child on a swing, higher each time
= A held note making a glass hum
- A glass breaking when it hits the floor ~ That’s one hard knock. Nothing builds up in time.
- A door slamming in the wind ~ A single push does that.
> Look for many small pushes at the thing’s own beat, adding up.
@sure small-push resonance
? Pushes too small to notice at first can get a heavy swing moving a lot.
= true
> Each one adds a little, as long as it comes at the right moment.
@choose footbridge resonance own
Many people are crossing a light footbridge. They’re asked not to walk in step.
? Why?
= So their footfalls don’t add up at the bridge’s own beat
- So the bridge has less weight on it at any one time ~ They weigh the same, in step or out of it.
- So they get across faster and nobody has to wait ~ Walking out of step isn’t any faster.
- So the noise doesn’t bother people who live nearby ~ A footbridge in the woods would have the same rule.
> In step, everyone’s small push comes at the same moment. If that’s the bridge’s beat, it starts to sway.
@order build resonance own
? Put in order how a swing builds up.
+ You give it one small push
+ It swings out and comes back to you
+ You push again, just as it starts to move away
+ After many turns like that, it goes much higher
+ Rubbing takes as much from each swing as your push puts in, and it gets no higher
> The size it ends at is where what’s put in and what’s lost are equal.`,
  }),
  skill({
    id: 'sci.phys.light', title: 'Light', facts: 'lightspeed behave rainbow eye lens index scatter own',
    idea: 'Light goes about 300,000 kilometers a second in empty space, and slower in water or glass. When it slows down at an angle, it bends. That’s why a straw looks broken at the water, and how a lens brings light together. Colors bend by slightly different amounts, so raindrops can fan sunlight out into a rainbow. And a thing’s color is the part of the light that it sends back. A red shirt soaks up most of the rest.',
    hint: 'Light bends where it changes speed. A thing’s color is the light it sends back.',
    example: `| What light goes through | How many times slower
| Air | hardly at all
| Water | 1.33
| Diamond | 2.42
> In water it goes 300,000 ÷ 1.33, about 226,000 km/s.
> The bigger the number, the more light bends on the way in. That’s part of why a diamond glitters.`,
    make: {
      number: [
        sum('delay', 1, 'minutes', (r) => r.int(56, 400), (d) => d / 18, (d, v) => ({ scene: { text: [`A rover on Mars is ${d} million kilometers away today. Its radio signal goes at the speed of light, 300,000 km/s.`] }, ask: 'How many minutes does the signal take to get here?', slips: [[d / 0.3, 'That’s in seconds.'], [d / 9, 'That’s there and back.']], why: `${d} million ÷ 300,000 = ${num(to(d / 0.3, 0))} seconds. ÷ 60 is ${v} minutes. So nobody can steer it live.` })),
        sum('mirror', 1, 'meters', (r) => { const d = by(r, 1.5, 6, 0.1); return { d, s: by(r, 0.3, 1.1, 0.1) } }, ({ d, s }) => 2 * (d - s), ({ d, s }, v) => ({ scene: { text: [`You stand ${d} meters from a flat mirror. Your image is as far behind it as you are in front. You step ${s} meters closer.`] }, ask: 'How far away from you is your image now, in meters?', slips: [[2 * d - s, 'Your image steps closer too.'], [d - s, 'That’s how far the mirror is. Your image is as far again behind it.'], [2 * d, 'That’s before you moved.']], why: `You’re ${num(to(d - s, 1))} meters from the mirror, and your image is as far behind it: ${v}.` })),
        sum('moon', 0, 'kilometers', (r) => by(r, 2.39, 2.7, 0.01), (t) => t * 150_000, (t, v) => ({ scene: { text: [`A laser flash goes to a mirror on the Moon and comes back after ${t} seconds. Light goes 300,000 km/s.`] }, ask: 'How far away is the Moon then, in kilometers?', slips: [[t * 300_000, 'That’s there and back.']], why: `300,000 × ${t} = ${num(to(300_000 * t, 0))} km for the whole trip. Half of it is ${v}.` })),
        sum('angle', 0, 'degrees', (r) => r.int(8, 80), (a) => 180 - 2 * a, (a, v) => ({ scene: { text: [`A beam of light hits a flat mirror. It makes an angle of ${a} degrees with the mirror’s surface, and it leaves at the same angle on the other side.`] }, ask: 'What’s the angle between the beam coming in and the beam going out, in degrees?', slips: [[2 * a, 'Those are the two angles next to the mirror. The beams have what’s left between them.'], [180 - a, 'Take both angles away.']], why: `Along the mirror there are 180 degrees. 180 − ${a} − ${a} = ${v}.` })),
      ],
    },
    items: `
@all rainbow rainbow
? What does it take to see a rainbow?
= The Sun behind you
= Water drops in the air in front of you
= Sunlight that reaches the drops
- Rain falling where you’re standing ~ Only the drops you’re looking at matter. You can be dry.
- The Sun in front of you, behind the rain ~ The light turns back inside the drops, so it comes back toward the Sun’s side.
> Next time it rains while the Sun is low, turn your back to the Sun and look.
@predict ball-green behave own
A ball sends back only red light. You put it in a dark room and shine a pure green light on it.
? What color does the ball look?
- Red ~ There’s no red light in the room for it to send back.
- Green ~ It soaks up green. That’s part of what makes it red.
= Nearly black
< It looks like a dark ball in a green room.
> Color isn’t only in the ball. It takes the right light too.
@wrong nearsighted eye lens
? Someone explains why a nearsighted person sees a far sign as a blur. Which line is wrong?
- Light from the sign comes together too soon, in front of the retina. ~ Right.
- By the time it gets to the retina, it has spread out again. ~ Right, and that’s the blur.
- Things close by can still look sharp. ~ Right.
= Glasses that bring the light together even sooner fix it.
> The light already meets too soon. Those glasses spread it a little first, so that it meets on the retina.
@sure sunset scatter
At sunset, sunlight comes in low and goes through much more air to reach you.
? The Sun looks redder then because the air has scattered much of the blue light out of its path.
= true
> Air scatters blue more than red. That scattered blue is what makes the rest of the sky blue by day.
@order drop rainbow behave
? Put a ray’s trip through a raindrop in order, in a rainbow.
+ Sunlight enters the drop, slows down and bends
+ It bounces off the inside of the far wall
+ It leaves the drop and bends again, with its colors spread out
+ One of the colors reaches your eye
> Each drop sends you one color at a time. The whole bow is millions of drops, each at its own angle.
@sure pool index own
? Light travels more slowly in water than in air.
= true
> It’s about 1.33 times slower. That change of speed is what bends it, and why a pool looks less deep than it is.`,
  }),
] }
