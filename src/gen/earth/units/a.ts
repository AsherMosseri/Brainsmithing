// Rocks tell time: how rock turns into other rock, which layer came first,
// clocks made of atoms, and how long four and a half billion years is.

import { num, skill, type Draft, type Unit } from '../../plain/kit.ts'
import { cliff, laid } from '../cliff.ts'
import { sum, until } from '../help.ts'

/** What's left after so many halvings, as it's printed. */
const LEFT = ['100%', '50%', '25%', '12.5%', '6.25%', '3.125%']
const CLOCKS = [['Uranium-235', 704, 'million years'], ['Potassium-40', 1250, 'million years'], ['Carbon-14', 5730, 'years']] as const
/** What happened, how it's told, and how many million years ago. */
export const EVENTS = [
  ['The oldest rocks found so far', 'formed', 4030], ['The first clear mats of microbes', 'grew', 3500], ['Oxygen from microbes', 'began to build up in the air', 2400], ['The first animals', 'evolved, by the clues in DNA,', 800],
  ['The first dinosaurs', 'appeared', 230], ['Most dinosaurs', 'died out', 66], ['India', 'ran into Asia', 50],
] as const
const MODELS = [
  ['a football field, 100 yards from goal line to goal line', 100, 'yards'], ['a roll of toilet paper, 40 meters long', 4000, 'cm'], ['one day of 24 hours', 1440, 'minutes'],
  ['your arms spread wide, 160 cm from fingertip to fingertip', 1600, 'mm'], ['a year of 365 days', 365, 'days'], ['a book of 600 pages', 600, 'pages'],
] as const
/** A cliff's picture and what's said with it. */
const seen = (c: ReturnType<typeof cliff>) => ({ text: [c.kind === 'crack' ? 'A cliff from the side. X is melted rock that filled a crack and set. Its top was worn flat later.' : c.kind === 'tilt' ? 'A cliff from the side. No layer was ever turned upside down.' : 'A cliff from the side. The bar is a break where one side slipped up.'], code: c.rows })
const DONE = { crack: 'X cuts', tilt: 'The tilt moved', fault: 'The break cuts' } as const

