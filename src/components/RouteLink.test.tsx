import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RouteLink } from './RouteLink.tsx'

let interceptedByApp: boolean | undefined

/** Runs after React's handler and stops jsdom from following the link, which it cannot do. */
function recordClick(event: MouseEvent) {
  interceptedByApp = event.defaultPrevented
  event.preventDefault()
}

beforeEach(() => {
  interceptedByApp = undefined
  window.history.replaceState(null, '', '/')
  window.addEventListener('click', recordClick)
})

afterEach(() => {
  window.removeEventListener('click', recordClick)
  window.history.replaceState(null, '', '/')
})

function renderLink() {
  render(
    <RouteLink route="imprint" className="some-class" aria-current="page">
      Impressum
    </RouteLink>,
  )
  return screen.getByRole('link', { name: 'Impressum' })
}

describe('RouteLink', () => {
  it('is an anchor with the path and the given attributes', () => {
    const link = renderLink()

    expect(link).toHaveAttribute('href', '/impressum')
    expect(link).toHaveClass('some-class')
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  it('handles a plain click itself', () => {
    fireEvent.click(renderLink())

    expect(interceptedByApp).toBe(true)
    expect(window.location.pathname).toBe('/impressum')
  })

  it('handles the Enter key itself', async () => {
    renderLink().focus()

    await userEvent.keyboard('{Enter}')

    expect(interceptedByApp).toBe(true)
    expect(window.location.pathname).toBe('/impressum')
  })

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Cmd', { metaKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
    ['the middle button', { button: 1 }],
  ])('leaves a click with %s to the browser', (_name, init) => {
    const link = renderLink()

    fireEvent(link, createEvent.click(link, init))

    expect(interceptedByApp).toBe(false)
    expect(window.location.pathname).toBe('/')
  })
})
