// Every talk with a made-up partner written out in full, for someone who hasn't
// seen them: each beat with all its lines, what the partner answers, what that
// settles and where it leads, then what the end can say, and a few whole ways
// through as they'd be read on the page.
//
//   node scripts/partner-packets.ts folder [ways through each: 4] [seed: 1]

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rng } from '../src/engine/rng.ts'
import { TALKS } from '../src/gen/partner/bank.ts'
import { begin, ending, isOver, linesAt, noteOf, PLAN, say, TOPICS, YOURS, type Line, type Settled, type Talk } from '../src/gen/partner/kit.ts'

const [, , folder, ways = '4', seed = '1'] = process.argv
if (!folder) { console.error('Usage: node scripts/partner-packets.ts folder [ways] [seed]'); process.exit(1) }

const OPEN = { can: 'What the robots can do', own: 'The trouble in this one', auto: 'Auto', mid: 'The middle', end: 'The end', broke: 'If something breaks', back: 'Saying the plan back' }
const GAP = { auto: 'Auto came up missing', end: 'The end came up missing', broke: 'Nothing was said about a breakdown' }

function full(t: Talk, n: number): string {
  const names = new Map(Object.keys(t.beats).map((k, i) => [k, String(i + 1)]))
  const to = (x: Line) => (x.recap ? 'the talk is over, or, if auto, the end or a breakdown is missing, they ask about it (sections G)' : x.to === 'bye' ? 'the talk is over' : `section ${names.get(x.to)}`)
  const line = (x: Line, i: number) => [
    `${'ABCD'[i]}. You: “${x.say}${x.recap ? ' [then the plan, as settled so far]' : ''}”`,
    `   ${t.name}: “${x.back}”`,
    ...(x.known ? [`   ${t.name}, if the trouble has come out already: “${x.known}”`] : []),
    ...Object.entries(x.sets ?? {}).map(([k, s]) => `   Settles (${OPEN[k as keyof typeof OPEN]}): ${noteOf(s as Settled)}${Array.isArray(s) ? ` Said back as: “${(s as readonly string[])[1]}”` : ''}`),
    `   Goes to: ${to(x)}`,
  ].join('\n')
  const from = (k: string) => Object.entries(t.beats).flatMap(([a, x]) => x.flatMap((y, i) => (y.to === k ? [`${names.get(a)}${'ABCD'[i]}`] : [])))
  const walk = (i: number): string => {
    const r = rng(`${seed}:${t.id}:${i}`)
    let w = begin()
    const out = [`${t.name}: “${t.start}”`]
    while (!isOver(w)) {
      w = say(t, w, r.pick(linesAt(t, w)))
      const x = w.turns.at(-1)!
      out.push(`You: “${x.you}”`, `${t.name}: “${x.they}”`)
    }
    const e = ending(t, w)
    return [...out, '', `Settled: ${e.settled.join(' ') || 'nothing.'}`, `Still open: ${e.left.join(' ') || 'nothing.'}`, `One to try next time: “${e.next}”`].join('\n')
  }
  return [
    `# Talk ${n}: ${t.name}. ${t.who}.`,
    `A drive coach at a robotics meet talks with someone from the team they're about to play a match with. "You" is the learner, who picks one of three or four lines each time (on the page they're shuffled). Everyone in it is made up.`,
    `**What the page says first.** ${t.scene} ${YOURS}`,
    `**${t.name} starts:** “${t.start}”`,
    ...Object.entries(t.beats).map(([k, x]) => `## Section ${names.get(k)}${from(k).length ? ` (from ${from(k).join(', ')})` : ''}\n\n${x.map(line).join('\n\n')}`),
    ...Object.entries(t.gaps).map(([k, [asks, ...x]]) => `## Section G: ${GAP[k as keyof typeof GAP]}, after the plan was said back\n\n${t.name}: “${asks}”\n\n${(x as Line[]).map(line).join('\n\n')}`),
    `## What the end says of anything that wasn't settled\n\n${[...TOPICS, 'back' as const].flatMap((k) => (t.open[k] ? [`- ${OPEN[k]}: ${t.open[k]![0]} One to try: “${t.open[k]![1]}”`] : [])).join('\n')}\n- When nothing's open, one to try: “${t.more}”\n\nThe line to try is for the first thing missing, in this order: ${Object.keys(t.open).map((k) => OPEN[k as keyof typeof OPEN].toLowerCase()).join(', ')}. The plan is said back in this order: ${PLAN.map((k) => OPEN[k].toLowerCase()).join(', ')}.`,
    ...Array.from({ length: Number(ways) }, (_, i) => `## One way through, ${i + 1}\n\n${walk(i)}`),
  ].join('\n\n')
}

mkdirSync(folder, { recursive: true })
TALKS.forEach((t, i) => writeFileSync(join(folder, `talk-${i + 1}.md`), `${full(t, i + 1)}\n`))
console.log(`${TALKS.length} talks in ${folder}`)
