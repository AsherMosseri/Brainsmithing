// Inside the machine: gates, adding, what a CPU does, memory, many programs at
// once, and files.

import type { Rng } from '../../../engine/rng.ts'
import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { listing, runCpu } from '../cpu.ts'

const bin = (n: number, width = 1) => n.toString(2).padStart(width, '0')

// ---------- gates ----------

type Gate = 'AND' | 'OR' | 'XOR'
/** A gate on A and B, either of them turned over first, and maybe the whole thing too. */
interface Circuit { gate: Gate; notA: boolean; notB: boolean; not: boolean }
const out = (c: Circuit, a: number, b: number): number => {
  const x = c.notA ? 1 - a : a, y = c.notB ? 1 - b : b, v = c.gate === 'AND' ? x & y : c.gate === 'OR' ? x | y : x ^ y
  return c.not ? 1 - v : v
}
const said = (c: Circuit): string => { const s = `${c.notA ? 'NOT A' : 'A'} ${c.gate} ${c.notB ? 'NOT B' : 'B'}`; return c.not ? `NOT (${s})` : s }
const circuit = (r: Rng): Circuit => ({ gate: r.pick(['AND', 'OR', 'XOR'] as const), notA: r.bool(0.35), notB: r.bool(0.35), not: r.bool(0.3) })
const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]] as const

// ---------- programs for the toy computer ----------

const straight = (r: Rng): string[] => { const x = r.int(2, 12), y = r.int(2, 9), z = r.int(1, 9); return [`SET A ${x}`, `SET B ${y}`, r.pick(['ADD A B', 'SUB A B']), r.pick([`ADD A ${z}`, 'ADD A A', 'ADD B A', `SUB B ${z}`]), r.pick(['ADD A B', 'SUB A B', 'ADD A 1']), 'SHOW A', 'STOP'] }
const loop = (r: Rng): string[] => { const n = r.int(2, 6), by = r.int(2, 9); return [`SET A ${n}`, 'SET B 0', `ADD B ${by}`, 'SUB A 1', 'JUMPIF A 3', 'SHOW B', 'STOP'] }

/** Programs that take turns on one core, and when each one is done. */
export function turns(need: readonly number[], slice: number): number[] {
  const left = [...need], done = need.map(() => 0)
  let t = 0
  while (left.some((x) => x > 0)) for (let i = 0; i < left.length; i++) if (left[i] > 0) { const use = Math.min(slice, left[i]); t += use; left[i] -= use; if (!left[i]) done[i] = t }
  return done
}

