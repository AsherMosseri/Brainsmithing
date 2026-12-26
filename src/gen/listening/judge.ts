// Judges what was typed by ear against what the voice said. Hearing is what
// counts: capitals, marks and accents don't, nor does another spelling of the
// same sound, and a number may be digits or words. What's written differently
// is shown. docs/listening.md has the whole table.

import type { Diff, Verdict } from '../../subjects/lessons/catalog.ts'
import type { Problem } from './kit.ts'
import { bare, plain, TONGUES, toks, waysToRead, wordsOn, type Lang, type Tok, type Tongue } from './tongues.ts'

/** What kind of slip it was. */
export type Slip = 'joined' | 'small' | 'ending' | 'number' | 'word'
/** `cut`: the same, with a vowel more or a small word less where two words meet. `close`: another word that sounds nearly the same. */
type Fit = 'same' | 'accent' | 'spelling' | 'ask' | 'cut' | 'close'
/** What was typed beside what was said. */
export interface Heard {
  diff: Diff
  /** Each slip, with the words of the line it was in, or what was typed where nothing should be. */
  slips: { kind: Slip; at: string }[]
  /** Heard right and written another way: how it's written. */
  written: string[]
  /** A word that's another one without its accent, or its double letter: as typed. */
  ask: string | null
  /** Another word that sounds nearly the same, its weight on another beat: as typed. */
  close: string | null
  /** All the sounds are there, and the words end somewhere else. */
  split: boolean
  /** The only thing off is a letter of a word that isn't one: as typed. */
  typo: string | null
}

const marked = (s: string): boolean => /[áéíóú]/.test(s)
/** Two numbers: the same digits, and the same said. Bills and coins stand apart, and only digits may count up to what was said as minutes to. */
function numbers(typed: Tok, said: Tok): Fit | null {
  if (typed.k !== said.k || (said.coins && !typed.apart) || (typed.coins && !said.apart)) return null
  // The lessons are written in words, so what's in digits there is a way that's only taken in digits.
  if (said.digits ? !typed.digits : typed.way !== said.way && !typed.digits) return null
  return typed.loose ? 'cut' : typed.odd ? 'spelling' : 'same'
}
/** Whether two words were heard the same, and how they differ on paper. */
function fit(typed: Tok, said: Tok, T: Tongue): Fit | null {
  if (typed.num && said.num) return numbers(typed, said)
  if (typed.num || said.num) {
    // 1 for a or an, and sette for sete.
    if (typed.digits) return typed.k === '1' && /^un[oa]?$/.test(said.k) ? 'spelling' : null
    const a = typed.as ?? typed.k, b = said.as ?? said.k
    return T.pairs.has(bare(a)) && T.pairs.has(bare(b)) && T.sound(a) === T.sound(b) ? 'ask' : null
  }
  if (typed.k === said.k) return typed.odd ? 'spelling' : 'same'
  const t = bare(typed.k), s = bare(said.k)
  if (t === s) {
    if (!T.pairs.has(t) || T.lang === 'it') return 'accent'
    // Without its accent it's asked about. With one that isn't there, another word was heard.
    return typed.k === t ? 'ask' : null
  }
  // Mezza ora is as good as mezz’ora.
  if (said.cut && s === 'mezz' && t === 'mezza') return 'same'
  if (said.cut && /^[aeiou]$/.test(t.slice(s.length)) && t.startsWith(s)) return 'cut'
  if (T.sound(typed.k) !== T.sound(said.k)) return null
  if (T.lang === 'it') return T.pairs.has(t) ? 'ask' : 'spelling'
  if (T.close.has(typed.k) && T.close.has(said.k) && marked(typed.k) !== marked(said.k)) return 'close'
  // Spelled some other way, the accent matters as much: yego for llegó.
  return !T.pairs.has(s) || marked(typed.k) === marked(said.k) ? 'spelling' : marked(said.k) ? 'ask' : null
}
/** Letters to change, put in or take out; two side by side the wrong way round count once. */
export function apart(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}
/** Only an h or an i after c or g is off, in Italian: giaccio for ghiaccio. That’s another sound, and no slip of the finger. */
const hardSoft = (a: string, b: string, T: Tongue): boolean => { const [x, y] = [a, b].map((w) => w.replace(/(?<=[cg])h?(?:i(?=[aeou]))?/g, '')); return T.lang === 'it' && x === y }
/** One word on another: nothing when they fit, less for two that are alike, so an ending that's off stands beside its own word. */
const cost = (a: Tok, b: Tok, T: Tongue): number => (fit(a, b, T) ? 0 : Boolean(a.num) !== Boolean(b.num) ? 1.9 : 0.7 + 1.1 * Math.min(1, apart(bare(a.k), bare(b.k)) / Math.max(a.k.length, b.k.length)))

