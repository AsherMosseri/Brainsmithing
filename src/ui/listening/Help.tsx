// How to add a voice to the device. The steps are from the makers' own pages, as
// read in December 2026 (docs/listening.md names them).

import type { Lang } from '../../gen/listening/tongues.ts'

export const LANGUAGE: Readonly<Record<Lang, string>> = { es: 'Spanish', it: 'Italian' }
const PICK: Readonly<Record<Lang, string>> = { es: 'Spanish (Mexico)', it: 'Italian (Italy)' }

export function AddVoice({ lang }: { lang: Lang }) {
  const which = PICK[lang]
  const ways: readonly [string, readonly string[]][] = [
    ['On an iPhone or iPad', ['Open Settings, then Accessibility, then Read & Speak. Older versions call it Spoken Content.', `Tap Voices, then ${LANGUAGE[lang]}.`, 'Choose a voice. If there’s a download button beside it, tap that first.']],
    ['On a Mac', ['Open System Settings, then Accessibility, then Read & Speak. Older versions call it Spoken Content.', 'Click the info button beside System voice.', `Click ${LANGUAGE[lang]}, then a voice. It downloads by itself.`]],
    ['On Windows', ['Open Settings, then Time & language, then Speech.', 'Under Manage voices, choose Add voices.', `Choose ${which}, then Add.`]],
  ]
  return (
    <div className="hr-ways">
      {ways.map(([device, steps]) => <details key={device}><summary>{device}</summary><ol>{steps.map((x) => <li key={x}>{x}</li>)}</ol></details>)}
      <p className="hr-note">Then close this app and open it again. Voices are free. A voice that lives on the device works offline, and nothing it says is sent anywhere.</p>
    </div>
  )
}
