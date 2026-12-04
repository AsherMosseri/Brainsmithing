"""Writes public/samples/{a,b,c}/index.html from one shared markup and three styles."""
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'samples'

DEL = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M9.5 6.5h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-11L3.5 13z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12.5 10l6 6M18.5 10l-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'

KEYS = ''.join(f'<button type="button" data-key="{k}">{k}</button>' for k in '123456789')
KEYS += '<button type="button" data-key="−" aria-label="Minus">−</button><button type="button" data-key="0">0</button>'
KEYS += f'<button type="button" data-key="del" aria-label="Delete">{DEL}</button>'

BODY = '''<div class="samplebar"><a href="/samples">All samples</a><span class="sb-name">{name}</span><button id="themeBtn" type="button">Theme: Auto</button></div>

<section class="screen home" id="home" aria-label="Today">
{decor}
  <header class="home-head"><p class="date" id="date"></p><nav class="tabs" aria-label="Sections"><a href="#" aria-current="page">Today</a><a href="#">Stats</a><a href="#">Settings</a></nav></header>
  <div class="plan">
    <p class="plan-label">Today</p>
    <h1 class="plan-line" id="planLine"></h1>
    <p class="plan-time" id="planTime"></p>
  </div>
  <div class="lengths" role="radiogroup" aria-label="Session length">
    <button type="button" role="radio" data-len="10">10 min</button><button type="button" role="radio" data-len="20">20 min</button><button type="button" role="radio" data-len="30">30 min</button>
  </div>
  <p class="home-note" id="homeNote" hidden></p>
  <div class="lately">
    <h2>Lately</h2>
    <ul>
      <li><span class="k">Multiplying by 25</span><span class="dots"></span><span class="v">new this week</span></li>
      <li><span class="k">Squaring numbers ending in 5</span><span class="dots"></span><span class="v">fading</span></li>
      <li><span class="k">Factoring trinomials</span><span class="dots"></span><span class="v">4 of 6 steps passed</span></li>
      <li><span class="k">Spanish listening</span><span class="dots"></span><span class="v">up since last month</span></li>
    </ul>
  </div>
  <div class="actionbar"><button type="button" class="primary" id="begin">Begin</button></div>
</section>

<section class="screen session" id="session" aria-label="Session">
  <header class="sess-head"><button type="button" class="quiet" id="pause">Pause</button><p class="block">Warm-up</p><p class="count"><span id="n">1</span> of 10</p></header>
  <div class="progress" aria-hidden="true"><span id="bar"></span></div>
  <div class="item" id="item">
    <p class="skill" id="skill"></p>
    <p class="prompt" id="prompt"></p>
    <div class="answer empty" id="answer"><span id="typed"></span><span class="caret" aria-hidden="true"></span></div>
    <button type="button" class="quiet hint" id="hint">Show steps</button>
    <p class="hint-text" id="hintText" hidden></p>
    <div class="feedback" id="feedback" aria-live="polite"><div class="fb-inner"><p class="verdict" id="verdict"></p><p class="why" id="why"></p><p class="yours" id="yours"></p></div></div>
  </div>
  <div class="pad">
    <div class="keypad" role="group" aria-label="Number keypad">{keys}</div>
    <div class="actionbar"><button type="button" class="primary" id="check" disabled>Check</button></div>
  </div>
</section>
<script>document.querySelectorAll('.tabs a').forEach(function (a) {{ a.addEventListener('click', function (e) {{ e.preventDefault() }}) }})</script>
<script type="module" src="/samples/shared.js"></script>'''

