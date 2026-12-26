// The job: saying the problem before the answer, choosing between answers with a
// table, prototypes that each ask one thing, and tests that could fail.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { sum } from '../help.ts'

const total = (xs: readonly number[], ws: readonly number[]) => xs.reduce((n, x, i) => n + x * ws[i], 0)

export const JOB: Unit = { title: 'The job', skills: [
  skill({
    id: 'eng.problem', title: 'Say the problem first', facts: 'design needs latefix own',
    idea: 'Write the problem down before you design anything. What makes one answer better than another? Those are criteria: lighter, quieter, faster. What can’t any answer go past? Those are constraints: 45 cm, $50, Friday. Leave the how out for now. “We need a longer arm” is already an answer. “Put the cup on a shelf 60 cm up” leaves room for ten. And write each line so that a ruler, a scale or a clock could check it.',
    hint: 'What must it do, what are the limits, and how would you check? The how comes later.',
    example: `| First try | “We need a strong arm that’s fast.”
| The need | Cups go from the floor to a shelf 60 cm up.
| Constraint | The whole thing fits in a 45 cm cube.
| Criterion | The less time for each cup, the better.
> The first try picks an arm before anyone asked if it should be one. A ramp or a lift might win.
> You can’t test “strong” or “fast”. You can test 60 cm and a clock.`,
    make: {
      all: [['meets', (r) => {
        const kg = r.int(8, 14), usd = r.int(6, 12) * 10, cm = r.int(8, 12) * 5, bad = r.int(1, 3)
        const names = r.shuffle(['Ash', 'Birch', 'Cedar', 'Elm']), faults = [...r.shuffle([0, 1, 2]).slice(0, bad), ...Array.from({ length: 4 - bad }, () => -1)]
        const list = names.map((name, i) => {
          const f = faults[i], m = f === 0 ? kg + r.int(1, 3) : kg - r.int(0, 3), d = f === 1 ? usd + r.int(1, 3) * 5 : usd - r.int(0, 4) * 5, c = f === 2 ? cm + r.int(1, 4) : cm - r.int(0, 6)
          return { name, f, cells: [name, `${m} kg`, `$${d}`, `${c} cm`] }
        })
        const rows = r.shuffle(list)
        return {
          scene: { text: [`A cart can weigh ${kg} kg at most, cost $${usd} at most, and be ${cm} cm wide at most.`], rows: [['Design', 'Weight', 'Cost', 'Width'], ...rows.map((x) => x.cells)] },
          ask: 'Which designs are inside every limit?',
          options: rows.map(({ name, f, cells }) => (f < 0 ? good(name) : opt(name, `Its ${['weight', 'cost', 'width'][f]} is ${cells[f + 1]}, and the limit is ${[`${kg} kg`, `$${usd}`, `${cm} cm`][f]}.`))),
          why: 'A limit is yes or no. Being well inside two of them doesn’t make up for breaking the third, and right on the limit still counts as inside.',
        }
      }]],
    },
    items: `
@all checkable needs
? Which of these could a test say yes or no to?
= “Runs for 2 hours on one charge”
= “Weighs 3 kg or less”
= “Goes through a door 80 cm wide”
- “Is easy to use” ~ Easy for whom? Say what someone should manage, and in how long.
- “Is as light as possible” ~ There’s no number at which you’re done.
> A yes or no needs a number, or something you can watch happen.
@wrong disguise needs own
? Four lines about a new water bottle. Which one is an answer dressed up as a need?
- “It mustn’t leak when it’s upside down.” ~ A need, and an easy one to test.
= “It has a screw cap with a rubber ring.”
- “A six-year-old can open it.” ~ A need. Hand one to a six-year-old and see.
- “It fits a bike’s bottle cage.” ~ A need. It says nothing about how.
> The cap is one way not to leak. Write that down as the need, and a better way never gets a look.
@wrong criterion design own
? Which line is a criterion, something to have more of, and not a limit?
- It has to cost $50 or less. ~ That’s a line you can’t cross. $50 passes and $51 doesn’t.
- It has to fit through the door. ~ Yes or no, so it’s a limit.
- It has to be ready on March 3. ~ A date is a limit too.
= The quieter it runs, the better.
> Limits throw designs out. Criteria sort the ones that are left.
@order brief design own
? A desk lamp keeps falling over in the school library. Put the work in order.
+ Watch the desk for an hour and see what knocks it
+ Write what a better lamp has to do, with numbers
+ Sketch several lamps that could do it
+ Pick one sketch and build it roughly
+ Test that lamp against the numbers
> Each step uses what the one before it gave you. Start with the sketches and you’re guessing at what goes wrong.
@sure paper latefix
A NASA study looked at mistakes in what a system was asked to do, and at what they cost to fix.
? Finding one in the final tests cost more than 20 times as much to fix as finding it while the needs were being written.
= true
> The study says 21 to 78 times. On paper you change a sentence. Later you change metal, code and everything that touches them.
@choose first-question own
A neighbor says, “Can you build me a robot that waters my plants?”
? What’s the most useful thing to ask first?
= “What goes wrong with them now?”
- “How big should the tank be?” ~ That has settled on a tank before you know what the trouble is.
- “Do you want it to have wheels?” ~ That’s the how. You don’t know yet that it has to move.
- “What color would you like?” ~ It’s easy to answer, and it changes nothing about how it works.
> Maybe one plant sits in a hot window, and moving it is the whole job.
@predict jar own
One group is told, “Design a better jar opener.” Another is told, “Help someone with weak hands get at the jam.”
? Which group is likely to come up with more different ideas?
- The first, since it’s clearer what to make ~ Clearer, and narrower. All of its ideas are openers.
= The second, since it isn’t tied to openers
- Neither, since it’s really the same problem ~ It’s the same jam. The first group has been handed the answer.
< Openers are still on the second group’s list. So are a squeeze bottle, a lid that flips and a wider jar.
> A need leaves the door open. A thing you’ve named closes it.`,
  }),
  skill({
    id: 'eng.choose', title: 'A table for choosing', facts: 'matrix own',
    idea: 'Nearly every choice gives something up. A thicker arm bends less and weighs more. So list what matters, give each thing a weight, score every option, multiply and add. The total isn’t the truth. It’s your judgment, written down where others can argue with it. Anything that breaks a limit is out before you score. And when two totals come out close, that’s what the table is telling you: they’re close. Test them both.',
    hint: 'Score × weight, then add down the column.',
    example: `| What matters | Weight | Wheels | Tracks
| Speed | 3 | 5 | 2
| Climbing | 2 | 2 | 5
| Low cost | 1 | 4 | 2
| Total |  | 23 | 18
> Scores go from 1 to 5, and 5 is best.
> Wheels: 3 × 5 + 2 × 2 + 1 × 4 = 23. Make climbing worth 5, and tracks win, 33 to 29.`,
    make: {
      number: [
        sum('total', 'whole', 'points', (r) => ({ w: r.shuffle([1, 2, 3, 4]).slice(0, 3), a: [r.int(1, 5), r.int(1, 5), r.int(1, 5)], b: [r.int(1, 5), r.int(1, 5), r.int(1, 5)] }), ({ w, a }) => total(a, w), ({ w, a, b }, v) => ({
          scene: { rows: [['Goal', 'Weight', 'Claw', 'Scoop'], ...['Quick', 'Holds', 'Simple'].map((g, i) => [g, `${w[i]}`, `${a[i]}`, `${b[i]}`])] }, ask: 'How many points does the claw get in all?',
          slips: [[a.reduce((x, y) => x + y), 'That adds the scores without the weights.'], [total(b, w), 'That’s the scoop’s column.']],
          why: `${w.map((x, i) => `${x} × ${a[i]}`).join(' + ')} = ${v}.`,
        })),
        sum('to-tie', 'whole', 'points', (r) => { for (;;) { const w = [r.int(1, 5), r.int(1, 5), r.int(2, 4)], a = [r.int(1, 5), r.int(1, 5), r.int(1, 5)], b = [r.int(1, 5), r.int(1, 5)], need = (total(a, w) - total(b, w.slice(0, 2))) / w[2]; if (Number.isInteger(need) && need >= 1 && need <= 5) return { w, a, b, need } } }, ({ need }) => need, ({ w, a, b, need }) => ({
          scene: { rows: [['Goal', 'Weight', 'Belt', 'Chain'], ['Quiet', `${w[0]}`, `${a[0]}`, `${b[0]}`], ['Strong', `${w[1]}`, `${a[1]}`, `${b[1]}`], ['Cheap', `${w[2]}`, `${a[2]}`, '?']] }, ask: 'What score on “cheap” would make the chain’s total equal to the belt’s?',
          slips: [[total(a, w) - total(b, w.slice(0, 2)), `That’s the gap in points. Each step in the score is worth ${w[2]}.`], [a[2], 'That’s the belt’s score. The chain has other points to make up or give away.']],
          why: `The belt has ${total(a, w)}. The chain has ${total(b, w.slice(0, 2))} so far, so it’s ${total(a, w) - total(b, w.slice(0, 2))} short, and ${total(a, w) - total(b, w.slice(0, 2))} ÷ ${w[2]} = ${need}.`,
          look: 'Find the belt’s total, then see how far the chain is from it.',
        })),
      ],
      predict: [['winner', (r) => {
        const names = ['Wood', 'Metal', 'Plastic'], goals = ['Light', 'Stiff', 'Cheap']
        for (;;) {
          const w = [r.int(1, 5), r.int(1, 5), r.int(1, 5)], s = names.map(() => [r.int(1, 5), r.int(1, 5), r.int(1, 5)]), t = s.map((x) => total(x, w)), top = Math.max(...t), at = t.indexOf(top), sorted = [...t].sort((a, b) => b - a)
          if (sorted[0] - sorted[1] < 2 || sorted[1] === sorted[2]) continue
          return {
            scene: { rows: [['Goal', ...names], ...goals.map((g, i) => [`${g} × ${w[i]}`, ...s.map((x) => `${x[i]}`)])] }, ask: 'Which one gets the most points, once the weights are in?',
            options: names.map((n, i) => (i === at ? good(n) : opt(n, `It gets ${w.map((x, k) => `${x} × ${s[i][k]}`).join(' + ')} = ${t[i]}.`))),
            then: `${names.map((n, i) => `${n} ${t[i]}`).join(', ')}.`, why: `${names[at]}: ${w.map((x, k) => `${x} × ${s[at][k]}`).join(' + ')} = ${top}. The weights say what this job cares about. Another job would have others.`,
          }
        }
      }]],
    },
    items: `
@wrong cheating matrix own
A team picks a wheel with a table.
? Which step spoils it?
- They cross out a wheel that’s over the budget. ~ Right. It broke a limit, so no score can save it.
- They agree on the weights. ~ Right, and before the scores, so nobody knows yet who’ll win.
- They score each wheel after trying it. ~ Good. A score is better with a test behind it.
= They change a weight, so the one they like wins.
> Then the table only repeats what they wanted. If a weight looks wrong, say why before you look at the totals.
@sure close matrix
Scores in a table like this are people’s judgments.
? If one design gets 41 points and another gets 40, the first is clearly the better one.
= false
> Move one score by one step and the order flips. The table has shown you that both are good, so go and test them.
@all gives-up own
? Which of these are real trade-offs, where you gain one thing and lose another?
= A bigger battery that runs longer and weighs more
- A bolt moved to a spot where it’s easier to reach ~ Nobody pays for that one. Just do it.
- Rounding a sharp corner that nobody needed sharp ~ You lose nothing here, so there’s nothing to weigh up. Do it.
- A new motor that’s cheaper, lighter and just as strong ~ Nothing’s lost. That’s a better part, so take it.
- Fixing a loose wire ~ It costs a minute, and the design stays as it was.
> When nothing is given up, you don’t need a table.
@order fill matrix own
? Put the steps of a decision table in order.
+ List the goals, and how much each one counts
+ Score every option on each goal
+ Multiply each score by its goal’s weight
+ Add up each option’s points
+ See if a small change in a weight changes the winner
> The last check tells you how much to trust it. A winner that falls over at a nudge isn’t much of a winner.
@choose why-table own
? What’s the main thing a decision table gives a team?
= Something they can point at when they disagree
- Proof that they picked right ~ It holds their opinions, neatly. Opinions in, opinions out.
- A way to skip building and testing ~ The scores need tests behind them. Otherwise they’re guesses.
- The answer that will cost everyone the least money ~ Only if low cost has the biggest weight.
> “I think grip should count for more” is an argument you can have. “I like mine better” isn’t.
@wrong limits own
| Goal | Weight | Score
| Fits in the box | 5 | 1
| Light | 3 | 5
| Quick to make | 2 | 4
One robot arm is scored like this. The rules say a robot that doesn’t fit in the box can’t play.
? Which row shouldn’t be in the table at all?
= Fits in the box
- Light ~ You can have more or less of it, so it can be scored.
- Quick to make ~ That’s something to have more of, so it belongs.
> It’s a limit. As a score, a robot that can’t play could still win on points.`,
  }),
  skill({
    id: 'eng.prototype', title: 'A prototype is a question', facts: 'proto wright own',
    idea: 'A prototype doesn’t have to look like the real thing. It has to answer a question. Will it fit in a hand? Cardboard can tell you. Is the motor strong enough? A motor, a string and a weight will do. Build only what the question needs, and build it rough, so you won’t mind when it loses. The first ones are there to be wrong cheaply. Change one thing at a time, and you’ll know what made the difference.',
    hint: 'What’s the question? Build only enough to answer it.',
    example: `| The question | The prototype
| Can people carry it all day? | A box with the same weight in it
| Will they find the button? | A drawing of the screen, on paper
| Does the gear skip? | Two gears on a board
> None of these is a whole product. Each one can say no.
> The box takes ten minutes. Finding out later could take a month.`,
    make: {
      number: [
        sum('every-mix', 'whole', 'runs', (r) => ({ a: r.int(2, 4), b: r.int(2, 5), c: r.int(2, 3), n: r.int(2, 5) }), ({ a, b, c, n }) => a * b * c * n, ({ a, b, c, n }, v) => ({
          scene: { text: [`You have ${a} wheels, ${b} gears and ${c} tires to try on a robot. You want to test every mix of them, ${n} times each.`] }, ask: 'How many test runs is that?',
          slips: [[(a + b + c) * n, 'That tries each part, not each mix. Every wheel goes with every gear.'], [a * b * c, `That’s how many mixes there are. Each is run ${n} times.`]],
          why: `${a} × ${b} × ${c} = ${a * b * c} mixes, and ${a * b * c} × ${n} = ${v} runs. That’s why people often change one thing at a time.`,
        })),
        sum('one-each', 'whole', 'builds', (r) => ({ a: r.int(3, 6), b: r.int(3, 6), c: r.int(3, 5) }), ({ a, b, c }) => a + b + c - 2, ({ a, b, c }, v) => ({
          scene: { text: [`An arm can have ${a} lengths, ${b} springs or ${c} grips. You start from one build, then change one thing at a time, going back to the first build in between.`] }, ask: 'How many different builds do you test, the first one included?',
          slips: [[a * b * c, 'That’s every mix. You only change one thing from the first build.'], [a + b + c, 'The first build already has one of each. Don’t count it three times.']],
          why: `${a - 1} other lengths, ${b - 1} other springs and ${c - 1} other grips, and the first build: ${v}. Every mix would be ${a * b * c}, but this way can miss two changes that only work together.`,
        })),
      ],
    },
    items: `
@predict pizza proto
Designers were planning a computer that architects would carry around building sites. They wondered what that would be like.
? What did they build first?
- A working computer in a plain case ~ That answers other questions, months later.
= A pizza box with weights in it
- A detailed drawing of the finished case ~ You can’t feel the weight of a drawing.
< An architect took the box along on a visit to a site. It was awkward to carry, so the team looked at softer shapes.
> It cost next to nothing, and it asked exactly one question.
@sure wrights wright
? The Wright brothers tried out wing shapes on small models in a box of moving air before they built the glider that flew well in 1902.
= true
> Their 1901 glider had made only about a third of the lift they’d worked out from the best numbers around. So they made between one and two hundred small wings and measured for themselves.
@wrong one-thing wright own
Someone wants to know if a wider wheel climbs better.
? Which step spoils the test?
- Both wheels go on the same robot. ~ Right. Then the robot isn’t what makes the difference.
= The wide one gets the fresh battery.
- Both climb the same ramp. ~ Right. A new ramp would be a second change.
- Each one climbs it five times. ~ Good. One run could be luck.
> If the wide wheel wins now, nobody knows whether it was the wheel or the battery.
@all cardboard own proto
? Which questions can a cardboard model answer?
= Does it fit under the seat?
= Can a thumb reach the switch?
= Does the lid clear the shelf when it opens?
- Does it survive a fall? ~ Cardboard breaks in its own way. That needs the real material.
- Does the motor get too hot? ~ There’s no motor in it.
> Size and reach are cheap to ask. Strength and heat need the real thing.
@order gripper own
You’re making a gripper that picks up cups. Each prototype costs more than the one before it.
? Put them in order.
+ A cardboard shape, to see if it goes around a cup
+ The cardboard hinged with pins, to see if it opens wide enough
+ A plastic one worked by hand, to see if the cup stays in
+ The plastic one with its motor, timed over 50 cups
> Each one could have sent you back while going back was still cheap.
@choose polished proto own
You show people a rough paper version of an app and a shiny one that looks finished.
? Why might the rough one get you more useful comments?
= People don’t mind telling you to change a sketch
- Paper shows colors better than a screen does ~ It doesn’t, and color isn’t what you’re asking about yet.
- People read slowly on paper, so they notice more things ~ Even if they did, that wouldn’t make them speak up.
- The shiny version has more mistakes in it ~ It may have fewer. They’re just harder to talk about.
> Something that looks finished gets polite nods. A sketch looks like it’s still asking.
@wrong lines proto own
? Someone explains prototypes. Which line is wrong?
- A brick can be one, if you’re asking about weight. ~ Right. It isn’t what it’s made of that counts.
- A good one can fail. ~ Right. If it couldn’t, you’d learn nothing.
= The best one does everything that the product will do.
- You can need three for one product. ~ Right, or thirty. Each has its own question.
> One that does everything takes as long as the product. By then you’ve paid for all your mistakes.`,
  }),
  skill({
    id: 'eng.test', title: 'Tests that could fail', facts: 'ariane needs own',
    idea: 'A test that can’t fail tells you nothing. So write down first what would count as failing, then try to make it happen: the heaviest load, the emptiest battery, the hundredth time. Test it the way it’ll really be used, not the easy way. It worked before? In another machine, that’s a guess again. And when a test says something’s wrong, don’t explain it away. One good run can be luck. Twenty is a pattern.',
    hint: 'What result would make you change the design? If there’s none, it isn’t a test.',
    example: `| A show | It picked up a cup, and we cheered.
| A test | 20 cups, some full, on a low battery
| It passes if | 19 or more end up on the shelf
| Result | 16. Full cups slip.
> The pass mark was written before the first cup.
> Failing gave them something to fix: full cups.`,
    make: {
      number: [
        sum('lucky', 0, '%', (r) => ({ k: r.pick([4, 5, 10, 20]), n: r.int(3, 8) }), ({ k, n }) => (1 - 1 / k) ** n * 100, ({ k, n }, v) => ({
          scene: { text: [`A latch fails 1 time in ${k}, by chance, and nobody knows it yet. You try it ${n} times.`] }, ask: `What’s the chance, in percent, that all ${n} tries go well?`,
          slips: [[(1 - 1 / k) * 100, `That’s one try. It has to go well ${n} times in a row.`], [(1 - (1 - 1 / k) ** n) * 100, 'That’s the chance that at least one try fails.'], [Math.max(0, 100 - n * 100 / k), 'The chances multiply. They don’t just add up.']],
          why: `Each try goes well ${100 - 100 / k}% of the time. ${num(1 - 1 / k)} multiplied by itself, ${n} of them in all, is ${v}%. A bad latch can pass a short test.`,
        })),
        sum('needs', 'whole', 'runs', (r) => { for (;;) { const n = r.pick([20, 25, 40, 50]), p = r.pick([80, 88, 90, 92, 95]), pass = n * p / 100, bad = r.int(1, 3); if (Number.isInteger(pass) && n - pass > bad) return { n, p, bad, more: n - pass - bad } } }, ({ more }) => more, ({ n, p, bad, more }) => ({
          scene: { text: [`A gripper passes if at least ${p}% of ${n} runs work. So far ${bad} ${bad === 1 ? 'run has' : 'runs have'} failed.`] }, ask: 'How many more runs can fail, if it’s still to pass?',
          slips: [[n - n * p / 100, `That’s how many can fail in all. ${bad} already ${bad === 1 ? 'has' : 'have'}.`], [n * p / 100, 'That’s how many have to work.']],
          why: `${p}% of ${n} is ${n * p / 100} that have to work, so ${n - n * p / 100} can fail. ${n - n * p / 100} − ${bad} = ${more}.`,
        })),
      ],
    },
    items: `
@predict ariane ariane
A guidance program had worked well on one rocket. In 1996 it was reused in a new one, which picks up sideways speed much faster. Nobody tested it on the new path.
? What happened on the first flight?
- It worked, as it always had on the old rocket ~ It had only ever worked on the old rocket’s path.
= A number grew too big for its slot, and the guidance quit
- The backup took over, and the rocket flew on ~ The backup ran the same program. It had already stopped, for the same reason.
< Under 40 seconds after the engine started, Ariane 5 swung off course and broke apart.
> “It worked before” was true of another machine. A test on the new path would have shown it on the ground.
@all real own
A team’s robot has to run in a loud gym, all day. Which tests are like the real thing?
? Pick every one.
= On a battery that’s nearly empty
= With someone bumping it, as others will
= 30 rounds in a row
= On the same kind of floor as the gym’s
- Once, on a table, with its wheels in the air ~ Nothing pushes back on the wheels there.
- In the quiet workshop, with a fresh battery ~ That’s its best day. Test it on a bad one.
> You want to meet its bad day before the gym does.
@wrong cant-fail needs own
? Which of these tests of a shelf couldn’t fail, whatever the shelf was like?
- Put 40 kg on it for a day and measure the sag. ~ It can fail. The sag may be too big.
- Push it sideways and see if it moves more than 5 mm. ~ It can fail, and it says when.
= Look at it and see if it seems solid.
- Load it until it breaks, and write down the load. ~ That tells you exactly how far it goes.
> “Seems solid” has no line to cross, so you’ll see what you hope to see.
@sure once own
? If a bridge made of spaghetti holds 5 kg once, you know that the next one built the same way will hold 5 kg too.
= false
> Every strand and every dab of glue is a little different. Build five and you’ll know how much they vary.
@order plan needs own
? Put the steps of a good test in order.
+ Write down what it has to do, and what counts as failing
+ Set it up the way it’ll be used
+ Run it many times, and write down every result
+ Compare the results with the line you drew
+ Change one thing, and run all of it again
> Draw the line first. After the results are in, it’s too easy to move it.
@choose odd-result own
One reading out of ten is far off from the others.
? What do you do with it?
= Find out what was different that time
- Leave it out, since nine agree ~ It may be the one that shows you a loose wire.
- Average it in and move on ~ Then it bends your answer, and you still don’t know why.
- Run ten new ones and keep the better set ~ That’s picking the answer you like.
> It could be a slip of the hand or the first sign of real trouble. You can’t tell until you look.
@wrong after own
The arm failed its test. It dropped 4 cups out of 20.
? Which step after that is a mistake?
- They watch the video to see which cups fell. ~ Right. Four failures are four clues.
= They change the pass mark to 16.
- They put rubber on the fingers. ~ Fine. It’s one change, so the next test will show if it helped.
- They run all 20 again. ~ Right. The fix could have broken something else.
> The cups still fall. Only the paper looks better.`,
  }),
] }
