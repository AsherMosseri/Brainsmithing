// Made to last: chains of parts and spares, weight and where it sits, making one
// or a thousand, and what to do when something isn't right. The failures in the
// last one are real, and told as plainly as their reports tell them.

import { good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'
import { sum, to } from '../help.ts'

export const LASTING: Unit = { title: 'Made to last', skills: [
  skill({
    id: 'eng.reliable', title: 'Chains, spares and checklists', facts: 'series spare common checklist plane own',
    idea: 'If ten parts all have to work, and each works 99 times in 100, the whole thing works about 90 times in 100. The chances multiply, so the whole thing is less reliable than any of its parts. Use fewer parts, or carry a spare. Two that each fail 1 time in 10 both fail 1 in 100, unless something takes out both. People are parts too. A checklist catches the step a good person skips on a busy day.',
    hint: 'All must work: multiply the chances. A spare: multiply the chances of failing.',
    example: `| Battery works | 99 in 100
| Radio works | 90 in 100
| Motor works | 95 in 100
| All three | 0.99 × 0.90 × 0.95, about 0.85
> It’s lower than the worst of the three.
> With a spare radio, that link goes from 0.90 to 0.99, and all of it to about 0.93.`,
    make: {
      number: [
        sum('all-work', 0, '%', (r) => ({ n: r.int(5, 60), p: r.pick([95, 97, 98, 99, 99.5]) }), ({ n, p }) => (p / 100) ** n * 100, ({ n, p }, v) => ({ scene: { text: [`A machine has ${n} parts, and it needs every one of them. Each works ${p}% of the time, whatever the others do.`] }, ask: 'What percent of the time does the whole machine work?', slips: [...(Number.isInteger(p) ? [[p, 'That’s one part. All of them have to work at once.'] as const] : []), [Math.max(0, 100 - n * (100 - p)), 'That adds up the failures. It works only with a few parts. The chances multiply.'], [(1 - (p / 100) ** n) * 100, 'That’s how often it doesn’t work.']], why: `${num(p / 100)} multiplied by itself, ${n} of them in all, is ${v}%.` })),
        sum('spare', 2, '%', (r) => ({ f: r.int(2, 30) }), ({ f }) => (1 - (f / 100) ** 2) * 100, ({ f }, v) => ({ scene: { text: [`A pump fails on ${f}% of its jobs. You put in two, and either one is enough. They fail for reasons that have nothing to do with each other.`] }, ask: 'On what percent of jobs does at least one of them work?', slips: [[100 - f, 'That’s with one pump.'], [100 - f / 2, 'The chances of failing multiply. They don’t get halved.'], [f * f / 100, 'That’s how often both fail.']], why: `Both fail ${num(f / 100)} × ${num(f / 100)} = ${num(to(f * f / 1e4, 4))} of the time, which is ${num(to(f * f / 100, 2))}%. The rest is ${v}%.` })),
      ],
      predict: [['best-fix', (r) => {
        const names = r.shuffle(['Motor', 'Sensor', 'Radio', 'Battery']).slice(0, 3), p = r.shuffle([r.int(70, 82), r.int(86, 90), r.int(93, 97)]), low = p.indexOf(Math.min(...p)), all = (q: readonly number[]) => Math.round(q.reduce((a, b) => a * b / 100, 100))
        const gain = p.map((_, i) => all(p.map((x, k) => (k === i ? 99 : x))))
        return { scene: { text: ['A robot needs all three of these. You can make just one of them work 99% of the time.'], rows: names.map((n, i) => [n, `works ${p[i]}% of the time`]) }, ask: 'Which one do you work on?', options: names.map((n, i) => (i === low ? good(n) : opt(n, `That takes the robot from ${all(p)}% to ${gain[i]}%. One of the others does more.`))), then: `The whole robot goes from ${all(p)}% to ${gain[low]}%.`, why: 'The weakest link is holding back everything else. Making a good one better hardly shows.' }
      }]],
    },
    items: `
@all takes-both common own
A robot has two batteries, in case one fails. What could take out both at once?
? Pick every one.
= They were charged on the same broken charger
= Both plug into the same loose switch
= Both sit in the same puddle
- One of them is older ~ Then that one may go first. The other is still there.
> A spare helps only against troubles that hit one at a time. So look for what the two share.
@predict bomber plane checklist
In 1935 a big new plane took off with its tail controls still locked, and crashed. An experienced crew was flying it. Some people said the plane was too much to handle.
? What did the Air Corps do about it?
- Gave up on the plane for good ~ It went on to fly for many years.
- Hired pilots who were even better ~ These were some of the best. Skill wasn’t what was missing.
= Wrote short lists of steps to check off
< There was a list for takeoff, one for flight, one for before landing and one for after.
> Nobody’s memory is perfect. The list did the remembering, and the pilots did the flying.
@sure surgery checklist
Hospitals in eight cities started using a short checklist before, during and after operations.
? The number of serious problems after surgery fell by about a third.
= true
> It went from 11% to 7%. Six of the steps were checked. Before the list, about a third of patients got all six. With it, more than half did.
@wrong good-list checklist own
A robot team writes a checklist for before each match.
? Which line doesn’t belong on it?
- Battery in, plugged, and strapped down ~ Good. You can look, and say yes or no.
- Wheels clear of string and tape ~ Good. It’s quick, and it has happened before.
- The right program picked ~ Good. A short thing that’s easy to forget.
= Be careful and do your best
> Nobody can check that off. A good line is something you can see, and it takes a few seconds.
@order after-fail own
A wheel fell off in the middle of a match. Put the steps in order.
? What do you do?
+ Find out what let go: the bolt, the hub or the axle
+ Fix it here, and look for the same thing on the other wheels
+ Add a line about it to the list for before each match
+ Check that line before the next one starts
> One failure is news about all the parts that are built the same way.`,
  }),
  skill({
    id: 'eng.weight', title: 'Weight and balance', facts: 'ssf vasa own',
    idea: 'For balance, you can treat all of a thing’s weight as if it sat at one point: its center of mass. Keep that point low, and well inside the wheels. Once it’s past the edge that the thing stands on, over it goes. A robot can be steady with its arm down and fall with its arm up. So list what each part weighs, from the first day. Weight creeps up, and no single part is ever to blame.',
    hint: 'Multiply each weight by its place, add them up, and divide by all of the weight.',
    example: `| Part | Weight | Height
| Base | 8 kg | 10 cm
| Arm | 2 kg | 60 cm
| Together | 10 kg | 20 cm
> 8 × 10 + 2 × 60 = 200, and 200 ÷ 10 = 20 cm.
> A fifth of the weight, up high, doubled the height of the center.`,
    make: {
      number: [
        sum('height', 1, 'cm', (r) => ({ w: [r.int(5, 14), r.int(2, 6), r.int(1, 4)], h: [r.int(5, 14), r.int(18, 40), r.int(45, 100)] }), ({ w, h }) => w.reduce((s, x, i) => s + x * h[i], 0) / w.reduce((a, b) => a + b), ({ w, h }, v) => { const all = w.reduce((a, b) => a + b), s = w.map((x, i) => x * h[i]); return { scene: { rows: [['Part', 'Weight', 'Height'], ...['Base', 'Lift', 'Hand'].map((n, i) => [n, `${w[i]} kg`, `${h[i]} cm`])] }, ask: 'How high up is the center of mass of all three together, in centimeters?', slips: [[(h[0] + h[1] + h[2]) / 3, 'That treats them as if they all weighed the same.'], [s.reduce((a, b) => a + b), `Now divide by all of the weight, ${all} kg.`]], why: `${s.join(' + ')} = ${num(s.reduce((a, b) => a + b))}, and ÷ ${all} kg is ${v} cm.` } }),
        sum('reach', 1, 'kg', (r) => ({ m: r.int(6, 18), a: r.int(8, 25), b: r.int(15, 60) }), ({ m, a, b }) => m * a / b, ({ m, a, b }, v) => ({ scene: { text: [`A ${m} kg robot’s center of mass is ${a} cm behind its front wheels. It holds a load ${b} cm in front of them.`] }, ask: 'At about what load does the robot start to tip forward, in kilograms?', slips: [[m, 'That’s only if both sit equally far from the wheels.'], [m * b / a, `That’s upside down. Multiply by the robot’s ${a} cm, then divide by the load’s ${b}.`]], why: `The front wheels are the pivot. ${m} × ${a} = ${m * a} on one side, and ${m * a} ÷ ${b} = ${v} on the other. That’s where it tips, so stay well below it.` })),
        sum('budget', 1, 'kg', (r) => ({ max: r.int(14, 19), w: [r.int(30, 50) / 10, r.int(25, 45) / 10, r.int(5, 20) / 10], keep: r.pick([0.5, 1, 1.5]) }), ({ max, w, keep }) => max - keep - w[0] - w[1] - w[2], ({ max, w, keep }, v) => ({ scene: { text: [`A robot may weigh ${max} kg at most. The team wants to keep ${num(keep)} kg spare for late changes.`], rows: [['Frame', `${num(w[0])} kg`], ['Wheels, motors', `${num(w[1])} kg`], ['Battery', `${num(w[2])} kg`]] }, ask: 'How much is left for everything else, in kilograms?', slips: [[max - w[0] - w[1] - w[2], 'That uses up the spare too.'], [w[0] + w[1] + w[2], 'That’s what’s used so far.']], why: `${max} − ${num(keep)} − ${w.map(num).join(' − ')} = ${v}. The spare goes fast. It’s for the thing nobody has thought of yet.` })),
        sum('steady', 2, 'on the scale', (r) => ({ t: r.int(145, 165), h: r.int(50, 66) }), ({ t, h }) => t / (2 * h), ({ t, h }, v) => ({ scene: { text: [`US safety officials rate how steady a car is by its wheels’ width apart, divided by twice the height of its center of mass. A car’s wheels are ${t} cm apart, and its center is ${h} cm up.`] }, ask: 'What’s its number on that scale?', slips: [[t / h, 'Twice the height goes underneath.'], [2 * h / t, 'It’s the width that goes on top.']], why: `${t} ÷ ${2 * h} = ${v}. Higher is steadier. Most cars come out between 1.3 and 1.5, and tall SUVs nearer to 1.2.` })),
      ],
    },
    items: `
@predict warship vasa
In 1628 Sweden’s new warship was tried out at the dock. Thirty sailors ran from side to side, and the ship rocked so much that the test was stopped. It sailed anyway.
? What happened on its first trip?
- It rode low and slow in the water, but it made it ~ It didn’t get that far.
= A gust tipped it, and water came in at the gun openings
- It broke in two at its middle, far out at sea ~ The wood held. It’s in a museum today.
< The Vasa sank about 120 meters from shore.
> Too much of its weight was too high up. The test had said so, and nobody acted on it.
@all lower own ssf
? A robot tips over too easily. Which changes help?
= Move the battery down to the floor of the frame
= Set the wheels farther apart
= Drive with the arm folded down
- Take weight off the base ~ That leaves the high parts counting for more.
- Make the whole robot taller with the same base ~ That puts the center higher.
> Low and wide. Moving a heavy part costs nothing but a few screws.
@wrong creep own
A robot’s weight goes up by 100 grams a week.
? Which reply helps the least?
- “Which parts were added this week?” ~ Good. That’s what the list is for.
= “It’s only 100 grams.”
- “Where can we drill holes that cost no strength?” ~ Good, if the numbers back it up.
- “What could we leave out?” ~ Good. A part that isn’t there weighs nothing.
> In ten weeks that’s a kilogram, and each step sounded just as small.
@sure outside ssf own
? A thing can stand still without tipping only while its center of mass is above the area between its feet.
= true
> Lean a chair back. The moment its center passes the back legs, you’re on the way down.
@order arm-out own
A robot stands on four wheels with its arm straight out in front, holding a load.
? Put these in order, from the steadiest to the one most likely to tip.
+ An empty hand, with the arm folded in
+ A 1 kg load, with the arm half out
+ A 1 kg load, with the arm all the way out
+ A 2 kg load, with the arm all the way out
> Load times reach is what tips it. Each step has more of it.`,
  }),
  skill({
    id: 'eng.cost', title: 'Making one or a thousand', facts: 'mold dfa own',
    idea: 'Making one is a different job from making ten thousand. A 3D print needs no special tools, so the first costs as much as the last. A mold can cost thousands of dollars, and then each part comes out for cents. So a part costs its share of the setup, plus what it takes by itself. Know how many you need before you pick a way. And the cheapest part is the one you leave out. It never breaks.',
    hint: 'Cost of one = setup ÷ how many + what each one takes.',
    example: `| Way | Setup | Each one
| 3D print | $0 | $3.00
| Mold | $4,000 | $0.40
> For 100: prints cost $300, and molded ones $4,040.
> For 10,000: prints cost $30,000, and molded ones $8,000.
> They cross at about 1,540.`,
    make: {
      number: [
        sum('each', 2, '$', (r) => ({ s: r.int(4, 40) * 200, c: r.int(20, 180) / 100, n: r.pick([200, 500, 1000, 2000, 5000]) }), ({ s, c, n }) => s / n + c, ({ s, c, n }) => ({ scene: { text: [`A mold costs ${usd(s)}. Each part made in it costs ${usd(c, true)} more in plastic and time. You make ${num(n)}.`] }, ask: 'What does one part cost, all in all, in dollars?', slips: [[c, 'That leaves out the mold.'], [s / n, 'That’s only its share of the mold.'], [s + n * c, `That’s for all ${num(n)}.`]], why: `${usd(s)} ÷ ${num(n)} = ${usd(s / n, true)} for the mold, and ${usd(c, true)} on top: ${usd(s / n + c, true)}.` })),
        sum('cross', 0, 'parts', (r) => ({ s: r.int(4, 40) * 250, p: r.int(8, 40) / 4, m: r.int(4, 16) / 10 }), ({ s, p, m }) => s / (p - m), ({ s, p, m }, v) => ({ scene: { rows: [['3D print', `${usd(p, true)} each`], ['Mold', `${usd(s)} once`], ['Molded part', `${usd(m, true)} each`]] }, ask: 'At about how many parts do the two ways cost the same?', slips: [[s / p, 'Molded parts aren’t free. Each one saves the difference.'], [s / m, 'What pays for the mold is what each part saves you.']], why: `Each molded part saves ${usd(p - m, true)}. ${usd(s)} ÷ ${usd(p - m, true)} is ${v}. Below that, print.` })),
        sum('screws', 1, 'hours', (r) => ({ n: r.int(3, 12), s: r.int(8, 25), u: r.int(2, 30) * 50, k: r.int(1, 2) }), ({ n, s, u, k }) => (n - k) * s * u / 3600, ({ n, s, u, k }, v) => ({ scene: { text: [`A box is held shut by ${n} screws. Putting in each one takes ${s} seconds. A new lid hooks in, so it needs only ${k} ${k === 1 ? 'screw' : 'screws'}. You’re making ${num(u)} boxes.`] }, ask: 'How many hours of work does the new lid save?', slips: [[n * s * u / 3600, `It still takes ${k}. Count only the screws it saves.`], [(n - k) * s * u / 60, 'That’s in minutes.']], why: `It saves ${n - k} × ${s} = ${(n - k) * s} seconds a box. × ${num(u)} ÷ 3,600 is ${v} hours.` })),
      ],
      predict: [['which-way', (r) => {
        for (;;) {
          const n = r.pick([1, 10, 50, 200, 1000, 5000, 20000]), p = r.int(8, 24) / 4, s = r.int(6, 30) * 250, m = r.int(3, 9) / 10, h = r.int(8, 16), jig = r.int(4, 10) * 10
          const cost = [n * p, s + n * m, jig + n * h], at = cost.indexOf(Math.min(...cost)), sorted = [...cost].sort((a, b) => a - b)
          if (sorted[1] < sorted[0] * 1.3 || at === 2) continue
          const names = ['3D printing', 'A mold', 'Cutting by hand']
          return { scene: { text: [`You need ${num(n)} of a small plastic part.`], rows: [['Way', 'Setup', 'Each one'], [names[0], '$0', usd(p, true)], [names[1], usd(s), usd(m, true)], [names[2], usd(jig), usd(h, true)]] }, ask: 'Which way costs the least in all?', options: names.map((x, i) => (i === at ? good(x) : opt(x, `That comes to ${usd(cost[i])}.`))), then: `${names[at]}: ${usd(cost[at])}.`, why: n < 1000 ? 'With so few, a big setup has nobody to share it.' : at === 1 ? 'With so many, each part carries only a sliver of the mold’s cost.' : 'Even at this number, the mold’s setup hasn’t paid for itself.' }
        }
      }]],
    },
    items: `
@all fewer dfa own
Which changes make a product quicker to put together?
? Pick every one.
= One kind of screw everywhere, in place of five
= A part that fits only the right way around
= Two parts made as one
- A cover that needs three hands to hold ~ Then two people do what one could.
- Screws you can reach only with a special tool ~ Each one costs a hunt for the tool, every time.
> Think of someone doing it a thousand times, tired, on a Friday.
@sure change-late dfa own
? A change to a part costs about the same whether it’s made on the first sketch or after the mold is cut.
= false
> On a sketch it’s an eraser. After the mold is cut, it’s a new mold. One course on manufacturing puts it at roughly ten times more for each stage you wait.
@wrong ask-count mold own
Someone wants to sell a phone stand.
? Which line is a mistake?
- They print one and use it for a week. ~ Good. That’s cheap to learn from.
= They order a mold before anyone has bought a stand.
- They sell 30 printed ones and hear what breaks. ~ Good. Each complaint is still cheap to fix.
- They work out how many sales would pay for a mold. ~ Good. Now they’ll know when it’s time.
> A mold is a bet on the number and on the design. They know neither yet.
@choose part-out dfa own
You look at each part of a product and ask if it could go.
? Which of these is the best one to mold as one piece with the box?
= A bracket of the box’s own plastic
- A wheel, turning on its axle ~ It has to move on its own, so it needs to be separate.
- A metal contact in a plastic battery case ~ It has to be a different material.
- A battery cover, held on by a clip ~ It has to come off, so it stays a part.
> Does it move, does it need another material, must it come apart? If it’s no three times, it could be one piece.
@order grow own mold
A product grows from an idea to a big seller. Put its ways of being made in order.
? What comes first, and what last?
+ One, cut and glued by hand
+ Thirty, 3D printed
+ A thousand, from a cheap soft mold
+ A million, from a hard steel mold
> Each step costs more to set up and less for each part.`,
  }),
  skill({
    id: 'eng.honest', title: 'When something isn’t right', facts: 'hyatt tacoma orbiter challenger code reports own',
    idea: 'Big failures are rarely one part. In 1981 two hotel walkways fell because one long rod had become two on paper, and nobody worked the numbers again. More than 100 people died. So treat a small change as a new design. Agree on units. Test what you’re assuming. And when something looks unsafe, say so at once, then in writing, to whoever can stop it. If they overrule you and lives are at stake, tell whoever else needs to know.',
    hint: 'Say what you saw, what could happen, and who has to know. Put it in writing.',
    example: `| Vague | “I’m a bit worried about the lift.”
| Clear | “The lift’s cable has three broken strands.”
| What could happen | “It could drop the load on someone.”
| What you want | “Nobody uses it until it’s changed.”
> The second one can’t be nodded away.
> Nobody has to be blamed for it, and nobody has to guess what you mean.`,
    make: {
      number: [
        sum('pounds', 0, 'newtons', (r) => r.int(4, 90) * 5, (p) => p * 4.45, (p, v) => ({ scene: { text: [`A supplier’s sheet says a spring pushes with “${p}”. You ask, and it’s in pounds of force. One pound of force is 4.45 newtons.`] }, ask: 'How many newtons is that?', slips: [[p / 4.45, 'A pound is the bigger unit, so there are more newtons than pounds.'], [p, 'That’s the number with its unit still wrong.']], why: `${p} × 4.45 = ${v}. Had you taken it for newtons, you’d have been off by more than four times. In 1999 a mix-up like this cost NASA a Mars orbiter.` })),
      ],
    },
    items: `
@predict rods hyatt
Two walkways, one above the other, were to hang from the same long rods. To make it easier to build, each rod became two: one from the ceiling to the upper walkway, and one from the upper walkway down to the lower.
? What changed for the joint at the upper walkway?
- Nothing, since the weight is the same ~ The ceiling holds the same. The upper joint doesn’t.
= It had to hold up both walkways
- It got safer, with more rods ~ More rods, but in a line, not side by side.
< It carried twice the load. The first design had been too weak as well.
> On the long rods, each walkway hung from its own nut. After the change, the lower one hung from the upper one.
@choose phone hyatt
Two hotel walkways fell in 1981, after each long rod that held them was changed into two. The steel company said that the engineers had agreed to the change over the phone. The engineers said they never got that call.
? What went wrong there?
= The math on it was never done, and nobody saw that
- The change was never put on a drawing ~ It was. The engineers sent those drawings back with their stamp on them.
- The rods were made of the wrong steel ~ The joints failed, because of how they were loaded.
- Nobody noticed that the rods had changed ~ It was the steel company’s own change, and it was on the drawings.
> The change was drawn and stamped, and still nobody had worked out the load on the new joint. A phone call isn’t a calculation, and neither is a stamp.
@wrong twisting tacoma
In 1940 the new Tacoma Narrows Bridge twisted itself apart, four months after it opened.
? Which line is wrong?
- Its deck was very thin and light for its length. ~ Right. That made it easy to twist.
- Once it was twisting, the twisting itself fed on the wind. ~ Right. That’s called flutter.
- Big new bridges now have models tested in a wind tunnel. ~ Right. It’s standard.
= The wind that day was stronger than any it had met.
> It had already stood up to about 50 miles an hour. The designers hadn’t worked out how moving air and a moving deck push on each other. Tests on models had shown the twisting, but they were finished only five days before.
@all orbiter-signs orbiter
In 1999 one team’s program gave its numbers in pounds, and another’s took them as metric. A Mars orbiter was lost.
? Which of these could have caught it earlier?
= Asking why the path kept coming out a little wrong
= Checking one number by hand, on both sides
= Reporting the odd numbers the official way, not just in emails
- A stronger engine on the orbiter ~ The engine did what it was told. The number was wrong.
> The report says that people had noticed numbers that didn’t fit, and passed it on only by email. The signs were there, and nobody owned them.
@sure not-told challenger
The night before the space shuttle Challenger flew in 1986, engineers said that its rubber seals shouldn’t be trusted in such cold. Their managers overruled them.
? The people who gave the final go had been told about it.
= false
> The commission that looked into it found they hadn’t. A seal failed, and seven people died. It called the way the decision was made seriously flawed.
@order speak code own
You see a crack in the arm of a lift that people work under. Put the steps in order.
? What do you do?
+ Get people out from under it
+ Tell the person in charge what you saw, and what could happen
+ Put it in writing, with a photo
+ If they want to use it anyway, tell someone above them
> People first, then paper. The last step is in the engineers’ own code: if you’re overruled and lives are at risk, you go on telling.
@choose no-names reports
Pilots and mechanics can send NASA a report of a close call. NASA takes the names off before anyone else sees it.
? Why do it that way?
= People tell you more when it can’t be held against them
- It saves NASA from having to write back to everyone ~ It saves no work. Taking the names off is work.
- The names wouldn’t mean much to NASA anyway ~ They would. That’s just why they come off.
- Most of the reports turn out not to be true ~ They’re used to make flying safer, so they’re taken seriously.
> Over a million have come in. Each close call is a warning that nobody had to be hurt for.
@wrong excuse challenger own
A part has come back worn from each of the last five flights.
? Which line is the most dangerous way to think?
- “Let’s find out why it wears at all.” ~ That’s the right question.
- “It’s wearing more each time. Here’s the graph.” ~ Good. That’s someone who’s looking.
= “It’s held every time, so it must be fine.”
- “We should stop until we know.” ~ It’s hard to say, and it’s sometimes right.
> Getting away with it isn’t the same as being safe. The wear is the part telling you that it isn’t doing what you planned.
@all clear-warning own code
? Which of these make a warning hard to wave away?
= It says what you saw, and where
= It says what could happen, and to whom
= It says what you want done
- It says whose fault it is ~ Then people defend themselves, and the crack waits.
> Stick to the thing and the danger. Who did what can wait until nobody’s under it.`,
  }),
] }
