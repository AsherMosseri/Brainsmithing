// Ratios, data and shapes: units that cancel, percents of percents, middles and
// spreads, a chance out of the right total, and lengths in a figure. All made
// up, and checked again from what’s printed.

import { cent, good, num, opt, skill, type Option, type Unit } from '../../plain/kit.ts'
import { n, NO_MINUS, plus, until, whole } from '../help.ts'

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [6, 8, 10], [9, 12, 15], [12, 16, 20], [10, 24, 26]] as const
/** Two groups sorted two ways: what the rows are, and what the columns are. */
const TABLES = [
  { rows: ['Walk', 'Ride'], cols: ['Early', 'Late'], ofRow: ['those who walk', 'those who ride'], ofCol: ['those who come early', 'those who come late'], isRow: ['walk', 'ride'], isCol: ['come early', 'come late'], oneIs: ['comes early', 'comes late'], many: 'students' },
  { rows: ['Cats', 'Dogs'], cols: ['Young', 'Old'], ofRow: ['the cats', 'the dogs'], ofCol: ['the young animals', 'the old animals'], isRow: ['are cats', 'are dogs'], isCol: ['are young', 'are old'], oneIs: ['is young', 'is old'], many: 'animals in a shelter' },
  { rows: ['Paper', 'Screen'], cols: ['Day', 'Night'], ofRow: ['those who read on paper', 'those who read on a screen'], ofCol: ['those who read by day', 'those who read at night'], isRow: ['read on paper', 'read on a screen'], isCol: ['read by day', 'read at night'], oneIs: ['reads by day', 'reads at night'], many: 'readers' },
] as const
const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / v.length
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

