import { expect, it } from 'vitest'
import { formatEuro } from './formatEuro.ts'

it.each([
  [0, '0,00\u00a0€'],
  [1, '0,01\u00a0€'],
  [500, '5,00\u00a0€'],
  [123_450, '1.234,50\u00a0€'],
  [200_000_000, '2.000.000,00\u00a0€'],
])('formats %i cents', (cents, text) => {
  expect(formatEuro(cents)).toBe(text)
})
