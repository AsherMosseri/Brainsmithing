// First aid, for right now: 911, the heart, choking, bleeding. Every step is on
// a page of the American Heart Association, the Red Cross, 911.gov or Poison
// Control, named in data/lessons/skills.json. The newer page wins. Something no
// page said isn't in here.

import { count, good, opt, skill, type Unit } from '../../plain/kit.ts'

export const RIGHT_NOW: Unit = { title: 'First aid: right now', skills: [
  skill({
    id: 'life.do.call', title: 'Calling 911, or Poison Control', facts: 'call911 speaker poison poison-first poison-air own',
    idea: 'Call 911 when someone needs an ambulance, the police or firefighters right away. Say where you are first, so help can find you even if the call drops. Then say what’s happening. Put the phone on speaker, do what the call-taker says, and don’t hang up until they tell you to. If it might be poison, but they’re awake and all right, call Poison Control: 1-800-222-1222, free, day and night. Never make someone throw up.',
    hint: 'Where first, then what. Speaker on, and stay on the line.',
    example: `“We’re at 214 Alder Street, apartment 3B. My neighbor fell and won’t wake up. I’m calling from 555-0142.”
> Where came first. The apartment number saves them knocking on ten doors.
> Then what happened, in one plain line.
> Then the number, in case they need to call back.
> If it’s poison on the skin or in an eye, rinse first, for 15 minutes at least. If it’s fumes, get to fresh air first. Then call Poison Control.`,
    items: `
@order say call911 own
You’ve called 911 about a kitchen fire. Put what you say and do in order.
? What comes first?
+ The address, with the apartment number
+ “The stove’s on fire and we’re all outside.”
+ Answers to whatever the call-taker asks
+ Hanging up, once they say you can
> With the address, they can send someone while you’re still talking.
@choose where call911
? What does a 911 call-taker need before anything else can happen?
= The address
- How it started ~ That may help later. Nobody can drive to a “how”.
- The name of the person who’s hurt ~ The ambulance looks for a place, not a name.
- Which hospital you’d like ~ The crew sorts that out once they’re there.
> Phones don’t always give an exact place. So say it, and the apartment or floor too.
@choose cleaner poison
Someone took a sip from a bottle of cleaner by mistake. They’re awake, talking and breathing normally.
? What’s the best thing to do?
= Call Poison Control right away
- Make them throw up ~ Never do that. It often does more harm.
- Give them something to eat ~ Nothing to eat or drink unless you’re told to.
- Wait an hour and see how they feel ~ Ask someone who knows, while there’s still time to do something.
> The number’s 1-800-222-1222. Have the bottle in your hand, since they’ll ask what it was.
@all now-911 poison
? It might be poison. Which of these mean 911, not Poison Control?
= They can’t be woken up
= They’re having trouble breathing
= They’re having a seizure
- They got some cleaner on one hand and feel fine ~ Rinse it, then call Poison Control.
> Collapsed, not waking, struggling to breathe or having a seizure: that’s an ambulance.
@wrong slow call911 own
? Which of these will slow the help down?
= “I’m near the big park. Please just come fast.”
- “Mile marker 88, northbound side.” ~ On a highway, that’s an address.
- “The gym at Lakeside High, the door by the track.” ~ A place and a door. Perfect.
- “9 Harbor Road, the blue house behind the store.” ~ Address first, then how to spot it.
> “The big park” could have four sides and ten gates. Read them a street sign or a store’s name.
@sure accident call911
? If you call 911 by accident, the best thing is to hang up quickly so you don’t tie up the line.
= false
> Stay on and say it was a mistake. If you hang up, they may have to send someone to check.
@sure text call911
? You can text 911 from anywhere in the U.S.
= false
> Only some places have it. Call if you can. Where it doesn’t work, you’ll normally get a message back saying so.
@order skin poison-first poison
A strong cleaner has soaked someone’s sleeve. They feel all right. Put these in order.
? What comes first?
+ Take off the wet sleeve
+ Rinse the skin under running water for at least 15 minutes
+ Call Poison Control and tell them what it was
> Get it off, then rinse for longer than feels needed. Then ask what else to do.
@all have-ready call911
? A 911 call-taker is likely to ask for which of these?
= Where you are
= The number you’re calling from
= What’s happening
- Your ID or your insurance ~ Help comes first. That isn’t part of the call.
> Then they’ll tell you what to do until help comes. Many can talk you through first aid.
@choose alone speaker
You’re alone with someone who’s badly hurt, and you have your phone.
? How do you call and help at the same time?
= Put 911 on speaker beside you
- Help for a few minutes, then call ~ Those are minutes when nobody’s on the way.
- Call from the next room, where it’s quiet ~ Then you can’t see them or do what you’re told.
- Text a friend and ask them to call ~ They don’t know what you can see.
> With both hands free, you can do what the call-taker says as they say it.
@wrong who-to-call call911 poison own
| What happened | Who to call
| Smoke from a neighbor’s window | 911
| Someone can’t be woken up | Poison Control
| Swallowed dish soap, feels fine | Poison Control
| A car crash with someone hurt | 911
? Which row has the wrong number?
- Smoke from a neighbor’s window ~ Right. Even if it turns out to be toast.
= Someone can’t be woken up
- Swallowed dish soap, feels fine ~ Right. They’ll say what to do.
- A car crash with someone hurt ~ Right. An ambulance and the police.
> Not waking up is an ambulance, whatever caused it.
@sure cost poison
? Calling Poison Control is free, and someone answers in the middle of the night.
= true
> Any hour, any day: 1-800-222-1222. You can call just to ask whether something’s dangerous.
@choose eye poison-first
Bathroom cleaner has splashed into someone’s eye.
? What comes first?
= Rinsing the eye with lots of water
- Calling, then waiting to hear what to do ~ Call while they rinse, if there are two of you. The water can’t wait.
- Rubbing it until the tears wash it out ~ Tears aren’t nearly enough. It takes a lot of water.
- Covering it, and driving to a doctor ~ Then the cleaner sits in the eye the whole way.
> Contacts out, tap water on, and blink, for 15 to 20 minutes. Then Poison Control. If it burns badly or they can’t see well, call 911 and keep rinsing.
@sure fumes poison-air poison
? Someone mixed two cleaners, and the fumes are making them cough. The first thing they need is fresh air.
= true
> Get outside, and stay out of the fumes yourself. Then call Poison Control. If breathing is hard, or they collapse, it’s 911.`,
  }),
  skill({
    id: 'life.do.cpr', title: 'Hands-only CPR, and an AED', facts: 'arrest cpr-push cpr-small naloxone aed attack own',
    idea: 'Someone collapses, doesn’t answer, and isn’t breathing, or only gasps: treat it as cardiac arrest. Get 911 called and an AED fetched; do what its voice says. Push hard and fast in the center of the chest, 100 to 120 a minute, letting it come back up. Depth: at least 2 inches for an adult, about 2 for a child, 1½ for a baby. Babies, children, drownings and overdoses need breaths too. Can’t? Push anyway. Overdose: naloxone, if there’s some.',
    hint: 'No answer and no normal breathing: 911, an AED, and push hard and fast, 100 to 120 a minute.',
    example: `| You see | They fell, and don’t answer
| You hear | One gasp, then nothing
| You do | 911 on speaker, then push
| Someone else does | Runs for the AED
> A gasp now and then isn’t breathing.
> The call-taker can count out loud with you until the AED or the ambulance comes.
> For a baby, push with the heel of one hand.
> For an overdose, give naloxone too, if there is some.`,
    make: {
      number: [['rate', (r) => {
        const s = r.pick([10, 15, 20, 30]), per = 60 / s, n = r.int(Math.ceil(70 / per), Math.floor(140 / per)), rate = n * per
        return {
          scene: { text: [`You’re practicing on a cushion. A friend counts ${n} pushes in ${s} seconds.`] }, ask: 'How many pushes a minute is that?', num: count(rate, ''),
          slips: [[n, `That’s for ${s} seconds. A minute has ${per} of those.`], ...(s !== 30 ? [[n * 2, 'That would be right for 30 seconds.'] as const] : [])],
          why: `${n} × ${per} = ${rate}. ${rate < 100 ? 'That’s too slow: it wants 100 to 120.' : rate > 120 ? 'That’s too fast: it wants 100 to 120.' : 'That’s in the 100 to 120 it wants.'}`,
        }
      }]],
      choose: [['tempo', (r) => {
        const s = r.pick([10, 15, 20, 30]), per = 60 / s, right = r.pick([100, 104, 108, 112, 116, 120].filter((x) => x % per === 0)) / per, all = [Math.round(60 / per), Math.round(80 / per), Math.round(160 / per)]
        return {
          scene: { text: [`Four people practice on a cushion. You count their pushes for ${s} seconds.`] }, ask: 'Whose count is the right speed?',
          options: [good(String(right)), ...all.map((n) => opt(String(n), n * per < 100 ? `That’s ${n * per} a minute. It wants at least 100.` : `That’s ${n * per} a minute. It wants 120 at most.`))],
          why: `${right} × ${per} = ${right * per}, which is between 100 and 120 a minute.`, look: `Turn 100 to 120 a minute into a count for ${s} seconds.`,
        }
      }]],
    },
    items: `
@order collapse arrest cpr-push
A grown-up drops to the floor in a store, and two of you are there. Put these in order.
? What comes first?
+ Tap and shout, and look for normal breathing
+ One calls 911 on speaker, and the other goes for the AED
+ Push hard and fast in the center of the chest
+ Use the AED as soon as it’s there
> No answer and no normal breathing is enough to start. You don’t need to be sure.
@choose gasps arrest
Someone has collapsed and doesn’t answer. Every ten seconds or so, they gasp.
? What do you do?
= Start CPR, and get 911 called
- Wait, since they’re still breathing ~ A gasp now and then isn’t breathing.
- Lay them on their side and watch ~ That’s for someone who’s breathing normally.
- Give them some water ~ Nothing to drink for someone who isn’t awake.
> Gasping can go on after the heart has stopped. Don’t let it talk you into waiting.
@all good-push cpr-push
? Which of these make a good push, on an adult?
= In the center of the chest
= At least 2 inches down
= Letting the chest come all the way back up
- About once a second ~ Close to twice that: 100 to 120 a minute.
- Stopping every ten or so to look ~ Every stop lets the blood stop too.
> Hard, fast, and all the way up again. It’s tiring, so take turns if you can.
@sure harm arrest
? If you push on someone’s chest and it turns out their heart hadn’t stopped, you’ve probably done them serious harm.
= false
> That’s been looked at, and it hasn’t been linked to serious harm. Not starting when it has stopped is the real danger.
@sure certificate aed
? You need training before you’re allowed to use an AED.
= false
> Anyone can. It talks you through each step, and it won’t tell you to shock someone who doesn’t need it.
@order aed-steps aed
The AED is here, and someone’s doing CPR. Put these in order.
? What comes first?
+ Bare the chest, and turn the AED on
+ Stick the pads where its pictures show
+ Keep everyone off while it checks, and for the shock
+ Go straight back to pushing
> If the chest is wet, wipe it dry before the pads go on. The voice says when to stand clear, and when to start again.
@wrong couch cpr-push own
Someone has collapsed, and you’re about to start CPR.
? Which idea loses time that matters?
= “Let’s get them onto the couch first.”
- “You take over when I get tired.” ~ Good. Swap about every two minutes.
- “Is there an AED at the front desk?” ~ Good question, and somebody can run.
- “I’ll put 911 on speaker.” ~ Good. They can count with you.
> Start where they are. A floor’s better than a couch, too, since a soft seat soaks up the push.
@sure same-thing attack
? “Cardiac arrest” is another name for a heart attack.
= false
> In a heart attack, blood can’t get to part of the heart. In cardiac arrest, the heart stops beating.
@all breaths cpr-push naloxone
Hands-only CPR is for a teen or adult who suddenly collapses. For some people, breaths matter too.
? Who?
= A baby
= A child
= Someone pulled from the water
= Someone who’s taken too much of a drug
- An adult who drops in the middle of a game ~ That’s just who hands-only CPR is for.
> Their trouble often starts with breathing. A class teaches the breaths, and the call-taker can guide you. If you can’t give them, keep pushing. For an overdose, give naloxone too, if there is some.
@choose tired cpr-push
Two of you are doing CPR, and it’s hard work.
? How often do you trade places?
= About every two minutes
- Only when one can’t go on ~ Swap before that, while the pushes are still deep.
- After every ten pushes ~ Every swap is a pause, and that’s a lot of pauses.
- Never, so there’s no pause ~ A quick swap costs less than weak pushes.
> Be ready on your side before they stop, so the gap is as short as it can be.
@sure no-breaths cpr-push
? Someone’s been pulled from a pool and isn’t breathing. You never learned to give breaths, so there’s no point in pushing on the chest.
= false
> Breaths help more here, but pushing alone is far better than nothing. Get 911 on speaker, start, and don’t stop until help takes over.
@sure small-push cpr-small
? A baby’s chest gets pushed as deep as a grown-up’s.
= false
> About 1½ inches for a baby, with the heel of one hand. About 2 for a child, and at least 2 for an adult. The speed is the same for all of them.
@sure naloxone naloxone cpr-push
? Someone’s taken too much of a drug, and isn’t breathing. There’s naloxone in the room, so CPR can wait until that works.
= false
> Start CPR, with breaths if you can give them, and get the naloxone into them as well. One doesn’t wait for the other. Get 911 called too.`,
  }),
  skill({
    id: 'life.do.choking', title: 'Choking', facts: 'choke choke-baby choke-how choke-chest choke-alone own',
    idea: 'If someone can cough or talk, tell them to keep coughing, and stay. If an adult or child can’t cough, speak or breathe, get 911 called. Give 5 firm blows between the shoulder blades, then 5 thrusts to the belly, and keep switching until it’s out. Late in a pregnancy, or if you can’t reach around, thrust on the chest instead. A baby gets 5 back blows and 5 chest pushes, never the belly. If they pass out, start CPR.',
    hint: 'Coughing: let them. No sound: 911, then 5 on the back, 5 on the belly, over and over. A baby, or late in a pregnancy: chest, not belly.',
    example: `| Loud coughing, red face | “Keep coughing, I’m right here.”
| No sound, hand at the throat | 911, then 5 and 5
| Goes limp | Down to the floor, and CPR
> The quiet one is the bad one.
> For a small child, kneel behind them. It’s the same 5 and 5.
> For a baby, and late in a pregnancy, the second 5 are on the chest. These are the 2025 guidelines.`,
    items: `
@order adult choke
At lunch, someone can’t cough, speak or breathe. Put these in order.
? What comes first?
+ Send someone to call 911
+ Give 5 blows between the shoulder blades
+ Give 5 thrusts to the belly
+ Go back to the blows, and keep switching
> Keep going until it’s out, or until they pass out. Then it’s CPR.
@choose cough choke
Someone’s coughing hard on a bite of apple. They can get out “I’m okay.”
? What helps most?
= Tell them to keep coughing, and stay
- Slap them on the back right away ~ A strong cough often clears it. Save the blows for when they can’t cough.
- Give thrusts to the belly ~ That’s for when no air is getting through.
- Have them wash it down with water ~ It’s the coughing that clears it. Water isn’t one of the steps.
> Watch for the cough to get weak, or stop. That’s when you step in.
@all signs choke choke-how
? Which are signs that no air, or hardly any, is getting through?
= They can’t make a sound
= Their lips are turning blue
= The cough is weak, or gone
- They’re coughing loudly ~ Loud means air is moving.
- They say, “I think I’m choking.” ~ If they can say it, some air is getting by.
> Many people grab their throat, too. Quiet is the sign to act on.
@wrong old-notes choke
Someone wrote notes from a first aid class years ago.
? Which line would do harm?
- If they can cough, let them cough. ~ Still right.
- Hit between the shoulder blades. ~ Right. With the heel of your hand.
= Sweep a finger around inside to find it.
- If they pass out, start CPR. ~ Still right, pushes first.
> A blind sweep can push it deeper. Only take out something you can see.
@choose arms choke choke-chest
You can’t get your arms around the person who’s choking.
? What comes after the 5 back blows?
= 5 thrusts on the chest
- 5 more back blows ~ It’s still two kinds, 5 and 5. What changes is where the second kind goes.
- 5 pushes on the belly, from the front ~ That isn’t how it’s done. Belly thrusts come from behind.
- A wait for someone bigger ~ Without air, there isn’t time to wait.
> From behind, arms around the chest, fist on the middle of the breastbone, and pull straight back. It’s the same for someone late in a pregnancy.
@choose limp choke
You’ve been giving blows and thrusts, and the person goes limp.
? What now?
= Lower them to the floor and start CPR
- Hold them up and keep on with the thrusts ~ Once they’ve passed out, it’s CPR.
- Feel in the mouth with a finger ~ You could push it deeper.
- Give them a minute to come around ~ They have no air. Every minute counts.
> Get 911 called if nobody has. Start with pushes on the chest. Before any breaths, look in the mouth, and take out what you can see.
@sure baby choke-baby
? For a choking baby, you push on the belly, only more gently than for an adult.
= false
> Never the belly. It’s 5 back blows, face down and head low, then 5 pushes on the chest with the heel of one hand.
@sure by-yourself choke-alone
? If you’re choking and alone, you can give yourself belly thrusts by leaning hard over the back of a chair.
= true
> Or use your own fists. Pick a chair with no sharp edge. Call 911 first and leave the line open, even if you can’t talk.
@order blow choke-how
? Put one set of back blows in order.
+ Stand to the side of them and a little behind
+ Put an arm across their chest to steady them
+ Bend them forward at the waist
+ Hit firmly between the shoulder blades with the heel of your hand
> Five separate blows, each one meant to do the job.
@wrong fist choke-how choke-chest
? Where does your fist go for a belly thrust? One of these has it right.
- On the breastbone ~ That’s the spot for a chest thrust. A belly thrust goes lower, on the stomach.
= Just above the belly button
- On the lowest ribs ~ Too high. It goes under them, on the stomach.
- As low down as you can reach ~ Too low. It goes just over the belly button.
> Thumb side in, other hand over it, and pull in and up. Five separate pulls.
@all cpr-after choke
A person who was choking has passed out, and you’re doing CPR.
? What’s different from other times?
= You look in the mouth before giving any breaths
= You take out the food if you can see it
- You go back to the back blows after a while ~ Stay with CPR until they breathe or help takes over.
- You feel around the throat with a finger ~ Only take out what you can see.
> Start with pushes on the chest, and look each time just before the breaths.
@sure out choke own
? Once whatever it was has come out, someone still needs to keep an eye on them until help arrives.
= true
> Stay with them, and let the ambulance crew take a look.
@sure child-same choke choke-how
? A six-year-old who can’t cough or breathe gets the same 5 back blows and 5 belly thrusts as an adult.
= true
> Kneel behind them, so you’re at the right height. A baby’s different: the second 5 go on the chest.`,
  }),
  skill({
    id: 'life.do.bleeding', title: 'Bad bleeding, and a nosebleed', facts: 'bleeding bleeding-more tourniquet tourniquet-wide nosebleed own',
    idea: 'Blood that spurts, won’t stop, or would fill half a soda can is an emergency, from a nose too. Get 911 called. Press hard, right on the wound, with a clean cloth, and don’t let up. On an arm or leg, if pressing isn’t enough, a tourniquet goes 2 to 3 inches above the wound, not on a joint, and stays on. For an ordinary nosebleed, lean slightly forward and pinch for 10 to 15 minutes. Still bleeding? Call 911.',
    hint: 'Bad bleeding: 911, press hard, and don’t let up. A nose: lean forward, pinch, and 911 if it’s pouring or lasts past 15 minutes.',
    example: `| A deep cut on the calf, spurting | 911, press hard, then a tourniquet if it won’t stop
| A cut that slows when you press | Keep pressing until it stops
| A nosebleed in class | Sit, lean forward, pinch
> What decides is how much blood and how fast, not how it looks.
> If something’s stuck in the cut, leave it in and press around it.
> A tourniquet made for the job works best. One made from cloth has to be at least 2 inches wide.`,
    items: `
@order leg bleeding bleeding-more tourniquet
A glass door broke, and blood is pouring from someone’s shin. No glass is stuck in the cut. Put these in order.
? What comes first?
+ Press hard on the wound with a clean cloth, while someone calls 911
+ If that isn’t stopping it, put a tourniquet above the wound
+ Leave it tight until medics take over
> Alone? Put 911 on speaker and press while you talk. If glass is stuck in a cut, leave it in and press around it.
@choose nose nosebleed
Your nose starts to bleed.
? What’s the best way to stop it?
= Lean a little forward and pinch it shut
- Tip your head back and pinch it ~ Then the blood runs down your throat.
- Lie flat until it stops ~ It runs down your throat that way too.
- Pinch it for a minute, then check ~ A minute’s too short, and checking lets go of it.
> Ten to fifteen minutes, by the clock, without letting go.
@all emergency bleeding
? Which of these say that bleeding is an emergency?
= It’s spurting
= It keeps flowing and won’t slow down
= There’s about half a soda can of blood
- It’s bright red ~ Blood from a paper cut can be bright too.
- It stings a lot ~ How much it hurts doesn’t say how much blood is being lost.
> Look at how much and how fast. For a small child, less than that is already a lot.
@wrong tourniquet-notes tourniquet
? Which of these gets a tourniquet wrong?
- It goes between the wound and the heart. ~ Right, 2 to 3 inches above the wound.
- It doesn’t go on a knee or an elbow. ~ Right. Never on a joint.
= Loosen it every few minutes to let some blood through.
- Twist until the bleeding stops. ~ Right, even though it hurts.
> Once it’s on, it stays on. Only medical people take it off.
@sure hurts tourniquet
? If a tourniquet really hurts, it’s on too tight, and you loosen it.
= false
> It does hurt when it’s working. Tell them that before you tighten it, and keep going until the bleeding stops.
@choose spot tourniquet
There’s bad bleeding from the middle of the forearm, and pressing isn’t stopping it.
? Where does the tourniquet go?
= A few inches above the wound, toward the elbow
- Right on top of the wound ~ It has to be between the wound and the heart.
- A few inches down, toward the hand ~ The blood is coming from the other way.
- Around the wrist, where it’s thinner ~ That’s past the wound. It wouldn’t slow anything.
> Blood comes from the heart, so stop it before it gets to the cut. Stay off the elbow itself.
@predict peeking bleeding own
Someone presses on a cut, and lifts the cloth every few seconds to see if it’s stopped.
? How does it go?
= It keeps on bleeding
- It stops sooner, since air gets in ~ Air doesn’t stop it. Pressing does.
- It makes no difference ~ Each look lets go of the very thing that’s working.
< It starts again with every look.
> Press and hold. Count to a few hundred if it helps you not to peek.
@all nose-help nosebleed
? Which nosebleeds mean calling 911?
= It’s still going after 15 minutes of pinching
= It’s pouring out, or spurting
= It came from a hard fall, and their neck hurts
- It stopped after ten minutes ~ That’s just how it’s meant to go.
> Feeling lightheaded, or a nose that’s bent after a hit, needs medical help too. Someone who takes medicine that thins the blood asks sooner.
@wrong gloves bleeding tourniquet own
Someone’s leg is bleeding badly.
? Which plan costs time they don’t have?
= “First I’ll go and look for some gloves.”
- “I’ll use this clean T-shirt.” ~ Good. It’s here, and it’s clean enough.
- “Lean on it with both hands.” ~ Good. Hard and steady.
- “You call, and I’ll press.” ~ Good. Both at once.
> Gloves are good if they’re right there. If not, press now and wash well afterward.
@order nose-steps nosebleed
? Put a nosebleed in order.
+ Sit down and lean your head a little forward
+ Pinch both nostrils shut
+ Hold for 10 to 15 minutes without checking
+ If it’s still going after 15 minutes, call 911
> Set a timer. It feels a lot longer than it is. If it’s pouring or spurting, don’t wait for the timer: call 911 now.
@sure ice nosebleed
? Doctors know for sure that ice on the nose stops a nosebleed.
= false
> Nobody’s shown whether it helps. Pinching is what’s known to work, so don’t let go to fetch ice.
@sure limb tourniquet bleeding
? A tourniquet is for an arm or a leg, and nowhere else.
= true
> There’s no way to put one on a shoulder or a neck. There you press, and keep pressing, until help comes.
@sure stuck-in bleeding-more
? A piece of glass is stuck deep in someone’s arm, and it’s bleeding. The best thing is to pull it out, then press on the cut.
= false
> Leave it in. Pulling it out can make the bleeding much worse. Press around it, pack cloth around it, and get help.
@sure soaked bleeding-more bleeding
? Blood has soaked through the cloth you’re pressing with. The best thing is to take it off and start with a clean one.
= false
> Leave it where it is and keep pressing. You can put one more cloth on top, and change only that one if it soaks through too.
@choose makeshift tourniquet-wide tourniquet
Pressing isn’t stopping the blood from someone’s leg, and nobody has a real tourniquet.
? What would make the best one?
= A scarf folded 3 inches wide
- A long shoelace, tied tight ~ Much too thin. It wants at least 2 inches.
- A phone cord, wound around twice ~ Still a cord. It wants at least 2 inches in one band.
- A strip of tape, an inch wide ~ That’s half as wide as it has to be.
> One made for the job works better, so take that if there is one. Someone keeps pressing while it’s being found.`,
  }),
] }
