import { useSyncExternalStore } from 'react'

export type RouteId = 'calculator' | 'imprint' | 'privacy'

export const ROUTES: Record<RouteId, { hash: string; title: string }> = {
  calculator: { hash: '#/', title: 'Trinkgeld-Rechner' },
  imprint: { hash: '#/impressum', title: 'Impressum – Trinkgeld-Rechner' },
  privacy: { hash: '#/datenschutz', title: 'Datenschutzerklärung – Trinkgeld-Rechner' },
}

/** An empty or unknown hash leads to the calculator. */
export function routeFromHash(hash: string): RouteId {
  if (hash === ROUTES.imprint.hash) return 'imprint'
  if (hash === ROUTES.privacy.hash) return 'privacy'
  return 'calculator'
}

function subscribeToHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Each page also opens at its hash without the `#`: `/impressum` or `/impressum/`. */
function routeFromPath(path: string): RouteId {
  return routeFromHash(`#${path.replace(/\/$/, '')}`)
}

function currentRoute(): RouteId {
  const { hash, pathname } = window.location
  return hash ? routeFromHash(hash) : routeFromPath(pathname)
}

/** The route of the current address, where a hash outranks the path; re-renders the caller on `hashchange`. */
export function useRoute(): RouteId {
  return useSyncExternalStore(subscribeToHash, currentRoute)
}
