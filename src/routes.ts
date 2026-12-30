import { useSyncExternalStore } from 'react'

export type RouteId = 'calculator' | 'imprint' | 'privacy'

export const ROUTES: Record<RouteId, { path: string; title: string }> = {
  calculator: { path: '/', title: 'Trinkgeld-Rechner' },
  imprint: { path: '/impressum', title: 'Impressum – Trinkgeld-Rechner' },
  privacy: { path: '/datenschutz', title: 'Datenschutzerklärung – Trinkgeld-Rechner' },
}

/** The page addresses of earlier versions, which bookmarks and external links may still use. */
const OLD_ADDRESSES = new Map<string, RouteId>([
  ['#/', 'calculator'],
  ['#/impressum', 'imprint'],
  ['#/datenschutz', 'privacy'],
])

/** `pushState` and `replaceState` fire no event, so `useRoute` registers here as well. */
const listeners = new Set<() => void>()

function notify(): void {
  listeners.forEach((onChange) => onChange())
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  window.addEventListener('popstate', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('popstate', onChange)
  }
}

/** The legal pages also open with one trailing slash. */
function routeFromPath(pathname: string): RouteId | undefined {
  if (pathname === ROUTES.calculator.path) return 'calculator'
  if (pathname === ROUTES.imprint.path || pathname === `${ROUTES.imprint.path}/`) return 'imprint'
  if (pathname === ROUTES.privacy.path || pathname === `${ROUTES.privacy.path}/`) return 'privacy'
  return undefined
}

function currentRoute(): RouteId {
  return routeFromPath(window.location.pathname) ?? 'calculator'
}

/** The route of the current path; re-renders the caller on every page change. */
export function useRoute(): RouteId {
  return useSyncExternalStore(subscribe, currentRoute)
}

/** Shows a page without reloading the document; the page already shown adds no history entry. */
export function navigate(route: RouteId): void {
  if (route === currentRoute()) return
  window.history.pushState(null, '', ROUTES[route].path)
  notify()
}

/**
 * Replaces an old or unknown address. The target is always a path from `ROUTES`, never text
 * from the address. Any hash that does not start with `#/` is an in-page anchor.
 */
function redirectAddress(): void {
  const { hash, pathname } = window.location
  const isOldAddress = hash.startsWith('#/')
  if (!isOldAddress && routeFromPath(pathname)) return

  const target = (isOldAddress && OLD_ADDRESSES.get(hash)) || 'calculator'
  window.history.replaceState(null, '', ROUTES[target].path)
  notify()
}

/** Call once before the first render, so that the first page shown is already the right one. */
export function startRedirects(): () => void {
  redirectAddress()
  window.addEventListener('hashchange', redirectAddress)
  return () => window.removeEventListener('hashchange', redirectAddress)
}
