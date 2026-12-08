// About: what the app is, where its pieces come from, and their licences.

import { Header } from './Header.tsx'

export function About() {
  return (
    <div className="screen">
      <Header at="about" />
      <h1 className="page-title">About Brainsmithing</h1>
      <div className="prose">
        <p>A learning app that picks what to work on each day: short sessions that mix quick practice with deeper lessons, reviewed just before you’d forget. No streaks, no levels, nothing that nags.</p>
        <p>Questions in mental math and math are made by code, so they never run out, and every one is checked by a second, independent calculation.</p>
      </div>
      <section className="section">
        <h2>Credits</h2>
        <ul className="rows">
          <li><span className="k">Mental-math explanations<small>Written for Brainsmithing and checked by code and a blind solver. CC BY-SA 4.0.</small></span></li>
          <li><span className="k">Scheduling<small>ts-fsrs (MIT) and srs-kit (BSD-3-Clause), from the Open Spaced Repetition project.</small></span></li>
          <li><span className="k">Type<small>Alegreya and Alegreya Sans by the Alegreya Project Authors (Huerta Tipográfica), SIL Open Font License 1.1: <a href="/fonts/OFL-Alegreya.txt">Alegreya</a>, <a href="/fonts/OFL-AlegreyaSans.txt">Alegreya Sans</a>.</small></span></li>
          <li><span className="k">App code<small>MIT licence.</small></span></li>
        </ul>
      </section>
      <section className="section">
        <h2>Licences</h2>
        <p className="lead">The full notice of every package bundled into the app: <a href="/licenses.txt">licenses.txt</a>.</p>
      </section>
      <div className="spacer" />
    </div>
  )
}
