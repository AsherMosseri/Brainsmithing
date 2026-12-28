// About: what the app is, where its pieces come from, and their licenses.

import { useState } from 'react'
import { BIG_N, BIG_TARGET_MS, QUICK_N, QUICK_TARGET_MS, runSpeedCheck, type SpeedResult } from '../app/speed-check.ts'
import { workerFold } from '../app/fold-in-worker.ts'
import { useApp } from './ctx.tsx'
import { Fold } from './Fold.tsx'
import { Header } from './Header.tsx'
import { LESSONS_LINE } from './lessons/next.ts'

const n = (x: number) => x.toLocaleString('en-US')

/** Device check C12: how fast this device works out progress from the answer history. */
function SpeedCheck() {
  const { booted } = useApp()
  const [state, setState] = useState<'idle' | 'running' | SpeedResult | Error>('idle')
  const run = async () => {
    setState('running')
    try { setState(await runSpeedCheck(booted.sch, workerFold(booted.sch.primary))) } catch (e) { setState(e instanceof Error ? e : new Error(String(e))) }
  }
  return (
    <section className="section">
      <h2>Speed check</h2>
      <p className="lead">Times how fast this device works out your progress, with made-up answers. Nothing is saved. It takes up to half a minute.</p>
      {/* Always in the page, so each result is announced; the list keeps its list role inside it. (.rows only styles what's inside.) */}
      <div className="rows" role="status">
        {state === 'running' ? <p>Running…</p>
          : state instanceof Error ? <p>The check failed: {state.message}</p>
          : state !== 'idle' ? (
            <ul>
              <li><span className="k">{n(QUICK_N)} answers, as at startup<small>Target under {n(QUICK_TARGET_MS)} ms.</small></span><span className="v">{n(Math.round(state.quickMs))} ms</span></li>
              <li><span className="k">{n(BIG_N)} answers, in the background<small>Target under {BIG_TARGET_MS / 1000} seconds.</small></span><span className="v">{(state.bigMs / 1000).toFixed(1)} s</span></li>
            </ul>
          ) : null}
      </div>
      {state !== 'running' && <button type="button" className="secondary" onClick={() => void run()}>{state === 'idle' ? 'Run the speed check' : 'Run it again'}</button>}
    </section>
  )
}

