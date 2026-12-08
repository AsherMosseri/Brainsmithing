import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { watchViewportScale } from './app/viewport.ts'
import App from './ui/App.tsx'
import './ui/base.css'
import './ui/field-notes.css'

watchViewportScale()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
