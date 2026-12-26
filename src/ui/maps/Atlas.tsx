// A map or flags in a question of Maps and flags. The shapes and the flags are
// files of their own (data/maps, made by scripts/maps.ts), fetched the first
// time one is shown and kept with the rest of the app.

import { useEffect, useId, useState } from 'react'
import type { Atlas } from '../../gen/plain/kit.ts'
import './maps.css'

type XY = readonly [number, number]
/** A country or a state: its path, and where it's asked about, a place well inside it, where its number goes, and how far its edge is from there. A small one has a circle to find it by: its middle and how wide. */
export interface Place { d: string; at?: XY; tag?: XY; deep?: number; ring?: readonly [number, number, number]; /** Marked by a pin and not by color (scripts/map-lists.ts says why). */ pin?: boolean }
/** What's under the places or over them: land next door, a lake with its shore or without, a line, a box around what's drawn away from its place. */
type Layer = readonly [kind: string, d: string]
export interface MapFile { wide: number; tall: number; shapes: Readonly<Record<string, Place>>; under?: readonly Layer[]; over?: readonly Layer[] }

const FILES = import.meta.glob<{ default: MapFile }>(['../../../data/maps/*.json', '!../../../data/maps/links.json', '!../../../data/maps/flags.json', '!../../../data/maps/sizes.json'])
const flagFile = () => import('../../../data/maps/flags.json') as Promise<{ default: Readonly<Record<string, string>> }>

/** What a file holds, once it's here. Null while it's on its way, false when it didn't come. */
const here = new Map<string, unknown>()
function useFile<T>(name: string, load: () => Promise<{ default: T }>): T | null | false {
  const [got, setGot] = useState<{ name: string; is: T | false } | null>(null)
  useEffect(() => {
    if (here.has(name)) return
    let live = true
    load().then((m) => { here.set(name, m.default); if (live) setGot({ name, is: m.default }) }, () => { if (live) setGot({ name, is: false }) })
    return () => { live = false }
  // A new name is a new file, and the way to load it goes with it.
  // oxlint-disable-next-line react/exhaustive-deps
  }, [name])
  return (here.get(name) as T | undefined) ?? (got?.name === name ? got.is : null)
}

export default function AtlasView({ atlas }: { atlas: Atlas }) { return atlas.t === 'map' ? <MapView map={atlas} /> : <FlagsView flags={atlas} /> }

function MapView({ map }: { map: Extract<Atlas, { t: 'map' }> }) {
  const file = useFile(map.region, FILES[`../../../data/maps/${map.region}.json`])
  if (file === false) return <Missing what="map" said={map.said} />
  // A tall map is kept on one screen with its question.
  const box = { aspectRatio: `1 / ${map.tall}`, maxWidth: `min(100%, 460px, ${Math.round(62 / map.tall)}svh)` }
  return <div className="mp-map" style={box} role="img" aria-label={map.said}>{file && <Drawing file={file} mark={map.mark} tags={map.tags} />}</div>
}
/** Numbers and letters sit in circles this big, 10 px on the narrowest phone. The script keeps them that far apart. */
const DISC = 23
/** With less room than this inside, there'd be nothing in the ring to see: a dot goes there. */
const SPECK = 2
const layers = (all: readonly Layer[] = []) => all.map(([kind, d], i) => <path key={i} className={`mp-${kind}`} d={d} />)
/** The map itself, once its shapes are here. */
export function Drawing({ file: { wide, tall, shapes, under, over }, mark, tags = [] }: { file: MapFile; mark?: string; tags?: readonly (readonly [string, string])[] }) {
  const id = useId(), on = mark ? shapes[mark] : undefined
  return (
    <svg viewBox={`0 0 ${wide} ${tall}`} aria-hidden="true">
      <defs><pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path className="mp-hatch" d="M3 0V14" /></pattern></defs>
      {layers(under)}
      {Object.entries(shapes).map(([k, s]) => (k === mark && !s.pin ? null : <path key={k} className="mp-land" d={s.d} />))}
      {on && !on.pin && <><path className="mp-on" d={on.d} /><path d={on.d} fill={`url(#${id})`} fillRule="evenodd" /></>}
      {layers(over)}
      {on && !on.pin && <><path className="mp-edge" d={on.d} />{on.ring && <circle className="mp-ring" cx={on.ring[0]} cy={on.ring[1]} r={on.ring[2]} />}{on.deep! < SPECK && <circle className="mp-dot" cx={on.at![0]} cy={on.at![1]} r={6} />}</>}
      {on?.pin && <path className="mp-pin" d={`M${on.at!.join(' ')}l-15-29a18 18 0 1 1 30 0zm0-32a7 7 0 1 0 0-14 7 7 0 0 0 0 14z`} />}
      {tags.map(([k]) => { const { at, tag } = shapes[k], [x, y] = tag!, far = Math.hypot(x - at![0], y - at![1]) > DISC; return <g key={k}>{far && <><path className="mp-to" d={`M${at!.join(' ')}L${x} ${y}`} /><circle className="mp-dot" cx={at![0]} cy={at![1]} r={5} /></>}</g> })}
      {tags.map(([k, label]) => { const [x, y] = shapes[k].tag!; return <g key={k}><circle className="mp-disc" cx={x} cy={y} r={DISC} /><text className="mp-label" x={x} y={y + 10}>{label}</text></g> })}
    </svg>
  )
}

function FlagsView({ flags: { show, said } }: { flags: Extract<Atlas, { t: 'flags' }> }) {
  const file = useFile('flags', flagFile)
  if (file === false) return <Missing what={show.length > 1 ? 'flags' : 'flag'} said={said} />
  return (
    <div className={show.length > 1 ? 'mp-flags' : 'mp-flags mp-one'} role="img" aria-label={said}>
      {/* In a picture of its own, so what one flag's drawing calls its parts can't mix with another's. */}
      {show.map(([k, label]) => <span key={k} className="mp-flag">{file ? <img alt="" src={`data:image/svg+xml,${encodeURIComponent(file[k])}`} /> : <span className="mp-soon" />}{label && <span className="mp-name">{label}</span>}</span>)}
    </div>
  )
}
/** What it would have shown, in words. */
function Missing({ what, said }: { what: string; said: string }) {
  return <p className="pn-do">The {what} didn’t load. Check the connection, then open this again. In words: {said}</p>
}
