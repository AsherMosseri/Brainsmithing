# Decisions

Calls the build agent made on its own, where it would otherwise have marked an option "Recommended" and asked. Each has a short reason. The learner can veto any of them. [`PLAN.md`](../PLAN.md) cites them by number (D1, D2, …) and lists the ones made after it was written at its end.

## Engine

**1. One engine for every subject.** One ability model (Elo) and one scheduler (FSRS-7, with an FSRS-6 shadow), plus the twin-first lapse rule. No per-subject ladders or level systems.
The planner never has to special-case a subject. In the load sim, mental math's separate 1/3/7/14/30/45 ladder cost 56% more reviews than FSRS.

**2. `maximumInterval` is 365 days.** This reverses an earlier 180.
The load sim showed a 180-day cap costs about 2.7 extra review minutes a day by month 24.

**3. Correct same-day retries go to FSRS as Good.** This reverses an earlier first-attempt-only rule.
In the sim, it cut yearly reviews by 28–54%, depending on how noisy recall is. A wrong retry is never sent, so there's still at most one Again per card per day.

**4. Hard only for hints and skill slips, and Easy is never sent.**
One Hard pushes FSRS difficulty from 3.5 to 6.1, so it's kept for clear signals and never inferred from response time. Leaving out Easy keeps one simple grade map across every subject.

**5. Reviews take at most 40% of a session.** This reverses an earlier 50%.
It's the load sim's default, and it protects deep-dive time. Overflow waits for the next day, oldest due first, so a session never runs over.

**6. Mental math's share of the review budget is raised to 10%.**
Mental math has its own warm-up round on 4 days a week, and its review items count toward the review block.

**7. Vocabulary uses the 0.85-retention scheduler, and multiple choice never feeds an FSRS card unless recognition is the goal.**
Pace is the binding limit, and 0.85 buys about 35% more words for about 3 points less recall. Feeding recognition wins into a recall card inflates its stability and sets up a lapse.

**8. Every card keeps an FSRS-6 shadow state from day 1.** After 4–6 weeks, the better-calibrated model does the scheduling.
FSRS-7 is only weeks old and not yet in Anki. State is rebuilt from events, so switching models costs nothing.

## Data

**9. An event-log data model, with no derived state on the server in v1.** The client writes grading results itself; there's no Admin SDK service account, and the Anthropic workspace limit is the real guard on spend.
Firestore's offline merge is last-write-wins per document, so editable card documents lose reviews when two devices are used offline. A shared server checkpoint was over-engineered for one learner and added its own failure modes.

**10. The app strongly guides a Home Screen install on iPhone and iPad.**
Safari clears the storage of a site used in a tab after 7 days without use, taking unsynced answers with it. Home Screen apps keep their own data.

**11. Backups go through the share sheet, with a 14-day nudge.**
The Spark plan has no backups, and plain downloads fail inside iOS Home Screen apps.

**12. Handwriting photos stay only on the device, for 30 days.**
Cloud Storage needs the paid Blaze plan on every project since Feb 3, 2026, and only the grade, transcript and feedback need to sync.

## Content and media

**13. Italian starts in week 5 of the language track,** at about one dive every 2 weeks with 20-minute sessions, or weekly at 30.
Italian is taught through Spanish, so the Spanish rebuild gets a head start. If Spanish writing errors rise after Italian starts, Italian pauses.

**14. Browser speech first, plus human recordings.** Pre-rendered open TTS is used only if the learner's ear rejects the device voices.
The brief asks for the browser's free speech tools, and generated sentences can only use runtime speech. Human recordings add real regional accents.

**15. Speaking is built record-first.** Recognition is added only where the device check shows it works.
WebKit bug 321436 makes every recognition session after the first go deaf on iOS 27, while record-and-compare works everywhere.

**16. KaTeX for math display, and no notifications.**
KaTeX renders synchronously and emits MathML alongside its HTML for screen readers. Push notifications would need paid Firebase infrastructure, and they cut against the no-streaks, no-pressure brief.

**17. No paid non-Anthropic verifier, and the local open-weight checker is skipped for now.**
The brief rules out paid AI for questions. Independence comes from code oracles, grounded quotes and the learner's random audits, and the build machine lacks the disk space for a local model.

**18. No written content ships unchecked.** A mini-pipeline runs from slice 1a, its strand-A pilot cost is reported, and the full pilot runs in phase 2 before the big writing run.
The pilot already caught real grading errors (2 of 5 Spanish items graded wrong), and measuring cost early replaces a modelled estimate.

**19. The writing-grading evaluation runs before any writing score counts.** Haiku only: a task type that fails ships as feedback-only, and Sonnet is a phase-5 question.
A score shouldn't count until it's shown stable and resistant to padding and injection. Sonnet costs about 20 times as much and runs on the sponsor's budget, so that call belongs to the learner and the account owner.

**20. Accuracy is shown only where it means something** (success at review, known-band checks, re-checks), next to `Pref`.
Adaptive targeting keeps raw % correct near 80% whatever happens, so on its own it misleads.

**21. SAT formats enter through English from phase 2.** Dedicated SAT deep dives start in the year before the scored tests.
In the sim, carding one SAT skill a day costs about 15 review minutes a day, and an early PSAT sitting is only a rehearsal.

**22. "How computers work" ships with phase 4's STEM banks, ahead of the Java track.**
It needs no CheerpJ, so it doesn't have to wait for the Java device check or the private-course plumbing.

## Design and process

**23. Three design directions get rendered, and the learner picks one.**
Picking from rendered samples on the real devices is more reliable than picking from descriptions.

**24. The order of phases 2–6 is asked at the end of phase 1,** with each option's dated stakes (upcoming exams and the robotics season).
The brief asks to be told what's next after phase 1, and the right order depends on what's coming up then.

**25. A phase 0 comes before phase 1.** It holds the setup and the device checks phase 1 needs, about 20 minutes of the learner's time. The other checks run when their phase starts.
Sign-in, offline storage and Firestore have to work on the real devices before anything is built on top of them.

**26. Phase 1 ships in three slices** (the app with mental-math strand A, then strands B–C, then math), each deployed on its own. Mental-math strands D–E wait until the learner's pace gets near them.
Each slice is usable alone. At 30–50 techniques a year, strands D–E are more than a year out.

**27. The public repo is de-identified by default, with the full plan and raw research in a private repository.** Content is CC BY-SA 4.0, and code is MIT.
The learner is a minor and the repo is public. CC BY-SA 4.0 is compatible with every CC0, CC BY and CC BY-SA input the bank uses.

**28. Calendar tagging is rules plus one-tap tags, with no AI.**
Paid AI is scoped to grading only, and title prefixes plus unit, chapter and section patterns tag most events.

## Phase 0 build

**29. Phase 0 doesn't register the service worker yet.** The `/diag` sign-in check runs without it, and sign-in is re-checked with it at the end of slice 1a.
A service worker that answers `/__/auth/handler` with the app shell breaks sign-in in Home Screen apps. Checking sign-in first without one, then again once the denylisted worker is registered, separates a proxy problem from a service-worker problem.

**30. `/diag` is a standalone static page that loads the Firebase JS SDK from gstatic.**
It has to run before the app shell exists, and outside the app bundle and the service worker, so a build or caching problem can't hide a device failure.

**31. The Google sign-in provider is configured from a gitignored `firebase.private.json`.**
The provider config holds a support email, which doesn't belong in a public repo.

**32. `/__/firebase/init.json` returning 404 is accepted.**
There's no Firebase Hosting site behind the proxy to serve it. That's harmless, because the auth handler and iframe don't fetch it (checked).

**33. npm audit advisories are accepted for now, because none of the affected code ships to the browser.**
The moderate ones are in workbox-build's dependency tree (glob, minimatch), which only runs at build time. The high one is `@grpc/grpc-js`, pulled in by `@firebase/firestore`; only Firestore's Node build imports it, and its browser build has no reference to it (checked). Revisit when upstream releases fixes.

**34. FTC coaching ships right after slice 1a, before more mental math and math.** The season is running now, and the league tournament (the first judging and alliance selection) comes about five weeks after it ships. The learner chose this timing.

**35. In season, coaching gets two deep dives a week (three before an event) and up to 1.5 new cards a day until about 30 match-day cards are in. Game-specific cards retire at season end.** The rules change every year, so keeping last season's cards in rotation would cost reviews for nothing. General coaching cards stay.

**36. FTCScout is the live data source; the FTC Events API isn't used; nothing is scraped.** FTCScout needs no key and allows cross-origin calls. The Events API's token can't be public, and FIRST's terms ban scraping.

**37. Source Serif 4 isn't used in the samples.** It has a Reserved Font Name ("Source"), and subsetting makes a Modified Version that couldn't keep the name. If Graph Paper wins, passages use another OFL serif with no reserved name, or the unmodified upstream file.

**38. Mental math's "pick your method" rounds (A15, and B16 later) are round types, not cards.** They mix the strand's other techniques, and each item is logged and scheduled under its own technique. A card for "the mix" would double-count reviews.

**39. Under FSRS-7's default weights, "faded" comes mostly from surprise misses.** The model's forgetting curve has a long slow tail: a vocabulary card with two Good reviews still predicts 0.67 recall after 2,000 days, so the "retention − 0.30" cutoff is rarely reached on its own. No change for now; revisit when the FSRS-6 vs FSRS-7 comparison runs at 4–6 weeks.

**40. Generated items carry a canonical expression that an independent exact evaluator re-checks.** Every strand A technique passes 10,000 seeds per tier plus decoys, and a snapshot of fixed seeds fails if output changes without a version bump.


**41. Mental-math prerequisite edges weigh 0.35.** A trick exercises its prerequisites without fully reviewing them, so implicit credit is partial: about three Goods on a trick add up to one credited review of each prerequisite. Tunable once real review data exists.

**42. One new trick a day while mental math is the only subject.** At most 2 tricks are being learned at once anyway; this keeps a second same-day session from starting another.

**43. Placement needs right and reasonably quick.** A trick is placed when both of its check items are right, each within 1.5 times the trick's soft time plus this device's time to copy a number. Right but slow means the trick is taught, since speed is what the trick is for.

**44. The twin-first rule covers placed tricks.** A placed trick gets a card only when a miss is followed by a missed twin; a miss with a correct twin is a slip.

**45. A failure pulls only direct dependents forward**, to within round(1 / edge weight) days: tomorrow on a main-chain edge, 3 days on a mental-math edge.

**46. "Recent lapse" for implicit credit means an Again in the last 14 days.** Credit that can't be applied waits, capped at 2.

**47. Retries wait out a lesson's gate** and come back right after it, so a lesson's six gate items aren't interrupted.

**48. "Being learned" ends at the first good review on a later day, not at mastery.** The 2-at-once cap on new tricks counts a trick from its lesson until it has passed and then come back Good on a later day. A six-week simulation that counted until mastery (two later Goods and Pref at least 0.85) started only 2 tricks in 6 weeks, because growing review intervals keep a trick short of mastery for 30 to 40 days. With this rule the same simulation starts 7, about 1.2 a week. A placed trick that lapses into a card is a review, not new learning, so it doesn't count. Mastery stays what Stats reports.

**49. Practice is sized to need, not to fill the time.** A practice block holds 3 items in a row for each trick that needs work (still being learned, or practised but under the 0.85 mastery Pref), then one mixed round across every trick so far. When nothing needs work, there is no practice block, and the plan line says everything else is solid. The year-long simulation showed why: once strand A's 14 tricks were all started (within the first month), a 10-minute session was still about 8 minutes, mostly repeating solid tricks. Now it drops to about 4 minutes until strands B and C arrive. A session ending early beats busy work.

**50. A session resumes exactly after iOS closes the app.** After every step the runner saves its state on the device (IndexedDB, never synced): the plan, the item on screen, the lesson gate, pending twins and retries, and the random generator's position. Reopening the same day carries on with the same item. The snapshot is dropped if it's from another day, or if any event was recorded after it (a crash between the answer and the save, or another device syncing), and then a fresh plan is made from the log as usual. Pause keeps the snapshot too (decision 52). A property test kills a session at every step across five days and checks the restored run records exactly the same events.

**51. Rebuilds, stale skills and the known-band check in mental math.** A learned or known trick is faded when 2 of its last 3 attempts were surprise misses, or (outside catch-up) its recall is below retention minus 0.30. One faded trick per session gets a rebuild block after the reviews: the explanation again, then 3 items at 0.90 and 2 at 0.80. Rebuild items are practice after re-teaching, so they never send an FSRS grade; the card's honest review happens in the review block. A trick is rebuilt at most once a day (a `rebuilt` mark), and a new trick waits a day when there's a rebuild, though a lesson in progress continues. Any skill untouched for 30 days opens at a 0.90 target or easier (placement keeps its own). In the year-long simulation, rebuilds ran in 9 of about 310 sessions. Mental math has no separate monthly known-band check: warm-up review slots already go stalest-first through every known trick, placed ones included, and twin-first cards a placed trick that's really missed. The monthly check arrives with the first question-bank subject, where hundreds of placed items need sampling.

**52. Pause keeps the session; ending it is its own tap.** Pause (or Esc) goes back to Today and keeps the session's snapshot, so Resume carries on with the same item any time that day, and "End this session" on Today records the end. This reverses "Pause ends the session" from decision 50: the snapshot already makes resuming exact, and ending on Pause would throw away a half-done lesson gate for nothing. A device's first session starts with the copy-a-number timing check (5 numbers, about 20 seconds) for the input it most likely uses: the keypad on a touch screen, the keyboard otherwise. Each later answer records the input actually used.

