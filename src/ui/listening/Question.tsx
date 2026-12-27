// One question that's heard: a button to hear it, a place to answer, and once
// it's over the words, with what differed marked. The words are nowhere on the
// screen, nor in what a screen reader is given, before that. The screen around
// it is ui/lessons/Question.tsx's.

import { useEffect } from 'react'
import { TALK, type Kind, type Problem } from '../../gen/listening/kit.ts'
import type { Slip } from '../../gen/listening/judge.ts'
import type { Lang } from '../../gen/listening/tongues.ts'
import { LONGEST, type Answer, type EarPage, type Sitting } from '../../subjects/listening/course.ts'
import { Miss, Right } from '../icons.tsx'
import { Blank, LineBox } from '../lessons/box.tsx'
import type { Key } from '../lessons/Keys.tsx'
import { QuestionFrame, RightNow, type Fill, type QuestionProps } from '../lessons/Question.tsx'
import { ENTER_CHECKS } from '../play/keys.ts'
import { Hint } from '../Session.tsx'
import { AddVoice, LANGUAGE } from './Help.tsx'
import { Marked, mixed, sideBySide } from './text.tsx'
import { SLOWER, usePlayer, type Player } from './voice.ts'

const KEYS: Readonly<Record<Lang, readonly Key[]>> = {
  es: [['ñ', 'eñe'], ['á', 'a with an accent'], ['é', 'e with an accent'], ['í', 'i with an accent'], ['ó', 'o with an accent'], ['ú', 'u with an accent'], ['ü', 'u with two dots']],
  it: [['à', 'a with an accent'], ['è', 'e with a falling accent'], ['é', 'e with a rising accent'], ['ì', 'i with an accent'], ['ò', 'o with an accent'], ['ù', 'u with an accent'], ['’', 'apostrophe']],
}

export function Question({ page, ...props }: QuestionProps<Kind, Answer> & { page: EarPage }) {
  const { s, onStop, onChange, among } = props, leave = among?.onSkip ?? onStop, p = page.sit.problemNow(s), { lang } = page, text = mixed(lang), over = s.now.done !== null
  const player = usePlayer(lang), typed = p.options.length === 0, heard = s.now.answer.heard === true
  // What was playing isn't needed once it's answered.
  const { hush } = player
  useEffect(() => { if (over) hush() }, [over, hush])
  // Nothing came out, so nothing was heard, and it's kept that way for next time.
  const { failed } = player
  useEffect(() => { if (failed && !over && heard) onChange(page.sit.typing(s, { ...s.now.answer, heard: undefined })) }, [failed]) // oxlint-disable-line react/exhaustive-deps -- when it fails, and only then
  // Said once, it can be answered. If it turns out that nothing came out, there's nothing to answer.
  const play = (f: Pick<Fill<Answer>, 'type'>, rate?: number) => { player.play(p.say, rate); f.type({ heard: true }) }
  const empty = (a: Answer) => (typed ? !a.typed.trim() : a.pick === undefined)
  const silent = failed && !over
  return (
    <QuestionFrame {...props} sit={page.sit} ask={p.ask} strange="" text={text} shut={!heard || silent}
      keys={typed ? { label: 'Letters to type', keys: KEYS[lang] } : null} hintName={() => 'What to listen for'}
      // The words that were typed, with what's off marked: where to listen, and not what for.
      before={!over && s.now.said?.diff && <><p className="jv-label">You wrote</p><Marked row={s.now.said.diff.typed} as="del" lang={lang} /></>}
      onKey={(key, f) => {
        if (key === 'Enter') { if (silent || (heard && !empty(f.a))) return false; play(f); return true }
        if (!typed && /^[1-9]$/.test(key) && Number(key) <= p.options.length) { f.type({ pick: Number(key) - 1 }); return true }
        if (!typed && key.toLowerCase() === 'h') { play(f); return true }
        if (!typed && key.toLowerCase() === 's' && heard) { play(f, SLOWER); return true }
        return false
      }}
      end={<Over page={page} p={p} s={s} player={player} />}
      body={(f) => {
        if (silent) return <Silent lang={lang} onAgain={() => { player.clear(); play(f) }} onStop={leave} />
        const enter = () => { if (!heard || empty(f.a)) play(f); else f.onEnter() }
        const box = { value: f.a.typed, readOnly: f.over, onChange: (x: string) => f.type({ typed: x }), onEnter: enter, lang, most: LONGEST }
        return (
          <div className="hr">
            {p.what && <p className="hr-what">{p.what}. {TALK.indexOf(p.kind) > 0 ? 'Play it as often as you like.' : 'Listen for the whole of it first.'}</p>}
            {!over && (
              <div className="hr-hear">
                <button type="button" className={heard ? 'secondary' : 'primary'} onClick={() => play(f)}>{heard ? 'Hear it again' : 'Hear it'}{!heard ? <Hint k="Enter" /> : !typed && <Hint k="H" />}</button>
                {heard && <button type="button" className="secondary" onClick={() => play(f, SLOWER)}>Slower{!typed && <Hint k="S" />}</button>}
                <button type="button" className="linkish" onClick={() => { player.hush(); leave() }}>I can’t listen now</button>
              </div>
            )}
            {p.kind === 'gap' ? <p lang={lang} className="hr-line hr-gap">{p.cut[0]}<Blank label="The missing words" {...box} />{p.cut[2]}</p>
              : typed ? <LineBox label="What you hear" {...box} />
                : <Choices p={p} a={f.a} over={f.over} lang={lang} onPick={(pick) => onChange(page.sit.typing(s, { ...f.a, pick }))} />}
            {p.kind === 'gap' && !over && <p className="hr-note">The blank can be more than one word.</p>}
          </div>
        )
      }} />
  )
}