HEAD = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>{title}</title>
<script>try {{ var t = localStorage.getItem('samples.theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t }} catch (e) {{}}</script>
{preload}
<link rel="stylesheet" href="/samples/base.css">
<style>
{css}
</style>
</head>
<body data-screen="home">
'''

def pre(*files):
    return '\n'.join(f'<link rel="preload" href="/samples/fonts/{f}" as="font" type="font/woff2" crossorigin>' for f in files)

A_CSS = r'''
@font-face { font-family: 'Literata'; src: url(/samples/fonts/literata.woff2) format('woff2'); font-weight: 300 700; font-style: normal; font-display: swap; }
@font-face { font-family: 'Atkinson Hyperlegible Next'; src: url(/samples/fonts/atkinson-next.woff2) format('woff2'); font-weight: 300 700; font-display: swap; }
:root {
  --paper: light-dark(#f2f2ef, #15171b);
  --surface: light-dark(#fafaf8, #1d2025);
  --ink: light-dark(#1f2531, #e3e1da);
  --mute: light-dark(#5a6170, #9aa0aa);
  --line: light-dark(#d6d6cf, #30343b);
  --accent: light-dark(#2c4f86, #9bb4e0);
  --on-accent: light-dark(#f7f7f4, #121418);
  --right: light-dark(#2c4f86, #9bb4e0);
  --wrong: light-dark(#a9500f, #e5a06a);
  --font-ui: 'Atkinson Hyperlegible Next', ui-sans-serif, system-ui, sans-serif;
  --font-read: 'Literata', Georgia, serif;
}
.date { color: var(--mute); font-size: .88rem; }
.plan-label { font-family: var(--font-read); font-style: italic; color: var(--mute); }
.plan-line { font-family: var(--font-read); font-weight: 400; font-size: 1.75rem; line-height: 1.28; margin-top: 6px; font-variation-settings: 'opsz' 32; }
.lengths { gap: 4px; }
.lengths button { background: none; border: 0; padding: 0 10px; color: var(--mute); text-decoration: underline transparent 2px; text-underline-offset: 8px; transition: text-decoration-color 160ms, color 160ms; }
.lengths button:first-child { padding-left: 0; }
.lengths button[aria-checked='true'] { color: var(--ink); text-decoration-color: var(--accent); }
.lately h2 { font-family: var(--font-read); font-style: italic; font-weight: 400; font-size: 1.05rem; color: var(--mute); margin-bottom: 4px; }
.lately .k { font-family: var(--font-read); }
.lately .dots { border-bottom: 1.5px dotted var(--line); transform: translateY(-5px); }
.lately .v { font-size: .9rem; }
.primary { background: var(--accent); color: var(--on-accent); border-radius: 6px; font-weight: 600; letter-spacing: .01em; }
.primary:disabled { opacity: .4; }
.block { font-family: var(--font-read); font-style: italic; }
.prompt { font-family: var(--font-read); font-size: 3.1rem; font-weight: 400; font-variation-settings: 'opsz' 60; }
.prompt .op { color: var(--mute); }
.answer { font-family: var(--font-read); font-size: 2.4rem; border-bottom: 1px solid var(--line); padding-bottom: 2px; }
body[data-result] .answer::after { content: ''; }
body[data-result='right'] .answer::after, body[data-result='wrong'] .answer::after { content: '1'; font-family: var(--font-ui); font-size: .9rem; color: var(--mute); align-self: flex-start; margin-left: 4px; }
body[data-result='wrong'] #typed { text-decoration: line-through 2px var(--wrong); }
.hint { font-size: .92rem; text-decoration: underline 1px; text-underline-offset: 4px; }
.feedback { margin-top: 26px; }
.fb-inner { opacity: 0; transition: opacity 240ms ease-out; }
.feedback.open .fb-inner { opacity: 1; }
.fb-inner::before { content: ''; display: block; width: 3.5rem; border-top: 1px solid var(--mute); margin-bottom: 12px; }
.verdict { font-weight: 600; padding-left: 12px; border-left: 4px solid currentColor; }
.verdict::before { content: '1'; font-weight: 400; font-size: .8rem; color: var(--mute); align-self: flex-start; }
.why, .yours { padding-left: 16px; }
.why { font-family: var(--font-read); font-size: 1.02rem; }
.item.leaving { opacity: 0; transform: translateX(-10px); }
.item.entering { opacity: 0; transform: translateX(10px); transition: none; }
.keypad button { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; font-weight: 500; }
'''

B_CSS = r'''
@font-face { font-family: 'Recursive'; src: url(/samples/fonts/recursive.woff2) format('woff2'); font-weight: 300 800; font-display: swap; }
:root {
  --paper: light-dark(#f6f6f2, #191b1e);
  --surface: light-dark(#fbfbf8, #202326);
  --grid: light-dark(rgb(62 92 132 / .10), rgb(150 180 220 / .07));
  --ink: light-dark(#2a2c2f, #e2e2dd);
  --mute: light-dark(#63666b, #9c9fa4);
  --line: light-dark(#cfd0cb, #383b40);
  --accent: light-dark(#2a2c2f, #e2e2dd);
  --yellow: light-dark(#f5d547, #d2b33f);
  --hl: light-dark(rgb(245 213 71 / .8), rgb(236 204 84 / .30));
  --margin: light-dark(rgb(196 78 60 / .35), rgb(230 120 100 / .28));
  --right: light-dark(#1f5aa6, #8db5ee);
  --wrong: light-dark(#b8441a, #ee9a6e);
  --font-ui: 'Recursive', ui-sans-serif, system-ui, sans-serif;
  font-variation-settings: 'MONO' 0, 'CASL' 0;
}
body {
  background-color: var(--paper);
  background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); /* the graph-paper grid; design-lint: allow gradient */
  background-size: 24px 24px;
  font-variation-settings: 'MONO' 0, 'CASL' 0;
}
.samplebar { background: var(--paper); }
.screen::before { content: ''; position: absolute; top: 0; bottom: 0; left: 6px; border-left: 1.5px solid var(--margin); pointer-events: none; }
.screen { padding-left: 28px; }
.mono, .prompt, .answer { font-variation-settings: 'MONO' 1, 'CASL' 0; }
.casual, .why, .hint-text { font-variation-settings: 'MONO' 0, 'CASL' 1; }
.date { color: var(--mute); font-size: .88rem; }
.plan-label { font-weight: 650; font-size: .9rem; }
.plan-line { font-size: 1.6rem; font-weight: 520; line-height: 1.3; margin-top: 6px; }
.lengths { gap: 0; }
.lengths button { background: var(--surface); border: 1.5px solid var(--ink); border-radius: 0; margin-left: -1.5px; min-width: 76px; font-weight: 500; }
.lengths button:first-child { border-radius: 4px 0 0 4px; margin-left: 0; }
.lengths button:last-child { border-radius: 0 4px 4px 0; }
.lengths button[aria-checked='true'] { background: var(--yellow); color: #2a2c2f; }
.lately h2 { font-size: .9rem; font-weight: 650; margin-bottom: 6px; }
.lately li { border-top: 1px solid var(--line); }
.lately li:last-child { border-bottom: 1px solid var(--line); }
.lately .v { font-size: .88rem; }
.primary { background: var(--yellow); color: #2a2c2f; border: 1.5px solid #2a2c2f; border-radius: 4px; font-weight: 650; }
.primary:disabled { background: var(--surface); color: var(--mute); border-color: var(--line); }
.block { font-weight: 600; font-size: .95rem; }
.progress { border-radius: 0; height: 4px; }
.progress span { background: var(--ink); }
.prompt { font-size: 2.9rem; font-weight: 500; letter-spacing: -.01em; }
.prompt .op { color: var(--mute); }
.answer { font-size: 2.4rem; font-weight: 500; padding: 0 4px; }
.answer::before { content: ''; position: absolute; left: 0; right: 0; bottom: .12em; height: .55em; background: var(--hl); transform: scaleX(0); transform-origin: left; transition: transform 360ms cubic-bezier(.2,.7,.2,1); z-index: -1; }
.answer { isolation: isolate; border-bottom: 1.5px solid var(--ink); }
body[data-result='right'] .answer::before { transform: scaleX(1); }
body[data-result='wrong'] #typed { text-decoration: line-through 2.5px var(--wrong); }
.hint { font-size: .9rem; text-decoration: underline 1px; text-underline-offset: 4px; }
.hint-text { font-size: 1.05rem; }
.feedback { margin-top: 22px; }
.fb-inner { background: var(--surface); border: 1px solid var(--line); border-left: 4px solid currentColor; border-radius: 2px; padding: 0 14px; transition: padding 240ms ease-out; }
.feedback.open .fb-inner { padding: 12px 14px; }
body[data-result='right'] .fb-inner { color: var(--right); }
body[data-result='wrong'] .fb-inner { color: var(--wrong); }
.why { color: var(--ink); font-size: 1.05rem; }
.yours { color: var(--mute); }
.item.leaving { opacity: 0; }
.item.entering { opacity: 0; transition: none; }
.keypad button { background: var(--surface); border: 1px solid var(--line); border-radius: 6px; font-weight: 500; }
'''

C_DECOR = '''  <svg class="contours" viewBox="0 0 220 160" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1">
    <path d="M170 18c22 4 38 22 36 44s-20 40-46 44-52-6-60-26 4-46 26-56 26-10 44-6z"/>
    <path d="M166 34c15 3 26 15 24 30s-14 27-31 29-35-4-40-17 3-30 17-37 18-7 30-5z"/>
    <path d="M161 50c8 2 14 9 13 17s-8 14-17 15-18-2-21-9 2-16 9-20 9-4 16-3z"/>
    <path d="M58 150c-10-18-4-38 14-50s46-14 64-2 22 34 10 50"/>
    <path d="M80 152c-6-12-2-25 10-33s30-9 41-1 14 22 6 33"/>
  </g></svg>'''

C_CSS = r'''
@font-face { font-family: 'Alegreya'; src: url(/samples/fonts/alegreya.woff2) format('woff2'); font-weight: 400 800; font-display: swap; }
@font-face { font-family: 'Alegreya Sans'; src: url(/samples/fonts/alegreya-sans-400.woff2) format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Alegreya Sans'; src: url(/samples/fonts/alegreya-sans-500.woff2) format('woff2'); font-weight: 500; font-display: swap; }
@font-face { font-family: 'Alegreya Sans'; src: url(/samples/fonts/alegreya-sans-700.woff2) format('woff2'); font-weight: 600 700; font-display: swap; }
:root {
  --paper: light-dark(#eef0ea, #151915);
  --surface: light-dark(#f7f8f3, #1d221d);
  --ink: light-dark(#23271f, #e1e4d9);
  --mute: light-dark(#5c6355, #a0a796);
  --line: light-dark(#d0d3c6, #323a31);
  --moss: light-dark(#466a3b, #9bbb8a);
  --ochre: light-dark(#9b6c16, #d7ae5b);
  --accent: var(--moss);
  --on-accent: light-dark(#f6f7f1, #121611);
  --right: light-dark(#255da6, #8db4ec);
  --wrong: light-dark(#bb5714, #ee9f67);
  --font-ui: 'Alegreya Sans', ui-sans-serif, system-ui, sans-serif;
  --font-note: 'Alegreya', Georgia, serif;
}
body { font-size: 18px; }
@media (min-width: 600px) { body { font-size: 20px; } }
.contours { position: absolute; bottom: 96px; right: 0; width: 190px; color: var(--moss); opacity: .3; pointer-events: none; }
@media (max-height: 700px) { .contours { display: none; } }
.date { display: inline-block; font-weight: 500; font-size: .85rem; padding: 3px 10px; border: 1px solid var(--moss); border-radius: 3px; color: var(--moss); background: var(--paper); position: relative; }
.tabs { position: relative; }
.plan-label { font-family: var(--font-note); font-style: italic; color: var(--ochre); font-size: 1.05rem; }
.plan-line { font-family: var(--font-note); font-weight: 500; font-size: 1.85rem; line-height: 1.25; margin-top: 4px; position: relative; }
.lengths button { background: none; border: 1px solid var(--line); border-radius: 999px; padding: 0 16px; color: var(--mute); font-weight: 500; }
.lengths button[aria-checked='true'] { border-color: var(--moss); color: var(--moss); background: var(--surface); box-shadow: inset 0 0 0 1px var(--moss); }
.lately h2 { font-family: var(--font-note); font-style: italic; font-weight: 400; font-size: 1.1rem; color: var(--ochre); margin-bottom: 2px; }
.lately li { border-bottom: 1px solid var(--line); padding: 10px 0; }
.lately .k { font-family: var(--font-note); font-size: 1.05rem; }
.lately .v { font-size: .9rem; }
.primary { background: var(--moss); color: var(--on-accent); border-radius: 8px; font-weight: 700; font-size: 1.05rem; }
.primary:disabled { opacity: .4; }
.block { font-family: var(--font-note); font-style: italic; color: var(--ochre); }
.progress span { background: var(--moss); }
.prompt { font-family: var(--font-note); font-size: 3.2rem; font-weight: 500; font-variant-numeric: lining-nums tabular-nums; }
.prompt .op { color: var(--ochre); }
.answer { font-family: var(--font-note); font-size: 2.5rem; font-weight: 500; border-bottom: 1px solid var(--moss); }
body[data-result='wrong'] #typed { text-decoration: line-through 2px var(--wrong); }
.hint { font-size: .95rem; color: var(--moss); text-decoration: underline 1px; text-underline-offset: 4px; }
.hint-text { font-family: var(--font-note); font-style: italic; }
.feedback { margin-top: 24px; }
.fb-inner { background: var(--surface); border: 1px solid var(--line); border-left: 4px solid currentColor; border-radius: 4px; padding: 12px 14px; transform-origin: top; transform: perspective(600px) rotateX(-12deg); opacity: 0; transition: transform 240ms ease-out, opacity 200ms ease-out; }
.feedback.open .fb-inner { transform: none; opacity: 1; }
body[data-result='right'] .fb-inner { color: var(--right); }
body[data-result='wrong'] .fb-inner { color: var(--wrong); }
.why { color: var(--ink); font-family: var(--font-note); font-size: 1.08rem; }
.item.leaving { opacity: 0; transform: translateY(-6px); }
.item.entering { opacity: 0; transform: translateY(6px); transition: none; }
.keypad button { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; font-weight: 500; font-size: 1.4rem; }
'''

SAMPLES = [
    ('a', 'A: Reading Room', A_CSS, '', pre('literata.woff2', 'atkinson-next.woff2')),
    ('b', 'B: Graph Paper', B_CSS, '', pre('recursive.woff2')),
    ('c', 'C: Field Notes', C_CSS, C_DECOR, pre('alegreya.woff2', 'alegreya-sans-400.woff2')),
]
for slug, name, css, decor, preload in SAMPLES:
    d = OUT / slug
    d.mkdir(parents=True, exist_ok=True)
    html = HEAD.format(title=f'Sample {name}', preload=preload, css=css.strip()) + BODY.format(name=name, decor=decor, keys=KEYS) + '\n</body>\n</html>\n'
    (d / 'index.html').write_text(html)
    print(slug, len(html))
