// A lesson's worked example: what it's about, then what to see in it.

import type { Skill } from '../../gen/plain/kit.ts'
import { coded } from './coded.tsx'
import { SceneView } from './Scene.tsx'

export function Example({ skill }: { skill: Skill }) {
  const { scene, notes } = skill.example
  return (
    <div className="worked pn">
      <p className="skill">For instance</p>
      <SceneView scene={scene} label="An example" of={skill.id} />
      {notes.length > 0 && <ul className="pn-notes">{notes.map((n) => <li key={n}>{coded(n)}</li>)}</ul>}
    </div>
  )
}
