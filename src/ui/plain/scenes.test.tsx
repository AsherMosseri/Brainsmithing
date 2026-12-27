// The scenes of the sciences, of the subjects about people, of Geography,
// History, Engineering, and Earth and space, and of SAT, Italian and Spanish reading, as a phone draws them. No browser: the markup, the lengths that have to
// fit in 262 px (a 320 px phone less its margins and the box's own), and where a
// chart puts its words.

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { picture } from '../../diagram/draw.ts'
import { overlap, SMALL, textBox, textWidth, WIDTH } from '../../diagram/sketch.ts'
import { BIOLOGY } from '../../gen/biology/index.ts'
import { drawn, LIFE, prune, tips, type Tree } from '../../gen/biology/kit.ts'
import { BUSINESS } from '../../gen/business/index.ts'
import { CHEMISTRY } from '../../gen/chemistry/index.ts'
import { COMPUTERS } from '../../gen/computers/index.ts'
import { EARTH_SPACE } from '../../gen/earth/index.ts'
import { earthSaid } from '../../gen/earth/said.ts'
import { ENGINEERING } from '../../gen/engineering/index.ts'
import { EXAM } from '../../gen/exam/index.ts'
import { GEOGRAPHY } from '../../gen/geography/index.ts'
import { HISTORY } from '../../gen/history/index.ts'
import { ITALIAN } from '../../gen/italian/index.ts'
import { LECTURA } from '../../gen/lectura/index.ts'
import { MAPS } from '../../gen/maps/index.ts'
import { MONEY } from '../../gen/money/index.ts'
import { PHYSICS } from '../../gen/physics/index.ts'
import type { Scene } from '../../gen/plain/kit.ts'
import { kindsOf, type Bank } from '../../gen/plain/problem.ts'
import { SAT } from '../../gen/sat/index.ts'
import { SKILLS } from '../../gen/skills/index.ts'
import { SPEAKING } from '../../gen/speaking/index.ts'
import { THINKING } from '../../gen/thinking/index.ts'
import { held, linedUp, lineSaid, mapSaid, treeSaid } from './lines.ts'
import { ITALIAN_TONGUE } from '../italian/tongue.ts'
import { LECTURA_TONGUE } from '../lectura/tongue.ts'
import { SceneView } from './Scene.tsx'
import { Tongues } from './tongue.ts'

const TIMES = 40
/** Every scene a bank shows: each example, each written question, and each made one 40 times. */
const scenes = (bank: Bank): { of: string; scene: Scene }[] => bank.skills.flatMap((s) => [
  { of: s.id, scene: s.example.scene },
  ...kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * TIMES }, (_, i) => ({ of: s.id, scene: bank.problem(s.id, k, i).scene }))),
])
const SCIENCE = [BIOLOGY, CHEMISTRY, PHYSICS].flatMap(scenes), PEOPLE = [BUSINESS, SKILLS, SPEAKING].flatMap(scenes), WORLD = [GEOGRAPHY, HISTORY, ENGINEERING].flatMap(scenes), LANGS = [SAT, EXAM, ITALIAN, LECTURA].flatMap(scenes), ATLAS = scenes(MAPS), EARTH = scenes(EARTH_SPACE), OLDER = [MONEY, THINKING, COMPUTERS].flatMap(scenes)
const draw = (x: { of: string; scene: Scene }) => renderToStaticMarkup(<Tongues.Provider value={x.of.startsWith('it.') ? ITALIAN_TONGUE : x.of.startsWith('es.r.') ? LECTURA_TONGUE : null}><SceneView {...x} label="It" /></Tongues.Provider>)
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

describe('a map of districts', () => {
  it('is said a row at a time, by its number, and shown as it stands', () => {
    expect(mapSaid(['P P Q', 'Q P Q'])).toEqual(['Row 1: P, P, Q.', 'Row 2: Q, P, Q.'])
    const maps = WORLD.filter((x) => x.scene.code)
    expect(maps.length).toBeGreaterThan(50); expect(new Set(maps.map((x) => x.of))).toEqual(new Set(['geo.districts']))
    for (const x of maps) {
      const code = x.scene.code!, wide = code[0].length
      for (const l of code) { expect(l).toMatch(/^[PQ]( [PQ])+$/); expect(l).toHaveLength(wide) }
      expect(wide).toBeLessThanOrEqual(ACROSS)
      expect(draw(x)).toContain(`<pre class="pn-pre">${code.map((l, i) => `<span class="pn-line"><span aria-hidden="true">${l}</span><span class="visually-hidden">${mapSaid(code)[i]}</span></span>`).join('')}</pre>`)
    }
  })
})

