// The maps and flags as they're drawn. No browser: the markup, and lengths that
// have to fit in 286 px, a 320 px phone less its margins.

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FILES } from '../../gen/maps/check.ts'
import { MAPS } from '../../gen/maps/index.ts'
import { kindsOf } from '../../gen/plain/problem.ts'
import { SceneView } from '../plain/Scene.tsx'
import AtlasView, { Drawing } from './Atlas.tsx'

const scenes = MAPS.skills.flatMap((s) => [{ of: s.id, scene: s.example.scene }, ...kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => ({ of: s.id, scene: MAPS.problem(s.id, k, i).scene })))])
const escaped = (s: string) => renderToStaticMarkup(<>{s}</>)
const count = (html: string, of: RegExp) => [...html.matchAll(of)].length

describe('a map', () => {
  const shown = scenes.flatMap(({ of, scene }) => (scene.atlas?.t === 'map' ? [{ of, map: scene.atlas }] : []))
  it('is one picture that says what it shows, and nothing in it is said twice', () => {
    expect(shown.length).toBeGreaterThan(5000)
    for (const { of, map } of shown) {
      const html = renderToStaticMarkup(<AtlasView atlas={map} />)
      expect(html, of).toContain(`role="img" aria-label="${escaped(map.said).replaceAll('"', '&quot;')}"`); expect(FILES, of).toHaveProperty(map.region)
    }
  })
  it('marks one place by its stripes and its edge, or by a pin, and rings the ones too small to find', () => {
    const seen = new Set<string>()
    let pins = 0, rings = 0
    for (const { of, map } of shown) if (map.mark && !seen.has(`${map.region} ${map.mark}`)) {
      seen.add(`${map.region} ${map.mark}`)
      const file = FILES[map.region], s = file.shapes[map.mark], html = renderToStaticMarkup(<Drawing file={file} mark={map.mark} />)
      expect(s, `${of} ${map.mark}`).toBeTruthy()
      if (s.pin) { pins++; expect(count(html, /mp-pin/g)).toBe(1); expect(html).not.toMatch(/mp-on|mp-edge|url\(/) } else { expect(count(html, /class="mp-on"/g)).toBe(1); expect(html).toMatch(/fill="url\(#[^)]+\)"/); expect(count(html, /class="mp-edge"/g)).toBe(1); expect(html).not.toContain('mp-pin') }
      const ring = html.includes('mp-ring'); if (ring) rings++
      expect(ring, map.mark).toBe(!s.pin && !!s.ring)
      expect(count(html, /class="mp-land"/g)).toBe(Object.keys(file.shapes).length - (s.pin ? 0 : 1))
    }
    expect(seen.size).toBeGreaterThan(200); expect(pins).toBe(17); expect(rings).toBe(31)
  })
  it('has the land next door under the states, and lakes over the countries, with nothing asked about either', () => {
    const drawn = (region: string, mark?: string) => renderToStaticMarkup(<Drawing file={FILES[region]} mark={mark} />)
    for (const region of ['us-northeast', 'us-south', 'us-midwest', 'us-west']) { const html = drawn(region); expect(count(html, /class="mp-around"/g), region).toBe(region === 'us-west' ? 2 : 1); expect(html.indexOf('mp-around'), region).toBeLessThan(html.indexOf('mp-land')); expect(html.includes('mp-box')).toBe(region === 'us-west') }
    for (const region of ['us-northeast', 'us-midwest']) expect(drawn(region), region).toContain('class="mp-open"')
    // The marked country's edge is over the lake it shares, so the border in the water is still there.
    const html = drawn('east-africa', 'ug'); expect(html.indexOf('mp-lake')).toBeGreaterThan(html.lastIndexOf('mp-on')); expect(html.indexOf('mp-edge')).toBeGreaterThan(html.indexOf('mp-lake'))
  })
  it('has a number in a circle for each one in its table, and a line to the ones it’s beside', () => {
    for (const s of MAPS.skills) if (s.example.scene.atlas?.t === 'map') {
      const { region, tags } = s.example.scene.atlas, html = renderToStaticMarkup(<Drawing file={FILES[region]} tags={tags} />), rows = s.example.scene.rows!
      expect(count(html, /class="mp-disc"/g), s.id).toBe(tags!.length); expect([...html.matchAll(/class="mp-label"[^>]*>(\d+)</g)].map((m) => m[1])).toEqual(rows.slice(1).map((r) => r[0]))
      for (const [id] of tags!) { const { at, tag } = FILES[region].shapes[id], far = Math.hypot(tag![0] - at![0], tag![1] - at![1]) > 23; expect(html.includes(`M${at!.join(' ')}L${tag!.join(' ')}`), `${region} ${id}`).toBe(far) }
    }
  })
})

it('a flag is a picture with its words, and two or more have their numbers or names under them', () => {
  let some = 0
  for (const { scene } of scenes) if (scene.atlas?.t === 'flags') { some++; const html = renderToStaticMarkup(<AtlasView atlas={scene.atlas} />); expect(count(html, /class="mp-flag"/g)).toBe(scene.atlas.show.length); expect(count(html, /class="mp-name"/g)).toBe(scene.atlas.show.filter(([, n]) => n).length); expect(html).toContain('role="img" aria-label="') }
  expect(some).toBeGreaterThan(200)
})
it('until what draws it has come, its words are there', () => {
  const { scene } = MAPS.skillOf('map.sahara')!.example
  expect(renderToStaticMarkup(<SceneView scene={scene} label="An example" of="map.sahara" />)).toContain('aria-label="A map of the Sahara and its edges, with a number on each country in the table."')
})
it('a table has a head on every column, and no word too long for the narrowest phone', () => {
  for (const { of, scene: { rows } } of scenes) if (rows) {
    const longest = (c: number) => Math.max(...rows.flatMap((r) => r[c].split(/[\s-]+/)).map((w) => w.length))
    expect(rows[0], of).toHaveLength(3); for (const r of rows) for (const c of r) expect(c, of).toBeTruthy()
    expect([0, 1, 2].reduce((n, c) => n + 20 + 7.5 * longest(c), 0), of).toBeLessThanOrEqual(286)
  }
})
