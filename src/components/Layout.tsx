import type { JSX, ReactNode } from 'react'
import { ROUTES, useRoute, type RouteId } from '../routes.ts'

const FOOTER_LINKS: { route: RouteId; label: string }[] = [
  { route: 'imprint', label: 'Impressum' },
  { route: 'privacy', label: 'Datenschutz' },
]

/** The frame of every page: the main region and the footer with the legal links. */
export function Layout({ children }: { children: ReactNode }): JSX.Element {
  const currentRoute = useRoute()

  return (
    <>
      {/* tabIndex -1: App moves focus here after a navigation. */}
      <main className="layout-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="layout-footer">
        <nav aria-label="Rechtliches">
          <ul className="layout-footer-links">
            {FOOTER_LINKS.map(({ route, label }) => (
              <li key={route}>
                <a
                  className="layout-footer-link"
                  href={ROUTES[route].hash}
                  aria-current={route === currentRoute ? 'page' : undefined}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </footer>
    </>
  )
}
