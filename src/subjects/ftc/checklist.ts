// The pre-match checklist and timing card, for the phone in the queue (it
// works offline: plain data, no fetches). Wording is ours; rule numbers cite
// the manual. Times come from the dated config.

import { BIOBUZZ as G } from './biobuzz.ts'

export interface Check {
  id: string
  text: string
  rules?: readonly string[]
  /** A table it rests on, for Team Update checks; the screen shows only the rules. */
  tables?: readonly string[]
  /** Specific to this season's game. */
  season: boolean
}

export interface CheckGroup {
  id: 'queue' | 'field' | 'match' | 'after'
  title: string
  checks: readonly Check[]
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export const CHECKLIST: readonly CheckGroup[] = [
  {
    id: 'queue', title: 'In the queue',
    checks: [
      { id: 'signs', text: 'Robot signs show our alliance color for this match.', rules: ['G303', 'R402'], season: false },
      { id: 'preload', text: 'Four POLLEN pre-loads go out with the robot.', rules: ['G304'], season: true },
      { id: 'airplane', text: 'Phones in airplane mode: nothing we bring may talk to anyone outside the arena.', rules: ['G302'], season: false },
      { id: 'battery', text: 'Fresh robot battery in, Driver Hub charged, gamepads paired.', season: false },
      { id: 'plan', text: 'Plan agreed with our partner: start spots, who tips, who parks, Plan B if a robot stalls.', season: false },
      { id: 'hp', text: `Human player knows NECTAR: one per HIVE tip before ${mmss(G.timing.nectarOpens)}, the rest after.`, rules: ['G426'], season: true },
    ],
  },
  {
    id: 'field', title: 'Setting up on the field',
    checks: [
      { id: 'spot', text: 'Robot on our side, touching the wall, out of the LOADING ZONE, clear of the FLOWERS, in its starting size.', rules: ['G304'], season: true },
      { id: 'alone', text: 'Nothing of ours left on the field but the robot.', rules: ['G303'], season: false },
      { id: 'opmode', text: `AUTO OpMode selected, ${G.timing.auto}-second timer on, INIT pressed.`, rules: ['G305'], tables: ['9-1'], season: false },
      { id: 'still', text: 'Robot completely still after INIT.', rules: ['G304'], season: false },
    ],
  },
  {
    id: 'match', title: 'During the match',
    checks: [
      { id: 'start', text: 'Press start right as the match starts, not before.', rules: ['G401'], season: false },
      { id: 'auto', text: 'In AUTO, hands off everything but stop.', rules: ['G401'], season: false },
      { id: 'transition', text: `Transition (${G.timing.transition} s): stop AUTO, select TeleOp, INIT, start. No powered movement until TELEOP.`, rules: ['G403'], tables: ['9-1'], season: true },
      { id: 'whistle', text: `Train whistle at ${mmss(G.timing.endgameWhistle)}: last cycle or park.`, tables: ['9-1'], season: true },
      { id: 'stop', text: 'At 0:00, press stop.', rules: ['G404'], season: false },
    ],
  },
  {
    id: 'after', title: 'After the match',
    checks: [
      { id: 'result', text: 'Check the posted score against what we saw.', season: false },
      { id: 'qbox', text: 'Questions go to the Question Box: at most 2 of us, at least 1 a student, with the rule number ready.', rules: ['T301', 'T303'], season: false },
      { id: 'debrief', text: 'Debrief: what went to plan, what didn’t, why, what we change next match.', season: false },
    ],
  },
]

export interface TimingLine {
  label: string
  value: string
  rules?: readonly string[]
  /** As a check's. */
  tables?: readonly string[]
}

/** The timing card: the match clock and the queue clock. */
export const TIMING: readonly TimingLine[] = [
  { label: 'AUTO', value: `${G.timing.auto} s`, tables: ['9-1'] },
  { label: 'Transition', value: `${G.timing.transition} s`, rules: ['G403'], tables: ['9-1'] },
  { label: 'TELEOP', value: mmss(G.timing.teleop), tables: ['9-1'] },
  { label: 'NECTAR into FLOWERS', value: `from ${mmss(G.timing.nectarOpens)} left`, rules: ['G410', 'G426'] },
  { label: 'Train whistle', value: `${mmss(G.timing.endgameWhistle)} left`, tables: ['9-1'] },
  { label: 'Next qualification match starts', value: 'its scheduled time, or about 3 minutes after the last match on that field, whichever is later', rules: ['G301'] },
  { label: 'Back-to-back qualification matches', value: 'at least 5 minutes from posted results', rules: ['T406'] },
  { label: 'Back-to-back playoff matches', value: 'at least 8 minutes from posted results', rules: ['T406'] },
  { label: 'Late to the field', value: 'a warning first; then 2 minutes to be ready before the robot is DISABLED', rules: ['G301'] },
  { label: 'Question Box, qualification match', value: 'before alliance selection starts', rules: ['T302'] },
]
