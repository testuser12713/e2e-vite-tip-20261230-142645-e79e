import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { startRedirects } from './routes.ts'
import './styles/tokens.css'
import './styles/base.css'

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no element with the id "root"')

startRedirects()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
