// Every fact, as one file the app fetches when a session or a trivia set opens
// (../trivia.ts). Never rename a fact's id: it's in the log.

import { readFacts, type Fact } from '../kit.ts'
import art from './art.ts'
import building from './building.ts'
import everyday from './everyday.ts'
import food from './food.ts'
import geography from './geography.ts'
import history from './history.ts'
import inventions from './inventions.ts'
import language from './language.ts'
import math from './math.ts'
import music from './music.ts'
import nature from './nature.ts'
import oceans from './oceans.ts'
import space from './space.ts'
import sport from './sport.ts'

export const TOPICS: Readonly<Record<string, string>> = { art, building, everyday, food, geography, history, inventions, language, math, music, nature, oceans, space, sport }

/** Topics spread evenly through the whole, each keeping its own order, so two of a kind rarely meet. */
export const FACTS: readonly Fact[] = Object.entries(TOPICS)
  .flatMap(([topic, file]) => { const all = readFacts(file, topic); return all.map((fact, i) => ({ fact, at: (i + 0.5) / all.length })) })
  .sort((a, b) => a.at - b.at).map((x) => x.fact)
