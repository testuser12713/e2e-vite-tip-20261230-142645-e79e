import type { JSX, ReactNode } from 'react'
import { useRoute, type RouteId } from '../routes.ts'
import { RouteLink } from './RouteLink.tsx'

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
                <RouteLink
                  className="layout-footer-link"
                  route={route}
                  aria-current={route === currentRoute ? 'page' : undefined}
                >
                  {label}
                </RouteLink>
              </li>
            ))}
          </ul>
        </nav>
      </footer>
    </>
  )
}
