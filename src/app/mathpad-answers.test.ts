// Every algebra answer the generators can ask for can be typed, on a keyboard
// and with the pad's own keys alone, and is judged right.

import { describe, expect, it } from 'vitest'
import { padTaps } from '../../e2e/solve.ts'
import { judge } from '../gen/math/alg/judge.ts'
import { WORD_ANSWERS } from '../gen/math/alg/expr.ts'
import { keysFor, tapsFor } from '../gen/math/check/typing.ts'
import { GENERATORS, makeMath } from '../gen/math/index.ts'
import '../gen/math/stories/load-now.ts'
import type { Tier } from '../gen/math/types.ts'
import { complete, inFraction, mathKey, PAD_EXTRAS, padKeys, press, startFor, textOf, type Entry, type MathKey } from './mathpad.ts'
import { actionFor } from './shortcuts.ts'

const body = { tagName: 'BODY', getAttribute: () => null, hasAttribute: () => false }

describe('every algebra answer', () => {
  it('can be typed on a keyboard and on the pad', { timeout: 120_000 }, () => {
    const errs: string[] = [], seen = new Set<string>()
    for (const g of GENERATORS) for (const tier of [1, 2, 3] as Tier[]) for (let seed = 0; seed < 300; seed++) {
      const a = makeMath(g, seed, tier).answer
      if (a.kind !== 'math' || WORD_ANSWERS.has(a.text) || seen.has(a.form + a.text)) continue
      seen.add(a.form + a.text)
      const keys = keysFor(a.text)!
      let e: Entry = startFor(a)
      for (const key of keys) {
        const act = actionFor({ key, target: body }, { single: true, input: { letters: a.letters, inFraction: inFraction(e) } })
        if (act?.do !== 'math') { errs.push(`${g.id}: ${key} in ${a.text} isn't typing`); break }
        e = press(e, act.key, a.letters)
      }
      if (!complete(e) || judge(a, textOf(e)) !== 'right') errs.push(`${g.id}: typed ${textOf(e)} for ${a.text}`)
      // On the pad: → leaves a box as Space does, and ≤ is one key.
      const pad = padKeys(a.letters, PAD_EXTRAS[a.form] ?? []), there = new Set([...pad.more, ...pad.keys].map((k) => k.key))
      let p: Entry = startFor(a)
      keys.map((k) => mathKey(k, a.letters)!).forEach((k, i, all) => {
        if (k === '=' && (all[i - 1] === '<' || all[i - 1] === '>')) return
        const tap: MathKey = k === 'out' ? 'right' : (k === '<' || k === '>') && all[i + 1] === '=' ? (k === '<' ? '≤' : '≥') : k
        if (!there.has(tap)) errs.push(`${g.id}: no ${tap} key for ${a.text}`)
        p = press(p, tap, a.letters)
      })
      // The browser tests tap these.
      for (const k of tapsFor(a.text)!) { const tap = mathKey(k, a.letters) ?? k; if (!there.has(tap === 'out' ? 'right' : tap)) errs.push(`${g.id}: a tap on ${tap} for ${a.text}`) }
      const named = new Set([...pad.more, ...pad.keys].map((k) => k.name))
      for (const name of padTaps(a.text)!) if (!named.has(name)) errs.push(`${g.id}: a key called ${name} for ${a.text}`)
      if (textOf(p) !== textOf(e)) errs.push(`${g.id}: the pad gave ${textOf(p)} for ${a.text}`)
    }
    expect(errs.slice(0, 12)).toEqual([])
    expect(seen.size).toBeGreaterThan(3000)
  })
})
