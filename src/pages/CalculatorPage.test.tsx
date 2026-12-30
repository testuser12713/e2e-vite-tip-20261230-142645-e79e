import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CalculatorPage } from './CalculatorPage.tsx'

const LABELS = {
  amount: 'Betrag in Euro',
  tip: 'Trinkgeld in Prozent',
  people: 'Anzahl Personen',
} as const

type Field = keyof typeof LABELS

const ROUNDINGS = ['Genau', 'Auf 10 Cent aufrunden', 'Auf ganze Euro aufrunden'] as const

type Rounding = (typeof ROUNDINGS)[number]

const NEUTRAL = 'Betrag eingeben, dann erscheint hier das Ergebnis.'
const NO_RESULT = 'Kein Ergebnis: Bitte die markierten Eingaben prüfen.'
const MARKUP = '<img src=x onerror=alert(1)>'

function input(field: Field) {
  return screen.getByRole('textbox', { name: LABELS[field] })
}

function option(name: Rounding) {
  return screen.getByRole('radio', { name })
}

function expectOnlyChecked(name: Rounding) {
  expect(ROUNDINGS.filter((other) => (option(other) as HTMLInputElement).checked)).toEqual([name])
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

/** The result's own status, not the one next to it for the copy feedback. */
function resultStatus() {
  const [status, ...others] = within(screen.getByRole('region', { name: 'Ergebnis' }))
    .getAllByRole('status')
    .filter((candidate) => !candidate.matches('.copy-status'))
  if (!status || others.length > 0) throw new Error('There is not exactly one result status')
  return status
}

function resetButton() {
  return screen.getByRole('button', { name: 'Zurücksetzen' })
}

/** The results by label, with the non-breaking space of the amounts as a plain one. */
function results() {
  const status = within(resultStatus())
  const amounts = status.queryAllByRole('definition')
  return Object.fromEntries(
    status
      .queryAllByRole('term')
      .map((term, i) => [term.textContent, amounts[i]?.textContent.replace('\u00a0', ' ')]),
  )
}

function expectNoResult(message: string) {
  const status = resultStatus()
  expect(status).toHaveTextContent(message)
  expect(status).not.toHaveTextContent(/\d|€|NaN|Infinity/)
}

const KEY = 'trinkgeld-rechner'

/** Mounts the page anew, as a reload does: only what the browser stored survives. */
function reopen() {
  cleanup()
  render(<CalculatorPage />)
}

function stored(): unknown {
  return JSON.parse(localStorage.getItem(KEY) ?? 'null')
}

function expectInputs(tip: string, people: string, rounding: Rounding) {
  expect(input('amount')).toHaveValue('')
  expect(input('tip')).toHaveValue(tip)
  expect(input('people')).toHaveValue(people)
  expectOnlyChecked(rounding)
  expect(screen.queryByText(/^Bitte/)).not.toBeInTheDocument()
  expectNoResult(NEUTRAL)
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
    ['100', '10', '500', '10,00 €', '110,00 €', '0,22 €'],
    ['1234,50', '0', '1', '0,00 €', '1.234,50 €', '1.234,50 €'],
  ])('shows the results for %s €, %s %%, %s people', async (amount, tip, people, t, g, p) => {
    await enterAll(amount, tip, people)

    expect(results()).toEqual({ 'Pro Person': p, Trinkgeld: t, Gesamt: g })
  })

  it('states the allowed range at the people field', () => {
    expect(input('people')).toHaveAccessibleDescription('Ganze Zahl von 1 bis 500')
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
    ['people', '', /ganze Zahl von 1 bis 500 /],
    ['people', '0', /ganze Zahl von 1 bis 500 /],
    ['people', '2,5', /ganze Zahl von 1 bis 500 /],
    ['people', '501', /ganze Zahl von 1 bis 500 /],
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

  it('ignores Enter and sends the inputs nowhere', async () => {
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
  })
})

