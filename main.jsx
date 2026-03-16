import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import BracketApp from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BracketApp />
  </StrictMode>
)
