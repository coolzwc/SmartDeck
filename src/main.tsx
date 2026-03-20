import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './contexts/ThemeContext'
import { applyThemeToHtml, getStoredTheme } from './lib/themePreference'
import './index.css'
import App from './App.tsx'

applyThemeToHtml(getStoredTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