**53. Field Notes is the design (the learner's pick from `/samples`).** Moss and ochre on pale green-grey paper; Alegreya for prompts, notes and headings, Alegreya Sans for the interface, lining tabular numbers; right is blue and wrong is orange; feedback unfolds (240 ms, off with reduced motion); survey contour lines in a corner of Today. Two of the sample's light-mode colours failed text contrast (ochre 4.0:1, the wrong-answer orange 4.1:1) and were darkened to #8e6314 and #ad5113 (4.6:1 or better on both backgrounds); the right/wrong pair stays far apart under protan and deutan simulation (ΔE about 90 or more in light mode, 68 or more in dark). The fonts are re-subset from the upstream files to add arrows, the maths symbols the steps use, and a real italic (the sample's subset lacked "→"); first load is about 164 KB of type, two files preloaded, all precached for offline.

**54. Settings messages show next to their buttons.** "Backup saved." and the storage messages used to render at the top of Settings, off-screen on a phone or iPad when the button had been scrolled to; the iPad device check (C15) caught it. They now render inside the section that set them, and an end-to-end test checks the message is in view.

**55. iPad windows start screens below the window dots.** As a window (split screen, Slide Over, a resized window), the Home Screen app on an iPad has the window's three dots over the top-left of the page, where the date and Pause sit. The app marks that case (standalone, touch, narrower than the screen in its orientation) and pads screens down 32 px; full screen shows no dots and is left alone. Confirmed on the iPad. A sub-second half-scale flash when the app opens in split screen is iPadOS's (a Safari tab doesn't do it); re-applying the viewport didn't change it, so the app doesn't try.

## Slice 1a review

**56. The coaching answers shape the first week.** The learner presses the drive-station buttons, so the match-start procedure becomes match-day cards. The team has no callout words yet, so the app ships a short starter list for the learner to propose, and the timed-calls drill teaches it. Tip planning uses the robot's real cycle time as a setting, and endgame drills leave out scoring the robot can't do yet. The learner will be the student representative at alliance selection, so mock selection on real league data moves into week 1. There's no portfolio draft yet, so judging starts with an evidence log, and the portfolio checker waits for a draft.

**57. Every unconfirmed event waits in an outbox on the device.** Each event this device records goes into an IndexedDB outbox in the same transaction that stores it, and leaves only when the server confirms it or sends it back in a sync. The outbox is sent at every sign-in and every launch, so events recorded while signed out, before sign-in finished, or in a session the app closed before the server answered are never lost. Signing out detaches the server. The "n unsynced" note counts the outbox. This replaces the plan's count of unanswered write promises, which lived only in memory: the end-of-slice review found three ways an answer could stay on the device for good.

**58. Re-folding is the store's job, and a snapshot has to prove it's complete.** Recording re-folds from a snapshot when the new event sorts before something already folded, or re-scores an earlier answer ("I was right"), so the device that taps it sees the change at once. A snapshot is used only if it's this fold version, holds exactly as many events as the log up to its last one, and nothing after it re-scores what it folded; otherwise an older snapshot, or a full fold. Tabs of the app tell each other about new events over a BroadcastChannel and re-fold. When another device's clock runs up to 5 minutes ahead, a new event is stamped just after the newest event this device has seen, so it still sorts last.

**59. "I was right" on a twin pair.** Correcting the missed first try means there was no slip: the pair sends Good (nothing for a placed trick). Correcting the twin means the first miss was a slip: Hard (nothing for a placed trick, which never gets a card from a slip). A correct retry sends nothing once the Again it followed is corrected, so a card never gets a second review that day.

**60. The FSRS-6 shadow counts study days too, and due days count whole intervals.** FSRS-6 counts elapsed time in UTC calendar days, so an evening review in the US landed on the next day; it now gets noon UTC of the study day. A card's due day is today plus its interval rounded to whole days (at least 1), so a daylight-saving change inside the interval can't move it.

**61. A second frustration stop counts across days.** Two stops of the same lesson run a prerequisite review whether they come the same day or days apart. Passing the lesson resets the count.

**62. Implicit credit flows only from graded Goods** (a first review of the day, or a passed lesson gate; never a retry), not from Elo-only practice answers. The plan's "FIRe credit still applies" to Elo-only attempts is read narrowly: credit from every correct warm-up answer would turn practice into reviews by the back door, and decision 41's weights assume Goods. Revisit at the 4–6 week check of explicit reviews on credited cards.

**63. Study days use the zone of the device doing the fold, for now.** Two devices in different zones, or one that travels, can fold the same events into slightly different days. Every event now records its UTC offset (`z`), so a later fold can count each day where it happened. The switch waits until it matters (the learner travels across zones), because it changes every past fold.

**64. Predicted recall isn't stored.** Both models' card states are rebuilt from the log, so the 4–6 week model comparison replays the log and computes each review's predicted recall from both models then. Storing them would add two numbers to every review and no information.

**65. Stats show the 30-day change in predicted accuracy.** The fold keeps each subject's and skill's estimate as each study day ended, for the last 70 days (older days merge into one entry, so nothing drops out). Stats shows the change over the last 30 days next to the 30 days before, a 60-day line, and each trick's predicted accuracy.

**66. A refused share inside the Home Screen app is a failed backup.** Downloads save nothing inside an iOS Home Screen app, so falling back to one there marked the backup done when nothing was saved. Elsewhere the download fallback stays.

**67. Another Google account is signed out at once, with a note saying so.** The rules refuse it everything anyway; staying signed in would only hide that nothing syncs.

**68. Review success counts every first try in the last 30 days.** The fold keeps each card's first try at each day's review while it's due (FOLD_VERSION 6): no lesson passes, placement, twins, decoys, rebuilds or retries, and a twin-rescued miss counts as a miss. Stats read it instead of the review history, which keeps only a card's last 3 days.

**69. "Came back Good" is a permanent mark.** Decision 48's end of "being learned" is now recorded when it happens (a `backGood` mark: the first Good review on a day after the lesson passed, never a retry), so it no longer depends on a 3-day history window.

**70. A session's end records the day it started.** A session started before 4:00 am's day boundary and ended after it still counts for its own study day.

**71. A paused session survives settings changes** (amends decision 50). It's dropped only when answers (from any device), marks, session ends, corrections or the runner's own bias and catch-up settings change. A bedtime, theme, timer or length change, or a copy-a-number check, keeps it.

**72. A placed trick missed twice in a rebuild still gets its card** (amends decision 51). Rebuild items never send a grade for a trick that has a card, but decision 44's placed-trick twin rule applies in a rebuild too: a placed trick that misses an item and its twin right after re-teaching gets a card with Again.

**73. Decoys.** A3 and A13 have decoys now (one nonzero digit to double or halve; a plain subtraction with the bigger number first), and a decoy takes the tier the trick's own items would get at that moment. A14 has none: it asks whether a sum passes the digit-sum check, and every sum's answer is what the check gives, so a decoy can't differ. A real one would need A14 to ask whether the sum is right (a question for the learner). A4, A9 and A14 moved to version 2, so their per-item check counts restart.

**74. The pick-your-method round draws from A1–A13 only.** A14's yes/no check isn't a way to add or subtract. Practice's closing mixed round still covers every trick so far (decision 49). A15's introduction shows each time the round is picked, on Today or at a block's end.

**75. Catch-up, placement and rounds.** The catch-up gap counts from the study day of the last answer, and "about N sessions left" shows only when one session won't clear the backlog. A baseline trick is placed as soon as both its items are answered, so ending early keeps the placements. A decoy counts as its trick for "never more than 2 in a row", and blocked practice shows the trick's name.

**76. Focus and keys.** Focus moves to each new problem or screen heading (never at launch, never out of a control in use). Holding Enter or Space repeats nothing. A typed comma is a thousands separator unless it comes from a numeric keypad. The countdown never shows in lessons, refreshers, the baseline or after bedtime. An answer's time stops counting when the window loses focus.

**77. The intake formula waits for the multi-subject planner.** The monthly intake recompute, the onboarding ramp (50%, 75%, 100%) and skill-family interleaving need a second subject to mean anything; decision 42 stands in until the FTC coaching slice adds one.

## FTC coaching slice

**78. Only match-day cards are FSRS cards; everything generated is practice.** The 34 cards (point values, timer cues, Driver Hub steps, coach rules, defined terms and the like) are reviewed by FSRS on the 0.85 scheduler, logged as reviews with the card as both card and item and the rule skill as the skill. The rules and strategy generators are Elo-only practice inside FTC dives. Cards have no twin (a card is one fact, so a second question about it isn't a new attempt), and FTC skills have no prerequisite edges, so no implicit credit flows between them.

**79. New cards are taught, then recalled at the end of the same session.** Each new card gets a teaching screen after the review (question, answer, why, rule numbers), and one recall in a "Quick check" block at the session's end is its first review. A miss there is Again and comes back as retries under the app-wide rule. Routines and lists can't be typed, so those cards are self-rated: recall it, show the answer, then Got it (Good), Close (Hard) or Missed (Again). Self-ratings count at half weight in the ability model, and the time stops at the reveal.

**80. Card intake is a fixed season cadence.** Two new cards and one on alternate days until 30 are in (about three weeks, before the next league meet), then one every other day. None on Pause or in catch-up. The order starts with what the learner does at the field first (Driver Hub routine, AUTO, coach rules), then the numbers, taking one card from each topic in turn. Decision 77 still stands: the intake formula waits for the first bank subject, since this cadence is set by the season, not by review load.

**81. Dives.** Two a week, three in the seven days before the next event (a date set on the Coach screen), twice as many at 30 minutes; never on consecutive days at three or fewer a week, and at most one a day. A dive takes the deep part of the session: a new trick waits a day, while a lesson in progress keeps its place and the dive runs only if at least 3 minutes are left (otherwise it tries again the next day). Each dive centres on the first skill not yet seen (two while fewer than three are seen), with a worked example and 3 blocked items each, or on the weakest skill once all are seen, then a mixed round over the skills seen so far, never more than 2 of one in a row.

**82. One review list.** Due FTC cards join the review with due tricks, oldest due first, under the same cap; a card counts as 15 seconds against the review minutes. Light review after bedtime includes them.

**83. Settings and ratings.** "FTC drive coaching" in Settings is on by default and turns the whole track off at season's end. Harder / Same / Easier after a dive moves the FTC target, not mental math's. Answers in the Coach screen's drills (timed calls, mock selection) don't count as session progress, so they don't discard a paused session.

**84. New FTC cards stay at 1.5 a day until every card has started** (amends decision 80 and the plan's 0.5 a day after 30). The judging interview comes before the League Tournament, and at 0.5 a day after the first 30 the judging cards would finish after it. At 1.5 a day the 57 cards written so far are all started in about 38 days. Award criteria and interview rules are taught from the first week, one topic at a time between the match-day topics.

**85. Judging content.** 23 cards: what each award requires and encourages, which awards need a portfolio, the portfolio rules, the interview rules, what judges set aside, and one judged award per team. Two generators: RANK COUNT, RANK SCORE and Inspire eligibility (from the judging process guide), and advancement points for awards, alliance leads and playoff finishes (leaving out qualification rank, whose table depends on event size). Where the research grouped portfolio facts under A201–A202 without naming the rule, the cards cite both rather than guess; the weekly Team Update check settles them. Sources print as one sentence naming the document.

**86. Swapping FTC blocks.** A dive can be swapped at the end of the block before it for a dive on the weakest FTC skill practised so far, or for mental-math practice; swapped away, it leaves no dive mark, so it comes back the next day. New cards and their recall can't be swapped: they are the day's intake and its first check. A missed twin in mental math now says the trick comes back later in the session, as a missed card already did.

**87. The Coach screen.** Its own tab (Today, Stats, Coach, Settings), hidden while FTC coaching is off. With four tabs, phones under 480 px show the short date, and under 360 px the gaps between tabs close; tabs stay 44 px and 320 px doesn't scroll sideways. One column on phones; at 900 px and wider, the checklist and timing card on the left and the drill, selection and team settings on the right. The drill goes full screen in the session layout. The checklist and timing card are plain data, so they work in airplane mode at the field.

**88. The timed-calls drill.** Each event offers four calls in a fixed order, so keys 1–4 always mean the same call: the right one and three others. "Nectar in" and "Good tip" are never decoys for each other, since their cues are the same. Tapping: no tap in the 3-second window is a miss; a tap when no call is due isn't recorded ("No call is due right now"). Saying it: calls are rated oldest first, Late and Missed count as wrong, self-rated at half weight. Stop drops a window still open; calls already closed can be rated on the results screen. Esc, or leaving the app, pauses; an event missed while away is recorded as not seen. The screen stays awake. Tones mark events, phases and the end, never right or wrong. While the drill runs the audio session is set to playback, so tones sound with the ring switch on silent; it goes back when the drill ends. This is the one place the app does that, since it pauses other audio. The field timer holds 2:00 through the transition (to check against the real display). Tip cycle 6–60 seconds, 20 by default.

**89. Mock alliance selection.** Rankings load from FTCScout only when Load is tapped, so opening Coach sends no request. Inviting a team is select then confirm, sorted by rank or by OPR. If the team number isn't set or isn't in the rankings, the computer picks for every captain, and the screen says so. Errors show a status ("error 503", "no answer"), not the raw message.

**90. Team settings.** Team number, event code, tip cycle and next event's date save as settings events and sync like the others. Only changed fields are recorded, an empty field clears its setting, and "Saved." shows once every change is stored. The next event's date sets the FTC prep window (decision 81). Checklist ticks stay on the device (they're per match); New match clears them, with Undo. Test data is made up throughout (team numbers from 900000, event XTEST, dates in 2030).

**91. Judging practice on the Coach screen.** A presentation timer for the interview's opening 5 minutes (skill J4): it counts up, with a tone and a spoken-word status at 4:00, 4:30 and 5:00, shows the time over in ochre, and lists the visit's runs. It records nothing to the log. A recording is optional, asked for per run, kept only on the screen (never saved or sent), and silences the tones so they aren't in it. An evidence log comes before any portfolio checker: one thing per entry with its date, the awards it could support (Think; Innovate, Control, Design; Connect, Reach, Sustain) and where the proof is. Entries are settings events keyed by entry, so they sync, survive in backups, and stay out of the code; the log says which awards have nothing yet, deletes with an undo, and copies everything as text grouped by award for a portfolio draft. In one column, a list of the screen's parts scrolls to each without changing the address, since a hash change resets the microphone permission in a Home Screen app.

**92. Calling real matches.** On the Coach screen, the team's event loads from FTCScout on request: each played qualification match, in a fresh order, with every team's OPR, from the learner's team's side when it played and from Red's otherwise. The call is favoured, toss-up (within 15 points either way) or underdog, from the OPRs as shown to one decimal. Then the working and the real score before fouls, upsets named. The OPRs are the event's final ones, so they include the match itself, and the screen says so. Each call is an Elo-only attempt (skill S4, no card) and, as a Coach drill, never discards a paused session. Stats lists the Coach drills after the dive skills, by name.

**93. Team Updates hold items back until they're re-checked.** Each Thursday's Team Update is downloaded by hand into `private/` (gitignored). `scripts/ftc-team-update.ts` reads it (a PDF through macOS's own PDFKit, or a text file, or rule numbers typed in), lists every card, generator, checklist line and timing line citing a rule, table or section it names, and with `--write` puts their ids in `src/subjects/ftc/stale.ts`. Sessions then skip those items: a held-back card isn't taught and, if due, waits; a dive leaves out held-back skills, and there is no dive if all are held back. The Coach screen marks a held-back checklist or timing line "changed: check the manual". An update names some rules only in passing, so this holds back too much rather than too little; the re-check clears the list and moves the season config's version on. The judging guide is cited by page, which an update can't be matched to, so any update to it holds back everything citing it. No update text enters the repo; the tests use made-up text.

## Bug pass

**94. What the December bug pass settled.** Catch-up needs something due: with nothing due the day is planned normally, so a first session ended before its lesson can't leave Today with no Begin. A session end counts as left over only what a session would ask (not FTC cards with FTC off, or ones a Team Update holds back). Mental math and FTC each keep their own recent answers for the frustration guard and the difficulty nudge. The clock check ignores the Age header, because Vercel stamps Date when it answers. A sync's fetch runs outside the queue that saves answers, so a slow connection can't hold up Check. "Questions to check" lists FTC cards too.

## Mental math strand B

**95. Strand B: 15 multiplication tricks, checked by probes instead of a longer baseline.**
- **The list,** easiest first in Benjamin's order: B1 times tables to 12, B2 tens, hundreds and thousands, B3 times 5, B4 times 4 and 8, B5 times 9 and 99, B6 times 11, B7 times 12, B8 2-digit times 1-digit left to right, B9 round up then take back, B10 times 25 and 50, B11 times 15, B12 3-digit times 1-digit, B13 use factors, B14 halve one and double the other, B15 split one number. B16 is the strand's "pick your method" round, a round type like A15 (decision 38).
- **Prerequisites** cross strands only where the arithmetic does: doubling and halving (A3) for the halving tricks, adding 3-digit numbers (A5) for left-to-right products, subtracting (A2, A7) for times 9 and rounding. Times tables need nothing, so strand B can always begin.
- **The baseline stays strand A only,** 28 problems. Checking 15 more tricks up front would double the first session for things most people would then be taught anyway. The warm-up's probes (one trick a session, prerequisites first, stopping a branch at its first miss) check strand B instead, so someone who finished strand A's baseline before strand B existed gets it with no reset: their log folds to the same state as before. FOLD_VERSION goes to 7 because the skill graph has new edges, so each device re-folds its log once; that also corrects a device still on the old version that had synced strand B answers without them.
- **Strands alternate.** The next new trick comes from the strand whose last one started longest ago. The caps stay at one new trick a day and two being learned. In the simulation, B1 is checked on day 1 to 3 and strand B's first lesson comes in the first week or so, beside strand A; when the baseline places all of strand A, B1 is checked in the next session and taught in the one after. A learner who places next to nothing starts both strands within about 4 months.
- **One "pick your method" round at a time,** from one strand, so its introduction stays true. A strand joins once 3 of its tricks are in use; when both qualify, either may come up.
- **Decoys.** B1 has none: a times-table fact is recalled, and recall always applies. Most others' decoys are a one-digit fact with zeros (60 × 5), where the trick is the long way round. B2's is a decimal, where writing a zero on the end does nothing. B13's multiplies two primes.
- **First wrong step.** A line that doubles, halves or multiplies the running total can be left out but has no wrong way, and a line with one of those after it is never blamed, since its slip would have grown. Without that, 6 times a number would have been blamed on the second doubling in times 8.
- **Origin lines** appear only on B4 (Egyptian doubling) and B6 (Trachtenberg's rule for 11). B7 teaches ten times plus double, which isn't Trachtenberg's rule, so it names nobody.

## Mental math strand C

**96. Strand C: 21 tricks for dividing, fractions and percents, and answers typed as fractions.**
- **The list,** in Benjamin's order: C1 dividing left to right, C2 does it divide evenly, C3 dividing by 5 and 25, C4 dividing by 4 and 8, C5 shrink both numbers, then divide, C6 dividing by 9 with running digit sums, C7 a fraction of a number, C8 fractions as decimals, C9 simplifying fractions, C10 ninths and elevenths, C11 adding and subtracting fractions, C12 comparing fractions, C13 multiplying fractions, C14 dividing fractions, C15 percents and fractions, C16 percents from 10%, 5% and 1%, C17 tips, C18 swap the percent, C19 percent off, C20 adding a percent, C21 one percent after another. C22 is the "pick your method" round (decision 38). The plan fixed only the name, the count and C10; the rest is this curriculum's own choice.
- **C2 answers yes or no,** so, like A14, it has no decoys and stays out of the mixed round. Its "no" items are near misses (a multiple of 3 when the question is 9).
- **Repeating decimals are cut off, never rounded.** C10 asks for "4/11 as a decimal, cut off after 4 places": rounding would make some last digits differ from the pattern being taught. The pair is padded to two digits, so 1/11 is 0.0909. The keypad takes 4 decimal places now, one more than before.
- **A fraction is an answer kind of its own,** exact (BigInt) and in lowest terms, and stored as text ("3/4") in the same `ans` and `resp` fields as every other answer. The event format and the Firestore rules don't change. Every prompt says which form it wants. There are no mixed numbers: an answer bigger than 1 stays one fraction (15/8), sums stay under 1, and no fraction item has a whole-number answer.
- **The right value in the wrong form is never scored.** 6/8 for 3/4 gets "Right value. Now simplify it: the top and bottom still share a factor", and 0.75 gets "Right value. Now write it as a fraction." The learner fixes it and checks again, as often as it takes. The time keeps running, and nothing is logged until the form is right or the value is wrong.
- **The fraction bar** is a key beside the zero, only on items answered with a fraction; "/" types it on a keyboard. It needs a whole number on top first, and the bottom can't start with zero.
- **After a miss,** a fraction item can point at one line: the flip left out of a division, or tops and bottoms added straight across. Fraction steps have no running total, so that line carries the wrong answer it explains.
- **Order and checks work as for strand B** (decision 95): the baseline stays strand A only, warm-up probes check strand C once strand B's are done or blocked, and new tricks alternate among the three strands. In the simulation, a learner whose baseline places all of strand A gets strand C's first lesson within a month and has every trick placed or started in about 4 to 5 months; one who places next to nothing takes about 5 to 7.
- **FOLD_VERSION goes to 8.** The new edges all start at strand C tricks, so a log without strand C folds to the same state (a test checks this). The bump is for a device still on an older version that synced strand C answers without them, as in decision 95, and it holds whichever order the strands are released in.

## Sprint

**97. Sprint keeps a best score and nothing else.**
- **Opt-in.** A plain "60-second sprint" button on Today, under everything else. The planner never picks it, no note mentions it, and it isn't there while a session is paused. It opens an intro that says what it is, then Start.
- **When it's offered.** Only while times tables (B1) are known: mastered in the catalog's sense (passed, the last two reviews on later days both Good, predicted accuracy at least 85%), or placed by a check and not missed since. The plan says mastered only, but a placed trick has no reviews, so in 4-month simulations a learner who already knew the tables saw Sprint after 3 months or never. A missed review, or a dip under 85%, takes Sprint away until the tables are solid again. In wind-down and after bedtime it isn't offered, by its address either; a minute already running may finish, but a paused one can't resume.
- **The problems.** Four in five are times-table facts, their three tiers taken evenly instead of matched to ability, so every sprint is about as hard and a best stays fair. The fifth comes from another known trick whose easiest problems take about 4 seconds or less, at that tier. No decoys, only answers typed as a number, and no fact again within the next 12 problems.
- **Its answers aren't recorded at all.** Every recorded answer moves the ability estimate, and a wrong one can bring a review forward. An answer rushed against a clock says little about either, so a bad minute would hurt the schedule and a good one would flatter it. Leaving them out also means no change to the fold (so no re-fold on any device), and a paused session is still good afterwards. The cost: a miss in a sprint doesn't bring that fact back sooner.
- **The best** is the number right, kept as a settings event, which the log and the Firestore rules already take, so it syncs and is in backups with no rules change. Each device writes its own key and the best is the highest of them, so two devices used offline can't replace a higher best with a lower one. Keypad and keyboard have separate bests, since typing is faster on one than the other. The result says beaten, matched, or still the old best, and no more: no streak, level or comparison with anyone.
- **During the minute** nothing is marked right or wrong. The right answers to missed and skipped problems are listed after it. An answer typed but not checked when time runs out doesn't count.
- **The clock** doesn't read the time of day, so midnight and clock changes don't matter. It stops when the app is hidden, loses focus or the device sleeps, and a pause puts the problem away and deals a new one, so it can't buy time to think. Leaving early keeps nothing. The countdown isn't read out by a screen reader; one note comes at 10 seconds.
- **Times-table fluency** shows as one line in Stats under Speed: the typical time beside this device's copy-a-number time plus a second. It waits for 5 timed right answers and this device's own timing check. The fold keeps one list of times a skill, not one per device, so when another device or input has a baseline too, the line says its answers may be included.

## Games

**98. The 24 game records no answers, and gets harder or easier without saying so.**
- **The puzzle.** Four numbers from 1 to 13, make 24 with + − × ÷ and parentheses, each number used once. The solver is exact (fractions, never decimals) and lists every different way, counting the same calculation written another way round once. Of the 1,820 possible sets, 1,362 can make 24, the known figure; a test checks each set against a separate brute-force search, and only solvable ones are dealt. No set comes back within the next 20 of a visit.
- **How hard.** Five levels, from the solutions: (1) some way uses only + and ×, and there are at least 4 ways; (2) the same with fewer ways; (3) every way also subtracts or divides, with at least 3 ways; (4) that with 1 or 2 ways; (5) every way divides, which includes the 16 sets, like 3, 3, 8 and 8, that only work through a fraction. Each level has more than 120 sets.
- **Which level.** It starts at the gentlest. Two puzzles solved alone move it up one, a way shown moves it down one, two passed over for another move it down one, and one solved after a hint leaves it. The screen never shows a level, a score, a streak or a timer.
- **What's kept.** Answers aren't recorded, and nothing about the game changes reviews, ability estimates, stats or the plan. The puzzle isn't tied to a skill the scheduler tracks, and a mix of hints, undos and guesses says little about one. The only thing kept is where the level is, as one number in the device's own storage. It isn't a settings event because it would add one to the log for nearly every puzzle, and losing it costs only a few easy puzzles. So there's no fold or rules change, and it doesn't sync and isn't in backups. A puzzle left half done isn't kept.
- **Playing.** Four places hold the numbers. Tap a number, an operation, then another number, and the result takes the second one's place, already picked. The first number tapped comes first, so negative results can happen. Fractions show tight, like 8/3. Undo goes back one merge, and Start over goes to the beginning. A hint gives one step that keeps 24 in reach or, when it's out of reach, says how many times to undo. "Show a way" gives the plainest whole way: whole numbers unless only a fraction works, and never a negative.
- **Keys and screen readers.** 1 to 4 pick a number by its place (not its value, since 10 to 13 need two keys), + − * / an operation, Backspace undoes, H hints, R starts over, Enter goes on after an ending and Esc leaves. The single-key ones follow the shortcuts setting, and every control is a button either way. Keys move focus to what they pick, so a screen reader says it, and one status line speaks only for a merge, an undo, a hint or something that can't be done.
- **When it's offered.** On Today from the end of the first session, with no other gate, and not while a session is paused. As the plan says, there are no games in wind-down or after bedtime, by its address either. A puzzle already open then can be finished, and its ending offers no more.
- **"If you'd like more"** is one quiet row on Today for Sprint, this and later games, each with its own rule for when it shows.

## Math, the foundation

**99. The skill map is 342 skills in one data file, and the app ships only the enabled ones.**
- **The map** is `data/math/skills.json`: each skill's title, strand, tag (G generated, GD needs a diagram, M needs a story frame, H written by hand), course, prerequisites, what practicing it also practices, tiers, and a Common Core code only where the match is sure. Tests check the count, the ids, that every prerequisite exists, that there are no cycles, and that every enabled skill has a generator.
- **Enabled now: 37,** the G skills of strands 1 (whole numbers, 13), 2 (fractions, decimals and percents, 17) and 4 (integers and the number system, 7) that a number, a fraction, a mixed number or yes/no can answer. The ten left out of those strands need a diagram or a story, and stay off until they have items.
- **A prerequisite that's off is skipped over** to its own prerequisites, at 0.8 of the weight a step and dropped under 0.1, so 2.02 still waits for what 2.01 would have. `scripts/math-map.ts` writes `src/gen/math/skills.gen.json` with only the enabled skills and those edges, and a test fails when it's out of date. The other 305 skills never reach the bundle.

**100. Every math item is checked by code that never sees how it was made.** A strand is one generator file and one checker file. The checker reads the prompt's text, the way the learner does, and works the answer out another way. The usual test covers 10,000 seeds a tier for each skill: the checker agrees, the steps reach the answer, the prompt says the form it wants, the numbers and signs are ones the fonts have, and the named mistakes really are wrong. `docs/math-generators.md` is the contract. A miss that matches a common mistake gets one sentence about it, worked out for that item, beside the working.

**101. Mixed numbers are an answer kind,** typed with a space between the whole number and the fraction. The space key takes the point's place, on those items only. An improper fraction or a decimal with the right value gets "Right value. Now write it as a mixed number, like 2 3/4", as decision 96 does for fractions, and nothing is scored until the form is right or the value is wrong. The log keeps the answer as text ("2 3/4") in the same fields as any other.

**102. The math check asks what will settle the most, not a fixed list.** The plan's diagnostic is 30 questions in 3 parts of 10. With 37 skills, a fixed set of checkpoints left about 14 of them unsettled in simulation.
- **How it picks.** Each skill has a chance of being known, starting from the class the learner is in (asked once, on the first screen, and optional). A right answer raises it for the skills under it and a wrong one lowers it for the skills built on it, 0.7 a step. The next question is the one expected to take away the most doubt. It stops when 85% are above 0.8 or under 0.2, or at 30 questions. A learner with few gaps takes 8 to 18, one with many up to about 25. In simulation, with careless misses and lucky answers, about one known skill in ten is missed and under one unknown skill is placed.
- **The numbers are choices,** not measurements: a careless miss 10% of the time, a lucky answer 5%, half the evidence from a right answer over 3 times slower than usual. So each part has one uncounted question, picked at random and in the middle. The log keeps it as "calib", it moves no estimate, and it can be held against the prediction later. The first screen says it's there.
- **"I haven't learned this"** answers for the learner. It's logged as a miss of its own kind, and is surer evidence than a wrong answer.
- **Calm by design.** The first screen says what it's for. There's no count, score or rating, and the session's end says only how many questions were answered. A miss shows the answer; the working waits for the lesson. One part a day at most, never beside another placement, and never on Pause, in wind-down, in catch-up or after bedtime.
- **What it leaves.** Known skills are marked placed and get no card. A skill it never asked about and couldn't settle opens its lesson with two questions, and both right places it. Placed skills come up again in reviews when there's room, those never asked about first, so a wrong placement turns up: a miss and another on its twin make it a card. Each strand has its own mark, so a strand added later gets a short check of its own.

**103. A math lesson climbs.** The explanation, a worked example, two more with the last lines left to finish, then problems from tier 1. A clean answer (right, without the steps) goes up a tier, a miss stays, and two misses in a row go down one. Three clean answers in a row with two at tier 3 pass: four problems for someone who has it, ten at most. Then it's an FSRS card like any other. The frustration guard still stops a lesson early. A lesson out of time ends there, says so, and starts again next time, unless one more right answer would pass it. No problem is asked twice in a session. The time is never shown and never grades: math has no countdown, even with the timer on.
- **Gaps first.** A skill from a class before the current one goes ahead, two of every three while there are any; strands take turns inside that. One new skill a day, three being learned at most. A lesson not passed after 4 days stops holding the others up.

**104. Math and mental math share the deep part of a session.**
- **Ten minutes has room for one.** Math takes two turns, then mental math one. A day with an FTC dive is nobody's turn: counted as mental math's, a regular dive day kept new tricks waiting for months in simulation. A new trick that has waited a week goes first anyway. At 20 and 30 minutes both fit, and the turn decides which comes first.
- **The first day stays mental math's.** The math check starts in the next session.
- **Time.** Math's reviews count in the review budget with everything else, and its part gets what the plan has left, so the plan stays within the length chosen. A lesson under way may run over by a few minutes, as a mental-math one may. Seven months of simulated sessions at 10, 20 and 30 minutes, with weeks off, late nights and Pause, hold this: reviews never pile up, every math skill is reached, and new tricks keep coming.

**105. Old logs, old versions and the off switch.**
- **FOLD_VERSION goes to 9.** The graph now holds both subjects, with no edge between them, and the fold keeps a check's answers. A log written before math folds to the same mental math and FTC state: a test compares it, number for number, with what the version before computed.
- **A paused session with math in it** is saved as version 2. An older copy of the app refuses that and starts a fresh session, with every answer kept; this one resumes both. No event or Firestore rule changed.
- **The Math switch** in Settings is on by default, beside FTC's. Off, the plan has no math at all and its due reviews wait. The math class can be changed there too.

**106. Stats for math** follow the other subjects: predicted accuracy with its 30-day change, first-time review success, how much would be remembered today, and what's fading. In place of a list of every skill there's one line a strand: known, learning, to learn. Its reviews join the time ahead.

## Algebra

**110. Algebra is written in one notation of our own, and a prompt is kept two ways.**
- **The notation** reads like the page: `3x^2 − 5x`, `(x + 1)/(x − 2)`, `√(2x)`, `x = 3 or x = −5`. Generators, checkers, the answer pad, the log and the tests all use it, so nothing translates LaTeX. One small reader (`src/gen/math/alg/expr.ts`) turns it into a tree, and TeX is made from the tree when something is drawn.
- **A prompt** has a plain form ("Factor x² + 5x + 6.") in the same `prompt` field as every other item, and a second one with the algebra between backticks for the display. The log, history, the checker and the reports only ever see the plain form, so old history shows as before and new history needs nothing special. Worked lines, notes and explanations use backticks too. A backtick is in no other text in the app, so a line without one passes through untouched.

**111. KaTeX loads the first time a screen has algebra on it.** It's a chunk of its own, with its CSS. Until it arrives, or if it can't, the plain form shows in its place. A screen reader gets MathML in prompts and working, and words in the answer line.
- **Fonts.** The app's math needs 6 of KaTeX's 20 fonts, so a small Vite plugin drops the rest: 62 KB in place of 260 KB, all from our own origin and kept for offline use. A test draws thousands of prompts, steps, notes and answers and fails on a TeX error, on a dropped font, or on a piece too wide for a 320 px phone.
- **Long lines** break between terms. One that still doesn't fit scrolls inside its own line, never the page.

**112. Answers are typed on a pad of our own, not in MathLive.** The plan named MathLive 0.111.4. It was tried and left out:
- It's 847 KB (229 KB gzipped), more than half of everything else in the app, for templates that come to three: a fraction, a power and a root.
- It takes typing in a focused text box. This app keeps focus on the question and hears keys from the whole page, so that a reload, a screen reader and the shortcuts all work the same way. A text box is also what opens the system keyboard on an iPhone, and keeping it shut depends on MathLive's own settings and version.
- It brings its own keyboard, styles, sounds and menu, each to be switched off, and gives LaTeX back, which would need a second reader beside decision 110's.
- **The pad** is a row of keys like the number keypad's, six across: the item's letters, parentheses, power, fraction, square root, digits, point, plus, minus, arrows and delete, and a comma, ± or the inequality signs where the answer can use them. Four rows always, and a fifth only when an item needs more than two extras. On a keyboard, `^` starts a power, `/` a fraction and S a root; Space or → leaves a box, and Delete clears. Typing straight through does what it looks like: the plus in x^2+5 leaves the power.
- **The rules are plain code** (`src/app/mathpad.ts`), apart from the page. Tests type every answer the generators can ask for, by keyboard and by pad, and thousands of random key runs.
- Device check C7 now means this pad: on an iPhone and an iPad, with and without a keyboard.

**113. An algebra answer is judged exactly: its value first, then its form.**
- **Value.** Both sides become a fraction of two sums, with whole-number coefficients, roots kept as roots, and letters to any power. Two are equal when their cross products match. No decimal and no sampling decides anything, so the plan's seeded sampling isn't needed. Letters under a root count as positive, as the prompts say or assume.
- **Form.** Each item says what it wants: simplest, expanded, factored, the common factor out, positive exponents, a fraction exponent, simplest radical form, scientific notation, vertex form, solved for a letter. The right value in another form gets a sentence ("Right value. Now write it as factors multiplied together.") and isn't scored, as decision 96 has it for fractions. Order never matters: (x + 2)(x + 3) and (x + 3)(x + 2) are the same, and so is x² + 3 + 5x unless the prompt asks for standard form.
- **A corpus of over 300 cases** (typed answer, expected answer, verdict) guards it.

**114. Solutions, inequalities and the two answers in words.**
- **Several solutions** go in with commas, in any order, as "3, −5", "x = 3 or x = −5" or "2 ± √7". One missing or one extra is wrong.
- **An inequality** counts when it's the same set: 4 ≥ x is x ≤ 4.
- **"No solution" and "All real numbers"** are buttons, there on every equation of the kind, so seeing them says nothing about the answer.

**115. The independent check for algebra reads the prompt with code of its own.** It turns the prompt's words into a calculation, puts awkward numbers in for the letters, and compares to 40 places in whole-number arithmetic. It shares nothing with the reader and the exact form of decisions 110 and 113, so a mistake in either shows up. Solutions are put back into the equation and counted, and an inequality is tested far out, close in and at its edge. The worked lines are checked too: every "=" has to hold for all values, or for the solution while an equation is being solved. 10,000 seeds a tier, split over four files that run side by side.

**116. Strands 5, 6, 7, 10 and 11: 42 more skills.** With decisions 124 and 130, 119 of the map's 342 are on.
- **On:** expressions and first equations (7), exponents and radicals (9), linear equations (6), polynomials up to factoring completely (12), quadratics (8).
- **Off:** skills that need a diagram or a story (5.01, 5.09, 5.10, 7.06, 7.08 to 7.10, 11.07, 11.09, 11.10, 11.12), and strand 10 from long division on (10.13 to 10.20), which waits its turn.
- 11.04 and 11.05 keep to real solutions, since complex ones come later. Four long titles are shorter, to fit a phone.

**117. The math check, with twice the skills.** Decision 102 still holds, with two numbers changed.
- **The class steers, and the answers decide.** A class two years on used to make a skill 85% likely before any question. With prerequisite chains now a dozen long, one lucky answer near the top could place ten skills, and in simulation a check like that placed 5 to 15 wrongly. The odds from the class now stay between 25% and 60%. In simulation that's under two placed wrongly, and up to five for someone who names a later class and knows almost nothing. What a learner knows and the check couldn't settle opens its lesson with two questions that can place it (decision 140 says how much that is).
- **27 counted questions at most,** so the check with its uncounted ones is three parts of ten, as the plan says.
- **A learner who finished the check before** gets one for the new strands only, a part a day, called "A check of the new math topics". Earlier answers still count as evidence, and nothing in the old strands is asked or placed again.

**118. A skill can come back through a harder one.** At most three math skills are being learned at once, and a skill used to hold its place until a problem of its own came back right on a later day. But a right answer on a skill built on it also counts as a review, and moves its next problem weeks on. In a long chain some skills held a place for six months, and 20 minutes a day taught less new math than ten. The credit now frees the place, for math only. Simulated sessions at 10, 20 and 30 minutes, run until the whole map is taught, hold every earlier promise: reviews never pile up, and there's one new math skill a day at most. Decision 140 has how long each takes.

**119. Old logs, old versions and sizes.**
- **FOLD_VERSION goes to 10,** because the graph grew. The edges between the skills of strands 1, 2 and 4 are what they were. A test folds three months of answers on them with the graph as it was and as it is, and the two states are equal, but for credit waiting for a skill that's new.
- **A paused session with math in it** is saved as version 3, so an older copy of the app, which can't show algebra, starts a fresh one with every answer kept. This one resumes 1, 2 and 3.
- **Sizes.** KaTeX is 259 KB (77 gzipped) in a chunk of its own, with 20 KB of CSS. The fold's worker went from 192 KB to 127, because it no longer carries the generators. Decision 141 has the rest. No event, Firestore rule or header changed.

## Math, diagrams and measurement

**120. Our own small diagram module, described in data and laid out without a browser.**
- **The data.** A problem can carry a `diagram`: a few numbers and labels that say what is there (a triangle with these angles, a bar chart with these bars), under 400 bytes, never where on the screen. `src/diagram` draws it as SVG. There are twelve kinds: number line, grid, tape, angles, protractor, parallel lines, triangle, flat shape, combined shape, circle, solid and chart. No package was added; the plan's JSXGraph isn't needed for any of this.
- **To scale, from the real numbers.** A 62° angle is drawn at 62° and a 5 by 12 rectangle is 5 by 12. The one exception is depth: a solid's edges going back are drawn at a slant and shortened, as solids usually are.
- **Laid out for the narrowest phone.** Every picture is drawn for 288 pixels, a 320px phone less its margins, with labels at 14 or 15. It only scales up from there, so text can't be too small. Because the layout is plain arithmetic, tests can check it: each label finds a place clear of the lines and the other labels, and 1,500 seeds a tier have to leave none crowded, outside the picture or on top of another. Label widths are estimated a little over the app's own fonts.
- **Colors** are the text's color and the design's tokens, so dark mode needs nothing more. Strokes don't scale.

**121. A picture's words are the same question.** Each diagram is also put into sentences, made from the same data, as its label for a screen reader, and the prompt points to it. Where reading the picture is the point, the words count spaces, ticks or squares and don't give the number ("3 spaces to the right of 1"). The independent checker gets the prompt and those words and nothing else, never the diagram's data, so 10,000 seeds a tier also show that the words are enough to answer from. Every label in the drawing has to be in them.

**122. Some answers are marked on the picture,** where the skill is about a place: a number on a line (2.01, 4.01, 4.09) or a point on a grid (4.06).
- **How.** Tap, and the mark goes to the nearest tick or crossing. Then arrow buttons, 44px or more, or the arrow keys move it one place at a time. The whole answer can be given with the buttons or the keys alone. The squares themselves are smaller than 44px on a phone, which is why the buttons are there.
- **What's said.** As the mark moves, a line under the picture says where it is, counted from the origin or the nearest number, never the number itself. After Check, a ring shows the right place, beside the mark.
- **What's kept.** The log gets plain text in the same fields as any answer: "7/4", "-3" or "(3, -2)". No event or Firestore rule changed.
- **Only at tiers 1 and 3.** The math check uses tier 2, where every answer is still typed: a tap is easier to get right by luck.

**123. Answers with π are exact.** The question asks for the number in front ("The area of this circle is ? × π square inches"), or gives 3.14 for π and says how to round. Exact arithmetic settles both. An answer is never compared with π itself, so nobody is marked wrong for using more digits of it.

**124. 27 skills with pictures or about measuring.** From strands 1 to 4: 2.01, 2.10, 3.02, 3.05, 4.01, 4.06 and 4.09. Strand 17: 17.02 to 17.10, 17.12, 17.13, 17.14 and 17.16. Strand 22: 22.01 to 22.06 and 22.17. Two titles got shorter to fit a phone's header (17.03 and 22.06). Choices that a textbook might make differently are stated where they matter: quartiles leave out the middle number when the count is odd, a standard deviation says what to divide by, and a number on a histogram's edge goes in the bar to its right.

**125. A question is its words and its picture.** "Never ask the same thing twice in a session" now compares both, since many picture questions share one sentence. A question without a picture is remembered as before, so a paused session's list still counts.

**126. Turning on a skill between two others doesn't change what old answers come to.** The seven skills from strands 1 to 4 sit between skills that were already on. Taking the edges the skill map gives now would have lost the direct ones that stood in for them, and with those some review credit, starting estimates and pulled-forward reviews. So the edges between the first 37 skills are kept as they shipped (`data/math/first-edges.json`), beside the new ones, and `scripts/math-map.ts` adds them back. FOLD_VERSION goes to 10. A test folds six weeks of math answers written by the app as it was and gets the same state, number for number; the only addition is credit waiting for a skill that's new.

**127. A paused session from before pictures carries on, and one with math in it now is version 3.** An app from before pictures would show such a question without its picture, so it starts a fresh session, with every answer kept. A saved session that holds a skill this version doesn't have also starts fresh, which covers putting an earlier version back.

**128. The math check on the larger map** (decision 102 still holds, with three changes).
- **It asks up to one class past the current one,** as the plan says. A strand made only of later skills waits, unchecked and untaught, until the class moves up, or until everything nearer is taught (decision 140); then it gets a check of its own.
- **27 counted questions at most,** where it was 30. Each part of 10 has one that isn't counted, so 30 could take a fourth part. In simulation, wrong placements stay as rare as before.
- **After a finished check,** the strands new to the app are checked in three parts at most. A skill added inside a finished strand has no check: its lesson opens with the usual two questions, and both right places it.

**129. The order of new skills on the larger map.** After gaps, the current class goes ahead of later ones, and statistics takes turns with the current class rather than counting as a gap. In simulation sessions keep to time and reviews don't pile up; decision 140 has how long the whole map takes.

## Math: ratios and story problems

**130. Strand 3 (ratios) and ten story skills are on, 13 skills.** Three of the new ones are made by code: ratio tables (3.01), proportions (3.04) and converting units (3.07). Ten are story problems: what a remainder means (1.07), several steps (1.15), fractions (2.12), percent change, discount, tax and tip (2.20), simple interest (2.21), unit rates (3.03), scale (3.06), part to part and part to whole (3.08), distance, rate and time (3.09), and mixtures (3.10). Strand 3's 3.02 and 3.05 need pictures, and came with decision 124.

**131. A story is a frame written by hand, with its numbers filled in by code.** Each of the ten has 31 or 32 frames, 314 in all, at least 15 at every tier. A frame is a situation with its own structure, not a sentence with the nouns changed. Each picks its numbers inside a range that makes sense for it, so there's no half person and no $400 sandwich. At tier 3 some frames add one sentence with a number that isn't needed. The first line of the working says why the operation fits, and the slips are the usual story mistakes: dropping the remainder, taking the percent of the wrong amount, reading part to part as part to whole.

**132. A story is checked by a second solution written from its printed words.** Reading any English sentence isn't practical, so the checker has one line a frame: the printed text with its numbers taken out, and what to do with those numbers. It shares no code with the frames, and every printed story must match exactly one line. As with other skills, 10,000 seeds a tier have to agree.

**133. Stories may be 280 characters; everything else keeps to 110.** The longest today is about 230. A story has to be one to three short sentences and end in one question that states the form and the unit.

**134. How a story looks and is read.** The story and its question are one heading, so moving focus to it reads all of it out, as with any other prompt. On screen the question has a line of its own and is a little heavier. Stories are set at reading size, not display size. On the smallest phones a long one can push the keypad's lower rows under the Check bar, where the page scrolls to them.

**135. The frames are a file of their own,** about 49 KB compressed, fetched when a session opens and saved on the device with the rest of the app. Every session waits for it, because a swap can bring math into one that had none. If it can't be fetched, which takes a lost connection on a first visit, the screen says so and offers to try again. Nothing is recorded or lost.

**136. No session tells a story twice,** even with other numbers. The session's list of prompts already asked also holds the frame of each story, and the list is saved with a paused session.

**137. The math check asks about stories like anything else,** with nothing changed for them. Decision 140 has its numbers for the whole map.
- **For someone who has done the check,** strand 3 is part of the one for the new strands. The five new skills in strands 1 and 2 go straight to lessons, which open with two questions that can place them.

**138. For stories the planner needs no change, only more months** (decision 140 has them). Reviews don't pile up, and the cap of three skills being learned at once stays, since raising it would trade depth for speed.

**139. Old logs and paused sessions.**
- **FOLD_VERSION goes to 10,** because the graph grew. No edge between the 37 earlier skills changed, so a log from before folds to the same state (decisions 119 and 126).
- **A session with math in it** is now saved as version 3. An app from before stories refuses it and starts fresh, with every answer kept. This one carries on all three versions. If the problem on screen came from a version of its generator that has since changed, the session starts fresh too, because its working would no longer match.

## The whole map

**140. One check and one planner for 119 skills.** Algebra (decisions 117 and 118), diagrams (128 and 129) and stories (137 and 138) each settled these for a map of their own. Together:
- **What the check asks.** At most 27 counted questions, in at most three parts of 10. It covers strands not checked yet, up to one class past the current one. The class picks where it starts, with odds between 25% and 60%, and only answers place a skill. Someone who finished an earlier check is asked about the new strands and nothing else.
- **What it can and can't settle.** Twenty-seven questions don't settle 119 skills. In simulation about one skill is placed wrongly, and four for someone who names a class far past what they know. Of what a learner does know, a fifth to a half stays open: the least for someone a class or two on, the most when no class is given. More odds from the class, or letting an answer speak for its whole strand, would close that gap by placing more skills wrongly, which costs a learner more than being asked twice.
- **So an open skill is quick.** Its lesson opens with two questions. When both are right the skill is placed, nothing was taught, and math goes on to the next skill in the same session while there's time for a lesson. It used to end there for the day. Someone who knows everything and is in Geometry was done in 98 simulated days of ten minutes that way, and is in 32 now. One new skill a day is still the most that's taught.
- **What's taught next.** Gaps first, two for every newer skill; then the current class, with statistics beside it; then later classes. At most three are being learned, and a right answer on a harder skill can free a place.
- **No strand is left out for good.** A strand made only of later skills (geometry, for someone in Pre-algebra) waits for the class to move up. If it never does, the strand opens once everything nearer is placed or taught, with its own check first. That check leaves out old misses on skills taught since, or it would call the new strand unknown without asking.
- **How long it takes,** in simulated days with every seventh day off and three weeks of breaks, until every one of the 119 is placed or taught:

| Minutes a day | Starting with none of it | Knowing the classes before their own | Knowing all of it |
|---|---|---|---|
| 10 | 12 to 15 months | 5 to 9 months | 3 weeks to 5 months |
| 20 | 10 to 13 months | 3 to 8 months | 4 to 7 weeks |
| 30 | 10 to 12 months | 3 to 7 months | 6 weeks to 5 months |

  The long end is with FTC on. At 30 minutes the limit is no longer time but the three skills being learned at once. A careless miss can keep one known skill open for months, which is the long end for someone who knows it all. In all of these, sessions keep to their time, at most nine due reviews are left at the end of any day and none or one or two by the last months, and no month passes without a new skill, breaks aside.

**141. The rest of putting the three together.**
- **One bump.** FOLD_VERSION 10 and session version 3 cover all three, since none had shipped without the others. The edges among the first 37 skills are pinned on their own.
- **"Parentheses", not "brackets",** wherever a learner reads it, as American classrooms say it; the parts of a factored answer are "factors". A test fails on the other word. No prompt had it, so no generator's version changed.
- **"Questions to check" shows a question's picture,** made again from the seed in the log, with both marks when it was answered on the picture. If the generator has changed since, the row goes, as it does for mental math.
- **The browser tests' helper** answers every kind of question a day can bring, from the keyboard, with the arrow keys for a mark. A unit test tries it on every math and mental-math generator, through the app's own key handling.
- **Quicker tests.** Simulated sessions fold each answer into one state instead of copying all of it every time, a problem that comes up again in the 10,000 seeds is checked once, and multiplying by 1 in the exact arithmetic is skipped. Every check is still made.
- **Sizes,** minified, then gzipped: the main chunk is 1,660 KB (514), with the stories (176 KB, 49) and KaTeX (259 KB, 78) in chunks of their own. The offline copy is 2,514 KB.

## English

**150. The first slice of English is grammar, usage and mechanics:** 56 of the map's 150 skills, on by default, with a switch in Settings. They come from 11 of the 12 strands, picked so each comes after what it builds on: the marks between sentences, commas, agreement, pronouns, apostrophes, verb forms, modifiers, combining sentences and commonly confused words. Vocabulary, reading, essays and spelling wait for later slices.
- **Parts of speech (strand A) stay off.** Naming a part of speech isn't an editing skill, and the plan caps labelling at a tenth.
- **The 33 hand-written skills stay off** until someone writes them.

**151. One kind of item: four choices, one right.** Choosing between versions of a sentence is what an editor does, so it fits all 56 skills. A second kind, placing a mark in a sentence yourself, was weighed and left out: every place a mark could go would need its own reason, and the choices already put the mark in different places.
- **Number keys 1 to 4 or a tap,** and focus moves to Check at once, as with yes and no.
- **Free typing isn't graded.** Combining sentences is choosing the best of four combinations. Writing your own waits until something can judge it fairly.

**152. A choice counts as a review, in spite of decision 7.** Decision 7 keeps multiple choice out of cards whose goal is recall. Here the goal is to tell a sound sentence from an unsound one, which is recognition. Two things keep luck from counting as skill:
- **The guess is in the arithmetic.** An attempt logs the chance of a lucky hit (`c`, 1 in 4), and the ability model already allows for it. A right answer moves an estimate less than a typed one would, and a miss moves it more.
- **A lesson takes four clean answers in a row,** two of them at the top tier, where math takes three. A guesser gets four in a row once in 256 tries.

**153. Feedback always says why.** After a right answer it says why that choice works, since it may have been a guess. After a miss it says what's wrong with the one picked and, when the mistake belongs to another skill, names that skill. The plan had a wrong pick lower the other skill's estimate too. It doesn't: one pick in one sentence is thin evidence, and the skill named would pay for a slip.

**154. The sentences are written by hand: 1,194 frames, 20 to 30 a skill,** each true or plainly made up. Code makes the choices from them. They're a file of their own, 158 KB (58 compressed), that loads with the stories when a session opens and is saved on the device with the rest of the app. If it can't be fetched, the screen offers to try again (decision 135).

**155. An independent check reads every question.** From the printed words alone, it works out which choices follow the rule and what's wrong with the rest, over 3,000 seeds a tier. It shares no code or data with the frames.
- **What it can't settle:** three skills turn on meaning (a verb's time, and two on wordiness), so a second key, written apart from the frames, names the right choice there. In those, 100 wrong choices are confirmed only as "not the answer in that key", so a reader has to judge their reasons.
- **Disputed usages** (none is or are, split infinitives, prepositions at the end, opening with "and" or "because", singular they, who where some want whom) have a check of their own: none may decide a question.
- **Blind solving.** Two rounds of 336 and 216 questions were answered from a packet with no key. The solver had also written the sentences, so this isn't an outside review. It agreed with the key on all but 7, where a second choice could be defended (six "but" or "although" against "so" or "because", and one verb that could go with either of two nouns); those and others like them were rewritten. Many sentences got a new opening word after that. `scripts/english-blind.ts` writes a packet for someone who hasn't seen them.

**156. Lessons are a choice, not a rule:** 80 words at most, with two sentences that differ in that one choice. There are no worked examples with a line left out, since there's no working to finish. The climb starts right after.

**157. The English check asks two questions a cluster,** 30 in all, ten at a time on different days, over the 15 clusters that have skills on. It goes by the notes' plan of two items a cluster.
- **How it goes.** A standard question first. If it's right, a hard one on the cluster's last skill; if not, an easy one on its first. Both right places those two skills and what they build on in the cluster. Both wrong marks a gap. One of each leaves the cluster open.
- **An open skill's lesson begins with two questions** that can place it, as in math, and when they do, the next lesson starts in the same session if there's time.
- **What it gets wrong.** In 200 simulated runs, someone guessing at everything had 6% of the skills placed. For someone who knows most of it and slips one time in twelve, half of what they knew was placed at once, and about two skills they didn't know. The other half opens with two questions when its lesson comes up. Placed skills that were never asked about come up in reviews first, which finds the wrong ones.

**158. What English teaches next:** gaps the check found, then skills from earlier school years, with strands taking turns. One new skill a day, three being learned at most.

**159. English gets half of math's share of the deep part,** as in the plan's goal shares (0.5 to 1).
- **Ten minutes** has room for one deep part. Over four days it goes math, mental math, math, English. A day with an FTC dive is nobody's turn. A new trick that has waited a week still goes first.
- **Twenty and thirty minutes:** English joins every other study day, in a share set aside before math's. No new mental-math trick starts that day, so there are never more than two new skills. At twenty minutes it stays out of FTC dive days.
- **While its check is open** it comes every other day, so three parts take one to two weeks. It waits for math's check to finish.
- **One placement a session.** Beside a part of math's check, or a math lesson that opens with questions, English doesn't place anything.
- **Neighbors differ.** The deep parts and the review are put in the order that keeps two of one subject apart wherever that's possible.

**160. What English costs the other subjects,** from simulated learners with weekly days off, late nights and a break:

| | 10 min, FTC | 10 min | 20 min, FTC | 30 min, FTC |
|---|---|---|---|---|
| Deep parts: math, English (days) | 69, 39 | 114, 60 | 93, 52 | 119, 71 |
| All 56 English skills placed or taught within | 320 days | 320 days | 200 days | 200 days |
| Average and longest session, minutes | 8.2, 13.9 | 8.9, 14.7 | 14.1, 24.9 | 16.3, 29.7 |
| Math skills learned halfway, with English and without | 63, 77 | 42, 52 | 42, 43 | 42, 43 |
| Due reviews left at the end of a day, late on: average, most | 0.4, 6 | 0, 0 | 0.1, 5 | 0, 0 |

  So at ten minutes math goes about a fifth slower, and at twenty or thirty it hardly notices. With English off, 90 simulated days at each length, with FTC and without, gave the same plans and the same events as before, to the byte.

**161. Old logs and paused sessions.**
- **FOLD_VERSION goes to 11,** because the graph grew by 56 skills and an attempt's guess chance now counts. No edge joins English to another subject, and no older attempt has a guess chance, so older logs fold to the same state. A log written by the app before English is kept as a test.
- **A session with English in it** is saved as version 4. An app from before English refuses it and starts fresh, with every answer kept. This one carries on versions 1 to 4.

**162. How a choice looks and is read.** One choice to a line, as wide as the screen, 48 px tall at least. The gap is drawn as a line and read as "blank". After an answer the right words fill it. Where choices differ only in marks or capitals, which a screen reader may skip, each one's description says them as words: "lights comma and the".

**163. Never timed.** English has no countdown, and time only matters to the check's opening questions, which allow three times the usual.

## Games and logic puzzles

**170. Games stay optional: no brain game in the warm-up's place.** The plan gives brain games the warm-up on 3 days of 7. Simulated first, it cost mental math too much, so it isn't built.
- **What was tried.** 300 simulated days at each length, for learners who know most of strand A, some of it or almost none, three runs of each. On 3 days a week the warm-up round went and its due reviews moved to the review block. A gentler version kept the round on any day it had a new trick to check.
- **What it cost,** on average:

| Session | First division trick, day | All 36 tricks placed or started, day | Longest a known trick went unseen after day 60, days |
|---|---|---|---|
| 10 minutes, math and FTC on: as now | 42 | 186 | 18 |
| with games on 3 days | 113 | 228 | 35, once 98 |
| with games only when nothing's to check | 50 | 205 | 27 |
| 30 minutes, math and FTC on: as now | 38 | 200 | 13 |
| with games on 3 days | 78 | 210 | 22 |
| with games only when nothing's to check | 38 | 198 | 20 |

- **Why.** At ten minutes math already takes most warm-ups, so there are about 4 a week. They're the only place a trick is checked before it's taught, and the only place known ones come round oldest first. No due review was left over in any version; what suffered was new tricks and how long old ones waited.
- **So** the games are in "If you'd like more", a session is what it was, and a saved one stays version 3. If sessions grow longer or subjects are added, this can be measured again.

**171. Eight brain games, each a sitting of one to three minutes.** Memory: Number recall (digits, in order and backward), Lit path (squares on a board, the same two ways), Look back (is this letter the one so many before?). Patterns: Missing piece (3 by 3 boards of figures, and number sequences), Trios (three cards alike or all different in every feature), Same shape, turned. Focus and numbers: Find the rule (sorting cards by a rule nobody states, which then changes), Spot on the line (where a number goes between two ends). Names, drawings and code are this app's own.
- **Only two show something for a moment,** Number recall and Lit path, because remembering it is the game. If the app goes out of sight then, the round is put away and a new one dealt, and nothing is counted. Everything else waits. Look back is usually paced by a clock; here a new letter comes when the last is answered, which is calmer and works with a screen reader.
- **One right answer, checked.** A pattern can be read more than one way, so a board or sequence is used only when every rule the game knows that fits what's shown agrees on what's missing. There's exactly one trio on the table, and exactly one option that's the shape turned.
- **Drawn in the text's color,** and told apart by shape, number, filling and frame, never by color.
- **What they claim.** The list says practice at one makes you better at that one, and that's all it's for. The research on brain training supports no more than that. Nothing mentions intelligence, and there's no score to beat, streak, level or timer. A sitting ends with one line on how it went.

**172. A game's difficulty follows its own results, through the log.** Each round is one practice answer (`at`, graded null, block "game") with the app's usual ability model, aimed at the plan's 80%, and at an easy one after three misses in a row.
- **Every game is a subject of its own** ("bg-recall"), so being good at one doesn't make another harder. In order and backward are two skills inside one.
- **In simulation,** players of every strength a game has room for, with sharp or gradual limits, settle between 78% and 83% right after ten sittings.
- **Nothing else reads it.** A test folds the same log with games and without, and every other subject, review, day and mark comes out the same. A round isn't a question to check, doesn't count as a day studied (so a break is still a break), and doesn't drop a paused session. That needed two lines in the fold, so FOLD_VERSION goes to 11; a log without games folds to what it did.
- **No rule changed.** The Firestore rules take these events as they are, so games sync and are in backups.

**173. A logic puzzle is as hard as the hardest step it needs.** Sudoku (4, 6 and 9), Futoshiki (4 and 5), Calcudoku (4 to 6), Skyscrapers (4 and 5), nonograms (5 and 8), and knights and knaves (3 to 5 people). The generators and solvers are written from scratch, not ported from the collection the plan named, so there's no extra license.
- **The solver works like a person.** It takes the plainest step there is, each with a reason in words, and never guesses. The grade (Gentle, Steady, Tricky, and Tough for a 9 by 9 Sudoku) is the hardest step it had to take: a test shows the steps under that grade can't finish it. The learner picks the size and the grade.
- **One solution, proved twice:** by the reasoning solver, and by a plain count of every way to fill the board, which shares no code with it. Every puzzle is counted before it's shown.
- **Steps, plainest first.** Sudoku: the only place for a number; the only number for a square; a box and a line that share a number, and pairs; hidden pairs, threes and numbers crossing two lines. The others start with what a clue says by itself, then what it says beside what's ruled out, then pairs. A nonogram looks at one line's clue, then at the clue and the marks together. In knights and knaves, supposing someone is a knave and following it to a contradiction is the method, not a guess, and the length of the chain is the grade.
- **Nonogram pictures are scattered squares** made of nothing, and one kind of hateful cross can't come up.

**174. Puzzles are made on the page, in slices.** Most take one or two tries and a few milliseconds. The rare grades (1 try in 100 for some) start from one of 60 seeds known to work quickly, 6 KB in all, then are turned, mirrored and renumbered, which keeps the grade and the one answer. `scripts/puzzle-seeds.ts` finds the seeds, and a test makes every one. On the build machine the slowest grade takes 20 ms at the median and nearly all are under 60. The work hands the page back every 8 ms, and a single piece of it is almost always under that, so a slow phone waits a moment but never freezes, and there's no worker.

**175. Help that explains.** Notes, undo, Check and Hint on every puzzle.
- **Check** points at a row, never at the square: "Something in row 3 doesn't fit." If anyone could see the clash it names it: "Row 3 has more than one 5."
- **A hint** is the next number (or line, or person) that takes the least reasoning from what's on the board, with only the steps it rests on. The learner still puts it in. With a mistake on the board it says so first, since no reasoning from there would be sound.
- **Kept after every move,** in the device's own storage, undo and all, one half-done puzzle of each kind. It doesn't sync. Only a finished puzzle goes in the log, so leaving one costs nothing and says nothing.

**176. A small list, in a file of its own.** "Games and puzzles" joins Sprint and the 24 game on Today, under the 24 game's rule: from the first session's end, and never in wind-down or after bedtime, by its address either. One already open can be finished. The list is four short groups of names, with anything half done on top.
- **The file** is fetched when the list first opens and is in the offline copy from the start. If it can't be fetched, the screen says so and offers to try again.
- **Stats** has one section with what's been played: how hard each game is now, in words ("In order: 6 digits"), and the hardest puzzle of each kind finished.

**177. Boards on a small phone.** Every key and button is 44 px or more. At 320 px a 9 by 9 square is 31 px and an 8 by 8 nonogram square is 30, as large as the width allows; the others are 44 or more. On a number board a tap only picks the square, and full-size keys fill it. On a nonogram a tap marks the square, since picking and then marking would be two taps for each of 64; the same tap again takes it back, and so does Undo.
- **Keyboard and screen reader.** Tab reaches a board once and the arrow keys move in it. Each square's name says its place, what's in it, its notes, and any sign or cage that touches it; clues outside the squares are a list before the board. One-letter keys follow the shortcuts setting.

## Words

**180. A word bank of our own: 393 words and 60 word parts, with a word's life in one line.** The words were picked for reading and schoolwork (mitigate, tenuous, corroborate), and every meaning, example and note was written for the app; no published list was copied.
- **Each word has** its part of speech, a plain meaning, how it's said, its parts or its story where they're true and help, common partners, a note where it's easily misused, near synonyms, two examples and four more sentences with a gap. The plan's word list (NGSL and NAWL) and its dictionary checks aren't used: the meanings were written and checked by hand, and the respellings against CMUdict's stresses and syllables, which isn't in the app.
- **A life:** met at a session's close, typed the next day (which makes its card), then whenever FSRS says, at the plan's 0.85 for vocabulary.
- **Left out for now:** passages, essays, spelling, trivia and audio.

**181. A review is typed; practice is chosen.** A review shows a sentence with a gap, the word's first letter and its meaning. Six sentences a word, the one used least goes first, so nothing repeats until all six have been seen.
- **What counts.** The word in any of its forms, or a small slip in its spelling (one letter, or two in a word of ten letters or more), is right, and the screen says how it's spelled or which form the sentence takes. A word built from the answer ("mitigation" for "mitigate") isn't scored: the screen says it's from the same word and to try another form. A near synonym isn't scored: "That means nearly the same", and another try. A different word is a miss, even one letter away, so a list of real look-alikes (precedent and president, adverse and averse) is kept beside the bank.
- **"I don't remember it"** is a plain link. The word comes back before the session ends, in another sentence.
- **Choices** (a gap, the closest meaning, which meaning here) are practice only and move no card. Where choices would mix "a" and "an", the sentence says "a(n)".

**182. The system keyboard, on this one kind of question.** The app has no letter pad, and one at 320 px would have keys well under 44 px, so a word is typed in a plain box with suggestions, correction and capitals off.
- **It never opens by itself.** The question takes focus, as everywhere, and the keyboard comes when the box is tapped. With a hardware keyboard the first letter typed goes to the box from anywhere. The keyboard's Go and Enter check, Escape pauses, and after an answer focus moves to Next, which puts the keyboard away.
- **Every other question still has no box.** The other one in the app that takes words is the search on the word list. A browser test looks for any other on the way through a session.
- **Words are together at the start of the review,** so the keyboard comes up once.

**183. The word of the day is the session's last minute.** One new word, whole on one screen, then one question with choices. It's the only source of new words.
- **"I know this one"** puts a word aside for good and shows the next, twice a day at most. The word list has it, with "Review it anyway". **"Not today"** records nothing.
- **Not** on a first day, on Pause, in wind-down, after bedtime or in catch-up. Anything missed earlier is asked again before it, so it's really last.
- **The first question isn't a review.** Right after reading the meaning it says little, so the card waits for the next day's typed one.

**184. Words come off the top of the review, up to a third of it.** By count and by time; room the other subjects leave goes to more words. They're in light review and catch-up too.

**185. The load, simulated for a year,** with math, English and FTC on and a learner who recalls words as often as the scheduler expects:

| Session | Words met by day 91, 182, 273, 365 | Typed a day, by quarter | Minutes a day on words, last quarter | Session, median and 95th percentile | The same without words |
|---|---|---|---|---|---|
| 10 minutes | 89, 163, 229, 279 | 2.9, 4.5, 4.6, 5.5 | 2.9 | 8.8 and 11.9 | 9.0 and 11.9 |
| 20 minutes | 90, 181, 272, 364 | 2.8, 4.6, 5.7, 6.2 | 3.3 | 16.8 and 22.7 | 14.3 and 22.1 |
| 30 minutes | 90, 181, 272, 364 | 3.1, 5.3, 6.2, 6.8 | 3.6 | 18.6 and 26.1 | 15.9 and 22.7 |

- **Intake gives way at ten minutes.** With a new word every day, 37 were waiting for review by the year's end. So a new word waits while more than two days' share is due (8, 16 or 24 words). Then ten minutes has a word a day for three months and about five a week after, with 13 waiting at the most. Longer sessions never hit the limit.
- **The others keep their pace.** At ten minutes, 102 math skills started in the year against 105, 24 English against 26, and 102 FTC dives against 103. The close's 45 seconds come out of the deep part, but a lesson or a check that would have fit still goes ahead.

**186. Word parts take about one of English's turns in five.** Sixteen prefixes, eight suffixes and thirty-six roots, in the order they're useful. A turn explains up to three, asks about each twice, then mixes in older ones and words met lately.
- **Questions:** an unfamiliar word worked out from its part and its sentence, the form a sentence needs (analyze, analysis), and what the part means. The words asked about are never the ones the explanation lists.
- **Practice only,** with no cards: what lasts is the words. A turn comes 20 days after the last at ten minutes and 10 otherwise, never before English's first lesson, and never in the middle of one. All 60 take about 200 days at twenty minutes, and 48 are done in a year at ten.

**187. A subject and a switch of its own.** Words are logged under "vo", so being good at them doesn't move English's grammar estimate, or the other way. "Word of the day" is its own switch, on by default, since someone may want either without the other. Word parts need both.
- **Old logs fold to the same state.** The graph is unchanged, so FOLD_VERSION stays 11. A test folds a year's log with the word answers and without them, and every other subject comes out the same.
- **A session with words in it is saved as version 5.** An app from before words refuses it and starts fresh, with every answer kept. This one carries on versions 1 to 5.
- **No rule changed.** A word's answer is a review event (`rv`) like an FTC card's.

**188. Checked by code written apart from the bank.** It reads the printed question: four choices and one right, all in the gap's form and part of speech, none a listed near synonym, none told apart by "a" or "an" or by whether it can be counted, no answer showing, no sentence twice, parts that are really in the word. What code can't check is whether a second choice could be defended, so `scripts/words-blind.ts` writes every question with choices, mixed and without answers, for a separate reader.

**189. The bank is a file of its own,** 383 KB (151 KB compressed), fetched when a session, the word list or a flagged word needs it, and in the offline copy from the start. A failed load says so and can be tried again. Stats shows how many words are being learned and known and how reviews go, with the list of all of them, searchable by spelling or meaning.

**190. A trivia bank of our own: 400 facts, each checked against a page and none taken from one.** Fourteen topics, from space to everyday things. Most have four choices; about 25 are "which came first" or "which is bigger" with two. Each ends with a sentence or two on why.
- **Checked one by one.** The main claim of every fact was read on a page (Wikipedia for nearly all, a few on Wiktionary), and `data/trivia/sources.json` lists the page for each. The app doesn't ship that file. Some side details in the explanations are common knowledge rather than a line on that page. About 37 facts were dropped because the page didn't say so or said otherwise, among them the king of hearts' missing mustache, the Eiffel Tower's summer height as usually told, and ketchup's origin.
- **Myths are the best wrong choices:** the far side of the Moon isn't dark, lightning does strike twice. The explanation says what's true.
- **Left out:** records and counts that change, gossip, anything gruesome, health and diet, religion, politics, alcohol, gambling and weapons. A test looks for their words.
- **No open trivia set was used.** They're large, unchecked, and full of dates that go stale.

**191. One fact at the very end, after the word of the day.** About 15 seconds, so the close is still about a minute. It's added after the plan is made, so nothing else is shorter for it.
- **A missed one is asked once more,** at least three days later, and then never again. A right one never comes back. No fact has a card: the plan calls trivia practice, not something to keep.
- **"Not today"** records nothing. No fact comes on a first day, on Pause, in wind-down, after bedtime or in catch-up.
- **No "I was right"** there, since there's nothing to correct, but "Report a problem" stays.
- The plan's 3-fact warm-up burst waits for the warm-up rotation it's part of.

**192. Riddles are thought about, then rated, like an FTC card.** 120 of them: "what am I", words and letters, numbers, and "how can that be". Old ones are in the app's own words, and the rest are new.
- **Not typed.** A good riddle can have two fair answers, and marking the second one wrong is unkind. So there's a hint, then the answer, then Got it, Close or Missed. The lists of other fair answers are test data, for the blind reader's score.
- **They stay out of sessions.** Five at a time from Games and puzzles, every one once before any comes back, the ones not got first.

**193. Spelling goes by pattern: 293 words in 18 families.** Doubling, ie and ei, silent letters, -able and -ible, -ance and -ence, weak vowels and so on. Homophones are English's. Each family opens with one short idea, whose examples are never the words about to be asked.
- **Every letter counts.** Another standard spelling ("judgement") is right and says which is usual. A typed word nothing like the one asked for was misheard, so it isn't scored.

**194. Dictation uses the device's own voice, and never needs it.** The word, its sentence, the word again, as the plan has it.
- **Only a voice that's on the device,** so nothing is sent anywhere and it works offline. A browser that offers only a voice from a service counts as having none.
- **It speaks when asked:** a button, or Space. Never by itself, and it stops on Pause, on the next screen, once there's an answer, and when the app is put away.
- **The sentence with a gap and the meaning are always on screen.** With no voice, a voice that fails or never starts, or after "I can't listen now", the first letter and the number of letters show too.

**195. A spelling word's life: right the first time and it's done.** It's marked placed and never asked again. A miss makes its card, brings it back in the same session, and leaves the rest to FSRS. No time goes to words already known.

**196. Spelling takes only time nothing else has a use for.** A turn is one family's idea and up to five new words, about two minutes, at least three days after the last. It joins a session only when the finished plan leaves room for it under the session's length, whatever that is. Missed words in review come one, two or three ahead of the other subjects (at 10, 20 and 30 minutes), and more only in room they leave. Spelling never starts a catch-up or keeps one going.

A year simulated with math, English, FTC and words on, and 7 new spelling words in 10 right the first time:

| Session | Words tried | Turns | Spelling, minutes a week | Session, median and 95th percentile | Without spelling and facts |
|---|---|---|---|---|---|
| 10 minutes | 64 | 13 | 2.0 | 9.0 and 12.1 | 8.8 and 11.9 |
| 20 minutes | 293 | 67 | 6.8 | 18.5 and 23.8 | 16.8 and 22.7 |
| 30 minutes | 291 | 66 | 7.5 | 19.1 and 26.3 | 18.6 and 26.1 |

- **The others keep their pace.** At ten minutes, 106 math skills started against 102 without, 24 English skills both ways, and 293 words met against 279. The differences are chance.
- **Ten minutes has little to spare,** so most of the bank is reached from Games and puzzles there. A sitting is about eight words, missed ones first, and grades them as a session does.
- **A fact came on 364 of 365 days.** At one a day, 400 last a year.

**197. Trivia, riddles and spelling are one more group in Games and puzzles,** "Words and facts". Trivia and riddles are logged as a game's answers are, which nothing else reads, plus a mark on the fact or riddle. Since missed spelling words do come back in reviews, the list's first lines say so.

**198. No version of the fold changed, and a session with spelling or a fact is saved as version 6.** The graph and the fold's code are as they were, so FOLD_VERSION stays 11. A test folds months of a log with spelling and facts and without them, and every other subject comes out the same. An app from before version 6 refuses such a session and starts fresh, with every answer kept.
- **No rule changed.** A spelling word and the day's fact are review events (`rv`), a set's facts and riddles are attempts (`at`), and what's been seen is a mark (`mk`).
- **A set played while a session waits doesn't spoil it:** those marks are left out of what a saved session is checked against.

**199. Three files of their own, all in the offline copy:** facts 92 KB (40 KB compressed), spelling words 26 KB (12), riddles 18 KB (8). The first two are fetched when a session opens, the riddles with their first sitting. The main file grew by 5 KB compressed. Checks written apart from the banks read every item, and `scripts/daily-blind.ts` writes all the facts and the 117 riddles a list can score, without answers, for a separate reader.

**200. A reading bank of our own: 103 passages and 359 questions, all written for the app.** 60 short, 30 medium, 10 long and 3 extra long, in ten forms: explanations, history, nature, how something works, lives, arguments, letters, stories, two writers who disagree, and texts with a table. The plan had about 30% come from public-domain books; none do yet, so every one could be written around what it asks.
- **Checked against pages.** `data/reading/sources.json` lists where each true passage was read, 123 pages in all, and which 29 are made up or opinion with nothing to check. The app doesn't ship it.
- **Left out:** religion, politics, gore, illness, diets, bodies, alcohol, gambling and weapons. A test looks for their words.

**201. Every wrong choice says why it's wrong, and every right one points to its line.** The line is copied from the passage and marked in it after an answer. Eight kinds of question: main ideas, details, inference, evidence, a word in context, structure, comparing two texts, and tables. None is modeled on a particular test item.
- **Checked by code written apart from the bank:** lengths, four different choices of one shape, the line and the asked-about word really there, every quotation exact, American spelling. The right choice is the longest of the four 22% of the time and the shortest 33%.
- **What code can't check** is whether a second choice could be defended, or the answer guessed without reading. `scripts/reading-blind.ts` writes both kinds of packet for a separate reader.

**202. An in-house reading score: Flesch-Kincaid, plus how many words are rare.** Each passage has to score inside its band's range. The syllable counter was compared with a pronouncing dictionary (99.4% of running words right). The rest isn't calibrated: the bands were set by eye, "rare" means rare in this bank, and question difficulties are guesses until there are answers. By this score even the top band reads at about a sixth-grade level, so its difficulty is in ideas and questions, not in long sentences. `docs/reading.md` says so in full.

**203. Length and difficulty move one dial at a time, from the log alone.** A passage's length and band are in its id, so a day can be planned before the bank is fetched. It starts at medium, band 2.
- **Up** after 12 or more questions at 80% right: length first, then the band, then the longer reads are listed first. **Down** after 8 or more at under 60%: length first, then the band.
- **A very slow read holds length back,** with the page in view the whole time. Nothing on the screen says so, and it does nothing else.
- **Nothing repeats** until every passage of its length has been read, and then not for 60 days. "Not this one" puts a passage behind the others.

**204. Reading takes its share of English's turns: 35 to grammar's 25.** Word parts keep their turn in five. Writing isn't there, so its share goes to nobody in particular. Reading waits for English's check, and for a lesson part-way.
- **Two short passages (about three minutes) or a medium one (about five and a half),** whichever the time and the level allow. In 20 and 30 minutes, time the rest of the plan leaves free goes to reading first, then to spelling. Every other day at most.
- **Once a passage is open, all its questions are asked,** whatever the time, and nothing comes between them. Time stops only the next passage.

240 days simulated with everything on:

| Session | Passages read | Reading, minutes a week | Session, median and 95th percentile | Without reading |
|---|---|---|---|---|
| 10 minutes | 30 short | 1.4 | 8.9 and 12.2 | 8.8 and 12.1 |
| 20 minutes | 32 short, 24 medium | 4.7 | 18.8 and 23.5 | 18.7 and 24.1 |
| 30 minutes | all 60 short, all 30 medium | 9.0 | 21.2 and 28.5 | 20.5 and 27.4 |

- **The other subjects keep their pace.** Averaged over eight made-up learners at 20 minutes for 120 days: 47 math skills started both ways, 27 tricks against 28, 119 words both ways.
- **Grammar slows, as its share says it should.** Lessons started in 120 days fell from 23 to 13 at 20 minutes and from 28 to 20 at 30. At ten minutes, over 150 days, they fell from about 15 to 8, and after 240 days 22 of 33 open skills were still waiting where none had been. Turning Reading off gives that time back.

**205. Long passages stay out of sessions, for now.** "A longer read" is on Today under "If you'd like more", by the games' rule, and lists the long, extra-long and medium ones with their lengths in words. The plan has them in a long block that takes a 30-minute session; that waits until long blocks exist for writing too. Each answer is kept as it's given, and a half-read one is on top of the list.

**206. The reading screen keeps your place and never mentions time.** On a phone a longer passage and its question are two pages, a tap apart, and each stays where it was. From 900 pixels wide they're side by side. A short passage shares a page with its question.
- **Paragraph numbers show only when a question or a reason names one,** in the margin, so nothing moves. The word asked about is underlined, and after an answer the line is marked.
- **The bookmark** (the paragraph at the top) stays on the device, not in the log.

**207. Reading is practice: no cards, and no version of the fold changed.** An answer is a review event (`rv`) with no grade, and what's been read is a mark (`mk`), so no security rule changed. The graph is as it was, and FOLD_VERSION stays 11. A test folds months of a log with reading and without it, and every other subject comes out the same.
- **A session with reading in it is saved as version 7.** An app from before it refuses it and starts fresh, with every answer kept. This one carries on versions 1 to 7.

**208. A switch of its own, and a short section in Stats.** Reading needs English on. Stats shows passages read by length, and each kind of question as going well, mixed, or needing work, with nothing said about a kind until it has six answers. There's no score and no reading speed.

**209. Two files of their own, both in the offline copy:** short and medium passages 289 KB (97 KB compressed), fetched when a session opens, and the long ones 139 KB (47 KB), fetched by "A longer read". The main file grew by 8 KB compressed.

**210. A bank of 61 writing tasks, all written for the app, in thirteen kinds and five lengths.** 15 ask for a sentence or two, 18 for a short paragraph, 15 for a paragraph or two, 8 for about half a page and 5 for about a page. Kinds come back longer: a message about two more days, then a return that went wrong, then a lost charger. Each has a reader, a reason, every fact it needs, one idea with a before and an after, four to six questions, and two examples with notes.
- **Checked against pages.** `data/writing/sources.json` lists where the facts in 11 tasks were read. The other 50 are made up, or the writer's own choices, with nothing to check.
- **Left out:** religion, politics, illness, bodies, dieting, alcohol, gambling, weapons and romance, and anything that asks for private feelings or a real name. Tasks like a real message say that made-up names are fine.
- **Checked by code written apart from the bank:** every part there, both examples in range and past the page's own checks, questions with a yes or a no, American spelling. Whether an example is good, code can't say: `scripts/writing-packets.ts` writes every task out for an editor.

**211. Nothing grades a piece.** The plan has paid AI feedback for writing. This has none, needs no key or account, and promises none.
- **What code can see is said as a hint,** with the words it's about: length, a missing greeting, day or question, a very long sentence, the same opening again and again, a doubled word, a wordy phrase, a long copied run, an end with no period. The page says these are simple rules that can't tell how good a piece is.
- **A false alarm costs more than a miss,** so the rules are tested for silence on all 122 examples and on 23 good texts chosen to fool them.

**212. The feedback is the writer's own look.** Their words stand beside the questions, then come the two examples, neither called the answer. "Revise mine" keeps both versions, and "I'm done" is the other button. There's no clock. Ticks stay in the draft and go with it.
- **Examples come after a first version,** so the first version isn't a copy of them.
- **The page to write on is held to what a phone's keyboard leaves free,** and the text scrolls inside it. The browser's own spelling check is left as it is.

**213. Finished pieces and drafts have a database of their own on the device,** beside the log's. The log's database stays at version 2, untouched, so nothing has to be upgraded and an older version of the app still opens it. If the new one can't be opened, everything but writing works.
- **A draft is saved at every keystroke** and never leaves the device: not to the server, the log or a backup. If the device won't save, the page says so and keeps trying, and the words stay in memory until the app is closed, even if the page is left.
- **A piece is kept first, then the log is told.** If the app closes in between, the next launch tells it. Once it's kept its page can't be typed on, so a second try can't make a second piece or bring the draft back.
- **The app waits five seconds for it to open,** then starts without writing. Then My writing, a backup and a restore each say so, and no day plans any.

**214. On the server, each version is one document in `users/{uid}/subs`,** created once, as the rules already had it. No rule or index changed. A piece carries its title and what it asked, so it can be read after its task changes.
- **What isn't confirmed waits in an outbox,** so writing done offline or as a guest goes up later. A second send of the same piece is refused by the rules and counts as sent.
- **12,000 characters at most,** six times the longest task.
- **A backup holds finished pieces,** and restoring skips any deleted since.

**215. Deleting is a setting in the log, "gone" and the piece's id, and then a delete on the server.** Settings reach every device, whatever it was doing, so a device that was offline removes the piece when it's back, and one that sends it late has it deleted again. The question before it says all of this, and that a backup saved earlier still has the words. The log keeps only that the task was done and how many words it was.

**216. Writing takes its share of English's turns: 20, to reading's 35 and grammar's 25,** and no time to spare. It waits for English's check and for a lesson part-way, and stays out of light review, wind-down, catch-up and Pause.
- **With writing on, a turn goes to whichever has waited longest for its share.** Counting two weeks of turns, as before, was too coarse for three: at ten minutes there are two or three in that time, and one of the three went without for months. With writing off, days are planned as they were.
- **A short paragraph needs eight minutes,** so ten-minute sessions only have a sentence or two.

150 days simulated with everything on, averaged over eight made-up learners:

| Session | Pieces: short, paragraph | Writing, minutes a week | Session, median and 95th percentile | Without writing | Days with reading, with and without | Grammar lessons started, with and without |
|---|---|---|---|---|---|---|
| 10 minutes | 4, 0 | 0.8 | 8.9 and 12.0 | 8.8 and 11.9 | 7 and 10 | 6 and 8 |
| 20 minutes | 5, 4 | 2.4 | 18.3 and 23.2 | 18.0 and 23.2 | 20 and 25 | 11 and 16 |
| 30 minutes | 3, 11 | 5.0 | 20.7 and 29.3 | 20.5 and 28.9 | 44 and 47 | 18 and 25 |

- **Math and the tricks keep their pace:** 57 math skills started against 58 at 20 minutes, and 32 tricks against 31. At ten minutes, 135 words were met against 140, and three cards were left over on a usual day against two. That may be chance.
- **Reading and grammar give up the turns.** Turning Writing off gives them back.

**217. One new piece a day, wherever it's written, and length goes up by count alone.** After three pieces of a length the next is suggested. It says nothing about how good they were. A draft comes back first; "Not this one" puts a task behind the others; none repeats until every one of its length is written, and then not for 90 days. "Write something" on Today opens any length.

**218. No version of the fold changed, and a session with writing in it is saved as version 8.** Writing leaves marks (`mk`) in the log and no answers, cards or estimate, so FOLD_VERSION stays 11. A test folds months of a log with writing and without it, and every other subject comes out the same. An app from before version 8 refuses such a session and starts fresh, with every answer kept.

**219. A switch of its own under English, three plain lines in Stats, and two files in the offline copy.** Stats says how many pieces are kept, the words in them, and the kinds tried. The short tasks are 65 KB (23 KB compressed), fetched when a session opens, and the longer ones 104 KB (37 KB), fetched by "Write something". The main file grew by 14 KB compressed.

## Math: lines, functions and systems

**220. Strands 8 and 9, and what was left of 5 and 7: 30 more skills.** With them, 149 of the map's 342 are on, and strands 5, 7, 8 and 9 are whole.
- **On:** functions, slope, lines in every form, domain and range, piecewise and absolute-value graphs (strand 8, 15 skills); systems by graphing, substitution and elimination, systems of inequalities, three unknowns, and a line with a parabola (strand 9, 8); expressions from words, inequalities and equation stories (5.01, 5.09, 5.10); compound and absolute-value inequalities, linear models, and number, age and coin problems (7.06, 7.08, 7.09, 7.10).
- **Six are stories,** 193 frames in all, 31 to 36 a skill. Two of them (5.01 and 7.09) can ask for an expression or an equation in place of a number.
- Three long titles are shorter, to fit a phone.

**221. The edges among the 119 live skills stay as they are.** With strands 8 and 9 in the graph, some links that skipped over them would have gone round through them and come out weaker, which would change the credit earlier answers gave. `data/math/live-edges.json` keeps them, as `first-edges.json` did for the first 37 (decision 126). New skills link in as the map says. FOLD_VERSION goes to 12. A test folds months of answers from before with the old graph and the new: every card, mark and estimate comes out the same, and only credit waiting for a new skill is added. The session snapshot keeps version 8, since its shape didn't change.

**222. Graphs are drawn from data, and their words are enough to answer from.** A coordinate plane can now hold lines, shaded sides, pieces with filled and open ends, arrows and a parabola, and there's a two-row table.
- **Only grid points are asked for.** Everything read off a graph sits where two grid lines meet, and two lines are never close to parallel, so where they cross is plain.
- **The words give places, not answers.** A line is a few grid points it goes through, each counted in squares from the origin. Slope, equation, domain and range still have to be worked out. Where two lines cross isn't said. The place is in both lines' lists, so someone listening finds it by comparing them, as someone looking finds it by eye.
- **What goes on is said to.** A piece or a curve that leaves the picture has an arrow, and its words say it goes on past the edge.

**223. To answer with a graph, pick one of four.** Tapping points to place a line was the other way. It asks for precise taps on a small screen, needs a second way in for keys and screen readers, and takes longer to do than to think about. Four graphs are quick on a phone, and each wrong one can be a real slip: rise over run upside down, the slope's sign lost, the wrong side shaded, a dashed edge where a solid one belongs. The line under a miss says which it was.
- **Only the hardest tier has them,** never the check, because one guess in four is right.
- **Each graph is a button,** named "Graph A" to "Graph D", with its words as the description. Keys 1 to 4 pick one, and focus goes to Check.
- **No two draw the same picture.** The first set had the same two lines in another order as two of the choices. The verifier now compares what each graph draws, whatever order its lines are in.
- **Marking a point stays** for questions about a place, as in decision 122: a y-intercept, a vertex, where two lines cross.

**224. A line is right in any form the question allows.** y = 2x + 3, y = 3 + 2x and 2x − y = −3 are one line. When a form is being taught the question names it, and a right line in another form gets "Right value. Now …" and another go. Standard form takes any multiple without fractions, with either sign, and the question says "with no fractions", not "whole numbers", which leaves negatives in doubt. Point-slope form takes any point on the line.
- **Systems** take (x, y), and have "No solution" and "Every point on the line" as buttons whether or not they're needed. Where one of those can be the answer, every question of the kind says so.
- **An upright line's slope** is "Undefined", and "none" or "no slope" counts as the same.
- **Inequalities** are right when they hold for the same numbers. −2 < x ≤ 5 can be typed from either end, and two rays with "or" in either order.
- **What's being taught is never let off:** a flipped sign, < for ≤, swapped coordinates, or one letter of two is wrong, and has a note of its own.

**225. The second way to every answer works from points.** The checkers read the printed question and the picture's words, and share no code with the makers. A line is tested on the points it has to go through, an inequality at places on and around its edges, a system by putting the answer back in, and a graph to pick by testing all four against the rule. 10,000 seeds a tier agree for every skill.

**226. The new makers load with the stories.** They are 110 KB (35 compressed) in a file of their own, fetched when a session opens and kept for offline use. The stories’ file is 267 KB (75 compressed), from 176 (49). The main file grew by 32 KB (11 compressed), which holds what the planner and the answer checker need from the start.

**227. The check stays as long as it was.** It asks at most 27 counted questions of the bigger map. Someone checked before is asked about strands 8 and 9 alone: 2 to 15 questions in simulation, in one or two parts. The new skills in strands 5 and 7 go straight to lessons, which open with two questions when there's a chance they're known.

**228. No lesson is planned for more than eight minutes.** Three equations in three unknowns take over two minutes each at the top tier, and their lesson would have been planned at almost 14, in a ten-minute day. Eight leaves room for a clean climb, with the examples of decision 230. A lesson that needs more goes on another day, as any that runs out of time does. Simulated until every skill is placed or taught, with every seventh day off and breaks of two weeks and one:

| Minutes a day | Missing at the start | Minutes planned, average and most | Minutes taken, average and most | Reviews left over, most | Whole map done, day |
|---|---|---|---|---|---|
| 10 | 3% | 9.0 and 10 | 9.5 and 15.2 | 1 | 276 |
| 10, with FTC | 60% | 9.6 and 12 | 8.8 and 13.7 | 8 | 567 |
| 20, with FTC | 25% | 16.3 and 20 | 14.0 and 24.3 | 0 | 442 |
| 30 | all of it | 10.3 and 21 | 11.6 and 23.2 | 0 | 441 |

The longest days are ones where a lesson took longer than usual, and are inside the limit tests held before. A math lesson that goes past its planned time now takes it from the mental-math practice after it, not from the day. So does a math review or practice that ends more than a minute and a half late, as when a two-minute problem is missed and comes back up to three times: over 12 made-up learners and 480 days each, the longest 10-minute day went from 18 minutes to 16.

**The other subjects keep their pace.** Sixteen made-up learners with every subject on, for 120 days at each length, before and after: the usual session is within half a minute of what it was, and words, word parts, grammar, reading, FTC and tricks come as often. Math starts as many new skills as before, so the whole map takes longer. The tests that compare a subject on and off now take more learners together where one or two decided it, with the same limits.

**229. Problems can be tried by someone who hasn't seen the answers.** `scripts/math-packet.ts` writes problems from any skills, with each picture in the words a screen reader gets, and the key in another file (`docs/math-generators.md`).

**230. In the new lessons, no kind of problem is asked before a worked example of it.** Someone solving a set blind noticed that most lessons showed the easiest kind and then asked harder ones: an example with y already alone, then a system where nothing is. The app did the same: its explanation and both examples were from tier 1.
- **Each of the 30 skills names its kinds,** two to eight of them, at the tier where each first comes. The explanation shows the first. The examples after it are the other kinds tier 1 can ask, two at most.
- **The climb brings in the rest.** When it draws a kind the lesson hasn't shown, that problem becomes the example. Its steps are all there but the last line, whose first words stay ("Divide both sides by 5:"). The next problem is one like it. After an answer in words, such as "no solution", it's any kind shown so far, or the example would give it away.
- **An example counts for nothing** in the climb, and can end a lesson only the way any run of misses does. A clean lesson has two to five of them, planned for in its time. With no time left for one, the lesson keeps to kinds it has shown.
- **Only inside a lesson.** Reviews and practice can bring a kind a short, clean lesson never drew. A miss there shows the working, and brings a twin.
- **The 119 skills live before this keep their lessons** as they are, two examples from tier 1.

**231. On a phone, a question with a picture keeps its keypad at the bottom of the screen.** A coordinate plane and the algebra keys together are taller than a small phone, so the keys were under the fold, with only Check in reach. Now the keypad stays over the page, right above Check, while the picture and the answer scroll above it, and typing brings the answer into view with the whole picture, wherever the page was scrolled to. On a 320 by 568 screen the keys are 44 px and the whole picture, the answer, the keys and Check fit at once, with 12 px to spare at the tightest. There a question of two lines or more scrolls off the top while its answer is typed. On a 390 by 844 screen the question fits too. Once it's answered, the keypad goes back under the page and the working has the screen. It isn't done on a screen under 540 px tall, such as a phone on its side, where the keys would cover everything, nor on a wide one, where they sit beside the question.

**232. Geometry is on: 33 skills, 182 in all.** Density and models (17.17), triangles and four-sided shapes (strand 18), moves and coordinates (19), and trigonometry in triangles with circles (20). Two titles were shortened to fit a phone's list: "Triangle proportions and midsegments" and "Area from two sides and an angle".
- **The edges among the 149 skills already live stay as they were,** kept in `data/math/live-edges.json`, with the older sets beside it, as in decision 221. `FOLD_VERSION` goes to 13 because the graph grew. Tests fold the same logs with the graph of 37, 119 and 149 skills, and get the same marks, cards and history as before. The session snapshot keeps its shape, so its version stays 8.
- **Written by hand, later:** proofs, constructions, definitions and explaining a rule (17.01, 17.11, 17.15, 18.06, 18.08, 18.14, 18.16 and 18.17). Code could ask which reason comes next in one of a few proofs, but someone would soon know the proofs, not how to prove. They stay off until each has items of its own.

**233. Figures are drawn to scale, from named places.** A maker says where A, B and C are, which sides and angles have labels, and which are marked equal, square or parallel. The picture comes from that, so a 40° angle measures 40°, and no question needs "not to scale". Tests measure the drawings.
- **Marks are the usual ones:** ticks for equal sides, arcs for equal angles, a square corner for 90°, arrows for parallel lines. Circles have chords, tangents, radii and labels on their arcs. Most figures are turned or flipped at random, so a right angle isn't always at the bottom left. What's inside a circle keeps its label in there, so it can't be taken for an arc's.
- **Labels never touch a line or each other,** and each is clearly nearer its own corner, side or arc than any other (decision 242). A figure that comes out crowded is made again with other numbers.
- **The words say what's marked, not what follows from it.** "Side AB and side AC have the same mark" is there, and "so angles B and C are equal" isn't. A problem can be solved from its words alone, and the checkers do that. So the words also say what an eye would see at once, like which side of a chord a point is on.
- **A figure drawn to scale could be measured by eye.** Nobody can tell 5√2 from 7 that way on a phone, and an angle that looks like 60° still has to be worked out from the marks.

**234. Exact means exact, and the question says so.** A root is asked for "in simplest radical form" and a circle's part "in terms of π". 8.66 for 5√3 is about the right size but isn't what's being taught, so it isn't scored: a line asks for it exactly, with the root or the π left in. √75 gets the usual line about the square still inside.

**235. Rounding is judged kindly, and the idea isn't.** Every answer to round says to what place. One typed with digits to spare gets "Right so far. Now round it as the question asks." One step off in the last place gets a line about rounding once, at the end. Neither is scored. Two steps off is a wrong answer.
- **Trig values come with the question.** It gives the sine, the cosine and the tangent of the angle, to three places, so that being given one doesn't say which to use. A calculator's own values round to the same answer: problems where they wouldn't, or that sit close to where rounding turns, aren't asked.
- **Finding an angle** starts from a short table. Later ones say "Use a calculator." and to the nearest degree, because there's no fair way to do them without one.
- **Special angles need nothing.** 30°, 45° and 60° are asked for exactly, as a fraction or with a root.

**236. A move is answered by coordinates, a mark on the grid, or one of four pictures.** Coordinates are typed for most. Marking is for the easiest tier, and four pictures for the hardest, as in decision 223.
- **Every convention is in the question.** A turn has its center, and says clockwise or counterclockwise unless it's a half turn. A dilation has its center and scale factor. The point asked about is never a corner that's already on the picture. Dividing a segment says from which end. A count of lines of symmetry says to answer 0 for none, and "which rule" names "none" whenever it's among the choices, right or not.
- **The original is dashed and its image solid.** Shapes are lopsided enough that a slide, a flip and a turn never land in the same place.
- **A wrong picture is a real slip:** the other way round, the wrong mirror, the right move from the wrong center. The verifier compares what's drawn, so no two are the same.

**237. Circles and parabolas are typed as equations.** A circle is wanted as (x − h)² + (y − k)² = r², with its two squares in either order, and 25 or 5² on the right. The same circle written another way gets "Right circle. Now write it as…" and another go. A parabola from its focus and directrix is right in any form.

**238. Two more story skills, with 86 frames.** 40 on density and models (17.17), such as soil, stone, ice, orchards and the water in a pool, and 46 on angles of elevation and depression (20.05), such as a kite, a crane, a ramp, a buoy seen from a cliff and a kayak seen from a bridge. The question says whether to count from eye level or the ground wherever that matters, and each density comes with its unit. Numbers stay in a range someone could meet.

**239. The second way to every answer.** The checkers read the printed question and the picture's words, and share no code with the makers. Lengths and angles are tried until a triangle fits, places are put on a circle and the angles there measured, moves are done with their own formulas or found by trying every one, and circles and parabolas are tested by measuring from their centers and focuses. Trigonometry uses a computer's sines, not the table in the question. 10,000 seeds a tier were run for every skill before this went in. The runs in the test suite are shorter for strands 18 to 20 (3,000 a tier, and 1,500 for strand 20), since making one of these problems means drawing it.

**240. Geometry loads with a session, like the lines before it.** Its makers, pictures and lessons are 219 KB (68 compressed) in a file of their own, fetched when a session opens and kept for offline use. The stories' file is 302 KB (86 compressed), from 269 (76). The main file grew by 13 KB (4 compressed), for what the planner needs from the start.

**241. A check of a few new strands is shorter, and the day keeps its length.** Someone checked before is asked about strands 18 to 20 alone. A check of part of the map now stops after nine counted questions for every 18 skills, so that one is two parts at most, and one part was enough for half of the simulated learners. The first check is still 27 at most. It places as many skills as when there were 149, which leaves more of them open; those open their lesson with two questions of their own.

Simulated as in decision 228, three learners a row, taken together:

| Minutes a day | Missing at the start | Minutes planned, average and most | Minutes taken, average and most | Reviews left over, most | Whole map done, day |
|---|---|---|---|---|---|
| 10 | 3% | 8.5 and 10 | 8.8 and 14.0 | 1 | 226 to over 400 |
| 10, with FTC | 60% | 9.5 and 13 | 8.7 and 17.0 | 11 | 676 to 684 |
| 20, with FTC | 25% | 16.7 and 20 | 14.5 and 26.4 | 3 | 487 to 523 |
| 30 | all of it | 12.8 and 21 | 14.3 and 29.9 | 0 | 506 to 579 |

The longest days are ones where a lesson took longer than usual. Over eight 10-minute learners and 560 days each, one day in a hundred went past 12.6 minutes and the longest was 15.4. With every subject on, ten learners for 120 days at each length did as much of each as before, in sessions of the same length.

**Two other things came up.** Math draws the day differently now, and that showed an English lesson that could ask the same sentence twice, once an easy or hard tier's ten were used up. It now goes on with the middle tier's. And a few tests that rested on one made-up learner take several together.

**242. In a figure, a label belongs to what it's nearest.** Someone who looked at 349 drawings found sizes of angles that sat as close to the next corner, side lengths that could be another side's, and arcs that ran on into each other. Now the drawing knows what each label is for. One that isn't clearly nearer to its own corner or line than to another counts as crowded, the same as one that touches a line, and the figure is made again. Over 1,000 seeds a tier for every geometry skill, none is left like that.
- **Two equal angles side by side** have a gap between their arcs and a tick across each.
- **A length from the center to a point outside the circle** is measured off to the side, since a label by the line reads as the part inside or the part outside.
- **No corner is called X when a side or an angle is marked with an x.**
- **Grid lines are a little stronger,** light and dark, for every grid in the app, so that squares can be counted. They have a color of their own (`--grid`). Circles are drawn from shorter pieces, so they look round.

**243. An example is never the problem after it.** Someone solving geometry blind found examples whose numbers came back with new letters, and kinds of problem with no example like them.
- **Kinds were split** where following the example wasn't enough: HL, triangles that share a side or cross, a missing side that needs a fraction, slanted mirrors, a turn of 270°, circles written out where the radius is asked for, parabolas that open down, areas with one slanted side or two, and angles from arcs. A lesson shows an example of a kind only when it comes up, and keeps the same limit on its time.
- **A problem with the same numbers waits.** Each geometry skill can say when two of its problems are the same but for the letters. The second isn't asked in that session while another is in reach. The 149 skills live before geometry don't have this, and ask what they did.
- **An example with only one possible answer** ("HL") is followed by any kind shown so far, as after "no solution" (decision 230).
- **A number that isn't needed is named** in a story's working before the first step.
- **A point with a half in it** can be typed as a fraction or a decimal, and the question says so.

**244. What ten minutes with everything on costs the other subjects.** 24 made-up learners, eight months each, with math, English, FTC and words on: spelling and the day's fact leave 5.0 reviews a day for the next one, against 3.4 without, and 188 words met against 197. It was much the same before geometry (4.4 against 3.0, and 193 against 199). The pile doesn't grow: the last two months leave as many as the second and third. One learner's luck moves these by more than spelling does, so the tests on three learners allow for that, and check that the pile stays level.

**245. Statistics and probability are on: 21 skills, 203 in all.** Shape and spread, two-way tables, scatter plots, lines of fit and the normal curve (22.07 to 22.10 and 22.14), and all 16 of strand 23, from simple probability to Pascal's triangle. One title was shortened to fit a phone's list: "Experimental and theoretical chance".
- **The edges among the 182 skills already live stay as they were,** kept in `data/math/live-edges.json` with the older sets beside it. `FOLD_VERSION` goes to 14 because the graph grew, and logs folded with the older graphs come out the same. A saved session keeps its shape, so its version stays 8.
- **Written by hand, later:** 22.11, 22.12, 22.13 and 22.16 (cause and correlation, sampling, studies, judging a claim). **22.15, margins of error, waits with them.** Code could ask for the arithmetic, but it only means something once random sampling (22.12) has been taught.

**246. Its makers, pictures and lessons load with a session,** like geometry's: 158 KB (50 compressed) in a file of their own. The stories' file is 347 KB (99 compressed), from 303 (86), and the main file grew by 7 KB (2 compressed).

**247. A question about chance says everything it takes for granted.** Fair, picked at random, put back or not, whether order matters, "at least", "or both", independent. That takes a sentence or two, so these questions are laid out the way stories are, the situation first and then the question, and can be as long (280 characters). Each one names the form of its answer: a fraction in lowest terms, a decimal, a percent, or a whole percent.
- **0 and 1 are answers only where the question asks for "a decimal from 0 to 1".** On a fraction keypad, an answer that isn't a fraction would be a hint to doubt it.
- **P(n, k) and C(n, k) are explained in the question** every time, since books write them in different ways. "!" is allowed in math only after a number.
- **"By the usual rule"** goes before which center and spread suit some data, since it's a custom and not a fact. For the normal curve the question says to use 68%, 95% and 99.7%.
- **"Actual minus predicted" is in every question about a residual.**

**248. Eight new pictures:** scatter plots, two-way tables, tree diagrams, bell curves, Venn diagrams, spinners, a shape inside a shape and rows of Pascal's triangle. They're drawn to scale from their data, and their words give the data without naming the pattern in it ("the dots, by how many squares across and up", never "the dots climb"). A label that has no clear place means other numbers, as in decision 242. A cloud of dots drawn to have no pattern is turned down if it happens to bend, as a few in ten thousand did.

**249. No betting and no illness.** Expected value is about points at a school fair, deliveries, repairs and warranties, seeds and visitors to a park. Bayes is about spam filters, two machines, metal detectors, forecasts, a lost-and-found and an app that names bird calls. Both are story skills, with 38 and 39 frames.

**250. The checkers list what the makers multiply.** Marbles, cards, dice and flips are gone through one by one and counted; codes and line-ups are built a place at a time; larger choices come from adding up Pascal's rule; a run of tries is worked out one try after another. For the two story skills, an average is one result plus a share of the gap, and a sign is weighed by how many of the other kind go with each real one. 10,000 seeds a tier agree for each of the 21.

**251. A strand that waits doesn't wait for a skill that's waiting for it.** Someone who stays in an early class gets geometry last, once everything nearer is placed or taught (decision 241). Geometric probability is nearer, but it's built on areas, which are geometry. So each waited for the other, and 47 skills never came, for all of 20 made-up learners. Now a skill that can't be taught until a later strand is open doesn't hold that strand back. The same 20 finish the whole map, in 505 to 603 days.

**252. What 21 more skills cost the days.** Twenty made-up learners of each sort, before and after:

| Minutes a day | Missing at the start | Whole map done, middle learner, before | After |
|---|---|---|---|
| 10 | 3% | day 330 | day 343 |
| 10, with FTC | 60% | day 675 | day 744 |
| 20, with FTC | 25% | day 527 | day 579 |
| 30 | all | day 498 | day 569 |

- **The days themselves are no longer and leave no more over.** With every subject on at ten minutes, one day in twenty takes over 12.1 minutes, as before (21 learners). English leaves math 0.78 of its pace at ten minutes, against 0.76 before (120 learners). Writing leaves 0.64 of the grammar lessons at twenty, against 0.63 (24 learners).
- **Someone who knows it all takes longer to be through:** the middle one of 20 on day 115, from day 85. The first check still asks 27 questions at most, and it leaves 53% of the map open, from 49%, since strand 23 is wide and an answer there says little about the rest of it. Most of what's left is placed by two questions.
- **The simulations that failed were one learner's luck,** apart from decision 251. The ones on a whole map run as many more days as there are more skills. The others now take five to ten learners together. No limit on a day's length, its leftovers or a subject's share was raised.

**253. What a fresh read of strands 22 and 23 changed.** All 105 blind answers matched the key, so these are about sense and wording.
- **The situation has to make sense, not only the sum.** Rain and traffic make lateness likelier, wind keeps an outdoor pool closed, most seeds sprout, clocks chime every 15, 30 or 60 minutes, and a line of fit starts above 0 only for things that can.
- **Nothing is staked.** Paying points to spin and winning some back was a bet, so that story is now about how much a truck has to bring to keep a store supplied. Losing points for a wrong guess stays: it's how some tests are marked.
- **No two stories in a skill are the same one retold.** Eleven were replaced, one at least in each near pair.
- **Said outright:** "one head", not "one heads"; "exactly one of the three rolls is a 5 or a 6"; that boxes and jars are different; that only which stickers are used matters; what "normal", "expected value" and "base rate" mean; and that a link doesn't show a cause.
- **Pictures:** in words, a dot is "2 across and 3 up" and a missing number is "marked ?". A spinner has a pointer, resting on the line at its top so it's in no part. A bell curve's guide lines are dashed in the text's color, so they show in the dark.
- **One day in thousands runs long.** Among 16 made-up learners of 840 days each, one ten-minute day took 18.8 minutes: nine problems in a lesson on expected value, and three asked again at the end. The tests used to allow eight minutes over and no more on any day. Now one day in a run can pass that, and none can pass ten.

## Java

**254. A first part of Java, as a page of its own:** 50 skills in 11 units, from making a variable to a small state machine for a robot. It's opened from Today under "If you'd like more", by the same rule as the games: after a first session, and not in wind-down or after bedtime. It isn't in the daily session, so planning, session lengths and simulations stay as they were, and there's no new setting.

**255. The device judges Java with a reader of our own, not CheerpJ.** The plan has CheerpJ run a real compiler in the browser. That's still the way to whole programs later. For a line at a time it's the wrong size:
- **It can't work offline.** Its license has the runtime loaded from its own server, and this app has to work with no network.
- **It's slow to start on what the lessons are for.** A first run took 8.5 to 13.8 seconds on a Mac, and a phone hasn't been measured. Ours judges a line at once.
- **A compiler's messages are written for people who already know Java.** Ours name the line, the input, what was wanted and what happened.
- The cost is that ours knows only part of Java. Where it doesn't know something it says so and never counts the try, and real Java checks it (decision 256).

**256. Real Java checks everything the page can show.** Every example, every key and thousands of slips are compiled by Java 8's rules and run, and both have to accept, print and stop the same. The last runs, on six seeds with 25,000 slips each, took in about 28,900 programs apiece and found no difference. Four of those seeds were new ones, after the fixes the earlier ones led to. The differences that are known and left are in `docs/java.md`. The check uses a JDK already on GitHub's machines, and wants 19 or later, because older ones print a few numbers differently from today's.

**257. Skills are `cs.java.*`, and `FOLD_VERSION` stays 14.** The engine already had a place for coding skills, at 0.90 retention, so no log folds differently. Answers use the same events as every subject and sync the same way. A half-done lesson stays on its device.

**258. Tries, slips and grades.** The first slip in a question is said and let go, and later ones count, so typing at random isn't free. Two misses, or "Show me", show an answer. A due skill is graded Good, Hard (a second try or a hint) or Again. A whole lesson sends one grade: Good if at most two of its problems were missed and a line was written unaided, and Again otherwise, so a lesson that went badly is back the next day.
- **A skill passed by "I know this" gets a card too,** unlike a placed math skill. Reviews are the point of this page, and the learner said the trouble is recall.
- **Known isn't permanent.** A shown answer puts a skill back to learning.

**259. No lesson is locked.** The page offers the next one, and any other opens from the list. A lesson that was begun is offered before a new one.

**260. Answers here don't end a paused session or count as a day studied,** like the games and longer reads. They do add to the day's minutes in Stats, as those do. One thing still differs: "I was right" or a report on any answer outside a session makes a paused session start over, as it already did for longer reads.

**261. The FTC lessons use a made-up robot written in Java,** so the app and real Java run the same text. It keeps names and signatures from the FTC SDK's documentation, and copies none of its code.

**262. A row of signs above the keyboard, on touch screens only.** It has the ones a phone hides, and * / % _ besides, since the arithmetic lessons need them. Code is in the device's own fixed-width font, so there's no new font to load. Long lines wrap under themselves, because sideways scrolling and typing fight each other on a phone.

**263. The unit tests run in three jobs side by side in CI,** a third of the files each. The lints, the build and the check against real Java stay in the build job. Every test still runs once.

**264. Left out of this part of Java:** `try` and `catch`, lambdas, maps, encoders and run modes, the IMU, sensors and cameras, a season's own unit, whole programs, and hardware beyond motors and servos. Nothing here comes from the private course.

**265. After three people went over the Java page, a wrong form or another type stopped counting.** What works and isn't what was asked for gets a verdict of its own: said, never counted. Leaving out the `{` at a line's end is a slip. Real Java outside the reader is looked up before near names are suggested, so it's never said not to exist. The last runs against real Java, 12,812 programs on seed 1 and 31,875 on a new one, found no difference.

**266. Every key's signs are turned in a test.** An outside check found wrong answers taken where the inputs missed a boundary, so now each key is tried with `<` for `<=`, `&&` for `||` and `+` for `-`, and the judge has to say no unless it comes to the same on many more inputs. The 4,725 answers that check typed were carried over to the changed questions, and 2,859 of them are kept with their verdicts.

**267. One answer checked twice is one try, whatever pressed it.** A sitting remembers the last answer it judged. Buttons at the end of a sitting ignore the second half of a double tap. The cost: someone who retypes the very same wrong line gets no new answer, only the old one.

**268. Practice that isn't due can bring a review sooner, and never later.** An answer that had to be shown sends Again, once a day; a right one still sends nothing, since early reviews would push the next one off for little. "I know this" passed on the day of a miss sends Good, as a retry does. Neither needed a change to how logs fold.

**269. "I was right" can't turn a bad lesson into a good one.** The mark regrades the answer it's on, and a lesson's last answer carries the whole lesson's grade. There the answer is logged as right and the mark as a report, so the question is fixed, the grade stays, and it still shows among the answers to look at.

**270. Everything in the Java lessons is explained before it's used, and a test says where.** Robot code that ran a lift or an arm with nothing to stop it runs an intake or a roller now, since the real thing could break or hurt someone. Imports are mentioned once and never asked for.

## Spanish

**271. Spanish gets a page of its own, as Java did,** with 56 skills in 12 units, opened from Today and outside the daily session. It's sentences from the first lesson: every line is said, put in order, filled in or fixed. How it works is in `docs/spanish.md`. The language deep dives in the plan (listening, speaking, reading, AP, Italian) still stand.

**272. The two pages share one engine.** What's next, sittings, tries, grades, saving and the screens around a question are in `src/subjects/lessons/` and `src/ui/lessons/`, and each page hands them its own questions. Java's tests ran unchanged over it, and 5,592 of its problems came out the same as before. The shared styles keep their `jv-` names, since renaming them would have touched every line of Java's.

**273. Skills are `es.g.*`, and `FOLD_VERSION` stays 14.** The engine already had a place for Spanish grammar, at 0.90 retention, so no log folds differently. A half-done lesson is kept on its device, apart from Java's.

**274. The conjugator is the app's own, checked against forms written by hand first.** 78 verbs, 2,573 forms, were written and committed before it, and all agreed at the first run. The Real Academia Española's published models were then looked at for 48 verbs, 672 forms, with no difference. Nothing is copied from there or from any word list.

**275. One try, where Java gives two.** With the mistake marked, a second try at the same sentence is copying. A miss shows both sentences, what differs and why, and another question like it comes at the end.

**276. An answer the page doesn't know isn't called wrong.** No list of right sentences is ever complete. The first one in a question costs nothing, shows one way to say it, and has "I was right" beside it. Right after seeing that counts as helped, so Hard. A second one is a miss.

**277. A missing accent is right, with a note, unless it makes another word.** `Hablo` for `habló` is a miss, and so is `que` for `qué`. In the lesson about accents and in a sentence to fix, every accent counts. `ñ` always does.

**278. A miss that got the point is Hard, not Again.** The card is for the skill, so a wrong article in a sentence with the right preterite shouldn't bring the preterite back tomorrow.

**279. `Vosotros`, `vos`, and what's right but not what the lesson is after are said and never counted,** as Java does with another form that works. The page teaches Latin American Spanish, with Mexico's and the United States' words where they differ, and takes the others.

**280. "You" is one friend unless the question says otherwise,** and the screen says so each time, since English can't.

**281. Accents come from the keyboard anyone has:** a then ', n then ~, u then :, and a row of letters on touch screens. The first works everywhere, not only on a Mac.

**282. "Word by word" is one button under an example,** not a press on each word. Words in a sentence are too small and too close to be pressed on a phone.

**283. "Hear it" uses only voices on the device,** and only once a question is over. A voice from the network would send what's on the screen elsewhere, and wouldn't work offline.

**284. Code words in Java's questions and ideas are in the code font now,** marked by backticks that the judge, the log and the word count never see.

**285. Only its writer has read the Spanish so far.** Every way each line allows was listed and read, and tests hold the verbs and the words to what the page knows, but no second reader has gone over it. `scripts/spanish-blind.ts` makes the packets for one.

**286. After four readers went over Spanish, only a mistake the page can name is wrong.** A reader solved 168 questions and marked 2,263 answers, and the judge had called 189 good ones wrong. Now a miss needs one mistake named for sure, with the rest a right answer. This replaces 276.

**287. One the page doesn't know is asked about: "Did you say the same thing?"** It shows a model with what differs marked, and two buttons. Yes is right with help, so never better than Hard in a review. No is a miss. The page never counts one by itself, however many there are, and nothing can be typed until it's answered, since the model would be there to copy.

**288. "I know this" shows no model.** What may be right there is set aside, logs nothing, and another question comes in its place. Three can be set aside, and a fourth ends the check with nothing against the skill, so it can't go on forever and can't be passed that way.

**289. Order is judged by pieces.** Each right answer is cut into what can move (a time, a place, a clause, a subject after its verb) and what can't. An order made of the same pieces is right. Any other order of the right words may be right, except where a pronoun, `no`, `hace` or a color is plainly in the wrong place.

**290. Spelled as it sounds is right, with how it's written,** where it isn't another word: `vuena`, `caye`, `iciste`. In the lessons on spelling, on `hay` and on “have done” it's a miss, since that's what they teach. `Futbol` gets no note: Mexico writes it so.

**291. The answer to someone called `usted` is right, and it's said.** English has one "you". Where the question names a friend or a stranger, the other one is said and not counted.

**292. A choice's event carries the chance of a guess** in Spanish, `c`, as in every other subject. Java's events stay as they were, so nothing already logged reads differently.

**293. An irregular verb the conjugator doesn't know stops the build.** It had made `preves` and `interveno`. Verbs whose stems could change are on a list, with the regular ones among them checked.

**294. A word's meaning comes from its sentence.** `Sal temprano` showed "salt" and Puerto Rico showed "rich". The glossary tells a verb from a noun by the words beside it, and leaves names out.

**295. Two marks a reader gave are argued with, and kept to the page's rule.** `Saque muchas fotos` for `saqué` is a miss: without its accent it's a command, as `tome` is, which they marked wrong. A question word with no accent (`¿Que hiciste?`) is right with a note outside the accents lesson: they marked it both ways.

**296. A polite request is right wherever one is asked for.** `¿Me traerías mi chamarra?` had been a miss for `traes`. A request is compared in its plain form now, so the conditional and `poder` both do. Where the lesson is on the form it asks with (a command, `puedes`, the conditional), and in a gap, it's said to be right and isn't counted.

**297. `¿Puedo tener…?` for “can I have” isn't counted, and says why:** people understand it, and it copies English. It had been called "right too".

**298. Two readers disagree on two sentences.** `Mi hermano está más alto que yo` is right to one and wrong to the other, so it's said to be right and isn't counted. `Me alegra de que` was right to one. The other, and the page, say `me alegra que` or `me alegro de que`.

## Money, Clear thinking, How computers work

**299. Three subjects get a page each, as Java and Spanish did, and one quiet list opens all five.** Money (24 skills), Clear thinking (23) and How computers work (24). Today's "If you'd like more" has "Lessons" where it had Java and Spanish, so the row is one shorter, not three longer. The list has a line on each subject and what's next in it. `/java` and `/spanish` open as before, and it's all offered on the same rule as they were: after a first session, and not at bedtime.

**300. One kit for the three.** Their questions are of the same kinds, so how one is written, made, judged and drawn is shared (`src/gen/plain/`, `src/subjects/plain/`, `src/ui/plain/`), on top of the page Java and Spanish share. A fourth subject like them is only its content. Java's and Spanish's own judges are untouched. The shared page learned three small things: a lesson can go well with more than one kind of question, a kind can have one try or two, and an answer can say its own step for the log.

**301. The engine isn't touched, and `FOLD_VERSION` stays 14.** Its list of subjects already had a place for `logic.` and `cs.`, so those come back at 0.90 retention. It has none for `mo.`, so Money comes back at 0.85, as words and facts do: a little further apart. Adding it to the list would have changed how logs fold for one small gain.

**302. How sure is kept as the step of the answer's own event:** 11 for 50%, up to 16 for 99%. The fold already counts right and wrong by step, so nothing new goes in the log. The page says how often they were right only once a group has 20 answers, in one plain line, with groups of two steps (50 and 60, 70 and 80, 90 and 99) so that 20 comes within reach.

**303. Every yearly number of Money is in one dated file, `src/gen/money/year.ts`,** with the page it's from, and the page says "for 2026". The table of brackets is typed a second time in the checker, so one slip of the finger shows.

**304. "No tax on tips" is taught as what it is.** For 2025 through 2028 up to $25,000 of tips can be deducted, and Social Security and Medicare still come off. So the lesson says tips are income and have to be reported, and doesn't say that they're taxed like pay.

**305. A chart can start above zero.** The diagrams' bars and trend lines take a `base`, for the lessons on charts that mislead. What a screen reader hears says where the side starts. No other chart uses it.

**306. Every made question is worked out twice.** Its checker sees only what's printed and goes another way: in cents, by counting up, by running a second CPU. 400 of each, at every run of the tests.

**307. One of four is the last resort:** 8 of the 173 ways to ask in Money, 6 of 174 in How computers work and 33 of 259 in Clear thinking, which has few answers to type. A lint holds the choices to a length, a voice, and no words that give the right one away. The line that's off in a slip or an argument does most of that work.

**308. Each fact has a line in `data/lessons/`,** in our own words with the page it was read on, and each question names the facts it stands on. A question marked `own` stands on nothing but itself. Official pages come first, and Wikipedia where there's nothing official, such as how a logic gate works. Something no page said was cut.

**309. Only its writer has read it.** The facts were read on the web as they were written, and code checks the made questions, but no second person or reader has gone through the 412 written ones. `scripts/lessons-blind.ts` makes the packets for one.

**310. Left out of this part:** state income tax by state, property tax, capital gains, retirement accounts, insurance and student loans; persuasion, business and public speaking; and code to write in How computers work, since Java has that. "I know this" asks three questions of the kinds that ask for the most, never one of four.

**311. A sensible answer is never a miss for its form** in the three plain subjects. A number is read with its own unit, or with `k` and `m`. With any other unit it's asked for again and not counted: `60 MB` had been right for 60 KB, and `1.2k` a miss for 1,200. Hex, binary and run codes are compared letter by letter, and get no allowance for spelling.

**312. A whole-number answer needs that whole number,** unless the question says about, nearest or roughly. `27.54` for 28 sales had been right, when rounding up is the point. It's asked for again now, with a word that the answer is whole.

**313. Enter on a picked choice checks, once nothing's left to pick.** The choice says so with a mark that `useKeys` looks for, and no other page's controls have it, so Java, Spanish and the games keep their keys. On a choice that isn't picked, Enter still picks it. Space takes one back. A number key moves focus along when it's on another choice.

**314. "Show me" says nothing about how sure someone was,** even with a percent pressed first. The shared sitting tells a course whether an answer was checked, and what an answer is the same as may depend on its question. Java and Spanish use neither.

**315. On the Lessons page a subject's button is its name,** with its line and what's next beside it as its description. The press still reaches over the whole row. Left open into the evening, the page says that lessons are done for today, where a press had gone back to Today without a word.

**316. The log and a report hold the whole question of a plain subject:** its rows, its code and what its chart says, not only its words. "What's the net pay?" alone had nothing to go on.

**317. Money's questions are made so that rounding can't change the answer,** in place of accepting two. Where a half cent could fall, the numbers were changed.

**318. No version was raised for these fixes.** The three subjects hadn't shipped, so nobody's log has the old questions in it.

**319. Other readers have been through it since 309.** Someone who hadn't written Money answered 333 of its questions blind, and 331 matched. The two that didn't were the page's own mistakes with a half cent. A second one checked the facts against their sources. What they found is fixed.

## A file for a phone's widget

**320. The widget reads one public file, `/widget.json`, written by every build.** A widget can't sign in, so the file has what's the same for everyone: the subjects with their counts, the news, and a word and a question a day. No progress, no name, nothing sent back. How it works is in `docs/widget.md`.

**321. A date's word and question come from the date, in one fixed mixed order.** No state is kept, a new build says the same of a day as the last one did, and nothing repeats until the whole bank has come up. The app teaches words in the bank's order, so the widget doesn't. A static file can't know which word the learner is at, so now and then it will show the next one.

**322. Long facts are left out of the widget, not cut.** At most 66 characters for the question, 22 for a choice and 130 for the reason, which is what a small widget has room for. That leaves about half of the 400, more than half a year without a repeat. Words whose meaning runs past 60 are left out too.

**323. The build makes it with Vite's own loader, apart from the app's bundle.** The app's main file is the same to the byte. A missing or empty part stops the build, so a broken file never goes out and the last good one stays up.

**324. News is written by hand, and a test asks for it.** Commit messages aren't written for the learner. Every subject needs a line, so a new one can't ship unannounced. The dates are the days things reached `main`, in US Eastern time, so reading and writing are on December 24.

## Biology, Chemistry, Physics

**325. The three sciences are pages like Money's, 24 skills each, on the same kit.** Nothing in the daily session reads them, and nothing in the engine changed: `sci.` was already at the 0.90 pace, so FOLD_VERSION stays 14. Earth science and matching a class's textbook, which the plan has for later, aren't in this part.

**326. The Lessons page has three headings:** Languages and computers (Java, Spanish, How computers work), Everyday life (Money, Clear thinking) and Science. Eight in a row was a wall, and more will come. They're real headings, always open: something folded away has to be remembered. New lines there are 60 characters at most, so the widget's file can use them too, and each page opens with its writer's longer one.

**327. A tree, an equation and letters of DNA are read out in words.** They're lines of text, which a screen reader would have said as "vertical line" and as made-up words. A tree is told fork by fork and says only what the drawing does, so a question about it stays a question. This is only for skills whose id starts with `sci.`; the three older plain subjects are drawn as they were, and a test holds them to it.

**328. A chart's title may take two lines.** Physics' were wider than a phone, and the layout made room by shrinking the graph to a strip about 25 pixels high, with its numbers on top of each other. No older chart has a title that long, so none of them changed.

**329. Rounding along the way can't change an answer in Physics.** It draws its numbers again until the answer isn't near a half, and says how to round each time. Chemistry prints each weight, charge and energy it uses, and treats a wrong small number in a formula as a miss, never as a spelling slip.

**330. What's dangerous is explained and never made into steps.** Chemistry says why bleach isn't mixed with other cleaners and stops there. Biology has plain facts about health and no advice, and nothing about weight or diets. Physics has a bird on a wire and an overloaded cord to understand, not to try.

**331. No second reader's notes were in when they were joined.** The made questions are worked out twice by code and each fact has the page it was read on. The packets for a reader are ready (`scripts/lessons-blind.ts`). Nor has anyone heard them with a real screen reader or seen them on a real phone.

**332. What the second readers found in the sciences is fixed.** Every blind answer matched its key, and all 82 of their notes were taken, a few of them in other words. What code can see is now held in all six plain subjects: a wrong answer nobody would type, or listed twice; a unit that turns singular and gives a 1 away; a wrong choice that only gets everyone's reason; a note that leans on places.

## Business, Everyday skills, Speaking and people

**333. The three subjects about people are pages like Money's, 24 skills each, on the same kit.** Nothing in the daily session reads them, and nothing in the engine changed. Their cards come back at 0.85, as Money's do, since `biz.` and `life.` aren't on the list of skills at 0.90. So FOLD_VERSION stays 14. Speaking out loud, which the plan has for later, needs a microphone and isn't in this part.

**334. They go under Everyday life, and the Lessons page keeps three headings.** Its five are Money, Business, Everyday skills, Speaking and people, and Clear thinking. A fourth heading, such as "People and ideas", would make the lists shorter, but it says less about where Business is than a place beside Money does.

**335. Everyday skills says at the top that its first aid is practice, not certification.** It's on the page itself and in About, and a test holds the page to it.

**336. First aid has rules of its own.** It rests only on the American Heart Association, the Red Cross, 911.gov, the Poison Help line and Poison Control, and a test refuses anything else. Where two pages differ, the newer wins or it isn't asked. What no page said is left out. It's to be read again by December 2027.

**337. Persuasion is taught with three questions:** is it true, would it still work if they knew, and does it do something for them too. Tricks are there to be named, never to be used. The law in Business is US law in a line, and not advice.

**338. The strong word is the exact one.** That's how Speaking and people deals with cursing: a curse says that you feel something and leaves out what. No swear word is in the files. Danger, diagnoses, romance and anyone's body aren't in a quiz.

**339. An order asks for one good answer.** Criticism and apologies can be put together in more than one way, so where steps could change places they're joined, or the question names the order it wants. Popular claims that didn't hold up, like the 7, 38 and 55% of body language, are left out.

**340. In these three, a table's columns are never narrower than their longest word, and a row of one cell goes right across.** By the rules a browser follows, a 320 px phone could split a short name to make room for a long heading, and a line between two meter readings sat in the left column with a hole beside it. The other subjects are drawn as they were. Theirs could take the first of these too, once someone has looked at each.

**341. No second reader's notes were in when they were joined.** The packets are made (`scripts/lessons-blind.ts`). Nobody has seen the pages on a real phone or heard them with a real screen reader, and the browser tests were written without being run.

**342. A trick's page is short steps, never one paragraph.** The learner found the page for doubling and halving hard to read on a phone: one long paragraph held doubling, halving, odd digits and the one-digit case, and the example under it was double 15. Every mental-math trick now has 2 to 4 steps with one idea each, one or two worked examples, then up to three short notes on slips and on when to leave the trick alone. `explain-lint.ts` holds the limits: 24 words to a line and 85 to a page, not counting examples.

**343. A trick's examples need the trick.** They used to be a random problem from the easiest tier. Now each is named in `content/mental/*.json` with its tier, and at least one comes from a harder tier. The trick's own generator still makes it, from a seed kept beside it, so the working is the app's. `scripts/trick-examples.ts` finds the seeds, and a test fails if a generator change moves one. The problem served with the page is still drawn and logged as before; it just isn't shown.

**344. A math skill's idea is set one sentence to a line.** Those were already 65 words or fewer, so the words stay and only the setting changes.

## Geography, History, Engineering

**345. The three are pages like Money's, 24 skills each, on the same kit.** Nothing in the daily session reads them, and nothing in the engine changed. Their cards come back at 0.85, as Money's do, since `geo.`, `hist.` and `eng.` aren't on the list of skills at 0.90. So FOLD_VERSION stays 14. Engineering would suit 0.90 as Physics does, but that's a change to the engine, and an extra review now and then is all it would add.

**346. The Lessons page has four headings.** Geography and History are under "The world", and Engineering joins the sciences under "Science and engineering". Under Everyday life they'd have made a list of seven. "People and places" says less about History than "The world" does. Nothing folds away, as before.

**347. A map of districts is read out a row at a time.** It was one block of letters, so a screen reader ran five rows into one, and which votes were in a column couldn't be told. Now each row says its number and its letters, and nothing about who wins. These three also keep a table's words whole, by the rule in 340. The other subjects are drawn as they were.

**348. In Geography, places in made questions are made up, and real counts say their year.** Those counts are listed in `docs/geography.md` with where to look again. Religions are told as where people live, with no ranking and nothing on who's right. No border that's being fought over is in it, and the parties in a district map are P and Q.

**349. History asks for no date by heart, no question asks for a number of dead, and none is about the Holocaust.** Slavery, conquest and genocide are said straight, and the Holocaust is told as fact in the lesson on the world wars. A test holds that no question is about it. Nothing after 2010, no party politics, and a quotation only where it's real.

**350. Engineering's famous failures are real, with two pages or more each.** Tacoma Narrows is flutter. Challenger is told as a decision, and its one question is about who had been told. Where sources differ on a number, the lesson says less: "more than 100", "near the corner of an opening".

**351. About credits the World Bank.** Its figures on countries are CC BY 4.0, which asks for a credit. The rest were read to check facts, and none of their text is in the app.

**352. What hasn't been seen.** Nobody has looked at the three on a real phone or heard them with a real screen reader, and their browser tests were written without being run. How they fit is worked out from the markup and from measured lengths (`src/ui/plain/scenes.test.tsx`).

**353. No lesson opens with one long paragraph.** An idea of up to 80 words was ten lines on a phone. It's the same wall the trick pages had (decision 342). Every page's idea, in Lessons, English and spelling, is now set in short paragraphs of whole sentences, about 28 words each (`src/ui/format.ts`). The words stay as they were.

## SAT, Italian, Spanish reading

**354. The three are pages like Geography's, 24 skills each, on the same kit.** Nothing in the daily session reads them, and nothing in the engine changed. `sat.`, `it.` and `es.r.` aren't on the list of skills at 0.90, so their cards come back at 0.85, and FOLD_VERSION stays 14. The plan said no cards for the SAT, because a skill a day would bring too many reviews to a session. These are asked only on their own page, when it's opened.

**355. The Lessons page has six headings.** "Languages and computers" would have held five, so it's two now: Spanish, Spanish reading and Italian, then Java and How computers work. SAT has "Tests" to itself, at the end of the page. It's neither a science nor everyday life, and first place would have made it look like the point of the rest. Nothing folds away, as before.

**356. Spanish reading's skills are `es.r.`, and Spanish's are `es.g.`.** Each is told by those five letters everywhere, never by `es.` alone: the log, Stats, the planner, versions and half-done sittings. A test holds them apart. Its page is `/spanish-reading`, and its code is under `lectura`.

**357. Italian and Spanish words are marked as such, where that can be told.** A screen reader read them as English. On these two pages what stands between backticks is a word in italics, and no longer looks like code. In Italian the two languages stand between the same marks, so a word is Italian unless its letters, its column, the words before it or a short list say Spanish. What can't be told is left alone. `docs/lessons.md` says what that is.

**358. A text in Spanish reading looks like a text.** The kit keeps it in rows of one cell, and drew a box with lines across it. It's paragraphs in the reading font now, and a screen reader isn't told about a table. Menus and timetables are still tables.

**359. The SAT page promises no score.** Its questions have never been tried on thousands of people, so a percent here says nothing about one. It has no clock, and no question is from a real test or made to look like one. How the test is built is told only from its makers' own pages, as read in December 2026. The line on the trademark is in small print under the page's first sentences.

**360. A typed Italian answer is right with its accent, without it, or with the other one.** The reason always shows the word as it's written. The judge these pages share can't say "right, and watch the accent", as Spanish does, so an accent is never the point of a typed answer.

**361. Nothing people really say is called wrong.** "Il mio fratello" is common in Tuscany, "a me mi piace" belongs to speech, and "voglio un caffè" is good grammar, only blunt. Each is told so, or isn't asked about. The Spanish is Latin American, Mexico first, with no "vosotros" and no "vos".

**362. In Spanish reading the questions are in English for four units and mostly in Spanish for two.** Reasons and hints stay in English all the way. A text has 110 words at most. In all three subjects an idea has 60 at most, where the kit allows 80.

**363. What hasn't been seen.** Nobody has looked at the three on a real phone or heard them with a real screen reader, and their browser tests were written without being run. How they fit is worked out from the markup and from measured lengths. Nobody who grew up with Italian or Spanish has read them yet.

## Strands D and E, rough guesses, Maps and flags

**364. Strand D's 18 tricks and strand E's 16 are part of the day's sessions, and Maps and flags has a page.** That makes 84 tricks. D19, "pick your method", joins the mixed rounds with D1 to D11. The page has 24 skills on the same kit as the other plain subjects, outside the daily session, under "The world".

**365. Strands D and E wait until every trick in A to C has been started or placed.** So a learner part-way through meets the ones they have first. Without the wait, a warm-up asked about lengths of time in the middle of strand B. In simulated years, A to C are done on the same days as before. After that, strands take turns as they always have.

**366. The five optional tricks come after everything else in their strand is known.** They're D12, D15, D18, E14 and E17. A learner whose strand is never all known doesn't meet them, and that's fine, since nothing needs them. The baseline stays strand A only.

**367. FOLD_VERSION is 15.** The new tricks add edges to the graph. A test holds that the graph of A to C hasn't moved, so an old log folds to the same state.

**368. What the two strands need is a file of its own.** The main file knows their names, prerequisites and times, and a session, Stats and the checks fetch the rest. The main file grew by 1.9 KB (1.0 compressed) for all of this.

**369. Rough guesses are on the Games page, at `/guesses`.** They're a number to feel out, with nothing kept, like the games. On Today they'd have been one more line to read. They come in a new order each time.

**370. Maps and flags carries its sources' license texts with it.** The maps are Natural Earth's and the Census Bureau's, through two ISC packages, and the flags are MIT. About credits them, and the notices file every build writes has the texts.

**371. The words simulation takes eleven learners, not five.** With five, its limit on reviews left over fails for one set of learners in three by luck, with three strands or with five, and these five were among them. The limits stay. Three are met with little to spare.

**372. What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run. How it fits at 320 px is worked out from the markup and from measured lengths.

## Math: functions to matrices

**373. Functions to matrices are on: 60 skills, 263 in all.** The last eight on polynomials (10.13 to 10.20), four on quadratics (11.07, 11.09, 11.10 and 11.12), working with functions (strand 12), exponentials and logs (13), rational and radical expressions (14), sequences and series (15), and complex numbers and matrices (16). Three titles were shortened to fit a phone's list: "Moving, stretching and flipping graphs", "Rational expressions: × and ÷" and "Rational expressions: + and −".
- **Polar form (16.05) is made and tested, and off.** It needs exact values all around the unit circle, and strand 21, which teaches them, isn't built.
- **Written by hand, later:** log scales (13.12), such as decibels and pH.

**374. FOLD_VERSION is 16.** The edges among the 203 skills live in versions 14 and 15 stay as they were, kept in `data/math/live-edges.json`, with the older sets beside it. Tests fold the same logs with the graphs of 37, 119, 149, 182 and 203 skills and get the same state as before. A saved session keeps its shape, so its version stays 8.

**375. What they need loads with a session, in three files,** 407 KB (128 compressed). The main file still grew by 40 KB (12 compressed), from skill names, new answer forms and keys. So strand 17's problems moved into geometry's file, and the main file is 7 KB smaller than before all this. Everything still works offline once it's installed.

**376. Gaps and the current class come before anything later.** Many of the new skills build on little: a matrix needs only negative numbers. So a made-up geometry student was taught matrices while 188 nearer skills waited. Now a later class waits until nothing of the current one is left to begin. Then the next one takes its turns. Gaps still get two turns to the current class's one, and statistics still goes alongside. With no class set, everything takes turns, as before.

**377. The check spends its questions on what comes first.** With 60 more skills to ask about, and as many questions as before, it placed fewer of the ones needed now. A skill past the current class now counts 0.4 when the next question is picked. With no class set, that's past geometry. Over 360 made-up learners, a first check of 27 questions places 21.2 skills, against 21.9 before the new strands and 20.8 without this. For one who knows everything it's 109, against 111 and 94. New strands alone still make a short check (decision 241).

**378. More to learn takes longer, and a day doesn't.** Days until the whole map is done, in the middle of a few made-up learners of each sort:

| Learner | 203 skills | 263 skills |
|---|---|---|
| 10 minutes, 3% missing, algebra 1 | 299 | 557, one of 8 not done in 760 |
| 10 minutes, 60% missing, with FTC | 749 | 998 |
| 20 minutes, 25% missing, geometry, with FTC | 597 | 795 |
| 30 minutes, all missing | 561 | 708 |
| 10 minutes, knows it all, geometry | 156 | 261, one of 6 not done in 330 |

- **Nineteen days in twenty** are under 12.4 minutes of 10, 22.7 of 20 and 31.7 of 30. They were under 12.2, 23.0 and 30.8.
- **The other subjects keep their pace.** Over 240 days with everything on, English lessons, reading days, writing and words are within a few percent of what they were.
- **"Back to" lessons are no longer than the longest lesson.** Where problems take over a minute each, fewer than five are asked, and never under three.

**379. The keys stay in reach under long answers too.** A matrix, a log, an interval, a long question or a story keeps the keypad at the bottom of the screen, as a picture does (decision 231).

**380. Answers are typed as they're written.** Logs with their base, letters in exponents, intervals with ∞ and ∪, a + bi, a quotient with its remainder, and a matrix box by box. A right value in another form gets the usual line about form, and another go.

**381. An example never finishes itself.** The last line of a worked example is left to do, with its start shown. Two of the new ones showed the answer in that start, and were reworded. A test walks the kinds of problem for it.

**382. Simulated years keep what's counted, and not each day's cards.** They took 2.5 GB at worst and take 0.9 now. How hard the next passage should be was worked out again and again from the whole log, in the app too. It's one pass now, and days with reading in them simulate twice as fast.

**383. What one subject costs the others is measured over more made-up learners, with the same limits.** After the map changed, three limits failed for the few learners they were tried on, and held over 18 or 20:
- **Reading at 30 minutes:** a day is 47 seconds longer with it, over 18 learners (19 before). The limit is 60.
- **Spelling at 10 minutes:** English has 1.4 more skills waiting, over 20 learners (0.2 fewer before). The limit is 2. That could be chance, since one learner's luck is worth four.
- **Spelling's longest days at 10 minutes** are now five learners' days together, as writing's are.
- **Writing at 10 minutes** takes eight learners, not three. It leaves 0.71 of the grammar lessons, and the limit is 0.6.
- These tests are in files of their own (`pace*.test.ts`), so that none takes much over a minute and a half here.

**384. Rough guesses has no minus key,** since no answer there is below zero. The lesson on flags with crosses now shows Australia's and New Zealand's, which its text talks about.

**385. All of it was solved fresh twice, by readers who hadn't seen it.** 490 problems, and no key was wrong. What changed was the wording: lines that did two things at once were split, a few reasons that weren't true were put right, and story numbers that couldn't happen were changed. Two more simulated limits were then too close to luck. English beside math at ten minutes is now tried on 20 made-up learners, with the same limit, and someone who knows it all gets 260 light days to show it, since there are 60 more skills to check.

**386. What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run. How it fits at 320 px is worked out from the markup and from measured lengths. No second reader has worked through the new problems yet.

## All of the grammar, and whole methods in Java

**387. The other 94 grammar skills are on, 150 in all, the parts of a sentence with them.** Decision 150 kept strand A off because naming a part of speech isn't an editing skill. As written now, it asks what a word or a clause does in its sentence ("It names something", "It leans on the rest"), and the label comes after that, in parentheses or not at all. Three things keep even that from crowding out the rest:
- **One lesson in ten at most.** A lesson on the parts waits until nine others have been taught since the last one, even where the check found a gap. Once nothing else is left to teach, they no longer wait.
- **Nothing waits for them.** 26 skills in other strands named one of strand A's as something they build on, which would have put run-ons behind three lessons on naming. Each of those lessons explains what it needs, so the map no longer says so, and a test holds it to that.
- **The check asks about them last,** with two questions of its 48.

**388. FOLD_VERSION is 17.** The edges among the 56 skills live in versions 11 to 16 stay as they were, kept in `data/english/live-edges.json`. A test folds three made-up months of answers on those skills with the old graph and the new one, and gets the same state. No question on them changed either: the seeds a test pins give what they gave. A wrong choice can now name one of the new skills as the one it belongs to.

**389. The check is two questions a cluster at most, 48 over 24 clusters,** twelve at a time, so four parts on different days. Three parts of ten was the check of 56 skills.
- **"I haven't learned this" to a cluster's first question ends it there,** as a gap. That's no guess, so it needs no second question. Made-up learners who say so now and then are asked 40 to 44.
- **Two right answers speak for everything the two skills build on,** in other clusters too, once those have been asked and weren't missed. Before, it stopped at the cluster's edge.
- **What it places.** With everything right, 99 of 150, and the other 51 open their lessons with two questions. For someone who knows 63% of the map and slips one time in twelve, it finds about four in ten of the skills they know, where it found half of 56. That's more for each question asked, since a cluster's two now speak for six skills and not four. It places 9% of the skills they don't know, and someone guessing at everything gets 5% placed. Pooling the answers across clusters, and picking other questions to ask, were tried and changed this by a point or two.

**390. Someone who finished the check before is asked about the nine new clusters and nothing else,** 18 questions at most in two parts. A lesson they're part-way through is finished first. New skills in the clusters they've been asked about open with two questions, or are placed at the end of a part if their old answers show them known. Their counts by topic stay on the Stats screen in the meantime, and the check's first screen says it's about new topics.

**391. More grammar takes longer, and a day doesn't.** English's share of a session is what it was (decision 159), gaps still come first, then earlier school years. Simulated until every skill is placed or taught, one made-up learner of each sort:

| Learner | Half of the 150, by day | All of them, by day | Session, average minutes | 19 days in 20 are under | Longest |
|---|---|---|---|---|---|
| 10 minutes, 15% missing, FTC | 236 | 634 | 8.3 | 11.9 | 15.1 |
| 10 minutes, 50% missing | 284 | 605 | 9.1 | 12.0 | 14.9 |
| 20 minutes, 20% missing, FTC | 218 | 449 | 15.1 | 21.9 | 26.0 |
| 30 minutes, 30% missing, FTC | 126 | 333 | 17.3 | 25.7 | 36.1 |
| 10 minutes, knows it all | 15 | 186 | 8.4 | 11.6 | 14.6 |
| 20 minutes, knows it all | 15 | 120 | 12.8 | 20.5 | 25.3 |
| 30 minutes, knows it all | 23 | 161 | 12.6 | 23.8 | 32.4 |

  "Missing" is the share of what they could learn next that they don't know, so with a map this deep the first of them has about 95 of the 150. Two shares had to be put right at ten minutes, where a turn more or less counts:
- **The check comes every third day that has a deep part,** where it was every other day. A longer check at the old pace left math 0.746 of what it has alone, under the three quarters it's promised. Now it's 0.77 over 24 made-up learners of each of two sorts, and it was 0.76 with 56 skills.
- **Word parts come every four weeks, four at a time,** where it was three every twenty days, and grammar's next turn after them is a day sooner. While there were few skills to teach, a year with words in it got to nearly all of them anyway. Now every turn given to word parts is a lesson less, and they were taking a quarter of the lessons. They leave 0.83 of them now, over 23 learners, and 43 parts are still met in a year.

**392. What the new skills are made of.** 1,957 sentences written by hand, 20 to 30 a skill, for 3,151 in all. 33 of the skills turn on judgment (tone, order, emphasis, which word is exact), and there the question names a purpose or a reader, one choice is plainly best for it, and the note says why the others are worse here.
- **Where good writers differ, it's taught as a choice.** Nothing disputed is marked wrong, and one skill is about just that.
- **The check that reads every question** covers all of them at 3,000 seeds a tier. Where the answer turns on meaning, a second key written apart from the sentences names it: for 28 skills, 24 of them new.
- **They load as one file,** 578 KB (199 compressed), up from 159 (58), when a session opens. The main file carries only names, clusters and what builds on what. That's now one short line a skill, so it grew by 2.6 KB (2.1 compressed) with everything here.

**393. From unit 12 on, Java is written several lines at a time.** There are 30 new skills in five units, 80 in 16: whole methods, finding what's wrong, moving by numbers, a program for a match, and reading a bigger program. A method's lines go in one box that grows, with its first line above and its last `}` below.
- **Enter goes to a new line,** since that's what it means in code. So the button checks, and ⌘ or Ctrl with Enter.
- **Tab leaves the box.** Typing two spaces with it would trap anyone who moves by keyboard. Enter keeps the indent, and a `}` steps back out by itself.
- **It's judged by what it does,** like a single line. Being stuck is a line at a time: the way through first, then one run, then one more line for each hint, all but the last.

**394. The made-up robot has encoders, an IMU, a distance sensor and bulk reads.** Its names, signatures and surprises are the FTC SDK's (`docs/java.md` lists the pages), and none of its code. What runs with nothing to stop it is still a wheel, an intake or a roller. The one lesson that moves a lift has limits, half power and a time limit, and a test takes each safeguard out of every answer and expects a no.

**395. Left out of Java for now:** lambdas, more on interfaces, text that's parsed, two-dimensional arrays, recursion, `try` and `catch`, maps, cameras, and a season's own rules. Reading a bigger program means two of about fifty lines, a part at a time.

**396. Someone partway through Java sees nothing move.** The first 50 skills are where they were, a test holds them there, and the next lesson is the one it was going to be. The list on the Lessons page was missing one of the new ones, "Telling the IMU how it sits", and has it now.

**397. Simulated limits that were luck are measured over more learners, and stay what they were.**
- **Words, on the worst day of a year:** 13 other reviews at most. The eleven learners it was tried on come to 13.3 now, and 35 of them to 12.8. That day is mostly the FTC cards' doing, in the seventh week, so one learner has 9 and another 20. It's tried on 24 others, at 12.6.
- **Reading at ten minutes** takes eight learners, not three. It leaves 0.44 of the grammar lessons, and the limit is 0.4.
- **Someone who knows all the grammar** gets 160 light days to show it, not 120, since there are 94 more skills to check.
- **What the check places** is now also held to a number for every question asked. As a share of what's known, its limit went from 0.45 to 0.4, since each question speaks for more skills.
- **Quicker and smaller tests.** A simulated year folds into one state and not a copy a day, with the same results to the byte. Spelling's pace is two files, and so are English's beside math and the words', so that none takes over two minutes here.

**398. What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run. How it fits at 320 px is worked out from the markup and from measured lengths. The new grammar and the listening questions were answered fresh, 710 of them, by five readers who hadn't seen them. No key was wrong. About a hundred lines were changed after, mostly wrong choices that could be defended, right ones that stood out, and reasons that weren't true. A second fresh reading, 343 of grammar and 240 by ear, found no wrong key either, and about 30 lines of grammar were changed after it. Most had a choice that worked if something was left unsaid ("better than theirs did") or if "who's" was read as "who has".

## Spanish and Italian by ear

**399. Listening is two pages of its own, Spanish by ear and Italian by ear,** 30 and 18 skills, under Languages. The Spanish and Italian pages have 56 and 24 lessons already, and theirs can be read without a sound. These can't, so a device with no voice is told before a lesson opens. How it works is in `docs/listening.md`.

**400. Its skills are `hear.es.` and `hear.it.`.** `it.` is Italian's and takes everything that starts with it. Nothing in the engine changed: cards come back at 0.85, no plan reads them, and FOLD_VERSION doesn't change for it.

**401. Slower counts the same.** The plan said one replay at 0.75 speed, marked as helped. A device's voice at full speed isn't ordinary speech, so the mark would say little, and it would keep someone from the button when they need it. The first time is always at full speed, and nothing can be answered before it.

**402. Hearing is what's judged, not spelling.** Capitals, marks, accents, letters that sound the same and digits for words never cost anything, and the right spelling is shown. The plan had accent slips count as writing errors. There's no writing score here for them to count in. `Ochentainueve` and `mezza ora` are right too, but a letter that makes a hard c or g soft in Italian is a miss, since it's another sound. And the right one of three sentences can't be told on paper: taking the one most like the other two was right 67% of the time in Spanish and 72% in Italian, so about 140 sets of wrong choices were rewritten and a test holds that trick, and its opposite, to between 25% and 45%.

**403. A verb typed without the accent that's heard is asked about.** `Hablo` for `habló` may be a slip of the ear or of the keyboard, and the page can't tell. So it says that both are words, and it's heard again. The same goes for `nono` and `nonno`, since a device's voice may not make a double letter plain. Typing an accent that isn't there is a miss.

**404. What's typed gets two tries, and the first says only what kind of slip it was.** Going back to listen for "a small word" is the exercise. The Spanish page has one try because a model is on the screen by then. Here nothing is.

**405. The words of a talk stay hidden until the last question about it.** Shown after the first, the other two would be reading. In a review a question on a talk may come alone.

**406. No voice, no question.** With none in the language there's no lesson to open, only how to add one and what to read instead. A voice that fails takes its question off the screen. Neither, nor "I can't listen now", leaves anything in the log.

**407. Among a device's voices, a small robot one comes after a real one from the same place, and a bigger download before both.** Apple's devices list "Eddy" and seven more like it ahead of "Paulina". This changes the voice for spelling and the Spanish page as well, where a device has both.

**408. What hasn't been seen or heard.** No real voice has said any of it to anyone yet. Nobody has looked at it on a phone, and its browser tests were written without being run. Fresh readers have gone over the Spanish and the Italian twice, on paper only. Someone who grew up with each language still should.

## Math: trigonometry to calculus, logic and contest problems

**409. The math map is whole, all but eight skills.** 71 more are on, 334 of 342: trigonometry, vectors, polar coordinates and conics (strand 21), logic, whole numbers and networks (24), a first look at calculus (25), contest problems (26), and ones left off earlier: log scales (13.12), polar form (16.05), and cause, sampling, studies, margins of error and misleading graphs (22.11, 22.12, 22.13, 22.15 and 22.16).
- **What's left off is geometry:** points, lines and planes (17.01), nets (17.11), cross-sections (17.15), corresponding parts (18.06), two-column proofs (18.08), quadrilateral proofs (18.14), constructions (18.16) and conditionals (18.17). They stay off for the reason in decision 232's list: code could ask for the next line of a few proofs, and someone would soon know the proofs and not how to prove. They need problems written by hand, and nobody has written them. What 18.17 would teach is taught by 24.04, and proving by 21.08 and 24.06.
- **A hand-written skill is on once it has 30 different problems,** which a test counts. Skills like it had been kept off by their tag.
- **One title was shortened** to fit a phone's list: "Derivatives: exponentials, logs, trig".

**410. FOLD_VERSION is 18.** The edges among the 263 skills live in versions 16 and 17 stay as they were, kept in `data/math/live-edges.json`, with the older sets beside it. Tests fold the same logs with the graphs of 37, 119, 149, 182, 203 and 263 skills and get the same state as before. A saved session keeps its shape, so its version stays 8.

**411. What they need loads with a session, in three files,** 705 KB (226 compressed). The main file still grew by 42 KB (13 compressed), from skill names, new answer forms and keys. Two things took most of that back, and it's now 1 KB smaller than before the 71 skills, or 5 KB bigger compressed.
- **The skills of strands 1 to 4 with a picture** load with a session too, as strand 17 does.
- **The map is one short line a skill,** as grammar's is. A test holds it to the big map, and it reads back the same.
- **The biggest of the three isn't split.** It's logic to contests, 359 KB (119 compressed). A session fetches every math file at once, because which skills it will ask about is settled as it goes, and all of them are kept for offline use from the first visit. Splitting it would only make more files.

**412. Calculus comes after precalculus, and what's outside the classes goes alongside, one new skill in four.** As the map stood, calculus belonged to no class, so a geometry student would have met limits as soon as piecewise functions were known.
- **Calculus is the class after precalculus** in the order, though not one of the choices in Settings. With no class given it comes last.
- **Statistics, discrete math and contest problems** get every fourth new skill, as the plan has it, gaps or no gaps. Statistics used to take its turns with the current class.
- **Each of them waits until what it builds on has come back right on a later day.** One that doesn't yet comes only when there's nothing else to teach.
- **With no class given,** the same one in four holds. Taking turns by strand, near half of the first lessons would have been from these.

**413. The check still goes after what comes first, and finds more of it.** A geometry student is asked nothing about calculus or trigonometry past the right triangle, and one in precalculus three questions at most.
- **With 71 more skills it placed fewer:** 22.8 of what someone missing a tenth of the map knows, over 360 made-up learners, against 23.5 before. So a check that's allowed all three parts now stops at nine tenths settled, not 85%, and leans toward questions likely to be answered right. A skill found known saves a lesson, and one found unknown saves two questions. It places 25.5, and 0.6 wrongly, as before. It asks 26.1 questions, from 22.8. The most is still 27.
- **A check of a few new strands** works as it did.

**414. More to learn takes longer, and a day still fits its time.** Harder skills have longer problems, a minute and a half for some. Left alone, that made one ten-minute day in twenty last over 12.7 minutes, and left more reviews for the next day. Four things hold it:
- **In ten minutes a lesson has six minutes beside a full review, not eight,** and goes on another day if it isn't passed. That costs one or two skills in eight months.
- **One clean answer at the top passes a skill, not two, where two wouldn't fit in the longest lesson there is.** That's 37 skills, 18 of them live before. Three clean answers in a row are still needed.
- **A refresher asks as many problems as the day has room for,** three at least.
- **On a ten-minute day with only practice after it, the review may take half of the practice's time.** On an FTC day it may take what the FTC work can spare.

With everything else in a day too, one ten-minute day in twenty now lasts over 12.1 minutes. Before the 71 skills it was 12.3.

Days until the whole map is done, in the middle of three made-up learners of each sort, and how long the days are:

| Who | Whole map | A usual day | One day in twenty is over |
|---|---|---|---|
| 10 minutes, algebra 1, missing few of the earlier skills | 477 → 782 days | 10.0 → 10.3 minutes | 12.4 → 12.5 |
| 10 minutes with FTC, no class, missing over half | 987 → 1,218 | 9.4 → 9.3 | 12.3 → 12.2 |
| 20 minutes with FTC, geometry, missing a quarter | 767 → 953 | 12.9 → 16.2 | 21.4 → 22.2 |
| 30 minutes, from nothing | 709 → 904 | 14.4 → 15.9 | 23.4 → 25.9 |
| 10 minutes, geometry, knowing all of it | 260 → 261 | 9.3 → 9.3 | 11.6 → 11.7 |

Three learners are few, and in the first row they range from 637 to 921 days.

- **An example is always followed by a problem like it.** A lesson could run out of time right after showing one.
- **The other subjects keep their pace,** by the same tests as before (decision 416).

**415. New answers are typed as they're written, and near misses in form get another go.**
- **Trigonometry:** a row of keys for the six functions, exact values with roots, vectors in boxes with ⟨ ⟩, and polar places. Another name for the same place is right too, where it isn't what was asked for it gets another go.
- **Calculus:** anything equal to the derivative is right once its arithmetic is done. An antiderivative is right if it differs by a constant, and without its + C it gets another go. "Does not exist" is a button on every limit, and pressing it where the limit is ∞ gets another go.
- **A list to judge is numbered lines, answered by number,** so it can be asked at the standard tier without a guess at yes or no.
- **An estimate counts within 3 times either way.**
- **The keys stay at the bottom of a phone's screen** for all of these.
- **Contest problems are the app's own.** None is from a contest, a book or a site.

**416. Tests that counted skills, and tests that turned on luck.**
- **Mental math tricks a year of words leaves unstarted:** one more at most, as before. Sets of eleven or twelve learners go from 1.5 fewer to 1.7 more, so it's tried on twenty-four, in a file of its own, where it's 0.4. Over 71 it's 0.25.
- **Reading at twenty minutes** takes eight learners, not three, as at ten minutes.
- **Someone who knows it all** is twelve learners, not five, and the middle one is through in 330 days, from 260. There are more skills to show, and only so many in a light day. The limits on lessons are what they were.
- **The spans for the whole map** went up with the map: 710, 1,370, 1,120 and 1,070 days for four sorts of learner.
- **Two clean answers at the top** is one for the skills in decision 414.
- **Strands added after a check** are eight in the test, not every strand but three, since that would now be nearly the whole map.
- **Quicker files.** The browser tests' solver is tried on every skill in four files, and the seeds in 22.
- **An independent checker reads only its own skills' questions.** A few of the new ones took others' for theirs.

**417. All 71 were solved fresh before they went live.** Three readers who hadn't seen them answered 355 problems, and no key was wrong. About 120 lines were changed after: steps that did two things at once, a formula the lesson used and never gave, reasons that weren't true, and story numbers that couldn't happen, like a spring that would hang 80 feet. Proving identities now waits for the double-angle formulas it uses.

**418. What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run. How it fits at 320 px is worked out from the markup and from measured lengths. On the smallest phone, a limit's graph and a network don't fit whole above the tallest keypads: once a key is pressed, the answer line and more than half the picture show, and the rest is a scroll away.

## Calmer lists

**419. A lesson page shows the part you're on, and the rest is folded.** Java has 80 lessons in 16 units, and each one said "not started" down the side, which read as 80 things left undone. Now only the unit with the next lesson is open, and any with a lesson left half done. The others are one line each, and one press opens them. What's opened by hand stays open until the app is closed. A lesson that hasn't been started says nothing, and a unit says "started" or "done", never how many. On the Lessons page, "Next" shows only for subjects that have been started, so a new subject is its name and a line.

## Earth and space, and geometry by hand

**420. Earth and space has a page at `/earth`, and it's the twenty-first in Lessons.** 24 skills in six units, on the same kit as the other plain subjects, outside the daily session, with the sciences.
- **It comes back at a science's pace,** 0.90 and not 0.85, as Biology, Chemistry and Physics do. Its skills start with `earth.`, so the engine's list needed the name.
- **A cliff and a map of air pressure keep their places,** as a piece of the periodic table does: they scroll in their box if the text is made bigger, and a screen reader is told each row in words.
- **`earth.far/back-then` says 2026** in its story, and its answer doesn't move with the calendar.

**421. The math map is whole: 342 of 342.** The last eight are geometry written by hand: points, lines and planes (17.01), nets (17.11), cross-sections and spins (17.15), matching parts (18.06), proofs (18.08 and 18.14), constructions (18.16), and claims and their converses (18.17). They had waited since decision 232, because code that asks for the next line of a few proofs teaches the proofs and not how to prove.
- **A proof is asked about, never recited:** why a line holds, what follows, which lines it rests on, what doesn't hold up, what's missing.
- **24.04 (converse, inverse and contrapositive) waited for 18.17 at first.** It doesn't now (decision 427).
- **One title was shortened** to fit a phone's list: "Conditionals and their converses".
- **A net's picture is part of its problem,** so the count of 30 different problems for a hand-written skill goes by the question with its picture.

**422. FOLD_VERSION is 19.** The edges among the 334 skills live in version 18 stay as they were, kept in `data/math/live-edges.json`, with the older sets beside it. Tests fold the same logs with the graphs of 37, 119, 149, 182, 203, 263 and 334 skills and get the same state as before. A saved session keeps its shape, so its version stays 8.

**423. What the last eight cost: next to nothing.** The spans in the simulated months grow with the map, as before: 727, 1,403, 1,147 and 1,096 days for four sorts of learner, and 338 for the middle one of twelve who know it all.
- **Reviews left over on the fullest ten-minute days** are 6.5 at the end of the map, over twenty made-up learners, as before the eight. The limit is still 8. The test takes five learners, not three, since three could pass it by luck.
- **A later check gets a second part above 19 skills and a third above 37,** where it was 18 and 36. Geometry's three later strands have 37 now, and one skill more shouldn't add nine questions.
- **"One part is enough for half" passed by luck** with 48 made-up learners. Over 288 it's 49% before the eight and 48% after, because whoever knows it all, or is past geometry, takes two. The test now asks it of those it's true for, in geometry or before with something missing, and asks for four in five.
- **Reading at ten minutes** takes the days of five learners together for how long they are, as spelling and writing do. One learner alone went over the limit by a third of a minute.

**What it weighs.** The main file grew by 2.8 KB (1.1 compressed) for both parts. Earth and space is a file of 145 KB (55), and geometry by hand one of 241 (66) that loads with a session. Both are kept for offline use.

**424. Pictures to pick from can have another name than "Graph".** Patterns to fold and shapes to spin are "Picture A" to "Picture D", in the question, on the button, in the verdict and in the log. "Net A" would have said that a pattern that doesn't close up is a net.

**425. A proof's lines are a size smaller on a phone,** 16 px on the smallest and 18 on others, so that at 320 × 568 a proof and its figure show together or nearly. A figure isn't made smaller for it: its labels stay at 14 px or more. A test works it out from measured lengths.
- **The proofs' figures are drawn to scale too,** by the tests every other figure had. A kite with two right angles was drawn with 116° there, and now isn't.

**426. What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run. On the smallest phone a proof answered with keys is read by scrolling: the keys stay, and above them there's room for the figure or for the lines, not both.

**427. Geometry by hand after two solvers, and when it comes.** They answered 96 of its questions and read all 483. No key was wrong, though one question had a second right answer. What changed is the words around them.
- **"Which lines does line 6 use directly?"** It asked what a line rests on, and since each rests on the one before, "all of them" was a fair answer. The lesson says what counts: what the line's own reason needs.
- **An answer isn't guessable by its place.** "Without line 2, which later line is the first to lose its support?" had the answer 4 every time in quadrilateral proofs. Now no line number, nor the last line or the next one down, is right in more than about a third of a kind's items, and a test counts.
- **Nets show the fold.** The working says which square is on the table and where the others land. A test folds each one again and checks every place that's named.
- **A lesson's first example has to need its idea** (`leads` in `types.ts`). Some items of these eight are too plain for it, or turn on something else, like a level cut through a cylinder. They're still asked. The examples that come later in a lesson are whichever problem is drawn.
- **Two came far too soon.** With no class set, 17.01 was the second math lesson and 18.17 the third, only because neither waited for anything. Now 17.01 comes after parallel lines (17.04), since it asks what's parallel and what's skew, and 18.17 after quadrilaterals (18.13), since many of its claims are about their diagonals and angles. That puts it right before the first proofs, which use it. A test lists the six skills that may wait for nothing.
- **24.04 no longer waits for 18.17.** It would have moved from about the 50th lesson to the 280th, and its claims are about numbers and everyday things. It's back to needing truth tables only, as in version 18, and gives no review credit to 18.17.
- **A refresher waits a day when it would make ten minutes thirteen.** A new order of skills brought up one day in 24,000 with a full review, a refresher and a long calculus lesson that goes on. The plan's own limit is two minutes over.
- **What spelling costs the other subjects is measured over twenty learners, not ten.** The new order made ten of them fail a limit by luck. Over 130 it's 1.8 more tricks not started, give or take 0.9, and it was 0.6 fewer before. The limit is still 2. Writing's is taken over sixteen, not eight: one eight in ten was over by luck, and over 80 it costs nothing.
- **FOLD_VERSION stays 19,** which had never been live. The edges of version 18 are untouched.

## More Java, the rest of clear thinking, and more words

**428. Java has 29 more skills in eight units, 109 in 24.** Grids, looking things up, sorting and searching, methods that call themselves, when things go wrong, code you can hand over, how slow it is, and testing your own method. This is most of what decision 395 left out. The first 80 are where they were, so the next lesson is the one it was going to be.

**429. The Java page stays one file, 763 KB (212 compressed).** The last eight units, with what the reader needed for them, are 230 KB of it (64 compressed). A second file would save little: the offline copy fetches every file on the first visit either way. And practice, "I know this", and a lesson left half done all make their questions on the spot, so each would have to learn to wait for it.

**430. A grid breaks between its rows on a phone, and never inside one,** in code and in what's printed. At 320 px a line of code has room for 25 characters, so `int[][] g = {{9, 6}, {8, 3}, {5, 1}};` was cut inside its second row, and so were 119 of 159 grids tried.

**431. Clear thinking has 46 lessons in twelve units.** The new half comes after the old one, and starts with whether something follows, then explanations, studies, rough numbers and plans, what you're shown, and settling a disagreement. The limit of 24 skills a subject still holds, for each half on its own: it's there to keep a check's numbers fair, and the lists are folded (decision 419).

**432. The word bank has 693 words and 100 word parts.** These are the new numbers for decisions 180, 186 and 189. It's a file of 686 KB (271 compressed), fetched only by a session, the word list, or a flagged word.
- **The new words come after the first 393,** and someone who has met all of those gets the next one the same day. No old word has moved. One old question reads differently ("ironic", now at version 2: "an" where it said "a(n)"), and no card changes for it. Wrong choices that are now taught words say what they mean.
- **The simulated year is the same at ten minutes,** as before: 298 words met, 4.7 typed a day in the last quarter, 2.5 minutes on words, 11 waiting at most, 8.8 minutes for the middle session. The old bank ran out only in the second year:

| Session | Words met after one year, and two | Word parts | Typed a day, last quarter and last half-year | Session, median and 95th percentile, over two years | The same with 393 words |
|---|---|---|---|---|---|
| 10 minutes | 298, 532 | 43, 87 | 4.7, 5.4 | 9.1 and 12.2 | 9.0 and 12.1 |
| 20 minutes | 364, 693 | 90, 100 | 6.3, 7.4 | 18.2 and 22.7 | 17.9 and 21.9 |

- **Word parts go on longer.** At twenty minutes the sixty were done in the third quarter, and a hundred take until early in the second year. In the first year that takes 6 math skills of 138.

**433. The widget keeps the words of the days it has given out.** Its order is mixed from the whole bank, so more words would have changed today's. The days up to February 24, 2027 keep theirs, and from then on the new words are mixed with the old ones that hadn't come up. Nothing comes twice until all have.

**434. FOLD_VERSION stays 19.** The fold, the graph and everything they read are the same files, byte for byte, so an old log can't come out another way. New skills use prefixes the engine already knew (`cs.`, `logic.`, `vo.`).

**435. A unit test may take 30 seconds, where Vitest's own limit is 5.** The recent false alarms were a slow machine going past 5, and nothing tests speed by that limit. Tests with a longer limit keep it.

**436. What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run. How grids fit at 320 px is worked out from the markup and from measured lengths.

## A calmer Today, and lessons that can be found

Someone new, on a phone, met three things: the lessons were the last of four small links under everything else, the plan was a sentence of six or seven parts in large type, and Settings was long.

**437. The lessons and the games are open from the first day, and while a session is paused.** This changes the first-session rule of decisions 176, 254 and 299. It was there so that the first day stayed about the first session, and what it did was hide half the app from someone who came for a subject. Begin is still the one strong button. In wind-down and after bedtime nothing changes: no lessons and no games, by their addresses either, and Today says nothing about them. The 24 game, a longer read and a piece of writing still wait for a first session's end, and the sprint for times tables.

**438. Under the plan, rows in place of links.** "Lessons" and "Games and puzzles" look as subjects do on the Lessons page, with a line each. Above them, once a subject has been started, is "Go on with Java", for the one used last and only that one.
- **What it opens** is what that page's own button would: a lesson left part-way, where it was; then practice, if some is due; then the next lesson, at its first page. A tap from there leads back to the subject's page.
- **What it says** is the lesson's name, or "Practice". Never how many are left or due.
- **Where it is:** after the plan and its length, before the bedtime question, so a new phone shows both. That question's heading was "One thing first", and no longer is.

**439. Nothing of a subject is fetched to name its next lesson.** Which subject was used last and what's due come from the fold, by the start of each skill's id. The subjects' names were in the main file already. The lessons' names weren't: they were in the Lessons page's file, so they're now one of their own (20 KB, 9 compressed), fetched after Today is drawn, and only once a subject has been started. The line under "Go on with" is there from the start, so nothing moves when the name comes. "18 more" is counted from the list. The first load is 4.5 KB bigger, 1.5 compressed, and its styles 1.4 (0.3).

**440. The plan's heading is how long it takes.** "About 19 minutes", then a line of subjects ("Mental math, math, spelling, then a word and a fact"), then "What's in it", which unfolds to the whole sentence a part to a line. A review of one subject goes by that subject's name, and one of several is "reviews", so the line stays short: under 90 characters on every day of three simulated years. A screen reader hears "About 19 minutes today", with the line as its description. Days of another kind keep a heading of their own: a first day, light review, winding down, catching up, paused, done, nothing to do. A light review of three kinds of card or more says "reviews", with the list in the fold. The planner is as it was. It hands over the parts it already made its sentence from.

**441. The 60-second sprint and the 24 game are under Games and puzzles,** beside the rough guesses, with their own addresses and their own rules. They're games, and two fewer lines on Today. It's one more tap for someone who plays them daily.

**442. "I was right" in a lesson no longer ends a paused session.** A paused session is dropped when anything it rests on changes, and that counts every correction, whoever's it is. It hardly mattered while lessons weren't offered beside one. Now the lesson page brings the paused session's mark up to date with its own correction.

**443. A switch in Settings says what it does in 90 characters or fewer.** What that leaves out, the topics in math and how often each thing comes, is in a fold under the switches, "What each one covers". The names of the switches are the same.

**444. Words on the other screens,** changed where they'd stop someone new. The bedtime question says that lessons and games wait until morning, where it had said the app never locks anyone out. Stats says "a typical problem" and "None yet" for "a standard item" and "None carded yet". Coach says what OPR is before it uses it. The introductions to the games, timed calls and presentation practice are shorter.

**445. What hasn't been seen.** Nobody has looked at this Today on a real phone or in a browser, and its browser tests were written without being run. What it says in each state is tested from the markup.

## Out loud

**450. Speaking out loud has a page, Out loud, at `/aloud`.** 44 things to say in eight units: explain it, tell a story, make a case, ask and answer, short and shorter, two listeners, describe it or read it, and what you made. You say it, hear it back, look at it with a few plain questions, and stop. It's the first part of what PLAN.md calls record-first speaking, in English. How it works is in `docs/aloud.md`.
- **It's all self-checked.** There's no recognition and no reader, so nothing here can say whether a talk was good, and the page doesn't act as if it could.
- **It works without a microphone,** all of it but the hearing back.

**451. A recording stays on the device, and the newest six are kept.** Not synced, not in the log, not in a backup, never turned into text. Six is enough for the task at hand and a few before it, and few enough that nobody has an archive of their own voice to go through. The first take of the task on screen is spared, so that it can be heard beside the last.
- **The log hears that a task was done,** as it does for a piece of writing, with the same marks. The page needs it to offer another one. It's no more than that: not the length, not the ticks, not whether it was recorded.
- **FOLD_VERSION stays 19.** The marks are ones the fold already had. A waiting session leaves out marks that start with `say.`, as it does those of the lesson pages.

**452. Recordings have a database of their own,** as finished writing does (`src/sync/pieces.ts`). A new table in the log's database would have meant version 3: every open tab would have to let go of it first, and an older version of the app couldn't open it again. This one is opened when the page is, so a device that won't open it loses nothing else. The sound is kept as bytes, apart from the list.

**453. One microphone a take, and one button.** Each take asks for its own and gives it back, by the plan's device rules. The recorder is a state machine with the browser behind it, so its tests can be a browser that says no, loses the microphone, goes out of sight or never answers. Whatever ends a take, what was said is kept: a call shouldn't cost someone two minutes of talk. Only leaving with Back drops it.
- **Two taps are one.** A press in the first 0.6 seconds is the second half of a double tap, and a second tap on Stop can't press the button that comes up in its place.
- **Apple's browsers record MP4,** by the browser's maker and not by what it says it can do: newer ones say yes to WebM too, and MP4 is what they've always played.

**454. Two facts about a take, and no more.** How long it was, and the longest pause with its place, when it's a second and a half or more and talking stood 18 decibels over the room. Otherwise nothing is said of pauses. Words a minute would need a transcript, so there's no pace, though the plan lists it. Nothing counts "um", because a number there is what someone hard on themself would work on, and it isn't what a listener takes away.

**455. Stopping is the main button.** "Good enough, stop here", and Enter. "Try it again" is beside it and smaller. After three times through, a line says that's plenty. The first take plays beside the last, and the ones between aren't shown, so there's no row of tries to pick through. What worked is asked before anything else.

**456. Out loud is a row on the Lessons page, and not a subject there.** It has no lessons, no cards and nothing due, so the row says what it is and never what's next. On the widget's list it's a subject like Writing, with 44 tasks.

**457. One browser project has a made-up microphone** (`chromium-mic`, for `aloud-mic.spec.ts` alone). Chromium has flags for one and WebKit doesn't. They're set on a project of their own because they also say yes to every permission, which other tests count on being refused.

**458. What hasn't been heard.** Nobody has recorded with this on a real phone, or used it with a real screen reader, and its browser tests were written without being run. What to try on an iPhone is listed at the end of `docs/aloud.md`.

## Handwriting

**460. Handwriting has a page, at `/hand`.** 114 letters and numerals in two hands, 24 joins, 20 words, 8 sentences, and four longer texts to copy neatly and then fast. A letter goes from watching to tracing to copying to memory, and each step can be passed over. It's the part of PLAN.md's handwriting section that needs no paid reader. How it works is in `docs/hand.md`.
- **Nothing is scored, due or counted.** The learner asked for a faded skill back, and a number beside each letter would make every one a test. After five letters in one go it says that's plenty.
- **From memory comes last,** with yours then shown under the model, since looking for yourself is the part that carries over to paper.

**461. The letters are our own strokes, and no font was used.** The plan had them thinned from a font's outlines, with order and direction put in by hand. Drawn as strokes from the start, they have an order and a direction already, there's no license to carry, and all 114 are a few KB. A stroke is a few points with the pen's direction at each, and John Hobby's formula makes the curve between, so pieces meet smoothly unless a corner is asked for. They were drawn by looking: sheets of letters and words, redone until they read as a school's model.
- **Cursive is the looped, slanted kind.** Where schools differ, it takes the commonest: `r` with a shoulder, `z` with a tail, `Q` like an O with a wave, `H` in two strokes with a loop across. `H` in three strokes and `Q` like a 2 pass as well.
- **The everyday hand is print with small tails,** leaned about 5 degrees, with plain capitals.

**462. The judge says one thing that's right, then at most one to try.** It lays the writing over each usual way to make the letter and lets it stretch, lean and move. What that takes says where it sits, how tall it is and how it leans; what's left over says whether it's this letter at all. White space closed in by the lines says whether an oval closed.
- **It says nothing when it can't tell,** and shows both. Saying the wrong thing to someone writing well costs more than missing something.
- **What's generous was set by made-up hands:** every letter is written shaky, wide, narrow, leaned and by three clumsy hands, and all of it has to pass. None of it was set by a real hand yet.
- **What it can't tell:** a `u` that's nearly an `n`, whether a word can be read, or whether it looks nice. The plan's paid reader was for the second.

**463. Cursive is joined by rule.** Each small letter says how it's come to (a point, a hump, an oval, a tall loop, an eye) and how it's left (at the base line, high, or as a tail), and a table of 15 says how far apart two stand. The line between is one curve. Only an `e` after a high letter needs more: the line dips first, so its eye has room. That's all 676 pairs from 26 letters, and a test looks at each.
- **Capitals join where most schools join them:** A, C, E, H, J, K, M, N, R, U, X, Y and Z. After the rest the word starts afresh.

**464. Once a pen has been seen, only the pen draws,** and a switch lets a finger in. A palm that came down just before the first pen is taken back. Ink is drawn as our own outline, each piece as wide as the pen was pressed, and filled in one color, so a sharp turn can't leave a hole. While a line is being drawn only what's new goes on the canvas.
- **Lines have a real size:** 5.5 mm to the middle line on an iPad, by its 132 px to an inch. A browser doesn't say how big its screen is, so other tablets are a little off. The plan's credit card held to the screen would fix that, for one more thing to do first.
- **Points are kept in the paper's own units,** so a turned iPad makes the writing smaller and loses none.

**465. What's written stays on the device,** in a database of its own, for the reasons in 451 and 452: the newest try of each letter and the newest two copies. Older tries go as new ones come, so there's no pile of them to go back over. Pairs, words and sentences aren't kept.

**466. Letters a minute is a plain fact.** It stands by each of the two copies, and nothing says which is better, how it was last time or what to aim for. The app can't read, so the learner says which word they ended on. No clock shows while writing; after about a minute a line says so, and nothing stops. The plan's +25% in 12 weeks isn't here: chasing a number is how neat goes.

**467. It's a row on the Lessons page, and not a subject there,** as Out loud is. On the widget's list it has 114 letters.
- **FOLD_VERSION stays 19.** The marks are ones the fold already had, and a waiting session leaves out those that start with `hand.`.

**468. What hasn't been seen.** Nobody has written with this on a real iPad or phone, or used it with a real screen reader, and its browser tests were written without being run. The letters were looked at as pictures; the page's layout was worked out from its markup and styles. What to try is at the end of `docs/hand.md`.


## Small programs

**475. Whole programs have a page, Small programs, at `/programs`.** 24 to write in three to six steps each, from a tip splitter to a snake, six of them on robots, and a blank page for any other. The lessons teach one thing at a time, and nowhere could someone write a whole program and see it run. How it works is in `docs/programs.md`.
- **All are original.** The robots are plain classes with made-up numbers: no SDK, no season, no team, and nothing from a course, whose solutions the app must never show.
- **Nothing is counted.** A check says what went in, what came out and what was expected. There's no score, and "Make it yours" has no checks at all.

**476. They run in the app's own reader, not in CheerpJ.** The plan had whole programs waiting for a real compiler in the browser: a runtime from someone else's server, about ten seconds for a first run, and nothing known about it on an iPhone. The reader was here, works offline and starts at once. What it costs is that it knows only a part of Java, so it says which part it doesn't, on the line, as its own lack.
- **It's held to real Java.** Every program after every step, each check and every likely mistake print the same in both, and so do thousands of made slips.

**477. Whole programs may use more of Java than a lesson may.** `StringBuilder`, `split`, a map's entries, enums with fields and a few more are read only when the reader is told to read wide. In a lesson they're still "more than this page knows", so no answer there is judged another way than it was. A whole program also has to have its imports, which a lesson leaves out.

**478. A program is stopped after 2 seconds, 200 million steps or 400 printed lines,** in a worker of its own. Time is the limit that's met. The steps are there for a device with an odd clock, and the lines because a loop that prints can fill a phone's memory well within 2 seconds. If the worker itself doesn't answer, the page ends it 1.5 seconds later, and Stop does so at once.

**479. The code stays on the device.** It's saved at every change, in a database of its own as recordings and writing have, and it isn't synced. The sync there is for writing keeps finished pieces and sends each once. A program changes at every letter, and two devices would need someone to say which one is right, along with new rules on the server. "Copy the code" is the way to another device, and the page says all this in two lines.
- **The log hears that one was finished,** with the marks a piece of writing has. FOLD_VERSION is the same, and a waiting session leaves out marks that start with `prog.`.

**480. An example is never the answer, and one way to write it comes late.** Each step shows its idea on something else. The hints go from the idea, to one run looked at closely, to another problem of the same shape. One way to write it is offered after all three and three different tries that didn't pass, or once the step has passed, to compare. The app never puts it in the box. A test looks for lines of the answer in everything said before that.

**481. Random needs a number to start from, and nothing can be typed in.** With a seed the reader's `Random` gives the very numbers Java's gives. Without one no check could say what's expected, so it's said to be missing, along with `Math.random` and `Scanner`, and with what to do instead.

**482. The editor is a plain text box with numbers beside its lines.** Colored code would be a second copy laid under the first, and on phones the two drift apart. An editor from elsewhere would be a new dependency, larger than the page.
- **Tab steps in,** since it's a whole program and not an answer box, so Esc and then Tab leaves the box. The lessons' box keeps Tab for leaving, as it was.
- **Undo is the page's own,** because the browser's forgets when the page changes the text, and a phone's keyboard has no undo key.

**483. Small programs is a row on the Lessons page, and not a subject there,** as Out loud is: nothing in it is due or next. The Java page has a line that leads to it. On the widget's list it's a subject with 24 programs.

**484. What hasn't been seen.** Nobody has written a program with this on a real phone or with a real screen reader, and its browser tests were written without being run. What to try on an iPhone is listed at the end of `docs/programs.md`.

## Fewer words

**490. A script reads every page for walls of text.** One page had turned out to be a wall of text. `scripts/walls.ts` measures every screen, lesson, trick, question, reason and hint: the words before anything can be pressed, the longest paragraph and the longest sentence, worst first. The limits are 45 words or three sentences to a paragraph. 286 pages were past them, and one is left: a puzzle about two people that code words. `scripts/walls.test.ts` keeps the banks there. What the script can't see is in `docs/walls.md`.

**491. A paragraph is about 28 words and three sentences at most, and a list is a list.** Decision 353's short paragraphs could still hold five short sentences in a row, which reads like a drumroll. Now three is the most. A line that starts with `- ` is drawn as one of a list, in a lesson's idea, a situation, a Java question and a program's step. What a text to read says (SAT and Spanish reading) stays as its author set it, since its shape is part of the question.

**492. Stats, Coach and About say one line first, and the rest is folded.**

- **Stats** has a line for each subject ("12 known, 5 learning"), and opening it shows what the page showed before. Nothing was taken off.
- **Coach** has eight parts, each closed with a line on what's in it, so its list of links to them is gone. The match checklist opens by itself while it has ticks. A part stays open until the app is closed.
- **About** opens with what the app is and how far to trust it. Credits and licenses are folded, all there, with every source and trademark line.

They're `<details>` with a real heading inside, as the units on a lesson page are.

**493. The bedtime question asks one thing: when's bedtime on school nights.** It showed four times to set at once. The other three have defaults and always did. They're said in one line, and "Change the times" opens them. In Settings, all four are open for someone who's set them.

**494. What was cut, and what wasn't.** 76 lesson ideas, about 60 reasons and hints, most subjects' opening lines and the rules of a dozen games got shorter. What went was what the title had said, what came again below, and words about the app. Every fact a question asks for stayed, and so did first aid, medicine, money and privacy lines and what's been checked against a source. Each kind was cut from its worst twentieth, and where that was already two short sentences (most reasons and notes are 13 to 15 words) nothing was cut for the count alone. The word bank wasn't touched here: it was being worked on elsewhere.

**495. A lesson's first example takes the idea to do.** Decisions 343 and 427 did this for tricks and for geometry by hand. 31 plainer math skills could still open on something anyone does in their head: 3 × 5 for the times tables, 10% of 100 for percents, 1.1 + 6.1 for lining up decimals, the mode of five numbers for averages. `src/gen/math/leads.ts` has a line for each that says which problems can be first. The easy ones are still asked. No seed changed: another example is drawn from chances of its own, so the rest of a day is dealt as it would have been. The Everyday skills lesson on scaling a recipe used its idea's own numbers again, 4 people to 6, and now goes to 10. Every other subject's example was read, and stayed.

The 31, worst first: times tables (1.04), adding decimals (2.14), a percent of a number (2.19), squares and roots (4.08), comparing fractions (2.04), averages (22.02), adding with the same bottom (2.06), mixed numbers (2.08), one-step equations (5.07), powers (6.01), quartiles (22.04), charts (22.01), histograms (22.03), common multiples (1.12), fractions as decimals (2.17), lowest terms (2.03), multiplying fractions (2.09), dividing them (2.11), repeating decimals (2.22), number patterns (1.14), primes and factors (1.09), prime factors (1.11), different bottoms (2.07), sales and tips (2.20), proportions (3.04), two-step equations (5.08), roots as powers (6.08), absolute-value inequalities (7.08), parallel and perpendicular (8.09), root equations (14.08) and determinants (16.08).

Seven of those were read again and tightened. A power comes to 130 at most, and isn't the idea's own 2⁵. A 10 no longer leads in one-step equations or number patterns, a repeating decimal starts with 0, and the percent story that needs a total first is left out. The easiest mixed numbers never carry or borrow, so 2.08's example comes from the tier above and always carries. The line for averages had a test for the mean that nothing at that tier could meet, so it's gone.

**496. A letter to watch is drawn large.** On a tablet, "Watch it" drew a letter about 130 px tall in the corner of a page. To watch it, it's now up to 300 px tall and as wide as the page allows. Tracing and copying on Big paper grow the same way. Everyday and Small keep their real size, because the size is what they're for. Out loud and Small programs now open on what to do ("Something to say", "Start with this program"), where they said "Here's one".

**497. What hasn't been seen.** None of this has been looked at on a real phone or tablet, or heard with a real screen reader, and its browser tests were changed without being run. The large letter's size is worked out, not measured on glass. Still long, by the count: the first pages of the weekday tricks (mm.e12 to e14, about 200 words with their examples), and Settings, which has 270 words with something to press all the way down. Both are shorter now (498).

**498. The weekday tricks come a part at a time, and Settings says one line for each thing.**

- **The weekday tricks** (mm.e12 to e14) had everything on their first page. Now the page has three or four short steps and one worked example. The rest is folded below under a title, in the order the questions get harder: the odd months, then January and February. Each fold has its own example, apart from the one line on years ending in 00. No fact was cut, and the questions are the same. In words before the first button: 217 to 131, 189 to 140 and 239 to 125. A folded part is held to the same limits as the page (`later` in `explain-lint.ts`).
- **What that costs:** a question about March can come before that fold has been opened. The steps after an answer name the month's anchor date.
- **Settings** went from 270 words to 183. Each switch says what it does in 42 characters or fewer, or 90 for the shortcuts, and what it said besides is in "What each one covers". What it says about where answers are kept, signing in, and saving or restoring a backup is word for word as it was, and not folded.
- **What hasn't been seen:** neither page has been looked at on a real phone. The browser test for the weekday page now opens the folds, and it was written without being run.

## Words: wrong choices that aren't always the same ones

**500. No taught word is a wrong choice in more than twelve sentences, and no untaught one in more than six.** Readers who answered every question about the first 393 words could cross some words out on sight. “Squander” was wrong in 64 sentences and right in 4, “evade” in 56, “emulate” in 54. 233 taught words were over twelve.
- **Why twelve:** a word is the right choice in four sentences. Twelve wrong ones make it right one time in four where it stands, which is what any of four choices is, so knowing which words turn up often gains nothing. An untaught word is never right, so it gets half.
- **What it did:** always picking the word that's rarest as a wrong choice, knowing none of them, was right 58% of the time over the whole bank. Now it's 22%, where chance is 25%. For someone who has met only the first 393 words it was 50% and is 36%, since the limit counts the whole bank.
- **A meaning is a wrong choice three times at most,** in “closest in meaning” and in the questions about parts, for the same reason: it's the right one about once. “Careful” was at 13.
- **1,532 of 3,970 questions have new wrong choices,** in 593 words and 35 word parts. No sentence, right choice, meaning or example changed. Nearly every new one is a word the bank teaches, so the reason after a wrong pick says what it means. This tightens the limit in decision 432, which was twenty and only for the later words. The bank's file is as long as before, 686 KB (275 compressed, where it was 271).

**501. Three other ways to cross a choice out are gone, and the check looks for each.**

| | Before | Now |
|---|---|---|
| Two wrong choices that mean the same (“sparse” and “meager”) | 538 of 2,772 sentences | 0 |
| A verb told apart by whether it takes an object | 48 | 0 |
| Only the answer can go before “that” | 9 | 0 |
| The right choice is the longest: closest in meaning | 32% | 22% |
| The same, for an unfamiliar word | 30% | 17% |
| The same, for a second sense (18 questions) | 61% | 28% |

- **“A” and “an” gave nothing away before,** and still don't: the sentence shows “a(n)” when the choices differ.
- **What stays:** a sentence that needs “to” or “with” after the word can rule out a verb that never takes it. That's part of knowing the word.

**502. A new version changes no card, due date or history.** All 628 changed entries went up by one. The fold never reads a word's version for anything but the count of each question, and a test plays the same answers at both versions and gets the same state.
- **The sentences already used still count.** That count was kept by version, so a bump would have started the six sentences over and shown one again early. It now adds up every version.
- **As with every bump,** a flagged question from before leaves “Questions to check”, and a session left open with one of these questions on screen doesn't resume: a new one starts, and the answers already given are kept.
- **The 100 words that kept their questions are the ones listed,** since they're fewer. So a word added from now on starts at version 2, which means nothing by itself.

**503. FOLD_VERSION stays 19.** The fold and the graph are the same files.

**504. What hasn't been seen.** Whoever wrote the new choices also read each finished question through, and nobody else has answered them yet. Code can't tell whether a second choice could be defended, so they need fresh readers.

**505. Fresh readers have answered them, and 108 questions changed.** Four answered the 1,532 questions of decision 500 without the answers. Every key held. 15 had a second choice someone could defend, and about a hundred more had a smaller note. 101 words and word parts went up a version (`REREAD` in `words.ts`), with the same ids, and nothing else about them changed.
- **A second answer is ruled out by the sentence.** “New measurements ____ the idea that the lake had no bottom” took “substantiated” as well as “discredited”. Now people said so once, “until” new measurements did.
- **Nobody is the butt of a sentence.** A gullible cousin, an obtuse brother and a slow runner called Turtle are gone.
- **Choices nobody would pick are gone where a better one was free:** “bell-shaped” for belligerent, “luggage” for turmoil.
- **Six noted questions stayed.** “Refrain from”, “contend that” and “ascertain that” are how those words are used, and another choice takes the same little word. “A fraught hour” is the word's second sense, and it's there to be learned.
- **The changed ones have been read again only by whoever changed them.**

**506. Another fresh reader answered 114 of the changed questions, and 13 changed again.** Every key held and no second choice was defended. 12 words and word parts go up a version (`REREAD_AGAIN` in `words.ts`), with the same ids.
- **Two pairs were nearly one question.** “Incessant” had two machines that never stopped, and “refrain” asked for “refrain from” each time. Each keeps one, and the others have a scene and choices of their own. The note on “refrain” no longer says it always takes “from”.
- **The clue and the right choice agree.** The secluded cottage is out of sight, not only far off, and “sensory” covers all five senses.
- **“Fraught” and “ascertain”, left alone in decision 505, changed after all:** the hour has a reason to be tense, and every choice beside “ascertain” can go before “that”.
- **These 13 have been read again only by whoever changed them.**

## Sources and short answers

**510. How to read a source and answer on paper has a page, Sources and short answers, at `/sources`.** The plan had practice in the form of one course's exam. This is for any class: 24 lessons on verbs, tables, graphs, maps, old texts and pictures, a claim with its evidence and reasoning, and time and marks, and 16 longer questions in lettered parts. It stands under Tests, after SAT. How it works is in `docs/exam.md`.
- **No exam or board is named,** and no question copies the look of one. So there's no trademark line, and nobody takes a count here for an exam's score.

**511. The longer questions are on the same page, behind a line under Practice.** As a row of their own on the Lessons page they'd look like another subject to begin. Someone who has done a few lessons is who they're for.

**512. The learner marks their own.** Each part shows what earns its point, one answer that would, and the usual near misses with what they lack, beside what was written. Deciding whether one's own sentence says the thing is the skill, and no reader costs money or gets it wrong.
- **"5 of 7 parts" is all it says,** once every part has a mark, and only of this question. No percent, no grade, no list of counts.
- **"Not yet" opens a box to write it again,** while what was missing is fresh. It's never asked for.
- **Going back to writing after seeing the answers is allowed.** There's nothing to win by it.

**513. The answers stay on the device,** in a database of their own, for the reasons in 479: a page of half-answers changes at every letter. A finished one could go the way finished writing does. But that way holds a title and one text of a set shape, and My writing would fill up with fragments. They can be copied out.
- **The store is Small programs' own, made general** (`src/sync/kept.ts`), so there's one of it to get right.
- **The log hears that one was finished,** as `part.` and its name. FOLD_VERSION stays 19, and a waiting session leaves out marks that start with `part.`.

**514. A near miss is told what it lacks, and never only that it's off.** "Close. That's why there are many deaths. Say that there are more of them than births." Most lost points on paper are near misses, so they're the part most worth writing well.

**515. Maps carry years in circles.** Maps and flags' shapes and its numbers in circles were there already, so two real maps came without a new drawing: when ten countries in West Africa joined the United Nations, and when women won the vote in eleven western states. A map shaded by a value isn't in the kit, and the lessons tell such maps in words.

**516. A skill here comes back at the pace of words and facts,** as Business and Geography do. The engine's own list wasn't touched.

**517. What hasn't been seen.** Nobody has used this on a real phone or with a real screen reader, and its browser tests were written without being run. The questions were written and checked by the same hand, so packets went to three fresh readers after: every key held, and what they found unclear was changed. What to try is at the end of `docs/exam.md`.

**518. A lesson doesn't print what a longer question asks.** Fresh readers found the answers about gold, cholera, the reindeer and Kadesh sitting in the lessons as examples. They're out, and no two parts of one question want the same idea.

**519. Where the people who study it differ, a source says so or leaves the number out.** That goes for the weight of Mansa Musa's gold, who won at Kadesh, and what killed the reindeer. A made-up source says it's made up.

## Go over a few

A finished lesson came back only if its own page was opened again. With twenty-two pages, most weren't, so what was learned there faded without a word.

**520. "Go over a few" is one row on Today, and a sitting of eight questions, eleven at most,** from finished lessons that are due, mixed across the lesson subjects. The row is there only when something is ready, under "Go on with". It says "A short mix from lessons you've finished", and never how many or for how long (decision 438). It isn't part of the day's session, and no plan reads it (decision 254). Wind-down and bedtime hide it with the lessons.
- **Only what's due by the memory model already running.** A card is made by finishing a lesson, so nothing new can be in it. With more than eight due, each subject gets a turn, the one waiting longest first.
- **Two from one subject don't come in a row** unless there's no other way, and no skill is picked twice. Each question has its subject's name over it.
- **A missed one is asked again another way, once,** as on its own page, for the first three. Eight missed used to make sixteen questions, which isn't a few. After three, a miss shows its answer and its lesson and promises no other. It's still down as missed, so it's back soon.
- **It's not there when "Go on with" already offers practice in the only subject that's due.** Those would be two rows for one thing. With something due elsewhere it's back, and the sitting has every subject in it.
- **A lesson that only a newer version of the app has is left out.** One can be finished on another device and come here by sync, and asking it would stop the page. With nothing else due, it's back to Today. Stats leaves it out of its count too.
- **There's no score at the end.** It names the lessons that were missed, each a way in, or says only that they come back. In wind-down and after bedtime the lessons are closed, so there it names none.

**521. Each subject's own rules run its part of the sitting.** `over.ts` decides which skills and whose turn it is. The question, its tries, hints and help, and what goes in the log are the subject's own code, so its page, Stats and sync can't disagree with it. FOLD_VERSION stays 19.
- **Nothing new is saved, on the device either.** An answer is in the log once it's gone on from, or once the sitting is left with the answer showing. A sitting that's left isn't picked up again: what wasn't asked is still due, so the row is still there. If the app is closed with an answer showing, that one answer is lost, and is asked again.
- **A miss has "See the lesson",** which opens the idea and the example over the question and comes back to it.

**522. Java's shorter kinds only: a gap, lines to put in order, what it prints.** Writing a line or fixing one needs a phone's keyboard and a row of signs, which is a lot between a question on money and one on history. Leaving Java out would let it fade like before, and it's the subject with the most lessons. The cost: a due skill can be settled here by an easier question than its page might ask. The Java page's practice still asks for whole lines, due or not.
- **The two by ear are in only where the device has a voice for them.** "I can't listen now" goes on without them, and they stay due.

**523. Only the subjects in the sitting are fetched,** each the same file its page uses, from the offline copy after the first visit. One that doesn't come is left out. The sitting is a file of 5 KB (2 compressed), and the first load is 2.8 KB bigger (0.9).

**524. Stats says how the lesson subjects are going, and About names FIRST.** One folded part has each subject that's been started, with "3 of 24 lessons finished", and nothing on how well or on what's due. It shows before a first session too, since lessons are open from the first day. About had no word on FIRST, though the plan said it did. It now says that the app isn't connected with FIRST, and whose trademark FIRST Tech Challenge is.
- **What hasn't been seen.** Nobody has looked at any of this on a real phone or heard it with a real screen reader, and its browser tests were written without being run.

## Java for a robot that throws

**525. Java has 16 more skills in three units, 125 in 27.** One press for one action, a flywheel that holds a speed and a feeder that waits for it; a table from distance to speed; a launch in steps, the time that's left, and turning to face a tag. They come after unit 24, so nobody's next lesson moves. They go in the order a program needs them, which is nearly the order of what they're worth. Aiming comes last, since the rest works without it.
- **The toggle and the way round 180 were taught already.** The new lessons don't repeat them: one is about asking for a press only once, the other about keeping a heading when the tag is gone.
- **FOLD_VERSION stays 19.** The new skills add names to the log and change nothing in it. The Java page is 105 KB bigger (27 compressed), and the main file is the same size.

**526. A flywheel's dangers are said once, first thing in its first lesson, and after that the programs show it.** Goggles, hands and hair, never at anyone, off at stop. A test runs every key and example with a wheel, and each has to end with it off. An answer that leaves out the 0 at the end, a time limit, or the question about speed never passes.
- **The first lesson gives those rules before it says what a flywheel is for.** Someone who stops reading there has read the part that counts.

**527. The made-up robot has a wheel with some weight, a battery that can be low, and balls that slow the wheel down.** Without those, a power and a speed come to the same, feeding too soon costs nothing, and a wait for a speed always ends. Its numbers are made up and simple: a second and a half to 1500 ticks a second, and a quarter of the speed gone with each ball.
- **`setVelocity` works whatever mode the motor is in,** since the SDK's documents don't say what happens in the others. The lessons always set `RUN_USING_ENCODER`.
- **It has no camera.** A tag is two numbers or null, handed over by a method the lesson calls the app's own.

**528. What the lessons say about a match is one number that was looked up: autonomous is 30 seconds.** The length of the rest is left to the manual, since it can change each season, and no lesson speaks of points, places or pieces of a season's game. All tables, speeds and times are said to be made up.

**529. No new small programs, and what hasn't been seen.** Small programs has a ball launcher, a toggle, a match timer and one that slows down near its target, so a flywheel gate would be the launcher again. A lookup would be new, and can come later. A fresh reader has answered three new questions of each lesson, all 48 right, and nobody has seen the longer ones on a real phone. None of it has run on a real robot: how much to allow around a speed, how long a wheel takes and how strong a turn should be are for each robot to find out, and the lessons say so.

## Logic grids and cryptarithms

**530. Two more kinds of logic puzzle, made by code like the rest.** Logic grids: three or four people, and lists of things, places and times that each of them has one of. Cryptarithms: two words that add up to a third, each letter a digit of its own. Both were in the plan from the start.
- **A grid starts from a true answer.** Clues that are true of it are drawn until only that answer fits, by a solver that goes through every answer there could be (13,824 on the largest board). Then each clue that isn't needed is taken out, and two plain noes about one thing are said as one. An either/or that another clue settles outright isn't used. A test takes every clue of every grid away in turn and finds a second answer each time.
- **What the first 24 solved by hand changed.** Every one was right with no guess, but some were a slog or stiff. So a 4 by 4 has at least three clues that say who has something or put two in order (the gentle one had been nine noes in ten). No grid has more than two "three different people" clues, or more than two of "Of Amara and Bao, one…". No two clues differ by one word. Two either/ors that only come to one plain yes between them ("the stove or the map", "the rope or the stove") aren't used together.
- **The sizes are people by lists:** 3 by 3, 4 by 3 and 4 by 4, with the people as one of the lists. The largest has six blocks and at most ten clues.
- **14 settings,** each with two lists and one in order: an animal shelter, a bake sale, a robot meet, trains, a garden. Names come from many places, and no two in a grid start alike. A clue is one sentence, about someone by name or by what they did ("whoever adopted the rabbit"). No clue has a pronoun for anyone in it. A thing that's taken off a list stays in its place, marked `old`, so a grid that's half done keeps the words it was made with.
- **PLAN.md said that the first puzzles were ported from Simon Tatham's collection.** They never were (decision 173), and it now says so.

**531. A grid's grade is the kind of reasoning it takes, not its size.** Gentle: what's said outright, what's left, and what follows from who's who. Steady: one thing or the other. Tricky: before and after. Tough: two people at once ("Of Amara and Bao, one had the map and the other had the rope"). Under "How hard" a line says so.
- **A second solver sets it,** which only takes steps a person would take, the plainest first, each with its reason. It supposes nothing, so nothing ever needs a guess. A grid is kept when this solver finishes it with its own grade's steps and can't with the grade below.
- **They get harder the way the other puzzles do:** the learner picks a size and a grade, and the last ones picked are there next time. Nothing moves up by itself.

**532. A phone shows one block at a time, under the clues.** A whole 4 by 4 grid is twelve squares wide, 20 px each on a small phone. So the two lists are picked above the block, a square is 46 px high and at least as wide, and what the yeses have put together so far is said in a line for each person. From 900 px up, all the blocks show, beside the clues.
- **A tap goes no, yes, empty.** "Fill in noes" is off until it's asked for. Then a yes marks the empty squares of its row and column, and they go again with the yes, or with Undo. The choice is kept on the device.
- **Check says that something's off, and not where:** there are few enough marks to look through, and the row would often give it away. If two yeses share a row it says that much. A hint is more help and is asked for, so with a mistake on the board it names the two lists to look in.
- **A hint stays when a tap makes a no,** and goes with the yes. It's above the board, and if it went at the first of two taps, the board would move under the finger. That something's off stays too, but "Everything so far fits" doesn't: it might not be true any more.
- **A hint is one step:** the clue it reads or the marks it rests on, and what follows. The noes a yes brings are taken as read. A clue can be ticked off, and Undo takes a tick back too.
- **It's done when everyone has something from every list and it's right.** The noes needn't be marked.

**533. Cryptarithms are made of everyday words the app already uses,** 447 of them, three to six letters long, and a test looks each one up in the app's own texts. Only about 1 in 100 picks of three can add up. So `scripts/sum-trios.ts` finds up to 120 threes for each size and grade beforehand (16 KB), and the app picks the digits and which letters to give.
- **One answer, by a solver that tries every digit.** A second one reasons a column at a time, trying the few digits left in it. The grade goes by how many there are to try: one unknown in a column, then up to a dozen tries, then up to 45, or two letters that share two digits.
- **Gentle gives one to three letters,** Steady two at most, and Tricky one or none. Each one given is needed: without it there's another answer, or a step harder than the grade. A test takes each away.
- **The same sum in other letters is the same puzzle** (907 + 167 = 1074 is PIN + SUN = SING and SON + PIN = POND). So the threes kept for a size and grade are all of different shapes, and the app doesn't make the last sum, or the last three words, over again.
- **Notes, Check and hints** are like the number boards'. A hint is the next letter that can be worked out, with only the steps it rests on.

**534. They share the other puzzles' saved shape, log and Stats.** So "half done", "Hardest finished" and sync work with no new code, and FOLD_VERSION stays 19. A grid keeps a ticked clue, and that a no came with a yes, in the places the other boards use for notes.
- **What's new on the device is two things:** `puzzle.fill`, there only while "Fill in noes" is on, and `puzzle.last.sums`, the last cryptarithm's digits and words, so that the next is another. Neither syncs, so the same sum could still follow itself from one device to another.
- **Undo goes back 200 moves on these two, and 60 on the others.** A 4 by 4 with its noes put in by hand is up to 120 taps. It's the same saved shape, only longer: under 100 KB at most. Past the last one it keeps, Undo says "That's as far back as Undo goes."
- **Their code is a file of its own,** fetched when one of the two first opens, and in the offline copy from the start: 63 KB (24 compressed), styles included. The games' own file is 99 KB (34), and the first load is 0.3 KB bigger.
- **On the build machine** most take under 15 ms. The slowest kind, a steady 4 by 4 grid, takes 40 at the middle and 220 for 1 in 100. It's made in slices like the others, so a slow phone waits a second or so at worst and never freezes.
- **What hasn't been seen.** Someone has solved 36 on paper, before the changes above, and none since. Nobody has seen either board on a real phone, or heard one with a real screen reader, and the browser tests were written without being run.

## Talks before a match, and four questions after it

**535. Coach has eight talks with a made-up partner.** Each partner has a trouble of their own: a first event and nerves, a claim that's too good, hardly a word, no wish for a plan, a plan already made for both, a launcher that just broke, no time, and a robot that's better than yours. They say something, you pick one of three or four lines, and they answer that line. A talk is six to ten picks. It's the role-play that PLAN.md lists under communication.
- **Every way through is written, and none is a dead end.** There are about 106,000 ways through the eight, and a test walks each one with the page's own code: it ends, no line comes twice, and what's settled is what was agreed.
- **More than one line does the job, and the polite ones that don't are still polite.** "You'll do great out there" is kind, and settles nothing. Some of the lines that settle something are statements and some that don't are questions, so asking isn't always the right pick, and a test keeps "fine", "sure" and "I guess" from marking the weak ones. The lines in a set are about as long as each other, they're shuffled, and the longest is one that settles something about as often as chance has it.
- **A line that's bossy or cold gets what a person would do.** Wren says "We'll just stay by the wall, I guess". Nobody explains why it was the wrong thing to say, and there's nearly always a way back.
- **The first three don't run the same list.** Wren's is the plain one, in match order. Jett's is about a number: the alliance needs four tips for a ranking point, so it matters what eight really means, and what happens when the launcher jams. Sol's starts at the chain on the arm, asks about breaking down first and leaves the tips till late.

**536. A talk ends with what's settled, what's still open, and one line to try.** No score, no points, no best way through. What's settled is written on the line that settles it, so the end can't claim more than was said. The line to try is for the thing left open that mattered most with that partner.
- **Saying the plan back is its own line.** The app says the plan as it was settled. When a part is missing the partner asks about the first one, since that's what saying it back is for. The page then calls it something still open, since only one of you may have missed it. What's said back is only what was agreed.

**537. The numbers are the made-up teams' own, and the game's come from the dated config.** "We usually get three" is theirs. How long is left at the whistle and how long a pin may last are read from `biobuzz.ts`, and a test finds any other number. People say "auto" and "hive" out loud, so the talks have no capitals from the manual. There are no team numbers and no team names.
- **What the talks say about the game was held against the official manual,** sections 8 to 10 and 16 and the Team Updates, up to 15. It gives no number of balls that tips the hive, only "enough". So whoever goes second in auto adds the four a robot may hold (`controlLimit`), and isn't promised a tip. The loading zone is about 23 by 11 inches and counts for a robot partly in it, so two robots that park take a side each. A robot that can't launch can still push a little pollen into its own garden (more than eight pushed together may be called hoarding, G411), and one that's stopped can't go park. Section 11, the game rules themselves, wouldn't open, so nothing rests on it but what the Team Updates quote.

**538. After the match is four questions on Coach, kept the way the evidence log is:** settings of their own (`ftc.debrief.<id>`), so they're on the device, and in the learner's own synced log when they're signed in. One answer is enough. "Copy to the evidence log" puts them in that log's box to tag, and nothing is added until Add.
- **Four made-up matches to practice on.** Each question has an answer that says what happened, one that blames, and one that says little. Each gets one plain sentence about what it gives the next match, and none is marked right or wrong. One of the four is a win.
- **What's typed and not logged** stays while a talk or a made-up match is open, and goes when the app is closed. The day it's for stays with it.
- **A double tap is one tap.** "Log this match" saves one, and the second half of a tap on "Back to Coach" opens nothing on the page it lands on (`src/ui/tap.ts`). After Delete, focus is on Undo, and after Undo on the heading.

**539. A finished talk is a mark in the log, as a finished piece of writing is, and nothing of what was picked is kept.** All it does is put "done" in the list. Leaving halfway keeps nothing and says nothing. FOLD_VERSION stays 19, and a waiting session leaves out marks that start with `talk.`. The talks are a file of 77 KB (23 compressed) with 1 KB of styles, fetched when the first one opens and there offline after that. The main file is 7.6 KB bigger (2.0).
- **`node scripts/partner-packets.ts folder`** writes every talk out in full for a fresh reader.
- **What hasn't been seen.** Nobody has used this on a real phone or with a real screen reader, and its browser tests were written without being run. One fresh reader has read the talks and most of what they caught is changed, but nobody has read them since. Whether these sound like the people at a real meet is for someone who's been to one.

**540. The FTC part is checked against the Competition Manual at Team Update 15** (December 24, 2026), read on December 27 from FIRST's own pages: updates 13 to 15, and every rule, table and section that the app cites, as it is now. They were read through a tool that retells a page and quotes parts of it, not from the PDF itself, and section 11 stopped at G428, past the last rule the app cites. `ver` is TU15. No number in `biobuzz.ts` changed.
- **What the updates changed.** 13 changed nothing. 14 restates what counts as a PARK (10.5.4: the robot has to move so it's at least partly in its own LOADING ZONE) and when a match is replayed (T201). 15 says that all of an event's competition fields have to match (T404), and that some fields will have yellow FLOWER pipes, not green. The app says nothing about replays, matching fields or the pipes' color.
- **What it held back.** Nine items rest on 10.5.4: four cards and five generators. Each was read against the text as it is now, then let go. The PARK card now says that the robot has to move there.
- **The old words couldn't be seen.** The updates print the new text without marking what's different, and FIRST's page with the manual at Team Update 7 wouldn't open. So this says what the rule is, not what it was.
- **One thing the manual leaves open:** whether a robot that parks in AUTO and never moves again earns the PARK at the end too. The app doesn't say either way. It's a question for the drivers' meeting or FIRST's Q&A.

**541. A Team Update's changes now find everything that rests on them.** Run on updates 14 and 15, the script found nothing at all, though nine items teach PARK or LEAVE. Four tests in `catalog.test.ts` expect nothing to be held back, so they fail while something is.
- **Two generators had a section's number in with the rules,** where a changed section never looked. The PARK, LEAVE, FLOWER and GARDEN items cited only the points table, and the clock's lines cited no table. They cite both now, and a test keeps rules, tables and sections in their own lists.
- **An update heads a change with the bare number,** as in "13.4" before a title, and the script only knew "Section 13.4". It reads both.
- **What cites no rule can't be found that way:** the talks, the callouts, the selection order and the Java lessons. The script ends by naming them, so they're read by hand. A test holds the Java lesson's 30 seconds of autonomous to the config.

**542. Three things checked whatever changed, and what was put right.**
- **The clock** is 30 seconds, 8 and 2 minutes (Table 9-1). **The ranking points** are at 16 points from LEAVE and PARK, 4 tips and 7 (Table 10-3) at a league meet, a qualifier or a regional championship. The FIRST Championship's aren't announced and a Premier event may set its own, which the first tips card now says.
- **A drive coach** may do the six things that the card lists with the driver station (G423), and never hold a gamepad or touch a scoring element. The card left out that in AUTO only start and stop are allowed (G401), for the coach as for everyone. It says so now.
- **One line was wrong.** It said that PARK is judged once everything comes to rest. That's so for tips, the CELL, FLOWERS and GARDENS. PARK is judged at the end of the match (10.5). It's in the worked answer to one of `ftc.r1`'s questions. No question or answer changed, so its version stays 1.
- **The talks were read against section 11,** which wouldn't open when they were written (D537). Nothing in them breaks a rule: four is what a robot may hold (G407), the pollen that's pushed stays "a few" (G407, G411), nobody gets held (G421), and stop may be pressed in AUTO (G401).
- **The judging process guide** is still the one from October 8, and its pages say what the app does.

## Say it, in Spanish and Italian

**545. Speaking Spanish and Italian is practiced by recording, and nothing listens.** Two pages, `/say-spanish` and `/say-italian`: hear a line in the device's own voice, say it, hear yourself beside it, and say how it went. No speech recognition at all, not even where the plan's check C4 might pass, and no score for pronunciation. A browser's recognition can send sound to a server, and a transcript can't say how a word sounded, so a number would be made up. The page says so once: "You're the judge." How it works is in `docs/say-it.md`.
- **Three kinds, in sittings of six:** 124 lines to say back, 60 questions to answer in your own words with two or three answers to hear after, and 20 errands of two or three turns, two at a time.
- **It's a line under Practice on each language's page,** as Small programs is on Java's, and not another row on Lessons. On the widget's list each is a subject, since each has a page of its own.
- **The words stay hidden until they're asked for.** What's repeated from a page is read, with English sounds, and the ear is what this is for.

**546. A recording is gone when you go on.** It's in the page's memory, one at a time, and never on the device. A second tap right after one that changed the screen does nothing, so a double tap on Stop can't throw the take away. Out loud keeps the newest six, because a talk is worth hearing tomorrow. A line of five words isn't, and a sitting of six would push every talk out. A test reads the files for any way out and any store.

**547. Got it, Close or Missed is a mark in the log that was there already, and FOLD_VERSION stays 19.** `placed` the first time and `rebuilt` after that, as for Out loud's tasks, and `setback` for a miss. Nothing new is stored on the device.
- **A missed one comes back on another day,** three at most in a sitting, and it's done with as soon as it's Got it or Close. The two are the same to the log: the difference is for the learner's ear, and keeping it would only be a finer way to be hard on yourself.
- **It feeds no skill and no review,** though the plan has self-ratings count half. Six quick judgments a sitting would say more about the day than about the Spanish.
- **Ten errands, two at a time,** so the sixth sitting of them starts over with the ones said longest ago.
- **What's next starts with lessons that are done,** short lines first. With none done, it starts at the top of the course. Nothing is locked, because a line you can say is a fine way to meet a lesson.

**548. One thing to listen for, in that very line.** Each turn has one note, on one word: the rolled rr, the double letters of *penna* beside *pena*, where the weight falls, a vowel that isn't an English one. Each kind of note was read in at least two places, which `docs/say-it.md` names. A test holds each to its word's spelling, and each Spanish word drawn in beats to the rule for its stress.
- **A word drawn in beats is read the English way, every letter of it:** "ow-toh-BOOS", "cheet-TAH", "hoo-GAH-bah-mos". The first ones mixed the two ("au-to-BUS", "per-CHE"), which says "bus" and "church" to an English reader. A test reads them back by English sounds and compares the word. The first in a sitting says that the capitals are the strong beat.
- **Left out because the device's voice may not show it, or the books don't agree:** a question's tune, doubling across words in Italian, open and closed e and o, an s between vowels, and which z a word has.
- **Every line stands under the latest lesson it takes,** and a test looks for the grammar of later ones. It knows the forms it looks for and no others, so a reader is still needed.

**549. What hasn't been seen or heard.** Two fresh readers went over every line and note, and the code was reviewed; what they found is fixed. Nobody who grew up with either language has read the lines (`scripts/sayit-packets.ts` writes them out), nobody has used this on a real phone, and its browser tests were written without being run. What to try on an iPhone is at the end of `docs/say-it.md`: above all, whether the voice is as loud after a recording as before one, and whether the notes are true of what that voice does.

## The scratch pad

**550. Math has a scratch pad: paper to work a problem out on, never graded and never read.** It's on math questions, mental math's, and SAT's math half. It opens under the question on a phone and beside it from 900 px, and stays open for the next question, with a clean page. It's closed until someone opens it. How it works is in `docs/scratch.md`.
- **Not against a clock:** not while the countdown shows, nor in the first check, whose silent times set what later ones are held to. Not in Sprint or in games.
- **The button is in the head,** at the right, where untimed questions have nothing. A row of its own under the question would have pushed the last keys off a small phone.
- **The keys stay at the bottom of a phone's screen while it's open,** the way they do under a picture. On a wide screen the paper and the keys are one column that stays put.
- **The paper grows by a press.** Growing as someone draws near the end would move it under the pen.
- **The questions in lettered parts don't have it.** They're another component, and an answer there is written in words.

**551. What's drawn is gone when the question is.** It's in the page's memory, one question's at a time, and nowhere else: no store, no sync, no log. It's scrap paper, and a pile of it would be one more thing to look back over. After a miss it stays beside the steps until Next, and a question that's paused, or left to look at its lesson, still has it. Whether the pad is open, the grid, and who draws are kept on the device alone.

**552. Opening it is thinking time like any other.** The answer's time runs on as it would with paper on the desk, and nothing records that the pad was open. Leaving those answers out of the times would need a mark in the log, and would say that working on paper counts for less.
- **What that does in mental math:** working one out by hand is slower, so a trick the warm-up is trying out may get its lesson and not be taken as known. That's fair: the lesson is about doing it in your head.
- **FOLD_VERSION stays 19.** The pad's file is fetched when it's first opened, so a question without it is as quick as before.

**553. Handwriting's ink is shared, and not copied.** The canvas and its wiring moved to `src/ui/pen`, and the rules for who draws were in `src/app/ink.ts` already. Handwriting works as it did, except that its ink now also changes color when the app turns dark at bedtime by itself.
- **The eraser takes whole lines.** Cutting one in two needs a finer hand than a fingertip, and a redrawn digit is quicker than a mended one.
- **Once a pen draws, a finger on this paper scrolls,** since the paper can be longer than the screen. On Handwriting's it still does nothing. Which touch is a palm goes by its width and by when the pen last lifted, and both numbers are guesses.
- **What hasn't been seen.** Nobody has used it on a real phone or iPad, or with a real screen reader, and its browser tests were written without being run. What to try is at the end of `docs/scratch.md`.

## Mixed sets for the SAT

**560. The SAT page has mixed sets: ten questions of one half, in the test's own mix.** A line under Practice opens them. How they work is in `docs/sat.md`.
- **The mix is the makers' published one.** Two questions for each part and a draw for the rest come to 28, 26, 26 and 20 of a hundred in reading and writing, and 35, 35, 15 and 15 in math. The order is the test's too: math from easy to hard, and reading and writing part by part.
- **Most of it was in the app already,** and is borrowed with its key and its reasons. New are the math the lessons don't have, notes put to a goal, and 11 longer texts. Every question of grammar is asked the same way, since telling which rule it's about is the point.
- **Every question belongs to one of the page's lessons,** so there's always something to go over. Parallel lines go under shapes and inequalities under lines, though those lessons don't teach them yet.
- **No old poem or novel,** since the app has none, and none was fetched for this.

**561. A set starts in the middle and moves with how the last one went.** Someone quick is bored by easy questions, and the lessons have enough of those. Four steps, one up at eight right and one down at four. A set with more than two blanks moves nothing down: it was cut short, and says little of how hard it was. The step is a setting in the log, so another device knows it, and the page never says that there is one: a step would be read as a score.
- **What's been met comes last,** and what's been met least comes first among that. The log knows which written questions have come up, and how often each made kind has. What the last set asked is known from the device. That was there already, and nothing had to be added to the fold. A text counts as read whichever of its questions was asked, and nothing read comes back while its part of the test has something unread, even if that's easier or harder than the step asks for.
- **The top step has five that turn on an idea.** Two fresh solvers worked through twelve sets between them without the key, matched it on all 120, and said that the math stopped at one or two steps. So seventeen harder kinds were made, and four borrowed ones went down a level. The first step still has none.
- **Seven now, and five of those are past the rest.** Solvers said twice that the math stopped around the middle of the real test's hard part. What was missing was letters: a constant that's never given, an answer in terms of k. So twenty-three kinds were made that a calculator doesn't open, and the step below the top has one of them. A set that's nearly all of the hardest is hard on purpose. Four or fewer right and the next is easier.
- **No kind of math twice in three sets, while there's another.** The log counts how often a kind has come up, and not when. So the device keeps the names of the last two sets' questions, a dropped one's too. Where a deal of ten can't do without a repeat, it's dealt again with other places typed, up to twelve times.
- **Six more that chain two or three ideas.** A solver matched the key on 40 questions of the top step's math, and still put it a little below the real test's last ones. So a constant now has its condition hidden: a line that meets a parabola once, a circle that touches an axis, two solutions a given distance apart, sides that are the same for every x, one line through three places, and growth told at two times that aren't the start.
- **A long way there is numbered.** Three lines were enough for the others. These have their idea in one line, and up to six short steps under it.
- **Verbs are whole in a set.** “Has beginning” is no real choice on the test, so a set has “are beginning” and “have begun” in its place. The grammar pages keep the broken ones, since there the numbers have to come out two and two.
- **One idea comes once in a set.** f(g(x)) came twice in one of those twelve.
- **The levels are a judgment,** made question by question and tier by tier. No one has been timed on them. The log has the level of each answer, so they can be put right later.

**562. Ten answers in the log, none of them a review, and FOLD_VERSION stays 19.** They go in together, at "See how it went", as the same event that a lesson's answers use, with no grade. A set mixes on purpose, so a miss may be a misread question and not a forgotten lesson. Moving a review for it would punish trying. The lesson is named at the end, to open or not.
- **A blank counts as missed,** as on the test, and is in the log as "left blank".
- **A set that's going is on this device alone.** It's kept as names and seeds, and made again from them. If a new version of the app would ask something else, it's dropped, and the page says so. A sum of each question's words and its answer tells.

**563. No clock unless it's asked for, and no score.** "7 of 10", what to go over, and why. The page has no percent, no rank, no level, and nothing about the test's own score, since nobody has checked these questions against it. The time counts up in gray, and the test's pace is said once at the end. Nothing runs out.
- **The mark for coming back is a box with a tick,** not a flag in a color, and the list says it in words.

**564. What's been checked, and what hasn't.** Code works out every made question a second way, 200 seeds of each. No right answer among what's made here stands out by its length, and one kind that did was mended. The 11 texts and the borrowed passages were then read by two fresh solvers, twelve sets between them. Every answer matched the key, and what they tripped on was reworded: tables whose choices used other words than the table, a second sentence that would also do, wrong choices no one could take for right. Two more solvers read six sets at the top step. A fifth had only math, four sets of it, and matched all 40. What gave an answer away was mended in the maker and is held by a test for every seed: a sine over 1, a choice with no k in it, a height over the top, a pair of angles that stood out. The six newest kinds in `top.ts` have been worked out only by code, so two sets with all of them are written out for the next reader. Nobody has used this on a real device, and its browser tests were written without being run.

## Word parts, all 150

**565. The word bank has the plan's 150 word parts.** The last fifty are seventeen prefixes, thirty roots and three suffixes, picked for the words they open in biology, history, math and the SAT: hyper- and hypo-, “jur” and “leg”, “volv” and “solv”. They come after the first hundred, whose order hasn't moved. These are the new numbers for decisions 186 and 432.
- **Look-alikes are told apart.** In- is “not” or “into”, “ped” is foot or child, and ante- isn't anti-. So are hyper- and hypo-, inter- and intra-, bi- and “bio”. Each has a note, the two of a pair are taught in different turns, and when the later one's meaning is asked, the other's is always one of the wrong choices (`TWINS`).
- **The part gives the answer, and the sentence doesn't.** “The law covers only intrastate trade” fits all four choices, and only “intra-” picks one. The right choice is the longest in one question in ten and the shortest in one in twelve.
- **Doubtful histories are out.** “Territory” may come from a word for frighten, so “terr” has terrain and terrier. “Pedant” and “torch” are out too, and so is a note that said “temper” has nothing to do with time. About 60 words and endings were looked up in an etymological dictionary, and 27 facts and definitions have a page of their own (`data/words/sources.json`). The other words went by three lists of roots or common knowledge, not one by one.
- **The days are as long as they were.** Turns at word parts come as often as before, three parts at a time, or four at ten minutes. The first simulated year is the same day for day. Then the turns that only reviewed teach something new:

| Session, over two years | Median and 95th percentile, 100 parts | The same with 150 | Parts met | Math lessons, before and now |
|---|---|---|---|---|
| 10 minutes | 9.1 and 12.2 | 9.1 and 12.2 | 87 | 182, 182 |
| 20 minutes, two learners | 18.2 and 22.8, 18.1 and 22.8 | 18.0 and 22.8, 17.8 and 22.8 | 150, in about 580 days | 270 and 284, 274 and 287 |
| 30 minutes | 21.8 and 31.7 | 21.1 and 31.4 | 150, in 544 days | 282, 268 |

- **What it weighs.** The bank is 720 KB (289 compressed), from 686 (275), and is fetched by the same screens as before. The main file grew by less than a kilobyte. FOLD_VERSION stays 19.

**566. The first hundred parts, read with fresh eyes: 47 questions changed.** Every meaning and history held. What was wrong was the help.
- **41 sentences said what their word means.** “Our multilingual guide switched from Greek to Thai to Spanish” can be answered without “multi”. The sentences are shorter now, and most of their choices are the same. About as many older ones still lean on their sentence a little, and stay.
- **Five words were asked about or explained twice,** mostly under two parts, so the second time taught nothing. Teleport, protracted, circumlunar, mellifluous and symposium took the places of exports, retract, circumspect, confluence and symbiotic. “Retrospect” kept its place and got choices that somebody could pick.
- **Some choices didn't test the part.** For “ornithology” all four were “the study of” something, which is all that “-logy” says.
- **37 parts went up a version** (`SAID` in `words.ts`), with the same ids. Which questions someone has answered carries over, as in decision 502. The other 63 were the same to the letter until decision 567, and all 693 words still are.
- **Nobody has answered these or the new ones but whoever wrote them.** They need fresh readers. How the longest headings (“tact, tang, tag, tig”) sit on a small phone hasn't been seen on a real one.

**567. Word parts after a blind reader: the part has to give the answer.** The reader matched the key on all 426 questions. Many could be answered with the asked word covered up, though, so the first hundred were all read again for that.
- **256 questions changed, 240 of them in the first hundred parts,** most by cutting the sentence short. “The river bisects the town, with half the houses on each side” is now “The river bisects the town”. Some got new choices, so that each fits the sentence.
- **The first question about a part gets no clue either.** It comes right after the card that explains the part, so the card is the help.
- **Suffixes keep a hint where they need it.** “-ate” can't say what “desiccate” means, so the potter's clay still cracks in the sun. About fifteen stay for that reason. “Favoritism” and “archivist” lost theirs.
- **Three forms had two right answers:** “postponing”, “misinterpreting” and “biographer”. “Pedestals” and “composing” could be argued for, and are gone as well.
- **Histories.** Perplex and complex come from a word for braid, and not from the one for fold, so “plic” has duplex, and asks for the form “duplication”. “Morph” is no longer an example of itself. “Omnibus” now says that it's Latin for “for all”.
- **Two new checks, by code:** a right choice that repeats a piece of the asked word when no wrong one does (it found emissary with “mission”, and inexplicable with “explain”), and an “-ing” form before “of”.
- **98 of the first hundred parts are one version up from what's live** (`SAID` in `words.ts`), once for this and decision 566 together. The last fifty haven't gone live, so theirs stays at 1.
- **Left alone:** antidote, which the word list also teaches, and a few sentences that lean a little but leave two choices standing (vision, chronic, the diplomat).
- **Nobody new has answered these yet.**

## Longer reads and letters in Spanish

**570. Two pages under Practice on the Spanish page: sixteen texts to read, and twelve emails to answer.** How they work is in `docs/cartas.md`.
- **Under Practice, beside Say it,** and not on the Spanish reading page. The texts there are lessons about one habit each. These use what the whole Spanish page teaches.
- **Things people meet:** rules by a pool, a notice, a recipe, a group chat, a label, a match report, notes in an elevator. They go from the present to the past to the subjunctive, and each names the latest lesson it needs.
- **Just reading is a whole way through.** Its button stands beside the questions', and the text counts as read either way. Someone tired of being asked things can still read.
- **Three choices to a question, and not four.** A third wrong choice that nobody would pick only makes the page longer.
- **Questions are in English for the first six and in Spanish after.** Reasons are always English and quote the line.

**571. A harder word tells its meaning in its line when it's pressed.** The Spanish page has "Word by word" under a sentence, which would be a table under a text. Here the meaning comes right after the word, in brackets, so nothing covers the text on a small phone and a screen reader reads it where it stands. No text has more than sixteen, and one word tells one meaning: the one it has there.

**572. The app grades no letter, and says so once.** The learner looks for a few things in their own words, sees one answer, and says how it went, as in Say it. Code says three things at most, under "Worth a second look": a question with no ¿, a `tú` beside an `usted`, and a word that's missing an accent it can't do without.
- **Each is narrow on purpose.** `Numero`, `practico` and `ultimo` are words without their accents, so the check on accents says nothing of them, though it's usually a slip. It goes by a list and not by an ending: `televicion` needs more than an accent. A flag on a right sentence would cost more than ten that were missed.
- **None says "wrong".** The ¿ is often left out in messages, and `tú` and `usted` both stay if they're for two people. The flag says that.
- **125 right sentences,** written to trip it, have to come through with nothing said, and so does every line on the two pages.
- **The right "you" is told after, and not before.** Choosing it is part of the answer.

**573. An answer to a letter stays on its device, and isn't synced or backed up.** Drafts in Writing stay on the device too, and only finished pieces go to the learner's account, to be read again. A reply to a made-up landlady isn't one of those. It's kept until it's cleared, one to a letter, in a database of its own. The log hears that a letter was answered or missed, and never a word of it.
- **Reading questions are in the log as attempts with no grade,** so nothing comes due, and a question that goes wrong can be reported and found. FOLD_VERSION stays 19. A session that's waiting isn't changed by any of it, and a day with only these isn't a day studied, as with reading.

**574. What's been checked, and what hasn't.** Every line of Spanish was read twice by whoever wrote it, and doubtful usage was looked up, mostly at the Real Academia (`data/lessons/cartas.json`). That turned up one: a diver is `la buzo`, and `buza` is another word. Code checks marks, accents and spelling, that no form comes before its lesson, that each question rests on one line, and that each letter's answer keeps to its "you". Nobody has used it on a real device. The packets for a reader come from `scripts/cartas-packets.ts`.
- **A fluent reader who hadn't seen it answered all 64 questions as the key has them.** One question had a second choice that could be argued for (the clock's last), and about thirty lines had something smaller. All are put right.
- **Full stops go after the closing quotation mark,** and also after “¿…?”, as Spanish has them. A test keeps them there, here and in Spanish reading, which had five inside. Three of those were choices of `es.r.tone`, so it goes to version 2. The other two are in texts, and no question or answer changed. Its other Spanish has none: the Spanish page, listening and Say it.

**600. The widget's Next button goes through every trivia question.** Asher had been through the 60 days in `/widget.json` and wanted the rest. That file stays as it is: a day's question has to be short, and under half of the facts were left out for it. All of them are in a second file, `/widget-trivia.json`, which every build writes from the same bank. The widget reads it a part at a time, and notes on the phone which ones it has shown, so none comes back until all have come. Nothing about anyone goes in the file.
