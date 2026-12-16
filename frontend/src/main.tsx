import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './theme-light.css'
import App from './App.tsx'
import { installHoverScramble } from './lib/hoverScramble'
import { MotionProvider } from './lib/motion'
import { AppStateProvider } from './state'

// Every button and link scrambles its label on hover or focus, then settles back (off under OS reduced motion).
installHoverScramble()

// MotionProvider: transform animations calm down only for the OS "reduce motion" setting (motion is otherwise always on).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <BrowserRouter>
        <AppStateProvider>
          <App />
        </AppStateProvider>
      </BrowserRouter>
    </MotionProvider>
  </StrictMode>,
)
