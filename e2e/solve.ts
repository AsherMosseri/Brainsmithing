// Answers to what a session asks, worked out from the words on screen, and how
// to give each one from the keyboard. No browser in here, so a unit test can try
// it on every generator (src/gen/math/check/solve.test.ts).

import { mathKey, PAD_EXTRAS, padKeys } from '../src/app/mathpad.ts'
import { moved, spotAt } from '../src/diagram/mark.ts'
import type { Markable } from '../src/diagram/types.ts'
import { solveMath } from '../src/gen/math/check/solve.ts'
import { keysFor, tapsFor } from '../src/gen/math/check/typing.ts'
import { allTasks, loadAllWriting } from '../src/gen/writing/writing.ts'

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const lowest = (a: number, b: number) => `${a / gcd(a, b)}/${b / gcd(a, b)}`

/** Strand C's prompts, from the words on screen. */
function solveDividing(p: string): string | number | null {
  const at = (re: RegExp) => re.exec(p)?.slice(1)
  const [a, b, c, d] = [...p.matchAll(/\d+(?=\/)|(?<=\/)\d+/g)].map((m) => Number(m[0]))
  let m: string[] | undefined
  if ((m = at(/^Is (\d+) divisible by (\d+)\?$/))) return Number(m[0]) % Number(m[1]) === 0 ? 'yes' : 'no'
  if (/^Which is bigger/.test(p)) return a * d > c * b ? `${a}/${b}` : `${c}/${d}`
  if ((m = at(/^\S+ ([+\-×÷]) \S+ as a fraction$/))) {
    if (m[0] === '×') return lowest(a * c, b * d)
    if (m[0] === '÷') return lowest(a * d, b * c)
    return lowest(m[0] === '+' ? a * d + c * b : a * d - c * b, b * d)
  }
  if ((m = at(/^([\d.]+)% as a fraction$/))) return lowest(Number(m[0]) * 10, 1000)
  if (/in lowest terms$/.test(p)) return lowest(a, b)
  if ((m = at(/cut off after (\d) places$/))) return Math.floor((a * 10 ** Number(m[0])) / b) / 10 ** Number(m[0])
  if (/as a percent$/.test(p)) return (100 * a) / b
  if ((m = at(/^(\d+)\/(\d+) (?:of (\d+) )?as a decimal$/)) || (m = at(/^(\d+)\/(\d+) of (\d+)$/))) return (Number(m[0]) * Number(m[2] ?? 1)) / Number(m[1])
  if ((m = at(/^(\d+) ÷ (\d+)(?: as a decimal)?$/))) return Number(m[0]) / Number(m[1])
  if ((m = at(/^(\d+)% (?:of|tip on) ([\d.]+)(?: as a decimal)?$/))) return (Number(m[0]) * Number(m[1])) / 100
  if ((m = at(/^(\d+) after (\d+)% and (\d+)% off both off the full price$/))) return (Number(m[0]) * (100 - Number(m[1]) - Number(m[2]))) / 100
  if ((m = at(/^(\d+) after (\d+)% off(?: then (\d+)% (off|tax))?$/))) return (Number(m[0]) * (100 - Number(m[1])) * (100 + (m[3] === 'tax' ? 1 : -1) * Number(m[2] ?? 0))) / 10_000
  if ((m = at(/^(\d+) plus (\d+)%$/))) return (Number(m[0]) * (100 + Number(m[1]))) / 100
  if ((m = at(/^(Up|Down) (\d+)% then (?:up|down) (\d+)%\./))) { const s = m[0] === 'Up' ? 1 : -1; return ((100 + s * Number(m[1])) * (100 - s * Number(m[2]))) / 100 }
  return null
}

