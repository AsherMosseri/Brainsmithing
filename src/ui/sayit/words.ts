// What "Say it" says about itself.

import type { Kind } from '../../gen/sayit/kit.ts'
import type { Lang } from '../../gen/listening/tongues.ts'
import { LANGUAGE } from '../listening/Help.tsx'

export const NAMES: Readonly<Record<Kind, string>> = { back: 'Say it back', answer: 'Answer it', goal: 'Get what you need' }
export const WHAT: Readonly<Record<Kind, string>> = { back: 'Six lines to hear and repeat.', answer: 'Six questions someone could really ask you.', goal: 'Two small errands, like ordering tacos or finding the bus stop.' }
export const WHAT_IT: Readonly<Record<Kind, string>> = { ...WHAT, goal: 'Two small errands, like ordering at a café or finding a museum.' }
/** Said once, on the page and nowhere else. */
export const JUDGE = 'You’re the judge. The app can’t tell how you sound, so it gives no score.'
export const PRIVATE = 'A recording stays on this device, and it’s gone when you go on or leave.'
/** After the first word in a sitting that's written out by its beats. */
export const CAPITALS = 'The capitals are the strong beat.'
export const noVoice = (lang: Lang): string => `This device has no ${LANGUAGE[lang]} voice, so the lines are here to read.`
export const NO_SOUND = 'The voice on this device didn’t make a sound, so here are the words. Check the volume, and silent mode.'
