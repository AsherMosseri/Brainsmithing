// A draft on its page: draft-keeper.ts saves it, and this shows it.

import { useEffect, useReducer, useState } from 'react'
import { DraftKeeper } from '../sync/draft-keeper.ts'
import type { PieceStore } from '../sync/pieces.ts'

/** How often a draft the device wouldn't save is tried again, with nothing typed. */
const TRY_AGAIN_MS = 5000

export function useDraft(store: PieceStore, task: string, start: string): DraftKeeper {
  const [, show] = useReducer((n: number) => n + 1, 0)
  const [keeper] = useState(() => new DraftKeeper(store, task, start, show))
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible') void keeper.back() }
    back()
    window.addEventListener('focus', back)
    document.addEventListener('visibilitychange', back)
    const again = setInterval(() => { if (keeper.failed) void keeper.back() }, TRY_AGAIN_MS)
    return () => { clearInterval(again); window.removeEventListener('focus', back); document.removeEventListener('visibilitychange', back) }
  }, [keeper])
  return keeper
}
