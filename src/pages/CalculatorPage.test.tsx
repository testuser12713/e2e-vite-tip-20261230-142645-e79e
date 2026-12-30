import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CalculatorPage } from './CalculatorPage.tsx'

const LABELS = {
  amount: 'Betrag in Euro',
  tip: 'Trinkgeld in Prozent',
  people: 'Anzahl Personen',
} as const

type Field = keyof typeof LABELS

const NEUTRAL = 'Betrag eingeben, dann erscheint hier das Ergebnis.'
const NO_RESULT = 'Kein Ergebnis: Bitte die markierten Eingaben prüfen.'
const MARKUP = '<img src=x onerror=alert(1)>'

function input(field: Field) {
  return screen.getByRole('textbox', { name: LABELS[field] })
}

async function enter(field: Field, value: string) {
  await userEvent.clear(input(field))
  if (value) await userEvent.type(input(field), value)
}

async function enterAll(amount: string, tip: string, people: string) {
  await enter('amount', amount)
  await enter('tip', tip)
  await enter('people', people)
}

/** The results by label, with the non-breaking space of the amounts as a plain one. */
function results() {
  const status = within(screen.getByRole('status'))
  const amounts = status.queryAllByRole('definition')
  return Object.fromEntries(
    status
      .queryAllByRole('term')
      .map((term, i) => [term.textContent, amounts[i]?.textContent.replace('\u00a0', ' ')]),
  )
}

function expectNoResult(message: string) {
  const status = screen.getByRole('status')
  expect(status).toHaveTextContent(message)
  expect(status).not.toHaveTextContent(/\d|€|NaN|Infinity/)
}

beforeEach(() => {
  render(<CalculatorPage />)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CalculatorPage', () => {
  it('starts neutral: start values, no error, no amounts', () => {
    expect(input('amount')).toHaveValue('')
    expect(input('tip')).toHaveValue('10')
    expect(input('people')).toHaveValue('1')
    expect(screen.queryByText(/^Bitte/)).not.toBeInTheDocument()
    for (const field of ['amount', 'tip', 'people'] as const) expect(input(field)).toBeValid()
    expectNoResult(NEUTRAL)
  })

  it.each([
    ['50', '10', '4', '5,00 €', '55,00 €', '13,75 €'],
    ['19,99', '15', '2', '3,00 €', '22,99 €', '11,50 €'],
    ['19.99', '15', '2', '3,00 €', '22,99 €', '11,50 €'],
    ['100', '10', '3', '10,00 €', '110,00 €', '36,67 €'],
    ['1234,50', '0', '1', '0,00 €', '1.234,50 €', '1.234,50 €'],
  ])('shows the results for %s €, %s %%, %s people', async (amount, tip, people, t, g, p) => {
    await enterAll(amount, tip, people)

    expect(results()).toEqual({ 'Pro Person': p, Trinkgeld: t, Gesamt: g })
  })

  it('updates the results when any one field changes', async () => {
    await enterAll('50', '10', '4')

    await enter('amount', '100')
    expect(results()).toEqual({ 'Pro Person': '27,50 €', Trinkgeld: '10,00 €', Gesamt: '110,00 €' })
    await enter('tip', '20')
    expect(results()).toEqual({ 'Pro Person': '30,00 €', Trinkgeld: '20,00 €', Gesamt: '120,00 €' })
    await enter('people', '2')
    expect(results()).toEqual({ 'Pro Person': '60,00 €', Trinkgeld: '20,00 €', Gesamt: '120,00 €' })
  })

  it.each<[Field, string, RegExp]>([
    ['amount', '', /über 0 bis 1\.000\.000 €/],
    ['amount', '0', /über 0 bis 1\.000\.000 €/],
    ['amount', '-5', /über 0 bis 1\.000\.000 €/],
    ['amount', 'abc', /über 0 bis 1\.000\.000 €/],
    ['amount', '1,234', /höchstens zwei Nachkommastellen/],
    ['tip', '', /von 0 bis 100 %/],
    ['tip', '-1', /von 0 bis 100 %/],
    ['tip', '101', /von 0 bis 100 %/],
    ['people', '', /ganze Zahl von 1 bis 100/],
    ['people', '0', /ganze Zahl von 1 bis 100/],
    ['people', '2,5', /ganze Zahl von 1 bis 100/],
    ['people', '101', /ganze Zahl von 1 bis 100/],
  ])('replaces the results with an error at %s "%s" until corrected', async (field, raw, message) => {
    await enterAll('50', '10', '4')

    await enter(field, raw)

    expect(input(field)).toBeInvalid()
    expect(input(field)).toHaveAccessibleDescription(message)
    expect(screen.getAllByText(/^Bitte/)).toHaveLength(1)
    expectNoResult(NO_RESULT)

    await enter(field, '2')

    expect(input(field)).toBeValid()
    expect(screen.queryByText(/^Bitte/)).not.toBeInTheDocument()
    expect(results()).toHaveProperty('Gesamt')
  })

  it('shows no error at an amount nobody has typed yet', async () => {
    await enter('tip', '20')
    expectNoResult(NEUTRAL)

    await enter('tip', '101')
    expect(input('amount')).toBeValid()
    expectNoResult(NO_RESULT)
  })

  it('reaches the fields by keyboard in reading order', async () => {
    for (const field of ['amount', 'tip', 'people'] as const) {
      await userEvent.tab()
      expect(input(field)).toHaveFocus()
    }
  })

  it.each<Field>(['amount', 'tip', 'people'])('treats markup in %s as text', async (field) => {
    await enterAll('50', '10', '4')

    await enter(field, MARKUP)

    expect(input(field)).toHaveValue(MARKUP)
    expect(document.querySelector('img')).toBeNull()
    expectNoResult(NO_RESULT)
  })

  it('ignores Enter and neither sends nor stores the inputs', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open')
    const address = window.location.href
    const historyLength = window.history.length

    await enterAll('50{Enter}', '10{Enter}', '4{Enter}')

    expect(results()).toHaveProperty('Gesamt', '55,00 €')
    expect(document.querySelector('form')).toBeNull()
    expect(window.location.href).toBe(address)
    expect(window.history).toHaveLength(historyLength)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhrSpy).not.toHaveBeenCalled()
    expect(document.cookie).toBe('')
    expect(localStorage).toHaveLength(0)
    expect(sessionStorage).toHaveLength(0)
  })
})
