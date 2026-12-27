// Made-up matches to look back on. Each asks the four questions of After the
// match, with three answers to pick from: one that says what happened, one that
// blames, and one that says nothing much. All three get a plain answer back.
// Every number is the made-up teams' own, or the dated config's.

import { BIOBUZZ as G } from '../../subjects/ftc/biobuzz.ts'

export const KINDS = ['plain', 'blame', 'vague'] as const
export type Kind = (typeof KINDS)[number]
/** What was said, and what it does for the next match. */
export type Said = readonly [say: string, back: string]
export type Ask = Readonly<Record<Kind, Said>>
export interface PastMatch {
  id: string
  title: string
  story: readonly string[]
  /** In the order of the four questions. */
  asks: readonly [Ask, Ask, Ask, Ask]
  /** The numbers in it that are the teams' own. */
  own: readonly string[]
}

const ask = (plain: Said, blame: Said, vague: Said): Ask => ({ plain, blame, vague })
const LAST = G.timing.endgameWhistle, PIN = G.pinSeconds

export const MATCHES: readonly PastMatch[] = [
  {
    id: 'stopped', title: 'Your partner’s robot stopped', own: ['two', 'three'],
    story: ['You planned on three tips, and your partner planned on two. Both robots were going to park.', 'Halfway through, your partner’s robot stopped. Yours sat and waited for its turn at the hive for a while before anybody noticed.', 'You got two tips, and you parked. You lost.'],
    asks: [
      ask(['Three tips from us, two from them, and both robots parked.', 'That’s a plan you can hold the match up against.'], ['We meant to win, if our partner had done their part.', 'That’s about how it came out. The plan was made before anything went wrong.'], ['We just wanted to play well and get a lot of points.', 'Everybody wants that. It doesn’t say what the robots were going to do.']),
      ask(['Their robot stopped halfway. We waited, and got two tips.', 'Somebody who missed the match would know what happened now.'], ['Our partner let us down, and it cost us the whole match.', 'It may have felt that way. It leaves out the part where your robot sat and waited.'], ['It didn’t really go the way that we wanted it to.', 'True. The next question needs a little more to work with.']),
      ask(['Nobody was watching their robot, so we kept on waiting.', 'That one’s yours, so you can do something about it.'], ['They should’ve checked their robot before the match.', 'Maybe so. There’s nothing in it your team can do in the next one, though.'], ['It was bad luck. Robots stop. That’s just how it goes.', 'Robots do stop. How long you waited wasn’t luck.']),
      ask(['One of us watches their robot, and calls it if it stops.', 'One job, one person. You could do that in the very next match.'], ['We ask to be put with a better partner the next time.', 'Nobody gets to pick that before a match. You’d be waiting on somebody else.'], ['We practice more, drive better, and fix everything.', 'That’s a lot to carry into one match. Which part goes first?']),
    ],
  },
  {
    id: 'late', title: 'One more tip, and no park', own: ['three'],
    story: [`The plan was to go park at the whistle, with ${LAST} seconds left.`, 'When it blew, your driver asked if there was time for one more. You didn’t say anything.', 'The launch missed, and the robot was still on its way in when time ran out. You lost by three points.'],
    asks: [
      ask(['Go park at the whistle, whatever else was going on.', 'Short, and anybody could tell if it happened.'], ['Park, if our driver had listened to the plan.', 'That’s already the answer to why. This one’s only what you’d planned.'], ['Finish strong. We always try to finish strong.', 'It sounds good. A driver couldn’t tell from it when to go.']),
      ask(['We went for one more, it missed, and we didn’t park.', 'Three plain facts, in order.'], ['Our driver got greedy and threw the match away.', 'Your driver asked you first. That part’s missing.'], ['We ran out of time. The end went by so fast this time.', 'It did. What was the robot doing while it went by?']),
      ask(['They asked, I didn’t answer, and they had to guess.', 'It’s not fun to say, and it’s the part you can change.'], ['Our driver doesn’t make good choices under pressure.', 'Would they say the same? They asked, and heard nothing.'], ['There’s just too much going on at the end of a match.', 'There is. That’s a reason to settle it ahead of time.']),
      ask(['At the whistle I say “park” out loud, every time.', 'You’ll know after the next match if you did it.'], ['Somebody else drives at the end of the next match.', 'A new driver would still be waiting to hear from you.'], ['We all try to stay calmer at the end of the match.', 'Calm helps. It’s hard to do on purpose, and easier with one word to listen for.']),
    ],
  },
  {
    id: 'won', title: 'You won, but auto went wrong', own: ['two'],
    story: ['You won by a lot. In auto, though, your robot and your partner’s ran into each other on the way to the hive. Neither one tipped it, and neither one parked.', 'You’d talked before the match for two minutes, mostly about the end. Nobody had asked where the robots would start.'],
    asks: [
      ask(['A tip and a park from us in auto, and the same from them.', 'Now you can see what auto was missing.'], ['Our usual auto, if they’d stayed out of the way.', 'They had a usual auto, too. Nobody had put the two side by side.'], ['Win. And we did win, so that worked out fine.', 'You did. Auto still didn’t do what you’d planned.']),
      ask(['We hit each other in auto, and nobody tipped or parked.', 'It’s easy to leave that out after a win. Good that it’s in.'], ['They drove right into us, and it ruined our auto.', 'Both robots were headed for the same spot. They could say the same about you.'], ['Auto was kind of messy, but the rest was great.', 'Messy how? That’s the part worth writing down.']),
      ask(['We never asked each other where the robots would start.', 'It’s one question, and it takes a few seconds to ask.'], ['They didn’t tell us where they were going to go.', 'That’s true, and you didn’t tell them. Either one of you could have asked.'], ['Things like that happen when you’re in a hurry.', 'You had two minutes. It’s about what they went to.']),
      ask(['Before every match, we ask where they go in auto.', 'You can do that with any partner, starting now.'], ['We tell partners to stay out of our way in auto.', 'They’d still need to know which way that is. Asking gets you there faster.'], ['We keep doing what we’re doing, since it’s working.', 'Most of it is. This one thing could cost you in a closer match.']),
    ],
  },
  {
    id: 'pin', title: 'A foul you saw coming', own: ['twelve'],
    story: ['The plan was to keep tipping and leave the other robots alone.', `Near the end, your robot had another one stuck against the wall. A pin can last ${PIN} seconds. The referee was counting out loud.`, 'Your driver couldn’t see it from where they stood. You could, and you didn’t call it in time.', 'It was a major foul, and you lost by twelve points.'],
    asks: [
      ask(['Keep tipping, and leave the other robots alone.', 'It’s plain that a pin was never part of it.'], ['Play fair, which is more than the other team did.', 'The story doesn’t say anything about them. This is about your plan.'], ['Play our own game, and just do what we always do.', 'Somebody new to the team wouldn’t know what that is.']),
      ask([`We held a robot for over ${PIN} seconds and got a major foul.`, 'What it was, and how long. That’s all it needs.'], ['The referee gave the match to the other alliance.', 'They were counting out loud. It wasn’t a surprise to everyone.'], ['There was a foul near the end, and then we lost.', 'What kind? You can’t steer around it without knowing.']),
      ask(['I saw the pin, and I didn’t call “back off” in time.', 'You were the one who could see it. That’s good to know for next time.'], ['The other robot wouldn’t get out of our driver’s way.', 'It was up against a wall. It didn’t have anywhere to go.'], ['We didn’t know that it was going to be called.', 'The count was your warning. Who was listening for it?']),
      ask(['When I hear a count, I yell “back off” right away.', 'It’s two words, and you’ll know just when to say them.'], ['We ask for a different referee in the next match.', 'You don’t get to choose. The count will be the same with anybody.'], ['We try to be a lot more careful around other robots.', 'Careful is good. What would your driver do differently, though?']),
    ],
  },
]
