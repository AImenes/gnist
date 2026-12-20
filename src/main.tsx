import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import '@fontsource-variable/sora'
import '@fontsource-variable/jetbrains-mono'
import './styles/global.css'
import './styles/home.css'

const root = document.getElementById('root')!
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
if (root.hasChildNodes())
  hydrateRoot(root, app, {
    onRecoverableError: (err, info) => console.warn('hydration', err, (info as { componentStack?: string })?.componentStack),
  })
else createRoot(root).render(app)
