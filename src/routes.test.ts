import { act, renderHook, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { navigate, PrerenderedRoute, ROUTES, startRedirects, useRoute, type RouteId } from './routes.ts'

let stopRedirects: (() => void) | undefined

/** Opens the address in a new history entry, the way the app starts on it. */
function openAt(address: string) {
  window.history.pushState(null, '', address)
  stopRedirects = startRedirects()
  return renderHook(() => useRoute())
}

function shownAddress(): string {
  const { pathname, search, hash } = window.location
  return pathname + search + hash
}

/** Resolves once the browser has reported the new hash to the app. */
async function enterHash(hash: string) {
  await act(async () => {
    const reported = new Promise((resolve) => {
      window.addEventListener('hashchange', resolve, { once: true })
    })
    window.location.hash = hash
    await reported
  })
}

afterEach(() => {
  stopRedirects?.()
  stopRedirects = undefined
  window.history.replaceState(null, '', '/')
})

const OLD_AND_UNKNOWN_HASHES: [hash: string, target: RouteId][] = [
  ['#/', 'calculator'],
  ['#/impressum', 'imprint'],
  ['#/datenschutz', 'privacy'],
  ['#/gibt-es-nicht', 'calculator'],
  ['#/impressum/', 'calculator'],
  ['#/%69mpressum', 'calculator'],
  ['#//evil.example', 'calculator'],
  ['#/https://evil.example', 'calculator'],
  ['#/<img src=x onerror=alert(1)>', 'calculator'],
]

describe('address on the first load', () => {
  it.each([
    ['/', 'calculator'],
    ['/impressum', 'imprint'],
    ['/impressum/', 'imprint'],
    ['/datenschutz', 'privacy'],
    ['/datenschutz/', 'privacy'],
    ['/impressum#imprint-operator', 'imprint'],
    ['/#inhalt', 'calculator'],
  ])('keeps %s and shows %s', (address, route) => {
    expect(openAt(address).result.current).toBe(route)
    expect(shownAddress()).toBe(address)
  })

  it.each([
    '/gibt-es-nicht',
    '/impressum/mehr',
    '/impressum//',
    '/Impressum',
    '/gibt-es-nicht#inhalt',
    '/gibt-es-nicht?ziel=/impressum',
  ])('replaces the unknown address %s by the calculator', (address) => {
    expect(openAt(address).result.current).toBe('calculator')
    expect(shownAddress()).toBe('/')
  })

  it.each(OLD_AND_UNKNOWN_HASHES)('replaces /%s by the path of %s', (hash, target) => {
    expect(openAt(`/${hash}`).result.current).toBe(target)
    expect(shownAddress()).toBe(ROUTES[target].path)
  })

  it('lets an old address outrank the path', () => {
    expect(openAt('/impressum#/datenschutz').result.current).toBe('privacy')
    expect(shownAddress()).toBe('/datenschutz')
  })

  it('replaces the history entry instead of adding one', () => {
    window.history.pushState(null, '', '/#/impressum')
    const entries = window.history.length

    stopRedirects = startRedirects()

    expect(shownAddress()).toBe('/impressum')
    expect(window.history.length).toBe(entries)
  })
})

describe('hash entered in an open tab', () => {
  it.each(OLD_AND_UNKNOWN_HASHES)('replaces %s by the path of %s', async (hash, target) => {
    const { result } = openAt(target === 'imprint' ? '/datenschutz' : '/impressum')

    await enterHash(hash)

    expect(result.current).toBe(target)
    expect(shownAddress()).toBe(ROUTES[target].path)
  })

  it('does not lead back to the old address', async () => {
    const { result } = openAt('/')
    await enterHash('#/impressum')
    act(() => navigate('privacy'))

    act(() => window.history.back())
    await waitFor(() => expect(result.current).toBe('imprint'))
    expect(shownAddress()).toBe('/impressum')

    act(() => window.history.back())
    await waitFor(() => expect(result.current).toBe('calculator'))
    expect(shownAddress()).toBe('/')
  })

  it('leaves an in-page anchor alone', async () => {
    const { result } = openAt('/impressum')

    await enterHash('#imprint-operator')

    expect(result.current).toBe('imprint')
    expect(shownAddress()).toBe('/impressum#imprint-operator')
  })
})

describe('navigate', () => {
  it('adds one history entry per page change', () => {
    const { result } = openAt('/')
    const entries = window.history.length

    act(() => navigate('imprint'))

    expect(result.current).toBe('imprint')
    expect(shownAddress()).toBe('/impressum')
    expect(window.history.length).toBe(entries + 1)
  })

  it.each(['/impressum', '/impressum/'])('adds none for the page shown at %s', (address) => {
    openAt(address)
    const entries = window.history.length

    act(() => navigate('imprint'))

    expect(shownAddress()).toBe(address)
    expect(window.history.length).toBe(entries)
  })
})

describe('rendering without a browser', () => {
  it.each(Object.keys(ROUTES) as RouteId[])('uses the given route %s, not the address', (route) => {
    window.history.replaceState(null, '', route === 'imprint' ? '/datenschutz' : '/impressum')
    const ShownRoute = () => useRoute()

    const html = renderToString(
      createElement(PrerenderedRoute, { value: route }, createElement(ShownRoute)),
    )

    expect(html).toBe(route)
  })
})
