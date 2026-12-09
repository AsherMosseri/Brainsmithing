// The evidence log: what the team did, written down while it's fresh, tagged
// with the awards it could support, so the portfolio and the interview have
// something to draw on. Entries are settings events keyed by entry
// (`ftc.evidence.<id>`): newest-wins makes an entry editable, and null deletes
// it. They live only in the learner's own log, never in the code.

import { cleanDate } from './team.ts'

/** Awards that evidence can support, in the judging guide's groups: Think; then Innovate, Control, Design; then Connect, Reach, Sustain. Inspire draws on all of them. */
export const AWARDS = ['think', 'innovate', 'control', 'design', 'connect', 'reach', 'sustain'] as const
export type Award = (typeof AWARDS)[number]
export const AWARD_NAME: Record<Award, string> = {
  think: 'Think', innovate: 'Innovate', control: 'Control', design: 'Design', connect: 'Connect', reach: 'Reach', sustain: 'Sustain',
}

export const PREFIX = 'ftc.evidence.'
export const MAX_TEXT = 600
export const MAX_PROOF = 200

export interface Entry {
  /** YYYY-MM-DD: when it happened. */
  day: string
  text: string
  awards: Award[]
  /** Where the proof is: a notebook page, a photo, a link. */
  proof: string | null
}

export interface Evidence extends Entry {
  id: string
  /** When it was last saved, for ordering entries on the same day. */
  t: number
}

type Folded = Readonly<Record<string, { val: unknown; t: number } | undefined>>

const isAward = (a: unknown): a is Award => typeof a === 'string' && (AWARDS as readonly string[]).includes(a)

/** A stored or typed entry, checked and trimmed; null if it isn't one. */
export function cleanEntry(v: unknown): Entry | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  const text = typeof o.text === 'string' ? o.text.trim() : ''
  const day = typeof o.day === 'string' ? cleanDate(o.day) : null
  if (!text || text.length > MAX_TEXT || !day || !Array.isArray(o.awards)) return null
  const proof = typeof o.proof === 'string' && o.proof.trim() ? o.proof.trim() : null
  if (proof && proof.length > MAX_PROOF) return null
  // In the guide's order, each once.
  const awards = AWARDS.filter((a) => (o.awards as unknown[]).some((x) => isAward(x) && x === a))
  return { day, text, awards, proof }
}

/** Every entry, newest day first (then the latest saved). */
export function evidenceOf(settings: Folded): Evidence[] {
  const out: Evidence[] = []
  for (const [key, s] of Object.entries(settings)) {
    if (!key.startsWith(PREFIX) || !s) continue
    const e = cleanEntry(s.val)
    if (e) out.push({ ...e, id: key.slice(PREFIX.length), t: s.t })
  }
  return out.sort((a, b) => (a.day === b.day ? b.t - a.t : a.day < b.day ? 1 : -1))
}

/** Awards with nothing logged yet. */
export const gaps = (list: readonly Entry[]): Award[] => AWARDS.filter((a) => !list.some((e) => e.awards.includes(a)))

/** A new entry's id: 8 base-36 characters, safe in a settings key and a Firestore field path. */
export function newId(): string {
  const b = new Uint8Array(8)
  crypto.getRandomValues(b)
  return Array.from(b, (x) => (x % 36).toString(36)).join('')
}

/** "Dec 5, 2026" from YYYY-MM-DD. */
export const dayText = (day: string): string => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d, 12).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** Plain text for a portfolio draft: grouped by award, oldest first within each, untagged entries last. */
export function asText(list: readonly Entry[]): string {
  const line = (e: Entry) => `- ${dayText(e.day)}: ${e.text}${e.proof ? ` (proof: ${e.proof})` : ''}`
  const byDay = [...list].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
  const groups: string[] = []
  for (const a of AWARDS) {
    const es = byDay.filter((e) => e.awards.includes(a))
    if (es.length) groups.push([AWARD_NAME[a], ...es.map(line)].join('\n'))
  }
  const untagged = byDay.filter((e) => !e.awards.length)
  if (untagged.length) groups.push(['Not tagged', ...untagged.map(line)].join('\n'))
  return groups.join('\n\n')
}
