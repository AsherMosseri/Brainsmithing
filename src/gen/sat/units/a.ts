// The test itself, by its makers' own pages, and how to spend the time in it.

import { count, good, opt, skill, type Unit } from '../../plain/kit.ts'
import { apart, until, whole } from '../help.ts'

export const TEST: Unit = { title: 'The test, and how to work', skills: [
  skill({
    id: 'sat.test', title: 'How the test is built', facts: 'shape score specs typed calculator reading',
    idea: 'The SAT has two halves: Reading and Writing, then Math. Each half comes in two parts. How you do on the first part decides whether the second is harder or easier. Each half is scored from 200 to 800, so the total runs from 400 to 1,600. This is how its makers described it in December 2026.',
    hint: 'Two halves, and two parts in each. The first part decides how hard the second one is.',
    example: `| Reading and Writing | 54 questions in 64 minutes
| Break | 10 minutes
| Math | 44 questions in 70 minutes
> That’s 98 questions in 134 minutes, or 2 hours and 14 minutes, without the break.
> Each half is cut into two equal parts. So a Math part has 22 questions and 35 minutes.
> Two questions in each part are being tried out, and don’t count.`,
    make: {
      number: [
        whole('missing-half', '', (r) => {
          const rw = r.int(40, 78) * 10, math = r.int(40, 78) * 10, ask = r.bool()
          const [has, name, other, want] = ask ? [rw, 'Reading and Writing', 'Math', math] : [math, 'Math', 'Reading and Writing', rw]
          return { scene: { text: [`Someone’s total is ${(rw + math).toLocaleString('en-US')}. Their ${name} score is ${has}.`] }, ask: `What’s their ${other} score?`, value: want, slips: [[(rw + math) / 2, 'That’s the total shared evenly. The two halves don’t have to match.'], [rw + math + has, 'The total already has both halves in it.']], why: `The total is the two halves added: ${(rw + math).toLocaleString('en-US')} − ${has} = ${want}.` }
        }),
      ],
    },
    items: `
@number counts score shape
Math has 44 questions, in two parts. In each part, 2 questions are being tried out and don’t count.
? How many Math questions count?
= 40
- 42 ~ That takes the 2 away once. There are two parts.
- 44 ~ That’s how many you answer.
> 44 − 2 − 2 = 40. Nothing on the screen says which ones those are, so give every question a fair try.
@number lowest score
? What’s the lowest total anyone can get?
= 400
- 0 ~ Each half starts at 200, not at 0.
- 200 ~ That’s the lowest for one half.
> Each half goes from 200 to 800, and there are two halves.
@all reading-half reading shape
? What’s true of the Reading and Writing half?
= Every question has four choices
= Each short text has one question
= It comes before Math
- Some answers are typed ~ That’s only in Math.
- A text can go on for a page ~ They run from 25 to 150 words.
> You read something short, answer once, and move on. If one text goes badly, it costs one question.
@all math-half calculator shape
? What can you do during a Math part?
= Use a graphing calculator on any question
= Open a list of common formulas
= Skip a question and come back to it
- Go back to Reading and Writing ~ Once you move on from a part, it’s closed.
> The calculator is built into the test’s own app, so it’s worth getting to know before the day.
@wrong second-part score shape calculator
Someone explains the two parts of a half.
? Which line is off?
- The first part mixes easy and hard questions. ~ It does. Everyone gets that mix.
= If the first part goes well, the second is easier.
- Both parts go into the score. ~ They do.
- You can’t go back to the first part from the second. ~ That’s so. Look over your answers before you move on.
> If the first part goes well, the second is harder. So a hard second part can be a good sign.
@wrong typed-line typed
Someone lists ways to type three and a half as a Math answer.
? Which one won’t do?
- \`3.5\` ~ A decimal is fine.
- \`7/2\` ~ A fraction is fine.
= \`3 1/2\`
> A whole number with a fraction beside it has to be typed another way: 7/2 or 3.5.
@choose typed-long typed
You worked out 2/3 and want to type it as a decimal instead.
? Which one is close enough?
= \`0.667\`
- \`0.67\` ~ That’s cut too short. There’s room for one more digit, and the test wants it.
- \`66.7%\` ~ Percent signs aren’t allowed in the box.
- \`0,667\` ~ That’s how much of Europe writes it, but commas aren’t allowed here.
> There’s room for 5 characters, and the point is one of them. 2/3 itself would be fine too.
@sure quarter specs
? About a quarter of the Math questions have no choices, so you type the answer.
= true
> The rest have four choices. In Reading and Writing, every question does.
@sure same-count score
? Two people with the same number of right answers always get the same score.
= false
> It also depends on which ones they got right, and how hard those were.
@order day shape
? Put the test in order.
+ Reading and Writing, first part
+ Reading and Writing, second part
+ The 10-minute break
+ Math, first part
+ Math, second part
> The break is in the middle, between the two halves.`,
  }),
  skill({
    id: 'sat.work', title: 'Pace, skip, guess, check', facts: 'shape guess order own',
    idea: 'A part has many questions and one clock, so spend the minutes where they help. If you’re stuck, guess, mark the question, and go on. Come back if there’s time. The test’s makers say that for most people a guess beats a blank. In Math, put your answer back into the question. It takes seconds.',
    hint: 'How many questions are left, and how many minutes? And does your answer work when you put it back in?',
    example: `A Math part has 22 questions and 35 minutes. After 10 minutes, 4 are done and the fifth won’t come.
| Time left | 25 minutes
| Questions left | 18
> 25 ÷ 18 is about 1.4 minutes for each.
> Three more minutes on the fifth would use up the time for two others.
> So guess, mark it, and go on. It’ll still be there at the end.`,
    make: {
      number: [
        ['seconds-left', (r) => {
          const [q, m, name] = r.pick([[22, 35, 'A Math part'], [27, 32, 'A Reading and Writing part']] as const)
          const { d, t, s } = until(r, (x) => { const d = x.int(3, q - 6), t = x.int(5, m - 6), s = (m - t) * 60 / (q - d); return Number.isInteger(s) && s >= 45 && s <= 150 ? { d, t, s } : null })
          return { scene: { text: [`${name} has ${q} questions and ${m} minutes. After ${t} minutes, ${d} are done.`] }, ask: 'How many seconds are there for each one that’s left?', num: count(s, 'seconds'), slips: apart(s, [[m * 60 / q, 'That’s the pace for the whole part. Start from what’s left.'], [(m - t) * 60 / q, `Only ${q - d} are left, not all ${q}.`], [(m - t) * 60, 'That’s all the time left. Share it out.']]), why: `${m - t} minutes is ${((m - t) * 60).toLocaleString('en-US')} seconds. Shared by ${q - d} questions, that’s ${s} each.` }
        }],
        whole('guesses', 'questions', (r) => {
          const out = r.int(1, 2), left = 4 - out, right = r.int(2, 5), all = left * right
          return { scene: { text: [`On ${all} questions, you rule out ${out === 1 ? 'one choice' : 'two choices'} of the four, and you’re right about that. Then you guess.`] }, ask: 'On average, how many of these would you get right?', value: right, slips: [[all / 4, `That’s for guessing among all four. You’re down to ${left === 3 ? 'three' : 'two'}.`], [all * out / 4, 'That’s the share of choices you ruled out.']], why: `One guess in ${left} is right on average, and ${all} ÷ ${left} = ${right}. Leave them blank and it’s none.` }
        }),
      ],
      choose: [
        ['put-it-in', (r) => {
          const { a, b, x, c, wrong } = until(r, (q) => {
            const a = q.int(2, 4), b = q.int(2, 9), x = q.int(3, 8), f = (v: number) => a * v * v - b * v, wrong = q.shuffle([x - 2, x - 1, x + 1, x + 2]).slice(0, 3)
            return f(x) > 0 && wrong.every((w) => f(w) !== f(x) && w > 0) ? { a, b, x, c: f(x), wrong } : null
          })
          const f = (v: number) => a * v * v - b * v
          return { scene: { code: [`${a}x² − ${b}x = ${c}`] }, ask: 'Which of these is a solution?', options: [good(String(x)), ...wrong.map((w) => opt(String(w), `Put ${w} in, and the left side is ${String(f(w)).replace('-', '−')}, not ${c}.`))], why: `${a} × ${x * x} − ${b} × ${x} = ${c}. With choices on the screen, trying them can be quicker than solving.` }
        }],
      ],
    },
    items: `
@wrong gives-away guess
? Which habit gives points away?
- Answering the ones you know first ~ That’s a good use of the first minutes.
- Marking a question before you go on ~ Good. Then it’s easy to find again.
= Leaving a blank wherever you aren’t sure
- Crossing out what can’t be right, then guessing ~ Good. Each one you cross out makes the guess better.
> A blank can’t be right. The makers say a guess is better for most people.
@wrong check-line own
Someone solves 4(x + 3) = 32 and gets x = 5.
? Which check tells them nothing?
- Put 5 in: 4 × 8 is 32. ~ That’s a real check, and a quick one.
- Graph y = 4(x + 3) and see whether it’s at 32 where x is 5. ~ That works too, by another road.
= See whether 5 is one of the choices.
- Divide 32 by 4 first, and solve again. ~ A second way that agrees is a good check.
> A choice can be there because it’s an easy mistake to make. Being on the list proves nothing.
@order stuck own
You’ve spent two minutes on a question, and you’re stuck.
? Put the next moves in order.
+ Cross out any choice that can’t be right
+ Pick one of what’s left, and mark the question
+ Go through the rest of the part
+ Come back to the marked one if there’s time
> It feels like giving up. It’s only putting it off, with an answer in place.
@order put-back own
Someone wants to check that x = −2 solves x² + 3x = −2.
? Put the check in order.
+ Write −2 in place of each x
+ Work out the square: 4
+ Add 3 times −2 to that: 4 − 6
+ See that −2 is what the right side says
> The square of −2 is 4, not −4. A check is a good place to catch that.
@all graph own
You want to solve 2x + 5 = 17 − x by drawing a graph.
? Which graphs would show you the answer?
= y = 2x + 5 and y = 17 − x: look where they cross
= y = 3x − 12: look where it crosses the x-axis
- y = 2x + 5: look where it crosses the x-axis ~ That’s where 2x + 5 is 0. You want where it’s the same as 17 − x.
- y = 17 − x: look where it crosses the y-axis ~ That’s what it’s worth when x is 0.
> Both show x = 4. Put it in: 13 on the left, and 13 on the right.
@all last-minutes order guess
It’s the end of a Math part. You have three minutes, and two blanks: question 4 and question 21.
? What makes sense?
= Put a guess in for both right away
= Then work on question 4
- Work on question 21, since it’s worth more ~ Nothing says you’d finish it. Question 4 is likely to be the easier one.
- Leave question 21 blank, so the score stays clean ~ A blank can’t be right.
> In Math, the questions go from easier to harder. So the early blank is the better bet.
@sure pace shape
? At an even pace, a Math part gives you a bit more than a minute and a half for each question.
= true
> 35 ÷ 22 is about 1.6. The early ones often take less, and that leaves more for the end.
@sure change own
? If you’ve found a real mistake in your work, it’s better to keep your first answer anyway.
= false
> A reason to change is a reason to change. A feeling of worry, with nothing behind it, isn’t one.`,
  }),
] }
