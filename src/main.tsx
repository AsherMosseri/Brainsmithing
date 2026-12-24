import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { watchWindowed } from './app/viewport.ts'
import App from './ui/App.tsx'
import './ui/base.css'
import './ui/field-notes.css'
import './ui/coach.css'
import './ui/games.css'
import './ui/diagram.css'

watchWindowed()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