type Step = readonly [Tok | null, Tok | null]
function align(typed: readonly Tok[], said: readonly Tok[], T: Tongue): { steps: Step[]; off: number } {
  const n = typed.length, m = said.length, d = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n; i >= 0; i--) for (let j = m; j >= 0; j--) {
    if (i === n) d[i][j] = m - j
    else if (j === m) d[i][j] = n - i
    else d[i][j] = Math.min(d[i + 1][j + 1] + cost(typed[i], said[j], T), d[i + 1][j] + 1, d[i][j + 1] + 1)
  }
  const steps: Step[] = []
  for (let i = 0, j = 0; i < n || j < m;) {
    if (i < n && j < m && Math.abs(d[i][j] - d[i + 1][j + 1] - cost(typed[i], said[j], T)) < 1e-9) steps.push([typed[i++], said[j++]])
    else if (j < m && Math.abs(d[i][j] - d[i][j + 1] - 1) < 1e-9) steps.push([null, said[j++]])
    else steps.push([typed[i++], null])
  }
  return { steps, off: d[0][0] }
}

const run = (ts: readonly (Tok | null)[], T: Tongue): string => T.sound(ts.map((t) => t?.k ?? '').join(''))
/** Where one word ends in l and the next starts with one it's one l, and not the ll of llave. */
const runL = (ts: readonly (Tok | null)[], T: Tongue): string => T.sound(ts.map((t) => t?.k ?? '').join(' ').replace(/l l(?!l)/g, 'l').replace(/ /g, ''))
/** The same with a letter that's said once where two words meet written once: va a ir and va ir. */
const once = (s: string): string => s.replace(/(.)\1+/g, '$1')
/** The same word with another end: hablaba and hablará, amico and amici. */
function endingOff(a: string, b: string): boolean {
  const x = bare(a), y = bare(b)
  let same = 0
  while (same < x.length && x[same] === y[same]) same++
  const rest = [x.length - same, y.length - same]
  return same >= 2 && Math.max(...rest) <= 5 && (same > Math.max(...rest) || Math.min(...rest) <= 1)
}

