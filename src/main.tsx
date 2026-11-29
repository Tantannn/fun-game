import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { loadArt } from '@/game'

const root = document.getElementById('root')!

loadArt().then(
  () =>
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  (err: unknown) => {
    root.textContent = 'Could not load the game art. Please reload the page.'
    throw err
  },
)
