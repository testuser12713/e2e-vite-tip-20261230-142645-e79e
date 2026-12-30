import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import { ROUTES, routeFromHash, type RouteId } from './routes.ts'

const ROUTE_IDS = Object.keys(ROUTES) as RouteId[]

function openAt(hash: string) {
  window.history.replaceState(null, '', `/${hash}`)
  return render(<App />)
}

function footerLink(name: string) {
  return within(screen.getByRole('contentinfo')).getByRole('link', { name })
}

beforeEach(() => {
  vi.mocked(window.scrollTo).mockClear()
})

describe('routeFromHash', () => {
  it.each([
    ['#/', 'calculator'],
    ['#/impressum', 'imprint'],
    ['#/datenschutz', 'privacy'],
    ['', 'calculator'],
    ['#/gibt-es-nicht', 'calculator'],
  ])('maps "%s" to %s', (hash, route) => {
    expect(routeFromHash(hash)).toBe(route)
  })
})

describe('App', () => {
  it.each(ROUTE_IDS)('shows one main region, the footer links and the title on %s', (route) => {
    openAt(ROUTES[route].hash)

    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(footerLink('Impressum')).toHaveAttribute('href', ROUTES.imprint.hash)
    expect(footerLink('Datenschutz')).toHaveAttribute('href', ROUTES.privacy.hash)
    expect(document.title).toBe(ROUTES[route].title)
  })

  it.each([
    ['Impressum', 'imprint'],
    ['Datenschutz', 'privacy'],
  ] as const)('leads from every route to its page through the link %s', async (name, target) => {
    for (const start of ROUTE_IDS) {
      const { unmount } = openAt(ROUTES[start].hash)

      await userEvent.click(footerLink(name))

      await waitFor(() => expect(document.title).toBe(ROUTES[target].title))
      expect(window.location.hash).toBe(ROUTES[target].hash)
      expect(footerLink(name)).toHaveAttribute('aria-current', 'page')
      unmount()
    }
  })

  it('moves focus to the main region and scrolls to the top on a navigation only', async () => {
    openAt(ROUTES.calculator.hash)
    expect(screen.getByRole('main')).not.toHaveFocus()
    expect(window.scrollTo).not.toHaveBeenCalled()

    await userEvent.click(footerLink('Impressum'))

    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('follows the address when it changes without a click', async () => {
    openAt(ROUTES.privacy.hash)

    act(() => {
      window.location.hash = ROUTES.calculator.hash
    })

    await waitFor(() => expect(document.title).toBe(ROUTES.calculator.title))
    expect(footerLink('Datenschutz')).not.toHaveAttribute('aria-current')
  })
})
