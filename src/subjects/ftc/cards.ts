// Cards for the drive-coach track: point values, ranking point thresholds,
// timer cues, the Driver Hub routine, coach rules and the defined time words,
// then judging (award criteria, portfolio and interview rules, what judges
// set aside). Numbers come from the dated config; wording is our own, with
// rule numbers cited. Game cards retire at season end (decision 35); craft
// cards (season: false) stay.

import { dec } from '../../gen/dec.ts'
import type { Answer, ItemAnswer } from '../../gen/mental/types.ts'
import { BIOBUZZ as G } from './biobuzz.ts'

/** A keypad number, yes or no, or (for routines and lists) say it, reveal, and rate yourself. */
export type CardAnswer = ItemAnswer

export interface Card {
  id: string
  /** The skill it reviews (strand R and J ids from the track's skill map). */
  skill: string
  q: string
  a: CardAnswer
  /** One line on why, shown after answering. */
  why?: string
  /** Where it comes from: the competition manual unless doc says the judging process guide. */
  src: { rules?: string[]; tables?: string[]; sections?: string[]; doc?: 'JPG' }
  /** Specific to this season's game: retires when the season ends. */
  season: boolean
  /** Content version: bump when the question or answer changes (1 when absent). */
  v?: number
}

const n = (x: number): Answer => ({ kind: 'num', value: dec(x), places: 0 })
const yn = (v: boolean): Answer => ({ kind: 'yesno', value: v })
const self = (text: string) => ({ kind: 'self' as const, text })
const P = G.points

