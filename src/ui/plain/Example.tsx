// A lesson's worked example: what it's about, then what to see in it.

import type { Skill } from '../../gen/plain/kit.ts'
import { coded } from './coded.tsx'
import { SceneView } from './Scene.tsx'
import { useTongue } from './tongue.ts'

export function Example({ skill }: { skill: Skill }) {
  const { scene, notes } = skill.example, tongue = useTongue()
  return (
    <div className="worked pn">
      <p className="skill">For instance</p>
      <SceneView scene={scene} label="An example" of={skill.id} />
      {notes.length > 0 && <ul className="pn-notes">{notes.map((n) => <li key={n}>{coded(n, tongue)}</li>)}</ul>}
    </div>
  )
}
