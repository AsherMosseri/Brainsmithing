// How things break and how they're joined: tired metal and corners, buckling,
// rust and wear, bolts and glue, and which way a 3D print is weak.

import { num, skill, type Unit } from '../../plain/kit.ts'
import { sum, to } from '../help.ts'

export const BREAKING: Unit = { title: 'How things break and hold', skills: [
  skill({
    id: 'eng.crack', title: 'Tired metal', facts: 'fatigue corner comet own',
    idea: 'Bend a paper clip once and it’s fine. Bend it twenty times and it snaps, from a push it took easily the first time. That’s fatigue. Each swing of the load can open a tiny crack a little more, until what’s left can’t hold. Cracks start where the force gets crowded: a sharp inside corner, a hole, a scratch. So round the corners, keep surfaces smooth, and look for cracks while they’re short.',
    hint: 'Count the swings, not only the load. Cracks start at corners, holes and scratches.',
    example: `| One load | far below what breaks it
| 1,000 times | nothing to see
| 100,000 times | a hairline crack by a sharp corner
| Then one more | it breaks, all at once
> No single load was too big. The number of them was.
> These counts are made up. Real ones depend on the metal, the load and the corner.`,
    make: {
      number: [
        sum('shaft-swings', 1, 'million', (r) => ({ n: r.int(6, 60) * 50, h: r.int(2, 20), d: r.int(5, 300) }), ({ n, h, d }) => n * 60 * h * d / 1e6, ({ n, h, d }, v) => ({ scene: { text: [`A shaft with a belt pulling on it turns ${num(n)} times a minute, ${h} hours a day. In each turn, every spot on it is stretched once and squeezed once: that’s one swing.`] }, ask: `How many million swings is that in ${d} days?`, slips: [[n * h * d / 1e6, 'That counts minutes as hours. An hour has 60 of them.'], [n * 60 * h / 1e6, 'That’s one day.']], why: `${num(n)} × 60 × ${h} × ${d} is ${v} million. Fast things get old quickly.` })),
        sum('retire', 'whole', 'days', (r) => { const f = r.pick([4, 5, 10]), day = r.int(2, 24) * 5, days = r.int(20, 400); return { f, day, days } }, ({ days }) => days, ({ f, day, days }, v) => ({ scene: { text: [`In tests, a plane’s hinge lasts ${num(f * day * days)} openings before it cracks. The rule is to change it at 1/${f} of that. It opens ${day} times a day.`] }, ask: 'After how many days is it changed?', slips: [[f * days, `That’s when the test one cracked. The rule changes it at 1/${f} of that.`], [day * days, 'That’s in openings. Divide by the openings in a day.']], why: `${num(f * day * days)} ÷ ${f} = ${num(day * days)} openings, and ÷ ${day} is ${v} days. It looks new when it comes off. That’s the idea.` })),
      ],
    },
    items: `
@predict jet comet corner
In the early 1950s, the first jet airliner had squarish openings in its body. Each flight pumped the cabin up and let it down again.
? What went wrong with some of them?
- One flight pumped the cabin up much too hard ~ The pressure was the usual one each time.
= The body cracked and burst, after a thousand flights or so
- The engines shook the wings until they came loose ~ The body failed, not the wings.
< Two broke up in the air in 1954. So engineers pumped a whole plane up and down in a water tank. It cracked near the corner of an opening.
> The openings on later planes got rounder, and whole planes are now tested this way.
@all start corner fatigue
? Where is a crack likely to start in a metal part that’s shaken all day?
= At a sharp inside corner
= At the edge of a drilled hole
= At a deep scratch
- In the middle of a smooth, plain face ~ The force spreads out evenly there.
> The force has to flow around a corner, a hole or a scratch, and it crowds together there.
@wrong clip fatigue own
? Someone explains why a paper clip snaps. Which line is wrong?
- The first bend didn’t break it. ~ Right.
- Each bend does a little damage. ~ Right, and it adds up.
- The last bend was no harder than the first. ~ Right. That’s what’s odd about it.
= Resting it overnight would undo the damage.
> A crack doesn’t heal. Metal isn’t like a muscle.
@sure steel-floor fatigue
Tests load a piece of metal over and over until it breaks, at many different loads.
? For many steels, there’s a load so small that they seem to last forever under it.
= true
> It’s called the endurance limit. Aluminum doesn’t have a clear one, so aluminum parts are often given a number of flights or hours instead.
@choose stop-hole corner own
A crack is growing in a flat metal panel.
? Why do mechanics sometimes drill a small round hole at its tip, before they put on a patch?
= It turns a very sharp end into a rounder one
- It lets them see how deep the crack goes ~ They want it to stop, not only to look at it.
- It makes the panel lighter, so it shakes less ~ A tiny hole weighs nothing worth counting.
- It lets the patch’s glue run into the crack ~ The hole is there for the metal, patch or no patch.
> Force crowds together at a sharp tip. Around a hole it’s less crowded, so the crack has a harder time going on.
@order crack-life fatigue own
? Put a tired part’s life in order.
+ A sharp corner gets loaded again and again
+ A crack starts there, too small to see
+ The crack grows a little with each load
+ The metal that’s left is too little for one more
+ It breaks in an instant
> Most of its life goes by with nothing much to see. That’s why inspectors look so closely.`,
  }),
  skill({
    id: 'eng.wear', title: 'Buckling, rust and wear', facts: 'buckle liberty oil chain own',
    idea: 'Things don’t only break by being too weak. Squeeze a long thin post and it bows out and folds, well before its material gives way. That’s buckling, and a post twice as long holds a quarter as much. Rust eats steel where water and air reach it, and faster where wet steel touches copper. And anything that rubs gets worn away. So brace what’s squeezed, keep different metals apart, and keep a film of oil between things that slide.',
    hint: 'Twice as long holds a quarter as much. When two different metals touch in the wet, one eats away faster. What rubs, wears.',
    example: `| A thin post | Holds before it buckles
| 1 m tall | 800 N
| 2 m tall | 200 N
| 2 m tall, held still at its middle | 800 N
> The brace carries almost none of the load. It only stops the bow.
> Held at its middle, the post acts like two short ones.`,
    make: {
      number: [
        sum('buckle', 0, 'newtons', (r) => { const a = r.int(4, 15) / 10; return { f: r.int(6, 60) * 50, a, b: to(a + r.int(2, 18) / 10, 1) } }, ({ f, a, b }) => f * (a / b) ** 2, ({ f, a, b }, v) => ({ scene: { text: [`A thin rod ${a} m long buckles at ${num(f)} newtons when it’s squeezed from its ends. You cut another from the same rod, ${b} m long.`] }, ask: 'At how many newtons does the long one buckle?', slips: [[f * a / b, 'The length counts twice here.'], [f, 'The metal is the same, but a longer rod bows more easily.'], [f * (b / a) ** 2, 'The longer one holds less, not more.']], why: `(${a} ÷ ${b})² is ${num(to((a / b) ** 2, 3))}. Times ${num(f)} is ${v}.` })),
        sum('rust-years', 'whole', 'years', (r) => ({ t: r.int(4, 20), m: r.pick([0.05, 0.1, 0.2, 0.25]), need: r.int(2, 3) }), ({ t, m, need }) => (t - need) / m, ({ t, m, need }, v) => ({ scene: { text: [`A steel wall by the sea is ${t} mm thick, and loses ${m} mm a year to rust. It’s strong enough as long as ${need} mm is left.`] }, ask: 'For how many years is it strong enough?', slips: [[t / m, `By then it’s all gone. It has to stop at ${need} mm.`], [(t - need) * m, 'Divide by what it loses in a year.']], why: `It has ${t - need} mm to give. ${t - need} ÷ ${m} = ${v}. Engineers often add extra thickness just for rust to eat.` })),
        sum('chain-worn', 1, '%', (r) => { const n = r.pick([10, 20, 24]); return { n, x: r.int(4, 11) / 1000 * n * 12.7 * 4 } }, ({ n, x }) => to(x, 1) / (n * 12.7) * 100, ({ n, x }, v) => ({ scene: { text: [`A new bike chain measures 12.7 mm from one pin to the next. On an old one, ${n} of those steps measure ${num(to(n * 12.7 + to(x, 1), 1))} mm.`] }, ask: 'By what percent has the old chain gotten longer?', slips: [[to(x, 1), 'That’s in millimeters. Compare it with the length when it was new.'], [to(x, 1) / 12.7 * 100, `That compares it with one step. You measured ${n}.`]], why: `New, it was ${num(to(n * 12.7, 1))} mm. It’s ${num(to(x, 1))} mm longer, which is ${v}%. The steel didn’t stretch: its pins and their holes wore away.` })),
      ],
    },
    items: `
@predict statue liberty
The Statue of Liberty’s copper skin hung on iron bars. A layer was put between the two metals to keep them apart. A hundred years of wet, salty air got into it.
? What did people find in the 1980s?
- The copper had been eaten away, and the iron was fine ~ Of the two, iron is the one that gives itself up.
= The iron bars had rusted badly
- Nothing much, since both are strong metals ~ Strong isn’t the same as safe from rust.
< The bars were swapped for stainless steel ones, with a slippery plastic in between.
> Two metals that touch, with salty water between them, work like a battery, and one of them pays for it.
@all buckles buckle own
? Which of these could fail by buckling?
= A long tent pole pushed down from the top
= A thin drinking straw pushed at both ends
- A rope with a weight hanging from it ~ It’s pulled straight. Nothing makes it bow.
- A short fat candle with a book on it ~ Too short to bow. It would be crushed first.
> It takes a squeeze from end to end, and something long and thin.
@wrong worse own oil
? Four ways to look after a robot. Which one would make things worse?
- Wipe the grit off a chain before you oil it. ~ Good. Grit in oil works like sandpaper.
= Clamp the axle’s bearings so tight that it’s hard to turn.
- Put a washer of plastic between steel and copper. ~ Good. Then they can’t touch.
- Put a drop of oil where the axle turns. ~ Good. The film keeps the two metals from touching.
> Where things turn, they need a little room. Squeeze an axle, and it rubs, heats up and wears.
@sure crush buckle
? A long thin post can fail at a load far below the one that would crush its material.
= true
> It bows first, and once it bows it folds. A short piece of the same rod would take many times the load.
@choose brace buckle own
A tall thin leg on a table keeps bowing. You may add one light bar.
? Where does it do the most good?
= Across, at the middle of the leg
- Across, up high, right under the top ~ The top already holds that end still.
- Down beside the foot ~ The floor already holds that end still.
- Along the leg, hanging loose ~ Loose, it stops nothing.
> The bow is widest at the middle. Hold that spot still, and the leg can take about four times the load.
@order oil-film oil own
A dry shaft squeaks in its hole.
? From the most wear to the least, put these in order.
+ Dry, with sand in it
+ Dry and clean
+ A smear of grease, so some spots still touch
+ A full film of oil that keeps them apart
> With a full film, the metals don’t touch at all, so there’s next to nothing to wear.`,
  }),
  skill({
    id: 'eng.join', title: 'Bolts and glue', facts: 'bolts glue own',
    idea: 'A tight bolt works by squeezing. It clamps two parts so hard that they hold as one. A loose one gets jerked at every shake, and that wears it out. So tighten it, then keep it from turning, with a locknut or thread glue. Glue is good when two flat faces try to slide, and weak when one is peeled up from an edge. Give it area, and clean both faces. And ask: will this have to come apart?',
    hint: 'Bolts clamp. Glue likes sliding and hates peeling.',
    example: `| Two strips, glued | Pull them
| Overlapped, pulled lengthwise | All of the glue holds at once
| One end lifted, like tape | Only a thin line of glue holds
> It’s the same glue, on the same strips.
> That’s how you take tape off a gift: from the edge, not by sliding it.`,
    make: {
      number: [
        sum('edge', 'whole', 'mm', (r) => ({ d: r.int(3, 16), n: r.int(2, 6) }), ({ d, n }) => 4 * d * n, ({ d, n }, v) => ({ scene: { text: [`A NASA guide for bolts puts them 4 bolt-widths apart, middle to middle, and 2 bolt-widths in from the edge. You want a row of ${n} bolts, each ${d} mm wide.`] }, ask: 'How long does the strip have to be, from edge to edge, in millimeters?', slips: [[4 * d * (n - 1), 'That’s from the first bolt to the last one. There’s an edge at each end too.'], [n * d, 'That’s the bolts side by side, with no metal between them.']], why: `${n - 1} ${n === 2 ? 'gap' : 'gaps'} of ${4 * d} mm, and ${2 * d} mm at each end: ${v} mm.`, look: 'Count the gaps between the bolts, then add both ends.' })),
        sum('glue-area', 1, 'cm²', (r) => { for (;;) { const f = r.int(5, 60) * 100, s = r.int(4, 15) * 50, k = r.pick([3, 4, 5]); if (10 * f * k % s === 0) return { f, s, k } } }, ({ f, s, k }) => f * k / s, ({ f, s, k }, v) => ({ scene: { text: [`Two strips are glued face to face and pulled lengthwise with ${num(f)} newtons. This glue gives way at about ${s} newtons for each cm². You want a safety factor of ${k}.`] }, ask: 'How big does the glued patch have to be, in cm²?', slips: [[f / s, 'That’s just barely enough, with no safety factor.'], [f / s / k, 'More safety needs more glue, not less.'], [f * k, 'That’s the load it should survive, in newtons.']], why: `${num(f)} × ${k} = ${num(f * k)} newtons, and ÷ ${s} is ${v} cm².` })),
        sum('nut-turns', 'whole', 'turns', (r) => ({ p: r.pick([0.5, 0.7, 0.8, 1]), n: r.int(4, 30) }), ({ n }) => n, ({ p, n }, v) => ({ scene: { text: [`Each full turn moves a nut ${p} mm along its bolt. It has to go ${num(to(p * n, 1))} mm.`] }, ask: 'How many turns does it take?', slips: [[p * p * n, 'Divide by what one turn does.'], [10 * n, 'Check where the point goes.']], why: `${num(to(p * n, 1))} ÷ ${p} = ${v}.` })),
      ],
    },
    items: `
@all glue-good glue own
? Where is glue a good choice?
= Two wide flat plates that will only slide against each other
= A thin sheet where bolt holes would start cracks
- A panel you take off every week ~ A bolt or a clip comes off and goes back. Glue doesn’t.
- A hook that pries up one edge of its plate ~ That’s peeling, and glue is at its worst there.
> Wide, flat, sliding and for good: that’s glue’s home ground.
@wrong washer bolts
A bolt on a shaking machine keeps coming loose.
? Which idea is the weakest, going by NASA’s guide?
- Use a nut with a grip built in. ~ Good. It resists turning even when it’s loose.
- Put thread glue on it. ~ Good, as long as it doesn’t get very hot.
- Tighten it to the amount the plans call for. ~ Good. A bolt that’s clamping hard slips less.
= Add a split spring washer under it.
> Once the bolt is tight, that washer is squashed flat and works like any flat one. The guide calls it useless for locking.
@predict loose bolts own
Two parts are held by a bolt, and the load on them comes and goes a hundred times a minute. On one machine the bolt is good and tight. On another it’s a bit loose.
? Which bolt is likely to break first?
- The tight one, since it’s already stretched ~ It’s stretched, but steadily. It hardly feels the changes.
= The loose one
- Both together, since the load is the same ~ The load on the parts is. What reaches the bolt isn’t.
< The loose one takes the full jerk each time, and it wears out.
> When a bolt clamps hard, the parts hold each other and the bolt feels little of the coming and going.
@sure one-screw own
? However hard you push on its end, one bolt in the middle of a bar keeps it from turning.
= false
> The bar can swing around it. Two bolts, some way apart, hold it straight.
@order glue-job glue own
? Put the steps of a good glue joint in order.
+ Try the parts together dry
+ Roughen both faces a little, now that you know they fit
+ Clean off the dust and grease
+ Spread the glue and press the faces together
+ Leave the clamps on until it has set
> Clean after you sand, since sanding makes dust. Glue on dust holds the dust.
@choose near-edge bolts own
A hole is drilled very close to the edge of a plate, and the bolt in it pulls toward that edge.
? What’s likely to give way?
= The bit of metal between the hole and the edge
- The head of the bolt, from the strain on it ~ The pull is sideways, so the head has little to do.
- The plate, over on the side away from the edge ~ The load goes the other way.
- The nut’s thread, which strips and lets go ~ A sideways pull hardly touches the thread.
> There’s too little metal there to hold it. That’s why there are rules for how far in a hole should be.`,
  }),
  skill({
    id: 'eng.print', title: '3D prints that don’t snap', facts: 'layers walls pla room own',
    idea: 'A print is a stack of thin layers. Along a layer, it’s one long string of plastic. Between layers, it’s only stuck. So lay the part on the bed so that the load runs along the layers and doesn’t pull them apart. If it still breaks, add walls before you add infill. Leave room where parts have to move: 0.3 mm is a fair start. And PLA gets soft at about 60 °C, so keep it away from heat.',
    hint: 'Load along the layers, and walls before infill. Leave room to move. PLA hates heat.',
    example: `| A hook, printed | The layers
| Standing up | The load pulls them apart, and it snaps
| Lying on its side | They run around the whole hook, and it holds
> It’s the same file, the same plastic and nearly the same time.
> Turning it on the screen before you print costs nothing.`,
    make: {
      number: [
        sum('layer-count', 'whole', 'layers', (r) => ({ h: r.pick([0.1, 0.15, 0.2, 0.25, 0.3]), n: r.int(8, 60) * 4 }), ({ n }) => n, ({ h, n }, v) => ({ scene: { text: [`A part is ${num(to(h * n, 1))} mm tall. It’s printed in layers of ${h} mm.`] }, ask: 'How many layers is that?', slips: [[h * h * n, 'Divide by the height of one layer.'], [n / 10, 'Check where the point goes.']], why: `${num(to(h * n, 1))} ÷ ${h} = ${v}. Half the layer height would mean twice as many layers, and about twice the time.` })),
        sum('hole-room', 1, 'mm', (r) => ({ d: r.int(8, 60) / 2, g: r.pick([0.3, 0.4, 0.5, 0.6]) }), ({ d, g }) => d + 2 * g, ({ d, g }, v) => ({ scene: { text: [`A round peg is ${num(d)} mm across. It should turn freely in a printed hole, with ${g} mm of room all the way around.`] }, ask: 'How wide do you draw the hole, in millimeters?', slips: [[d + g, 'There’s room on both sides of the peg.'], [d, 'Then it won’t go in, or it won’t turn.'], [d - 2 * g, 'The hole has to be the bigger one.']], why: `${num(d)} + 2 × ${g} = ${v}.` })),
        sum('wall-share', 0, '%', (r) => ({ a: r.int(8, 30), n: r.int(2, 6) }), ({ a, n }) => (1 - ((a - 0.9 * n) / a) ** 2) * 100, ({ a, n }, v) => ({ scene: { text: [`A square post, ${a} mm on a side, is printed with ${n} walls. Each wall is 0.45 mm thick.`] }, ask: 'Looking down on one layer, what percent of the square is wall?', slips: [[(1 - ((a - 0.45 * n) / a) ** 2) * 100, 'The walls are on both sides, so take their thickness off twice.'], [0.45 * n / a * 100, 'That’s one side’s walls against the width. Compare areas.']], why: `The walls are ${num(to(0.45 * n, 2))} mm thick, so the inside is ${num(to(a - 0.9 * n, 1))} mm on a side. The walls make up ${v}%, and they’re far from the middle, where it counts.` })),
        sum('left-across', 0, '%', (r) => ({ a: r.int(28, 50), k: r.int(35, 85) }), ({ a, k }) => Math.round(a * k / 100) / a * 100, ({ a, k }, v) => ({ scene: { text: ['Two test strips are printed from the same roll and pulled until they break.'], rows: [['Pulled along the layers', `breaks at ${a} MPa`], ['Pulled apart, layer from layer', `breaks at ${Math.round(a * k / 100)} MPa`]] }, ask: 'What percent of the first strip’s strength does the second one have?', slips: [[100 - Math.round(a * k / 100) / a * 100, 'That’s how much is lost.'], [a / Math.round(a * k / 100) * 100, 'Turn it around: the weaker one divided by the stronger.']], why: `${Math.round(a * k / 100)} ÷ ${a} is ${v}%. In one study of real prints, PLA lost about a quarter this way, and ABS lost most of its strength.` })),
      ],
    },
    items: `
@predict peg layers own
You print a thin peg standing straight up, then push its top sideways.
? How does it break?
- It splits lengthwise, all the way from top to bottom ~ The long way runs across every layer. Nothing pulls it apart like that.
= It snaps clean across, between two layers
- It crumbles where you push ~ The push is spread out there. The peg bends most at its foot.
< The break is flat and smooth, like a coin.
> Bending pulls the layers apart on one side. Print it lying down and it’s much harder to snap.
@all stronger walls layers own
A printed arm keeps breaking. Which of these are likely to help?
? Pick every one.
= Turn it, so that the load runs along the layers
= Go from 2 walls to 5
= Round off the sharp inside corner where it breaks
- Print it in another color of the same plastic ~ Color may change it a hair. It won’t save the arm.
- Print it with finer detail on the outside ~ That’s for looks.
> Which way it lies on the bed comes first, since it’s free.
@wrong pla pla own
Four parts are to be printed in PLA.
? Which one is a poor choice?
- A stand for a tablet on a desk ~ Fine. It’s cool there, and the load is small.
- A box for board game pieces ~ Fine.
= A holder that touches a hot motor
- A model for checking a fit ~ Fine. PLA is easy to print and cheap.
> PLA softens at about 60 °C, and a motor that works hard can get hotter than that.
@sure infill walls
? To make a print stronger, going from 15% infill to 100% is usually a better deal than adding a few walls.
= false
> A printer maker’s guide says that strength comes mostly from the walls, and that you’ll rarely need more than 30% infill.
@order bed layers walls own
A bracket has to be strong. Put the choices in the order that saves the most plastic.
? What do you try first, and what last?
+ Turn it on the bed, which costs nothing
+ Round its sharp inside corner, which costs a crumb of plastic
+ Add two walls, which costs a bit more
+ Fill it solid, which costs the most
> Work from free to costly, and stop when it holds.
@choose test-print own room
You need a lid that snaps on, and you aren’t sure how much room to leave.
? What’s the smartest first print?
= A thin ring of just the rim, at three sizes
- The whole box and its lid, in the best quality ~ If the fit is off, that’s hours gone.
- The whole lid, at half its size ~ The room between the parts shrinks too, so it tells you nothing.
- The lid alone, then sand it to fit ~ That fixes one lid. You still don’t know the number.
> The question is only about the fit, so print only the part that fits.`,
  }),
] }
