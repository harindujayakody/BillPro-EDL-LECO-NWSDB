import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/noto-serif-sinhala'
import '@fontsource-variable/noto-serif-tamil'
import './tokens.css'
import './app.css'
import { SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { watchErrors } from './reports'

watchErrors()
// Light icons, because the header under the status bar is dark on every page. There is no status bar in a browser.
SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar }).catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
