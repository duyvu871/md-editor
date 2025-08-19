import '@fontsource/fira-code/400.css'
import '@fontsource/fira-code/500.css'
import '@fontsource/fira-code/700.css'
import { HeroUIProvider } from '@heroui/react'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { ExportProvider } from './providers/ExportProvider'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <HeroUIProvider>
      <ExportProvider>
        <div className="dark" id='app-window'>
          <App />
        </div>
      </ExportProvider>
    </HeroUIProvider>
  </React.StrictMode>
)