export function About() {
  return (
    <div className="screen">
      <Header at="about" />
      <h1 className="page-title" tabIndex={-1}>About Brainsmithing</h1>
      <div className="prose">
        <p>Each day it picks what to work on: quick practice and deeper lessons, reviewed just before you’d forget.</p>
        <p>There are lessons to open whenever you like, too: {LESSONS_LINE}. No streaks, no levels, nothing that nags.</p>
      </div>
      <section className="section">
        <h2>How far to trust it</h2>
        <ul className="rows">
          <li><span className="k">Math<small>Made by code, so they never run out. A second calculation checks every one.</small></span></li>
          <li><span className="k">English and words<small>Written by hand. Code checks that each has one right choice.</small></span></li>
          <li><span className="k">Money, Business, and health in Biology<small>For learning. It isn’t advice about your own money, business or health.</small></span></li>
          <li><span className="k">First aid, in Everyday skills<small>Checked against the American Heart Association’s and the Red Cross’s guidelines. It’s practice, not certification.</small></span></li>
          <li><span className="k">Robotics and robot code<small>This app isn’t connected with FIRST. FIRST Tech Challenge is FIRST’s trademark.</small></span></li>
        </ul>
      </section>
      <Fold id="credits" title="Credits" line="Who and what each part comes from">
        <ul className="rows">
          <li><span className="k">Mental-math explanations<small>Written for Brainsmithing and checked by code and a blind solver. CC BY-SA 4.0.</small></span></li>
          <li><span className="k">English sentences and lessons<small>Written for Brainsmithing and checked by code. CC BY-SA 4.0.</small></span></li>
          <li><span className="k">Words and word parts<small>Chosen and written for Brainsmithing and checked by code. CC BY-SA 4.0.</small></span></li>
          <li><span className="k">Writing tasks and examples<small>Written for Brainsmithing, from facts checked against published sources. CC BY-SA 4.0.</small></span></li>
          <li><span className="k">Java lessons<small>Written for Brainsmithing and checked against real Java. CC BY-SA 4.0. Names of robot parts and methods follow the FTC SDK’s documentation.</small></span></li>
          <li><span className="k">Spanish lessons<small>Written for Brainsmithing, sentences and word meanings included. CC BY-SA 4.0. Verb forms are made by the app’s own code, checked against the models the RAE publishes.</small></span></li>
          <li><span className="k">How computers work, Money, Clear thinking, Biology, Chemistry, Physics, Business, Everyday skills, Speaking and people, Geography, Maps and flags, History, Engineering, SAT, and Sources and short answers<small>Written for Brainsmithing, CC BY-SA 4.0. Code works out every made question a second way. The facts were checked against published sources, listed in the app’s public code.</small></span></li>
          <li><span className="k">Small programs<small>Every program, example and hint written for Brainsmithing, and run in real Java too. CC BY-SA 4.0. What you write stays on your device.</small></span></li>
          <li><span className="k">Out loud<small>Tasks, stories and texts written for Brainsmithing. CC BY-SA 4.0. What you record stays on your device.</small></span></li>
          <li><span className="k">Say it, in Spanish and Italian<small>Every line and note written for Brainsmithing. CC BY-SA 4.0. The voice is your device’s own, and a recording is never kept.</small></span></li>
          <li><span className="k">Handwriting<small>Letters drawn for Brainsmithing, from no font. CC BY-SA 4.0. What you write stays on your device.</small></span></li>
          <li><span className="k">Italian, and Spanish reading<small>Written for Brainsmithing, texts included. CC BY-SA 4.0. The rules were checked against Treccani, the Accademia della Crusca and the RAE.</small></span></li>
          <li><span className="k">Longer reads and Write back, in Spanish<small>Every text, question and letter written for Brainsmithing. CC BY-SA 4.0. What you write stays on your device.</small></span></li>
          <li><span className="k">Spanish by ear, and Italian by ear<small>Written for Brainsmithing, talks included. CC BY-SA 4.0. Your device’s own voice reads them, and nothing it says is sent anywhere.</small></span></li>
          <li><span className="k">Figures on countries, in Geography<small>Mostly the World Bank’s World Development Indicators, CC BY 4.0, rounded. Others are from the United Nations and Pew Research Center.</small></span></li>
          <li><span className="k">Maps and flags<small>Countries from Natural Earth, states from the U.S. Census Bureau, public domain, simplified. They come by way of world-atlas and us-atlas (ISC, © Michael Bostock). Flags from flag-icons (MIT, © Panayiotis Lipiridis).</small></span></li>
          <li><span className="k">Rough guesses<small>Written for Brainsmithing, CC BY-SA 4.0. Each guess links to the page its figure is from: U.S. agencies, the Library of Congress, Cleveland Clinic, the American Lung Association, Harvard’s BioNumbers, the Empire State Building, DTN and United Egg Producers.</small></span></li>
          <li><span className="k">Four moves for checking a source<small>SIFT, by Mike Caulfield, CC BY 4.0: <a href="https://hapgood.us/2019/06/19/sift-the-four-moves/" target="_blank" rel="noopener">hapgood.us</a>. Told here in our own words.</small></span></li>
          <li><span className="k">Scheduling<small>ts-fsrs (MIT) and srs-kit (BSD-3-Clause), from the Open Spaced Repetition project.</small></span></li>
          <li><span className="k">Type<small>Alegreya and Alegreya Sans by the Alegreya Project Authors (Huerta Tipográfica), SIL Open Font License 1.1: <a href="/fonts/OFL-Alegreya.txt" target="_blank" rel="noopener">Alegreya</a>, <a href="/fonts/OFL-AlegreyaSans.txt" target="_blank" rel="noopener">Alegreya Sans</a>.</small></span></li>
          <li><span className="k">Algebra display<small>KaTeX (MIT), with fonts by Design Science and Khan Academy, SIL Open Font License 1.1: <a href="/fonts/OFL-KaTeX.txt" target="_blank" rel="noopener">KaTeX fonts</a>.</small></span></li>
          <li><span className="k">Games and logic puzzles<small>Made for Brainsmithing, drawings and generators included.</small></span></li>
          <li><span className="k">App code<small>MIT license.</small></span></li>
        </ul>
      </Fold>
      <SpeedCheck />
      <section className="section">
        <h2>Licenses</h2>
        <p className="lead">The full notice of every package bundled into the app: <a href="/licenses.txt" target="_blank" rel="noopener">licenses.txt</a>.</p>
      </section>
      <div className="spacer" />
    </div>
  )
}
