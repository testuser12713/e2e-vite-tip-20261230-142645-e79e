import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TipResult } from '../calculator/calculateTip.ts'
import { CalculatorPage } from '../pages/CalculatorPage.tsx'
import { CopyResult } from './CopyResult.tsx'
import { ResultPanel } from './ResultPanel.tsx'

const RESULT: TipResult = { valid: true, tipCents: 500, totalCents: 5500, perPersonCents: 2750 }
const OTHER: TipResult = { valid: true, tipCents: 1000, totalCents: 6000, perPersonCents: 3000 }
const INVALID: TipResult = { valid: false }

const COPIED = 'Kopiert'
const FAILED = 'Kopieren nicht möglich'

const writeText = vi.fn<(text: string) => Promise<void>>()
/** Every access to navigator.clipboard, whatever it is used for. */
const readClipboard = vi.fn<() => unknown>()

function button() {
  return screen.getByRole('button', { name: 'Ergebnis kopieren' })
}

function queryButton() {
  return screen.queryByRole('button', { name: 'Ergebnis kopieren' })
}

function liveRegion() {
  const region = document.querySelector('[aria-live]')
  if (!(region instanceof HTMLElement)) throw new Error('There is no live region')
  return region
}

/** The status of the result panel that holds the amounts. */
function resultStatus() {
  const panel = screen.getByRole('region', { name: 'Ergebnis' })
  const [status, ...others] = within(panel)
    .getAllByRole('status')
    .filter((candidate) => within(candidate).queryByText('Pro Person'))
  if (!status || others.length > 0) throw new Error('There is not exactly one result status')
  return status
}

/** Clicks and lets a settled write take effect. */
async function copy() {
  await act(async () => {
    fireEvent.click(button())
  })
}

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/** A write that stays pending until the test settles it. */
function pendingWrite() {
  let resolve = () => {}
  let reject = () => {}
  const promise = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve
    reject = () => onReject(new Error('denied'))
  })
  writeText.mockReturnValueOnce(promise)
  return { resolve, reject }
}

beforeEach(() => {
  vi.useFakeTimers()
  writeText.mockReset().mockResolvedValue(undefined)
  readClipboard.mockReset().mockReturnValue({ writeText })
  Object.defineProperty(navigator, 'clipboard', { configurable: true, get: readClipboard })
})

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, 'clipboard')
})