describe('CalculatorPage rounding choice', () => {
  it('is a named group of three options with "Genau" preselected', () => {
    const group = within(screen.getByRole('group', { name: 'Betrag pro Person' }))

    expect(group.getAllByRole('radio')).toEqual(ROUNDINGS.map(option))
    expectOnlyChecked('Genau')
  })

  it.each<[string, string, string, Rounding, string, string, string]>([
    ['100', '10', '3', 'Genau', '36,67 €', '10,00 €', '110,00 €'],
    ['100', '10', '3', 'Auf 10 Cent aufrunden', '36,70 €', '10,10 €', '110,10 €'],
    ['100', '10', '3', 'Auf ganze Euro aufrunden', '37,00 €', '11,00 €', '111,00 €'],
    ['100', '10', '2', 'Genau', '55,00 €', '10,00 €', '110,00 €'],
    ['100', '10', '2', 'Auf 10 Cent aufrunden', '55,00 €', '10,00 €', '110,00 €'],
    ['100', '10', '2', 'Auf ganze Euro aufrunden', '55,00 €', '10,00 €', '110,00 €'],
    ['30,01', '0', '3', 'Auf 10 Cent aufrunden', '10,10 €', '0,29 €', '30,30 €'],
  ])('shows for %s €, %s %%, %s people with "%s"', async (amount, tip, people, name, p, t, g) => {
    await enterAll(amount, tip, people)
    await userEvent.click(option(name))

    expect(results()).toEqual({ 'Pro Person': p, Trinkgeld: t, Gesamt: g })
  })

  it('updates all results on every switch and leaves the inputs unchanged', async () => {
    await enterAll('100', '10', '3')
    const exact = results()

    await userEvent.click(option('Auf ganze Euro aufrunden'))

    expectOnlyChecked('Auf ganze Euro aufrunden')
    expect(results()).toEqual({ 'Pro Person': '37,00 €', Trinkgeld: '11,00 €', Gesamt: '111,00 €' })
    expect(input('amount')).toHaveValue('100')
    expect(input('tip')).toHaveValue('10')
    expect(input('people')).toHaveValue('3')

    await userEvent.click(option('Genau'))

    expectOnlyChecked('Genau')
    expect(results()).toEqual(exact)
  })

  it('keeps the neutral message and marks no field while the amount is empty', async () => {
    await userEvent.click(option('Auf 10 Cent aufrunden'))

    expectOnlyChecked('Auf 10 Cent aufrunden')
    expect(input('amount')).toBeValid()
    expect(screen.queryByText(/^Bitte/)).not.toBeInTheDocument()
    expectNoResult(NEUTRAL)
  })

  it('keeps an error message and applies the choice after the correction', async () => {
    await enterAll('100', '10', '0')

    await userEvent.click(option('Auf ganze Euro aufrunden'))

    expect(input('people')).toBeInvalid()
    expect(screen.getAllByText(/^Bitte/)).toHaveLength(1)
    expectNoResult(NO_RESULT)

    await enter('people', '3')

    expectOnlyChecked('Auf ganze Euro aufrunden')
    expect(results()).toHaveProperty('Pro Person', '37,00 €')
  })

  it('is one tab stop after the fields and switches with the arrow keys', async () => {
    await enterAll('100', '10', '3')

    await userEvent.tab()
    expect(option('Genau')).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    expect(option('Auf 10 Cent aufrunden')).toHaveFocus()
    expectOnlyChecked('Auf 10 Cent aufrunden')
    expect(results()).toHaveProperty('Pro Person', '36,70 €')

    await userEvent.tab()
    for (const name of ROUNDINGS) expect(option(name)).not.toHaveFocus()
  })
})

