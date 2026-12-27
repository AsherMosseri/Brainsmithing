// What "Out loud" says about a recording: plain facts, and what to do when there isn't one.

import type { Pause } from '../../app/pause.ts'
import type { Trouble, Why } from '../../app/recorder.ts'

/** "0:52", for beside a button. */
export const clock = (ms: number): string => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
/** "52 seconds", "1 minute 5 seconds". The same second that the clock would show, and never none. */
export function lengthSays(ms: number): string {
  const s = Math.max(1, Math.floor(ms / 1000)), min = Math.floor(s / 60), rest = s % 60
  return min === 0 ? many(rest, 'second') : rest === 0 ? many(min, 'minute') : `${many(min, 'minute')} ${many(rest, 'second')}`
}
export const pauseSays = (p: Pause): string => `The longest pause was about ${many(Math.round(p.ms / 1000), 'second')}, at ${clock(p.at)}. It feels longer to you than to them.`

/** Why it stopped, when it wasn't the button. */
export const STOPPED: Readonly<Record<Exclude<Why, 'pressed'>, string>> = {
  hidden: 'The recording stopped when this page went out of sight. What you’d said by then is here.',
  cut: 'The microphone stopped partway, maybe for a call. What you’d said by then is here.',
  long: 'That’s three minutes, which is as long as a recording here gets. All three are here.',
  broke: 'The browser stopped the recording partway. What you’d said by then is here.',
}

const WITHOUT = 'It works without a recording, too.'
/** What went wrong, and the one thing to do about it. An app on an iPhone's Home Screen asks again each time it's opened. */
export function troubleSays(what: Trouble, homeScreen: boolean): string {
  switch (what) {
    case 'refused': return `The microphone is off for this ${homeScreen ? 'app. To be asked again, close the app all the way and open it' : 'page. To allow it, open this site’s settings in your browser, turn the microphone on, and press Record again'}. ${WITHOUT}`
    case 'missing': return `This device has no microphone that the browser can find. ${WITHOUT}`
    case 'busy': return `Something else has the microphone. Close it, or end the call, and press Record again. ${WITHOUT}`
    case 'empty': return `Nothing was recorded that time. Press Record to try again. ${WITHOUT}`
    case 'cannot': return `This browser can’t record. ${WITHOUT}`
  }
}
export const SILENT = 'Almost nothing reached the microphone, so this may play as silence. See that nothing covers it, and that a headset isn’t muted.'
export const NOT_KEPT = 'This device didn’t keep this one, maybe for lack of room. You can hear it until you leave this task.'
/** One line on where recordings go. */
export const PRIVATE = 'A recording stays on this device: it isn’t synced, isn’t in the backups you save, and nothing turns it into text.'
/** How far the moving line reaches for how loud it is, 0 to 1: talk sits around the middle, and a whisper still moves it. */
export const reach = (v: number): number => Math.min(1, Math.max(0.02, (20 * Math.log10(Math.max(v, 1e-4)) + 60) / 50))
