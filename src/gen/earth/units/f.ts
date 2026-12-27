// Out there: what makes planets different, how to change an orbit, how stars live
// and end, what's read from their light, and how other worlds are found.

import { good, num, opt, skill, type Draft, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import { by, sum, to, until } from '../help.ts'

/** Lines of light each element takes out, in nanometers. */
export const LINES = { Hydrogen: [434, 486, 656], Helium: [447, 588, 668], Sodium: [589, 590], Calcium: [393, 397], Magnesium: [517, 518] } as const
type Element = keyof typeof LINES
const ELEMENTS = Object.keys(LINES) as Element[]
const curve = (values: readonly number[], along: readonly string[]): Diagram => ({ kind: 'chart', form: 'trend', title: 'Brightness of a star, in %', along: [...along], values: [...values], step: 1, base: 95 })
/** Half of one long orbit that touches both paths, in months. */
const trip = (a: number): number => ((1 + a) / 2) ** 1.5 / 2 * 12

export const OUT: Unit = { title: 'Out there', skills: [
  skill({
    id: 'earth.planets', title: 'What makes a planet what it is', facts: 'sheet venus mars jupiter own',
    idea: 'Near the Sun the planets are small and rocky. Far out they’re huge, and mostly gas or ices. But distance isn’t all of it. Venus is hotter than Mercury, though it’s farther out, because its thick air holds the heat in. Mars is farther out still, with hardly any air, so it’s cold, and liquid water can’t last there.',
    hint: 'How far from the Sun, how big, and how much air?',
    example: `| | Venus | Earth | Mars
| From Sun, million km | 108 | 150 | 228
| Air pressing down | 92 | 1 | 0.01
| Average | 464°C | 15°C | −65°C
> The air’s push is counted in Earths. Venus has nearly the same size as we do, and 92 times the air.
> Mercury is closest in, with no air to speak of. It averages 167°C, far cooler than Venus.`,
    make: {
      number: [
        sum('earths-in', 0, 'Earths', (r) => { const known = [['Jupiter', 11], ['Saturn', 9.1], ['Uranus', 4], ['Neptune', 3.9]] as const, k = r.int(0, 9); return k < 4 ? known[k] : ([null, by(r, 1.4, 9, 0.1)] as const) }, ([, w]) => w ** 3, ([name, w], v) => ({
          scene: { text: [`${name ?? 'A planet of another star'} is about ${num(w)} times as wide as the Earth.`] }, ask: 'About how many Earths would fill it, if they were melted down to leave no gaps?',
          slips: [[w, 'That’s how many fit in a row across it.'], [w * w, 'That’s how many times the Earth’s surface it has. A ball has depth too.'], [3 * w, 'Multiply three of them together. Don’t add.']],
          why: `Wide, deep and high: ${num(w)} × ${num(w)} × ${num(w)} is ${v}.` })),
        sum('mars-clock', 1, 'hours', (r) => r.int(3, 32), (n) => 0.7 * n, (n, v) => ({
          scene: { text: ['A day on Mars is 24.7 hours long, from noon to noon. A team on Earth starts work each day at the same time by the rover’s clock.'] }, ask: `After ${n} of the rover’s days, how many hours later in all has their start slid?`,
          slips: [[24.7 * n, 'That’s all the hours that went by. Compare with days of 24 hours.'], [0.7, 'That’s for one day.']], why: `0.7 hours a day, for ${n} days: ${v}. In about five weeks it goes all the way around the clock.` })),
      ],
      predict: [['rock-or-gas', (r): Draft => {
        // Rock is squeezed harder the bigger the planet. The line is Weiss and Marcy’s, 2014, for planets up to 1.5 Earths wide.
        const rock = r.bool(), wide = rock ? by(r, 0.4, 1.5, 0.1) : by(r, 3.5, 12, 0.5), dense = rock ? Math.round((2.43 + 3.39 * wide) * r.int(92, 108) / 10) * 100 : r.int(6, 17) * 100
        return { scene: { text: ['A made-up planet of another star. Water is 1,000 kg for each cubic meter, and ordinary rock is about 3,000.'], rows: [['Width', `${num(wide)} times the Earth’s`], ['Density', `${num(dense)} kg for each cubic meter`]] }, ask: 'What’s it mostly made of?', options: [rock ? good('Rock and metal') : opt('Rock and metal', 'Then it would be denser than rock, squeezed as it is.'), rock ? opt('Gas, or ices, or both', 'They’re far lighter than that, even when they’re squeezed.') : good('Gas, or ices, or both')],
          then: rock ? 'You could stand on it, at least in a good suit.' : 'There’s no ground on it to stand on.', why: 'How heavy it is for its size gives it away. The Earth has 5,500 kg for each cubic meter, and Saturn under 700, less than water.' }
      }]],
    },
    items: `
@predict land-jupiter jupiter
A probe drops into Jupiter with no parachute.
? What does it hit?
- A crust of rock, under the clouds ~ There isn’t one. It’s hydrogen and helium nearly all the way.
- An ocean of water ~ There may be water in the clouds, but no sea.
= Nothing. It’s crushed and melted first
< It falls through thicker and thicker gas until the pressure and the heat destroy it.
> Deep down the hydrogen is squeezed into a liquid, bit by bit. There’s no line where the sky ends and the ground begins.
@wrong four-planets venus mars sheet jupiter
? Which line is wrong?
- Venus takes longer to turn once than to go around the Sun. ~ Right: it takes 243 Earth days to turn and 225 to go around.
- The tallest volcano known in the solar system is on Mars. ~ Right: Olympus Mons, over twice as high as Everest.
- Jupiter turns once in about 10 hours. ~ Right. The biggest planet has the shortest day.
= The planets get steadily colder with distance, with no exceptions.
> Venus is farther out than Mercury, and about 300 degrees hotter on average.
@all venus-why venus sheet mars
? What makes Venus so hot?
= It has about 92 times as much air pressing down as we do
= Its air is nearly all carbon dioxide
- It’s the planet nearest to the Sun ~ That’s Mercury, and it’s cooler.
- It’s much bigger than the Earth ~ It’s a little smaller.
- Its day is short, so it never cools off ~ Its day is one of the longest there are.
> Mars has the same kind of gas and is freezing. It’s farther out, and it has hardly any. So how much there is matters as much as what it is.
@sure mars-water mars
? You could pour a glass of water on a warm spot on Mars, and it would stay a puddle.
= false
> The air there presses with about a hundredth of what we’re used to. Water boils away or freezes, or does both at once.
@order by-width sheet
? Order these by how wide they are, widest first.
+ Jupiter
+ Saturn
+ Neptune
+ The Earth
+ Mars
+ The Moon
> Jupiter is about 11 Earths wide. Mars is about half of one, and the Moon about a quarter.
@word floats sheet
? One planet is less dense than water. If you had a big enough bathtub, it would float. Which one?
= Saturn
- Jupiter ~ It’s mostly gas too, but squeezed harder: 1.3 times as dense as water.
- Neptune ~ It’s about 1.6 times as dense as water.
- Uranus ~ It’s about 1.3 times as dense as water.
> It has 687 kg in each cubic meter, and water has 1,000. The rings would be a problem in the tub.`,
  }),
  skill({
    id: 'earth.orbits', title: 'How to change an orbit', facts: 'laws hohmann height own',
    idea: 'Closer in, an orbit is faster and shorter. The rule is that the time, squared, goes with the distance, cubed. To climb, you speed up for a moment, and the far side of your orbit rises. Up there you’re going slower than you were below. And you can’t aim at a planet. You aim at where it’s going to be.',
    hint: 'A burn here changes the height on the other side.',
    example: `| Planet | Distance, in Earths | Year, in Earth years
| Venus | 0.72 | 0.62
| Mars | 1.52 | 1.88
| Jupiter | 5.20 | 11.9
> Jupiter: 5.2 × 5.2 × 5.2 is about 141, and 11.9 × 11.9 is about 142. The gap is only from rounding.
> It has 5.2 times as far to go around, but it takes nearly 12 times as long. So it’s also going slower.`,
    make: {
      number: [
        sum('its-year', 1, 'years', (r) => by(r, 0.3, 32, r.pick([0.1, 0.5])), (a) => a ** 1.5, (a, v) => ({
          scene: { text: [`A made-up planet goes around the Sun at ${num(a)} times the Earth’s distance. Count its year in Earth years, and its distance in Earths. Then year × year = distance × distance × distance.`] }, ask: 'How long is its year, in Earth years?',
          slips: [[a ** 3, 'That’s its year times itself. Take the square root.'], [a, 'It also moves slower out there, so its year grows faster than its distance.'], [a * a, 'Three factors of the distance, then the square root.']],
          why: `${num(a)} × ${num(a)} × ${num(a)} is ${num(to(a ** 3, 3))}, and the square root of that is ${v}.` })),
        sum('its-distance', 1, 'times', (r) => by(r, 1.5, 90, 0.5), (t) => Math.cbrt(t * t), (t, v) => ({
          scene: { text: [`A comet comes back every ${num(t)} years. For its average distance from the Sun, counted in Earths: the distance, cubed, is the time in years, squared.`] }, ask: 'How many times the Earth’s distance is that?',
          slips: [[t * t, 'That’s the distance, cubed. What number gives that when it’s cubed?'], [t ** 1.5, 'That’s for finding the time from the distance.'], [t, 'It would be the same only for the Earth itself.']],
          why: `${num(t)} × ${num(t)} = ${num(t * t)}. The number that gives that when it’s cubed is ${v}.`, look: 'Try whole numbers first: cube 5, cube 10, and close in.' })),
        sum('the-trip', 0, 'months', (r) => r.pick([1.52, 5.2, 9.5, 19.2, 30.1, ...Array.from({ length: 40 }, (_, i) => to(1.3 + i * 0.1, 1))]), (a) => trip(a), (a, v) => ({
          scene: { text: [`A spacecraft leaves the Earth for ${a === 1.52 ? 'Mars' : a === 5.2 ? 'Jupiter' : a === 9.5 ? 'Saturn' : a === 19.2 ? 'Uranus' : a === 30.1 ? 'Neptune' : 'a made-up planet'}, ${num(a)} times as far from the Sun. The cheapest way is half of a long orbit that touches both. Its average distance is halfway between 1 and ${num(a)}. A full orbit’s time in years, squared, is its average distance, cubed.`] }, ask: 'How many months does the trip take?',
          slips: [[2 * trip(a), 'That’s the whole orbit. The trip is half of it.'], [trip(a) / 12, 'That’s in years.'], [a ** 1.5 * 6, 'That’s half of the planet’s own orbit. Use the average of 1 and its distance.']],
          why: `The average is ${num(to((1 + a) / 2, 3))}. Cubed, and then the square root, is ${num(to(((1 + a) / 2) ** 1.5, 2))} years. Half of that is ${v} months.`, look: 'Average, cube, square root, half, then months.' })),
      ],
      predict: [['burn', (r): Draft => {
        const low = r.bool(), ahead = r.bool(), craft = r.pick(['A spacecraft', 'A probe', 'A satellite']), body = r.pick(['the Earth', 'Mars', 'the Moon', 'Venus']), opts = [['The far side of the orbit gets higher', ahead], ['The far side of the orbit gets lower', !ahead]] as const, spot = low ? 'lowest' : 'highest'
        return { scene: { text: [`${craft} goes around ${body} on a stretched-out orbit. At its ${spot} point it fires its engine for a few seconds, ${ahead ? 'pushing itself forward' : 'pushing against the way it’s going'}.`] }, ask: 'What happens to the orbit?', options: [...opts.map(([t, ok]) => (ok ? good(t) : opt(t, `It’s going ${ahead ? 'faster' : 'slower'} now, so it ${low ? (ahead ? 'coasts farther up' : 'can’t coast up as far') : ahead ? 'won’t fall as far' : 'falls farther'} before it turns back.`))), opt(`The point where it fired gets ${ahead ? 'higher' : 'lower'}`, 'It comes back through that same spot, once each time around.')],
          then: `Its ${low ? 'highest' : 'lowest'} point ${ahead ? 'rises' : 'drops'}.`, why: 'After the burn it coasts, so its path still goes through the place where it fired. What changes is how far away it gets on the opposite side.' }
      }]],
    },
    items: `
@predict catch-up laws own
You’re in orbit, 10 km behind a space station on the very same path. You fire your engine to go faster, straight at it.
? What happens over the next trip around?
- You catch up quickly ~ You would on a road. Here, going faster lifts you onto a longer orbit.
= You fall farther behind
- You stay 10 km behind ~ Your orbit isn’t the same as its orbit any more.
< You climb, take longer to go around, and the station pulls ahead.
> To catch up you slow down. You drop onto a lower, quicker orbit, and climb back once you’re close.
@wrong four-orbits laws height
? Which line is wrong?
- A comet goes fastest when it’s nearest the Sun. ~ Right. It falls in, swings around, and slows on the way out.
- The Space Station goes around in about 90 minutes. ~ Right, some 400 km up.
= A satellite needs its engine on all the time to stay up.
- Satellites far out go around more slowly than ones close in. ~ Right. At about 36,000 km up it takes a whole day.
> Once it’s going sideways fast enough, it falls around the Earth with no push at all, just as the Moon does.
@sure still-dish height own
? A TV dish can point at one spot in the sky for years, because its satellite isn’t moving through space.
= false
> It goes around once a day, about 36,000 km up over the equator, and the Earth turns once a day beneath it. Both move, so it only looks still.
@order go-mars hohmann
? Put a trip to Mars in order.
+ Wait until Mars is some way ahead of us, in the right place
+ Fire the engine along the way the Earth is going
+ Coast outward for most of a year, with the engine off
+ Arrive where Mars has just come to
> The right moment comes about every 25 months. Miss it, and you wait for the next.
@all heavy-light laws own
A 1-ton satellite and a 100-ton station are on the same round orbit.
? What’s the same for both?
= How fast they go
= How long they take to go around
- How much fuel it took to get them there ~ The heavy one took far more.
- How hard the Earth pulls on them ~ It pulls 100 times harder on the heavy one, which is also 100 times harder to turn.
> That’s why a dropped wrench floats along beside an astronaut. It’s in orbit too.
@choose inward hohmann own
A probe goes around the Sun on the same path as the Earth. It’s to go in toward Venus.
? Which way should it fire?
= Against the way the Earth goes, to slow down
- Along the way the Earth goes, to speed up ~ That would carry it outward, toward Mars.
- Straight at the Sun, so as to fall right in ~ It would keep all of its sideways speed, and miss by a lot.
- Straight at Venus, wherever it is that day ~ Venus will have moved on by the time it gets there.
> With less speed it falls inward. To fall all the way into the Sun, it would have to lose nearly all of it.`,
  }),
  skill({
    id: 'earth.stars', title: 'How stars live and end', facts: 'lifestar kinds sunlife ironend rigel own',
    idea: 'A star is gas that gravity is trying to crush. The heat from turning hydrogen into helium holds it up. Big stars have more fuel, but burn it so fast that they die young. The Sun will end as a white dwarf, small and slowly cooling. The heaviest collapse and explode, and scatter what rock and people are made of.',
    hint: 'How much fuel, and how fast is it burned?',
    example: `| Star | Fuel, in Suns | Burns
| The Sun | 1 | 1
| A big blue one | 20 | 50,000 times as fast
> The Sun has enough for about 10 billion years, and it’s nearly halfway.
> 20 times the fuel, burned 50,000 times as fast, lasts 2,500 times less long.
> That’s about 4 million years. Rigel, a big blue star in Orion, wasn’t there yet when the last T. rex died.`,
    make: {
      number: [
        sum('lasts', 0, 'million years', (r) => { const [m, l] = r.pick([[2, 11], [3, 47], [2, 20], [5, 500], [10, 5000], [8, 2000], [15, 20_000], [1.5, 5], [4, 200], [20, 50_000], [6, 1000], [0.5, 0.05], [0.8, 0.4], [12, 10_000], [25, 80_000]] as const); return { m, l } }, ({ m, l }) => 10_000 * m / l, ({ m, l }, v) => ({
          scene: { text: ['The Sun has fuel for about 10,000 million years.'], rows: [['Another star has', `${num(m)} times the Sun’s fuel`], ['It burns it', `${num(l)} times as fast`]] }, ask: 'For about how many million years will it last?',
          slips: [[10_000 * m, 'That counts the fuel, but not how fast it burns.'], [10_000 / l, 'That counts how fast it burns, but not how much fuel it has.'], [10_000 * l / m, 'Burning faster makes it shorter, so divide by that.']],
          why: `10,000 × ${num(m)} ÷ ${num(l)} is ${v} million years.` })),
      ],
      predict: [
        ['cluster', (r): Draft => {
          const steps = [[15, 10], [9, 30], [6, 70], [4, 170], [3, 370], [2, 1200], [1.5, 2700], [1, 10_000]] as const, i = r.int(0, 4), rows = steps.slice(i, i + 4), k = r.int(1, 3), name = (x: number) => `Between ${num(rows[x - 1][1])} and ${num(rows[x][1])} million years`
          return { scene: { text: [`All the stars in a cluster formed together. Today every star of ${num(rows[k - 1][0])} Suns or more is gone. There are still plenty of ${num(rows[k][0])} ${rows[k][0] === 1 ? 'Sun' : 'Suns'}.`], rows: [['Mass, in Suns', 'Lasts, in million years'], ...rows.map(([m, t]) => [num(m), num(t)])] }, ask: 'How old is the cluster?',
            options: [1, 2, 3].map((x) => (x === k ? good(name(x)) : opt(name(x), x < k ? `By then the stars of ${num(rows[k - 1][0])} Suns would still be shining.` : `By then the stars of ${num(rows[k][0])} Suns would be gone too.`))), then: `It’s old enough to have lost its stars of ${num(rows[k - 1][0])} Suns, and no more.`, why: 'The heaviest go first. So the heaviest one still shining tells how long the cluster has been burning.' }
        }],
        ['goes-first', (r): Draft => {
          const names = r.shuffle(['Star P', 'Star Q', 'Star R']), stars = until(r, (x) => names.map((n) => ({ n, fuel: x.pick([1, 2, 3, 4, 6, 8, 10, 12]), burn: x.pick([2, 5, 10, 20, 50, 100, 300, 1000]) })), (s) => { const t = s.map(({ fuel, burn }) => fuel / burn).sort((a, b) => a - b); return t[1] / t[0] >= 1.5 && new Set(s.map(({ fuel }) => fuel)).size === 3 && s.every(({ fuel, burn }) => burn >= fuel) }), life = (s: typeof stars[number]) => s.fuel / s.burn, first = stars.reduce((a, b) => (life(b) < life(a) ? b : a)), shown = [...stars].sort((a, b) => a.n.localeCompare(b.n))
          return { scene: { rows: [['', 'Fuel, in Suns', 'Burns it, next to the Sun'], ...shown.map(({ n, fuel, burn }) => [n, `${fuel}`, `${num(burn)} times as fast`])] }, ask: 'Which one burns out first?', options: shown.map((s) => (s === first ? good(s.n) : opt(s.n, `${num(s.fuel)} ÷ ${num(s.burn)} is ${num(to(life(s), 4))}. For ${first.n} it’s only ${num(to(life(first), 4))}.`))), then: `${first.n} does.`, why: 'Divide the fuel by how fast it’s burned. More fuel alone doesn’t mean a longer life.' }
        }],
      ],
    },
    items: `
@order sun-life sunlife lifestar kinds
? Put the life of a star like the Sun in order.
+ A cold cloud of gas pulls itself together
+ Its middle gets hot enough to turn hydrogen into helium
+ It swells into a red giant
+ Its outer layers drift off
+ A white dwarf is left, and slowly cools
> The Sun has been in the second stage for 4.6 billion years, with about 5 to go.
@sure sun-boom sunlife lifestar
? In about 5 billion years the Sun will blow up as a supernova.
= false
> It’s too light. It will swell, puff off its outer layers, and shrink to a white dwarf about as wide as the Earth.
@wrong four-stars kinds lifestar own
? Which line about stars is wrong?
- Most of the stars in our galaxy are small, dim and red. ~ Right: about three in four.
- Blue stars are hotter than red ones. ~ Right. It’s the same with iron in a forge.
= The brightest stars live longest, since they have the most fuel.
- A star shines steadily while its heat and its gravity balance. ~ Right. That’s the longest part of its life.
> They burn it off far faster than they have it to burn. A dim red dwarf can go on for trillions of years.
@word fuse-iron ironend
In the core of a dying giant star, elements join into heavier ones, and each step gives off heat. At last it makes one that gives nothing back when it’s joined, and the core caves in.
? Which metal is it?
= iron
- gold ~ The core never builds anything that heavy before it gives way.
- carbon ~ Joining carbon still pays. The star goes on to heavier ones.
- helium ~ That’s where it starts.
> There’s iron in your blood. Much of it was made in stars, and thrown out when they blew up.
@predict black-hole own lifestar
Suppose the Sun were swapped for a black hole of just the same mass. (It won’t happen.)
? What would the Earth do?
- Be sucked in within days ~ A black hole pulls no harder than anything else of its mass, unless you get close.
- Fly off into space ~ Then the pull would have to be weaker, and it’s the same.
= Keep going around, in the dark
< Nothing would change about its path. It would only get very cold.
> Gravity goes by how much there is and how far off it is. It doesn’t care what it’s packed into.
@all star-stuff lifestar ironend own
? The very first stars had almost nothing in them but hydrogen and helium. What does that tell you?
= There couldn’t have been rocky planets around them
= The oxygen you breathe was made later, inside stars
- They must have been cold ~ Hydrogen is the best fuel there is.
- They had no gravity ~ Any gas has gravity, if there’s enough of it.
> Each round of stars leaves the next cloud a little richer in heavy stuff. The Sun came along after many rounds.`,
  }),
  skill({
    id: 'earth.starlight', title: 'Reading starlight', facts: 'lines payne redder candle center rate started own',
    idea: 'Spread starlight into its colors, and thin dark lines show missing light. Each element takes out its own set, so they say what a star is made of. If all of them sit too far to the red, the light was stretched on its way. For nearly every far galaxy it was: the farther, the more. Space itself is growing.',
    hint: 'Which lines are missing, and how far have they moved?',
    example: `| Element | Lines it takes out, in nanometers
| Hydrogen | 434, 486, 656
| Helium | 447, 588, 668
| Sodium | 589, 590
> A star’s light lacks 434, 486, 589, 590 and 656. So there’s hydrogen in it, and sodium.
> 588 isn’t missing, so its light shows no helium.
> In a galaxy’s light the hydrogen lines are at 477, 535 and 722. That’s 10% too long, all three.`,
    make: {
      number: [
        sum('stretched', 1, '%', (r) => { const l = r.pick([434, 486, 656, 589, 393]); return { l, seen: Math.round(l * (1 + r.int(8, 260) / 1000)) } }, ({ l, seen }) => (seen / l - 1) * 100, ({ l, seen }, v) => ({
          scene: { text: [`In a lab, ${l === 589 ? 'sodium' : l === 393 ? 'calcium' : 'hydrogen'} takes out light at ${l} nanometers. In the light of a far galaxy that same line is at ${seen}.`] }, ask: 'By what percent has the light been stretched on its way?',
          slips: [[seen / l * 100, 'That’s the whole length. By how much has it grown?'], [seen - l, 'That’s in nanometers. Compare it with what it started as.'], [(1 - l / seen) * 100, 'Compare with what it was at the start, not with what it is now.']],
          why: `It grew by ${seen - l}, and ${seen - l} ÷ ${l} is ${v}%. The universe grew by just as much while that light was on its way.` })),
        sum('speed-away', 0, 'km each second', (r) => ({ d: r.int(3, 90) * 10 }), ({ d }) => 21 * d, ({ d }, v) => ({
          scene: { text: ['Say that space grows so that a galaxy recedes 21 km each second faster for each million light-years between us.'] }, ask: `How fast does one ${d} million light-years off move away?`, whole: true,
          slips: [[d / 21, 'It’s 21 for each million light-years. Multiply.'], [21 + d, 'It’s 21 for each of them. Multiply.']], why: `21 × ${d} = ${v} km each second. The two best ways of measuring this rate give between about 21 and 23, and in 2026 nobody knew why they don’t agree.` })),
        sum('candle', 0, 'light-years', (r) => ({ near: r.pick([10, 20, 25, 50, 100, 200, 300, 1000]), k: r.int(2, 30) }), ({ near, k }) => near * k, ({ near, k }, v) => ({
          scene: { text: [`Two stars of the same kind give off the same light. One is ${num(near)} light-years away. The other looks ${num(k * k)} times fainter.`] }, ask: 'How many light-years away is the other one?', whole: true,
          slips: [[near * k * k, 'Twice as far looks four times as faint. So take the square root.'], [near * k * k / 2, 'Twice as far looks four times as faint. So take the square root, not half.']],
          why: `Light spreads over a square: ${k} times as far looks ${k} × ${k} = ${num(k * k)} times fainter. ${k} × ${num(near)} = ${v}.` })),
      ],
      all: [['what-elements', (r): Draft => {
        const had = until(r, (x) => ELEMENTS.filter(() => x.bool(0.45)), (e) => e.length > 0 && e.length < 4), seen = had.flatMap((e) => [...LINES[e]] as number[]).sort((a, b) => a - b)
        return { scene: { rows: [['Element', 'Lines'], ...ELEMENTS.map((e) => [e, LINES[e].join(', ')])], text: [`In the light of a made-up star, these are missing: ${seen.join(', ')}. All are in nanometers.`] }, ask: 'Which elements show in its light?', options: ELEMENTS.map((e) => (had.includes(e) ? good(e, `All of its lines are there: ${LINES[e].join(', ')}.`) : opt(e, `Its line at ${LINES[e][0]} isn’t missing.`))), why: 'An element has to have its whole set. One line close to another isn’t enough: 588 is helium, and 589 is sodium.' }
      }]],
    },
    items: `
@predict everyone-center center
Nearly every far galaxy is moving away from us.
? What would people in one of those galaxies see?
- All of them moving toward us ~ Nothing makes our place special.
= Nearly every far galaxy moving away from them
- Half moving away, and half toward them ~ The space between all of them grows alike, so no far one is coming closer.
< The same as we see.
> Raisins in rising bread all move apart, and each one sees the others leaving. There’s no center.
@sure payne-true payne
? The Sun is made of about the same stuff as the Earth, only hotter.
= false
> It’s nearly all hydrogen and helium. Cecilia Payne worked that out from starlight in 1925. An older astronomer called it impossible, and within a few years it was accepted.
@order ladder candle rate own
? How are far distances found? Put the steps in order, from the nearest things to the farthest.
+ Watch a near star shift as we go around the Sun
+ Use near stars’ distances to learn how bright a pulsing star really is
+ Find pulsing stars in other galaxies, and see how faint they look
+ Use galaxies with pulsing stars to learn how bright one kind of exploding star is
> Each step sets the scale for the next. So a slip on the first one runs through them all.
@wrong four-light redder started center lines
? Which line is wrong?
- Light from a thing coming toward us is shifted to the blue. ~ Right. Its waves are squeezed together.
- The expansion began about 13.8 billion years ago. ~ Right. Run it backward, and everything gets close together.
- We can tell what a star is made of with no sample of it. ~ Right. Its missing lines say.
= The Big Bang was an explosion at one spot, out into empty space.
> It happened everywhere at once, and space has been stretching since. The heat left over from it still comes from every side of the sky.
@choose pulsing candle
In 1912 Henrietta Leavitt found that the slower a certain kind of star pulses, the more light it gives off.
? Why was that worth so much?
= Time the pulse, and you know its true brightness, so how faint it looks tells how far off it is
- Time the pulse, and you know how old it is, so you can tell when its galaxy first formed ~ The pulse says how bright the star is, not how old.
- Time the pulse, and you know what it’s made of, with no need to spread out its light ~ That still takes the lines in its light.
- Time the pulse, and you know how fast it’s going, so you can tell where it will be next year ~ Speed shows in how far its lines have shifted.
> With that, Edwin Hubble showed in the 1920s that Andromeda is a galaxy of its own, far outside ours.
@sure redder-dust redder own
? A star that looks red must be moving away from us.
= false
> It’s most likely just cool, as stars go. Speed doesn’t show in the color you see. It shows in the lines, when all of them have shifted by the same share.`,
  }),
  skill({
    id: 'earth.worlds', title: 'Looking for other worlds', facts: 'transit dip tally zone wobble own',
    idea: 'Planets of other stars are mostly too faint to see. But if one crosses in front of its star, the star dims a little, again and again, like clockwork. How much says how wide the planet is. How often says how long its year is. It works only if its path lines up with us, so most are missed.',
    hint: 'How deep is the dip, and how long until the next one?',
    example: `| A star like the Sun | Dims by
| A planet as wide as Jupiter | about 1%
| One as wide as the Earth | about 0.008%
> Jupiter is a tenth as wide as the Sun. It covers a tenth of a tenth of its face: 1%.
> The Earth is a hundredth as wide, near enough. That’s like seeing a gnat cross a headlight, from miles away.
> Three dips, evenly spaced, and you’ve probably got a planet.`,
    make: {
      number: [
        // The widest planets known are about two Jupiters across, or 280 thousand km.
        sum('how-wide', 0, 'thousand km', (r) => until(r, (x) => ({ p: x.int(4, 18), w: x.int(3, 30) * 100 }), ({ p, w }) => p * w / 100 <= 280), ({ p, w }) => p * w / 100, ({ p, w }, v) => ({
          scene: { text: [`A star is ${num(w)} thousand km across. When a planet crosses it, its light drops by ${num(to(p * p / 100, 2))}%.`] }, ask: 'How many thousand km across is the planet?', whole: true,
          slips: [[w * p * p / 10_000, 'It covers that share of the star’s face. Its width goes with the square root.'], [w * p * p / 100, `${num(to(p * p / 100, 2))}% is ${num(p * p / 10_000)}. And the width goes with its square root.`]],
          why: `${num(to(p * p / 100, 2))}% is ${num(p * p / 10_000)}, and the square root of that is ${num(p / 100)}. So it’s ${num(p / 100)} times as wide as its star: ${v} thousand km.`, look: 'A face has a width and a height.' })),
        sum('next-dip', 0, 'days', (r) => { const gap = r.int(8, 60), first = r.int(1, 30), miss = r.int(1, 2); return { gap, first, miss } }, ({ gap }) => gap, ({ gap, first, miss }, v) => {
          const all = [0, 1, 2, 3, 4].map((i) => first + i * gap), seen = all.filter((_, i) => i !== miss)
          return { scene: { text: [`A star dims by the same amount on days ${seen.slice(0, -1).join(', ')} and ${seen.at(-1)}. Once, clouds hid the sky for a whole week, so one dip may have been missed.`] }, ask: 'How long is the planet’s year, in days?', whole: true,
            slips: [[2 * gap, 'That’s across the gap where one was missed.'], [seen.at(-1)! - seen[0], 'That’s from the first to the last. How many years is that?']],
            why: `The gaps are ${seen.slice(1).map((x, i) => x - seen[i]).join(', ')}. The long one is two years with a dip missed in between, so it’s ${v} days.` }
        }),
        ['read-dips', (r): Draft => {
          const { depth, start, gap } = until(r, (x) => ({ depth: x.pick([1, 1.5, 2, 2.5, 3, 4]), start: x.int(1, 3), gap: x.int(2, 4) }), ({ start, gap }) => start + gap <= 8 && start + 2 * gap > 8), each = r.int(2, 6), along = Array.from({ length: 9 }, (_, i) => `${i * each}`), values = along.map((_, i) => (i === start || i === start + gap ? 100 - depth : 100))
          return { scene: { text: ['Along the bottom are days. Each dip is one planet, crossing its star.'], chart: curve(values, along) }, ask: 'How many days does it take the planet to go around once? Give a whole number.', num: { value: gap * each, unit: 'days', places: 0 }, slips: [[gap, `Those are points on the graph. They’re ${each} days apart.`], [(start + gap) * each, 'That’s the day of the second dip. Count from the first one.'], [start * each, 'That’s the day of the first dip.']], why: `The dips come on day ${start * each} and day ${(start + gap) * each}, ${gap * each} days apart. Each is ${num(depth)}% deep, and that says how wide it is.` }
        }],
      ],
    },
    items: `
@all cross-says transit dip own
? A planet crosses its star again and again. What can you work out from the dips alone?
= How long its year is
= How wide it is, next to its star
- What color it is ~ You see only how much light it blocks.
- How many moons it has ~ They’d be far too small to show, in nearly every case.
> For how heavy it is, watch the star itself. The planet’s pull makes it wobble a little.
@sure most-line dip transit
? A star that never dims has no planets.
= false
> Its planets may never cross the line between it and us. From most places in the galaxy, nobody could see the Earth cross the Sun.
@wrong four-worlds tally zone wobble
? Which line about planets of other stars is wrong?
- By late 2025, 6,000 had been confirmed. ~ Right, and thousands more were waiting to be checked.
= Most of them were found by taking their picture.
- Some show up because their star wobbles. ~ Right. Star and planet pull on each other.
- Kepler’s count suggests more planets than stars in our galaxy. ~ Right.
> Fewer than 100 have been seen in a picture. A star drowns its planets in light, so nearly all were found by what they do to it.
@predict big-first dip own
A telescope has watched thousands of stars for one year.
? Which planets will it find most of?
= Big ones, close to their stars
- Big ones, far from their stars ~ One with a 12-year year crosses once in 12 years, if that.
- Small ones, about as far out as the Earth ~ They dim a star by a hundredth of a percent, and cross once a year.
< Big and close-in ones: a deep dip, every few days.
> So the first finds were strange, hot giants. That’s partly what’s out there, and partly what’s easy to see.
@sure zone-life zone own
? If a planet is in its star’s habitable zone, there’s life on it.
= false
> It means only that water could be liquid on a rocky planet at that distance. It also takes the right air. Venus and Mars show how much that matters.
@order make-sure dip
? Put the search in order.
+ A star dims for a few hours
+ It dims again, by just as much
+ A third dip comes, right when it’s due
+ Another telescope checks it another way
> One dip could be a dark spot on the star, or another star passing. A clock that keeps time is much harder to explain away.`,
  }),
] }