describe('CopyResult', () => {
  it('shows the button only for a valid result and keeps the live region', () => {
    const { rerender } = render(<CopyResult result={INVALID} />)
    const region = liveRegion()
    expect(queryButton()).not.toBeInTheDocument()

    rerender(<CopyResult result={RESULT} />)
    expect(button()).toBeVisible()
    expect(liveRegion()).toBe(region)

    rerender(<CopyResult result={INVALID} />)
    expect(queryButton()).not.toBeInTheDocument()
    expect(liveRegion()).toBe(region)
    expect(region).toBeEmptyDOMElement()
  })

  it('shows "Kopiert" for two seconds', async () => {
    render(<CopyResult result={RESULT} />)
    expect(liveRegion()).toBeEmptyDOMElement()

    await copy()
    expect(liveRegion()).toHaveTextContent(COPIED)
    wait(1900)
    expect(liveRegion()).toHaveTextContent(COPIED)
    wait(200)
    expect(liveRegion()).toBeEmptyDOMElement()
  })

  it('restarts the time on another click', async () => {
    render(<CopyResult result={RESULT} />)

    await copy()
    wait(1500)
    await copy()
    wait(1500)
    expect(liveRegion()).toHaveTextContent(COPIED)
    wait(600)
    expect(liveRegion()).toBeEmptyDOMElement()
  })

  it.each([
    ['is missing', () => readClipboard.mockReturnValue(undefined)],
    ['rejects', () => writeText.mockRejectedValue(new Error('denied'))],
    [
      'throws',
      () =>
        writeText.mockImplementation(() => {
          throw new Error('denied')
        }),
    ],
  ])('reports the failure until the next click if the clipboard %s', async (_case, breakIt) => {
    breakIt()
    render(<CopyResult result={RESULT} />)

    await copy()
    expect(liveRegion()).toHaveTextContent(FAILED)
    expect(screen.queryByText(COPIED)).not.toBeInTheDocument()
    wait(60_000)
    expect(liveRegion()).toHaveTextContent(FAILED)

    readClipboard.mockReturnValue({ writeText })
    writeText.mockReset().mockResolvedValue(undefined)
    await copy()
    expect(liveRegion()).toHaveTextContent(COPIED)
    expect(screen.queryByText(FAILED)).not.toBeInTheDocument()
  })

  it.each([
    ['success', () => writeText.mockResolvedValue(undefined)],
    ['failure', () => writeText.mockRejectedValue(new Error('denied'))],
  ])('removes the message of a %s for good when the result changes', async (_case, prepare) => {
    prepare()
    const { rerender } = render(<CopyResult result={RESULT} />)
    await copy()
    expect(liveRegion()).not.toBeEmptyDOMElement()

    rerender(<CopyResult result={OTHER} />)
    expect(liveRegion()).toBeEmptyDOMElement()
    rerender(<CopyResult result={RESULT} />)
    expect(liveRegion()).toBeEmptyDOMElement()
  })

  it('keeps the message when the same result is rendered again', async () => {
    const { rerender } = render(<CopyResult result={RESULT} />)
    await copy()

    rerender(<CopyResult result={{ ...RESULT }} />)
    expect(liveRegion()).toHaveTextContent(COPIED)
  })

  it.each(['resolve', 'reject'] as const)(
    'shows nothing if a write settles (%s) after the result has changed',
    async (outcome) => {
      const write = pendingWrite()
      const { rerender } = render(<CopyResult result={RESULT} />)
      await copy()
      rerender(<CopyResult result={OTHER} />)
      rerender(<CopyResult result={RESULT} />)

      await act(async () => write[outcome]())
      expect(liveRegion()).toBeEmptyDOMElement()
    },
  )

  it('leaves no timer behind on unmounting, also if a write settles afterwards', async () => {
    const { unmount } = render(<CopyResult result={RESULT} />)
    await copy()
    expect(vi.getTimerCount()).toBe(1)
    const write = pendingWrite()
    await copy()
    unmount()

    await act(async () => write.resolve())
    expect(vi.getTimerCount()).toBe(0)
  })

  it('clears the running timer on unmounting', async () => {
    const { unmount } = render(<CopyResult result={RESULT} />)
    await copy()
    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('CopyResult in the result panel', () => {
  it('announces the feedback in a status of its own, there and empty before a click', async () => {
    render(<ResultPanel result={RESULT} hasError={false} />)
    const panel = screen.getByRole('region', { name: 'Ergebnis' })
    const result = resultStatus()
    const resultText = result.textContent
    const feedback = liveRegion()

    expect(feedback).toHaveRole('status')
    expect(within(panel).getAllByRole('status')).toEqual([result, feedback])
    expect(result).not.toContainElement(feedback)
    expect(feedback).toBeEmptyDOMElement()

    await copy()
    expect(liveRegion()).toBe(feedback)
    expect(feedback).toHaveTextContent(COPIED)
    expect(result.textContent).toBe(resultText)
  })
})

describe('CopyResult on the calculator page', () => {
  function change(label: string, value: string) {
    fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value } })
  }

  function enterExample() {
    change('Betrag in Euro', '50')
    change('Trinkgeld in Prozent', '10')
    change('Anzahl Personen', '2')
  }

  it('copies the three displayed lines', async () => {
    render(<CalculatorPage />)
    enterExample()
    await copy()

    expect(writeText.mock.calls).toEqual([
      ['Pro Person: 27,50\u00a0€\nTrinkgeld: 5,00\u00a0€\nGesamt: 55,00\u00a0€'],
    ])
    expect(liveRegion()).toHaveTextContent(COPIED)

    const amounts = screen.getAllByRole('definition').map((amount) => amount.textContent)
    const copied = writeText.mock.calls[0]?.[0].split('\n').map((line) => line.split(': ')[1])
    expect(copied).toEqual(amounts)
  })

  it('has a live region of its own in the result region', async () => {
    render(<CalculatorPage />)
    enterExample()
    await copy()

    const panel = screen.getByRole('region', { name: 'Ergebnis' })
    const status = resultStatus()
    expect(panel).toContainElement(liveRegion())
    expect(status).not.toContainElement(liveRegion())
    expect(status).not.toContainElement(button())
    expect(status).not.toHaveTextContent(COPIED)
  })

  it('removes the message when an input changes the result', async () => {
    render(<CalculatorPage />)
    enterExample()
    await copy()

    change('Anzahl Personen', '4')
    expect(liveRegion()).toBeEmptyDOMElement()
  })

  it('works by keyboard and keeps the focus on the button', async () => {
    vi.useRealTimers()
    render(<CalculatorPage />)
    enterExample()
    screen.getByRole('button', { name: 'Zurücksetzen' }).focus()

    await userEvent.tab()
    expect(button()).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(await within(liveRegion()).findByText(COPIED)).toBeVisible()
    await userEvent.keyboard(' ')
    expect(writeText).toHaveBeenCalledTimes(2)
    expect(button()).toHaveFocus()
  })

  it('does not touch the clipboard on load, input or reset', () => {
    render(<CalculatorPage />)
    enterExample()
    fireEvent.click(screen.getByRole('radio', { name: 'Auf ganze Euro aufrunden' }))
    expect(button()).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Zurücksetzen' }))

    expect(queryButton()).not.toBeInTheDocument()
    expect(readClipboard).not.toHaveBeenCalled()
  })
})
