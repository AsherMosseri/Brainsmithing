// Measuring and drawing: precise against right, reading calipers, what a
// tolerance promises, and a drawing that can't be misread.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, sum, to } from '../help.ts'

const two = (x: number) => x.toFixed(2)
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
/** Readings of a block, off by `off` on average and scattered `wide` either way, in hundredths. */
const readings = (size: number, off: number, scatter: readonly number[]) => scatter.map((s) => to(size + (off + s) / 100, 2))

export const MEASURING: Unit = { title: 'Measuring and drawing', skills: [
  skill({
    id: 'eng.measure', title: 'Precise isn’t the same as right', facts: 'accuracy hubble expand own',
    idea: 'Measure one block five times. If the readings sit close together, you’re precise. If they sit close to the true size, you’re accurate. You can be one without the other. A ruler with a worn end is off by the same bit every time, so it looks very sure of itself. Averaging evens out a scatter, but it can’t see a steady error. Only another tool, or a block whose size is already known, will show you that.',
    hint: 'Close to each other is precise. Close to the truth is accurate.',
    example: `| Tool | Readings of a 20.00 mm block
| A | 20.31, 20.30, 20.31, 20.32
| B | 19.96, 20.05, 20.02, 19.97
> A is the precise one. It’s also wrong by about 0.31 mm, every time.
> B wanders, and its average is 20.00.
> Take 0.31 off, and A is the better tool. You had to know the block’s size to find that out.`,
    make: {
      number: [
        sum('steady', 2, 'mm', (r) => ({ size: r.pick([10, 15, 20, 25, 30, 50]), off: r.pick([-1, 1]) * r.int(8, 40), s: r.shuffle([[-2, -1, 0, 3], [-1, 0, 0, 1], [-3, 0, 1, 2], [-2, 0, 1, 1]][r.int(0, 3)]) }), ({ off }) => Math.abs(off) / 100, ({ size, off, s }, v) => {
          const x = readings(size, off, s)
          return { scene: { text: [`A steel block is known to be ${two(size)} mm. A tool reads it four times.`], rows: x.map((n, i) => [`Reading ${i + 1}`, `${two(n)} mm`]) }, ask: `How far is the tool’s average from the true size, in millimeters?`, slips: [[Math.max(...x) - Math.min(...x), 'That’s how far the readings are from each other. It says how precise it is.'], [mean(x), 'That’s the average itself. Compare it with the block.']], why: `The average is ${two(mean(x))}, so the tool reads ${v} mm too ${off > 0 ? 'big' : 'small'}. You can correct for that, now that you know it.` }
        }),
        sum('warm', 2, 'mm', (r) => ({ m: by(r, 0.5, 6, 0.5), t: r.int(5, 45) }), ({ m, t }) => 0.023 * m * t, ({ m, t }, v) => ({ scene: { text: [`Aluminum grows about 0.023 mm for each meter of its length, for each °C it warms up. A rail is ${m} meters long, cut to size indoors. Outside it gets ${t} °C warmer.`] }, ask: 'How many millimeters longer is it out there?', slips: [[0.023 * t, `That’s for one meter. The rail has ${m}.`], [0.023 * m, `That’s for one degree. It warms by ${t}.`]], why: `0.023 × ${m} × ${t} = ${v} mm. Nothing was measured wrong. The rail changed.` })),
      ],
      predict: [['which-tool', (r) => {
        const size = r.pick([10, 20, 30, 40]), far = r.pick([-1, 1]) * r.int(12, 35), tight = readings(size, far, r.shuffle([-1, 0, 0, 1])), loose = readings(size, 0, r.shuffle([-7, -2, 3, 6])), a = r.int(0, 1) === 1, precise = r.int(0, 1) === 1, [A, B] = a ? [tight, loose] : [loose, tight], right = precise === a ? 'Tool A' : 'Tool B'
        const about = (n: string) => ((n === 'Tool A') === a ? { tight: true } : { tight: false })
        return {
          scene: { text: [`Two tools each read a ${two(size)} mm block four times.`], rows: [['', 'Tool A', 'Tool B'], ...A.map((x, i) => [`${i + 1}`, two(x), two(B[i])])] }, ask: `Which tool is more ${precise ? 'precise' : 'accurate, on average'}?`,
          options: ['Tool A', 'Tool B'].map((n) => (n === right ? good(n) : opt(n, about(n).tight ? 'Its readings agree with each other. They don’t agree with the block.' : 'Its average is right, but its readings wander.'))),
          then: `One tool’s readings span ${two(Math.max(...tight) - Math.min(...tight))} mm and the other’s span ${two(Math.max(...loose) - Math.min(...loose))} mm.`,
          why: precise ? 'Precise means the readings are close to each other. This tool is precise, and steadily off.' : 'Accurate means close to the truth. This tool’s readings scatter around the block’s real size.',
        }
      }]],
    },
    items: `
@predict hubble hubble
The Hubble telescope’s big mirror was polished until the shop’s main testing tool said it was right. That tool had one lens 1.3 mm out of place.
? What was the mirror like?
- Rough and uneven from edge to edge ~ The polishing was fine. It followed the tool closely.
- Good, since 1.3 mm is next to nothing ~ In the tool that decides the shape, it was far too much.
= Very smooth, and exactly the wrong shape
< In 1990 its first pictures from space came back blurry. Astronauts fitted optics that made up for it in 1993.
> The work was precise. It was aimed at the wrong target, and careful work can’t fix that.
@sure average-away accuracy own
? If your scale always reads 2 grams too much, weighing a thing 100 times and taking the average fixes that.
= false
> All 100 readings are 2 grams high, so their average is too. Averaging evens out errors that go both ways.
@all steady-error accuracy own
? Which of these push every reading the same way?
= A tape measure whose first centimeter has broken off
= A kitchen scale that shows 3 grams with nothing on it
- Your hand shaking a little ~ That goes one way and then the other.
- Guessing between two marks on a ruler ~ Sometimes you guess high and sometimes low.
> A steady error hides, because your readings all agree with each other.
@wrong mirror-tests hubble
? Someone tells the story of Hubble’s mirror. Which line is wrong?
- One tool was trusted above the others. ~ Right. The plan leaned on it alone.
- Two simpler tests did show an error. ~ Right. The report on it says so.
- People decided that those tests were the flawed ones. ~ Right. That’s how it slipped through.
= More careful polishing would have saved it.
> It was polished with great care, to the wrong shape. Asking why two tests disagreed would have saved it.
@order trust own
You’ve found an old scale in a drawer. Put the steps in order.
? How do you find out whether to trust it?
+ With nothing on it, set it to zero
+ Weigh something whose weight you know
+ Weigh it four more times
+ See how far apart the five are, and how far from the known weight
> One look tells you if it’s near. Five tell you if it’s steady. You need both.`,
  }),
  skill({
    id: 'eng.caliper', title: 'Reading calipers', facts: 'vernier own',
    idea: 'Calipers can read a twentieth of a millimeter or better. Close the jaws first. If they don’t say zero, that bit is in every reading, so take it off at the end. On the kind with two scales, the sliding scale’s zero shows the whole millimeters. Then look for the one sliding line that meets a line on the bar. That’s the part after the point. The same slide measures outside, inside and depth.',
    hint: 'Whole millimeters at the slide’s zero, plus the line that meets, minus what closed jaws read.',
    example: `| The slide’s zero | between 12 and 13 mm
| One slide line | is worth 0.1 mm
| The line that meets | line 3
| Closed jaws read | 0.0 mm
> 12 + 3 × 0.1 = 12.3 mm.
> The slide’s zero sits about a third of the way from 12 to 13, so that fits.`,
    make: {
      number: [
        sum('two-scales', 2, 'mm', (r) => { const step = r.pick([0.1, 0.05]); return { w: r.int(4, 90), step, k: r.int(1, step === 0.1 ? 9 : 19) } }, ({ w, step, k }) => w + step * k, ({ w, step, k }, v) => ({ scene: { rows: [['Slide’s zero', `between ${w} and ${w + 1} mm`], ['One slide line', `is worth ${step} mm`], ['Line that meets', `line ${k}`], ['Closed jaws', 'read 0']] }, ask: 'What does it read, in millimeters?', slips: [[w + k / 100, step === 0.1 ? 'Each line is a tenth here, not a hundredth.' : 'Each line is worth 0.05, not 0.01.'], [w + k / 10, 'Each line is worth 0.05 here, not 0.1.'], [step * k, 'That’s only the part after the whole millimeters.']], why: `${w} + ${k} × ${step} = ${v} mm.` })),
        sum('zero', 2, 'mm', (r) => ({ x: r.int(500, 6000) / 100, z: r.int(2, 15) / 100 }), ({ x, z }) => x - z, ({ x, z }, v) => ({ scene: { rows: [['Closed jaws', `read ${two(z)} mm`], ['On the part', `read ${two(x)} mm`]] }, ask: 'How big is the part really, in millimeters?', slips: [[x + z, 'The tool reads too much, so take it off.'], [x, 'Closed jaws should read 0. That extra is in this reading too.']], why: `${two(x)} − ${two(z)} = ${v}. The jaws were already ${two(z)} ahead before they touched anything.` })),
        sum('dial', 3, 'inches', (r) => ({ b: r.int(3, 40) / 10, n: r.int(3, 97) }), ({ b, n }) => b + n / 1000, ({ b, n }, v) => ({ scene: { text: [`A dial caliper’s bar has a mark every 0.1 inch. The needle goes once around for each 0.1 inch, and the dial has 100 marks. The bar shows ${num(b)} inches, and the needle is on ${n}.`] }, ask: 'What does it read, in inches?', slips: [[b + n / 100, 'One mark on the dial is 0.001 inch, since 100 of them make 0.1.'], [b, 'Add what the needle shows.']], why: `One mark is 0.1 ÷ 100 = 0.001 inch. ${num(b)} + ${num(n / 1000)} = ${v}.` })),
        sum('wall', 2, 'mm', (r) => { const o = r.int(1200, 5000) / 100, w = r.int(80, 320) / 100; return { o, i: to(o - 2 * w, 2), w } }, ({ w }) => w, ({ o, i, w }, v) => ({ scene: { text: [`A round tube is ${two(o)} mm across on the outside and ${two(i)} mm across on the inside.`] }, ask: 'How thick is its wall, in millimeters?', slips: [[o - i, 'That’s two walls, one on each side.'], [(o + i) / 2, 'Take the inside from the outside first.']], why: `${two(o)} − ${two(i)} = ${two(2 * w)}, and that’s a wall on each side. Half of it is ${v}.` })),
        sum('centers', 2, 'mm', (r) => ({ g: r.int(800, 6000) / 100, d: r.pick([3, 4, 5, 6, 8]) + r.int(0, 9) / 100 }), ({ g, d }) => g + d, ({ g, d }, v) => ({ scene: { text: [`Two holes of the same size are each ${two(d)} mm across. Between their nearest edges there’s ${two(g)} mm of metal.`] }, ask: 'How far apart are the middles of the holes, in millimeters?', slips: [[g + 2 * d, 'That goes from far edge to far edge. The middles are half a hole in from each.'], [g, 'That stops at the edges. The middles are farther apart.']], why: `Half a hole on each side makes one whole hole: ${two(g)} + ${two(d)} = ${v}.`, look: 'From each edge to its middle is half of the hole.' })),
      ],
    },
    items: `
@order use vernier own
? Put the steps of measuring with calipers in order.
+ Wipe the jaws clean and close them
+ Write down what closed jaws read
+ Close the jaws on the part, square and gently
+ Read the size
+ Take off what the closed jaws read
> The check on zero takes five seconds, and it catches a mistake that nothing later would.
@all too-big own vernier
? Which of these make calipers read too much on the outside of a hard part?
= A crumb between a jaw and the part
= Holding them at a slant across a flat bar
= Closed jaws that already say 0.05
- Measuring it twice ~ That can only help.
- A part that has just come from the freezer ~ It’s a hair smaller when it’s cold, and that’s what they’ll show.
> A slant is longer than straight across. So rock the jaws a little, and take the smallest number.
@sure digits own
? A caliper with a screen that shows hundredths of a millimeter must be right to a hundredth.
= false
> The digits say how finely it speaks. Whether it’s right depends on how it was made, on its zero, and on your hands.
@wrong reading vernier
Each line on the slide is worth 0.1 mm. The slide’s zero is between 34 and 35, and slide line 7 meets a line on the bar.
? Which step is wrong?
- The whole millimeters are 34. ~ Right. The slide’s zero has passed 34 and not reached 35.
= The bar’s line that meets it says 41, so the size is 41.
- Slide line 7 adds 0.7. ~ Right: 7 × 0.1.
- The jaws were checked closed, and read 0. ~ Right, so there’s nothing to take off.
> It doesn’t matter which line on the bar it meets. Only the slide’s line counts, and it’s the 7: 34.7 mm.
@choose hole own
You measure a round hole with the inside jaws, held straight. You shift them a little to the side each time, and get 9.8, 9.9, 10.0 and 9.9 mm.
? Which one is closest to how far across it is?
= 10.0, since a hole is widest at its middle
- 9.8, since the smallest is always the safest ~ For outsides, a slant reads too big. Inside a round hole, off the middle reads too small.
- 9.9, since that’s the one that came up twice ~ Two near misses don’t outvote the true width.
- 9.9, since that’s the average of the four ~ These errors all go one way, so the average is off too.
> Anywhere off the middle, the jaws span less of the circle.`,
  }),
  skill({
    id: 'eng.fit', title: 'Tolerance and fit', facts: 'fits tolcost own',
    idea: 'Nothing comes out at exactly 10 mm. So a drawing gives a range, like 10.0 ± 0.1. Think of the worst pair: the biggest pin and the smallest hole. If there’s still room, every pin slides in. If even the smallest pin is bigger than the biggest hole, they always have to be pressed. In between, some slide and some don’t. Stack parts, and their errors stack. A tight range costs more, so ask for it only where it matters.',
    hint: 'Check the worst pair: the biggest pin with the smallest hole.',
    example: `| Part | Smallest | Biggest
| Hole | 10.00 mm | 10.10 mm
| Pin | 9.85 mm | 9.95 mm
> Worst pair: 10.00 − 9.95 leaves 0.05 mm. Every pin slides in.
> Loosest pair: 10.10 − 9.85 leaves 0.25 mm, so some will rattle a little.`,
    make: {
      number: [
        sum('least-room', 2, 'mm', (r) => ({ d: r.int(5, 30), t: r.int(5, 20) / 100, u: r.int(3, 15) / 100, room: r.int(4, 30) / 100 }), ({ room }) => room, ({ d, t, u, room }, v) => { const p = to(d - room - u, 2); return { scene: { rows: [['Hole', `${two(d)} to ${two(d + t)} mm`], ['Pin', `${two(p - u)} to ${two(p + u)} mm`]] }, ask: 'What’s the least room there can be between the two, in millimeters?', slips: [[d + t - (p - u), 'That’s the most room: the biggest hole and the smallest pin.'], [d + t - (p + u), 'That’s the biggest hole. The tightest pair has the smallest one.']], why: `The smallest hole is ${two(d)} and the biggest pin ${two(p + u)}. ${two(d)} − ${two(p + u)} = ${v}.` } }),
        sum('stack', 1, 'mm', (r) => ({ n: r.int(4, 9), t: r.int(2, 12), e: r.pick([0.1, 0.2, 0.3]) }), ({ n, t, e }) => n * (t + e), ({ n, t, e }, v) => ({ scene: { text: [`${n} plates go on one bolt. Each is ${t} mm thick, give or take ${e} mm.`] }, ask: 'How thick could the stack be at most, in millimeters?', slips: [[n * t, 'That’s if they’re all exactly right.'], [n * t + e, 'Each plate can be over, not only one of them.'], [n * (t - e), 'That’s the thinnest it could be.']], why: `Each can be ${num(to(t + e, 1))}, so ${n} of them can be ${v}. A bolt cut for ${n * t} would be ${num(to(n * e, 1))} mm too short.` })),
      ],
      all: [['good-parts', (r) => {
        const d = r.int(6, 24), e = r.pick([5, 10, 15]), out = r.int(1, 3), from = (lo: number, n: number, k: number) => r.shuffle(Array.from({ length: n }, (_, i) => lo + i)).slice(0, k)
        const offs = r.shuffle([...from(-e, 2 * e + 1, 5 - out), ...from(e + 1, 7, out).map((x) => x * r.pick([-1, 1]))])
        return { scene: { text: [`A drawing asks for a shaft of ${two(d)} mm, give or take ${two(e / 100)}. Five are measured.`] }, ask: 'Which ones pass?', options: offs.map((o) => { const text = `${two(d + o / 100)} mm`; return Math.abs(o) <= e ? good(text) : opt(text, `It’s ${two(Math.abs(o) / 100)} ${o > 0 ? 'over' : 'under'}, and ${two(e / 100)} is allowed.`) }), why: `Anything from ${two(d - e / 100)} to ${two(d + e / 100)} passes. Within the range, no part is better than another.` }
      }]],
      predict: [['how-fits', (r) => {
        const d = r.int(8, 30) * 100, way = r.int(0, 2), t = r.int(2, 6), u = r.int(2, 6), low = way === 0 ? d - u - r.int(1, 8) : way === 1 ? d + t + r.int(1, 5) : d - u + r.int(1, u + t - 2), pin = [low, low + u] as const, f = (x: number) => two(x / 100)
        const say = ['Every pin slides in', 'Every pin has to be pressed in', 'Some slide in and some don’t']
        const off = [way === 1 ? `Even the smallest pin, ${f(pin[0])}, is bigger than the biggest hole, ${f(d + t)}.` : `The biggest pin is ${f(pin[1])}, and the smallest hole is only ${f(d)}.`, `The smallest pin, ${f(pin[0])}, goes easily into the biggest hole, ${f(d + t)}.`, way === 0 ? `Even the biggest pin, ${f(pin[1])}, goes into the smallest hole, ${f(d)}.` : `Even the smallest pin, ${f(pin[0])}, is bigger than the biggest hole, ${f(d + t)}.`]
        return { scene: { rows: [['Part', 'Smallest', 'Biggest'], ['Hole', `${f(d)} mm`, `${f(d + t)} mm`], ['Pin', `${f(pin[0])} mm`, `${f(pin[1])} mm`]] }, ask: 'You pick pins and holes from two boxes without looking. What happens?', options: say.map((s, i) => (i === way ? good(s) : opt(s, off[i]))), then: `Holes run from ${f(d)} to ${f(d + t)} mm, and pins from ${f(pin[0])} to ${f(pin[1])}.`, why: [`The biggest pin still has ${f(d - pin[1])} mm of room in the smallest hole.`, `The smallest pin is ${f(pin[0] - d - t)} mm bigger than the biggest hole.`, 'The ranges overlap, so it depends on which pin meets which hole.'][way] }
      }]],
    },
    items: `
@sure all-tight tolcost own
? The best drawing asks for the tightest tolerance everywhere, to be safe.
= false
> A tight range needs better machines, more time and more checking. The edge of a lid can be off by half a millimeter and nobody will ever know.
@wrong bearing fits own
A bearing goes into a wheel, and a shaft goes through a hole in a plate, where it has to turn.
? Which line is wrong?
- The bearing should stay put, so its hole is a hair smaller. ~ Right. It’s pressed in, and it holds.
- The shaft has to turn, so its hole is a bit bigger. ~ Right.
- Both holes need a range on the drawing. ~ Right. No hole comes out exact.
= Both holes should be the same size as the thing that goes in.
> “The same size” isn’t something you can order. A hair over, and it falls out. A hair under, and it won’t turn.
@order loose fits own
Four pins go with a hole of 10.00 mm.
? Put them in order, from the one that rattles the most to the one that has to be pressed in the hardest.
+ 9.70 mm
+ 9.95 mm
+ 10.02 mm
+ 10.05 mm
> Under 10.00 there’s room. Over it, the pin and the hole have to give way to each other, and that’s what holds them.
@choose where-tight tolcost own
You can afford one tight tolerance on a toy car.
? Where do you spend it?
= On the hole that the axle turns in
- On the length of the body ~ Half a millimeter more or less and nobody would notice.
- On the thickness of the paint ~ It’ll wear off anyway.
- On the size of the hat that the driver wears ~ It touches nothing that moves.
> Too tight and the wheel drags, too loose and it wobbles. That’s the one place where a tenth of a millimeter shows.`,
  }),
  skill({
    id: 'eng.drawing', title: 'Drawings nobody can misread', facts: 'draw views own',
    idea: 'A drawing has to work for someone who can’t ask you. So it shows the part straight on, from the front, the top and the side, in as few views as it takes. Solid lines are edges you can see. Dashed lines are edges hidden behind something. The numbers give real sizes, whatever the scale, so read them and never measure the paper. And give each size once. Two copies can disagree, and then which one is right?',
    hint: 'Read the numbers, not the paper. Dashed means hidden. Each size is given once.',
    example: `| Scale 1:2 | 1 on paper is 2 for real
| A line on the paper | 30 mm long
| The number beside it | 60
| The real part | 60 mm
> The number already gives the real size. Don’t double it again.
> At 2:1 it’s the other way around: the drawing is twice as big as the part.`,
    make: {
      number: [
        sum('to-real', 1, 'cm', (r) => { const n = r.pick([20, 25, 50]); return { n, mm: r.int(Math.ceil(600 / n), Math.floor(3000 / n)) } }, ({ n, mm }) => n * mm / 10, ({ n, mm }, v) => ({ scene: { text: [`A map of a workshop is drawn at 1:${n}. With no number on it, one bench is ${mm} mm long on the paper.`] }, ask: 'How long is the real bench, in centimeters?', slips: [[n * mm, 'That’s in millimeters. Ten of them make a centimeter.'], [mm / n / 10, 'The real thing is bigger than the drawing here.']], why: `${mm} × ${n} = ${num(n * mm)} mm, or ${v} cm.` })),
        sum('to-paper', 1, 'mm', (r) => ({ n: r.pick([2, 5, 10, 20]), cm: r.int(12, 240) }), ({ n, cm }) => cm * 10 / n, ({ n, cm }, v) => ({ scene: { text: [`A part is ${cm} cm long. You draw it at 1:${n}.`] }, ask: 'How long is it on the paper, in millimeters?', slips: [[cm / n, 'That’s in centimeters. Each one is 10 mm.'], [cm * 10 * n, 'At this scale the drawing is smaller than the part.']], why: `${cm} cm is ${num(cm * 10)} mm, and ${num(cm * 10)} ÷ ${n} = ${v}.` })),
        sum('left-out', 'whole', 'mm', (r) => ({ a: r.int(8, 30), b: r.int(15, 70), c: r.int(8, 30) }), ({ b }) => b, ({ a, b, c }, v) => ({ scene: { rows: [['Whole plate', `${a + b + c} mm long`], ['Left edge', `${a} mm to the middle of hole 1`], ['Right edge', `${c} mm to the middle of hole 2`]] }, ask: 'How far apart are the middles of the two holes, in millimeters?', slips: [[b + c, 'That runs to the right edge. Hole 2 comes before it.'], [b + a, 'That starts at the left edge. Hole 1 is in from there.']], why: `${a + b + c} − ${a} − ${c} = ${v}. The drawing doesn’t have to say it, because the other three already do.` })),
        sum('chain', 1, 'mm', (r) => ({ n: r.int(4, 9), gap: r.int(10, 40), e: r.pick([0.1, 0.2, 0.3, 0.5]) }), ({ n, e }) => n * e, ({ n, gap, e }, v) => ({ scene: { text: [`A strip has ${n} holes in a row. The drawing measures the first from the edge, and each of the others from the hole before it: ${gap} mm, give or take ${e}.`] }, ask: 'How far off could the last hole be, at most, in millimeters?', slips: [[e, `That’s one step. The errors of all ${n} steps can add up.`], [n * (gap + e), 'That’s how far away it is. How far is that from where it should be?']], why: `${n} steps, each off by up to ${e}: ${v}. Measured from the edge every time, each hole would be off by ${e} at most.` })),
      ],
    },
    items: `
@word can-top views own
A soup can stands on a table.
? What shape does the top view show? Type one word.
= circle
& round
- rectangle ~ That’s the front view, and the side view.
- square ~ From above, a can has no corners.
- cylinder ~ That’s the solid itself. A view is flat.
> From above it’s a circle. From the front it’s a rectangle. Two views tell you it’s a can.
@word cone-side views own
A party hat stands on its rim.
? What shape does the front view show? Type one word.
= triangle
- circle ~ That’s what you’d see from above.
- cone ~ That’s the solid itself. A view is flat.
> Straight sides that meet at a point, and a flat bottom. The top view is a circle with a dot in the middle.
@all dashed views own
A block has a hole drilled straight down through it, from the top to the bottom.
? What’s true of its drawing?
= The top view shows a solid circle
= The front view shows the hole’s sides as two dashed lines
- The front view shows a circle ~ From the front you look across the hole, not down it.
- The side view shows nothing of the hole ~ It’s hidden, not gone. Dashed lines show it.
> You can only see into it from above or below.
@wrong twice draw own
? Someone gives tips for a clear drawing. Which one makes trouble?
- Say which units the numbers are in. ~ Good. 25 inches and 25 mm are very different parts.
- Put a size where the shape shows best. ~ Good. That’s where someone will look for it.
= Write important sizes in two places, to be safe.
- Leave out a view that adds nothing. ~ Good. Two views are plenty for many parts.
> One day someone changes a size and misses its copy. Then the drawing says two things.
@sure quarter own
? Drawn at 1:2, a plate takes up a quarter of the paper that it would at 1:1.
= true
> It’s half as long and half as wide, and half of a half is a quarter.
@sure measure-paper views own
A printer has shrunk a drawing to fit the page.
? The sizes written on it are still right.
= true
> The numbers are what the part really measures. That’s why you read them, and don’t hold a ruler to the paper.`,
  }),
] }