/** What was typed, beside one way of writing what was said. */
function compare(line: string, said: string, T: Tongue, known: ReadonlySet<string>): Heard & { off: number } {
  const typedWords = wordsOn(line), saidWords = wordsOn(said), { steps, off } = align(toks(line, T), toks(said, T), T)
  const typedOff = typedWords.map(() => false), saidOff = saidWords.map(() => false), slips: Heard['slips'] = [], written: string[] = []
  const at = (t: Tok) => saidWords.slice(t.from, t.to + 1).join(' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  const mark = (flags: boolean[], t: Tok | null) => { if (t) for (let i = t.from; i <= t.to; i++) flags[i] = true }
  let ask: string | null = null, close: string | null = null, split = true, typo: string | null = null, typos = 0
  for (let i = 0; i < steps.length;) {
    const [a, b] = steps[i], f = a && b ? fit(a, b, T) : null
    if (f === 'cut' || f === 'close') {
      mark(typedOff, a); mark(saidOff, b); slips.push({ kind: f === 'cut' ? 'joined' : 'word', at: at(b!) }); i++
      if (f === 'close') { close ??= a!.k; split = false }
      continue
    }
    if (f) { if (f === 'ask') ask ??= a!.k; else if (f !== 'same') written.push(at(b!)); i++; continue }
    let end = i
    while (end < steps.length && !(steps[end][0] && steps[end][1] && fit(steps[end][0]!, steps[end][1]!, T))) end++
    const block = steps.slice(i, end)
    // A word that's all there can stand beside the ones that ran together: its neighbors are looked at too.
    const wide = steps.slice(Math.max(0, i - 1), Math.min(steps.length, end + 1)), ts = block.map((x) => x[0]), ss = block.map((x) => x[1])
    i = end
    const same = (x: readonly (Tok | null)[], y: readonly (Tok | null)[]) => once(run(x, T)) === once(run(y, T)) || (T.lang === 'es' && once(runL(x, T)) === once(runL(y, T)))
    const heard = ts.some(Boolean) && ss.some(Boolean) && run(ts, T) === run(ss, T)
    // l'acqua typed as one word is only spelling.
    if (heard && T.lang === 'it' && ss.some((x) => x && /['’]/.test(saidWords[x.from]))) { written.push(...new Set(ss.filter((x) => x !== null).map(at))); continue }
    for (const x of ts) mark(typedOff, x)
    for (const x of ss) mark(saidOff, x)
    // Only the letters matter here: a number, or the same word with its weight moved, is another matter.
    const runs = !block.some(([t, s]) => t?.num || s?.num || (t && s && (bare(t.k) === bare(s.k) || T.sound(t.k) === T.sound(s.k)))) && same(wide.map((x) => x[0]), wide.map((x) => x[1]))
    if (runs) { slips.push({ kind: 'joined', at: [...new Set((heard ? ss : wide.map((x) => x[1])).filter((x) => x !== null).map(at))].join(' ') }); continue }
    split = false
    for (const [t, s] of block) {
      const small = (x: Tok) => T.small.has(bare(x.k)) || T.small.has(x.k)
      const kind: Slip = (t ?? s)!.num || s?.num ? 'number' : !s ? small(t!) ? 'small' : 'word' : small(s) ? 'small' : t && !small(t) && endingOff(t.k, s.k) ? 'ending' : 'word'
      slips.push({ kind, at: s ? at(s) : t!.k })
      if (t && s && !t.num && !s.num && s.k.length >= 5 && !known.has(bare(t.k)) && apart(bare(t.k), bare(s.k)) === 1 && bare(t.k).slice(-2) === bare(s.k).slice(-2) && !hardSoft(bare(t.k), bare(s.k), T)) { typo ??= t.k; typos++ }
    }
  }
  return {
    off, slips, written: [...new Set(written)], ask, close: slips.length === 1 ? close : null, split: slips.length > 0 && split, typo: typos === 1 && slips.length === 1 ? typo : null,
    diff: { typed: typedWords.map((w, i) => [w, typedOff[i]]), right: saidWords.map((w, i) => [w, saidOff[i]]) },
  }
}

/** Every way the gap may be typed along with words that stand beside it, up to the whole line. */
function framed(cut: readonly string[], key: string): string[] {
  const l = wordsOn(cut[0]), r = wordsOn(cut[2]), glue = /\S$/.test(cut[0]) && /^[\p{L}\p{N}]/u.test(key)
  return Array.from({ length: l.length + 1 }, (_, i) => Array.from({ length: r.length + 1 }, (_, j) => `${l.slice(i).join(' ')}${glue && i < l.length ? '' : ' '}${key} ${r.slice(0, j).join(' ')}`.trim())).flat()
}

/** What was typed beside what was said, in whichever way of writing it comes nearest. */
export function listen(p: Problem, typed: string, lang: Lang, known: ReadonlySet<string>): Heard {
  const T = TONGUES[lang], keys = [p.key, ...p.also], ways = waysToRead(typed, T)
  const over = (all: readonly string[]) => ways.flatMap((w) => all.map((k) => compare(w, k, T, known))).reduce((a, b) => (b.off < a.off ? b : a))
  const plainly = over(keys)
  if (p.kind !== 'gap' || plainly.off === 0) return plainly
  // The gap with the words around it is the gap.
  const more = over(keys.flatMap((k) => framed(p.cut, k)))
  return more.off === 0 || (more.slips.length > 0 && more.off < plainly.off - 0.9) ? more : plainly
}

const ASKED: Readonly<Record<Lang, (w: string, own: boolean) => string>> = {
  es: (w, own) => !own ? `Hear \`${w}\` again: which part is strong? If the mark belongs there, write it.` : `\`${w}\` is a word of its own, and so is one spelled like it with a mark on it. Hear it again: which part is strong? If the mark belongs there, write it.`,
  it: (w) => `\`${w}\` is a word of its own, and so is the one with one letter doubled, or not. The sentence settles which.`,
}
/** Said after a first miss, so nothing in it gives a word away. */
const SAYS: Readonly<Record<Slip, string>> = { joined: 'Two words ran together somewhere.', small: 'A small word is off or missing.', ending: 'An ending is off.', number: 'A number is off.', word: 'A word is off or missing.' }

export function judge(p: Problem, a: { typed: string; pick?: number }, lang: Lang, known: ReadonlySet<string>): Verdict {
  if (p.options.length) return p.options[a.pick ?? -1]?.right ? { v: 'right', printed: [] } : { v: 'miss', say: [] }
  const h = listen(p, a.typed, lang, known)
  if (h.slips.length === 0) {
    if (h.ask) return { v: 'form', say: [ASKED[lang](h.ask, TONGUES[lang].pairs.has(bare(h.ask)))] }
    return { v: 'right', printed: h.written.length ? [`Heard right. It’s written ${h.written.map((w) => `\`${w}\``).join(', ')}.`] : [] }
  }
  if (h.close) return { v: 'slip', say: [`\`${h.close}\` sounds close, and it’s another word. Hear it again: which part is strong?`], diff: h.diff }
  if (h.split) return { v: 'slip', say: ['All the sounds are there. A word ends somewhere else, or a small one is hiding where two others meet.'], diff: h.diff }
  if (h.typo) return { v: 'slip', say: [`Check the spelling of \`${h.typo}\`.`], diff: h.diff }
  return { v: 'miss', say: [...new Set(h.slips.map((x) => SAYS[x.kind]))], diff: h.diff }
}
/** Whether anything to judge has been typed. */
export const anything = (s: string): boolean => /[\p{L}\p{N}]/u.test(plain(s))
