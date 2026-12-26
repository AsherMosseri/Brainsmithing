// The keys that type an algebra answer on a keyboard, for tests and the
// browser tests. Test code only.

import { parse, WORD_ANSWERS, write, type Ex } from '../alg/expr.ts'

const KEY: Record<string, string> = { '∞': 'i', '−': '-', '×': '*', '·': '*', '≤': '<=', '≥': '>=', 'π': 'p' }
const all = (s: string) => [...(KEY[s] ?? s)]
const group = (x: Ex) => ['(', ...keys(x), ')']

function keys(x: Ex): string[] {
  switch (x.k) {
    case 'num': return [...x.s]
    case 'sym': return all(x.s)
    case 'mixed': return ['/', ...x.a, ' ', ...x.b, ' ', 'Home', ...x.w, 'End']
    case 'par': return group(x.x)
    case 'sum': return x.xs.flatMap((t, i) => [...(i || t.sign !== '+' ? all(t.sign) : []), ...(t.x.k === 'sum' ? group(t.x) : keys(t.x))])
    case 'prod': return x.xs.flatMap((t, i) => [...(i && x.ops[i - 1] ? all(x.ops[i - 1]) : []), ...(t.k === 'sum' || t.k === 'prod' || (t.k === 'frac' && i > 0) ? group(t) : keys(t))])
    // With nothing in front of the cursor to take, / opens an empty fraction: top, Space, bottom, Space.
    case 'frac': return ['/', ...keys(x.a), ' ', ...keys(x.b), ' ']
    // With letters in the exponent it's typed with its parentheses, and closing them leaves it.
    case 'pow': return x.x.k === 'trig' && x.e.k === 'num' ? [...x.x.f, '^', ...x.e.s, '(', ...keys(x.x.x), ')'] : [...(x.x.k === 'num' || x.x.k === 'sym' || x.x.k === 'par' ? keys(x.x) : group(x.x)), '^', ...(/[a-z]/.test(write(x.e)) && x.e.k !== 'sym' ? group(x.e) : [...keys(x.e), ' '])]
    case 'root': return ['s', ...keys(x.x), ' ']
    case 'abs': throw new Error('no key for |')
    case 'pair': return ['(', ...x.xs.flatMap((t, i) => [...(i ? [','] : []), ...keys(t)]), ')']
    case 'rel': return x.xs.flatMap((t, i) => [...(i ? all(x.ops[i - 1]) : []), ...keys(t)])
    // From one box to the next.
    case 'mat': return x.rows.flat().flatMap((t, i) => [...(i ? [' '] : []), ...keys(t)])
    // l opens a log with a place for its base, and l and n make ln.
    case 'log': return x.b.k === 'sym' && x.b.s === 'e' ? ['l', 'n', ...keys(x.x), ')'] : ['l', ...(x.b.k === 'num' && x.b.s === '10' ? [] : keys(x.b)), ' ', ...keys(x.x), ')']
    case 'span': return [x.shut[0] ? '[' : '(', ...keys(x.xs[0]), ',', ...keys(x.xs[1]), x.shut[1] ? ']' : ')']
    // Its name brings its parenthesis, and closing that leaves it.
    case 'trig': return [...x.f, '(', ...keys(x.x), ')']
    // From one part to the next.
    case 'vec': return x.xs.flatMap((t, i) => [...(i ? [' '] : []), ...keys(t)])
    case 'sigma': case 'deg': case 'sets': case 'not': case 'braces': case 'mod': case 'lim': case 'int': case 'deriv': case 'prime': throw new Error(`no key for ${x.k}`)
    case 'list': return x.xs.flatMap((t, i) => [...(i ? [x.sep !== 'or' ? ',' : t.k === 'span' || t.k === 'pair' ? 'u' : 'o'] : []), ...keys(t)])
  }
}
/** The keys on the app's own pad for an answer, or null for one of the word buttons. The pad has a key for ≤ and one for ≥, where a keyboard takes two, and one for ln. */
export const tapsFor = (answer: string): string[] | null =>
  named(keysFor(answer))?.reduce<string[]>((all, k) => (k === 'n' && all.at(-1) === 'l' && answer.includes('ln(') ? [...all.slice(0, -1), 'ln'] : k === '=' && (all.at(-1) === '<' || all.at(-1) === '>') ? [...all.slice(0, -1), all.at(-1) === '<' ? '≤' : '≥'] : [...all, k]), []) ?? null
const FNS = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot']
/** The pad has one key for a function, where a keyboard spells it, and its s could only be a root's. */
const named = (keys: string[] | null): string[] | null => {
  if (!keys || !FNS.some((f) => keys.join('').includes(f))) return keys
  const out: string[] = []
  for (let i = 0; i < keys.length; i++) { const f = keys.slice(i, i + 3).join(''); if (FNS.includes(f)) { out.push(f); i += 2 } else out.push(keys[i] === 's' ? '√' : keys[i]) }
  return out
}
/** Keyboard keys for an answer in the notation, or null for one of the word buttons. */
export const keysFor = (answer: string): string[] | null => (WORD_ANSWERS.has(answer) ? null : keys(parse(answer)))