export const ROCKS: Unit = { title: 'Rocks tell time', skills: [
  skill({
    id: 'earth.rocks', title: 'How rock turns into other rock', facts: 'igneous metamorphic sediment cycle recipe own',
    idea: 'No rock is finished. Melt it, let it cool, and crystals grow: the slower it cools, the bigger they get. Wear it down to sand, bury the sand, and it sets into rock again. Heat and squeeze it without melting it, and its minerals rearrange. So how a rock looks tells what it’s been through.',
    hint: 'Did it melt? Was it broken up and buried? Or was it cooked while still solid?',
    example: `| What you see | What it went through
| Big crystals, grown together | melted, then cooled slowly
| Glass, with no crystals | melted, then cooled at once
| Grains, stuck together | broken up, then buried
| Bands of lined-up minerals | squeezed and heated, still solid
> Granite and obsidian can have nearly the same recipe. Granite cooled deep down, over thousands of years or more.
> Obsidian was lava that cooled too fast for crystals to grow.`,
    make: {
      number: [sum('mud', 0, 'thousand years', (r) => until(r, (x) => ({ thick: x.int(2, 40), left: x.pick([20, 25, 40, 50]), rate: x.pick([0.1, 0.2, 0.4, 0.5, 0.8, 1, 2]) }), ({ thick, left, rate }) => Number.isInteger(thick * 100 / left / rate) && thick * 100 / left / rate <= 900), ({ thick, left, rate }) => thick * 100 / left / rate, ({ thick, left, rate }, v) => ({
        scene: { rows: [['Mud settles', `${rate} mm each year`], ['Buried, it’s squeezed to', `${left}% of its thickness`], ['The layer of rock today', `${thick} meters thick`]], text: ['Mud on a sea floor slowly turns to rock. A meter is 1,000 mm.'] }, ask: 'How many thousand years of mud is that?', whole: true,
        slips: [[thick / rate, 'That’s for the rock as it is now. The mud was thicker before it was squeezed.'], [thick * left / 100 / rate, 'Squeezing made it thinner. So the mud was thicker than the rock, not thinner.'], [thick * 100 / left, 'That’s how many meters of mud there were. Now use how fast it settles.']],
        why: `It was ${thick} ÷ ${left / 100} = ${num(thick * 100 / left)} meters of mud, or ${num(thick * 1e5 / left)} mm. At ${rate} mm a year, that’s ${v} thousand years.`, look: 'First undo the squeezing.' }))],
    },
    items: `
@predict two-lavas igneous
The same melted rock ends up in two places. Some pours out as lava. Some stays 10 km down.
? Which one ends up with the bigger crystals?
= The part that stayed deep
- The part that poured out ~ Out in the open it sets fast, before its crystals get far.
- Neither, since it’s all the same stuff ~ The stuff decides which crystals can grow. The time decides how big.
< The deep part cools over thousands of years or more, and its crystals have time to grow.
> Rock is a poor conductor of heat, so what’s buried deep loses it very slowly.
@wrong families metamorphic igneous sediment
? Four lines from someone’s notes on rocks. Which one is wrong?
- Marble was limestone once. ~ Right. Heat and pressure turned it into marble.
- The sand in sandstone came from older rock. ~ Right. Something had to be worn down first.
= Metamorphic rock is rock that melted and then set again.
- Obsidian is a kind of glass. ~ Right. It cooled too fast for crystals.
> Metamorphic rock changed while it was still solid. If it had melted, what set afterward would be igneous.
@sure granite-shell igneous sediment
? A good place to look for fossil shells is a cliff of solid granite.
= false
> Granite was melted rock, deep underground. No shell lives there, and none would last. Look in rock that was once mud or sand.
@all pebbles sediment own
A cliff is made of round pebbles, held together by hardened sand.
? What must be true?
= There was solid rock here or somewhere else before this rock formed
= The pebbles are older than the rock they’re in
- The pebbles grew in place, as crystals do ~ Crystals grow into each other. Pebbles are pieces of something.
- All of it was melted at some time after it was buried ~ Melting would have wiped the pebbles out.
> A piece has to exist before it can be buried in something else. That goes for pebbles in rock, and for bricks in a wall.
@sure back-again cycle metamorphic
? A mountain of metamorphic rock can end up as sandstone.
= true
> Rain, ice and rivers wear it down. The sand is carried off, buried and cemented. Rock can go from any kind to any other.
@word marble metamorphic
Limestone is heated and squeezed deep in the Earth. It never melts, but its crystals grow back larger and tightly locked. Sculptors have carved it for thousands of years.
? What’s it called now?
= marble
- granite ~ Granite comes from melted rock, and this never melted.
- sandstone ~ Sandstone is sand, cemented. Nothing here was worn down.
- limestone ~ That’s what it was before.
> The same mineral is still there. Its crystals grew back larger, which is why polished marble glitters.
@order round-trip cycle igneous sediment metamorphic
? Put this rock’s travels in order, starting deep down.
+ Melted rock cools into granite
+ The granite is lifted up and worn to sand
+ The sand is buried and cemented into sandstone
+ Heat and squeezing change the sandstone, still solid
> It’s one path of many. The sandstone could have been worn down again before it was ever buried deep.
@predict cook-more metamorphic igneous
Metamorphic rock is dragged deeper and hotter, until it melts. Then it cools slowly.
? What kind of rock is it now?
- Still metamorphic, since that’s what it was ~ A rock is named for the last big thing that happened to it.
= Igneous, with crystals you can see
- Sedimentary, with grains you can see ~ Nothing wore it down or laid it in layers.
< It’s igneous: something like granite.
> Melting wipes the record clean. All the bands it had are gone.`,
  }),
  skill({
    id: 'earth.layers', title: 'Which layer came first', facts: 'superpose cross flatlaid succession range span own',
    idea: 'Mud and sand settle flat, the newest on top. So unless they’ve been turned over, lower layers are older. If they’re tilted, that came later. And whatever cuts across a rock is younger than the rock it cuts. With those ideas you can put a cliff in order without knowing one date.',
    hint: 'Lower is older. A cut is younger than what it cuts.',
    example: `\` B B B B B B B B B
\` D D D D X D D D D
\` A A A A X A A A A
\` C C C C X C C C C
> X is melted rock that filled a crack. It cuts C, A and D, so all three were there before it.
> X stops at B, where its top was worn flat. So B is the youngest.
> The order is C, A, D, X, B. Between X and B there’s a gap, and nothing here says how long.`,
    make: {
      number: [
        ['younger', (r): Draft => { const c = until(r, cliff, (x) => x.before.length > 2), l = r.pick(c.before.slice(0, -1)), n = c.before.length - 1 - c.before.indexOf(l) + c.after.length, extra = c.kind === 'crack' ? 1 : 0
          return { scene: seen(c), ask: `How many of the lettered rocks are younger than ${l}${extra ? ', counting X' : ''}? Give a whole number.`, num: { value: n + extra, unit: 'rocks', places: 0 }, slips: [[c.before.indexOf(l), 'That counts the older ones.'], ...(extra ? [[n, 'Count X too. It cuts this layer.'] as const] : []), [n + extra + 1, 'Leave out the layer itself.']],
            why: `From old to young: ${[...c.before, ...(extra ? ['X'] : []), ...c.after].join(', ')}. After ${l} there ${n + extra === 1 ? 'is 1' : `are ${n + extra}`}.` } }],
        sum('overlap', 0, 'million years', (r) => { const old = r.int(30, 48) * 10, end = old - r.int(4, 9) * 10; return { rows: r.shuffle([[old + r.int(1, 5) * 10, end + r.int(1, 3) * 10], [old, end - r.int(1, 5) * 10], [old + r.int(6, 9) * 10, end]] as const), old } }, ({ old }) => old, ({ rows, old }) => ({
          scene: { text: ['Three kinds of fossil lie together in one layer. Each kind lived in its own stretch of time, given here in millions of years ago.'], rows: [['Fossil', 'From', 'To'], ...rows.map(([a, b], i) => ['PQR'[i], `${a}`, `${b}`])] }, ask: 'At most, how many million years old can the layer be?', whole: true,
          slips: [[Math.max(...rows.map(([a]) => a)), 'One of the others wasn’t alive yet.'], [Math.max(...rows.map(([, b]) => b)), 'That’s the youngest the layer can be. They were all still alive before that.'], [rows.map(([a]) => a).sort((a, b) => a - b)[1], 'One of the three still hadn’t appeared.']],
          why: `All three have to be alive at once. The latest of them to appear came ${old} million years ago, so the layer can’t be older.`, look: 'When were all three alive?' })),
      ],
      order: [['cliff', (r): Draft => { const c = cliff(r); return { scene: seen(c), ask: 'Put what happened here in order, first to last.', steps: c.steps, why: `Lower is older, so ${c.before.join(', then ')}. ${DONE[c.kind]} ${c.before.length === 2 ? 'both' : 'all of them'}, so it came next. ${c.after.map(laid).join(', then ')}, right across what was worn flat.` } }]],
    },
    items: `
@wrong tilted superpose flatlaid cross own
A cliff has layers that slope steeply. Flat layers lie across their worn tops.
? Which line about it is wrong?
- The sloping layers were flat when they settled. ~ Right. Mud and sand settle flat, or nearly.
- The slope came before the flat layers. ~ Right. Otherwise they’d be sloping too.
- Time is missing between the two sets. ~ Right. The tops were worn off, and that rock is gone.
= The flat layers are the oldest, since they’re the least disturbed.
> They lie on top, so they’re younger. They look undisturbed because they weren’t there yet.
@sure thick own
? A layer twice as thick took twice as long to form.
= false
> A flood can leave a meter of mud in a day. A quiet sea floor may take thousands of years to gather that much. Thickness alone isn’t time.
@choose guide succession
? Which fossil would tell you the most about how old a rock is?
= One that lived everywhere, but not for long
- One that lived everywhere, for ages ~ Then the rock could be from any time in all those ages.
- One that lived in one bay, but not for long ~ It would tell the time well, in that one bay. You’d hardly ever find it.
- One that’s still alive in the sea today ~ It could have been buried last week or long ago.
> Short in time makes it exact, and wide in space makes it useful. Geologists call them index fossils.
@all two-cliffs succession superpose own
Two cliffs, 800 km apart, hold the same three fossils in the same order from bottom to top.
? What can you fairly say?
= The matching layers are likely of about the same age
= In both, the lowest fossil is the oldest of the three
- The rocks must be of the same kind ~ One place could have had sand, and the other mud, at the same time.
- The two cliffs were once side by side ~ They needn’t have been. The same animals can live far apart.
> Animals and plants came and went in the same order everywhere. That’s how layers are matched across whole countries.
@order first-seen range span
? Order these by when they first show up in the rocks, oldest first.
+ Mats made by microbes
+ Trilobites, crawling on the sea floor
+ Dinosaurs
+ People
> Microbes had the Earth for billions of years. Trilobites come about 540 million years ago, dinosaurs 230 million, and people 0.3 million.
@sure flipped superpose own
? In a mountain range, a lower layer can be younger than the one above it.
= true
> When a range is squeezed, layers can fold right over. Geologists look for signs of which way was up, such as footprints and ripples.
@predict baked cross
Lava flows over layer M and sets. Later, mud settles on the lava and becomes layer N.
? Which layer is baked where it touches the lava?
= Only M, below it
- Only N, above it ~ The lava was cold long before that mud came.
- Both of them ~ N wasn’t there while the lava was hot.
< M is baked at its top. N isn’t.
> Melted rock pushed in between two layers would bake both. So baked edges tell a lava flow from a later squeeze-in.`,
  }),
  skill({
    id: 'earth.clock', title: 'Clocks in the rock', facts: 'decay crystals fourteen span bracket own',
    idea: 'Some atoms turn into others, and each kind keeps its own steady pace. In one half-life, half of them are gone. In the next, half of what’s left. So the share that’s left tells the time. In lava, the clock starts when crystals form. In living things, it’s when they die, and carbon’s clock runs out in about 50,000 years.',
    hint: 'Count the halvings, then multiply by the half-life.',
    example: `| Ash from an old volcano | Atoms counted in one crystal
| Uranium-235 | 100
| Lead-207, which it turns into | 700
> There were 800 at the start, so 1 in 8 is left.
> Half, half, half: that’s three half-lives. Uranium-235 takes 704 million years for each.
> 3 × 704 is about 2,100 million years.`,
    make: {
      number: [
        sum('counted', 0, 'million years', (r) => until(r, (x) => ({ k: x.int(1, 5), left: x.int(2, 30) * 10, c: x.int(0, 1) }), ({ k, c }) => k * CLOCKS[c][1] < 4400), ({ k, c }) => k * CLOCKS[c][1], ({ k, left, c }, v) => ({
          scene: { text: ['A crystal had none of the second kind when it formed, and nothing has leaked in or out since.'], rows: [[CLOCKS[c][0], `${num(left)} atoms`], ['What it turned into', `${num(left * (2 ** k - 1))} atoms`], ['Half-life', `${num(CLOCKS[c][1])} million years`]] }, ask: 'How old is the crystal, in million years?', whole: true,
          slips: [[(2 ** k - 1) * CLOCKS[c][1], 'That’s one kind divided by the other. Count the halvings from what was there at the start.'], [2 ** k * CLOCKS[c][1], `It’s 1 in ${2 ** k} that’s left. Count how many halvings that takes.`], [(k + 1) * CLOCKS[c][1], 'That’s one halving too many.']],
          why: `At the start there were ${num(left * 2 ** k)}. Now 1 in ${2 ** k} is left, which takes ${k === 1 ? '1 halving' : `${k} halvings`}. ${k} × ${num(CLOCKS[c][1])} = ${v}.`, look: 'How many were there at the start?' })),
        sum('ash-gap', 0, 'years', (r) => { const a = r.int(1, 3), b = r.int(a + 1, 5); return { a, b, half: r.pick([5730, 2000, 4000, 12_000, 30_000, 8000, 1500, 25_000]) } }, ({ a, b, half }) => (b - a) * half, ({ a, b, half }, v) => ({
          scene: { text: [half === 5730 ? 'Two campfires left charcoal at one place, one above the other. The half-life of carbon-14 is 5,730 years.' : `Two layers hold the same kind of atom, with a half-life of ${num(half)} years.`], rows: [['Upper layer', `${LEFT[a]} of it left`], ['Lower layer', `${LEFT[b]} of it left`]] }, ask: 'How many years passed between the two layers?', whole: true,
          slips: [[b * half, 'That’s how old the lower one is. Take off the age of the upper one.'], [a * half, 'That’s how old the upper one is.'], [(b + a) * half, 'Both are counted back from today, so subtract.']],
          why: `The lower has halved ${b} times and the upper ${a === 1 ? 'once' : `${a} times`}. That’s ${b - a === 1 ? '1 half-life' : `${b - a} half-lives`} between them, or ${v} years.` })),
        sum('left-now', 0, 'atoms', (r) => ({ n: r.int(1, 9), k: r.int(2, 5), half: r.pick([3, 5, 8, 12, 30]) }), ({ n, k }) => n * 32 * 25 / 2 ** k, ({ n, k, half }, v) => ({
          scene: { text: [`A sample starts with ${num(n * 800)} unstable atoms. Their half-life is ${half} years.`] }, ask: `About how many of them are left after ${half * k} years?`, whole: true,
          slips: [[n * 800 / k, `${half * k} years is ${k} half-lives. Halve it ${k} times, don’t divide by ${k}.`], [n * 800 * (1 - 1 / 2 ** k), 'That’s how many have changed. How many haven’t?'], [n * 800 / 2 ** (k - 1), 'One more halving.']],
          why: `${half * k} ÷ ${half} = ${k} half-lives. ${Array.from({ length: k + 1 }, (_, i) => num(n * 800 / 2 ** i)).join(', ')}: about ${v}. Which atoms go is chance, so it’s never exact.` })),
      ],
    },
    items: `
@sure dino-carbon fourteen span
? Carbon-14 can tell how old a dinosaur bone is.
= false
> After about 50,000 years there’s too little carbon-14 left to measure. The last big dinosaurs died 66 million years ago. For those, date the ash above and below.
@predict all-gone decay own
A rock has gone through two half-lives.
? How much of the first kind of atom is left?
- None, since half and half make a whole ~ The second half-life takes half of what was left, not half of what was there at first.
= A quarter
- A half ~ That was after one.
< One in four is still there.
> Each half-life takes half of what remains. That’s why old rocks still have some uranium in them.
@all need decay crystals own
? What does this kind of clock need, to tell the time rightly?
= The half-life, measured in a lab
= To know how much of the second kind was there at the start
= Nothing leaking in or out since then
- A fossil nearby, to check the date by ~ It’s a clock of its own. Fossils were dated by it, not the other way.
> That’s why labs test several crystals, and more than one kind of atom. If two different clocks agree, it’s hard to be wrong.
@wrong sandstone crystals bracket own
Someone wants to date a layer of sandstone. Its sand has crystals of zircon in it.
? Which line is wrong?
- The zircons grew in melted rock. ~ Right. That’s when their clocks started.
- They were worn out of older rock, then buried here. ~ Right. That’s what sand is.
= So the age of the zircons is the age of the sandstone.
- The sandstone can’t be older than its youngest zircon. ~ Right. A grain has to exist before it’s buried.
> The clock tells when the crystal grew, not when it got here. For the layer itself, find volcanic ash above and below it.
@choose between bracket
A fossil lies between two layers of volcanic ash. The one below is 76 million years old. The one above is 74 million.
? What’s the best you can say of the fossil?
= It’s between 74 and 76 million years old
- It’s exactly 75 million years old ~ It could lie anywhere between the two. Mud doesn’t have to settle evenly.
- It’s more than 76 million years old ~ Then it would be under the lower ash.
- It can’t be dated without testing the bone itself ~ The ash does the work. Bone that old is mostly stone anyway.
> Nearly all dinosaurs are dated this way: a clock above and a clock below.
@sure recent decay own
? A clock with a half-life of a billion years is a poor choice for ash that’s 500 years old.
= true
> In 500 years, almost nothing would have changed, and there’d be too little to measure. A good clock has a half-life near the age you’re after.
@order lava-clock crystals decay
? Put the life of a clock in lava in order.
+ The rock is melted, and its atoms mix
+ Crystals form, and shut uranium in
+ Uranium in them slowly turns into lead
+ A lab counts the uranium and the lead
> Until crystals form, lead can wander off. Once they shut, it’s trapped, and each lead atom counts as time.`,
  }),
  skill({
    id: 'earth.deep-time', title: 'Four and a half billion years', facts: 'age span life gap people crystals own',
    idea: 'The Earth is about 4.54 billion years old. Nobody can feel a number like that, so shrink it. Call it one year. By late March there are microbes. Dinosaurs come in the middle of December, and most are gone by the 26th. People turn up on New Year’s Eve, with about 35 minutes to go.',
    hint: 'What share of 4,540 million years is it? Take the same share of the model.',
    example: `| If the Earth’s age were one day | On the clock
| The Earth forms | midnight
| Mats of microbes | about 5:30 AM
| Dinosaurs appear | about 10:47 PM
| People | 6 seconds before midnight
> Dinosaurs: 230 out of 4,540 is 5%, and 5% of a day is 73 minutes.
> Animals of any kind turn up only after 7:45 in the evening.`,
    make: {
      number: [
        sum<{ e: number; m: number }>('in-model', 1, ({ m }) => MODELS[m][2], (r) => ({ e: r.int(0, EVENTS.length - 1), m: r.int(0, MODELS.length - 1) }), ({ e, m }) => EVENTS[e][2] / 4540 * MODELS[m][1], ({ e, m }, v) => ({
          scene: { text: [`Let ${MODELS[m][0]}, stand for the Earth’s 4,540 million years. The end is today.`, `${EVENTS[e][0]} ${EVENTS[e][1]} about ${num(EVENTS[e][2])} million years ago.`] }, ask: `How far from the end is that, in ${MODELS[m][2]}?`,
          slips: [[MODELS[m][1] - EVENTS[e][2] / 4540 * MODELS[m][1], 'That’s from the start. Count back from today.'], [EVENTS[e][2] / 1000 / 4540 * MODELS[m][1], 'Both ages have to be in millions of years.']],
          why: `${num(EVENTS[e][2])} ÷ 4,540 × ${num(MODELS[m][1])} is ${v} ${MODELS[m][2]}.` })),
        sum('one-step', 1, 'million years', (r) => r.pick([['centimeter', 'a hallway', 'meters', 100, r.int(5, 60)], ['page', 'a book', 'pages', 1, r.int(20, 90) * 10], ['second', 'a movie', 'minutes', 60, r.int(80, 180)], ['step', 'a walk', 'steps', 1, r.int(5, 40) * 100]] as const), ([, , , k, n]) => 4540 / k / n, ([one, what, units, k, n], v) => ({
          scene: { text: [`${what[0].toUpperCase()}${what.slice(1)} of ${num(n)} ${units} stands for the Earth’s 4,540 million years.`] }, ask: `How many million years go by in each ${one}?`,
          slips: [...(k > 1 ? [[4540 / n, `That’s for each ${units.slice(0, -1)}. How many ${one}s are in one?`] as const] : []), [k * n / 4540, 'Turn it over: years for each one, not the other way.']],
          why: `${k > 1 ? `There are ${num(k * n)} ${one}s. ` : ''}4,540 ÷ ${num(k * n)} is ${v} million years. All of human history is far less than one ${one}.` })),
      ],
    },
    items: `
@sure stego gap people
? T. rex lived closer in time to you than to Stegosaurus.
= true
> Stegosaurus lived about 150 million years ago and T. rex about 67 million. That’s some 80 million years apart, and 67 million between T. rex and you.
@order big-days age life span people
? Put these in order, oldest first.
+ The Earth forms
+ The first microbes we have signs of
+ The first dinosaurs
+ The Himalaya starts to rise
+ The first people like us
> Dinosaurs never saw the Himalaya. India was still an island on its way north when most of them died out.
@predict fingernail own
Your arms, spread wide, are all of the Earth’s time. The tip of one middle finger is today.
? How much of the nail on that finger is all of written history, about 5,000 years?
- About half of it ~ Half a nail would be some 15 million years.
- A thin strip at the edge ~ A strip of half a millimeter would still be more than a million years.
= Less than you could see
< It’s about two thousandths of a millimeter.
> One swipe of a nail file would take off all of it, and a lot of the ice ages with it.
@wrong shares age life span own
? Someone sums up the Earth’s history. Which line is off?
- There were microbes for most of it. ~ Right. They go back 3.5 billion years or more, out of 4.54.
= Animals have been around for about half of it.
- Dinosaurs lasted far longer than people have so far. ~ Right: about 165 million years against 0.3.
- Written history is about a millionth of it. ~ Right: 5,000 out of 4.54 billion.
> Animals go back about 800 million years at most. That’s less than a fifth.
@all how-know age crystals
No rock is left from the day the Earth formed. Its age is still known to within 1 percent.
? What does that age rest on?
= Meteorites, left over from when the planets formed
= Lead, which uranium has been making ever since
- The oldest fossils ~ They’re about a billion years too young.
- Counting the layers of rock ~ Layers get worn away, so nowhere has them all.
> Rocks on Earth are melted and remade. Meteorites aren’t, so they’ve kept the time.
@sure billion own
? A million seconds is about 12 days. A billion seconds is about four months.
= false
> A billion is a thousand millions, so it’s about 32 years. That’s why 66 million and 4,540 million years feel alike, and aren’t.`,
  }),
] }
