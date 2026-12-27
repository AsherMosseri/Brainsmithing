// A recording's own row: play it, see where it's got to, or delete it.

import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { Clip } from '../../app/clip.ts'
import { clock } from './words.ts'

/** `name` is what a screen reader hears after "Play": "the first one". `bytes` is null until they've been fetched. With no `onDelete` there's nothing kept to delete. */
export function Player({ bytes, type, ms, name, onDelete }: { bytes: ArrayBuffer | null; type: string; ms: number; name: string; onDelete?: () => void }) {
  const clip = useMemo(() => (bytes ? new Clip(bytes, type) : null), [bytes, type])
  useEffect(() => {
    if (!clip) return
    const hidden = () => { if (document.visibilityState === 'hidden') clip.pause() }
    document.addEventListener('visibilitychange', hidden)
    return () => { document.removeEventListener('visibilitychange', hidden); clip.free() }
  }, [clip])
  useSyncExternalStore((fn) => clip?.subscribe(fn) ?? (() => undefined), () => clip?.read() ?? '')
  const state = clip?.state ?? 'still', going = state === 'playing' || state === 'paused'
  return (
    <>
      <div className="al-player">
        <button type="button" className="secondary" disabled={!clip} onClick={() => clip?.toggle()}>{state === 'playing' ? 'Pause' : state === 'paused' ? 'Go on' : 'Play'}<span className="visually-hidden"> {name}</span></button>
        <span className="al-at">{going && <><span aria-hidden="true">{clock(clip!.at * 1000)}</span> of </>}{clock(ms)}</span>
        {onDelete && <button type="button" className="quiet" onClick={onDelete}>Delete<span className="visually-hidden"> {name}</span></button>}
      </div>
      <p role="status" className="al-note">{state === 'failed' ? 'This browser couldn’t play it.' : ''}</p>
    </>
  )
}
/** Beside any player: what to look at when it plays and nothing's heard. */
export const NoSound = () => <p className="al-note">No sound? Turn the volume up, and check silent mode and any headphones.</p>
