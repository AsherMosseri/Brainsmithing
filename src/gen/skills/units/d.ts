// First aid, by the signs: burns and heat, a bad allergic reaction, a stroke, a
// seizure. The same rule as in c.ts: every step is on a page, and the newer
// page wins.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { clock } from '../help.ts'

export const SIGNS: Unit = { title: 'First aid: knowing the signs', skills: [
  skill({
    id: 'life.do.burns', title: 'Burns, and too much heat', facts: 'burn burn-more heat own',
    idea: 'Both need cooling, right away. Hold a burn under cool running water for 5 to 20 minutes, and slip off rings and anything tight. No ice on the skin, and no butter. Then cover it loosely with something clean that won’t stick. Someone who’s hot, sweaty and dizzy needs shade, wet cloths and small sips. If they’re confused or pass out in the heat, that’s heat stroke. Call 911, and cool them with whatever water you have.',
    hint: 'Cool water, 5 to 20 minutes. Confused in the heat: 911, and start cooling now.',
    example: `| Hand on a hot pan | Cool running water, rings off
| Dizzy and sweaty after a race | Shade, wet cloths, sips
| Confused after a race | 911, and cold water all over
> The second and third can look alike. Ask a simple question, like what day it is.
> Being confused is what turns a bad afternoon into an emergency.`,
    items: `
@order pan burn
You’ve burned your hand on a pan. Put these in order.
? What comes first?
+ Turn on the cool tap, and slip off any rings
+ Hold the burn under it for at least five minutes
+ Cover it loosely with something clean that won’t stick
> Five minutes at least, and up to twenty. It feels long, and that’s the part that helps.
@order electric-steps burn-more
Someone got a shock from a broken lamp, and has a small burn. Put these in order.
? What comes first?
+ Turn off the power before you touch them
+ Call 911, and check that they answer you and are breathing
+ Cool the burn under running water for 15 minutes
> Touch them while the power’s on and it can reach you too. And a shock can upset the heart, so check that first.
@all worse burn burn-more
? Which of these can make a burn worse?
= Ice straight onto the skin
= Butter
= A sticky bandage on top of it
- Cool water from the tap ~ That’s the treatment.
- A clean cloth laid loosely over it ~ That keeps it clean without sticking.
> Ice can harm skin that’s already hurt. Butter holds the heat in.
@sure quick-rinse burn
? A few seconds under the tap is enough for a burn, as long as it stops hurting.
= false
> The advice is 5 to 20 minutes, starting right away.
@all see-someone burn burn-more
? Which burns need a doctor or nurse to look at them soon?
= One with blisters, bigger than the person’s palm
= One on the face
= One on the hand that’s gone white and doesn’t hurt
- A small pink patch on the arm that’s fading ~ Cool water, then keep an eye on it.
> Big, deep, or on the face, hands or feet. A deep burn may hardly hurt, and that’s not a good sign.
@choose stuck burn-more
A sleeve has melted onto someone’s burned arm.
? What do you do with the cloth?
= Leave it, and run cool water over it
- Peel it off gently before the water ~ It can take the skin with it.
- Cut it all away, then use the water ~ If it’s stuck, that’s for the hospital.
- Dry it off, then wrap the arm tightly ~ Loose is the word for burns, and cooling comes first.
> Anything loose comes off, like a watch. Anything stuck stays. Call 911 for one like this.
@sure electric burn-more
? A burn from electricity can be ignored if the mark on the skin is tiny.
= false
> Electricity can do harm inside that you can’t see. Even for a small mark, get medical help.
@choose runner heat
It’s a hot day. Someone stops running, staggers, and can’t tell you where they are.
? What do you do?
= Call 911 and start cooling them
- Sit them in the shade and wait ~ Confused in the heat means waiting is dangerous.
- Get them to finish a sports drink ~ Someone that confused may not swallow safely.
- Walk them slowly until they feel better ~ Moving makes more heat.
> Cold water up to the neck is best. If there’s no tub, use a hose, wet towels, ice packs and a fan.
@all no-tub heat
There’s no tub, and someone has heat stroke. 911’s been called.
? How can you cool them until help comes?
= A cold shower or a hose
= Wet towels and ice packs
= Misting them with water and fanning
- Wait, so the ambulance can do it ~ Cooling starts now, while you wait.
- A light blanket over them ~ That holds the heat in.
> Use more than one. Keep going for 20 minutes, or until they’re better or help takes over.
@sure sweating heat
? Someone who’s still sweating can’t have heat stroke.
= false
> They can be sweating a lot, a little or not at all. Look at how they’re thinking and acting instead.
@wrong heat-table heat
| What you see on a hot day | What to do
| Sweaty, with a headache | Shade, wet cloths, sips
| Can’t remember the day | Rest, then check in an hour
| Passed out | 911, and cool them
| Weak and tired, thinking clearly | Stop, shade, cool down
? Which row is a dangerous plan?
- Sweaty, with a headache ~ Right. Call 911 if it isn’t getting better.
= Can’t remember the day
- Passed out ~ Right, both at once.
- Weak and tired, thinking clearly ~ Right. That’s how to keep it from getting worse.
> Confused in the heat is heat stroke until somebody shows otherwise. That’s 911 now.
@choose sips heat
Someone’s hot, sweaty and a little dizzy, but thinking clearly. You’ve moved them to the shade.
? What else helps?
= Wet cloths, a fan, and small sips
- A sweatshirt, so they don’t cool too fast ~ Cooling is what they need.
- A big bottle of water, all at once ~ Small sips are the advice, and not too quickly.
- Getting back to it after a few minutes ~ Give it several hours after they feel fine.
> A sports drink is a good choice if there is one. Water’s fine if there isn’t.
@sure ring burn
? With a burned hand, rings come off right away, before anything else gets bandaged.
= true
> Belts and watches too, if they’re near the burn. Leave only what’s stuck to it.`,
  }),
  skill({
    id: 'life.do.allergy', title: 'A bad allergic reaction', facts: 'anaphylaxis pen sting own',
    idea: 'Some allergic reactions take over the whole body. Watch for a swollen face or lips, trouble breathing, a rash or hives, throwing up, or feeling faint, often after a food, a sting or a medicine. The treatment is epinephrine. People who’ve had one before often carry it in an auto-injector. It goes into the outer thigh at the first sign. Help them use it if they need help, and call 911 even if they start to feel better.',
    hint: 'Epinephrine in the outer thigh at the first sign, and 911 either way.',
    example: `| 12:05 | A cookie with nuts in it
| 12:09 | Hives, and lips getting bigger
| 12:10 | Auto-injector in the outer thigh, 911 on speaker
| 12:12 | Breathing easier. Still waiting for the ambulance.
> Lips swelling minutes after a food: that’s enough to act on.
> Better by 12:12 is good news. It isn’t the end of it.`,
    items: `
@order reaction anaphylaxis pen
Your friend’s lips are swelling and breathing is getting hard. There’s an auto-injector in the bag. Put these in order.
? What comes first?
+ Hand it over, while someone calls 911
+ Help press it into the outer thigh, if they need help
+ Note the time
+ Stay and watch until the ambulance comes
> The ambulance crew will want to know when it was given. Hand them the used one too.
@all signs anaphylaxis
? Which are signs that an allergic reaction is taking over the whole body?
= Lips or tongue swelling up
= Trouble breathing
= Feeling faint and looking pale
- Itchy eyes every spring ~ That’s an allergy, but not this kind.
- One sore red bump where a bee stung ~ That’s the sting itself, staying in one place.
> Trouble breathing is reason enough all by itself. Don’t wait for the others.
@choose thigh pen
? Where does an epinephrine auto-injector go?
= The outer middle of the thigh
- The upper arm, like a vaccine ~ This one’s made for the thigh.
- The belly, to one side ~ It goes into the big muscle on the outside of the thigh.
- Right next to the sting ~ It has to reach the whole body, not one spot.
> The device has pictures on its side. If a friend carries one, ask to see it on a calm day.
@choose better anaphylaxis pen
The auto-injector worked. Your friend’s breathing well again, and says, “No need for 911.”
? What do you do?
= Call 911 all the same
- Wait and see, since it worked ~ Some people need a second dose, or more care than you can give.
- Drive to a drugstore for a new one ~ A drugstore can’t treat this if it goes on.
- Let them sleep it off ~ Then nobody sees it if it gets worse.
> Epinephrine buys time. The hospital is what the time is for.
@wrong waiting anaphylaxis pen
Someone at the table has hives, a tight throat and swelling lips.
? Which line is the dangerous one?
= “Let’s see if it passes before we use it.”
- “Where’s your auto-injector?” ~ Just the right question.
- “I’m calling 911.” ~ Yes, right now.
- “Sit however it’s easiest to breathe.” ~ Good. Let them choose.
> The earlier it goes in, the better. It’s meant for the first sign, not the last resort.
@sure second pen
? Some people need a second dose of epinephrine.
= true
> If it’s no better 5 to 10 minutes later and help isn’t there, a second injector can be used. Tell 911 too.
@sure ambulance pen
? Once 911 is on the way, the auto-injector can wait, since the crew will have some.
= false
> It’s for now. Minutes matter, and that’s why people carry one.
@wrong who-now anaphylaxis sting
? Who needs epinephrine right now?
- Someone sneezing near a cat ~ An allergy, and a mild one.
- Someone with a sore bump from a wasp ~ It’s staying in one place, and they’re breathing well.
- Someone with itchy eyes in April ~ That’s pollen. Annoying, not dangerous like this.
= Someone faint, with hives, after a new medicine
> Skin and faintness together, soon after something new: that’s the whole body.
@choose sting sting
A bee stung your arm. It hurts, there’s one red bump, and you feel fine otherwise.
? What do you do?
= Get the stinger out and wash it
- Leave the stinger for a doctor ~ Take it out as soon as you can. Pluck it or scrape it.
- Call 911 ~ You’d do that if it spread past the sting, or got hard to breathe.
- Use a friend’s auto-injector to be safe ~ It’s for a whole-body reaction, and it’s your friend’s.
> Something cold can help the pain. Keep an eye on yourself for anything beyond the arm.
@all ahead own pen
You’re going camping with someone who has a bad nut allergy.
? What’s useful to ask before you leave?
= Where the auto-injector will be
= What it looks like when a reaction starts
= How that injector works
- Whether the allergy is real ~ They live with it every day. Take their word.
> It’s a two-minute talk, and most people are glad somebody asked.
@predict bottom-bag pen own
The auto-injector is packed at the very bottom of the big backpack, under the tent.
? What’s the trouble with that?
= It takes minutes to reach
- It’ll get too cold down there ~ It might not. How soon you can get to it matters more.
- Nothing, as long as everyone knows ~ Knowing doesn’t make it quicker to dig out.
< Everyone knows where it is, and nobody can get to it.
> It’s for the first sign. A side pocket or a belt is the place.
@sure help-use pen
? If someone’s too weak to use their own auto-injector, it’s all right to help them.
= true
> They may be too short of breath or too faint. Helping with it is just what first aid advice says to do.`,
  }),
  skill({
    id: 'life.do.stroke-seizure', title: 'A stroke, and a seizure', facts: 'stroke seizure own',
    idea: 'For a stroke, check Face, Arms, Speech. If one side of the face droops, one arm drifts down, or the words come out wrong, it’s Time: call 911, and note when it began. Call even if it passes. In a seizure, move hard things away, turn them on their side, and time it. Don’t hold them down, and put nothing in their mouth. Call 911 for a first one, one over 5 minutes or in water, or if another follows.',
    hint: 'Face, arms, speech, time. For a seizure: clear the space, on their side, and time it.',
    example: `“Smile for me.” One side stays flat.
“Lift both arms.” The left one sinks.
“Say: the sky is blue.” It comes out as mush.
“It’s 2:10. I’m calling 911.”
> Any one of the first three is enough.
> The time goes to the hospital with them.`,
    make: {
      choose: [['five', (r) => {
        const from = r.int(9 * 60, 20 * 60), d = [5, 10, 15, 30]
        return {
          scene: { text: [`Someone who’s had seizures before has one at ${clock(from)}. You look at the clock.`] }, ask: 'If it’s still going, by when does somebody need to have called 911?',
          options: d.map((n) => (n === 5 ? good(clock(from + n)) : opt(clock(from + n), `That’s ${n} minutes. Too long to wait.`))),
          why: 'Most seizures stop by themselves in a minute or two. Past five minutes, they need medical help.',
        }
      }]],
    },
    items: `
@order fast stroke
? You think it might be a stroke. Put these in the order of the letters F, A, S, T.
+ Ask them to smile
+ Ask them to lift both arms
+ Ask them to say a simple sentence
+ Call 911, and note the time
> Face, Arms, Speech, Time. If the smile’s already lopsided, skip straight to the call.
@all stroke-signs stroke
? Which of these, coming on suddenly, could be a stroke?
= One side of the face droops
= One arm goes weak
= Words come out slurred or mixed up
= Trouble seeing
- Both legs ache after a long hike ~ That’s both sides, and there’s a reason for it.
> Sudden, and often on one side. A sudden bad headache or loss of balance can be one too.
@choose passes stroke
Someone’s speech goes slurred. Ten minutes later they sound fine and say to forget it.
? What do you do?
= Call 911 all the same
- Call only if it happens again ~ The next one could be a full stroke.
- Have them rest, and check tonight ~ The risk is highest in the first days.
- Make a doctor’s visit for next week ~ That could be days too late.
> A stroke that passes is a warning. Many of the big ones that follow come within two days.
@sure drive stroke
? For a stroke, driving the person to the hospital yourself is better than calling 911, since it saves waiting.
= false
> An ambulance crew can start care on the way.
@choose when-it-began stroke
The ambulance crew arrives for someone who may be having a stroke.
? What will they most want to hear from you?
= When it started
- What they had for lunch ~ It may come up later. It isn’t the first thing.
- How they’ve slept this week ~ That won’t change what happens in the next hour.
- What you think caused it ~ They’ll look into that themselves.
> If you didn’t see it start, tell them when they were last all right.
@wrong stroke-table stroke
| What you see | What someone does
| One arm drifts down | Calls 911
| Half the mouth droops | Calls 911
| Words come out jumbled | Lets them nap first
| It all stops after ten minutes | Calls 911
? Which row is the mistake?
- One arm drifts down ~ Right. One sign is enough.
- Half the mouth droops ~ Right. One sign is enough.
= Words come out jumbled
- It all stops after ten minutes ~ Right. It can come back worse.
> With a stroke, time is what’s running out. Nobody naps first.
@wrong seizure-lines seizure
Someone’s having a seizure on the floor.
? Which plan could hurt them?
- “I’ll push the chairs away.” ~ Good. Nothing hard to hit.
- “I’m timing it.” ~ Good. Five minutes is the line.
- “I’ll stay until they’re fully awake.” ~ Good. They may be confused at first.
= “I’ll hold their arms still.”
> Holding someone doesn’t stop a seizure. It can hurt them, and you.
@sure tongue seizure
? Someone having a seizure can swallow their tongue, so you put something soft between their teeth.
= false
> Nobody can swallow their tongue. Things in the mouth break teeth, and fingers get bitten.
@all seizure-911 seizure
? Which seizures mean calling 911?
= It’s their first one ever
= It’s been going for seven minutes
= It happened in a pool
= A second one starts before they’ve come around
- They’ve had them before, it took a minute, and they’re fully themselves again ~ Stay a while. This one may not need an ambulance.
> Call too if they’re hurt or pregnant, or if you don’t know whether they’ve had one before.
@choose after seizure
The seizure has stopped. They’re breathing, but sleepy and mixed up.
? What do you do?
= Keep them on their side, and stay
- Give them a drink of water ~ Not until they’re fully awake. They could choke.
- Help them up for some fresh air ~ They could fall. Let them come around first.
- Leave them to sleep it off alone ~ Someone has to see how they’re doing.
> If they aren’t back to themselves in 5 to 10 minutes, call 911.
@order seizure-steps seizure
A classmate starts to have a seizure while standing. Put these in order.
? What comes first?
+ Help them down to the floor
+ Move hard things out of the way, and turn them on their side
+ Stay beside them until it stops
+ Tell them calmly what happened, once they’re awake
> Look at a clock as soon as you can, so you know when five minutes is up.`,
  }),
] }
