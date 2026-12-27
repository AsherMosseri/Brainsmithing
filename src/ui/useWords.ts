import { useEffect, useState } from 'react'
import { loadWords, wordsLoaded } from '../gen/words/words.ts'
import { loadTricks, tricksLoaded } from '../gen/mental/tricks.ts'
import { makersLoaded } from '../gen/math/late.ts'
import { loadStories } from '../gen/math/story.ts'
import { factsLoaded, loadFacts } from '../gen/trivia/trivia.ts'
import { loadSpellings, spellingsLoaded } from '../gen/spelling/spelling.ts'
import { loadRiddles, riddlesLoaded } from '../gen/riddles/riddles.ts'
import { loadLonger, loadReading, longerLoaded, readingLoaded } from '../gen/reading/reading.ts'
import { loadTitles, titlesLoaded } from './lessons/next.ts'
import { allWritingLoaded, loadAllWriting } from '../gen/writing/writing.ts'

type Bank = 'here' | 'loading' | 'failed'

/** A bank with a file of its own: whether it's here yet, fetching it when `want` says so. */
const bank = (loaded: () => boolean, load: () => Promise<void>) => function useBank(want = true): Bank {
  const [st, setSt] = useState<Bank>(() => (loaded() ? 'here' : 'loading'))
  useEffect(() => {
    if (!want || st !== 'loading') return
    let on = true
    load().then(() => { if (on) setSt('here') }, () => { if (on) setSt('failed') })
    return () => { on = false }
  }, [want, st])
  return st
}

/** The makers of graph, line and system problems, for a picture shown again. */
export const useMakers = bank(makersLoaded, loadStories)
/** Mental math's strands D and E: their pages, and what each trick's problems are like. */
export const useTricks = bank(tricksLoaded, loadTricks)
/** Every lesson's name. */
export const useTitles = bank(titlesLoaded, loadTitles)
export const useWords = bank(wordsLoaded, loadWords)
export const useFacts = bank(factsLoaded, loadFacts)
export const useSpellings = bank(spellingsLoaded, loadSpellings)
export const useRiddles = bank(riddlesLoaded, loadRiddles)
export const useReading = bank(readingLoaded, loadReading)
/** The long passages as well. */
export const useLonger = bank(longerLoaded, loadLonger)
/** The writing tasks of every length. */
export const useAllWriting = bank(allWritingLoaded, loadAllWriting)
