// The rough guesses' own page, opened from Games and puzzles. This file and the
// bank are fetched the first time it opens.

import { useState } from 'react'
import { rng } from '../engine/rng.ts'
import { GUESSES } from '../gen/mental/guesses.ts'
import { useApp, useSettings } from './ctx.tsx'
import { GuessScreen } from './Guess.tsx'

export default function Guesses() {
  const { router } = useApp(), s = useSettings()
  // A new order each time it's opened, since nothing is kept of which have come up.
  const [guesses] = useState(() => rng(String(Date.now())).shuffle(GUESSES))
  return <GuessScreen guesses={guesses} single={s.shortcuts} onStop={() => router.go('games')} />
}
