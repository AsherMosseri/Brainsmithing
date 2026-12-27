// Small slips made in a working program, the kind a hand makes: a sign left
// out, a word misspelled, two lines swapped, a type changed. Real Java and the
// app's reader have to agree about every one of them.

import type { Rng } from '../../src/engine/rng.ts'
import { lex, type Tok } from '../../src/gen/java/lex.ts'

const SWAPS: Record<string, readonly string[]> = {
  '<': ['<=', '>', '=='], '<=': ['<', '>=', '='], '>': ['>=', '<'], '>=': ['>', '<='], '==': ['=', '!=', '<'], '!=': ['=='], '=': ['==', '+=', '-='], '+=': ['=', '-=', '+'], '-=': ['+=', '='],
  '+': ['-', '*', '+='], '-': ['+', '/'], '*': ['+', '/', '%'], '/': ['*', '%'], '%': ['/', '*'], '&&': ['||', '&'], '||': ['&&', '|'], '++': ['--', '+'], '--': ['++'], '!': ['', '-'], '.': [',', ''],
  int: ['double', 'String', 'char', 'long', 'boolean', 'Integer', 'Int', ''], double: ['int', 'float', 'Double', 'String', 'long', ''], String: ['string', 'int', 'char', 'Object'], boolean: ['int', 'Boolean', 'bool'], char: ['int', 'String'],
  void: ['int', '', 'double'], static: [''], public: ['private', '', 'protected'], private: ['public', ''], final: [''], this: ['super', ''], super: ['this'], return: ['', 'break'], new: [''], break: ['', 'continue'], continue: ['break'],
  extends: ['implements'], implements: ['extends'], abstract: [''], else: [''], while: ['if'], if: ['while'], true: ['false', '1'], false: ['true', '0'], null: ['0', '""'], case: ['default'], class: ['interface'], interface: ['class'], enum: ['class'],
  HashMap: ['Map', 'HashSet', 'Hashmap', 'ArrayList', ''], HashSet: ['Set', 'HashMap', 'ArrayList', 'List'], ArrayList: ['List', 'HashSet', 'Arraylist'], Integer: ['int', 'String', 'Double'],
  '->': ['=>', '-', '', '=', '.'], '(': ['[', ''], ')': [']', ''], '[': ['(', ''], ']': [')', ''], '{': [''], '}': [''],
  try: ['if', ''], catch: ['else', ''], finally: ['else', 'catch'], throw: ['throws', 'return', ''], throws: ['throw', ''], instanceof: ['=='],
}

/** One slip in the program, or null where the draw landed on nothing worth changing. `from` and `to` keep it inside the part a learner writes. */
export function mutate(src: string, r: Rng, from = 0, to = src.length): string | null {
  const toks = lex(src).filter((t) => t.k !== 'end' && t.pos >= from && t.end <= to)
  if (!toks.length) return null
  const put = (t: Tok, s: string) => src.slice(0, t.pos) + s + src.slice(t.end)
  const t = r.pick(toks), text = src.slice(t.pos, t.end)
  switch (r.int(0, 9)) {
    case 0: return put(t, '')
    case 1: return put(t, `${text} ${text}`)
    case 2: { const u = toks[toks.indexOf(t) + 1]; return u ? src.slice(0, t.pos) + src.slice(u.pos, u.end) + src.slice(t.end, u.pos) + text + src.slice(u.end) : null }
    case 3: { const ids = toks.filter((x) => x.k === 'id'); return ids.length ? put(r.pick(ids), src.slice(...((x) => [x.pos, x.end] as const)(r.pick(ids)))) : null }
    case 4: {
      const ids = toks.filter((x) => x.k === 'id' || x.k === 'kw')
      if (!ids.length) return null
      const x = r.pick(ids), s = x.v, k = r.int(0, s.length - 1)
      return put(x, r.pick([s.slice(0, k) + s.slice(k + 1), s[0] === s[0].toUpperCase() ? s[0].toLowerCase() + s.slice(1) : s[0].toUpperCase() + s.slice(1), `${s}s`]))
    }
    case 5: {
      const nums = toks.filter((x) => x.k === 'num' || x.k === 'str' || x.k === 'char')
      if (!nums.length) return null
      return put(r.pick(nums), r.pick(['0', '1', '-1', '2.5', '"a"', "'b'", 'null', 'true', '1.0f', '3L', '100000']))
    }
    case 6: {
      // Two whole lines change places.
      const lines = src.split('\n'), at = (p: number) => src.slice(0, p).split('\n').length - 1, a = at(from), b = at(to)
      if (b - a < 1) return null
      const i = r.int(a, b - 1);
      [lines[i], lines[i + 1]] = [lines[i + 1], lines[i]]
      return lines.join('\n')
    }
    default: {
      const some = toks.filter((x) => src.slice(x.pos, x.end) in SWAPS)
      if (!some.length) return null
      const x = r.pick(some)
      return put(x, r.pick(SWAPS[src.slice(x.pos, x.end)]))
    }
  }
}
