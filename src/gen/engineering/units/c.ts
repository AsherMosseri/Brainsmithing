// Materials and shapes: four words for a material, why depth beats width, how
// triangles carry a load to the ground, and how much more than enough to build.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, sum, to } from '../help.ts'

interface Metal { name: string; low: string; kg: number; stiff: number; strong: number }
/** From tables of two universities: grams a cm³, how stiff in GPa, and how strong (where it starts to give for good) in MPa. */
const METALS: readonly Metal[] = [
  { name: 'Mild steel', low: 'mild steel', kg: 7.85, stiff: 200, strong: 250 },
  { name: '4340 steel', low: '4340 steel', kg: 7.8, stiff: 205, strong: 895 },
  { name: 'Aluminum 6061', low: 'aluminum 6061', kg: 2.71, stiff: 69, strong: 255 },
  { name: 'Aluminum 7075', low: 'aluminum 7075', kg: 2.7, stiff: 70, strong: 510 },
  { name: 'Titanium alloy', low: 'the titanium alloy', kg: 4.43, stiff: 120, strong: 924 },
]

export const MATERIALS: Unit = { title: 'Materials and shapes', skills: [
  skill({
    id: 'eng.material', title: 'Strong, stiff, tough, light', facts: 'words metals plastics own',
    idea: 'Four words that get mixed up. Strong: how much load it takes before it gives way. Stiff: how little it bends on the way there. Tough: how hard a knock it soaks up without breaking. Light: how little it weighs for its size. Clear acrylic is a bit stiffer than polycarbonate, but a knock shatters it far sooner. So ask what your part has to survive. It can be plenty strong and still bend too much to be any use.',
    hint: 'Is it about giving way (strong), bending (stiff), knocks (tough) or weight (light)?',
    example: `| What went wrong | What it lacked
| The shelf sagged and came back | Stiffness
| The hook bent and stayed bent | Strength
| The case cracked when it fell | Toughness
> A thicker shelf of the same wood would be stiffer. So would a shorter one.
> “Use something stronger” fixes only one of the three.`,
    make: {
      number: [
        sum('swap', 0, 'grams', (r) => ({ v: r.int(4, 60) * 5, m: r.pick(METALS), n: r.pick(METALS) }), ({ v, n }) => v * n.kg, ({ v, m, n }, a) => ({ scene: { rows: [['Metal', 'Grams for each cm³'], [m.name, num(m.kg)], ...(m === n ? [] : [[n.name, num(n.kg)]])], text: [`A bracket is ${v} cm³ of metal.`] }, ask: `What does it weigh if it’s made of ${n.low}, in grams?`, slips: [[v * m.kg, 'That’s with the other metal.'], [v / n.kg, 'Each cm³ weighs that many grams, so multiply.']], why: `${v} × ${n.kg} = ${a} grams.` })),
        sum('stretch', 1, 'times', (r) => { for (;;) { const a = r.pick(METALS), b = r.pick(METALS); if (a.stiff / b.stiff > 1.2) return { a, b } } }, ({ a, b }) => a.stiff / b.stiff, ({ a, b }, v) => ({ scene: { text: ['Two bars have the same size and shape, and the same load.'], rows: [['Metal', 'Stiffness'], [a.name, `${a.stiff} GPa`], [b.name, `${b.stiff} GPa`]] }, ask: `How many times as far does ${b.low} bend as ${a.low}?`, slips: [[b.stiff / a.stiff, 'The less stiff one bends more, so it has to be more than 1.'], [a.stiff - b.stiff, 'Divide one by the other. “Times” is about how they compare.']], why: `${a.stiff} ÷ ${b.stiff} = ${v}. For the same shape and load, half the stiffness means twice the bend.` })),
      ],
      predict: [['lightest-rod', (r) => {
        const three = r.shuffle(METALS.filter((m) => m.strong < (r.int(0, 2) ? 900 : 1000))).slice(0, 3), per = three.map((m) => m.strong / m.kg), at = per.indexOf(Math.max(...per))
        return { scene: { text: ['A rod has to hold a steady pull. Each metal gets a rod just thick enough.'], rows: [['Metal', 'Strength', 'Grams a cm³'], ...three.map((m) => [m.name, `${m.strong} MPa`, num(m.kg)])] }, ask: 'Which rod weighs the least?', options: three.map((m, i) => (i === at ? good(m.name) : opt(m.name, `${m.strong} ÷ ${m.kg} is about ${Math.round(per[i])}. One of the others gets more strength from each gram.`))), then: `Strength for each gram: ${three.map((m, i) => `${m.name} ${Math.round(per[i])}`).join(', ')}.`, why: `${three[at].name}: ${three[at].strong} ÷ ${three[at].kg} is about ${Math.round(per[at])}, the most of the three. The strongest and the lightest don’t always win. The ratio does.` }
      }]],
    },
    items: `
@word phone words own
A phone case has to take a drop onto a stone floor without breaking.
? Which does it need most: strong, stiff, tough or light?
= tough
& toughness
- strong ~ A strong thing can still be brittle. A drop is a sharp knock, not a steady load.
- stiff ~ Stiff is how little it bends. A case that gives a little does better.
- light ~ That helps a bit, since it lands less hard. It doesn’t keep the case from cracking.
> Tough means it soaks up the knock by giving a little, and doesn’t crack.
@word shelf words own
A bookshelf holds up fine, but it sags in the middle. It springs back when you take the books off.
? Which does it need more of: strong, stiff, tough or light?
= stiff
& stiffness
- strong ~ It never gave way, and it springs back. It’s strong enough.
- tough ~ Nothing is hitting it.
- light ~ The books are the load here, not the shelf.
> Strong enough and not stiff enough is a common pair. A deeper board would fix it.
@sure pound words metals
A steel bar and an aluminum bar have the same length and the same weight. You pull on both, straight along them.
? They stretch by about the same amount.
= true
> Aluminum is about a third as stiff, and about a third as heavy, so its bar has about three times as much metal across it. The two even out. In bending, the thicker one wins.
@wrong window plastics words
A robot needs a clear cover that may get hit.
? Which line is wrong?
- Acrylic is a little stiffer. ~ Right, by about a sixth.
- Polycarbonate takes a much harder knock. ~ Right. In a standard test, about 30 times as hard.
- So polycarbonate suits a cover that gets hit. ~ Right.
= The stiffer plastic is always the safer one.
> Stiff is about bending. A cover that gets hit needs to be tough.
@all steel-over own words
? When does a heavy steel part make more sense than an aluminum one of the same shape?
= The part has to bend as little as possible, and there’s no room for a thicker one
= Extra weight low down would keep the thing from tipping
- The part will be thrown into the air ~ Then every gram counts against you.
- It has to float ~ Both sink as solid bars, and steel sinks harder.
> Light isn’t always good. It’s good when something has to lift it, carry it or stop it.
@order recover words own
You hang more and more weight from a copper wire.
? Put what happens in order.
+ It stretches a little, and would spring back
+ It stretches more, and would stay longer
+ It gets thin at one spot
+ It breaks there
> Engineers usually want to stay in the first part, where a thing goes back to its shape.`,
  }),
  skill({
    id: 'eng.beam', title: 'Deep beams bend less', facts: 'beam section own',
    idea: 'Lay a ruler flat across a gap and it sags. Stand it on edge and it hardly moves. Bending stretches one face and squeezes the other, so the material far from the middle does most of the work. Twice as wide is twice as stiff. Twice as deep is 2 × 2 × 2, or 8 times as stiff. Length works against you the same way. That’s why big beams look like an I, and bike frames are tubes.',
    hint: 'Stiffness goes with width, and with depth × depth × depth. Sag goes with length × length × length.',
    example: `| The same wooden board | How stiff
| 1 board | 1
| 2 boards side by side | 2
| 2 stacked, not joined | 2
| 2 stacked and glued | 8
> Glue turns two thin boards into one deep one.
> Without it, each board bends by itself and they slide past each other.`,
    make: {
      number: [
        sum('on-edge', 1, 'times', (r) => { const t = r.pick([2, 3, 4, 5]); return { t, w: r.int(t + 2, t * 5) } }, ({ t, w }) => (w / t) ** 2, ({ t, w }, v) => ({ scene: { text: [`A board is ${w} cm wide and ${t} cm thick, and it has to span a gap. It can lie flat, or stand on edge with blocks at its ends so that it can’t tip.`] }, ask: 'How many times as stiff is it on edge?', slips: [[w / t, 'Depth counts three times and width once. Two of them are left over.'], [(w / t) ** 3, 'It got deeper, but it also got narrower.']], why: `On edge: ${t} × ${w}³. Flat: ${w} × ${t}³. One divided by the other is (${w} ÷ ${t})², or ${v}.`, look: 'Work out width × depth × depth × depth both ways, then divide.' })),
        sum('deeper', 1, 'times', (r) => { const d = r.int(4, 12); return { d, e: d + r.int(1, 8) } }, ({ d, e }) => (e / d) ** 3, ({ d, e }, v) => ({ scene: { text: [`A shelf board is ${d} mm thick. You swap it for one that’s ${e} mm thick, of the same wood, width and length.`] }, ask: 'How many times as stiff is the new one?', slips: [[e / d, 'That would be right for width. Depth counts three times.'], [(e / d) ** 2, 'One more: depth × depth × depth.']], why: `(${e} ÷ ${d})³ = ${num(to(e / d, 3))}³, or ${v}.` })),
        sum('longer', 1, 'mm', (r) => { const a = r.int(4, 10); return { s: by(r, 1, 4, 0.5), a: a * 10, b: r.int(1, Math.floor(a * 0.7)) * 10 } }, ({ s, a, b }) => s * ((a + b) / a) ** 3, ({ s, a, b }, v) => ({ scene: { text: [`A shelf ${a} cm long sags ${s} mm in the middle, with a heavy pot there. You put the same pot on a shelf of the same board, ${a + b} cm long.`] }, ask: 'How much does the long one sag from the pot, in millimeters?', slips: [[s * (a + b) / a, 'Sag grows with length × length × length.'], [s * ((a + b) / a) ** 2, 'One more: the length counts three times.']], why: `(${a + b} ÷ ${a})³ is ${num(to(((a + b) / a) ** 3, 3))}. Times ${s} is ${v}.` })),
        sum('tube', 0, '%', (r) => { const a = r.int(4, 10) * 5; return { a, w: r.int(2, Math.floor(a / 5)) } }, ({ a, w }) => (1 - ((a - 2 * w) / a) ** 4) * 100, ({ a, w }, v) => ({ scene: { text: [`A solid square bar is ${a} mm on a side. A square tube is ${a} mm on a side too, and it’s empty inside: the hollow is ${a - 2 * w} mm on a side.`] }, ask: 'What percent of the solid bar’s stiffness does the tube have?', slips: [[(1 - ((a - 2 * w) / a) ** 2) * 100, 'That’s how much of the material it has. The part you took out was doing little.'], [((a - 2 * w) / a) ** 4 * 100, 'That’s the part the hollow takes away.']], why: `For a square, stiffness goes with side⁴. The hollow takes away (${a - 2 * w} ÷ ${a})⁴, and ${v}% is left, from ${Math.round((1 - ((a - 2 * w) / a) ** 2) * 100)}% of the metal.` })),
      ],
    },
    items: `
@predict holes section own
You drill a big hole through the side of a deep wooden beam, halfway between its top and its bottom. Then you drill the same hole through another beam, right at its bottom edge.
? Which beam loses more of its strength in bending?
- The first, with the hole in the middle ~ The wood near the middle is hardly stretched or squeezed.
= The second, with the hole at the edge
- Neither, since the holes are the same ~ The same hole, but not the same job.
< The edge is where the wood is stretched the most, so a hole there costs the most.
> That’s why an I-beam can be thin in the middle and thick at its top and bottom.
@order stiffest beam own
Four boards of the same wood lie across the same gap.
? Put them in order, the one that bends most first.
+ 10 cm wide, 1 cm deep
+ 30 cm wide, 1 cm deep
+ 10 cm wide, 2 cm deep
+ 10 cm wide, 3 cm deep
> Width × depth × depth × depth gives 10, 30, 80 and 270.
@wrong i-beam section beam
? Someone explains an I-beam. Which line is wrong?
- A load in the middle squeezes its top and stretches its bottom. ~ Right, when it’s held up at its ends.
- Most of the steel is in the top and bottom plates. ~ Right. That’s where it does the most.
- The thin part holds those plates apart. ~ Right, and stops them from sliding past each other.
= Laid on its side, it’s just as stiff.
> On its side, the plates are no longer far from the middle. An I-beam has a right way up.
@all stiffer beam own
A shelf sags too much. The load stays the same.
? Which changes cut the sag to half or less?
= Put a third support in the middle
= Use a board twice as thick
= Move the end supports so that the gap is half as long
- Paint it ~ Paint adds almost no depth, and it’s far softer than the wood.
- Use a board 10% wider ~ That cuts the sag by about a tenth.
> Half the gap, or twice the depth, takes the sag down to about an eighth.
@sure same-ruler beam
? A plastic ruler bends less when it stands on its edge because the plastic gets stronger that way.
= false
> It’s the same plastic. It’s the shape that changed: more of it is now far from the middle.`,
  }),
  skill({
    id: 'eng.frame', title: 'Triangles and the way down', facts: 'truss buckle own',
    idea: 'Push the top of a square frame sideways and it leans, because its corners can turn. Add a bar from corner to corner and it holds. Now it’s two triangles, and a triangle can’t change its shape unless a side changes its length. So the bars get pulled or squeezed, and hardly bent. Then follow each load: from where it pushes, through every bar and joint, down to the ground. Whatever is on that path has to carry it.',
    hint: 'Triangles hold their shape. Follow the load to the ground, joint by joint.',
    example: `| Corners | Bars to hold a flat shape
| 3 | 3
| 4 | 5
| 5 | 7
| 6 | 9
> Each new corner needs two more bars, to pin it to two that are already held.
> So it’s 2 × corners − 3, if the bars are in the right places.`,
    make: {
      number: [
        sum('bars', 'whole', 'more bars', (r) => { const j = r.int(5, 14); return { j, m: 2 * j - 3 - r.int(2, Math.min(6, j - 3)) } }, ({ j, m }) => 2 * j - 3 - m, ({ j, m }, v) => ({ scene: { text: [`A flat frame has ${j} corners that can all turn like hinges, and ${m} bars. It flops about.`] }, ask: 'How many more bars does it need, at the least, to hold its shape?', slips: [[2 * j - 3, `That’s how many it needs in all. It has ${m}.`], ...(m < j ? [[j - m, 'A bar for each corner isn’t enough. The first two corners take one bar, and each one after that takes two.'] as const] : [])], why: `2 × ${j} − 3 = ${2 * j - 3} bars. ${2 * j - 3} − ${m} = ${v}, put where they make triangles.` })),
        sum('hanging', 'whole', 'kg', (r) => ({ w: [r.int(3, 25), r.int(3, 25), r.int(3, 25)], at: r.int(0, 1) }), ({ w, at }) => w.slice(at).reduce((a, b) => a + b), ({ w, at }, v) => ({ scene: { text: ['Three buckets hang in a line. The top one hangs from the ceiling on a rope, and each of the others hangs from the bucket above it. Leave the ropes’ weight aside.'], rows: [['Top', `${w[0]} kg`], ['Middle', `${w[1]} kg`], ['Bottom', `${w[2]} kg`]] }, ask: `How many kilograms does the rope above the ${['top', 'middle'][at]} bucket hold up?`, slips: [[w[at], `Whatever hangs below pulls on it too.`], ...(at ? [[w[0] + w[1] + w[2], 'The top bucket hangs above this rope, not from it.'] as const] : [[w[0] + w[1], 'The bottom bucket hangs from the middle one, so this rope carries it too.'] as const])], why: `${w.slice(at).join(' + ')} = ${v}. The load of everything below goes through that rope on its way up to the ceiling.` })),
      ],
      predict: [['corner-bar', (r) => {
        const right = r.int(0, 1) === 1, up = r.int(0, 1) === 1, pulled = right === up
        return { scene: { text: [`A square frame with hinged corners stands on the floor, its bottom fixed. One bar runs from the bottom ${up ? 'left' : 'right'} corner to the top ${up ? 'right' : 'left'} one. Someone pushes the frame’s top to the ${right ? 'right' : 'left'}.`] }, ask: 'What happens to that bar?', options: [pulled ? good('It’s pulled') : opt('It’s pulled', 'The two corners it joins are being pushed toward each other.'), pulled ? opt('It’s squeezed', 'The two corners it joins are trying to move apart.') : good('It’s squeezed'), opt('Nothing, since the bar isn’t where the push is', 'Without the bar the frame would fold flat. So the bar is doing something.')], then: pulled ? 'The bar is stretched a tiny bit, and holds the corners together.' : 'The bar is squeezed a tiny bit, and holds the corners apart.', why: pulled ? 'As the top leans that way, those two corners would get farther apart. A thin cable could do this job.' : 'As the top leans that way, those two corners would get closer. A cable would go slack here, so it has to be a bar.' }
      }]],
    },
    items: `
@all rigid truss own
These shapes are made of straight bars, with hinges at the corners.
? Which ones hold their shape when you push on a corner?
= A triangle
= A square with one bar from corner to corner
- A square ~ It leans into a diamond, and no bar has to stretch.
- A five-sided shape with one bar across ~ That makes a triangle and a floppy four-sided piece. It needs one more.
> Cut a shape into triangles and it’s stiff. As long as there’s a piece with four sides, it can lean.
@sure gate own truss
A wooden garden gate has one diagonal board, from the bottom corner on the hinge side up to the top corner on the latch side.
? As the gate tries to sag, that board gets squeezed.
= true
> The latch side wants to drop, which brings those two corners closer. The board props it up. Boards are good at being squeezed, so that’s often how gates are braced.
@wrong path own
You sit on a chair. Someone follows your weight to the floor.
? Which line is wrong?
- Your weight presses on the seat. ~ Right.
- The seat passes it on to the legs, through the joints. ~ Right. So the joints matter as much as the legs.
= The back legs carry nothing unless you lean back.
- The legs press on the floor. ~ Right, and the floor pushes back.
> All of the legs share it. Leaning back just moves more of it onto the back ones.
@choose long-bars buckle truss
In a bridge made of triangles, some bars are pulled and some are squeezed.
? Why are the squeezed ones often the thicker ones?
= Pushed from its ends, a thin bar bows to the side
- Steel gets heavier while it’s being squeezed ~ Its weight doesn’t change.
- The squeezed ones carry the cars by themselves ~ The cars sit on the road, and every bar shares their load.
- Pulled bars need no strength at all ~ They need plenty. But a pull keeps a thin bar straight.
> Pull a ruler and it stays straight. Push on its ends and it bows. Thicker is harder to bow.
@order raise own
? A crate sits on a table made of planks. Put its weight’s way down in order.
+ The planks under the crate
+ The rails that the planks lie on
+ The screws that hold the rails to the legs
+ The legs
+ The floor
> The screws are the smallest thing in the line, and all of it goes through them. Look there first.`,
  }),
  skill({
    id: 'eng.load', title: 'How much more than enough', facts: 'osha flight own',
    idea: 'Work out the biggest load a part will ever see, then build for more. The load that breaks it, divided by the load you expect, is the safety factor. US rules ask for at least 4 on scaffolds. NASA allows 1.4 on many spacecraft parts, because weight costs so much there and the parts are tested. You need more when you know less: an odd material, a sudden jerk, someone standing below. It isn’t spare load to use up.',
    hint: 'Safety factor = the load that breaks it ÷ the load you expect.',
    example: `| A shelf breaks at | 240 kg
| The most it’ll hold | 60 kg
| Safety factor | 240 ÷ 60 = 4
> 4 doesn’t mean you may load it with 240. The shelf you bought may be the weakest one in the batch.
> It covers what you don’t know: a knot in the wood, a jump, a loose screw.`,
    make: {
      number: [
        sum('factor', 1, 'times', (r) => { const tens = r.int(2, 30); return { load: tens * 10, breaks: tens * r.int(15, 80) } }, ({ load, breaks }) => breaks / load, ({ load, breaks }, v) => ({ scene: { rows: [['A hook breaks', `at ${num(breaks)} kg`], ['It has to hold', `${load} kg`]] }, ask: 'How big is its safety factor?', slips: [[load / breaks, 'That’s upside down. It would mean that it breaks first.'], [breaks - load, 'That’s the difference in kilograms. The factor is how many times.']], why: `${num(breaks)} ÷ ${load} = ${v}.` })),
        sum('allowed', 'whole', 'kg', (r) => { const f = r.pick([5, 6, 8, 10]); return { b: f * r.int(3, Math.floor(240 / f)) * 10, f } }, ({ b, f }) => b / f, ({ b, f }, v) => ({ scene: { text: [`A rope breaks at ${num(b)} kg. The rule for this job is a safety factor of ${f}.`] }, ask: 'What’s the most it may hold, in kilograms?', slips: [[b * f, 'The factor makes the allowed load smaller, not bigger.'], [b - b / f, 'That’s what’s held back, not what you may use.']], why: `${num(b)} ÷ ${f} = ${v}. The rest isn’t wasted. It’s there for the bad day.` })),
        sum('must-hold', 'whole', 'kg', (r) => ({ n: r.int(2, 5), p: r.int(12, 20) * 5, t: r.int(2, 16) * 5, f: r.pick([4, 5]) }), ({ n, p, t, f }) => (n * p + t) * f, ({ n, p, t, f }) => ({ scene: { text: [`A platform has to hold ${n} people of up to ${p} kg each, and ${t} kg of tools. It’s built with a safety factor of ${f}. Leave its own weight aside.`] }, ask: 'How much load should it hold without failing, in kilograms?', slips: [[n * p + t, 'That’s the load you expect. The factor comes on top.'], [n * p * f, 'The tools count too.'], [(p + t) * f, `There are ${n} people up there.`]], why: `${n} × ${p} + ${t} = ${num(n * p + t)} kg, and × ${f} is ${num((n * p + t) * f)}.` })),
        sum('one-goes', 'whole', 'kg', (r) => { const n = r.int(3, 6); return { n, w: n * (n - 1) * r.int(Math.ceil(24 / (n * (n - 1))), Math.floor(180 / (n * (n - 1)))) } }, ({ n, w }) => w / (n - 1), ({ n, w }) => ({ scene: { text: [`A bar of stage lights, ${num(w)} kg in all, hangs from ${n} cables that share it equally. It has to stay up even if any one of them breaks. Say the cables that are left still share it equally.`] }, ask: 'With one gone, how much does each of the others carry, in kilograms, before any safety factor?', slips: [[w / n, 'That’s with all of them there. When one breaks, the others take its share.'], [w, 'That’s for one cable alone. There are still several.']], why: `With ${n - 1} left, it’s ${num(w)} ÷ ${n - 1} = ${w / (n - 1)} each. A real cable has to be rated for several times that, since the load jerks when one goes.` })),
      ],
    },
    items: `
@all bigger-factor own osha
? Which of these call for a bigger safety factor?
= People will stand under it
= The load can arrive with a jerk
= Nobody knows exactly how strong the material is
- You’ve tested 200 of them until they broke ~ Then you know a lot, and can go lower.
- It holds a poster on a wall ~ If it fails, a poster falls down.
> The factor pays for what you don’t know, and for what happens if you’re wrong.
@wrong spare own
A crane’s hook is marked “2,000 kg”. Its safety factor is 5.
? Which line is wrong?
- It should take about 10,000 kg to break it. ~ Right: 5 × 2,000.
= So lifting 4,000 kg now and then is fine.
- A swinging load pulls harder than a still one. ~ Right. That’s part of what the 5 is for.
- An old, scratched hook may break sooner than a new one. ~ Right. That’s another part.
> The marked load is the limit. The rest is already spoken for, by swings, wear and bad luck.
@choose why-low flight own
A plane or a rocket gets by with a much smaller safety factor than a scaffold does.
? What makes that all right?
= The loads are known closely, and the parts are tested
- Planes and rockets are used less often than scaffolds ~ A plane can fly several times a day for years.
- Metal gets stronger up high, in the cold air ~ Not by enough to count on, and it starts out on warm ground.
- Nobody gets hurt when a part like that fails ~ People fly in them. That’s why so much is checked.
> Extra strength is extra weight, and weight is what flying can’t afford. So they pay in testing.
@sure double own
? If you double a part’s safety factor by making it thicker, the machine always gets safer.
= false
> The part gets heavier too, and something else has to carry it. On a robot’s arm, a heavier hand means a harder job for the shoulder.
@predict chain-link own
A chain of 50 links holds a swing. 49 links can each take 800 kg. One is bent, and can take 200 kg.
? At what load does the chain break?
- About 788 kg, the average ~ The links don’t pool their strength. Each one carries all of the load.
= 200 kg
- 800 kg, since most of the links are good ~ The bent one carries the whole load too.
< The bent link goes first.
> In a line, the weakest one decides. So a safety factor belongs to the weakest part, not to the average one.`,
  }),
] }
