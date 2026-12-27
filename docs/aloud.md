# Out loud

44 things to say, at `/aloud`, on the Lessons page right after Speaking and people. You read a task, think, say it, and hear it back beside three plain questions. It's practice: nothing is scored, timed against or compared with anyone. It isn't part of a session, and it closes in the evening when lessons do.

## The files

| File | What it holds |
|---|---|
| `src/gen/aloud/bank.ts`, `kit.ts` | The tasks in eight units, and what a task is made of |
| `src/subjects/aloud/catalog.ts` | Which task is offered next, and what the log hears |
| `src/app/recorder.ts` | One take: asking, recording, and every way it can end |
| `src/app/pause.ts` | The longest pause, where it can be told |
| `src/app/clip.ts` | Playing one back |
| `src/sync/takes.ts` | The recordings on this device |
| `src/ui/aloud/` | The page, the task, looking back (`Say.tsx`), a sitting's own rules (`sitting.ts`), the words about recordings (`words.ts`). The bar while it records (`Bar.tsx`, `take.ts`) and the player are shared with Say it, in Spanish and Italian (`docs/say-it.md`) |

It's a file of its own, 52 KB (18 compressed) with 2 KB of styles, fetched when the page first opens and kept for offline use. The main file grew by 0.5 KB (0.1 compressed).

## Where a recording goes

**It stays on the device.** It isn't synced, isn't in the log, isn't in the backups Settings saves, and isn't turned into text: a browser's speech recognition can send what it hears to a server. A test reads the files for any way out. The page says so in a line.

- **The newest six are kept,** in a database of their own (`brainsmithing-aloud`). A seventh takes the place of the oldest, except that the first take of the task on screen is spared until you leave it. They stay until newer ones push them out or you delete them. A browser can also clear a site's storage by itself, and then they're gone.
- **Delete is at once,** for one. "Delete all recordings" asks first.
- **With no room,** the take can still be heard until the task is left, the page says that it wasn't kept, and the ones before are untouched.
- **The log keeps that a task was done,** and nothing else: no length, no ticks, not whether it was recorded. It's what lets the page offer another next time. A session that's waiting isn't changed by it.
- What a phone's or a computer's own system backup copies isn't the app's to say.

The log's database is still at version 2. A database apart needs no upgrade, so an old device keeps everything, no other tab has to close, and an older version of the app still opens.

## A take

- **The microphone is asked for when Record is pressed,** each time, and given back when the take ends. Whatever the app was saying or playing stops first, since Safari has muted a recording made while the page talks (WebKit 218815).
- **It ends by itself** when the page goes out of sight, when a call or another app has the microphone for a second, when the browser gives up, and after three minutes. What was said by then is kept, with a line on why it stopped.
- **Leaving with Back drops it.** Esc ends a take first, and leaves on a second press.
- **It says "Recording" once the browser has begun,** and "Waiting" until then, so the first words aren't lost. A browser that hasn't said so after a second and a half is taken to have begun.
- **A second tap is ignored** for 0.6 seconds, and while it's asking or stopping.
- **MP4 on Apple's browsers, WebM or Ogg elsewhere,** and only a kind that the same browser says it can play. At 64 kilobits a second, where the browser goes by that, three minutes is about a megabyte and a half.
- **A line moves with your voice,** and the words "It hears you" say the same. With reduced motion asked for, the line stays still. After five seconds of nothing it asks if the microphone is covered. Where the browser can't tell how loud it is, it says nothing about it.
- **The time shows and isn't read out.** A screen reader hears "Recording." once, so that it doesn't talk over the talk.
- **The screen stays on** where the browser allows it.

**With no microphone** the task is the same: say it, press "I've said it, no recording", and look back at it. The page names what's wrong (off, missing, busy) and one thing to do. On an iPhone's Home Screen that's closing the app and opening it, which asks again (WebKit 327237).

## Looking back

- **What worked comes first,** as one question. Then three about what a listener would get: "Would someone who's never tied one know the first step?" The ticks aren't kept, and nothing adds them up.
- **The first take plays beside the last,** and not the ones between.
- **"Good enough, stop here" is the main button,** and Enter presses it. After three times through, a line says that's plenty.
- **Two facts at most:** how long it was, and the longest pause with its place. The pause shows only if it's a second and a half or more and talking stood well clear of the room (18 decibels). In a noisy room, or with a reading missing, it says nothing. Beside it stands what the lesson on pace says: a pause feels longer to you than to them.
- **There's no pace.** Words a minute needs the words, and there's no transcript. Nothing counts "um", either.

## A task

```ts
say('shoelace', 'A shoelace, by phone', 'Someone on the phone has never tied a shoelace…', 60,
  ['newcomer', 'After each step, say what the lace looks like now, so they can tell they’re still with you.'],
  ['Would someone who’s never tied one know the first step?', '…', '…'])
```

A key, a title, what to say, how long, the lesson it leans on with one idea in one sentence, and three questions. It can have something to say it from (`show`): facts in no special order, or a text to read aloud. It can have more than one turn, each with a name and a length, like the story told in 60, 45 and 30 seconds. One hands over a question unseen (`deal`).

- **A length is 15 seconds to two minutes, and a guide.** Nothing stops there or says it went over.
- **Every question is a yes that a listener could give.** "Could they tell when it was over?", not "Was it clear?"
- **Don't ask for anything private.** Where a true story is asked for, a made-up one will do.
- **The robot judge's questions** name no team, event or program, and any robot will do.
- **Everything to read or retell was written for the app,** and nobody in it is real, so there are no sources to list.
- **Never take away or rename a key** once it's been live: it's in people's logs.

## What only a real device can show

Its browser tests were written without being run, and nobody has used it on a phone. Try these on an iPhone, in Safari and from the Home Screen:

- That a take records, plays back in full, and isn't cut at the start or the end.
- Whether listening for loudness beside the recording changes the recording.
- Whether the "heard" and "nothing heard" levels (0.01 and 0.002 of full) fit its microphone.
- What happens on a call, on locking the phone, and with a headset pulled out, in the middle of a take.
- How often it asks for the microphone, and whether closing the app does make it ask again.
- Whether it plays out loud with silent mode on, and from the loud speaker after a recording.
