# How computers work

24 skills in six units: everything is numbers, inside the machine, networks, the web, staying safe, and what apps are made of, the last with how AI that writes works and how it goes wrong. What the lesson pages share is in `docs/lessons.md`.

It needs no code to know first and nothing to install. No company's product is named as the way it's done, and no AI model is named at all.

## The toy CPU

`src/gen/computers/cpu.ts` is a machine with a few instructions, written for the lesson on the CPU. Programs are made at random, run by it, and run again in the test by a second one written another way (`check.ts`).

## Where the facts are from

`data/lessons/computers.json`. The standards themselves where there is one to read (UTF-8, TLS, NIST on bytes and passwords), the people who make the thing (Git, PostgreSQL), MDN for the web, OWASP, CISA and the FTC for safety, a university textbook for language models, and Wikipedia for how a gate or a CD works.

## What will date

Security advice moves. `mfa`, `nist-pw`, `hash` and `update` are the ones to read again now and then. What's said about AI that writes is about how it works, not what it can do this year.