export const INSIDE: Unit = { title: 'Inside the machine', skills: [
  skill({
    id: 'cs.how.gates', title: 'Logic gates', facts: 'gates',
    idea: 'A gate is a tiny circuit made of transistors, which are switches. It takes in one or two bits and gives out one. AND gives 1 only when both are 1. OR gives 1 when at least one is. XOR gives 1 when they’re different. NOT turns a bit over. That’s nearly all there is: a chip is billions of these wired together. NAND, which is AND turned over, is enough to build every other gate.',
    hint: 'AND: both. OR: at least one. XOR: different. NOT: turned over.',
    example: `| A | B | A AND B | A OR B | A XOR B
| 0 | 0 | 0 | 0 | 0
| 0 | 1 | 0 | 1 | 1
| 1 | 0 | 0 | 1 | 1
| 1 | 1 | 1 | 1 | 0
> A seat-belt light: belt undone AND engine on.
> XOR is two switches on one stairway lamp: flip either, and it changes.`,
    make: {
      word: [
        ['table', (r) => { const c = circuit(r); return { scene: { code: [said(c)] }, ask: 'Type its four outputs, for A and B at 00, 01, 10 and 11.', words: [ROWS.map(([a, b]) => out(c, a, b)).join('')], why: `In order: ${ROWS.map(([a, b]) => `${a}${b} gives ${out(c, a, b)}`).join(', ')}.`, look: 'Take 00 first: put 0 in for A and for B, do any NOT beside them, then the gate.' } }],
        ['three', (r) => { const g = [r.pick(['AND', 'OR', 'XOR'] as const), r.pick(['AND', 'OR', 'XOR'] as const)], v = [r.int(0, 1), r.int(0, 1), r.int(0, 1), r.int(0, 1)], w = [r.int(0, 1), r.int(0, 1), r.int(0, 1), r.int(0, 1)], u = [r.int(0, 1), r.int(0, 1), r.int(0, 1), r.int(0, 1)], f = (k: Gate, x: number, y: number) => out({ gate: k, notA: false, notB: false, not: false }, x, y), ans = v.map((a, i) => f(g[1], f(g[0], a, w[i]), u[i])); return { scene: { text: ['Four bits at a time: each column goes through the gates by itself.'], rows: [['A', v.join(' ')], ['B', w.join(' ')], ['C', u.join(' ')]] }, ask: `What does \`(A ${g[0]} B) ${g[1]} C\` give? Type four digits.`, words: [ans.join('')], why: `A ${g[0]} B is ${v.map((a, i) => f(g[0], a, w[i])).join('')}. That ${g[1]} ${u.join('')} is ${ans.join('')}.` } }],
      ],
      number: [['ones', (r) => { const n = r.int(3, 9), and = r.bool(); return { scene: { text: [`An ${and ? 'AND' : 'OR'} gate is made with ${n} inputs in place of 2.`] }, ask: `Of the ${2 ** n} ways to set them, how many give 1?`, num: count(and ? 1 : 2 ** n - 1), slips: [[and ? 2 ** n - 1 : 1, `That’s for an ${and ? 'OR' : 'AND'} gate.`], [2 ** (n - 1), `That would be half. ${and ? 'AND is much pickier.' : 'OR is much easier to please.'}`]], why: and ? 'AND needs every input at 1, and there’s one way to do that.' : `OR gives 0 only when every input is 0. That’s one way out of ${2 ** n}.` } }]],
      wrong: [['row', (r) => { const c = { ...circuit(r) }, bad = r.int(0, 3), line = ([a, b]: readonly [number, number], flip: boolean) => `A = ${a}, B = ${b} gives ${flip ? 1 - out(c, a, b) : out(c, a, b)}`; return { scene: { code: [said(c)] }, ask: 'One line of its table is wrong. Which?', options: ROWS.map((x, i) => (i === bad ? good(line(x, true)) : opt(line(x, false), `Put the values in and that’s what comes out.`))), why: `With ${ROWS[bad].join(' and ')} it gives ${out(c, ROWS[bad][0], ROWS[bad][1])}.` } }]],
    },
    items: `
@all lamp gates
A door unlocks when a card is good AND the time is right, or when the fire alarm is on.
? In which of these does it open?
= Bad card, wrong time, alarm on
= Good card, right time, alarm off
- Good card, wrong time, alarm off ~ The card and the time have to be right together.
- Bad card, right time, alarm off ~ The card and the time have to be right together.
> (card AND time) OR alarm. The alarm is enough by itself. The card and the time need each other.`,
  }),
  skill({
    id: 'cs.how.adder', title: 'Adding with gates', facts: 'adder',
    idea: 'Adding two bits gives a digit and a carry. The digit is 1 when they’re different: that’s XOR. The carry is 1 when both are 1: that’s AND. Chain that along, each place taking the carry from the one on its right, and you can add numbers of any size. But a chip has a fixed number of places. When a sum needs one more, the extra carry falls off the end. That’s overflow.',
    hint: 'Digit is XOR, carry is AND, and the carry goes to the next place on the left.',
    example: `\`   0110
\` + 0111
\` = 1101
> 6 + 7 = 13.
> In the 2s place, 1 + 1 is 10: write 0, carry 1.`,
    make: {
      word: [
        ['add', (r) => { const a = r.int(5, 60), b = r.int(5, 60), w = Math.max(bin(a).length, bin(b).length); return { scene: { code: [`  ${bin(a, w)}`, `+ ${bin(b, w)}`] }, ask: 'Add them. Type the sum in binary.', words: [bin(a + b)], slips: [[bin(a ^ b), 'That leaves out the carries. 1 + 1 is 0, carry 1.'], [bin(a | b), '1 + 1 is 10 in binary, not 1.']], why: `${a} + ${b} = ${a + b}, and that’s ${bin(a + b)}.`, look: 'Start at the right. 1 + 1 = 10, and 1 + 1 + 1 = 11.' } }],
        ['wrap', (r) => { const a = r.int(9, 15), b = r.int(8, 15); return { scene: { text: ['This adder has only 4 places. A carry out of the last one is lost.'], code: [`  ${bin(a, 4)}`, `+ ${bin(b, 4)}`] }, ask: 'What’s left in the 4 places? Type all four digits.', words: [bin((a + b) % 16, 4)], slips: [[bin(a + b), 'That’s the true sum, and it takes five places. Only four are kept.']], why: `${a} + ${b} is ${a + b}, which needs five places. The lost carry was worth 16, so ${(a + b) % 16} is left.` } }],
      ],
      number: [
        ['carries', (r) => { const a = r.int(8, 63), b = r.int(8, 63); let c = 0, n = 0; for (let i = 0; i < 7; i++) { const s = ((a >> i) & 1) + ((b >> i) & 1) + c; c = s > 1 ? 1 : 0; n += c } const w = Math.max(bin(a).length, bin(b).length); return { scene: { code: [`  ${bin(a, w)}`, `+ ${bin(b, w)}`] }, ask: 'How many times do you carry a 1?', num: count(n), slips: [[[...bin(a & b)].filter((x) => x === '1').length, 'A carry can make another carry in the next place.']], why: `Going right to left, a place carries when it adds up to 2 or 3. That happens ${n} ${n === 1 ? 'time' : 'times'}.` } }],
        ['most', (r) => { const b = r.int(4, 12); return { scene: { text: [`A counter has ${b} bits. It starts at 0 and goes up by one each time.`] }, ask: 'After the biggest number it can show, it goes back to 0. What’s that biggest number?', num: count(2 ** b - 1), slips: [[2 ** b, 'That’s how many numbers there are, and one of them is 0.']], why: `${b} ones in a row is ${num(2 ** b - 1)}. One more would need another place.` } }],
      ],
      predict: [['odometer', (r) => { const v = r.pick([250, 251, 252, 253, 254, 255]), add = r.int(256 - v, 12); return { scene: { text: [`An old game keeps lives in one byte, so 255 is the most it can hold. Nobody wrote code to check for that. A player has ${v} and wins ${add} more.`] }, ask: 'How many lives does the game show?', options: [good(String((v + add) % 256)), opt(String(v + add), 'That number doesn’t fit in a byte.'), opt('255', 'It would, if someone had written code to stop there. Plain adding goes around.')], then: `${v} + ${add} = ${v + add}. The carry worth 256 is lost, and ${v + add} − 256 = ${(v + add) % 256}.`, why: 'Code has to check before it adds, or a win can look like a loss.' } }]],
    },
    items: `
@all half adder
? Which are true of one place of an adder, with no carry coming in?
= 1 and 0 give digit 1, carry 0
= 1 and 1 give digit 0, carry 1
= 0 and 0 give digit 0, carry 0
- 1 and 1 give digit 1, carry 1 ~ That’s what you get when a carry comes in as well.
> XOR for the digit, AND for the carry.`,
  }),
  skill({
    id: 'cs.how.cpu', title: 'What a CPU does', facts: 'cycle',
    idea: 'A CPU works as if it did one small thing at a time, billions of them a second. It fetches the next instruction from memory, works out what it means, does it, and moves on. The instructions are tiny: put a number here, add these two, go to that line if this isn’t zero. Everything a program does is made of those. The one that jumps back is what makes a loop.',
    hint: 'Go down a line at a time, and keep the registers’ values on paper.',
    example: `\` 1  SET A 3
\` 2  SET B 0
\` 3  ADD B A
\` 4  SUB A 1
\` 5  JUMPIF A 3
\` 6  SHOW B
\` 7  STOP
> A and B are registers: places inside the CPU that hold one number.
> \`JUMPIF A 3\` goes to line 3 when A isn’t 0.
> B gets 3, then 2, then 1 added, so it shows 6.`,
    make: {
      number: [
        ['run', (r) => { const p = straight(r); return { scene: { text: ['`ADD A B` puts A + B in A. `SUB A B` puts A - B in A.'], code: listing(p) }, ask: 'What does it show?', num: count(runCpu(p).shown[0]), why: `Line by line: ${trace(p)}. So it shows ${num(runCpu(p).shown[0])}.`, look: 'Write A and B on paper, and change them one line at a time.' } }],
        ['loop', (r) => { const p = loop(r), n = Number(p[0].split(' ')[2]), by = Number(p[2].split(' ')[2]); return { scene: { text: ['`JUMPIF A 3` goes to line 3 when A isn’t 0.'], code: listing(p) }, ask: 'What does it show?', num: count(n * by), slips: [[by, 'It goes around more than once: line 5 jumps back while A isn’t 0.'], [(n - 1) * by, 'It adds before it checks, so it adds once more than it jumps.'], [(n + 1) * by, 'When A gets to 0 it stops jumping.']], why: `It adds ${by} once for each value of A from ${n} down to 1: ${n} × ${by} = ${n * by}. This CPU has no “multiply”, and doesn’t need one.` } }],
        ['steps', (r) => { const p = loop(r), n = Number(p[0].split(' ')[2]); return { scene: { text: ['`JUMPIF A 3` goes to line 3 when A isn’t 0.'], code: listing(p) }, ask: 'How many instructions does it carry out, counting STOP?', num: count(runCpu(p).steps), slips: [[7, 'That’s how many are written. Some are done more than once.'], [2 + 3 * n, 'Count the last two lines as well.']], why: `Lines 1 and 2, then lines 3 to 5 done ${n} times, then 6 and 7: 2 + ${3 * n} + 2 = ${4 + 3 * n}.` } }],
      ],
      predict: [['forever', (r) => { const n = r.int(1, 4) * 2 + 1, p = [`SET A ${n}`, 'SUB A 2', 'JUMPIF A 2', 'SHOW A', 'STOP']; return { scene: { text: ['`JUMPIF A 2` goes to line 2 when A isn’t 0.'], code: listing(p) }, ask: 'What happens?', options: [good('It goes on and on'), opt('It shows 0', `Taking 2s from ${n}, does A ever land on 0?`), opt('It shows 1', 'It goes past 1 without stopping there: 1 isn’t 0.')], then: `A goes ${n}, ${n - 2}, … 1, −1, −3, and never is 0. So line 3 jumps back every time.`, why: 'The CPU does what the lines say, not what was meant. This is what a frozen program often is.' } }]],
    },
    items: `
@order cycle cycle
? Put what a CPU does for each instruction in order.
+ Fetch the instruction from memory
+ Work out what it means
+ Do it
+ Fetch the next one
> Fetch, decode, execute, and around again.
@order loop-parts cycle
? Put these lines in order, to add 1 + 2 + 3 + 4 and show it.
+ \`SET A 4\` and \`SET B 0\`
+ \`ADD B A\`
+ \`SUB A 1\`
+ Go back to the ADD if A isn’t 0
+ \`SHOW B\`
> B gets 4, 3, 2 and 1. Taking 1 off A before the ADD would miss the 4.`,
  }),
  skill({
    id: 'cs.how.memory', title: 'Memory and storage', facts: 'ram vm byte',
    idea: 'Storage keeps your files with the power off. RAM is the workspace: what’s open right now, far quicker to reach, and empty when the power goes. A program is copied from storage into RAM to run. When RAM fills up, the system moves some of it out to storage and back, and everything slows down. That’s why more RAM can help a slow computer, and why it does nothing for a full disk.',
    hint: 'RAM is quick, small, and forgets. Storage is slower, big, and remembers.',
    example: `| | RAM | Storage
| Holds | what’s open now | your files and apps
| Power off | gone | still there
| Reached in | under a millionth of a second | a good deal longer
> Unsaved work is only in RAM. Saving copies it to storage.
> “Out of memory” and “disk full” are two different problems.`,
    make: {
      number: [
        ['fit', (r) => { const total = r.pick([4, 8, 16]), sys = r.pick([1.5, 2, 2.5]), each = r.pick([0.25, 0.5, 0.75]), n = Math.floor((total - sys) / each + 1e-9); return { scene: { rows: [['RAM', `${total} GB`], ['The system uses', `${sys} GB`], ['Each browser tab uses', `${each} GB`]] }, ask: 'How many tabs fit before RAM is full?', num: count(n, 'tabs'), slips: [[Math.floor(total / each), 'The system needs its share first.']], why: `${total} − ${sys} = ${num(total - sys)} GB free. ÷ ${each} is ${num(Math.round((total - sys) / each * 100) / 100)}${Number.isInteger((total - sys) / each) ? '' : `, so ${n} whole ones`}.` } }],
        ['ratio', (r) => { const ram = r.pick([50, 80, 100]), k = r.pick([2, 5, 10, 20, 100]) * 100; return { scene: { rows: [['One read from RAM', `${ram} nanoseconds`], ['One read from a drive', `${num(ram * k / 1000)} microseconds`]], text: ['1 microsecond is 1,000 nanoseconds.'] }, ask: 'How many times as long does the drive take?', num: count(k, 'times'), slips: [[k / 1000, 'Put both in nanoseconds first.']], why: `${num(ram * k / 1000)} microseconds is ${num(ram * k)} nanoseconds, and ${num(ram * k)} ÷ ${ram} = ${num(k)}.` } }],
        ['blocks', (r) => { const gb = r.pick([64, 128, 256, 512]), photo = r.pick([2, 4, 5, 8]), used = r.int(2, 5) * 10; return { scene: { text: [`A phone has ${gb} GB of storage. ${used}% is taken by the system and apps. A photo is ${photo} MB, and 1 GB is 1,000 MB.`] }, ask: 'How many photos fit in the rest?', num: count(Math.floor(gb * 1000 * (100 - used) / 100 / photo + 1e-9), 'photos'), slips: [[Math.floor(gb * 1000 / photo), 'Take off what’s used already.'], [Math.floor(gb * 1000 * used / 100 / photo), 'That’s the part that’s taken.']], why: `${100 - used}% of ${num(gb * 1000)} MB is ${num(gb * 10 * (100 - used))} MB, and ÷ ${photo} is ${num(Math.floor(gb * 1000 * (100 - used) / 100 / photo + 1e-9))}.` } }],
      ],
    },
    items: `
@all power ram
The power goes out while you’re writing a report on a desktop computer.
? What’s gone when it comes back?
= What you typed since the last save
- The letters you saved last week ~ They’re on storage.
- The version you saved an hour ago ~ That’s on storage, and storage remembers.
- The apps you installed ~ Those are on storage too.
> RAM forgets the moment the power stops.
@all slow vm
A computer with many programs open gets very slow, and its drive never stops working.
? What’s likely, and what would help?
= RAM is full, and data is being moved out to the drive and back
= Closing some programs
- Deleting old photos ~ That makes room on the drive. The shortage is in RAM.
- A bigger drive ~ Same thing: more storage, no more RAM.
> The drive is standing in for RAM, and it’s far slower.
@order speed ram
? From the quickest to reach to the slowest, put these in order.
+ A register inside the CPU
+ RAM
+ A drive inside the computer
+ A server across an ocean
> Each step out is bigger, farther and slower. Computers keep what they use most close by.
@order open ram
You open a photo and brighten it. Put these in order.
? What happens first?
+ The app is copied from storage into RAM
+ The photo is copied from storage into RAM
+ The CPU changes the numbers in RAM
+ You save, and the new numbers go to storage
> The work happens in RAM. Until the save, the file on storage is the old one.`,
  }),
  skill({
    id: 'cs.how.processes', title: 'Many programs at once', facts: 'os',
    idea: 'One CPU core works on one program at a time, but music, a browser and a game all seem to run together. The operating system is why. It gives each running program, called a process, a few thousandths of a second, then stops it, saves its place, and lets the next one go. It also keeps them apart: each has its own memory, so one that crashes doesn’t take the others down with it.',
    hint: 'One core, short turns, and the system decides who’s next.',
    example: `| Program | Needs | Its turns of 10 ms end at
| Music | 10 ms | 10
| Mail | 30 ms | 20, 40, 60
| Clock | 20 ms | 30, 50
> The order is Music, Mail, Clock, Mail, Clock, Mail.
> Mail only needs 30 ms of work, and has to wait till 60 for it.`,
    make: {
      number: [
        ['done', (r) => { const names = ['Music', 'Mail', 'Game'], need = names.map(() => r.int(1, 5) * 10), i = r.int(0, 2), done = turns(need, 10); return { scene: { text: ['One core, turns of 10 milliseconds, from the top of the list and around again. A program that’s finished is skipped.'], rows: names.map((n, k) => [n, `needs ${need[k]} ms`]) }, ask: `When is ${names[i]} done, in milliseconds from the start?`, num: count(done[i], 'ms'), slips: [[need[i], 'It waits while the others have their turns.'], [need.slice(0, i + 1).reduce((a, b) => a + b, 0), 'That lets each one finish before the next starts. They take turns.'], [need.reduce((a, b) => a + b, 0), 'That’s when all three are done.']], why: `The turns go ${order(need, names).join(', ')}. ${names[i]}’s last one ends at ${done[i]} ms.`, look: 'Write the turns in a row, and cross each program off when it’s had enough.' } }],
        ['share', (r) => { const n = r.int(2, 10), slice = r.pick([2, 4, 5, 10]); return { scene: { text: [`${n} busy programs share one core. Each gets ${slice} ms at a time.`] }, ask: 'When a program’s turn ends, how long until its next one starts?', num: count((n - 1) * slice, 'ms'), slips: [[n * slice, 'That’s from the start of one turn to the start of the next. Its own turn is over.']], why: `${n === 2 ? `The other one takes ${slice} ms.` : `The other ${n - 1} each take ${slice} ms: ${(n - 1) * slice} ms.`} That’s too quick to notice, so it all feels like it’s running at once.` } }],
        ['all', (r) => { const cores = r.pick([2, 4, 8]), each = r.pick([2, 3, 5, 6]), jobs = cores * r.int(2, 6); return { scene: { text: [`${jobs} separate jobs take ${each} seconds each. The computer has ${cores} cores, and each core does one job at a time.`] }, ask: 'How many seconds until they’re all done?', num: count(jobs * each / cores, 'seconds'), slips: [[jobs * each, `That’s with one core. ${cores} jobs go at a time.`]], why: `${jobs} jobs, ${cores} at a time, is ${jobs / cores} rounds of ${each} seconds.` } }],
      ],
    },
    items: `
@all does os
? Which of these does the operating system do?
= Decide which program runs next
= Keep one program out of another’s memory
= Give programs a way to open files
- Write your essay ~ That’s a program’s job. The system only runs it.
> It’s the go-between for programs and the machine.
@all crash os
A game crashes and closes. The music keeps playing.
? Why?
= Each program has its own memory
= The system can end one process without the others
- The music was on another computer ~ It could be, and it doesn’t need to be.
- Music doesn’t use the CPU ~ It does, a little at a time.
> Walls between programs are one of the main things a system gives you.
@wrong frozen os
? Someone explains why a frozen app doesn’t freeze the whole computer. Which line is wrong?
- The app is stuck in a loop. ~ That’s what it often is.
= So it keeps the core until it decides to give it back.
- Other programs still get their turns. ~ Yes, that’s why the mouse still moves.
- You can tell the system to end it. ~ Yes, and its memory is freed.
> The system takes the core back when the turn is over, whether the program likes it or not.
@wrong many os
? Which line is wrong?
- A laptop with 4 cores can run 40 programs. ~ Yes, by taking turns.
- Most of them are waiting for something. ~ Yes: a click, a message, a timer.
- Waiting takes almost no work. ~ Yes, a waiting program isn’t given turns it doesn’t need.
= So 40 programs need 40 cores.
> Turns do it. Cores only matter when many programs are busy at the same moment.`,
  }),
  skill({
    id: 'cs.how.files', title: 'Files and folders', facts: 'os delete byte',
    idea: 'A drive is a long row of numbered blocks. A file is some of them, and a list says which. A folder is part of that list, not a place on the disk. So moving a file to another folder on one drive is instant: only the list changes. Deleting usually just crosses out the entry. On an older spinning drive, the data stays until it’s written over. Newer drives and phones clear it soon after.',
    hint: 'The list says where things are. Moving a file changes the list, not the data.',
    example: `| Name | Blocks
| trip.jpg | 4, 5, 9
| notes.txt | 6
| (free) | 7, 8, 10
> Delete trip.jpg from a spinning drive, and 4, 5 and 9 join the free ones, with the picture still in them.
> A new file may land on them. That’s when it’s really gone.`,
    make: {
      number: [
        ['blocks', (r) => { const size = r.int(5, 90) * 1000 + r.int(1, 999), b = 4096; return { scene: { text: [`Space on a drive is handed out in blocks of 4,096 bytes. A file is ${num(size)} bytes.`] }, ask: 'How many blocks does it take?', num: count(Math.ceil(size / b), 'blocks'), slips: [[Math.floor(size / b), 'There’s some left over, and it needs a block too.']], why: `${num(size)} ÷ 4,096 is ${num(Math.round(size / b * 100) / 100)}, and a part of a block takes a whole one.` } }],
        ['copy', (r) => { const mb = r.int(3, 40) * 100, speed = r.pick([20, 50, 100, 200]); return { scene: { text: [`A ${num(mb)} MB video is copied to another drive at ${speed} MB a second.`] }, ask: 'How many seconds does it take?', num: count(mb / speed, 'seconds', Number.isInteger(mb / speed) ? 0 : 1), why: `${num(mb)} ÷ ${speed} = ${num(mb / speed)}. Moving it to another folder on the same drive would take almost none, since only the list changes.` } }],
        ['wasted', (r) => { const n = r.int(2, 30) * 100, size = r.int(1, 40) * 50; return { scene: { text: [`Blocks are 4,096 bytes, and a file always takes whole ones. There are ${num(n)} tiny files of ${num(size)} bytes each.`] }, ask: 'How many bytes of the drive do they take up?', num: count(n * 4096, 'bytes'), slips: [[n * size, 'That’s their real size. Each one still takes a whole block.']], why: `One block each: ${num(n)} × 4,096 = ${num(n * 4096)}. Only ${num(n * size)} of that is data, which is why “size on disk” can be bigger than “size”.` } }],
      ],
      predict: [['move', (r) => { const gb = r.pick([2, 5, 8, 20]); return { scene: { text: [`Moving a ${gb} GB video from Downloads to Movies, on the same drive.`] }, ask: 'How long does it take?', options: [good('Less than a second'), opt('As long as copying it would', 'Nothing is copied. The blocks stay where they are.'), opt('Longer than copying, since it has to delete too', 'The entry is moved in the list, and that’s all there is.')], then: 'The list now says Movies. Not one byte of the video went anywhere.', why: 'To another drive it’s different: then every byte has to be written again.' } }]],
    },
    items: `
@all deleted delete
On a computer with an older, spinning hard drive, you delete a file and empty the trash.
? What’s true?
= Special tools can often still find it
= Writing new files makes that less likely
- Its data was usually wiped the moment you did it ~ Only the entry was crossed out. The data stays until the space is used again.
- Turning the computer off finishes the job ~ Storage keeps what it has with the power off.
> That’s why a drive like this should be erased, and not only emptied, before you give it away.
@all ending own
You rename photo.jpg to photo.png.
? What happens?
= Its bytes don’t change at all
= Some programs may be confused about what’s inside
- It turns into the other kind of picture ~ That takes a program to read it and write it again.
- It gets smaller ~ Not a byte has moved.
> The ending is part of the name. It’s a hint about what’s inside, not the inside itself.`,
  }),
] }

/** "A is 5. B is 3. A is 8" */
function trace(p: readonly string[]): string {
  const said: string[] = []
  for (let i = 0; i < p.length; i++) { const [op, x] = p[i].split(' '); if (op === 'SET' || op === 'ADD' || op === 'SUB' || op === 'COPY') said.push(`${x} is ${num(runCpu(p.slice(0, i + 1)).regs[x as 'A' | 'B'])}`) }
  return said.join(', ')
}
/** Who has each turn. */
function order(need: readonly number[], names: readonly string[]): string[] {
  const left = [...need], who: string[] = []
  while (left.some((x) => x > 0)) left.forEach((x, i) => { if (x > 0) { who.push(names[i]); left[i] -= 10 } })
  return who
}
