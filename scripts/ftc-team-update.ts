// After a Team Update: lists every FTC item citing a rule, table or section it
// changed, and with --write holds them back from sessions (src/subjects/ftc/stale.ts)
// until a re-check. The update is downloaded by hand into private/ftc/ (gitignored);
// its text never goes in the repo.
//
//   npx tsx scripts/ftc-team-update.ts --ver TU13 private/ftc/TU13.pdf
//   npx tsx scripts/ftc-team-update.ts --ver TU13 G410 table:10-2 section:11.4.3
//   add --doc JPG for a judging process guide update, --write to write stale.ts
//
// A Team Update also names rules it only mentions in passing, so this errs
// toward holding back too much: the re-check clears what didn't change.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { citing, refsFrom, refsIn, staleFile, type Doc, type Refs } from '../src/subjects/ftc/team-update.ts'
import { STALE } from '../src/subjects/ftc/stale.ts'

const args = process.argv.slice(2)
const take = (flag: string) => { const i = args.indexOf(flag); if (i === -1) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? null }
const write = args.includes('--write')
if (write) args.splice(args.indexOf('--write'), 1)
const ver = take('--ver')
const doc = (take('--doc') ?? 'CM') as Doc
if (!args.length || (doc !== 'CM' && doc !== 'JPG')) {
  console.error('usage: ftc-team-update [--ver TU13] [--doc CM|JPG] [--write] <update.pdf | update.txt | G410 table:10-2 section:11.4.3 …>')
  process.exit(2)
}

let refs: Refs
if (args.length === 1 && /\.(pdf|txt)$/i.test(args[0])) {
  const text = args[0].toLowerCase().endsWith('.pdf')
    ? execFileSync('swift', [new URL('./pdf-text.swift', import.meta.url).pathname, args[0]], { encoding: 'utf8', maxBuffer: 64 << 20 })
    : readFileSync(args[0], 'utf8')
  refs = refsIn(text)
} else refs = refsFrom(args)

const named = [...refs.rules, ...[...refs.tables].map((t) => `Table ${t}`), ...[...refs.sections].map((s) => `Section ${s}`)]
console.log(`Named in the update (${doc}): ${named.join(', ') || 'nothing'}`)
const found = citing(refs, doc)
if (!found.length) console.log('Nothing in the app cites those.')
for (const f of found) console.log(`  ${f.id}  ${f.what}`)
// These cite no rule numbers, so only a reader can check them.
console.log('Not searched, so read them against the change: the talks and made-up matches (src/gen/partner), the callouts and drill (calls.ts), selection.ts, scoring.ts, and Java units 25 to 27.')
if (write) {
  const ids = [...STALE, ...found.map((f) => f.id)]
  writeFileSync(new URL('../src/subjects/ftc/stale.ts', import.meta.url), staleFile(ids, ver))
  console.log(`Wrote ${new Set(ids).size} held-back ids to src/subjects/ftc/stale.ts. Re-check each, then empty it and update biobuzz.ts's ver and checkedOn.`)
}
