import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import { ROUTES, startRedirects, type RouteId } from './routes.ts'

const ROUTE_IDS = Object.keys(ROUTES) as RouteId[]

let stopRedirects: (() => void) | undefined

/** Opens the address in a new history entry and starts the app on it, as `main.tsx` does. */
function openAt(address: string) {
  window.history.pushState(null, '', address)
  stopRedirects = startRedirects()
  return render(<App />)
}

function footerLink(name: string) {
  return within(screen.getByRole('contentinfo')).getByRole('link', { name })
}

beforeEach(() => {
  vi.mocked(window.scrollTo).mockClear()
})

afterEach(() => {
  stopRedirects?.()
  stopRedirects = undefined
})

describe('App', () => {
  it.each(ROUTE_IDS)('shows one main region, the footer links and the title on %s', (route) => {
    openAt(ROUTES[route].path)

    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(footerLink('Impressum')).toHaveAttribute('href', ROUTES.imprint.path)
    expect(footerLink('Datenschutz')).toHaveAttribute('href', ROUTES.privacy.path)
    expect(document.title).toBe(ROUTES[route].title)
  })

  it.each([
    ['Impressum', 'imprint'],
    ['Datenschutz', 'privacy'],
  ] as const)('leads from every route to its page through the link %s', async (name, target) => {
    for (const start of ROUTE_IDS) {
      const { unmount } = openAt(ROUTES[start].path)

      await userEvent.click(footerLink(name))

      await waitFor(() => expect(document.title).toBe(ROUTES[target].title))
      expect(window.location.pathname).toBe(ROUTES[target].path)
      expect(window.location.hash).toBe('')
      expect(footerLink(name)).toHaveAttribute('aria-current', 'page')
      unmount()
      stopRedirects?.()
    }
  })

  it('moves focus to the main region and scrolls to the top on a navigation only', async () => {
    openAt(ROUTES.calculator.path)
    expect(screen.getByRole('main')).not.toHaveFocus()
    expect(window.scrollTo).not.toHaveBeenCalled()

    await userEvent.click(footerLink('Impressum'))

    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('follows back and forward with content, title and address', async () => {
    openAt(ROUTES.calculator.path)
    await userEvent.click(footerLink('Impressum'))
    await userEvent.click(footerLink('Datenschutz'))

    async function expectPage(route: RouteId, heading: string) {
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeVisible()
      expect(document.title).toBe(ROUTES[route].title)
      expect(window.location.pathname).toBe(ROUTES[route].path)
    }

    await expectPage('privacy', 'Datenschutzerklärung')
    act(() => window.history.back())
    await expectPage('imprint', 'Impressum')
    act(() => window.history.back())
    await expectPage('calculator', 'Trinkgeld-Rechner')
    act(() => window.history.forward())
    await expectPage('imprint', 'Impressum')
    act(() => window.history.forward())
    await expectPage('privacy', 'Datenschutzerklärung')
  })

  it('updates page and title when an old address is entered in the open tab', async () => {
    openAt(ROUTES.privacy.path)

    act(() => {
      window.location.hash = '#/'
    })

    await waitFor(() => expect(document.title).toBe(ROUTES.calculator.title))
    expect(window.location.pathname).toBe('/')
    expect(footerLink('Datenschutz')).not.toHaveAttribute('aria-current')
  })

  it.each(['/#/', '/?q=', '/impressum?q=', '/impressum#', '/'])(
    'renders no part of the address after %s as markup',
    (prefix) => {
      const { container } = openAt(`${prefix}<img src=x onerror=alert(1)>`)

      expect(container.querySelector('img, script')).toBeNull()
      expect(container).not.toHaveTextContent('onerror')
    },
  )
})
