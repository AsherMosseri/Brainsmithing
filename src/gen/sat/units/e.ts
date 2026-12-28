// Lines and curves: what the numbers in an equation mean, two facts at once,
// functions and their tables, one curve written three ways, and growth that
// multiplies. All made up, and checked again from what’s printed.

import { cent, count, good, num, opt, skill, type Option, type Unit } from '../../plain/kit.ts'
import { apart, four, line, n, NO_MINUS, pairs, plus, square, times, until, whole } from '../help.ts'

/** Something you pay once, then something you pay each time. */
const COSTS = [
  { what: 'A gym', once: 'to join', each: 'a month', unit: 'months' }, { what: 'A boat', once: 'to rent', each: 'an hour', unit: 'hours' }, { what: 'A print shop', once: 'to set up', each: 'a shirt', unit: 'shirts' }, { what: 'A plumber', once: 'to come out', each: 'an hour', unit: 'hours' },
] as const
/** 40 + 15x solved four ways round: the lines of someone’s work, with one that doesn’t follow. */
function work(a: number, b: number, c: number, slip: number): { given: string; lines: [string, string][]; at: number; why: string } {
  // a(x + b) = c, where c = a·k.
  const ab = a * b, FOLLOWS = 'This follows from the line before it.'
  const given = `${a}(x${plus(b)}) = ${n(c)}`
  if (slip === 0) { const m = c - b; return { given, lines: [[`${a}x${plus(b)} = ${n(c)}`, ''], [`${a}x = ${n(m)}`, FOLLOWS], [`x = ${n(m)}/${a}`, FOLLOWS]], at: 0, why: `The ${a} goes with both parts in the parentheses. It should be ${a}x${plus(ab)}.` } }
  if (slip === 1) { const m = c + ab; return { given, lines: [[`${a}x${plus(ab)} = ${n(c)}`, FOLLOWS], [`${a}x = ${n(m)}`, ''], [`x = ${n(m)}/${a}`, FOLLOWS]], at: 1, why: `To get rid of “${plus(ab).trim()}”, do the opposite on both sides. It should be ${a}x = ${n(c - ab)}.` } }
  const m = c - ab
  return { given, lines: [[`${a}x${plus(ab)} = ${n(c)}`, FOLLOWS], [`${a}x = ${n(m)}`, FOLLOWS], [`x = ${n(m)} − ${a}`, '']], at: 2, why: `${a}x means ${a} times x, so divide by ${a}. It should be x = ${n(m / a)}.` }
}

