#!/usr/bin/env node
// Public docs and content refer to Asher by name or they/them. Fails on
// he/his/him/himself. Spanish and Italian content is skipped ("he comido"),
// and a line marked "pronoun-ok" (a quoted third party) is allowed.

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOTS = ['docs', 'content', 'PLAN.md', 'README.md', 'ATTRIBUTION.md']
const SKIP = /(^|\/)(es|it|spanish|italian|third_party)(\/|\.|$)/
const WORDS = /\b(he|his|him|himself)\b/i

export const check = (text) => text.split('\n').flatMap((l, i) => (WORDS.test(l) && !l.includes('pronoun-ok') ? [{ line: i + 1, text: l.trim() }] : []))

function files(root) {
  let st
  try { st = statSync(root) } catch { return [] }
  if (st.isFile()) return /\.(md|json|txt)$/.test(root) ? [root] : []
  return readdirSync(root).flatMap((n) => (SKIP.test(join(root, n)) ? [] : files(join(root, n))))
}

if (process.argv.includes('--self-test')) {
  const bad = check('Asher said he would do it.\nHis plan.\nThe dad and him.')
  const good = check('Asher picks the theme.\nThey/them throughout.\nThe helper ran.\n"He left," the coach said. pronoun-ok\nthe shepherd and history')
  if (bad.length !== 3 || good.length !== 0) { console.error('pronouns self-test failed', bad, good); process.exit(1) }
  console.log('pronouns self-test: ok')
} else {
  let n = 0
  for (const f of ROOTS.flatMap(files)) for (const p of check(readFileSync(f, 'utf8'))) { console.error(`${f}:${p.line}  ${p.text.slice(0, 120)}`); n++ }
  if (n) { console.error(`pronouns: ${n} line${n === 1 ? '' : 's'} use he/his/him; use Asher's name or they/them (mark a quoted third party with pronoun-ok)`); process.exit(1) }
  console.log('pronouns: clean')
}
