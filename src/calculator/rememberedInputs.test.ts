import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  clearRememberedInputs,
  loadRememberedInputs,
  saveRememberedInputs,
  type RememberedInputs,
} from './rememberedInputs.ts'

const KEY = 'trinkgeld-rechner'
const ALL: RememberedInputs = { tip: '12,5', people: '4', rounding: 'tenCents' }

function store(entry: unknown) {
  localStorage.setItem(KEY, JSON.stringify(entry))
}

function stored(): unknown {
  return JSON.parse(localStorage.getItem(KEY) ?? 'null')
}

function fail(): never {
  throw new DOMException('blocked', 'SecurityError')
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('rememberedInputs', () => {
  it('remembers nothing at first', () => {
    expect(loadRememberedInputs()).toEqual({})
    expect(localStorage).toHaveLength(0)
  })

  it('loads what was saved, as typed and under one key', () => {
    saveRememberedInputs(ALL)

    expect(loadRememberedInputs()).toEqual(ALL)
    expect(stored()).toEqual(ALL)
    expect(localStorage).toHaveLength(1)
  })

  it.each(['exact', 'tenCents', 'wholeEuro'] as const)('remembers the mode %s', (rounding) => {
    saveRememberedInputs({ rounding })

    expect(loadRememberedInputs()).toEqual({ rounding })
  })

  it.each(['250', '500'])('remembers %s people', (people) => {
    saveRememberedInputs({ people })

    expect(loadRememberedInputs()).toEqual({ people })
  })

  it('merges the given fields over the remembered ones', () => {
    saveRememberedInputs(ALL)
    saveRememberedInputs({ people: '2' })

    expect(loadRememberedInputs()).toEqual({ ...ALL, people: '2' })
  })

  it('keeps the remembered value of a field that is given invalid', () => {
    saveRememberedInputs(ALL)
    saveRememberedInputs({ tip: '150', people: '0', rounding: 'exact' })

    expect(stored()).toEqual({ ...ALL, rounding: 'exact' })
  })

  it.each<[keyof RememberedInputs, unknown]>([
    ['tip', 12.5],
    ['tip', null],
    ['tip', ['10']],
    ['tip', ''],
    ['tip', '100,01'],
    ['tip', 'abc'],
    ['people', 4],
    ['people', '0'],
    ['people', '501'],
    ['people', 'abc'],
    ['people', '2,5'],
    ['rounding', 'fiveCents'],
    ['rounding', 'toString'],
    ['rounding', '__proto__'],
    ['rounding', ['exact']],
    ['rounding', true],
  ])('leaves out %s when it is %j and keeps the others', (field, value) => {
    store({ ...ALL, [field]: value })
    const { [field]: _unusable, ...others } = ALL

    expect(loadRememberedInputs()).toEqual(others)
  })

  it.each(['', '{', 'abc', 'null', '[]', '["12,5"]', '"12,5"', '5', 'true'])(
    'treats the entry %j as nothing remembered and replaces it on saving',
    (entry) => {
      localStorage.setItem(KEY, entry)
      expect(loadRememberedInputs()).toEqual({})

      saveRememberedInputs({ tip: '5' })
      expect(stored()).toEqual({ tip: '5' })
    },
  )

  it('ignores unknown fields and drops them on the next save', () => {
    store({ ...ALL, amount: '99', extra: 1 })
    expect(loadRememberedInputs()).toEqual(ALL)

    saveRememberedInputs({ tip: '5' })
    expect(stored()).toEqual({ ...ALL, tip: '5' })
  })

  it('removes the whole entry and nothing else', () => {
    localStorage.setItem('other', 'x')
    saveRememberedInputs(ALL)

    clearRememberedInputs()

    expect(localStorage.getItem(KEY)).toBeNull()
    expect(localStorage.getItem('other')).toBe('x')
    expect(loadRememberedInputs()).toEqual({})
  })

  it('does not throw when reading, writing or deleting fails', () => {
    saveRememberedInputs(ALL)
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail)
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail)
    const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(fail)

    expect(loadRememberedInputs()).toEqual({})
    expect(() => saveRememberedInputs(ALL)).not.toThrow()
    expect(() => clearRememberedInputs()).not.toThrow()
    for (const spy of [read, write, remove]) expect(spy).toHaveBeenCalled()
  })

  it('does not throw when the localStorage property itself is blocked', () => {
    const property = vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(fail)

    expect(loadRememberedInputs()).toEqual({})
    expect(() => saveRememberedInputs(ALL)).not.toThrow()
    expect(() => clearRememberedInputs()).not.toThrow()
    expect(property).toHaveBeenCalled()
  })
})
