// The science lessons' scenes as a phone draws them. No browser: the markup, the
// lengths that have to fit in 262 px (a 320 px phone less its margins and the
// box's own), and where a chart puts its words.

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { picture } from '../../diagram/draw.ts'
import { overlap, SMALL, textBox, textWidth, WIDTH } from '../../diagram/sketch.ts'
import { BIOLOGY } from '../../gen/biology/index.ts'
import { drawn, LIFE, prune, tips, type Tree } from '../../gen/biology/kit.ts'
import { CHEMISTRY } from '../../gen/chemistry/index.ts'
import { COMPUTERS } from '../../gen/computers/index.ts'
import { MONEY } from '../../gen/money/index.ts'
import { PHYSICS } from '../../gen/physics/index.ts'
import type { Scene } from '../../gen/plain/kit.ts'
import { kindsOf, type Bank } from '../../gen/plain/problem.ts'
import { THINKING } from '../../gen/thinking/index.ts'
import { held, linedUp, lineSaid, treeSaid } from './lines.ts'
import { SceneView } from './Scene.tsx'

const TIMES = 40
/** Every scene a bank shows: each example, each written question, and each made one 40 times. */
const scenes = (bank: Bank): { of: string; scene: Scene }[] => bank.skills.flatMap((s) => [
  { of: s.id, scene: s.example.scene },
  ...kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * TIMES }, (_, i) => ({ of: s.id, scene: bank.problem(s.id, k, i).scene }))),
])
const SCIENCE = [BIOLOGY, CHEMISTRY, PHYSICS].flatMap(scenes), OLDER = [MONEY, THINKING, COMPUTERS].flatMap(scenes)
const draw = (x: { of: string; scene: Scene }) => renderToStaticMarkup(<SceneView {...x} label="It" />)
/** 15.2 px letters, 0.6 of that wide in a fixed-width face, a hair more in some. */
const ACROSS = Math.floor(262 / (15.2 * 0.62))

