import { useEffect, useRef, type JSX } from 'react'
import { Layout } from './components/Layout.tsx'
import { CalculatorPage } from './pages/CalculatorPage.tsx'
import { ImprintPage } from './pages/ImprintPage.tsx'
import { PrivacyPage } from './pages/PrivacyPage.tsx'
import { ROUTES, useRoute, type RouteId } from './routes.ts'

const PAGES: Record<RouteId, () => JSX.Element | null> = {
  calculator: CalculatorPage,
  imprint: ImprintPage,
  privacy: PrivacyPage,
}

export function App(): JSX.Element {
  const route = useRoute()
  const shownRoute = useRef(route)
  const Page = PAGES[route]

  useEffect(() => {
    document.title = ROUTES[route].title

    // Only a navigation moves focus and scroll position, the first load leaves both alone.
    if (shownRoute.current === route) return
    shownRoute.current = route
    document.querySelector('main')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [route])

  return (
    <Layout>
      <Page />
    </Layout>
  )
}