describe('CalculatorPage remembered inputs', () => {
  it('shows tip, people and rounding again after reopening, with an empty amount', async () => {
    await enterAll('50', '12,5', '4')
    await userEvent.click(option('Auf 10 Cent aufrunden'))

    reopen()

    expectInputs('12,5', '4', 'Auf 10 Cent aufrunden')
    await enter('amount', '50')
    expect(results()).toEqual({ 'Pro Person': '14,10 €', Trinkgeld: '6,40 €', Gesamt: '56,40 €' })
  })

  it('shows 250 people again after reopening', async () => {
    await enter('people', '250')

    reopen()

    expectInputs('10', '250', 'Genau')
  })

  it.each([
    ['501 people', '{"people":"501"}'],
    ['501 people as a number', '{"people":501}'],
    ['text instead of a number', '{"people":"abc"}'],
    ['invalid JSON', '{"people":"501"'],
  ])('calculates with the start value after loading %s', async (_case, entry) => {
    localStorage.setItem(KEY, entry)

    reopen()

    expectInputs('10', '1', 'Genau')
    await enter('amount', '100')
    expect(results()).toEqual({
      'Pro Person': '110,00 €',
      Trinkgeld: '10,00 €',
      Gesamt: '110,00 €',
    })
  })

  it('stores nothing on opening or when only the amount changes', async () => {
    expectInputs('10', '1', 'Genau')
    expect(localStorage).toHaveLength(0)

    await enter('amount', '50')
    expect(localStorage).toHaveLength(0)
  })

  it('puts the amount into no storage, cookie or address', async () => {
    const address = window.location.href

    await enterAll('7654,32', '12,5', '4')
    await userEvent.click(option('Auf ganze Euro aufrunden'))
    await enter('amount', '8765,43')

    expect(localStorage).toHaveLength(1)
    expect(stored()).toEqual({ tip: '12,5', people: '4', rounding: 'wholeEuro' })
    expect(sessionStorage).toHaveLength(0)
    expect(document.cookie).toBe('')
    expect(window.location.href).toBe(address)
  })

  it('keeps the last valid value of a field when an invalid one is entered', async () => {
    await enterAll('50', '12,5', '4')

    await userEvent.clear(input('people'))
    await userEvent.type(input('people'), '0')
    await userEvent.clear(input('tip'))
    await userEvent.paste('150')
    // Saving a valid change must not touch the two fields that are invalid right now.
    await userEvent.click(option('Auf 10 Cent aufrunden'))
    expect(input('people')).toBeInvalid()
    expect(input('tip')).toBeInvalid()

    reopen()

    expectInputs('12,5', '4', 'Auf 10 Cent aufrunden')
  })

  it('stores nothing for an invalid input and falls back to the start value', async () => {
    await enter('people', '0')
    expect(localStorage).toHaveLength(0)

    reopen()

    expectInputs('10', '1', 'Genau')
  })

  it.each<[string, object, string, string, Rounding]>([
    ['tip of a wrong type', { tip: 12.5 }, '10', '4', 'Auf 10 Cent aufrunden'],
    ['people out of range', { people: '501' }, '12,5', '1', 'Auf 10 Cent aufrunden'],
    ['unknown rounding', { rounding: 'toString' }, '12,5', '4', 'Genau'],
    ['additional amount', { amount: '99' }, '12,5', '4', 'Auf 10 Cent aufrunden'],
  ])('opens without an error with a stored %s', (_case, fields, tip, people, rounding) => {
    const entry = { tip: '12,5', people: '4', rounding: 'tenCents', ...fields }
    localStorage.setItem(KEY, JSON.stringify(entry))

    reopen()

    expectInputs(tip, people, rounding)
  })

  it.each(['{', 'null', '[]', '5'])('opens with the start values at the entry %s', (entry) => {
    localStorage.setItem(KEY, entry)

    reopen()

    expectInputs('10', '1', 'Genau')
  })

  it('calculates correctly while the storage throws', async () => {
    const property = vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })

    reopen()
    expectInputs('10', '1', 'Genau')
    await enterAll('100', '10', '3')
    await userEvent.click(option('Auf ganze Euro aufrunden'))

    expect(property).toHaveBeenCalled()
    expect(results()).toEqual({ 'Pro Person': '37,00 €', Trinkgeld: '11,00 €', Gesamt: '111,00 €' })
  })
})

describe('CalculatorPage on prerendered markup', () => {
  /** Puts the markup of the build into the document, `use` acts on it before the app starts. */
  function takeOver(use?: () => void) {
    cleanup()
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(<CalculatorPage />)
    const amount = input('amount')
    use?.()
    const logged = vi.spyOn(console, 'error')
    render(<CalculatorPage />, { container, hydrate: true })
    expect(logged).not.toHaveBeenCalled()
    expect(input('amount')).toBe(amount)
  }

  it('shows the remembered values with an empty amount and logs no error', () => {
    const entry = JSON.stringify({ tip: '12,5', people: '4', rounding: 'tenCents' })
    localStorage.setItem(KEY, entry)

    takeOver()

    expectInputs('12,5', '4', 'Auf 10 Cent aufrunden')
    expect(localStorage.getItem(KEY)).toBe(entry)
  })

  it('shows the start values on a first visit and stores nothing', () => {
    takeOver()

    expectInputs('10', '1', 'Genau')
    expect(localStorage).toHaveLength(0)
  })

  it('keeps what was entered before the app started', () => {
    takeOver(() => {
      ;(input('amount') as HTMLInputElement).value = '100'
      ;(input('people') as HTMLInputElement).value = '3'
      ;(option('Auf ganze Euro aufrunden') as HTMLInputElement).checked = true
    })

    expect(results()).toEqual({ 'Pro Person': '37,00 €', Trinkgeld: '11,00 €', Gesamt: '111,00 €' })
    expectOnlyChecked('Auf ganze Euro aufrunden')
    expect(stored()).toEqual({ people: '3', rounding: 'wholeEuro' })
  })

  it('shows the error of an invalid value entered before the app started', () => {
    takeOver(() => {
      ;(input('tip') as HTMLInputElement).value = '150'
    })

    expect(input('tip')).toBeInvalid()
    expectNoResult(NO_RESULT)
    expect(localStorage).toHaveLength(0)
  })
})