/** The voice made no sound. Nothing is marked, and nothing has to be answered. */
function Silent({ lang, onAgain, onStop }: { lang: Lang; onAgain: () => void; onStop: () => void }) {
  return (
    <div className="hr">
      <p role="status" className="hr-silent">The voice on this device didn’t make a sound. Nothing is counted.</p>
      <div className="hr-hear">
        <button type="button" className="primary" onClick={onAgain}>Try it again</button>
        <button type="button" className="secondary" onClick={onStop}>Leave it for now</button>
      </div>
      <p className="hr-note">Check the volume, and on an iPhone that silent mode is off. If that isn’t it, another {LANGUAGE[lang]} voice may work.</p>
      <AddVoice lang={lang} />
    </div>
  )
}

/** One of three or four. Once it's over, what's right and what was picked say so with a sign and in words. */
function Choices({ p, a, over, lang, onPick }: { p: Problem; a: Answer; over: boolean; lang: Lang; onPick: (i: number) => void }) {
  return (
    <div className="hr-options" role="group" aria-label="Choices">
      {p.options.map((o, i) => {
        const mine = a.pick === i
        return (
          <button key={o.text} type="button" className="secondary" aria-pressed={mine} aria-disabled={over || undefined} {...(mine && !over && a.heard ? { [ENTER_CHECKS]: '' } : {})} onClick={() => { if (!over) onPick(i) }}>
            <span className="hr-n" aria-hidden="true">{i + 1}</span>
            <span className="hr-o" lang={p.heard ? lang : undefined}>{o.text}</span>
            {over && (o.right ? <span className="hr-mark hr-right"><Right /><span className="visually-hidden">{mine ? 'Right' : 'This one was right'}</span></span> : mine && <span className="hr-mark hr-wrong"><Miss /><span className="visually-hidden">You chose this</span></span>)}
          </button>
        )
      })}
    </div>
  )
}

const NAMED: Readonly<Record<Slip, string>> = { joined: 'Words that run together', small: 'A small word', ending: 'An ending', number: 'A number', word: 'A word you didn’t catch, or don’t know' }
/** The words it said, what they mean, and what was missed in them. */
function Over({ page, p, s, player }: { page: EarPage; p: Problem; s: Sitting; player: Player }) {
  const { lang } = page, text = mixed(lang), { now } = s, right = now.done === 'right', typed = p.options.length === 0
  const talk = p.talk >= 0, more = talk && s.asks.slice(s.at + 1).some((a) => { const q = page.bank.problem(a.skill, a.kind, a.seed); return a.skill === p.skill && q.talk === p.talk })
  // Beside the whole line, so a gap is seen where it stands.
  const wrote = typed && !right && now.misses > 0 ? page.beside(p, now.answer.typed) : null
  const mine = p.options[now.answer.pick ?? -1], two = p.kind === 'which' && mine && !mine.right ? sideBySide(mine.text, p.key) : null
  const slips = wrote ? [...new Map(wrote.slips.map((x) => [`${x.kind} ${x.at}`, x])).values()].slice(0, 4) : []
  return (
    <>
      <RightNow now={now} />
      {right && now.printed.map((x) => <p key={x} className="slip">{text(x)}</p>)}
      {wrote && <><p className="jv-label">You wrote</p><Marked row={wrote.diff.typed} as="del" lang={lang} /><p className="jv-label">It said</p><Marked row={wrote.diff.right} as="ins" lang={lang} /></>}
      {two && <><p className="jv-label">You picked</p><Marked row={two.typed} as="del" lang={lang} /><p className="jv-label">It said</p><Marked row={two.right} as="ins" lang={lang} /></>}
      {slips.length > 0 && <ul className="hr-slips">{slips.map((x) => <li key={`${x.kind} ${x.at}`}>{NAMED[x.kind]}: <span lang={lang} className="hr-in">{x.at}</span></li>)}</ul>}
      {!talk && !two && !(wrote && p.kind === 'type') && <><p className="jv-label">{wrote ? 'The whole sentence' : 'It said'}</p><p lang={lang} className="hr-line">{p.kind === 'gap' ? <>{p.cut[0]}<strong>{p.cut[1]}</strong>{p.cut[2]}</> : p.say[0]}</p></>}
      {!talk && p.kind !== 'means' && <p className="hr-means">{p.en}</p>}
      {p.why && <p className="slip">{text(p.why)}</p>}
      {talk && (more ? <p className="hr-note">The words show after the last question about it.</p> : <><p className="jv-label">The words</p><div lang={lang} className="hr-talk">{p.say.map((x) => <p key={x}>{x}</p>)}</div></>)}
      <div className="hr-hear">
        <button type="button" className="linkish" onClick={() => player.play(p.say)}>Hear it again</button>
        <button type="button" className="linkish" onClick={() => player.play(p.say, SLOWER)}>Slower</button>
      </div>
      {player.failed && <p role="status" className="hr-note">The voice didn’t make a sound this time.</p>}
    </>
  )
}
