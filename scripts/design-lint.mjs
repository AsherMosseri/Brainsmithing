#!/usr/bin/env node
// Fails CI on the marks of an AI-made interface (see PLAN.md, Design).
// Usage: node scripts/design-lint.mjs [--self-test]
// A line can opt out of one rule with a comment naming it: "design-lint: allow <rule>".

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const ROOTS = ['src', 'public/samples', 'index.html']
const EXT = new Set(['.ts', '.tsx', '.css', '.html'])
const SKIP = /(^|\/)(node_modules|dist)(\/|$)|\.test\.tsx?$|^src\/gen\//

const BANNED_PHRASES = [
  "welcome back", "let's dive in", "let’s dive in", 'great job', 'awesome!', "you've got this", 'level up',
  'supercharge', 'unlock your', 'seamless', 'elevate your', 'embark on',
]

/** Strip comments so prose in comments doesn't trip text rules (keeps line count). */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`])\/\/.*$/gm, (m, p) => p + ' '.repeat(m.length - p.length))
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
}

const RULES = [
  { id: 'gradient', test: (l) => /bg-gradient|(?:linear|radial|conic)-gradient\(/.test(l), msg: 'gradients are out (the graph-paper grid is allowlisted per line)' },
  { id: 'blur', test: (l) => /backdrop-(blur|filter)/.test(l), msg: 'no backdrop blur' },
  { id: 'glow', test: (l) => /(box|text)-shadow\s*:[^;]*\b0(px)?\s+0(px)?\s+(1[2-9]|[2-9]\d|\d{3})px/.test(l), msg: 'no glow shadows' },
  { id: 'icon', test: (l) => /<(Sparkles?|Wand\w*|Stars?)\b|import[^;]*\b(Sparkles?|Wand\w*|Stars?)\b|icon-(sparkle|wand|star)/i.test(l), msg: 'no sparkle, wand or star icons' },
  { id: 'emoji', test: (l) => /<(h[1-6]|button)\b[^>]*>[^<]*\p{Extended_Pictographic}/u.test(l), msg: 'no emoji in headings or buttons' },
  { id: 'phrase', test: (l) => BANNED_PHRASES.some((p) => l.toLowerCase().includes(p)), msg: 'banned phrase' },
  { id: 'arrow', test: (l) => /<button\b[^>]*>[^<]*\s→\s*<\/button>|['"`][^'"`]*\s→['"`]/.test(l), msg: 'no trailing → on buttons' },
  { id: 'meta-dot', test: (l) => /['"`>][^'"`<]*\S · \S[^'"`<]*['"`<]/.test(l), msg: "no ' · ' meta strings" },
  { id: 'numbered', test: (l) => />\s*0[1-9]\s*<|['"`]0[1-9]['"`]/.test(l), msg: 'no 01/02/03 markers' },
  { id: 'dash-label', test: (l) => /['"`>][^'"`<\n]*[A-Za-z] — [A-Za-z][^'"`<\n]*['"`<]/.test(l), msg: "no ' — ' label patterns" },
  { id: 'black', test: (l) => /#(000|000000|0b0b0b|111|111111)(?![0-9a-f])/i.test(l), msg: 'no pure black or near-black #0B0B0B / #111' },
  { id: 'radius', test: (l) => /--radius:\s*0?\.625rem/.test(l), msg: 'the stock --radius: 0.625rem' },
  { id: 'caps', test: (l) => /<(label|span|button|h[1-6]|p|a|small)\b[^>]*>\s*[A-Z]{2,}(\s+[A-Z]{2,})+\s*</.test(l), msg: 'no all-caps labels' },
]

/** Block-level CSS checks: uppercase with wide tracking; mono on small text outside math and code. */
function cssBlocks(src) {
  const out = []
  const re = /([^{}]+)\{([^{}]*)\}/g
  let m
  while ((m = re.exec(src))) {
    const line = src.slice(0, m.index).split('\n').length + (m[1].match(/^\s*\n/g)?.length ?? 0)
    const sel = m[1].trim(), body = m[2]
    if (/text-transform\s*:\s*uppercase/.test(body)) {
      const ls = /letter-spacing\s*:\s*([\d.]+)(em|rem|px)/.exec(body)
      if (ls && ((ls[2] !== 'px' && Number(ls[1]) >= 0.05) || (ls[2] === 'px' && Number(ls[1]) >= 1))) out.push({ line, id: 'tracking', msg: `uppercase with wide tracking (${sel})` })
    }
    const mono = /font-family\s*:[^;]*(mono|var\(--font-mono\))/i.test(body)
    const fs = /font-size\s*:\s*([\d.]+)(px|rem|em)/.exec(body)
    const small = fs && ((fs[2] === 'px' && Number(fs[1]) < 14) || (fs[2] !== 'px' && Number(fs[1]) < 0.875))
    if (mono && small && !/math|code|kbd|pre|prompt|keypad|answer|num/i.test(sel)) out.push({ line, id: 'mono', msg: `mono on a small label (${sel})` })
  }
  return out
}

export function lint(src, file = 'x.tsx') {
  const problems = []
  const raw = src.split('\n')
  const clean = stripComments(src)
  clean.split('\n').forEach((l, i) => {
    for (const r of RULES) {
      if (raw[i].includes(`design-lint: allow ${r.id}`)) continue
      if (r.test(l)) problems.push({ line: i + 1, id: r.id, msg: r.msg })
    }
  })
  if (extname(file) === '.css' || extname(file) === '.html' || extname(file) === '.tsx') {
    for (const p of cssBlocks(clean)) if (!raw[p.line - 1]?.includes(`design-lint: allow ${p.id}`)) problems.push(p)
  }
  return problems
}

function files(root) {
  let st
  try { st = statSync(root) } catch { return [] }
  if (st.isFile()) return EXT.has(extname(root)) ? [root] : []
  return readdirSync(root).flatMap((n) => (SKIP.test(join(root, n)) ? [] : files(join(root, n))))
}

function selfTest() {
  const bad = {
    gradient: 'const s = { background: "linear-gradient(90deg, red, blue)" }',
    blur: '.x { backdrop-filter: blur(8px) }',
    glow: '.x { box-shadow: 0 0 24px rgba(120, 80, 255, .6) }',
    icon: 'import { Sparkles } from "lucide-react"',
    emoji: '<h2>Today ✨</h2>',
    phrase: 'const hello = "Welcome back!"',
    arrow: '<button>Continue →</button>',
    'meta-dot': 'const meta = "5 min · Spanish"',
    numbered: '<span>01</span>',
    'dash-label': 'const label = "Mental math — warm-up"',
    black: '.x { color: #000 }',
    radius: ':root { --radius: 0.625rem }',
    caps: '<label>DAILY PLAN</label>',
    tracking: '.eyebrow { text-transform: uppercase; letter-spacing: .12em }',
    mono: '.tag { font-family: var(--font-mono); font-size: 12px }',
  }
  const good = [
    '.prompt { font-family: var(--font-mono); font-size: 13px }',
    '.grid { background-image: linear-gradient(var(--line) 1px, transparent 1px) } /* design-lint: allow gradient */',
    '<button>Begin</button>',
    'const line = "A mental-math warm-up, 3 tricks to review, then practice."',
    '// A comment — with a dash · and a dot is fine',
    'const answer = "−35"',
    '.x { color: #1a1a1a; box-shadow: 0 1px 2px rgba(0,0,0,.08) }',
  ]
  let failed = 0
  for (const [id, src] of Object.entries(bad)) {
    const hits = lint(src, id === 'tracking' || id === 'mono' || id === 'glow' || id === 'blur' || id === 'black' || id === 'radius' ? 'x.css' : 'x.tsx')
    if (!hits.some((h) => h.id === id)) { console.error(`self-test: ${id} not caught: ${src}`); failed++ }
  }
  for (const src of good) {
    const hits = lint(src, 'x.css').concat(lint(src, 'x.tsx'))
    if (hits.length) { console.error(`self-test: false alarm ${hits.map((h) => h.id)}: ${src}`); failed++ }
  }
  if (failed) process.exit(1)
  console.log(`design-lint self-test: ${Object.keys(bad).length} caught, ${good.length} clean`)
}

if (process.argv.includes('--self-test')) selfTest()
else {
  let n = 0
  for (const f of ROOTS.flatMap(files)) {
    for (const p of lint(readFileSync(f, 'utf8'), f)) { console.error(`${f}:${p.line}  ${p.id}: ${p.msg}`); n++ }
  }
  if (n) { console.error(`design-lint: ${n} problem${n === 1 ? '' : 's'}`); process.exit(1) }
  console.log('design-lint: clean')
}
