// Log scales, and the statistics that's about judging: what a link, a poll, a
// study or a graph can and can't show. What the planner needs from the start;
// the problems and the lessons' words are in later/disc, a file that loads
// with a session.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const JUDGING: readonly MathGenerator[] = [
  lateAll('ma.s13.12', 1, [25, 35, 45], [['how many times as strong', 'read the axis'], ['from times to steps', 'halfway on the axis', 'the energy in it'], ['many at once', 'twice the number', 'true of log scales']]),
  lateAll('ma.s22.11', 1, [25, 45, 50], [['what’s behind both', 'which r is strongest'], ['what follows from a link', 'what could explain it'], ['what would show a cause', 'cause or only a link']]),
  lateAll('ma.s22.12', 1, [25, 45, 50], [['who’s left out', 'the fairest way'], ['which are fair', 'scale it up', 'keep the shares'], ['which way it leans', 'what would mend it']]),
  lateAll('ma.s22.13', 1, [30, 45, 50], [['was it an experiment', 'what was changed'], ['what it can show', 'how big a gap'], ['where it goes wrong', 'what the shuffles say']]),
  lateAll('ma.s22.16', 1, [30, 45, 45], [['how it looks', 'how much it really grew', 'points or percent'], ['what a percent hides', 'there and back', 'which average'], ['what’s misleading', 'which are fair to readers', 'the part they left out']]),
]
/** Its stories are in stories/s22-margin.ts. */
export const MARGIN: MathGenerator = storySkill({
  id: 'ma.s22.15', v: 1, softTime: [30, 45, 55],
  when: 'Saying how far off a poll may be, only because of who was picked.',
  idea: 'A random sample is seldom exactly right. The margin of error says how far off it may well be. About 95 polls in 100 land that close. The quick rule, in percentage points: divide 100 by the square root of how many were asked. To halve the margin, ask 4 times as many.',
  kinds: [['the range', 'from the size'], ['how many to ask', 'in numbers'], ['a lead', 'a group inside']],
})
