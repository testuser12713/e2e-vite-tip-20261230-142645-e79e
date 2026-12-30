import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App.tsx'
import { PrerenderedRoute, ROUTES, type RouteId } from './routes.ts'

/** What index.html holds before a page is filled in. */
const EMPTY_TITLE = /<title>[^<]*<\/title>/
const EMPTY_ROOT = '<div id="root"></div>'

export interface PrerenderedFile {
  /** Relative to the output folder. */
  fileName: string
  html: string
}

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
}

function renderPage(template: string, route: RouteId): string {
  const content = renderToString(
    <StrictMode>
      <PrerenderedRoute value={route}>
        <App />
      </PrerenderedRoute>
    </StrictMode>,
  )
  // Functions as replacements, because a "$" in a replacement string has a special meaning.
  return template
    .replace(EMPTY_TITLE, () => `<title>${escapeHtml(ROUTES[route].title)}</title>`)
    .replace(EMPTY_ROOT, () => `<div id="root" data-route="${route}">${content}</div>`)
}

/**
 * The HTML documents of the site, made from the built index.html. Build only: `vite.config.ts`
 * loads this module, nothing in the browser imports it.
 */
export function prerenderFiles(template: string): PrerenderedFile[] {
  if (!EMPTY_TITLE.test(template) || !template.includes(EMPTY_ROOT)) {
    throw new Error(`index.html needs a <title> and an empty ${EMPTY_ROOT} to be prerendered`)
  }
  const pages = (Object.keys(ROUTES) as RouteId[]).map((route) => ({
    // "/" becomes index.html, "/impressum" becomes impressum/index.html.
    fileName: `${ROUTES[route].path}/index.html`.replace(/^\/+/, ''),
    html: renderPage(template, route),
  }))
  // Static hosts answer an unknown address with this file, and the app shows the calculator there.
  return [...pages, { fileName: '404.html', html: renderPage(template, 'calculator') }]
}
