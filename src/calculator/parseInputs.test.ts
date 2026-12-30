import { describe, expect, it } from 'vitest'
import { parseInputs, type RawInputs } from './parseInputs.ts'

function parse(field: keyof RawInputs, raw: string) {
  return parseInputs({ amount: '50', tip: '10', people: '1', [field]: raw })[field]
}

describe('parseInputs', () => {
  it('reads all three fields', () => {
    expect(parseInputs({ amount: '50', tip: '10', people: '4' })).toEqual({
      amount: { valid: true, value: 5000 },
      tip: { valid: true, value: 1000 },
      people: { valid: true, value: 4 },
    })
  })

  it.each<[keyof RawInputs, string, number]>([
    ['amount', '19,99', 1999],
    ['amount', '19.99', 1999],
    ['amount', '19,9', 1990],
    ['amount', '19,', 1900],
    ['amount', '  19,99 ', 1999],
    ['amount', '0,01', 1],
    ['amount', '1000000', 100_000_000],
    ['amount', '1000000,00', 100_000_000],
    ['tip', '0', 0],
    ['tip', '12,5', 1250],
    ['tip', '12.55', 1255],
    ['tip', '100', 10_000],
    ['people', '1', 1],
    ['people', ' 7 ', 7],
    ['people', '500', 500],
  ])('accepts %s "%s"', (field, raw, value) => {
    expect(parse(field, raw)).toEqual({ valid: true, value })
  })

  it.each<[keyof RawInputs, string]>([
    ...['', '   ', '0', '0,00', '-5', 'abc', '1,234', '1.234', '1.234,50', '1e3', '+5', ',', '5 €'].map(
      (raw): [keyof RawInputs, string] => ['amount', raw],
    ),
    ['amount', '1000000,01'],
    ['amount', '9'.repeat(400)],
    ['amount', 'Infinity'],
    ['tip', ''],
    ['tip', '-1'],
    ['tip', '100,01'],
    ['tip', '101'],
    ['tip', '12,345'],
    ['people', ''],
    ['people', '0'],
    ['people', '-1'],
    ['people', '2,5'],
    ['people', '501'],
  ])('rejects %s "%s"', (field, raw) => {
    expect(parse(field, raw)).toMatchObject({ valid: false })
  })

  it.each<[keyof RawInputs, RegExp]>([
    ['amount', /über 0 bis 1\.000\.000 €.*zwei Nachkommastellen/],
    ['tip', /von 0 bis 100 %.*zwei Nachkommastellen/],
    ['people', /ganze Zahl von 1 bis 500 /],
  ])('names the allowed range of %s', (field, message) => {
    expect(parse(field, 'abc')).toEqual({ valid: false, message: expect.stringMatching(message) })
  })
})
