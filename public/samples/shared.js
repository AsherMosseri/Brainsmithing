// Shared behaviour for the three design samples. Each sample page has the same
// markup ids; only its CSS (and a few decorative elements) differ.

const fmt = new Intl.NumberFormat('en-US')

const ITEMS = [
  { skill: 'Multiplying by 25', a: 48, op: '×', b: 25, ans: 1200, why: (n) => `${n} × 100 = ${fmt.format(n * 100)}, then ÷ 4 = ${fmt.format(n * 25)}.`, n: 48 },
  { skill: 'Squaring numbers ending in 5', sq: 35, ans: 1225, why: () => '3 × 4 = 12, then write 25 after it: 1,225.' },
  { skill: 'Multiplying by 11', a: 43, op: '×', b: 11, ans: 473, why: () => 'Write 4, then 4 + 3 = 7, then 3: 473.' },
  { skill: 'Multiplying by 25', a: 36, op: '×', b: 25, ans: 900, why: (n) => `${n} × 100 = ${fmt.format(n * 100)}, then ÷ 4 = ${fmt.format(n * 25)}.`, n: 36 },
  { skill: 'Squaring numbers ending in 5', sq: 65, ans: 4225, why: () => '6 × 7 = 42, then write 25 after it: 4,225.' },
  { skill: 'Multiplying by 11', a: 72, op: '×', b: 11, ans: 792, why: () => 'Write 7, then 7 + 2 = 9, then 2: 792.' },
  { skill: 'Multiplying by 25', a: 84, op: '×', b: 25, ans: 2100, why: (n) => `${n} × 100 = ${fmt.format(n * 100)}, then ÷ 4 = ${fmt.format(n * 25)}.`, n: 84 },
  { skill: 'Multiplying by 11', a: 57, op: '×', b: 11, ans: 627, why: () => '5 + 7 = 12, so carry the 1: 5 + 1 = 6, then 2, then 7: 627.' },
  { skill: 'Squaring numbers ending in 5', sq: 45, ans: 2025, why: () => '4 × 5 = 20, then write 25 after it: 2,025.' },
  { skill: 'Multiplying by 25', a: 64, op: '×', b: 25, ans: 1600, why: (n) => `${n} × 100 = ${fmt.format(n * 100)}, then ÷ 4 = ${fmt.format(n * 25)}.`, n: 64 },
]
const HINTS = {
  'Multiplying by 25': 'Multiply by 100, then divide by 4.',
  'Squaring numbers ending in 5': 'Multiply the tens digit by the next number up, then write 25.',
  'Multiplying by 11': 'Write the outer digits, and put their sum between them.',
}
const PLANS = {
  10: { line: 'A mental-math <span class="nw">warm-up</span>, 3 cards to review, then a short dive on factoring trinomials.', time: 'About 10 minutes' },
  20: { line: 'A mental-math <span class="nw">warm-up</span>, 5 cards to review, then a deep dive on factoring trinomials.', time: 'About 20 minutes' },
  30: { line: 'A mental-math <span class="nw">warm-up</span>, 8 cards to review, then deep dives on factoring trinomials and the unit circle.', time: 'About 30 minutes' },
}

const $ = (id) => document.getElementById(id)
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

let i = 0, typed = '', state = 'answering', right = 0, usedHint = false, len = 20

/* ---------- theme ---------- */
const THEMES = ['auto', 'light', 'dark']
function applyTheme(t) {
  if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = t
  $('themeBtn').textContent = 'Theme: ' + t[0].toUpperCase() + t.slice(1)
}
let theme = 'auto'
try { theme = localStorage.getItem('samples.theme') || 'auto' } catch {}
applyTheme(theme)
$('themeBtn').addEventListener('click', () => {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % 3]
  try { localStorage.setItem('samples.theme', theme) } catch {}
  applyTheme(theme)
})

/* ---------- home ---------- */
$('date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
function renderPlan() {
  $('planLine').innerHTML = PLANS[len].line
  $('planTime').textContent = PLANS[len].time
  document.querySelectorAll('[data-len]').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.len) === len)))
}
document.querySelectorAll('[data-len]').forEach((b) => b.addEventListener('click', () => { len = Number(b.dataset.len); renderPlan() }))
renderPlan()

