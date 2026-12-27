// Each subject's page: a file of its own, fetched the first time its page opens
// or one of its questions comes up in "Go over a few".

import type { LessonPage } from './next.ts'
import type { Borrowed, LessonScreen } from './page.ts'

type Name = LessonPage['screen']
export const LOAD: Readonly<Record<Name, () => Promise<{ default: LessonScreen }>>> = {
  java: () => import('../java/Java.tsx'),
  spanish: () => import('../spanish/Spanish.tsx'),
  money: () => import('../money/Money.tsx'),
  thinking: () => import('../thinking/Thinking.tsx'),
  computers: () => import('../computers/Computers.tsx'),
  biology: () => import('../biology/Biology.tsx'),
  chemistry: () => import('../chemistry/Chemistry.tsx'),
  physics: () => import('../physics/Physics.tsx'),
  business: () => import('../business/Business.tsx'),
  skills: () => import('../skills/Skills.tsx'),
  speaking: () => import('../speaking/Speaking.tsx'),
  geography: () => import('../geography/Geography.tsx'),
  history: () => import('../history/History.tsx'),
  earth: () => import('../earth/Earth.tsx'),
  engineering: () => import('../engineering/Engineering.tsx'),
  sat: () => import('../sat/Sat.tsx'),
  sources: () => import('../exam/Sources.tsx'),
  italian: () => import('../italian/Italian.tsx'),
  'spanish-reading': () => import('../lectura/Lectura.tsx'),
  maps: () => import('../maps/Maps.tsx'),
  'spanish-by-ear': () => import('../listening/SpanishEar.tsx'),
  'italian-by-ear': () => import('../listening/ItalianEar.tsx'),
}

export type Pages = Readonly<Partial<Record<Name, Borrowed>>>
/** What these subjects are made of, and no others are fetched for it. One that doesn't come is left out. */
export async function fetchPages(names: readonly Name[], from: typeof LOAD = LOAD): Promise<Pages> {
  const all = await Promise.allSettled(names.map(async (x) => [x, (await from[x]()).default.on] as const))
  return Object.fromEntries(all.flatMap((x) => (x.status === 'fulfilled' ? [x.value] : [])))
}
