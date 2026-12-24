// Every line of algebra the generators can show is drawn by KaTeX without an
// error, in the fonts the app ships, and narrow enough for a small phone.

import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { EMPTY, press, texOf } from '../app/mathpad.ts'
import { hasMath } from '../gen/math/alg/expr.ts'
import '../gen/math/stories/load-now.ts'
import { GENERATORS, makeMath } from '../gen/math/index.ts'
import type { Tier } from '../gen/math/types.ts'
import { render } from './katex.ts'
import { drawn } from './drawn.ts'

interface Node { classes?: string[]; children?: Node[]; style?: Record<string, string>; text?: string; width?: number; italic?: number }
const tree = (tex: string) => (katex as unknown as { __renderToHTMLTree: (t: string, o: object) => Node }).__renderToHTMLTree(tex, { throwOnError: true, strict: 'error', trust: (c: { command: string }) => c.command === '\\htmlClass' })

/** Font classes KaTeX adds for lettering whose fonts are dropped from the build (vite-katex-fonts.ts). */
const DROPPED = /amsrm|mathbf|textbf|textit|mathit|mathcal|mathtt|mathsf|textsf|texttt|mathscr|mathfrak|textfrak|boldsymbol|mathbb/
const SIZES = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.44, 1.728, 2.074, 2.488]
const ems = (s?: string) => (s?.endsWith('em') ? Number(s.slice(0, -2)) : 0)

/** Roughly how wide a node is drawn, in ems: what's in it side by side, or the widest row of a stack. */
function wide(n: Node): number {
  const c = n.classes ?? [], kids = n.children ?? []
  if (n.text !== undefined && n.width !== undefined && n.text !== '') return n.width + (n.italic ?? 0)
  const size = c.map((x) => /^size(\d+)$/.exec(x)?.[1]).find(Boolean), from = c.map((x) => /^reset-size(\d+)$/.exec(x)?.[1]).find(Boolean)
  const k = size && from ? SIZES[Number(size) - 1] / SIZES[Number(from) - 1] : 1
  const inner = c.includes('vlist') || c.includes('vlist-t') ? Math.max(0, ...kids.map(wide)) : kids.reduce((s, x) => s + wide(x), 0)
  return (inner + (c.includes('mspace') || kids.length === 0 ? ems(n.style?.marginRight) : 0) + ems(n.style?.paddingLeft)) * k
}
const find = (n: Node, name: string): Node[] => [...(n.classes?.includes(name) ? [n] : []), ...(n.children ?? []).flatMap((x) => find(x, name))]
const fonts = (n: Node): string[] => [...(n.classes ?? []).filter((x) => DROPPED.test(x)), ...(n.children ?? []).flatMap(fonts)]

/** KaTeX breaks a line only between its .katex-base parts, so the widest one is what has to fit. */
const widest = (tex: string): number => Math.max(0, ...find(tree(tex), 'katex-base').map(wide))

describe('algebra on the page', () => {
  it('is drawn without an error, in the shipped fonts, and fits a 320 px screen', { timeout: 120_000 }, () => {
    const errs: string[] = [], over: [number, string][] = []
    const seen = new Set<string>()
    const look = (s: string, most: number, what: string) => {
      if (!hasMath(s) || seen.has(s)) return
      seen.add(s)
      for (const r of drawn(s)) {
        if (r.tex === undefined) continue
        try {
          const f = fonts(tree(r.tex)), w = widest(r.tex)
          if (f.length) errs.push(`${what}: ${f.join()} in ${s}`)
          if (w > most) over.push([w, `${what} ${w.toFixed(1)}: ${r.text}`])
        } catch (e) { errs.push(`${what}: ${String(e)} in ${s}`) }
      }
    }
    for (const g of GENERATORS) {
      look(g.when, 13, g.id); look(g.idea, 13, g.id)
      for (const tier of [1, 2, 3] as Tier[]) for (let seed = 0; seed < 120; seed++) {
        const p = makeMath(g, seed, tier)
        look(p.math ?? p.prompt, 8.9, `${g.id} prompt`)
        for (const x of g.steps(p)) look(x.text, 13, `${g.id} step`)
        for (const x of g.mistakes?.(p) ?? []) { look(x.note, 13, `${g.id} note`); look(`\`${x.text}\``, 13, `${g.id} mistake`) }
        if (p.answer.kind === 'math') look(`\`${p.answer.text}\``, 8.5, `${g.id} answer`)
      }
    }
    expect(errs.slice(0, 10)).toEqual([])
    expect(over.sort((a, b) => b[0] - a[0]).slice(0, 25).map((x) => x[1])).toEqual([])
    expect(seen.size).toBeGreaterThan(5000)
  })

  it('shows the cursor and an empty box in an answer being typed, and nothing of a command it shouldn’t run', () => {
    const e = ['7', 'power', '2', '+', 'fraction'].reduce((x, k) => press(x, k, 'x'), EMPTY), html = render(texOf(e), true)
    expect(html.match(/mx-box/g)).toHaveLength(2)
    expect(html.match(/mx-caret/g)).toHaveLength(1)
    expect(html).not.toContain('<math')
    expect(render('x^2')).toContain('<math')
    expect(render('\\href{https://example.com}{x}')).not.toContain('<a ')
  })
})
