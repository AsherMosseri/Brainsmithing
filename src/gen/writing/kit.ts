// What a writing task is made of. A bank file is plain text:
//
//   @ late-bus|1|say|10-30|The late bus      key, length, kind, words asked for, title
//   ! real letter ask when s:1-2             what a check can look for (below)
//   to: Who it's for.
//   ask: What to write. More than one line makes more than one paragraph.
//   src: facts|What you can use              facts, a text, lines to join or a draft to fix
//   | A paragraph of it.
//   + Something to include
//   ~ The one idea the task teaches.
//   < Before
//   > After
//   ? A question the writer can answer by looking at their own page
//   = What sets the first example apart
//   . A paragraph of it.
//   ^ words from it :: why they work
//
// After "!": "real" is a message someone might really send, "letter" has a
// greeting and a name at the end, "ask", "when", "number", "thanks" and
// "sorry" are things it needs, "own" is a summary in the writer's own words,
// and "s:" how many sentences. docs/writing.md has the rules for writing one.

/** From a sentence or two up to about 300 words. */
export type Size = 1 | 2 | 3 | 4 | 5
export const SIZES: readonly Size[] = [1, 2, 3, 4, 5]
/** The kinds, each building on the ones before it. */
export const KINDS = ['say', 'join', 'cut', 'draw', 'how', 'sum', 'claim', 'other', 'compare', 'tell', 'note', 'pitch', 'fix'] as const
export type Kind = (typeof KINDS)[number]
export const NEEDS = ['ask', 'when', 'number', 'thanks', 'sorry'] as const
export type Need = (typeof NEEDS)[number]
const SOURCES = ['facts', 'text', 'lines', 'draft'] as const

export interface Source { kind: (typeof SOURCES)[number]; title: string; paras: string[] }
export interface Example { /** What sets it apart from the other one. */ way: string; paras: string[]; notes: { line: string; why: string }[] }
export interface Task {
  id: string; size: Size; kind: Kind; title: string
  /** Words asked for, from and to. */
  words: readonly [number, number]
  to: string; ask: string[]; sources: Source[]; include: string[]
  teach: { idea: string; before: string; after: string }
  /** Questions to ask yourself. */
  checks: string[]
  examples: Example[]
  /** A message someone might really send: made-up names are fine, and the screen says so. */
  real: boolean; letter: boolean; own: boolean
  needs: Need[]; sentences?: readonly [number, number]
}

/** "wr.2.note.two-more-days": its length and kind are in its name, so a day can be planned from the log alone. */
export const taskId = (size: Size, kind: Kind, key: string): string => `wr.${size}.${kind}.${key}`

const range = (s: string): [number, number] => { const [a, b = a] = s.split('-').map(Number); return [a, b] }
const oneOf = <T extends string>(all: readonly T[], x: string, where: string): T => {
  if (!(all as readonly string[]).includes(x)) throw new Error(`${where}: no such thing as “${x}”`)
  return x as T
}

function readTask(entry: string): Task {
  const [head, ...lines] = entry.trim().split('\n'), [key, size, kind, words, title] = head.split('|')
  if (!title || !/^[1-5]$/.test(size) || !/^\d+-\d+$/.test(words)) throw new Error(`not a task: ${head}`)
  const flags = new Set<string>(), sources: Source[] = [], examples: Example[] = [], ask: string[] = [], include: string[] = [], checks: string[] = []
  const teach = { idea: '', before: '', after: '' }
  let to = '', sentences: readonly [number, number] | undefined
  for (const l of lines) {
    const at = l.indexOf(' '), mark = l.slice(0, at), rest = l.slice(at + 1)
    switch (mark) {
      case '!': for (const f of rest.split(' ')) { if (f.startsWith('s:')) sentences = range(f.slice(2)); else flags.add(oneOf(['real', 'letter', 'own', ...NEEDS] as const, f, key)) } break
      case 'to:': to = rest; break
      case 'ask:': ask.push(rest); break
      case 'src:': { const [k, t] = rest.split('|'); sources.push({ kind: oneOf(SOURCES, k, key), title: t, paras: [] }); break }
      case '|': sources.at(-1)!.paras.push(rest); break
      case '+': include.push(rest); break
      case '~': teach.idea = rest; break
      case '<': teach.before = rest; break
      case '>': teach.after = rest; break
      case '?': checks.push(rest); break
      case '=': examples.push({ way: rest, paras: [], notes: [] }); break
      case '.': examples.at(-1)!.paras.push(rest); break
      case '^': { const [line, why] = rest.split(' :: '); if (!why) throw new Error(`${key}: a note with no reason: ${l}`); examples.at(-1)!.notes.push({ line, why }); break }
      default: throw new Error(`${key}: what is “${l}”?`)
    }
  }
  const k = oneOf(KINDS, kind, key), z = Number(size) as Size
  return {
    id: taskId(z, k, key), size: z, kind: k, title, words: range(words), to, ask, sources, include, teach, checks, examples,
    real: flags.has('real'), letter: flags.has('letter'), own: flags.has('own'), needs: NEEDS.filter((n) => flags.has(n)), ...(sentences ? { sentences } : {}),
  }
}
export const readTasks = (file: string): Task[] => file.trim().split(/^@ /m).slice(1).map(readTask)

/** Text to start from: a draft to fix, or sentences to join. */
export const startingText = (t: Task): string => t.sources.filter((s) => s.kind === 'draft' || s.kind === 'lines').map((s) => s.paras.join(s.kind === 'lines' ? ' ' : '\n\n')).join('\n\n')

/** How many words there are, as a word processor counts them: whatever has a letter or a figure in it, between spaces. A list's own numbers don't count. */
export const wordCount = (s: string): number => (s.replace(/^\s*(\d+[.)]|[-•*])\s+/gm, '').match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
/** The words asked for, said plainly. */
export const wordsAsked = ([a, b]: readonly [number, number]): string => `${a} to ${b} words`
