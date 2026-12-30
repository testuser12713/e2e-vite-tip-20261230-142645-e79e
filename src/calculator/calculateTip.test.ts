import { describe, expect, it } from 'vitest'
import { calculateTip } from './calculateTip.ts'

function calculate(amountCents: number, tipHundredths: number, people: number) {
  return calculateTip({ amountCents, tipHundredths, people })
}

function result(tipCents: number, totalCents: number, perPersonCents: number) {
  return { valid: true, tipCents, totalCents, perPersonCents }
}

describe('calculateTip', () => {
  it('calculates tip, total and share', () => {
    expect(calculate(5000, 1000, 4)).toEqual(result(500, 5500, 1375))
  })

  it.each([
    ['tip and share up', 1999, 1500, 2, result(300, 2299, 1150)],
    ['the share down', 10000, 1000, 3, result(1000, 11000, 3667)],
    ['a third of a cent down', 100, 0, 3, result(0, 100, 33)],
    ['exactly half a cent of tip up', 5, 1000, 1, result(1, 6, 6)],
    ['just under half a cent of tip down', 4, 1000, 1, result(0, 4, 4)],
    // 1.15 * 0.5 is 0.57499... as a float and would round down.
    ['a half cent that a float misses up', 115, 5000, 1, result(58, 173, 173)],
    ['a tip with hundredths of a percent', 10000, 1255, 1, result(1255, 11255, 11255)],
  ])('rounds %s', (_case, amountCents, tipHundredths, people, expected) => {
    expect(calculate(amountCents, tipHundredths, people)).toEqual(expected)
  })

  it('leaves the amount unchanged at 0 percent', () => {
    expect(calculate(1999, 0, 1)).toEqual(result(0, 1999, 1999))
  })

  it('gives one person the whole total', () => {
    expect(calculate(1234, 1000, 1)).toEqual(result(123, 1357, 1357))
  })

  it('accepts the limits of every range', () => {
    expect(calculate(1, 0, 1)).toEqual(result(0, 1, 1))
    expect(calculate(1, 0, 100)).toEqual(result(0, 1, 0))
    expect(calculate(100_000_000, 10_000, 1)).toEqual(result(100_000_000, 200_000_000, 200_000_000))
    expect(calculate(100_000_000, 10_000, 100)).toEqual(result(100_000_000, 200_000_000, 2_000_000))
  })

  it.each([
    ['amount 0', 0, 1000, 1],
    ['a negative amount', -500, 1000, 1],
    ['an amount above the maximum', 100_000_001, 1000, 1],
    ['a fraction of a cent', 10.5, 1000, 1],
    ['a negative tip', 5000, -1, 1],
    ['a tip above 100 percent', 5000, 10_001, 1],
    ['0 people', 5000, 1000, 0],
    ['half a person', 5000, 1000, 2.5],
    ['101 people', 5000, 1000, 101],
    ['NaN', Number.NaN, 1000, 1],
    ['Infinity', 5000, Number.POSITIVE_INFINITY, 1],
  ])('rejects %s', (_case, amountCents, tipHundredths, people) => {
    expect(calculate(amountCents, tipHundredths, people)).toEqual({ valid: false })
  })
})
