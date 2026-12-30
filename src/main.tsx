import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { App } from './App.tsx'
import { currentRoute, startRedirects } from './routes.ts'
import './styles/tokens.css'
import './styles/base.css'

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no element with the id "root"')

startRedirects()

const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Synchronous, so that the remembered values are in the fields before the page is revealed.
flushSync(() => {
  if (root.dataset.route === currentRoute()) {
    hydrateRoot(root, app)
  } else {
    // The root is empty on the dev server. It holds another page after a redirect from an old
    // address and on hosts that answer every path with index.html; React then replaces it.
    createRoot(root).render(app)
  }
})

// Set by public/await-app.js.
document.documentElement.removeAttribute('data-awaiting-app')