describe('a cliff in layers, and a map of air pressure', () => {
  it('are the only lines in Earth and space, each said a row at a time, shown as they stand and never wrapped', () => {
    const drawn = EARTH.filter((x) => x.scene.code)
    expect(drawn.length).toBeGreaterThan(100); expect(new Set(drawn.map((x) => x.of))).toEqual(new Set(['earth.layers', 'earth.wind']))
    for (const x of drawn) {
      const code = x.scene.code!, says = earthSaid(code)
      for (const l of code) { expect(l, x.of).toMatch(x.of === 'earth.wind' ? /^ ?\d{3,4}(  +\d{3,4}){2}$/ : /^[A-FX|]( [A-FX|]){8}$/); expect([...l].length).toBeLessThanOrEqual(ACROSS) }
      expect(new Set(code.map((l) => l.length)).size, x.of).toBe(1)
      expect(draw(x)).toContain(`<pre class="pn-pre pn-set">${code.map((l, i) => `<span class="pn-line"><span aria-hidden="true">${l}</span><span class="visually-hidden">${says[i]}</span></span>`).join('')}</pre>`)
    }
  })
})

describe('a chart', () => {
  it.each([['the sciences', SCIENCE, 20], ['Geography and Engineering', WORLD, 20], ['SAT', LANGS, 20], ['Earth and space', EARTH, 20]] as const)('in %s has every word inside it at a phone’s width, none on another, and says what it shows', (_, from, many) => {
    const charts = from.filter((x) => x.scene.chart)
    expect(charts.length).toBeGreaterThan(many)
    for (const x of charts) {
      const p = picture(x.scene.chart!), boxes = p.marks.flatMap((m) => (m.t === 'text' ? [{ ...textBox(m), text: m.text }] : []))
      expect(p.w).toBeLessThanOrEqual(WIDTH); expect(p.h).toBeGreaterThan(140); expect(boxes.length).toBeGreaterThan(4)
      for (const [i, b] of boxes.entries()) {
        expect(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= p.w && b.y1 <= p.h, `“${b.text}” is outside`).toBe(true)
        for (const a of boxes.slice(0, i)) expect(overlap(a, b), `“${a.text}” and “${b.text}” touch`).toBe(false)
      }
      expect(draw(x)).toMatch(/<div class="figure"><svg class="diagram"[^>]*role="img" aria-label="A (line graph: |bar chart: |coordinate grid\. )/)
    }
  })
})

describe('the subjects about people, Geography, History, Engineering, and Earth and space, and SAT, Italian, Spanish reading, and Maps and flags', () => {
  /** Spanish reading's texts aren't tables. */
  const reads = ({ of, scene }: { of: string; scene: Scene }) => of.startsWith('es.r.') && scene.rows?.every((r) => r.length === 1) === true
  /** A map or a flag stands above its table, as one picture with its words; what's in it is ui/maps/maps.test.tsx's. */
  const tables = [...PEOPLE, ...WORLD, ...EARTH, ...LANGS, ...ATLAS].filter((x) => !reads(x)).flatMap(({ of, scene }) => (scene.rows ? [{ of, rows: scene.rows, html: scene.atlas ? draw({ of, scene }).replace(/<div class="figure" role="img" aria-label="[^"]+"><\/div>/, '') : draw({ of, scene }) }] : []))
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.replaceAll('`', '').split(/[\s-]+/)).map((w) => w.length))
  /** The markup's rows, each cell as its tag, what it says of itself, and its words. */
  const read = (html: string) => html.split('<tr>').slice(1).map((r) => [...r.matchAll(/<(th|td)([^>]*)>(.*?)<\/\1>/g)].map((m) => ({ tag: (m[1] + m[2]).replace(/ lang="\w+"/, ''), says: m[3].replace(/<span( lang="\w+")? class="pn-in">(.*?)<\/span>/g, '$2').replace(/<code class="pn-code">(.*?)<\/code>/g, '$1').replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>') })))
  it('have no word in what’s told that’s wider than a phone, and those about people nothing to draw', () => {
    expect(tables.length).toBeGreaterThan(3000)
    for (const { of, scene } of PEOPLE) expect(scene.code ?? scene.chart, of).toBeUndefined()
    for (const { of, scene } of [...PEOPLE, ...WORLD, ...EARTH, ...LANGS, ...ATLAS]) { for (const t of scene.text ?? []) expect(longest([t]), `${of}: ${t}`).toBeLessThanOrEqual(24) }
  })
  it('show a receipt, a message or a timetable whole and in order, with a name on every row and a head on every column', () => {
    for (const { of, rows, html } of tables) {
      expect(html, of).toMatch(/^(<p.*<\/p>)?<table class="pn-rows( pn-headed pn-whole)?" aria-label="It">/s)
      const cells = read(html), headed = html.includes('<thead>'), wide = Math.max(...rows.map((r) => r.length))
      expect(cells.map((r) => r.map((c) => c.says)), of).toEqual(rows.map((r) => r.map((c) => c.replaceAll('`', ''))))
      expect(headed, of).toBe(wide > 2 || rows[0][0] === '')
      cells.forEach((r, i) => {
        if (headed && i === 0) for (const c of r) expect(c.tag, of).toBe(c.says ? 'th scope="col"' : 'td')
        // One line right across: "Nobody uses any water".
        else if (r.length === 1) expect(r[0].tag, of).toBe(wide > 1 ? `td colSpan="${wide}"` : 'td')
        else { expect(r, of).toHaveLength(wide); expect(r.map((c) => c.tag), of).toEqual(['th scope="row"', ...r.slice(1).map(() => 'td')]); expect(r[0].says, of).not.toBe('') }
      })
    }
    expect(new Set(tables.filter((t) => t.html.includes('colSpan')).map((t) => t.of))).toEqual(new Set(['life.do.water', 'es.r.food']))
  })
  it('set a text in Spanish as a text: a paragraph to a row, whole and in order, and said in Spanish', () => {
    const texts = LANGS.filter(reads)
    expect(texts.length).toBeGreaterThan(1000); expect(new Set(texts.map((x) => x.of)).size).toBeGreaterThan(20)
    for (const x of texts) {
      const html = draw(x)
      expect(html, x.of).not.toContain('<table')
      const [, inside] = /<div class="pn-read" role="group" aria-label="It">(.*)<\/div>$/s.exec(html)!, ps = [...inside.matchAll(/<p lang="es">(.*?)<\/p>/g)].map((m) => m[1].replace(/<span lang="es" class="pn-in">(.*?)<\/span>/g, '$1'))
      expect(ps, x.of).toEqual(x.scene.rows!.map(([c]) => renderToStaticMarkup(<>{c.replaceAll('`', '')}</>)))
      expect(20 + 9 * longest(x.scene.rows!.flat()), x.of).toBeLessThanOrEqual(286)
    }
  })
  it('split no word to fit the narrowest phone, but for a file’s name', () => {
    // 286 px across, about 7.5 px a letter, and 20 px of padding a column. A table of two gives the first 42%.
    for (const { of, rows } of tables) {
      const wide = rows[0].length, where = `${of}: ${rows[0].join()}`
      expect(wide, where).toBeLessThanOrEqual(4)
      if (wide > 2) expect(rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.flatMap((r) => (r.length === 1 ? [] : [r[c]]))), 0), where).toBeLessThanOrEqual(286)
      if (wide === 2) { expect(20 + 7.5 * longest(rows.flatMap((r) => (r.length === 1 ? [] : [r[0]]))), where).toBeLessThanOrEqual(286 * 0.42); expect(20 + 7.5 * longest(rows.map((r) => (r[1] ?? '').replace(/\S*_\S*/g, ''))), where).toBeLessThanOrEqual(286 * 0.58) }
    }
  })
})

it('Money, Clear thinking and How computers work are drawn as they were', () => {
  for (const x of OLDER) {
    const html = draw(x)
    expect(html, x.of).not.toMatch(/pn-(set|tree|line|snug|whole)|colspan|visually-hidden|\u00a0/)
    // A title that fits is on one line, as before.
    if (x.scene.chart?.kind === 'chart') expect(textWidth(x.scene.chart.title, SMALL), x.of).toBeLessThanOrEqual(WIDTH)
    if (x.scene.code) expect(html).toContain(renderToStaticMarkup(<pre className="pn-pre">{x.scene.code.join('\n')}</pre>))
  }
})