describe('CalculatorPage reset', () => {
  const NOTE =
    'Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl werden in diesem Browser gemerkt. „Zurücksetzen“ löscht sie.'
  const DONE = 'Eingaben zurückgesetzt.'

  it('shows the storage note on first opening and ties it to the button', () => {
    expect(screen.getByText(NOTE)).toBeVisible()
    expect(resetButton()).toHaveAttribute('type', 'button')
    expect(resetButton()).toBeEnabled()
    expect(resetButton()).toHaveAccessibleDescription(NOTE)
  })

  it('restores the start values after valid inputs and removes the entry', async () => {
    await enterAll('50', '12,5', '4')
    await userEvent.click(option('Auf ganze Euro aufrunden'))
    expect(stored()).toEqual({ tip: '12,5', people: '4', rounding: 'wholeEuro' })
    const save = vi.spyOn(Storage.prototype, 'setItem')

    await userEvent.click(resetButton())

    expectInputs('10', '1', 'Genau')
    expect(resetButton()).toHaveFocus()
    expect(localStorage).toHaveLength(0)
    expect(save).not.toHaveBeenCalled()

    reopen()

    expectInputs('10', '1', 'Genau')
  })

  it('removes every error message after invalid inputs', async () => {
    await enterAll('50', '12,5', '4')
    await enterAll('abc', '150', '0')
    expect(screen.getAllByText(/^Bitte/)).toHaveLength(3)

    await userEvent.click(resetButton())

    expectInputs('10', '1', 'Genau')
    for (const field of ['amount', 'tip', 'people'] as const) expect(input(field)).toBeValid()
    expect(localStorage).toHaveLength(0)
  })

  it('discards restored values', async () => {
    localStorage.setItem(KEY, JSON.stringify({ tip: '12,5', people: '4', rounding: 'tenCents' }))
    reopen()
    expectInputs('12,5', '4', 'Auf 10 Cent aufrunden')

    await userEvent.click(resetButton())

    expectInputs('10', '1', 'Genau')
    expect(localStorage).toHaveLength(0)
  })

  it('calculates and remembers again after a reset', async () => {
    await enterAll('50', '12,5', '4')
    await userEvent.click(resetButton())

    await enter('amount', '100')
    expect(results()).toEqual({
      'Pro Person': '110,00 €',
      Trinkgeld: '10,00 €',
      Gesamt: '110,00 €',
    })
    await enter('people', '2')
    expect(stored()).toEqual({ tip: '10', people: '2', rounding: 'exact' })
  })

  it.each(['{Enter}', ' '])('follows the rounding choice and works with the key "%s"', async (key) => {
    await enterAll('50', '12,5', '4')

    await userEvent.tab()
    await userEvent.tab()
    expect(resetButton()).toHaveFocus()
    await userEvent.keyboard(key)

    expectInputs('10', '1', 'Genau')
  })

  it('announces the reset until the next input', async () => {
    expect(screen.queryByText(DONE)).not.toBeInTheDocument()

    await userEvent.click(resetButton())
    expect(screen.getByText(DONE)).toHaveRole('status')
    await enter('amount', '5')
    expect(screen.queryByText(DONE)).not.toBeInTheDocument()

    await userEvent.click(resetButton())
    expect(screen.getByText(DONE)).toHaveRole('status')
    await userEvent.click(option('Auf 10 Cent aufrunden'))
    expect(screen.queryByText(DONE)).not.toBeInTheDocument()
  })

  it('restores the start values while the storage throws', async () => {
    const property = vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    reopen()
    await enterAll('abc', '12,5', '4')
    await userEvent.click(option('Auf ganze Euro aufrunden'))
    property.mockClear()

    await userEvent.click(resetButton())

    expect(property).toHaveBeenCalled()
    expectInputs('10', '1', 'Genau')
  })
})