export const LINES: Unit = { title: 'Lines and curves', skills: [
  skill({
    id: 'sat.linear', title: 'A start and a step', facts: 'own',
    idea: 'In y = 40 + 15x, each number has a job. The 40 is the start: what you have when x is 0. The 15 is the step: how much y grows when x grows by 1. A question can ask for y, for x, or for what one of the numbers means. So read its last line twice.',
    hint: 'Which number happens once, and which one happens every time?',
    example: `A gym costs $40 to join, and then $15 a month. After how many months will someone have paid $175?
\` 40 + 15x = 175
\` 15x = 135
\` x = 9
> The $40 is paid once, so take it off first. What’s left is for the months.
> 135 ÷ 15 is 9 months.
> If it had asked what the ninth month costs, the answer would be $15.`,
    make: {
      number: [
        whole('how-many-times', '', (r) => {
          const c = r.pick(COSTS), step = r.int(3, 12) * 4, once = r.int(2, 9) * step / 2 + r.pick([5, 10, 15]), x = r.int(4, 15), all = once + step * x
          return { scene: { text: [`${c.what} charges $${once} ${c.once}, and then $${step} ${c.each}. The bill is $${all}.`] }, ask: `How many ${c.unit} is that?`, value: x, slips: [[all / step, `The $${once} is paid once. Take it off before you divide.`], [(all + once) / step, `Take the $${once} away, not add it.`], [all - once, `That’s what the ${c.unit} cost in all. Divide by $${step}.`]], why: `$${all} − $${once} = $${all - once}, and ${all - once} ÷ ${step} = ${x}.` }
        }),
        whole('both-sides', '', (r) => {
          const { a, b, c, d, x } = until(r, (q) => { const a = q.int(4, 11), c = q.int(2, a - 2), x = q.int(-6, 9), b = q.int(-15, 15), d = (a - c) * x + b; return x !== 0 && b !== 0 && d !== 0 && Math.abs(d) < 60 ? { a, b, c, d, x } : null })
          return { scene: { code: [`${line(a, b)} = ${line(c, d)}`] }, ask: 'What is x?', value: x, slips: [[(d + b) / (a - c), `Watch the sign when “${plus(b).trim()}” goes to the right side.`], [(d - b) / (a + c), `Take ${times(c)} from both sides. That leaves ${times(a - c)} on the left.`], [d - b, `That’s ${times(a - c)}. Divide once more.`]], why: `Take ${times(c)} from both sides, then deal with the ${n(b)}: ${times(a - c)} = ${n(d - b)}, so x = ${n(x)}.` }
        }),
        whole('straight-to-it', '', (r) => {
          const a = r.int(2, 6), b = r.int(1, 9), x = r.int(2, 9), k = r.int(2, 4), more = r.int(1, 9), v = a * x + b
          return { scene: { text: [`${line(a, b)} = ${v}`] }, ask: `What is ${line(a * k, b * k + more)}?`, value: k * v + more, slips: [[x, 'That’s x. The question asks for something bigger.'], [k * v, `That’s ${line(a * k, b * k)}. There’s ${more} more.`], [v + more, `The x part is ${k} times as big, too.`]], why: `${line(a * k, b * k)} is ${k} times ${v}, or ${k * v}. Add ${more}. You never need x.`, look: `How does ${times(a * k)} go with ${times(a)}?` }
        }),
        whole('never', '', (r) => {
          const a = r.int(2, 12), b = r.int(1, 9), c = b + r.int(1, 9), k = r.int(2, 4)
          return { scene: { code: [`kx + ${b * k} = ${k}(${line(a, c)})`] }, ask: 'For which k does this have no solution?', value: a * k, slips: [[a, `Multiply out the right side first. The ${k} goes with ${times(a)} as well.`], [0, 'With k at 0 there’s still an x that works.']], why: `The right side is ${line(a * k, c * k)}. With ${times(a * k)} on both sides, the x’s go away, and ${b * k} = ${c * k} is never true.`, look: 'Two lines that never meet have the same step and different starts.' }
        }),
      ],
      choose: [
        ['meaning', (r) => {
          const c = r.pick(COSTS), once = r.int(3, 9) * 10 + 5, step = r.int(4, 9) * 4, of = r.bool(), one = c.unit.replace(/s$/, '')
          return {
            scene: { text: [`For x ${c.unit}, ${c.what.toLowerCase()} costs ${once} + ${step}x dollars.`] }, ask: `What does the ${of ? step : once} tell you?`,
            options: of ? [good(`Each ${one} adds $${step}`), opt(`You pay $${step} once, whatever x is`, `That’s the ${once}. The ${step} is multiplied by x.`), opt(`You can’t have more than ${step} ${c.unit}`, 'Nothing in it sets a limit.'), opt(`For ${step} ${c.unit} you pay $${once}`, `Put ${step} in for x. It comes to far more.`)]
              : [good(`You pay $${once} once, whatever x is`), opt(`Each ${one} adds $${once}`, `That’s the ${step}, the number beside x.`), opt(`For one ${one} you pay $${once}`, `For one ${one}, it’s ${once} + ${step}.`), opt(`You never pay more than $${once}`, `It starts at ${once} and goes up.`)],
            why: `With x at 0, the price is $${once}. Each step of 1 in x adds $${step}.`,
          }
        }],
      ],
      wrong: [
        ['follows', (r) => {
          const { a, b, c } = until(r, (q) => { const a = q.int(2, 6), b = q.pick([-7, -5, -4, -3, 2, 3, 4, 5, 7]), k = q.int(3, 12), c = a * k, m = c - a * b; return m !== a * (m - a) && (c - b) % a !== 0 && k !== b && a * k - a * b !== 0 ? { a, b, c } : null })
          const w = work(a, b, c, r.int(0, 2))
          return { scene: { text: ['Someone starts from this:'], code: [w.given] }, ask: 'Which line doesn’t follow from the one before it?', options: w.lines.map(([t, why], i) => (i === w.at ? good(`\`${t}\``) : opt(`\`${t}\``, why))), why: w.why }
        }],
      ],
      sure: [
        ['steps', (r) => {
          const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]), b = r.int(2, 20), by = r.int(2, 6), ok = r.bool(), say = ok ? a * by : until(r, (q) => q.pick([a * by + b, a, -a * by]) || null), dir = say > 0 ? 'up' : 'down'
          return { scene: { code: [`y = ${line(a, b)}`] }, ask: `When x goes up by ${by}, y goes ${dir} by ${Math.abs(say)}.`, truth: say === a * by, why: `Each step of 1 in x changes y by ${n(a)}. ${by} steps change it by ${n(a * by)}. The ${b} is there before and after, so it drops out.` }
        }],
      ],
    },
  }),
  skill({
    id: 'sat.systems', title: 'Two facts at once', facts: 'own',
    idea: 'Two facts about the same two numbers make a system. The answer has to fit both. Add the equations, or take one from the other, so that a letter drops out. Or put one into the other. Sometimes the question wants x + y, and not x. Then look for a road straight to it.',
    hint: 'The answer has to fit both. Could you add them, or take one from the other, to lose a letter?',
    example: `Two teas and a muffin cost $11. A tea and two muffins cost $10. What do one tea and one muffin cost together?
\` 2t + m = 11
\` t + 2m = 10
\` 3t + 3m = 21
\` t + m = 7
> Adding them gives three of each for $21.
> So one of each is $7. You never had to find the price of either.
> For the curious: tea is $4 and a muffin is $3. Both facts fit.`,
    make: {
      number: [
        whole('tickets', '', (r) => {
          const child = r.int(3, 9), adult = child + r.int(2, 7), a = r.int(6, 40), c = r.int(6, 40), all = a + c, sum = adult * a + child * c
          return { scene: { text: [`Adults pay $${adult} and children pay $${child}. ${all} people pay $${num(sum)} in all.`] }, ask: 'How many of them are adults?', value: a, slips: [[c, 'That’s the children.'], [sum / adult, 'Only the adults paid that much.'], [all / 2, 'Half and half fits the number of people. Does it fit the money?']], why: `If all ${all} were children, they’d pay $${num(child * all)}. The other $${num(sum - child * all)} is $${adult - child} more for each adult, so ${a}.`, look: `Say everyone paid $${child}. How much money is left over?` }
        }),
        whole('straight-to-sum', '', (r) => {
          const p = r.int(2, 6), q = until(r, (x) => { const v = x.int(1, 7); return v !== p ? v : null }), x = r.int(1, 12), y = r.int(1, 12), A = p * x + q * y, B = q * x + p * y
          return { scene: { code: [`${times(p)} + ${times(q, 'y')} = ${A}`, `${times(q)} + ${times(p, 'y')} = ${B}`] }, ask: 'What is x + y?', value: x + y, slips: [[A + B, `That’s ${p + q} of each letter. Divide by ${p + q}.`], [x, 'That’s x alone.'], [y, 'That’s y alone.']], why: `Add them: ${times(p + q)} + ${times(p + q, 'y')} = ${A + B}. Divide by ${p + q}, and x + y = ${x + y}.`, look: 'What happens if you add the two equations?' }
        }),
        whole('drop-y', '', (r) => {
          const { a, b, c, x, y } = until(r, (q) => { const a = q.int(2, 7), b = q.int(2, 6), c = q.int(1, 7), x = q.int(-5, 8), y = q.int(-6, 8); return x !== 0 && y !== 0 && a !== c ? { a, b, c, x, y } : null })
          const A = a * x + b * y, B = c * x - b * y
          return { scene: { code: [`${times(a)} + ${times(b, 'y')} = ${n(A)}`, `${times(c)} − ${times(b, 'y')} = ${n(B)}`] }, ask: 'What is x?', value: x, slips: [[y, 'That’s y.'], [A + B, `That’s ${times(a + c)}. Divide by ${a + c}.`], [(A - B) / (a + c), 'Add the two right sides, as you did with the left ones.']], why: `Add them, and the y’s cancel: ${times(a + c)} = ${n(A + B)}, so x = ${n(x)}.` }
        }),
      ],
      predict: [
        ['how-many', (r) => {
          const kind = r.int(0, 2), a = r.int(1, 5), b = r.int(1, 5), c = r.int(2, 12), k = r.int(2, 4), second = kind === 0 ? [a * k, b * k, c * k + r.int(1, 6)] : kind === 1 ? [a * k, b * k, c * k] : [a * k + r.int(1, 3), b * k, c * k]
          const eq = ([p, q, s]: readonly number[]) => `${times(p)} + ${times(q, 'y')} = ${s}`, NO = 'None', ONE = 'One', ALL = 'More than anyone could count'
          const mk = (t: string, i: number, why: string) => (i === kind ? good(t) : opt(t, why))
          return {
            scene: { code: [eq([a, b, c]), eq(second)] }, ask: 'How many pairs of x and y fit both?',
            options: [mk(NO, 0, kind === 1 ? 'They’re one line in two disguises, so what fits one fits both.' : 'The two lines lean differently, so they have to cross somewhere.'), mk(ONE, 2, kind === 1 ? 'They’re the same line. It fits at every point.' : 'The left sides match, so these lines never cross.'), mk(ALL, 1, kind === 0 ? 'The left sides match, but the right sides don’t.' : 'That takes the same line twice. These two aren’t the same.')],
            then: `Multiply the first by ${k}: ${eq([a * k, b * k, c * k])}. ${kind === 0 ? `The second has the same left side, and ${second[2]} on the right.` : kind === 1 ? 'That’s the same as the other.' : `The second has ${times(second[0])} in place of ${times(a * k)}.`}`,
            why: kind === 0 ? 'The same thing can’t be two numbers at once. So nothing fits, and the lines run side by side.' : kind === 1 ? 'Two facts that say the same thing are only one fact. Every point on the line fits.' : 'Two lines that lean differently cross once.',
          }
        }],
      ],
      choose: [
        ['fits', (r) => {
          const { a, b, c, x, y, pts } = until(r, (q) => {
            const a = q.int(2, 4), b = q.int(1, 3), c = q.int(2, 4), x = q.int(1, 7), y = q.int(1, 7), s = a * x + b * y, d = c * x - y
            // One that fits only the first, one that fits only the second, and the two numbers the wrong way around.
            const pts: [number, number, string][] = [[x + b, y - a, `It fits ${times(a)} + ${times(b, 'y')} = ${s}. It doesn’t fit ${times(c)} − y = ${n(d)}.`], [x + 1, y + c, `It fits ${times(c)} − y = ${n(d)}. It doesn’t fit ${times(a)} + ${times(b, 'y')} = ${s}.`], [y, x, 'Those are the right numbers in the wrong places. x comes first.']]
            return y - a >= 0 && x !== y && c !== a && c * (x + b) - (y - a) !== d && a * (x + 1) + b * (y + c) !== s && (a * y + b * x !== s) && new Set(pts.map((p) => `${p[0]},${p[1]}`)).size === 3 && !pts.some((p) => p[0] === x && p[1] === y) ? { a, b, c, x, y, pts } : null
          })
          return { scene: { code: [`${times(a)} + ${times(b, 'y')} = ${a * x + b * y}`, `${times(c)} − y = ${n(c * x - y)}`] }, ask: 'Which pair (x, y) fits both?', options: [good(`(${x}, ${y})`), ...pts.map(([p, q, why]) => opt(`(${p}, ${q})`, why))], why: `Put them in: ${a} × ${x} + ${b} × ${y} = ${a * x + b * y}, and ${c} × ${x} − ${y} = ${n(c * x - y)}. A pair has to pass both tests.` }
        }],
      ],
    },
    items: `
@wrong substitute own
Two numbers add up to 20. The first is 4 more than the second.
? Which line is the first to go wrong?
- \`x + y = 20\` ~ That’s the first fact.
- \`x = y + 4\` ~ That’s the second fact.
- \`(y + 4) + y = 20\` ~ That puts the second fact into the first.
= \`2y = 24\`
- \`y = 12\` ~ It follows from the line before it. The trouble started sooner.
> 2y + 4 = 20, so take 4 away: 2y = 16. The numbers are 12 and 8.
@wrong set-up own
Pens cost $2 and pads cost $5. Someone buys 9 things for $30.
? Which line gets the story wrong? Here x is how many pens, and y is how many pads.
= \`5x + 2y = 30\`
- \`x + y = 9\` ~ That’s the count of things.
- \`y = 9 − x\` ~ That’s the count again, turned around.
- \`x\` and \`y\` can’t be less than 0 ~ Nobody buys fewer than no pens.
> Each letter goes with its own price: 2x + 5y = 30. It comes to 5 pens and 4 pads.
@sure third own
? If a pair of numbers fits one equation of a system, it’s a solution of the system.
= false
> It has to fit both. Lots of pairs fit one.`,
  }),
  skill({
    id: 'sat.functions', title: 'What goes in, what comes out', facts: 'own',
    idea: 'f(3) isn’t f times 3. It means: put 3 in, and see what comes out. A table shows the same thing, one pair in each row. To find a line’s step from a table, divide how far f(x) moved by how far x moved. Watch the x’s. They don’t always go up by 1.',
    hint: 'Put in what’s in the parentheses. In a table, check how far x moves from row to row.',
    example: `f is a line, and you want f(0).
| x | f(x)
| 2 | 11
| 5 | 20
| 9 | 32
> From 2 to 5, x moves 3 and f(x) moves 9. So the step is 3, not 9.
> From 5 to 9, x moves 4 and f(x) moves 12. That’s 3 again, so it checks.
> Go back two steps from 2 to 0: 11 − 6 = 5.`,
    make: {
      number: [
        whole('go-on', '', (r) => {
          const { a, b, xs, to } = until(r, (q) => { const a = q.pick([-4, -3, -2, 2, 3, 4, 5, 6]), b = q.int(-9, 20), x0 = q.int(1, 4), d1 = q.int(2, 4), d2 = q.int(2, 5), xs = [x0, x0 + d1, x0 + d1 + d2], to = q.bool() ? 0 : xs[2] + q.int(2, 5); return b !== 0 ? { a, b, xs, to } : null })
          const f = (x: number) => a * x + b, d = f(xs[1]) - f(xs[0]), last = to === 0 ? xs[0] : xs[2]
          return { scene: { text: ['f is a line.'], rows: pairs(['x', 'f(x)'], xs.map((x) => [x, f(x)])) }, ask: `What is f(${to})?`, value: f(to), slips: [[f(last) + d * (to - last), `f(x) moves ${n(d)} while x moves ${xs[1] - xs[0]}. So for one step of x it’s ${n(a)}.`], [f(last) + d * Math.sign(to - last), `f(x) moves ${n(d)} when x moves ${xs[1] - xs[0]}. From ${last} to ${to}, x moves ${Math.abs(to - last)}.`]], why: `The step is ${n(d)} ÷ ${xs[1] - xs[0]} = ${n(a)}. From ${last} to ${to} is ${Math.abs(to - last)} step${Math.abs(to - last) === 1 ? '' : 's'}${to < last ? ' back' : ''}: ${n(f(last))} ${a * (to - last) < 0 ? '−' : '+'} ${Math.abs(a * (to - last))} = ${n(f(to))}.` }
        }),
        whole('inside-first', '', (r) => {
          const a = r.int(2, 5), b = r.int(-6, 9) || 1, c = r.int(1, 8), x = r.int(2, 5), g = x * x - c, f = (v: number) => a * v + b
          return { scene: { code: [`f(x) = ${line(a, b)}`, `g(x) = x² − ${c}`] }, ask: `What is f(g(${x}))?`, value: f(g), slips: [[f(x) ** 2 - c, `That’s g(f(${x})). Start from the inside: g comes first.`], [f(x) * g, 'That multiplies the two. One goes into the other.'], [g, `That’s g(${x}). Now put it into f.`]], why: `g(${x}) = ${x * x} − ${c} = ${n(g)}. Then f(${n(g)}) = ${a} × ${g < 0 ? `(${n(g)})` : g}${plus(b)} = ${n(f(g))}.` }
        }),
        whole('which-went-in', '', (r) => {
          const a = r.int(2, 9), b = r.int(-12, 15) || 4, k = r.int(2, 12), v = a * k + b
          return { scene: { code: [`f(x) = ${line(a, b)}`, `f(k) = ${n(v)}`] }, ask: 'What is k?', value: k, slips: [[a * v + b, `That puts ${n(v)} in. But ${n(v)} is what came out.`], [(v + b) / a, `Watch the sign of the ${Math.abs(b)}.`], [v - b, `That’s ${times(a, 'k')}. Divide once more.`]], why: `${n(v)} came out, so ${line(a, b, 'k')} = ${n(v)}. Then ${times(a, 'k')} = ${n(v - b)}, and k = ${k}.` }
        }),
      ],
      choose: [
        ['rule', (r) => {
          const { a, b, xs } = until(r, (q) => { const a = q.int(2, 6), b = q.int(-8, 12), x0 = q.int(1, 3), d = q.int(2, 4); return b !== 0 && b !== a && a * d !== a ? { a, b, xs: [x0, x0 + d, x0 + 2 * d] } : null })
          const f = (x: number) => a * x + b, d = xs[1] - xs[0], first = f(xs[0])
          return { scene: { rows: pairs(['x', 'f(x)'], xs.map((x) => [x, f(x)])) }, ask: 'Which rule fits every row?', options: four(`f(x) = ${line(a, b)}`, [
            [`f(x) = ${line(a * d, first - a * d * xs[0])}`, `It fits the first row only. f(x) goes up ${a * d} while x goes up ${d}, so the step is ${a}.`],
            [`f(x) = ${line(a, first)}`, `The step is right. But ${n(first)} is what you get at x = ${xs[0]}, not at 0.`],
            [`f(x) = ${line(b, a)}`, 'The two numbers have traded places.'],
            [`f(x) = ${line(a, -b)}`, 'The sign of the last number is turned around.'],
          ]), why: `Step: ${a * d} ÷ ${d} = ${a}. At x = ${xs[0]}, ${a} × ${xs[0]}${plus(b)} = ${n(first)}. Try the other rows too: a rule has to fit them all.` }
        }],
      ],
      wrong: [
        ['odd-row', (r) => {
          const a = r.pick([-3, -2, 2, 3, 4, 5]), b = r.int(1, 20), xs = [r.int(0, 2)]
          while (xs.length < 5) xs.push(xs[xs.length - 1] + r.int(1, 3))
          const at = r.int(0, 4), off = r.pick([-2, -1, 1, 2]), f = (x: number, i: number) => a * x + b + (i === at ? off : 0)
          return { scene: { text: ['Four of these five rows are on one line.'] }, ask: 'Which row isn’t?', options: xs.map((x, i): Option => (i === at ? good(`x = ${x}, y = ${n(f(x, i))}`) : opt(`x = ${x}, y = ${n(f(x, i))}`, `It’s on the line y = ${line(a, b)}.`))), why: `Four of the rows fit y = ${line(a, b)}. At x = ${xs[at]} that gives ${n(a * xs[at] + b)}, not ${n(f(xs[at], at))}.`, look: 'Work out the step between two rows, and see which rows agree with it.' }
        }],
      ],
    },
    items: `
@sure times own
? If f(x) = 2x + 1, then f(6) is twice f(3).
= false
> f(3) = 7 and f(6) = 13. Twice as much goes in, but the 1 isn’t doubled.
@sure same-out own
? A function can give the same answer for two different numbers put in.
= true
> With f(x) = x², both 3 and −3 give 9. What it can’t do is give two answers for one number.`,
  }),
  skill({
    id: 'sat.quadratics', title: 'One curve, written three ways', facts: 'own',
    idea: 'One curve can be written three ways, and each one shows you something. Factors, like (x − 2)(x − 6), show where it’s 0. The form (x − 4)² − 4 shows its lowest or highest point. The plain form, x² − 8x + 12, shows where it crosses the y-axis. Pick the form that answers the question.',
    hint: 'Factors show the zeros. A square shows the top or bottom. The plain form shows the value at 0.',
    example: `A ball’s height in feet, t seconds after it’s thrown:
\` h = −16(t − 2)² + 70
> The square is never below 0, and here it only takes away. So the top is where it’s 0: at 2 seconds, and 70 feet up.
> Where was it thrown from? Put in 0: −16 × 4 + 70 = 6 feet.
> Multiplying it out first would have hidden the top.`,
    make: {
      number: [
        whole('halfway', '', (r) => {
          const p = r.int(-6, 4), q = p + 2 * r.int(1, 6), F = (v: number) => (v === 0 ? 'x' : `(x${plus(-v)})`)
          return { scene: { code: [`y = ${F(p)}${F(q)}`.replace(/^y = (\(.*\))x$/, 'y = x$1')] }, ask: 'At which x is y lowest?', value: (p + q) / 2, slips: [[p + q, 'That adds the two zeros. The bottom is halfway between them.'], [-(p + q) / 2, 'Check the signs: which x makes each factor 0?'], [((p + q) / 2 - p) * ((p + q) / 2 - q), 'That’s how low it goes. The question asks where.']], why: `It’s 0 at ${n(p)} and at ${n(q)}. The curve is the same on both sides, so the bottom is halfway: ${n((p + q) / 2)}.` }
        }),
        whole('top', '', (r) => {
          const a = r.int(2, 5), t = r.int(1, 5), top = a * t * t + r.int(1, 30), ask = r.int(0, 2), start = top - a * t * t
          return { scene: { text: ['A toy rocket’s height in meters, t seconds after it leaves its platform on a made-up planet:'], code: [`h = −${a}(t − ${t})² + ${top}`] }, ask: ['How high does it get, in meters?', 'After how many seconds is it highest?', 'How high is the platform, in meters?'][ask], value: [top, t, start][ask], slips: ask === 0 ? [[t, 'That’s when. The question asks how high.'], [start, 'That’s the height at the start.']] : ask === 1 ? [[top, 'That’s how high. The question asks when.'], [2 * t, 'By then it’s back down to where it started.']] : [[top, 'That’s the highest it gets.'], [0, 'It starts from a platform. Put 0 in for t.'], [top - a * t, `Square the ${t} before you multiply.`]], why: `The square is 0 at t = ${t}, and that’s where h is highest: ${top}. At t = 0, it’s ${top} − ${a} × ${t * t} = ${start}.` }
        }),
        whole('larger-root', '', (r) => {
          const { p, q } = until(r, (x) => { const p = x.int(-9, 9), q = x.int(-9, 9); return p > q && p !== 0 && q !== 0 && p !== -q ? { p, q } : null }), F = (v: number) => `(x${plus(-v)})`
          return { scene: { code: [`${square(-(p + q), p * q)} = 0`] }, ask: 'What is the larger solution?', value: p, slips: [[-q, `The factors are ${F(q)}${F(p)}. Which x makes each one 0?`], [q, 'That’s the smaller one.']], why: `Find two numbers that multiply to ${n(p * q)} and add to ${n(-(p + q))}: it’s ${F(p)}${F(q)}. So x is ${n(p)} or ${n(q)}.` }
        }),
        whole('just-one', '', (r) => {
          const h = r.int(2, 12), m = r.bool() ? -1 : 1
          return { scene: { code: [`${square(m * 2 * h, 0)} + c = 0`] }, ask: 'For which c does this have exactly one solution?', value: h * h, slips: [[4 * h * h, `That’s ${2 * h} squared. Halve it first.`], [h, `That’s half of ${2 * h}. Now square it.`], [2 * h, 'That’s the middle number itself.']], why: `One solution means a perfect square: (x${plus(m * h)})² = ${square(m * 2 * h, h * h)}. So c is half of ${2 * h}, squared.`, look: 'The curve only just touches the x-axis. What does that look like in factors?' }
        }),
      ],
      choose: [
        ['same-as', (r) => {
          const { p, q } = until(r, (x) => { const p = x.int(2, 9), q = x.int(2, 9); return p !== q ? { p, q } : null }), F = (u: number, v: number) => `(x${plus(u)})(x${plus(v)})`
          return { scene: { code: [square(q - p, -p * q)] }, ask: 'Which of these is the same thing, for every x?', options: four(F(-p, q), [[F(p, -q), `The middle comes out as ${times(p - q)}. The signs have traded places.`], [F(-p, -q), `The last number comes out as ${p * q}. Two minus signs make a plus.`], [F(p, q), `The last number comes out as ${p * q}. One factor needs a minus sign.`]]), why: `−${p} × ${q} = −${p * q}, and −${p} + ${q} = ${n(q - p)}. Both have to match.` }
        }],
      ],
      all: [
        ['true-of', (r) => {
          const { p, q } = until(r, (x) => { const p = x.int(-5, 3), q = p + 2 * x.int(1, 4); return p !== 0 && q !== 0 && p !== -q ? { p, q } : null }), m = (p + q) / 2, truth = until(r, (x) => { const t = [x.bool(), x.bool(), x.bool(), x.bool()]; return t.some(Boolean) && !t.every(Boolean) ? t : null })
          const mk = (ok: boolean, right: string, wrong: string, why: string): Option => (ok ? { text: right, right: true, why } : opt(wrong, why))
          return {
            scene: { code: [`y = (x${plus(-p)})(x${plus(-q)})`] }, ask: 'Which are true?',
            options: [
              mk(truth[0], `It’s 0 at x = ${n(p)}`, `It’s 0 at x = ${n(-p)}`, `The factor (x${plus(-p)}) is 0 when x is ${n(p)}.`), mk(truth[1], `At x = 0, y is ${n(p * q)}`, `At x = 0, y is ${n(-p - q)}`, `Put 0 in: ${n(-p)} × ${n(-q)} is ${n(p * q)}.`),
              mk(truth[2], `Its lowest point is at x = ${n(m)}`, `Its lowest point is at x = ${n(-m)}`, `It’s halfway between ${n(p)} and ${n(q)}.`), mk(truth[3], 'It has a lowest point and no highest one', 'It has a highest point and no lowest one', 'Far out on either side, y gets as big as you like.'),
            ],
            why: `The zeros are ${n(p)} and ${n(q)}, the bottom is halfway between, and it opens up, since x times x has a plus in front.`,
          }
        }],
      ],
    },
    items: `
@wrong not-zero own
? Someone solves an equation. Which line doesn’t follow from the one before it?
- \`x² − 5x = 14\` ~ That’s what they were given.
- \`x(x − 5) = 14\` ~ Both parts have an x to take out.
= \`x = 14 or x − 5 = 14\`
- \`x = 14 or x = 19\` ~ It follows from the line before it.
> A product tells you about its factors only when it’s 0. Move the 14 over: (x − 7)(x + 2) = 0, so x is 7 or −2.
@wrong lost-one own
? Which line loses a solution?
- \`(x − 3)² = 25\` ~ That’s what they were given.
= \`x − 3 = 5\`
- \`x = 8\` ~ It follows from the line before it.
> The number that’s squared can be 5 or −5. So x is 8 or −2.
@wrong half-square own
? Someone rewrites x² + 6x + 10 to show its lowest point. Which line goes wrong?
- \`x² + 6x + 9 + 1\` ~ The 10 is cut into 9 and 1, and nothing has changed.
- \`(x + 3)² + 1\` ~ (x + 3)² is x² + 6x + 9.
- The lowest y is 1 ~ The square can’t go below 0, so what’s left is 1.
= It’s lowest at x = 3
> The square is 0 when x + 3 is 0, so it’s lowest at x = −3.`,
  }),
  skill({
    id: 'sat.growth', title: 'Growth that multiplies', facts: 'own',
    idea: 'A line adds the same amount each time. This kind of growth multiplies by the same number each time. Up 5% a year means times 1.05, over and over. Down 5% means times 0.95. In 200 × 1.05ˣ, the 200 is the start, and 1.05 is what each year multiplies by.',
    hint: 'What does each step multiply by? Up 5% is 1.05, and down 5% is 0.95.',
    example: `$200 grows by 5% a year. Does it matter whether you add or multiply?
| Year | Add $10 | Times 1.05
| 1 | $210 | $210
| 2 | $220 | $220.50
| 10 | $300 | $325.78
> The first year they’re the same.
> In the second, the 5% is of $210, so it’s $10.50.
> After ten years the gap is more than $25, and it keeps getting wider.`,
    make: {
      number: [
        whole('doubling', '', (r) => {
          const start = r.int(2, 12) * 10, d = r.int(2, 6), k = r.int(2, 5), by = r.pick([2, 2, 3] as const), word = by === 2 ? 'doubles' : 'triples'
          return { scene: { text: [`A dish starts with ${start} cells. The number ${word} every ${d} hours.`] }, ask: `How many cells are there after ${d * k} hours?`, value: start * by ** k, slips: [[start * by * k, `That multiplies by ${by} once, and then by ${k}. It ${word} ${k} times.`], [start * by, `That’s after ${d} hours.`], [start * (1 + k), `That adds ${start} each time. It ${word} what’s there.`]], why: `${d * k} ÷ ${d} = ${k}, so it ${word} ${k} times: ${start}${` × ${by}`.repeat(k)} = ${num(start * by ** k)}.` }
        }),
        ['two-years', (r) => {
          const p = r.pick([10, 20, 30, 40, 50]), dir = r.bool() ? 1 : -1, start = r.int(2, 12) * 100, m = 1 + dir * p / 100, v = cent(start * m * m)
          return { scene: { text: [`A club’s fund has $${num(start)}. It ${dir > 0 ? 'grows' : 'shrinks'} by ${p}% a year.`] }, ask: 'How many dollars does it have after two years?', num: count(v, '$'), slips: apart(v, [[start * (1 + dir * 2 * p / 100), `The second year’s ${p}% is of the new amount, not of $${num(start)}.`], [cent(start * m), 'That’s after one year.']]), why: `Times ${m.toFixed(2)}, twice: ${num(start)} × ${m.toFixed(2)} = ${num(cent(start * m))}, and ${num(cent(start * m))} × ${m.toFixed(2)} = ${num(v)}.` }
        }],
        whole('read-off', '%', (r) => {
          const p = r.pick([3, 4, 6, 8, 12, 15, 24, 35]), up = r.bool(), start = r.int(2, 30) * 50, m = up ? 1 + p / 100 : 1 - p / 100
          return { scene: { text: [`The number of ${r.pick(['fish in a lake', 'riders on a bus line', 'books in a store'])} after x years is ${num(start)} × ${m.toFixed(2)}ˣ.`] }, ask: `By what percent does that number ${up ? 'grow' : 'shrink'} each year?${up ? '' : NO_MINUS}`, value: p, slips: [[Math.round(m * 100), up ? 'That’s what you have after a year, next to the year before. How much of it is new?' : 'That’s what’s left after a year. How much is gone?'], [Math.round(m * 100) / 100, 'That’s what it multiplies by.']], why: `Each year ${up ? 'comes to' : 'leaves'} ${Math.round(m * 100)}% of the year before. That’s ${p}% ${up ? 'more' : 'less'}.` }
        }),
      ],
      choose: [
        ['which-rule', (r) => {
          const p = r.pick([5, 10, 15, 20, 30, 40]), up = r.bool(), start = r.int(1, 12) * 100, f = p / 100, R = (m: number) => `${num(start)} × ${m.toFixed(2)}ˣ`
          return { scene: { text: [`A pond starts with ${num(start)} frogs. Each year there are ${p}% ${up ? 'more' : 'fewer'} than the year before.`] }, ask: 'How many are there after x years?', options: [good(R(up ? 1 + f : 1 - f)), opt(R(up ? 1 - f : 1 + f), up ? 'That one shrinks.' : 'That one grows.'), opt(R(f), `That keeps only ${p}% each year.`), opt(`${num(start)} ${up ? '+' : '−'} ${num(start * f)}x`, `That’s ${num(start * f)} ${up ? 'more' : 'fewer'} each year, the same number every time. Here it’s a share of what’s there.`)], why: `${p}% ${up ? 'more' : 'fewer'} means ${up ? 100 + p : 100 - p}% of the year before, so each year multiplies by ${(up ? 1 + f : 1 - f).toFixed(2)}.` }
        }],
      ],
      predict: [
        ['overtakes', (r) => {
          const { start, add, weeks, A, B } = until(r, (q) => { const start = q.int(1, 5), add = q.int(4, 20) * 5, weeks = q.int(4, 9), A = add * weeks, B = start * 2 ** weeks; return A === B ? null : { start, add, weeks, A, B } })
          return { scene: { text: [`Plan A starts empty and gets $${add} every week. Plan B starts with $${start}, and what’s in it doubles every week.`] }, ask: `Which plan has more after ${weeks} weeks?`, options: A > B ? [good('Plan A'), opt('Plan B', 'It will be ahead one day. Doubling from so little takes a while to catch up.')] : [opt('Plan A', 'It’s ahead at first. But doubling catches up with any steady sum.'), good('Plan B')], then: `Plan A has $${num(A)}. Plan B has $${num(B)}.`, why: 'Something that doubles passes anything that adds the same each time, sooner or later. Which one is ahead today is a matter of working it out.' }
        }],
      ],
    },
    items: `
@sure ten-years own
? Something that grows by 10% a year takes ten years to double.
= false
> It takes a little over seven, since each year’s 10% is of a bigger amount. 1.1 multiplied by itself 7 times is 1.95, and 8 times is 2.14.
@sure never-gone own
? If a number shrinks by half every year, it’s 0 after two years.
= false
> Half, then half of that half: a quarter is left. The second half is taken from less.`,
  }),
] }