/** A math or mental-math question's answer as keys, from its prompt and its picture's words; null for anything else (FTC items). */
export function solve(prompt: string, picture = ''): string | null {
  const math = solveMath(prompt, picture)
  if (math !== null) return math
  const p = prompt.replace(/−/g, '-').replace(/,/g, '').replace(/\$/g, '')
  const digitRoot = (n: number) => (n === 0 ? 0 : 1 + ((Math.abs(n) - 1) % 9))
  const check = /^Does (.+) = (\d+) pass the digit-sum check\?$/.exec(p)
  if (check) {
    const sum = check[1].split('+').reduce((a, x) => a + Number(x), 0)
    return digitRoot(sum) === digitRoot(Number(check[2])) ? 'yes' : 'no'
  }
  const change = /^Change from (\d+) for ([\d.]+)$/.exec(p)
  const dividing = solveDividing(p)
  let v: number
  if (typeof dividing === 'string') return dividing
  if (dividing !== null) v = dividing
  else if (change) v = Number(change[1]) - Number(change[2])
  else if (/^Double \d/.test(p)) v = 2 * Number(p.slice(7))
  else if (/^Half of \d/.test(p)) v = Number(p.slice(8)) / 2
  else if (/^[\d\s+\-×*/().]+$/.test(p)) v = Function(`return (${p.replace(/×/g, '*')})`)() as number
  else return null
  return String(Math.round(v * 10_000) / 10_000)
}

/** What the app keeps for a reload about the question on screen: its kind of answer, algebra's answer, the word a review or a spelling question asks for, a question's choices as they stand and the right one, a picture to mark, and what an answer to round comes to before it's rounded. */
export interface Kept { kind: string; text?: string; options?: string[]; board?: Markable; raw?: string }
/** Keys pressed one by one, or the button to click. */
export type Giving = { keys: string[] } | { button: RegExp }

/** The arrow keys that put the mark on an answer. The first press starts from 0, or the origin. */
function arrowsTo(board: Markable, answer: string): string[] {
  const to = spotAt(board, answer)
  if (!to) throw new Error(`no place for ${answer}`)
  const from = moved(board, null, 0, 0), x = to.x - from.x, y = to.y - from.y
  const keys = [...Array<string>(Math.abs(x)).fill(x > 0 ? 'ArrowRight' : 'ArrowLeft'), ...Array<string>(Math.abs(y)).fill(y > 0 ? 'ArrowUp' : 'ArrowDown')]
  if (keys.length) return keys
  // Already there, but nothing is marked until a key is pressed: one step away and back, on the side with room.
  return moved(board, from, 1, 0).x === from.x ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
}

/** How to give an answer to a question of the kind on screen. */
export function giving(answer: string, kept: Kept | null = null): Giving {
  if (answer === 'yes' || answer === 'no') return { button: answer === 'yes' ? /^Yes/ : /^No/ }
  if (kept?.options) {
    const at = kept.options.indexOf(answer)
    if (at < 0) throw new Error(`no choice says ${answer}`)
    return { keys: [String(at + 1)] }
  }
  if (kept?.board) return { keys: arrowsTo(kept.board, answer) }
  if (kept?.kind !== 'math') return { keys: [...answer] }
  const keys = keysFor(answer)
  return keys ? { keys } : { button: new RegExp(`^${answer}$`, 'i') }
}

/** The pad's name for each key, by what the key does; a letter's name is itself. */
const NAMES = new Map([[], ...Object.values(PAD_EXTRAS)].map((extras) => padKeys('xy', extras)).flatMap((p) => [...p.keys, ...p.more]).map((k) => [k.key, k.name]))
/** The names of the pad's own keys that give an algebra answer, in order; null for one of the word buttons. */
export function padTaps(answer: string): string[] | null {
  const letters = answer.replace(/ or |[^a-z]/g, '')
  return tapsFor(answer)?.map((k) => { const key = mathKey(k, letters) ?? k; return key === 'out' ? 'Move right' : key === 'π' ? 'Pi' : NAMES.get(key) ?? key }) ?? null
}

/** The right answer. An algebra prompt can test an answer but not give one, and a question about a word, a sentence, a spelling, a fact or a passage is a matter of reading or knowing, so those come from what the app keeps. Null for FTC items. */
export const rightAnswer = (prompt: string, picture: string, kept: Kept | null): string | null =>
  kept?.kind === 'math' || kept?.kind === 'choice' || kept?.kind === 'word' || kept?.kind === 'spell' ? kept.text! : solve(prompt, picture)

/** Something to write for the task with this title: one of its own examples, as it would be typed. */
export async function pieceFor(title: string): Promise<string> {
  await loadAllWriting()
  const task = allTasks().find((t) => t.title === title)
  if (!task) throw new Error(`no writing task called ${title}`)
  return task.examples[0].paras.join('\n\n')
}
