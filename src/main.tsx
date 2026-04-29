import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { initSounds } from './audio/sounds'
import './index.css'

initSounds()

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
