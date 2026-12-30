import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ROUTES, useRoute } from './routes.ts'

function openAt(address: string) {
  window.history.replaceState(null, '', address)
  return renderHook(() => useRoute())
}

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('useRoute', () => {
  it.each([
    ['/impressum', 'imprint'],
    ['/impressum/', 'imprint'],
    ['/datenschutz', 'privacy'],
    ['/datenschutz/', 'privacy'],
    ['/', 'calculator'],
    ['/gibt-es-nicht', 'calculator'],
    ['/impressum/mehr', 'calculator'],
  ])('lets the path decide without a hash: %s leads to %s', (address, route) => {
    expect(openAt(address).result.current).toBe(route)
  })

  it.each([
    ['/#/impressum', 'imprint'],
    ['/#/datenschutz', 'privacy'],
    ['/impressum#/', 'calculator'],
    ['/impressum#/datenschutz', 'privacy'],
    ['/datenschutz#/impressum', 'imprint'],
    ['/impressum#/gibt-es-nicht', 'calculator'],
  ])('lets a hash decide over the path: %s leads to %s', (address, route) => {
    expect(openAt(address).result.current).toBe(route)
  })

  it.each([
    ['/impressum', 'imprint', 'calculator'],
    ['/impressum', 'imprint', 'privacy'],
    ['/datenschutz', 'privacy', 'calculator'],
    ['/datenschutz', 'privacy', 'imprint'],
  ] as const)('follows a hash change on %s from %s to %s', async (address, start, target) => {
    const { result } = openAt(address)
    expect(result.current).toBe(start)

    act(() => {
      window.location.hash = ROUTES[target].hash
    })

    await waitFor(() => expect(result.current).toBe(target))
  })
})