function show(screen) {
  document.body.dataset.screen = screen
  window.scrollTo(0, 0)
  if (screen === 'session') $('check').focus({ preventScroll: true })
}
$('begin').addEventListener('click', () => {
  if (i >= ITEMS.length) { i = 0; right = 0 }
  renderItem(false)
  show('session')
})
$('pause').addEventListener('click', () => {
  $('homeNote').textContent = `Paused at ${i + 1} of 10. Pick up where you left off any time today.`
  $('homeNote').hidden = false
  $('begin').textContent = 'Resume'
  show('home')
})

/* ---------- session ---------- */
function promptHTML(it) {
  if (it.sq) return `${it.sq}<sup>2</sup>`
  return `${it.a} <span class="op">${it.op}</span> ${it.b}`
}
function renderItem(animate) {
  const it = ITEMS[i]
  const paint = () => {
    typed = ''; state = 'answering'; usedHint = false
    $('skill').textContent = it.skill
    $('prompt').innerHTML = promptHTML(it)
    $('n').textContent = String(i + 1)
    $('bar').style.width = `${((i) / ITEMS.length) * 100}%`
    $('hintText').textContent = HINTS[it.skill]
    $('hintText').hidden = true
    $('hint').hidden = false
    document.body.dataset.result = ''
    $('feedback').classList.remove('open')
    $('verdict').innerHTML = ''; $('why').textContent = ''; $('yours').textContent = ''
    $('check').textContent = 'Check'
    renderTyped()
  }
  if (!animate || reduced.matches) { paint(); return }
  const item = $('item')
  item.classList.add('leaving')
  setTimeout(() => { paint(); item.classList.remove('leaving'); item.classList.add('entering'); requestAnimationFrame(() => requestAnimationFrame(() => item.classList.remove('entering'))) }, 180)
}
function renderTyped() {
  $('typed').textContent = typed ? (typed.startsWith('−') ? '−' + fmt.format(Number(typed.slice(1) || 0)) : fmt.format(Number(typed))) : ''
  $('answer').classList.toggle('empty', !typed)
  $('check').disabled = state === 'answering' && !typed
}
function press(k) {
  if (state !== 'answering') return
  if (k === 'del') typed = typed.slice(0, -1)
  else if (k === '−') typed = typed.startsWith('−') ? typed.slice(1) : '−' + typed
  else if (typed.replace('−', '').length < 7) typed = (typed === '0' ? '' : typed) + k
  renderTyped()
}
document.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.key)))

const CHECK = '<svg class="glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const MISS = '<svg class="glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'

function check() {
  if (state === 'checked') { next(); return }
  if (!typed) return
  const it = ITEMS[i]
  const val = Number(typed.replace('−', '-'))
  const ok = val === it.ans
  state = 'checked'
  if (ok) right++
  document.body.dataset.result = ok ? 'right' : 'wrong'
  $('verdict').innerHTML = ok
    ? `${CHECK}<span>Right.</span>`
    : `${MISS}<span>Not quite. It's ${fmt.format(it.ans)}.</span>`
  $('why').textContent = it.why(it.n)
  $('yours').textContent = ok ? '' : `You wrote ${$('typed').textContent}.`
  $('hint').hidden = true
  $('feedback').classList.add('open')
  $('check').textContent = i === ITEMS.length - 1 ? 'Finish' : 'Next'
  $('check').disabled = false
  $('bar').style.width = `${((i + 1) / ITEMS.length) * 100}%`
}
function next() {
  i++
  if (i >= ITEMS.length) {
    $('homeNote').textContent = `Warm-up done: ${right} of 10 right. In the real app, reviews and the deep dive come next.`
    $('homeNote').hidden = false
    $('begin').textContent = 'Start again'
    show('home')
    return
  }
  renderItem(true)
}
$('check').addEventListener('click', check)
$('hint').addEventListener('click', () => { usedHint = true; $('hintText').hidden = false; $('hint').hidden = true })

/* ---------- keyboard ---------- */
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  document.body.classList.add('kb')
  if (document.body.dataset.screen === 'home') {
    if (e.key === 'Enter' && document.activeElement === document.body) { e.preventDefault(); $('begin').click() }
    return
  }
  if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault() }
  else if (e.key === 'Backspace') { press('del'); e.preventDefault() }
  else if (e.key === '-') { press('−'); e.preventDefault() }
  else if (e.key === 'Enter') { e.preventDefault(); check() }
  else if (e.key === 'Escape') { $('pause').click() }
  else if (e.key === 'h' || e.key === 'H') { if (!$('hint').hidden) $('hint').click() }
})
renderItem(false)