export const DATA: Unit = { title: 'Ratios, data and shapes', skills: [
  skill({
    id: 'sat.ratios', title: 'Let the units steer', facts: 'own',
    idea: 'A rate has two units in it, like miles per hour. Write them down, and let them steer you. Miles per hour, times hours, leaves miles. If the units don’t come out as the question asks, something is upside down. For a ratio like 2 to 3, count the parts. There are five.',
    hint: 'Write the units beside the numbers. Which way around makes the ones you don’t want cancel?',
    example: `A tap fills 9 gallons in 4 minutes. How many quarts is that in an hour?
\` 60 min × 9 gal ÷ 4 min
\` = 135 gal
\` 135 gal × 4 qt per gal
\` = 540 qt
> Minutes over minutes cancel, and gallons are left.
> Then gallons cancel, and quarts are left.
> Does it make sense? A quart is smaller than a gallon, so there should be more of them.`,
    make: {
      number: [
        whole('share', '', (r) => {
          const { a, b } = until(r, (q) => { const a = q.int(2, 9), b = q.int(1, 9); return a !== b && gcd(a, b) === 1 ? { a, b } : null }), k = r.int(3, 12), all = (a + b) * k, [x, y, what] = r.pick([['red', 'white', 'cups of paint'], ['oak', 'pine', 'trees'], ['small', 'large', 'shirts']] as const)
          return { scene: { text: [`${all} ${what} are ${x} or ${y}. The ratio of ${x} to ${y} is ${a} to ${b}.`] }, ask: `How many are ${x}?`, value: a * k, slips: [[b * k, `Those are the ${y} ones.`], [all * a / b, `That’s ${a}/${b} of them all. But the whole is ${a} + ${b} parts, not ${b}.`], [all / a, `Cut it into ${a + b} parts, not ${a}.`], [k, 'That’s one part.']], why: `There are ${a} + ${b} = ${a + b} parts, and ${all} ÷ ${a + b} = ${k} in each. ${a} × ${k} = ${a * k}.` }
        }),
        whole('per-hour', '', (r) => {
          const m = r.pick([4, 5, 6, 10, 12, 15, 20]), k = r.int(3, 18), [who, does, what] = r.pick([['A printer', 'prints', 'pages'], ['A baker', 'shapes', 'rolls'], ['A machine', 'fills', 'jars']] as const), h = r.int(1, 3)
          return { scene: { text: [`${who} ${does} ${k} ${what} in ${m} minutes.`] }, ask: `At that rate, how many ${what} is that in ${h === 1 ? 'an hour' : `${h} hours`}?`, value: k * 60 / m * h, slips: [[k * 60 * h, `That’s ${k} every minute. It takes ${m} minutes.`], [k * m * h, `Multiply by how many times ${m} minutes goes into an hour.`], ...(h > 1 ? [[k * 60 / m, 'That’s for one hour.'] as const] : [])], why: `${m} minutes goes into an hour ${60 / m} times, and ${k} × ${60 / m} = ${k * 60 / m}${h > 1 ? `. For ${h} hours, that’s ${k * 60 / m * h}` : ''}.` }
        }),
        whole('square-units', '', (r) => {
          const [big, small, f, one] = r.pick([['yards', 'feet', 3, 'yard'], ['feet', 'inches', 12, 'foot']] as const), w = r.int(2, 9), h = r.int(2, 9)
          return { scene: { text: [`A rug is ${w} ${big} by ${h} ${big}. One ${one} is ${f} ${small}.`] }, ask: `What’s its area in square ${small}?`, value: w * h * f * f, slips: [[w * h * f, `A square ${one} is ${f} ${small} each way, so it’s ${f * f} square ${small}.`], [w * h, `That’s in square ${big}.`]], why: `It’s ${w * f} by ${h * f} ${small}, and ${w * f} × ${h * f} = ${num(w * h * f * f)}. Or: ${w * h} square ${big}, times ${f * f}.` }
        }),
        whole('there-and-back', 'miles an hour', (r) => {
          const { a, b, d, v } = until(r, (q) => { const a = q.pick([20, 30, 40, 60]), b = q.pick([10, 15, 20, 30, 40, 60]), d = q.pick([60, 120]), v = 2 * d / (d / a + d / b); return a !== b && Number.isInteger(v) ? { a, b, d, v } : null })
          return { scene: { text: [`Someone drives ${d} miles at ${a} miles an hour, and comes back the same way at ${b}.`] }, ask: 'What’s the average speed for the whole trip?', value: v, slips: [[(a + b) / 2, 'That’s halfway between. But the slow part took longer, so it counts for more.'], [d / (d / a + d / b), 'That’s one way only. The whole trip is twice as far.']], why: `It’s ${2 * d} miles in ${num(d / a)} + ${num(d / b)} = ${num(d / a + d / b)} hours, and ${2 * d} ÷ ${num(d / a + d / b)} = ${v}.`, look: 'Average speed is all the miles over all the hours.' }
        }),
      ],
      choose: [
        ['set-up', (r) => {
          const [who, does, what] = r.pick([['A pump', 'moves', 'gallons'], ['A press', 'stamps', 'coins'], ['A cyclist', 'rides', 'miles']] as const), rides = who === 'A cyclist'
          // Nobody rides faster than 20 miles an hour here.
          const { p, M } = until(r, (q) => { const M = q.int(3, 11) * (rides ? 5 : 1), p = q.int(rides ? 3 : 5, rides ? 18 : 40); return p !== M && (!rides || (p * 3 <= M && p * 8 >= M)) ? { p, M } : null })
          return { scene: { text: [`${who} ${does} ${p} ${what} in ${M} minutes.`] }, ask: `Which gives the ${what} in one hour?`, options: [good(`60 ÷ ${M} × ${p}`), opt(`60 ÷ ${p} × ${M}`, `The ${p} is ${what}, so 60 ÷ ${p} isn’t a number of anything you want. That’s upside down.`), opt(`${M} ÷ 60 × ${p}`, `That takes ${p} to be the count for an hour. It’s the count for ${M} minutes.`), opt(`${p} ÷ ${M}`, 'That’s for one minute.')], why: `60 ÷ ${M} is how many times ${M} minutes goes into an hour. Each time, it’s ${p} ${what}.` }
        }],
      ],
    },
    items: `
@wrong snail own
A snail goes 3 feet in 4 minutes. Someone works out how far it goes in an hour.
? Which line goes wrong?
- An hour is 60 minutes. ~ It is.
- 60 ÷ 4 = 15, so 4 minutes goes into an hour 15 times. ~ It does.
= 15 ÷ 3 = 5, so it’s 5 feet.
> It goes 3 feet each of those 15 times, so it’s 15 × 3 = 45 feet. After all, it does 3 feet in only 4 minutes.
@wrong blue own
A mix is 2 parts blue to 3 parts white. Someone wants 20 cups of it.
? Which line goes wrong?
= So 2/3 of the mix is blue.
- 2/3 of 20 is about 13. ~ It is. The trouble started sooner.
- That makes 13 cups of blue and 7 of white. ~ It follows from what came before.
> There are 5 parts in all, so 2/5 of it is blue. That’s 8 cups of blue and 12 of white.
@sure pets own
? If there are 3 cats for every 4 dogs, then 3/4 of these animals are cats.
= false
> There are 7 parts, so 3/7 are cats. That’s less than half, as it should be with more dogs.
@sure square-yard own
? A square yard is 9 square feet.
= true
> It’s 3 feet each way, and 3 × 3 = 9.`,
  }),
  skill({
    id: 'sat.percents', title: 'A percent of what?', facts: 'own',
    idea: 'A percent is always of something. Ask: of what? After one change, that something is new. So up 20% and then down 20% doesn’t bring you back. Turn each change into a number to multiply by: 1.20, then 0.80. To go back to the start, divide by it.',
    hint: 'Of what? Turn each change into a number to multiply by. To go back, divide.',
    example: `A $50 coat goes up 20%. A month later it’s 20% off.
\` 50 × 1.20 = 60
\` 60 × 0.80 = 48
> The first 20% is of $50, so it’s $10.
> The second is of $60, so it’s $12. More comes off than went on.
> 1.20 × 0.80 = 0.96. So it ends 4% down, whatever the coat cost.`,
    make: {
      number: [
        whole('one-after-another', '%', (r) => {
          const { a, b, net } = until(r, (q) => { const a = q.pick([10, 20, 25, 30, 40, 50, 60]) * (q.bool() ? 1 : -1), b = q.pick([10, 20, 25, 30, 40, 50, 60]) * (q.bool() ? 1 : -1), net = (100 + a) * (100 + b) / 100 - 100; return Number.isInteger(net) && net !== 0 && Math.sign(net) === Math.sign(a + b || net) ? { a, b, net } : null })
          const say = (p: number) => `${p > 0 ? 'goes up' : 'goes down'} ${Math.abs(p)}%`, M = (p: number) => ((100 + p) / 100).toFixed(2)
          return { scene: { text: [`A price ${say(a)}. Then it ${say(b)}.`] }, ask: `By what percent is it ${net > 0 ? 'higher' : 'lower'} than at the start?${net > 0 ? '' : NO_MINUS}`, value: Math.abs(net), slips: [[Math.abs(a + b), 'That adds the two percents. But they aren’t of the same amount.'], [Math.abs(net) + 100, 'That counts the starting price too.'], ...(net < 0 ? [[100 + net, 'That’s how much of it is left.'] as const] : [])], why: `${M(a)} × ${M(b)} = ${((100 + net) / 100).toFixed(2)}. That’s ${Math.abs(net)}% ${net > 0 ? 'more' : 'less'} than you began with.`, look: 'Start from $100 and follow the price.' }
        }),
        whole('before', '$', (r) => {
          const p = r.pick([10, 20, 25, 30, 40, 50, 60]), off = r.bool(), f = off ? 100 - p : 100 + p, { was, now } = until(r, (q) => { const was = q.int(4, 60) * 5, now = was * f / 100; return Number.isInteger(now) ? { was, now } : null })
          return { scene: { text: [off ? `After ${p}% off, a lamp costs $${now}.` : `After a price rise of ${p}%, a lamp costs $${now}.`] }, ask: 'What did it cost before?', value: was, slips: [[cent(now * (off ? 100 + p : 100 - p) / 100), `That takes ${p}% of the new price. The ${p}% was of the old one.`], [cent(now * f / 100), 'That makes the change a second time. You want to undo it.'], [now + (off ? p : -p), `${p}% isn’t $${p}.`]], why: `The new price is ${f}% of the old one. So divide: ${now} ÷ ${(f / 100).toFixed(2)} = ${was}.` }
        }),
        whole('change', '%', (r) => {
          const { a, b, p } = until(r, (q) => { const a = q.int(4, 50) * 5, b = q.int(4, 50) * 5, p = Math.abs(b - a) / a * 100; return a !== b && Number.isInteger(p) && p <= 100 && !Number.isInteger(Math.abs(b - a) / b * 100 - p) ? { a, b, p } : null }), up = b > a
          return { scene: { text: [`A club had ${a} members last year. It has ${b} now.`] }, ask: `By what percent did it ${up ? 'grow' : 'shrink'}?${up ? '' : NO_MINUS}`, value: p, slips: [[cent(Math.abs(b - a) / b * 100), `That’s out of ${b}, the new number. It changed from ${a}.`], [Math.abs(b - a), `That’s how many members. As a percent, it’s out of ${a}.`], [b / a * 100, `That’s ${b} as a percent of ${a}. How much of it is the change?`]], why: `It changed by ${Math.abs(b - a)}, and ${Math.abs(b - a)} ÷ ${a} = ${num(p / 100)}, or ${num(p)}%.` }
        }),
        whole('of-of', '', (r) => {
          const { p, q, all } = until(r, (x) => { const p = x.pick([20, 25, 30, 40, 50, 60, 75, 80]), q = x.pick([10, 20, 25, 30, 40, 50, 60]), all = x.int(2, 20) * 100; return p !== q && Number.isInteger(all * p * q / 10000) ? { p, q, all } : null })
          return { scene: { text: [`A school has ${num(all)} students. ${p}% of them play a sport. Of those, ${q}% play more than one.`] }, ask: 'How many play more than one?', value: all * p * q / 10000, slips: [[all * q / 100, `That’s ${q}% of the whole school. It’s ${q}% of those who play.`], [all * p / 100, 'That’s how many play a sport at all.'], ...(p > q ? [[all * (p - q) / 100, 'The two percents don’t subtract. One is a part of the other.'] as const] : [])], why: `${p}% of ${num(all)} is ${num(all * p / 100)}. Then ${q}% of ${num(all * p / 100)} is ${num(all * p * q / 10000)}.` }
        }),
      ],
      choose: [
        ['multiplier', (r) => {
          const p = r.pick([5, 15, 20, 30, 35, 40, 45]), less = r.bool(), f = (x: number) => (x / 100).toFixed(2)
          return { scene: { text: [`x is ${p}% ${less ? 'less' : 'more'} than y.`] }, ask: 'Which equation says that?', options: [good(`x = ${f(less ? 100 - p : 100 + p)}y`), opt(`x = ${f(p)}y`, `That says x is ${p}% of y.`), opt(`x = ${f(less ? 100 + p : 100 - p)}y`, `That’s ${p}% ${less ? 'more' : 'less'}.`), opt(`y = ${f(less ? 100 - p : 100 + p)}x`, 'That has x and y the wrong way around. The percent is of y.')], why: `Start from all of y, 100%, and ${less ? 'take away' : 'add'} ${p}%. That’s ${less ? 100 - p : 100 + p}% of y.` }
        }],
      ],
    },
    items: `
@wrong back-up own
An $80 jacket is 25% off. The next week the store puts the price back.
? Which line goes wrong?
- 25% of $80 is $20, so it’s $60 on sale. ~ It is.
= To get back to $80, the price goes up 25%.
- It has to go up by $20. ~ It does, from $60 to $80.
> $20 is a third of $60, so it goes up by about 33%. The $20 is the same, and what it’s a part of has changed.
@wrong points own
In a class of 30, 40% rode the bus last year, and 50% ride it now. It’s still 30 students.
? Which line is wrong?
- That’s up by 10 percentage points. ~ It is: 50 − 40.
- For every 4 riders last year, there are 5 now. ~ There were 12 and there are 15, and that’s 4 to 5.
- Half the class rides now. ~ That’s what 50% says.
= The share that rides went up by 10%.
> From 40 to 50 is 10 out of 40, so the share grew by 25%. “Points” and “percent” aren’t the same thing.
@sure two-halves own
? Two price cuts of 50%, one after the other, make a thing free.
= false
> The second is half of what’s left. A quarter of the price remains.
@sure any-order own
? 10% off and then 20% off comes to the same as 20% off and then 10% off.
= true
> 0.90 × 0.80 and 0.80 × 0.90 are the same: 0.72. So it’s 28% off either way.`,
  }),
  skill({
    id: 'sat.data', title: 'Middles, spreads and chances', facts: 'own',
    idea: 'An average is pulled by every number, so one huge one can drag it far. A median is the middle one, and moves less. Standard deviation measures spread: the farther apart the numbers, the bigger it is. For a chance from a table, find the “of”. “Of those who walk” means that only the walkers go on the bottom.',
    hint: 'Is one number far from the rest? And for a chance: out of which group?',
    example: `| | Tea | No tea
| Walk | 12 | 18
| Ride | 8 | 42
> Of those who walk, what share drinks tea? 12 out of 30, or 40%.
> Of those who drink tea, what share walks? 12 out of 20, or 60%.
> The same 12 is on top. The word after “of” changes the bottom.`,
    make: {
      number: [
        whole('of-those', '%', (r) => {
          const t = r.pick(TABLES), byRow = r.bool(), i = r.int(0, 1), j = r.int(0, 1), { v, ans } = until(r, (q) => { const v = [[q.int(3, 45), q.int(3, 45)], [q.int(3, 45), q.int(3, 45)]], under = byRow ? v[i][0] + v[i][1] : v[0][j] + v[1][j], ans = v[i][j] / under * 100; return Number.isInteger(ans) ? { v, ans } : null })
          const all = v[0][0] + v[0][1] + v[1][0] + v[1][1], row = v[i][0] + v[i][1], col = v[0][j] + v[1][j], under = byRow ? row : col
          return { scene: { text: [`Some ${t.many}, counted:`], rows: [['', ...t.cols], ...t.rows.map((x, k) => [x, String(v[k][0]), String(v[k][1])])] }, ask: byRow ? `Of ${t.ofRow[i]}, what percent ${t.isCol[j]}?` : `Of ${t.ofCol[j]}, what percent ${t.isRow[i]}?`, value: ans, slips: [[cent(v[i][j] / all * 100), `That’s out of all ${all}. The question is only about ${byRow ? t.ofRow[i] : t.ofCol[j]}.`], [cent(v[i][j] / (byRow ? col : row) * 100), `That’s out of ${byRow ? t.ofCol[j] : t.ofRow[i]}. Look at what comes after “of”.`], [v[i][j], 'That’s how many. Turn it into a percent of the group.']], why: `Add up ${byRow ? t.ofRow[i] : t.ofCol[j]}: ${under}. ${v[i][j]} ÷ ${under} = ${num(ans / 100)}, or ${ans}%.` }
        }),
        whole('fifth-score', '', (r) => {
          const { v, m, x } = until(r, (q) => { const v = [q.int(62, 95), q.int(62, 95), q.int(62, 95), q.int(62, 95)], m = q.int(75, 90), x = 5 * m - v[0] - v[1] - v[2] - v[3]; return x >= 60 && x <= 100 && x !== m ? { v, m, x } : null })
          return { scene: { text: [`Four scores are ${v.join(', ')}. With a fifth, the average is ${m}.`] }, ask: 'What’s the fifth score?', value: x, slips: [[m, 'That works only if the first four average the same.'], [4 * m - v[0] - v[1] - v[2] - v[3], 'There are five scores in the average, not four.']], why: `Five scores that average ${m} add up to ${5 * m}. The four add up to ${5 * m - x}, and that leaves ${x}.`, look: 'An average times how many there are gives the total.' }
        }),
        whole('median-table', '', (r) => {
          const { c, med } = until(r, (q) => { const c = [0, 1, 2, 3, 4].map(() => q.int(1, 9)), all = c.reduce((a, b) => a + b, 0), list = c.flatMap((k, i) => Array<number>(k).fill(i)); return all % 2 && list[all >> 1] !== 2 ? { c, med: list[all >> 1] } : null }), all = c.reduce((a, b) => a + b, 0)
          return { scene: { text: ['How many pets do they have?'], rows: [['Pets', 'Homes'], ...c.map((k, i) => [String(i), String(k)])] }, ask: 'What’s the median number of pets?', value: med, slips: [[2, 'That’s the middle of the list of numbers. Each one stands for several homes.'], [[...c].sort((a, b) => a - b)[2], 'That’s the middle count of homes. The question is about pets.'], [c.indexOf(Math.max(...c)), 'That’s the most common number, not the middle one.']], why: `There are ${all} homes, so the middle one is number ${(all + 1) / 2}. Count down the table, and you reach it at ${med}.`, look: 'Line up all the homes, from no pets to four.' }
        }),
      ],
      choose: [
        ['chance', (r) => {
          const t = r.pick(TABLES), i = r.int(0, 1), j = r.int(0, 1), { v } = until(r, (q) => { const v = [[q.int(3, 30), q.int(3, 30)], [q.int(3, 30), q.int(3, 30)]], a = v[i][0] + v[i][1], b = v[0][j] + v[1][j], all = v[0][0] + v[0][1] + v[1][0] + v[1][1]; return new Set([a, b, all, v[i][1 - j]]).size === 4 && a !== b ? { v } : null })
          const row = v[i][0] + v[i][1], col = v[0][j] + v[1][j], all = v[0][0] + v[0][1] + v[1][0] + v[1][1], x = v[i][j]
          return { scene: { text: [`Some ${t.many}, counted:`], rows: [['', ...t.cols], ...t.rows.map((s, k) => [s, String(v[k][0]), String(v[k][1])])] }, ask: `One of ${t.ofRow[i]} is picked at random. What’s the chance that this one ${t.oneIs[j]}?`, options: [good(`${x}/${row}`), opt(`${x}/${all}`, `That’s a pick out of all ${all}. Here it’s only out of ${t.ofRow[i]}.`), opt(`${x}/${col}`, `That’s a pick out of ${t.ofCol[j]}. It’s the other way around.`), opt(`${row}/${all}`, `That’s the chance of picking one of ${t.ofRow[i]} in the first place.`)], why: `The pick is out of ${t.ofRow[i]}, so ${v[i][0]} + ${v[i][1]} = ${row} goes on the bottom. ${x} of those fit.` }
        }],
      ],
      predict: [
        ['one-changes', (r) => {
          const base = r.int(10, 40), v = [0, 1, 2, 3, 4].map((i) => base + i * r.int(2, 3)), top = r.bool(), list = r.shuffle([...v].sort((a, b) => a - b)), s = [...v].sort((a, b) => a - b), i = top ? 4 : 0, to = top ? s[4] + 5 * r.int(4, 20) : s[2] + 5 * r.int(6, 20)
          const after = [...s.slice(0, i), to, ...s.slice(i + 1)].sort((a, b) => a - b), A = 'Only the average goes up', B = 'The average and the median both go up', C = 'Only the median goes up', both = after[2] !== s[2]
          return { scene: { text: [`Five numbers: ${list.join(', ')}. The ${s[i]} was a mistake, and it’s changed to ${to}.`] }, ask: 'What happens?', options: [both ? opt(A, 'Put them in order again. There’s a new one in the middle.') : good(A), both ? good(B) : opt(B, 'Put them in order again. The one in the middle hasn’t moved.'), opt(C, 'The total is bigger, so the average has to go up.')], then: `The average goes from ${num(mean(s))} to ${num(mean(after))}. The median ${both ? `goes from ${s[2]} to ${after[2]}` : `stays at ${s[2]}`}.`, why: 'The average feels every change. The median only cares who’s in the middle.' }
        }],
      ],
    },
    items: `
@all plus-five own
Every score in a class goes up by 5.
? What stays the same?
= The gap between the top and the bottom score
= The standard deviation
- The average ~ It goes up by 5, as each score does.
- The median ~ The one in the middle went up by 5 as well.
> Everyone moves together, so nobody gets nearer to anybody. Measures of spread don’t change.
@all same-mean own
Two towns: A’s days this week were 60, 61, 60, 59 and 60 degrees. B’s were 40, 80, 60, 45 and 75.
? What’s true?
= They have the same average
= They have the same median
= B has the larger standard deviation
- A was warmer over the week ~ Both add up to 300.
> A middle can’t tell these two apart. A spread can.
@wrong margin own
A survey asked 200 of a school’s 1,500 students, picked by chance. 62% want a later start, give or take 5 points.
? Which line goes too far?
- The share for the whole school is likely between 57% and 67%. ~ That’s what “give or take 5” means.
= 62% of the students in the whole district want a later start.
- Asking more students would likely make the 5 smaller. ~ A bigger sample gives you a closer guess.
- They were picked by chance, so it says something about the school. ~ That’s why the picking matters.
> The names came from one school. The survey can speak for that school, and for no other.
@wrong fit-line own
For 30 houses in one town, the line of best fit is: price = 50,000 + 200 × size, with the size in square feet.
? Which line goes too far?
- In this line, each extra square foot goes with $200 more. ~ That’s the step.
- For 1,000 square feet, the line gives $250,000. ~ 50,000 + 200,000.
= Each house of 1,000 square feet there costs $250,000.
- For a house of 20,000 square feet, the line may be a poor guide. ~ If none of the 30 is that big, nobody has checked it there.
> A line of best fit runs through the middle of the dots. Most of them aren’t on it.`,
  }),
  skill({
    id: 'sat.shapes', title: 'Find the right length', facts: 'sheet own',
    idea: 'You get a sheet of area and volume formulas. The work is in the lengths. Radius, or diameter? Is there a right triangle?\n- Double each length, and an area is 4 times as big. A volume is 8 times.\n- A circle around (3, 2) with radius 5 is (x − 3)² + (y − 2)² = 25.',
    hint: 'Mark the lengths you know. Is there a right triangle in it? Is it a radius or a diameter?',
    example: `A 13-foot ladder leans on a wall. Its foot is 5 feet out from the wall. How high up does it reach?
\` 13² − 5² = 169 − 25
\` = 144
\` √144 = 12 feet
> The ladder, the wall and the ground make a right triangle.
> The ladder is across from the square corner. So it’s the longest side, the hypotenuse, and the 13 comes first.
> Now take the angle at the ladder’s foot. Its sine is 12/13: the side across from it, over the hypotenuse.
> Its cosine is 5/13: the side next to it, over the hypotenuse. For the angle at the top, those two swap. And the two angles add up to 90°.
> Its tangent is 12/5: the side across, over the side next to it.`,
    make: {
      number: [
        whole('leg', 'feet', (r) => {
          // Every one of these has its longer leg second. A banner and a slide lie along it.
          const [a, b, c] = r.pick(TRIPLES), k = r.int(1, 2), what = r.int(0, 2), [x, y] = what === 0 && r.bool() ? [a * k, b * k] : [b * k, a * k], h = c * k
          const say = [`A ${h}-foot rope runs tight from the top of a pole to the ground, ${x} feet from its foot. How tall is the pole?`, `A banner is ${x} feet wide. From corner to corner it’s ${h} feet. How tall is it?`, `A straight slide is ${h} feet long. It covers ${x} feet along the ground. How high is its top?`][what], cutAt = say.lastIndexOf('. ') + 2
          return { scene: { text: [say.slice(0, cutAt - 1)] }, ask: say.slice(cutAt), value: y, slips: [[h - x, 'Square them first, then take away, then find the root.'], [h * h - x * x, 'That’s the square of it. Now find the root.'], [h + x, `That adds them. It can’t come out longer than ${h}, the longest side.`]], why: `The ${h} is across from the square corner. ${h}² − ${x}² = ${h * h} − ${x * x} = ${y * y}, and √${y * y} = ${y}.` }
        }),
        whole('circle-equation', '', (r) => {
          const h = r.int(1, 9) * (r.bool() ? 1 : -1), k = r.int(1, 9) * (r.bool() ? 1 : -1), R = r.int(2, 12), ask = r.int(0, 2)
          return { scene: { code: [`(x${plus(-h)})² + (y${plus(-k)})² = ${R * R}`] }, ask: ['What’s the radius of this circle?', 'What’s the x of its center?', 'What’s the diameter of this circle?'][ask], value: [R, h, 2 * R][ask], slips: ask === 1 ? [[-h, `Which x makes (x${plus(-h)}) equal 0?`], [k, 'That’s the y of the center.']] : [[R * R, 'That’s the radius squared.'], [ask === 0 ? 2 * R : R, ask === 0 ? 'That’s all the way across.' : 'That’s from the center to the edge.'], [R * R / 2, 'Take the root, not half.']], why: ask === 1 ? `Each square is 0 at the center, so it’s at (${n(h)}, ${n(k)}).` : `The right side is the radius squared, and √${R * R} = ${R}.${ask === 2 ? ` All the way across is twice that: ${2 * R}.` : ''}` }
        }),
        whole('bigger-copy', '', (r) => {
          const k = r.int(2, 5), solid = r.bool(), size = r.int(2, 15), to = solid ? size * k ** 3 : size * k * k
          return { scene: { text: [solid ? `A box holds ${size} cups. A bigger box has the same shape, with each side ${k} times as long.` : `It takes ${size} ounces of paint to cover a sign. A bigger sign has the same shape, with each side ${k} times as long.`] }, ask: solid ? 'How many cups does it hold?' : 'How many ounces does it take?', value: to, slips: [[size * k, solid ? `It’s ${k} times as long, ${k} times as wide, and ${k} times as tall.` : `It’s ${k} times as long, and ${k} times as wide too.`], [solid ? size * k * k : size * k ** 3, solid ? 'That’s how an area grows. A box has a third direction.' : 'That’s how a volume grows. Paint covers a flat side.']], why: `${solid ? `${k} × ${k} × ${k} = ${k ** 3}` : `${k} × ${k} = ${k * k}`}, and ${size} × ${solid ? k ** 3 : k * k} = ${num(to)}.` }
        }),
        whole('slice', '', (r) => {
          const deg = r.pick([30, 40, 45, 60, 72, 90, 120, 150]), all = until(r, (q) => { const a = q.int(4, 40) * 3; return Number.isInteger(a * deg / 360) ? a : null })
          return { scene: { text: [`A round garden has an area of ${all} square yards. A bed is a slice of it, with an angle of ${deg}° at the center.`] }, ask: 'How many square yards is the bed?', value: all * deg / 360, slips: [[all * deg / 180, 'All the way around is 360°, not 180°.'], [all - all * deg / 360, 'That’s the rest of the garden.']], why: `The bed is ${deg}/360 of the way around, and ${all} × ${deg} ÷ 360 = ${num(all * deg / 360)}.` }
        }),
        whole('sin-cos', '', (r) => {
          const a = r.int(5, 85), sin = r.bool()
          return { scene: { text: [sin ? `sin x° = cos ${a}°, and x is between 0 and 90.` : `cos x° = sin ${a}°, and x is between 0 and 90.`] }, ask: 'What is x?', value: 90 - a, slips: [[a, 'Sine and cosine of the same angle match only at 45°.'], [180 - a, 'The two acute angles of a right triangle add up to 90, not 180.']], why: `In a right triangle, what’s across from one acute angle is next to the other. So the two add up to 90: ${90 - a} + ${a}.`, look: 'Draw a right triangle. What do its two acute angles add up to?' }
        }),
      ],
      choose: [
        ['ratio', (r) => {
          // A sine or a cosine is never over 1, so nor is anything to choose from there.
          const [a, b, c] = r.pick(TRIPLES.slice(0, 5)), [x, y] = r.bool() ? [a, b] : [b, a], f = r.int(0, 2), name = ['sine', 'cosine', 'tangent'][f], S = `${x}/${c}`, C = `${y}/${c}`, T = `${x}/${y}`, U = `${y}/${x}`, W = `${f ? y : x}/${x + y}`, right = [S, C, T][f]
          const notes: Record<string, string> = { [S]: 'That’s the sine: the side across, over the hypotenuse.', [C]: 'That’s the cosine: the side next to it, over the hypotenuse.', [T]: 'That’s the tangent: the side across, over the side next to it.', [U]: 'That’s the tangent of the triangle’s other acute angle.', [W]: 'The hypotenuse isn’t the two short sides added.' }
          return { scene: { text: ['A right triangle has an acute angle A, one under 90°.'], rows: [['Across from A', String(x)], ['Next to A', String(y)], ['Hypotenuse', String(c)]] }, ask: `What’s the ${name} of A?`, options: [S, C, ...(f === 2 ? [T, U] : [x < y ? T : U, W])].map((t): Option => (t === right ? good(t) : opt(t, notes[t]))), why: ['Sine is the side across over the hypotenuse.', 'Cosine is the side next to it over the hypotenuse.', 'Tangent is the side across over the side next to it.'][f] + ` Here that’s ${right}.` }
        }],
      ],
    },
    items: `
@wrong pizza own
A pizza is 16 inches across. Someone works out its area.
? Which line goes wrong?
- It’s a circle, so the area is π times the radius squared. ~ That’s the right formula.
= The radius is 16, so it’s 256π square inches.
- 256π is about 804. ~ It is. The trouble started sooner.
> 16 inches across is the diameter. The radius is 8, so it’s 64π, or about 201 square inches.
@wrong tank own
A tank is a cylinder, 6 feet across and 10 feet tall. Someone works out its volume.
? Which line goes wrong?
- The radius is 3 feet. ~ Half of 6.
- The area of its floor is 9π square feet. ~ 3 squared is 9.
- The volume is that times the height. ~ It is, for any cylinder.
= So it’s 19π cubic feet.
> 9π × 10 = 90π. Someone added where they’d just said “times”.
@sure twice-wide own
? A circle that’s twice as wide has twice the area.
= false
> It’s twice as wide and twice as tall, so it’s four times the area. One 16-inch pizza is as much as four 8-inch ones.
@sure given sheet
? You can open a sheet of common formulas during the Math half of the test.
= true
> It has areas, volumes and a² + b² = c². Sine, cosine and the equation of a circle aren’t on it, so learn those.`,
  }),
] }
