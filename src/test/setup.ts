import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// jsdom has no layout and only logs "not implemented" for scrollTo.
window.scrollTo = vi.fn()

// The calculator remembers inputs there, which must not reach the next test.
beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
})
