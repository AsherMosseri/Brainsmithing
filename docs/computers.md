# How computers work

24 skills in six units: everything is numbers, inside the machine, networks, the web, staying safe, and what apps are made of, the last with how AI that writes works and how it goes wrong. What the lesson pages share is in `docs/lessons.md`.

It needs no code to know first and nothing to install. No company's product is named as the way it's done, and no AI model is named at all.

## The toy CPU

`src/gen/computers/cpu.ts` is a machine with a few instructions, written for the lesson on the CPU. Programs are made at random, run by it, and run again in the test by a second one written another way (`check.ts`).

## What its test adds

- What's said about an answer never points at a place ("the last one"), since choices are shuffled.
- A wrong answer that happens to be right this time, like 00 back to front, is taken off the list of slips as the question is made (`slips.ts`).
- No "1 minutes", and no word to decode made only of A to F, since that would be read as hex.

## Where the facts are from

`data/lessons/computers.json`. The standards themselves where there is one to read (UTF-8, TLS, NIST on bytes and passwords), the people who make the thing (Git, PostgreSQL), MDN for the web, OWASP, CISA and the FTC for safety, a university textbook for language models, and Wikipedia for how a gate or a CD works.

## What will date

Security advice moves. `mfa`, `nist-pw`, `reuse`, `hash` and `update` are the ones to read again now and then. So is `delete`: what happens to a deleted file depends on the drive, so the question names an older, spinning one. What's said about AI that writes is about how it works, not what it can do this year.