describe('a tree of living things', () => {
  it('is told fork by fork, as it’s drawn', () => {
    expect(treeSaid(['┌───── Lizard', '┤', '│  ┌── Crocodile', '└──┤', '   └── Chicken'])).toBe('A tree, from its oldest fork on. Fork 1 leads to Lizard and to fork 2. Fork 2 leads to Crocodile and to Chicken.')
  })
  it('told, is the tree it was drawn from', () => {
    const names = tips(LIFE)
    for (let i = 0; i < 200; i++) {
      const t = prune(LIFE, new Set(names.filter((_, n) => (i * 7919 + 12_345) >> n & 1 || n % 5 === i % 5)))
      if (!t || typeof t === 'string') continue
      const forks = new Map([...treeSaid(drawn(t)).matchAll(/Fork (\d+) leads to (.+?) and to (.+?)\./g)].map((m) => [`fork ${m[1]}`, [m[2], m[3]]]))
      const back = (x: string): Tree => { const two = forks.get(x); return two ? [back(two[0]), back(two[1])] : x }
      expect(back('fork 1')).toEqual(t)
    }
  })
  it('is one picture, with its lines touching and never wrapped', () => {
    const trees = SCIENCE.filter((x) => x.scene.code?.some((l) => /[┌┤└]/.test(l)))
    expect(trees.length).toBeGreaterThan(20)
    for (const x of trees) expect(draw(x)).toMatch(/<pre class="pn-pre pn-set pn-tree" role="img" aria-label="A tree, from its oldest fork on\. Fork 1 leads to /)
  })
})

describe('lines of letters and formulas', () => {
  it('are said a letter at a time, or with the arrow as a word, and the rest as they stand', () => {
    expect(lineSaid('GCT AAT GTG')).toBe('G C T, A A T, G T G')
    expect(lineSaid('before  AUGCAU')).toBe('before: A U G C A U')
    expect(lineSaid('6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂')).toBe('6 CO2 + 6 H2O + light gives C6H12O6 + 6 O2')
    for (const l of ['A T G C C A G T', 'THE CAT ATE THE RAT', 'Li Be B  C  N  O  F  Ne']) expect(lineSaid(l)).toBe(l)
  })
  it('keep a count with its formula, and leave everything else alone', () => {
    expect(held('4 Fe + 3 O₂ → 2 Fe₂O₃, and 2 (OH)⁻')).toBe('4\u00a0Fe + 3\u00a0O₂ → 2\u00a0Fe₂O₃, and 2\u00a0(OH)⁻')
    for (const s of ['1 Carbon and H₂O', '3 molecules of CO₂', 'at 5 PM', '2 Fe']) expect(held(s)).toBe(s)
  })
  it('show every line, and are heard once', () => {
    for (const x of SCIENCE) if (x.scene.code && !x.scene.code.some((l) => l.includes('┤'))) {
      const html = draw(x), lines = html.split('<span class="pn-line">').slice(1)
      expect(lines, x.of).toHaveLength(x.scene.code.length)
      lines.forEach((l, i) => {
        const [, seen, said] = /^<span aria-hidden="true">(.*?)<\/span><span class="visually-hidden">(.*?)<\/span>/.exec(l) ?? [null, l.replace(/<.*/s, ''), null]
        expect(seen.replaceAll('\u00a0', ' ')).toBe(x.scene.code![i]); if (said !== null) expect(said).toBe(lineSaid(x.scene.code![i]))
      })
    }
  })
  it('fit the narrowest phone where their places matter, and can wrap where they don’t', () => {
    let set = 0
    for (const { of, scene: { code } } of SCIENCE) if (code) {
      const up = linedUp(code)
      if (up) set++
      for (const l of code) expect(up ? [...l].length : Math.max(...held(l).split(' ').map((w) => [...w].length)), `${of}: ${l}`).toBeLessThanOrEqual(ACROSS)
    }
    expect(set).toBeGreaterThan(50)
  })
})

describe('a table', () => {
  it('has four columns at most, a cell for each head, and no word too long for a quarter of a phone where there are four', () => {
    for (const { of, scene: { rows } } of SCIENCE) if (rows) {
      expect(rows[0].length, of).toBeLessThanOrEqual(4)
      for (const r of rows) expect(r, of).toHaveLength(rows[0].length)
      // About 7 px a letter at the size it has there, and 8 px of padding a column.
      if (rows[0].length > 2) expect(rows[0].reduce((n, _, c) => n + 8 + 7 * Math.max(...rows.flatMap((r) => r[c].split(/[\s-]+/)).map((w) => w.length)), 0), `${of}: ${rows[0].join()}`).toBeLessThanOrEqual(286)
    }
  })
})

describe('a chart', () => {
  it('has every word inside it at a phone’s width, none on another, and says what it shows', () => {
    const charts = SCIENCE.filter((x) => x.scene.chart)
    expect(charts.length).toBeGreaterThan(20)
    for (const x of charts) {
      const p = picture(x.scene.chart!), boxes = p.marks.flatMap((m) => (m.t === 'text' ? [{ ...textBox(m), text: m.text }] : []))
      expect(p.w).toBeLessThanOrEqual(WIDTH); expect(p.h).toBeGreaterThan(140); expect(boxes.length).toBeGreaterThan(4)
      for (const [i, b] of boxes.entries()) {
        expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= p.w && b.y1 <= p.h, `“${b.text}” is outside`).toBe(true)
        for (const a of boxes.slice(0, i)) expect(overlap(a, b), `“${a.text}” and “${b.text}” touch`).toBe(false)
      }
      expect(draw(x)).toMatch(/<div class="figure"><svg class="diagram"[^>]*role="img" aria-label="A line graph: /)
    }
  })
})

it('Money, Clear thinking and How computers work are drawn as they were', () => {
  for (const x of OLDER) {
    const html = draw(x)
    expect(html, x.of).not.toMatch(/pn-(set|tree|line|snug)|visually-hidden|\u00a0/)
    // A title that fits is on one line, as before.
    if (x.scene.chart?.kind === 'chart') expect(textWidth(x.scene.chart.title, SMALL), x.of).toBeLessThanOrEqual(WIDTH)
    if (x.scene.code) expect(html).toContain(renderToStaticMarkup(<pre className="pn-pre">{x.scene.code.join('\n')}</pre>))
  }
})