export const CARDS: readonly Card[] = [
  // R2: point values (Table 10-2) and fouls (Table 10-4)
  { id: 'ftc.c.leave', skill: 'ftc.r2', q: 'Points per robot that LEAVES in AUTO?', a: n(P.leave), src: { tables: ['10-2'], sections: ['10.5.4'] }, season: true },
  { id: 'ftc.c.autopark', skill: 'ftc.r2', q: 'Points per robot PARKED when AUTO ends?', a: n(P.autoPark), src: { tables: ['10-2'], sections: ['10.5.4'] }, season: true },
  { id: 'ftc.c.park', skill: 'ftc.r2', q: 'Points per robot PARKED when the match ends?', a: n(P.park), why: 'It has to move so it’s at least partly in its own LOADING ZONE.', src: { tables: ['10-2'], sections: ['10.5.4'] }, season: true },
  { id: 'ftc.c.tip', skill: 'ftc.r2', q: 'Points for one HIVE tip, in AUTO or TELEOP?', a: n(P.tip), src: { tables: ['10-2'] }, season: true },
  { id: 'ftc.c.cell', skill: 'ftc.r2', q: 'Points per element left in your upward CELL at the end?', a: n(P.cell), src: { tables: ['10-2'] }, season: true },
  { id: 'ftc.c.bonus', skill: 'ftc.r2', q: 'Points when your NECTAR is the lowest NECTAR in a FLOWER?', a: n(P.flowerBonus), src: { tables: ['10-2'], sections: ['10.5.2'] }, season: true },
  { id: 'ftc.c.owned', skill: 'ftc.r2', q: 'Points per element in a FLOWER your alliance owns (your NECTAR is the highest)?', a: n(P.flowerOwned), why: 'Every element in it counts, whoever put it there.', src: { tables: ['10-2'], sections: ['10.5.2'] }, season: true },
  { id: 'ftc.c.garden', skill: 'ftc.r2', q: 'Points per element in your own GARDEN?', a: n(P.garden), why: 'Your GARDEN scores for you whoever put the element there.', src: { tables: ['10-2'], sections: ['10.5.3'] }, season: true },
  { id: 'ftc.c.minor', skill: 'ftc.r2', q: 'Points a MINOR FOUL gives the other alliance?', a: n(G.fouls.minor), src: { tables: ['10-4'] }, season: false },
  { id: 'ftc.c.major', skill: 'ftc.r2', q: 'Points a MAJOR FOUL gives the other alliance?', a: n(G.fouls.major), src: { tables: ['10-4'] }, season: false },
  // R6: ranking points (Tables 10-2, 10-3)
  { id: 'ftc.c.swarm', skill: 'ftc.r6', q: 'LEAVE plus PARK points your alliance needs for the SWARM ranking point?', a: n(G.rp.swarm), why: 'AUTO PARK and end-of-match PARK both count.', src: { tables: ['10-2', '10-3'], sections: ['10.5.4'] }, season: true },
  { id: 'ftc.c.pol1', skill: 'ftc.r6', q: 'Tips your alliance needs for the first POLLINATOR ranking point?', a: n(G.rp.pollinator1), why: 'The FIRST Championship and Premier events may set their own number.', src: { tables: ['10-3'] }, season: true },
  { id: 'ftc.c.pol2', skill: 'ftc.r6', q: 'Tips your alliance needs for the second POLLINATOR ranking point?', a: n(G.rp.pollinator2), src: { tables: ['10-3'] }, season: true },
  { id: 'ftc.c.winrp', skill: 'ftc.r6', q: 'Ranking points for a win? (A tie gives 1.)', a: n(G.rp.win), src: { tables: ['10-2'] }, season: false },
  // R1: the clock (Table 9-1, G410)
  { id: 'ftc.c.autolen', skill: 'ftc.r1', q: 'How many seconds does AUTO last?', a: n(G.timing.auto), src: { tables: ['9-1'], sections: ['9.11'] }, season: false },
  { id: 'ftc.c.transition', skill: 'ftc.r1', q: 'How many seconds is the transition between AUTO and TELEOP?', a: n(G.timing.transition), why: 'No powered movement during it (G403).', src: { tables: ['9-1'], sections: ['9.11'], rules: ['G403'] }, season: true },
  { id: 'ftc.c.nectarclock', skill: 'ftc.r1', q: 'Seconds left on the field timer when NECTAR may start going into FLOWERS?', a: n(G.timing.nectarOpens), why: 'Earlier, each NECTAR is a MAJOR FOUL (G410). From then the human player may also enter all remaining NECTAR (G426).', src: { rules: ['G410', 'G426'] }, season: true },
  { id: 'ftc.c.whistle', skill: 'ftc.r1', q: 'Seconds left when the train whistle sounds?', a: n(G.timing.endgameWhistle), src: { tables: ['9-1'], sections: ['9.11'] }, season: true },
  { id: 'ftc.c.nectartips', skill: 'ftc.r8', q: 'Before 1:00, how many NECTAR may your human player enter for each tip of your HIVE?', a: n(1), why: 'Each extra one is a MINOR FOUL (G426).', src: { rules: ['G426'] }, season: true },
  // Driver Hub routine (G305, G401, G403, G404, G423)
  { id: 'ftc.c.dh.setup', skill: 'ftc.r12', q: 'Driver Hub before the match starts: what must be done?', a: self('Select the AUTO OpMode, press INIT, and have the 30-second AUTO timer on (G305). The match won’t start until an OpMode is INIT’d.'), src: { rules: ['G305'] }, season: false },
  { id: 'ftc.c.dh.start', skill: 'ftc.r12', q: 'When do you press start (▶) for AUTO?', a: self('Right as the match starts, within a moment (G401.A). Not before.'), src: { rules: ['G401'] }, season: false },
  { id: 'ftc.c.dh.auto', skill: 'ftc.r13', q: 'During AUTO, what may you still do on the Driver Hub?', a: self('Only press stop (■), or act for safety (G401). No steering, no other buttons.'), src: { rules: ['G401'] }, season: false },
  { id: 'ftc.c.dh.transition', skill: 'ftc.r13', q: 'During the transition, what may you do on the Driver Hub?', a: self('Stop AUTO, pick the TeleOp OpMode, press INIT, and press start. If INIT makes anything move or twitch, wait for TELEOP to press INIT (G403).'), src: { rules: ['G403'] }, season: false },
  { id: 'ftc.c.dh.end', skill: 'ftc.r13', q: 'At 0:00, what do you do on the Driver Hub?', a: self('Press stop (■) so the robot is clearly no longer controlled (G404).'), src: { rules: ['G404'] }, season: false },
  // R11: the coach's own rules (G423, G424, G302)
  { id: 'ftc.c.coach.ds', skill: 'ftc.r11', q: 'The six things a drive coach may do with the driver station once the match starts?', a: self('Hold it, troubleshoot it, select OpModes, press INIT, press start, press stop (G423).'), why: 'In AUTO that’s only start, right as the match starts, and stop (G401).', src: { rules: ['G423', 'G401'] }, season: false },
  { id: 'ftc.c.coach.gamepad', skill: 'ftc.r11', q: 'Once the match starts, may the drive coach hold a gamepad?', a: yn(false), why: 'Coaches keep hands off the gamepads (G423).', src: { rules: ['G423'] }, season: false },
  { id: 'ftc.c.coach.elements', skill: 'ftc.r11', q: 'May the drive coach touch a scoring element (except for safety)?', a: yn(false), why: 'G424; a MINOR FOUL if strategic.', src: { rules: ['G424'] }, season: false },
  { id: 'ftc.c.coach.phone', skill: 'ftc.r11', q: 'May anything you bring to the field communicate with anyone outside the arena?', a: yn(false), why: 'G302.C, medical equipment excepted: phones go into airplane mode.', src: { rules: ['G302'] }, season: false },
  // R17: Question Box (T301, T302)
  { id: 'ftc.c.qbox.who', skill: 'ftc.r17', q: 'Who may go to the Question Box to talk to the Head Referee?', a: self('At most 2 people from the team, and 1 of them must be a student (T301).'), src: { rules: ['T301'] }, season: false },
  { id: 'ftc.c.qbox.when', skill: 'ftc.r17', q: 'Until when can you ask about a qualification match?', a: self('Any time before alliance selection starts; at an event with no playoffs, within 5 minutes of the last qualification match (T302). Best within 3 matches, while it’s fresh.'), src: { rules: ['T302'] }, season: false },
  // R20: the time words (10.6)
  { id: 'ftc.c.momentary', skill: 'ftc.r20', q: 'MOMENTARY means under about how many seconds?', a: n(3), src: { sections: ['10.6'] }, season: false },
  { id: 'ftc.c.continuous', skill: 'ftc.r20', q: 'CONTINUOUS means over about how many seconds?', a: n(10), src: { sections: ['10.6'] }, season: false },
  { id: 'ftc.c.pin', skill: 'ftc.r9', q: 'How many seconds may a pin last before it’s a MAJOR FOUL?', a: n(G.pinSeconds), why: 'Then one more MAJOR for every further 3 seconds (G421).', src: { rules: ['G421'] }, season: false },
  { id: 'ftc.c.strategic', skill: 'ftc.r20', q: 'What makes an action STRATEGIC?', a: self('Done for a competitive advantage, including reckless actions whose results were foreseeable. An accident never is, but using an accident on purpose is.'), src: { sections: ['10.6'] }, season: false },
  // J1: award criteria (6.1, 6.3), required first, then encouraged
  { id: 'ftc.c.j.groups', skill: 'ftc.j1', q: 'Which awards sit in each of the three groups that feed Inspire?', a: self('Machine, Creativity and Innovation: Innovate, Control, Design. Team Attributes: Connect, Reach, Sustain. Documentation: Think.'), src: { sections: ['6.1'] }, season: false },
  { id: 'ftc.c.j.inspire', skill: 'ftc.j1', q: 'What does Inspire require?', a: self('- A portfolio.\n- Being a strong contender in Machine, Creativity and Innovation, in Team Attributes and in Think.\n- A positive, inclusive team where every member contributes.\n- Being able to share the team’s experience with the judges.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.think', skill: 'ftc.j1', q: 'Think: the portfolio must show at least one of which four things?', a: self('- The engineering process.\n- Lessons from the robot learned and applied.\n- Options compared, and why one was chosen.\n- The maths used to decide.\nEncouraged: easy to read, and easy to find things in.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.connect', skill: 'ftc.j1', q: 'Connect: what is required, and what is encouraged?', a: self('Required: a plan for building members’ skills, with learning goals and the steps taken. Encouraged: relationships with STEM professionals, and working with the engineering community.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.reach', skill: 'ftc.j1', q: 'Reach: what is required, and what is encouraged?', a: self('Required: outreach planning (objectives, strategy, how it grows FIRST) and proven recruitment of new teams, coaches, mentors or volunteers. Encouraged: communicating as ambassadors, and outreach materials that keep improving.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.sustain', skill: 'ftc.j1', q: 'Sustain: what is required, and what is encouraged?', a: self('Required: a long-term plan (money, season planning, sustainability goals) and how progress on it is measured and tracked. Encouraged: defined roles, developing leaders, and managing risk.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.innovate', skill: 'ftc.j1', q: 'Innovate: what is required, and what is encouraged?', a: self('Required: engineering work showing how the design developed, and a creative or unique design that works reliably most of the time. Encouraged: explaining how risks were reduced.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.control', skill: 'ftc.j1', q: 'Control: what is required, and what is encouraged?', a: self('Required: a portfolio summary of the control parts, the problems they solve and what they do, and using sensor feedback to control the robot. Encouraged: it works in most matches, its reliability can be explained, and lessons from the engineering process.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.design', skill: 'ftc.j1', q: 'Design: what is required, and what is encouraged?', a: self('Required: an elegant, efficient or easy-to-maintain design, judged on the whole robot or its whole design process. Encouraged: it looks and works distinctively, the reasons for choices are clear, and it fits the team’s game strategy.'), src: { sections: ['6.3'] }, season: false },
  { id: 'ftc.c.j.needsport', skill: 'ftc.j1', q: 'Which three awards require a portfolio?', a: self('Inspire, Think and Control.'), src: { doc: 'JPG', sections: ['page 31'] }, season: false },
  // J3: portfolio rules (A201, A202)
  { id: 'ftc.c.j.pages', skill: 'ftc.j3', q: 'At most how many pages of portfolio content will the judges read, not counting the cover?', a: n(15), why: 'Anything past that is ignored. The cover carries the team number and isn’t judged.', src: { rules: ['A201', 'A202'] }, season: false },
  { id: 'ftc.c.j.mb', skill: 'ftc.j3', q: 'A digital portfolio has to be under how many megabytes?', a: n(15), src: { rules: ['A201', 'A202'] }, season: false },
  { id: 'ftc.c.j.links', skill: 'ftc.j3', q: 'Will the judges open a link, video or QR code in the portfolio?', a: yn(false), why: 'They read the pages only, so what matters has to be on the page.', src: { rules: ['A201', 'A202'] }, season: false },
  { id: 'ftc.c.j.names', skill: 'ftc.j3', q: 'May the portfolio give members’ full names?', a: yn(false), why: 'First name and last initial, and as little personal information as possible.', src: { rules: ['A201', 'A202'] }, season: false },
  { id: 'ftc.c.j.since', skill: 'ftc.j3', q: 'Does work from before January 1, 2026 count in this season’s portfolio?', a: yn(false), why: 'Earlier seasons may be mentioned to show how the team has grown.', src: { rules: ['A201', 'A202'] }, season: true },
  { id: 'ftc.c.j.ai', skill: 'ftc.j3', q: 'May the team use AI tools to help make the portfolio?', a: yn(true), why: 'With a footnote credit naming the team and the tool.', src: { rules: ['A201', 'A202'] }, season: false },
  // J4: the judging interview (A203 to A210)
  { id: 'ftc.c.j.must', skill: 'ftc.j4', q: 'Can a team win a judged award without taking part in an initial interview?', a: yn(false), src: { rules: ['A203'] }, season: false },
  { id: 'ftc.c.j.students', skill: 'ftc.j4', q: 'At least how many students must come to the judging interview?', a: n(2), why: 'With the portfolio, and the robot if the team wants.', src: { rules: ['A204'] }, season: false },
  { id: 'ftc.c.j.five', skill: 'ftc.j4', q: 'How many minutes does the team present without interruption at the start of the interview?', a: n(5), why: 'The team may stop sooner; the rest of the slot (at least 10 minutes in all) is the judges’ questions.', src: { rules: ['A205', 'A207'] }, season: false },
  { id: 'ftc.c.j.adult', skill: 'ftc.j4', q: 'May an adult in the interview help answer a question?', a: yn(false), why: 'One adult may watch in silence and must not coach.', src: { rules: ['A208'] }, season: false },
  { id: 'ftc.c.j.record', skill: 'ftc.j4', q: 'May the team photograph or record its interview?', a: yn(false), src: { rules: ['A210'] }, season: false },
  // J8: what judges set aside, and limits on winning
  { id: 'ftc.c.j.ignore', skill: 'ftc.j8', q: 'What do judges leave out when they decide awards?', a: self('Past seasons’ results, what they know of the team personally, websites and social media, and match scores, penalties and rankings. They may watch a match to see a mechanism work, never to count the score.'), src: { sections: ['6.1.1'] }, season: false },
  { id: 'ftc.c.j.one', skill: 'ftc.j8', q: 'How many judged awards can one team win at an event?', a: n(1), src: { rules: ['A213', 'A214', 'A215'] }, season: false },
]
