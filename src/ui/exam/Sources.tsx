// The Sources and short answers page: lessons as on the other lesson pages, and
// under Practice a way to the longer questions in parts, which are a page of
// their own inside this one. This file and everything only it needs is fetched
// when the page first opens. Its maps are Maps and flags' (ui/maps).

import { createContext, useContext, useState } from 'react'
import '../maps/Atlas.tsx'
import { EXAM } from '../../gen/exam/index.ts'
import { plainPage } from '../../subjects/plain/course.ts'
import { pageOf } from '../lessons/page.ts'
import { plainScreen } from '../plain/screen.tsx'
import { Parts } from './Parts.tsx'

const ToParts = createContext<() => void>(() => undefined)
/** The way to the longer questions. */
function InParts() {
  const go = useContext(ToParts)
  return (
    <>
      <p className="lead jv-note">Or put it together: a longer question in lettered parts. You write, and then you mark your own.</p>
      <button type="button" className="linkish" onClick={go}>Questions in parts</button>
    </>
  )
}
const Lessons = plainScreen('sources', 'How to read a table, a graph, a map or an old text, and how to answer on paper so that it counts. It works for any class. Every question was written here.', plainPage('sources', EXAM), { Extra: InParts })

const Sources = pageOf(function SourcesPage() {
  const [parts, setParts] = useState(false)
  return parts ? <Parts onOut={() => setParts(false)} /> : <ToParts.Provider value={() => setParts(true)}><Lessons /></ToParts.Provider>
}, Lessons.on)
export default Sources
