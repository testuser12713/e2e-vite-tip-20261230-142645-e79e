import { describe, expect, it } from 'vitest'
import { calculateTip, type RoundingMode } from './calculateTip.ts'

function calculate(
  amountCents: number,
  tipHundredths: number,
  people: number,
  rounding: RoundingMode = 'exact',
) {
  return calculateTip({ amountCents, tipHundredths, people, rounding })
}

function result(tipCents: number, totalCents: number, perPersonCents: number) {
  return { valid: true, tipCents, totalCents, perPersonCents }
}

describe('calculateTip', () => {
  it('calculates tip, total and share', () => {
    expect(calculate(5000, 1000, 4)).toEqual(result(500, 5500, 1375))
  })

  it('splits 100 euros with a tip of 10 percent between 500 people', () => {
    expect(calculate(10000, 1000, 500)).toEqual(result(1000, 11000, 22))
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
    expect(calculate(1, 0, 500)).toEqual(result(0, 1, 0))
    expect(calculate(100_000_000, 10_000, 1)).toEqual(result(100_000_000, 200_000_000, 200_000_000))
    expect(calculate(100_000_000, 10_000, 500)).toEqual(result(100_000_000, 200_000_000, 400_000))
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
    ['501 people', 5000, 1000, 501],
    ['NaN', Number.NaN, 1000, 1],
    ['Infinity', 5000, Number.POSITIVE_INFINITY, 1],
  ])('rejects %s', (_case, amountCents, tipHundredths, people) => {
    expect(calculate(amountCents, tipHundredths, people)).toEqual({ valid: false })
  })
})

describe('calculateTip with a rounded share', () => {
  it.each<[RoundingMode, ReturnType<typeof result>]>([
    ['exact', result(1000, 11000, 3667)],
    ['tenCents', result(1010, 11010, 3670)],
    ['wholeEuro', result(1100, 11100, 3700)],
  ])('derives total and tip from the share: %s', (rounding, expected) => {
    expect(calculate(10000, 1000, 3, rounding)).toEqual(expected)
  })

  it.each<RoundingMode>(['exact', 'tenCents', 'wholeEuro'])(
    'keeps a share that already is a multiple: %s',
    (rounding) => {
      expect(calculate(10000, 1000, 2, rounding)).toEqual(result(1000, 11000, 5500))
    },
  )

  it('rounds up from the unrounded share, not from its whole cents', () => {
    expect(calculate(3001, 0, 3, 'exact')).toEqual(result(0, 3001, 1000))
    expect(calculate(3001, 0, 3, 'tenCents')).toEqual(result(29, 3030, 1010))
    expect(calculate(3001, 0, 3, 'wholeEuro')).toEqual(result(299, 3300, 1100))
  })

  it('rounds the tip to whole cents before it rounds the share up', () => {
    // 10 % of 10.04 is 1.004: the tip is 1.00, so the share is 11.04 and not a fraction more.
    expect(calculate(1004, 1000, 1, 'tenCents')).toEqual(result(106, 1110, 1110))
    // 1 % of 0.10 is a tenth of a cent, which is dropped and does not push the share up.
    expect(calculate(10, 100, 1, 'tenCents')).toEqual(result(0, 10, 10))
  })

  it('stays exact at the limits of every range', () => {
    expect(calculate(1, 0, 500, 'tenCents')).toEqual(result(4999, 5000, 10))
    expect(calculate(1, 0, 500, 'wholeEuro')).toEqual(result(49_999, 50_000, 100))
    expect(calculate(100_000_000, 10_000, 1, 'wholeEuro')).toEqual(
      result(100_000_000, 200_000_000, 200_000_000),
    )
    expect(calculate(99_999_999, 10_000, 500, 'wholeEuro')).toEqual(
      result(100_000_001, 200_000_000, 400_000),
    )
  })

  it.each<RoundingMode>(['tenCents', 'wholeEuro'])('rejects invalid input: %s', (rounding) => {
    expect(calculate(0, 1000, 1, rounding)).toEqual({ valid: false })
    expect(calculate(5000, 10_001, 1, rounding)).toEqual({ valid: false })
    expect(calculate(5000, 1000, 0, rounding)).toEqual({ valid: false })
  })
})
