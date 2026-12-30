import { useLayoutEffect, useRef, useState, type JSX } from 'react'
import { calculateTip, type RoundingMode, type TipResult } from '../calculator/calculateTip.ts'
import { formatEuro } from '../calculator/formatEuro.ts'
import { parseInputs, type RawInputs } from '../calculator/parseInputs.ts'
import {
  clearRememberedInputs,
  loadRememberedInputs,
  saveRememberedInputs,
} from '../calculator/rememberedInputs.ts'
import './CalculatorPage.css'

type FieldName = keyof RawInputs

interface FieldSpec {
  name: FieldName
  label: string
  hint: string
  unit?: string
  inputMode: 'decimal' | 'numeric'
}

const FIELDS: FieldSpec[] = [
  {
    name: 'amount',
    label: 'Betrag in Euro',
    hint: 'Mit Komma oder Punkt, z. B. 19,99',
    unit: '€',
    inputMode: 'decimal',
  },
  {
    name: 'tip',
    label: 'Trinkgeld in Prozent',
    hint: '0 bis 100',
    unit: '%',
    inputMode: 'decimal',
  },
  {
    name: 'people',
    label: 'Anzahl Personen',
    hint: 'Ganze Zahl von 1 bis 100',
    inputMode: 'numeric',
  },
]

const ROUNDING_OPTIONS: { mode: RoundingMode; label: string }[] = [
  { mode: 'exact', label: 'Genau' },
  { mode: 'tenCents', label: 'Auf 10 Cent aufrunden' },
  { mode: 'wholeEuro', label: 'Auf ganze Euro aufrunden' },
]

const START_VALUES: RawInputs = { amount: '', tip: '10', people: '1' }
const START_ROUNDING: RoundingMode = 'exact'
const UNTOUCHED: Record<FieldName, boolean> = { amount: false, tip: false, people: false }

interface Inputs extends RawInputs {
  rounding: RoundingMode
}

/**
 * The inputs in the document that differ from the start values. There are some if someone used
 * the prerendered page before the script had loaded.
 */
function readEarlyInputs(card: HTMLElement): Partial<Inputs> {
  const early: Partial<Inputs> = {}
  for (const { name } of FIELDS) {
    const value = card.querySelector<HTMLInputElement>(`#${name}`)?.value
    if (value !== undefined && value !== START_VALUES[name]) early[name] = value
  }
  const checked = card.querySelector<HTMLInputElement>('input[type="radio"]:checked')?.value
  const mode = ROUNDING_OPTIONS.find((option) => option.mode === checked)?.mode
  if (mode && mode !== START_ROUNDING) early.rounding = mode
  return early
}

/** From this length on (100.000,00 €) an amount may need a smaller size to stay on one line. */
const LONG_AMOUNT = 12

export function CalculatorPage(): JSX.Element {
  const cardRef = useRef<HTMLElement>(null)
  const [values, setValues] = useState(START_VALUES)
  const [touched, setTouched] = useState(UNTOUCHED)
  const [rounding, setRounding] = useState(START_ROUNDING)
  const [wasReset, setWasReset] = useState(false)

  // The first render has to match the prerendered page, which holds the start values. A layout
  // effect replaces them before the browser paints.
  useLayoutEffect(() => {
    if (!cardRef.current) return
    const { amount, ...early } = readEarlyInputs(cardRef.current)
    const { tip, people } = parseInputs({ ...START_VALUES, ...early })
    if (
      early.rounding ||
      (early.tip !== undefined && tip.valid) ||
      (early.people !== undefined && people.valid)
    ) {
      saveRememberedInputs(early)
    }

    const { rounding, ...texts } = { ...loadRememberedInputs(), ...early }
    setValues({ ...START_VALUES, ...texts, ...(amount !== undefined && { amount }) })
    setRounding(rounding ?? START_ROUNDING)
    setTouched({
      amount: amount !== undefined,
      tip: early.tip !== undefined,
      people: early.people !== undefined,
    })
  }, [])

  const parsed = parseInputs(values)
  const { amount, tip, people } = parsed
  const result: TipResult =
    amount.valid && tip.valid && people.valid
      ? calculateTip({
          amountCents: amount.value,
          tipHundredths: tip.value,
          people: people.value,
          rounding,
        })
      : { valid: false }

  function errorOf(name: FieldName): string | undefined {
    const field = parsed[name]
    return touched[name] && !field.valid ? field.message : undefined
  }

  function handleChange(name: FieldName, value: string) {
    const next = { ...values, [name]: value }
    setValues(next)
    setTouched((current) => ({ ...current, [name]: true }))
    setWasReset(false)
    // The amount is never remembered, and an invalid value leaves the last valid one in place.
    if (name !== 'amount' && parseInputs(next)[name].valid) {
      saveRememberedInputs({ tip: next.tip, people: next.people, rounding })
    }
  }

  function handleRoundingChange(mode: RoundingMode) {
    setRounding(mode)
    setWasReset(false)
    saveRememberedInputs({ tip: values.tip, people: values.people, rounding: mode })
  }

  function handleReset() {
    setValues(START_VALUES)
    setTouched(UNTOUCHED)
    setRounding(START_ROUNDING)
    setWasReset(true)
    clearRememberedInputs()
  }

  return (
    <div className="calculator">
      <header className="calculator-header">
        <h1>Trinkgeld-Rechner</h1>
        <p className="calculator-intro">
          Trinkgeld, Gesamtbetrag und Anteil pro Person auf einen Blick.
        </p>
      </header>
      <div className="calculator-columns">
        {/* No form element: there is nothing to submit, so Enter has no effect. */}
        <section className="input-card" ref={cardRef} aria-labelledby="inputs-heading">
          <h2 id="inputs-heading">Eingaben</h2>
          {FIELDS.map((field) => (
            <NumberField
              key={field.name}
              {...field}
              value={values[field.name]}
              error={errorOf(field.name)}
              onChange={(value) => handleChange(field.name, value)}
            />
          ))}
          <RoundingChoice value={rounding} onChange={handleRoundingChange} />
          <ResetFooter wasReset={wasReset} onReset={handleReset} />
        </section>
        <ResultPanel result={result} hasError={FIELDS.some(({ name }) => errorOf(name))} />
      </div>
    </div>
  )
}

interface NumberFieldProps extends FieldSpec {
  value: string
  error: string | undefined
  onChange: (value: string) => void
}

function NumberField({
  name,
  label,
  hint,
  unit,
  inputMode,
  value,
  error,
  onChange,
}: NumberFieldProps): JSX.Element {
  const hintId = `${name}-hint`
  const errorId = `${name}-error`

  return (
    <div className="number-field">
      <label className="number-field-label" htmlFor={name}>
        {label}
      </label>
      <p className="number-field-hint" id={hintId}>
        {hint}
      </p>
      <div className="number-field-control">
        <input
          className="number-field-input"
          id={name}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          value={value}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          aria-invalid={error ? true : undefined}
          data-unit={unit}
          onChange={(event) => onChange(event.target.value)}
        />
        {unit && (
          <span className="number-field-unit" aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
      {error && (
        <p className="field-error" id={errorId}>
          <svg
            className="field-error-icon"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 4.25v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="11.5" r="1" fill="currentColor" />
          </svg>
          <span className="field-error-text">{error}</span>
        </p>
      )}
    </div>
  )
}

interface RoundingChoiceProps {
  value: RoundingMode
  onChange: (mode: RoundingMode) => void
}

function RoundingChoice({ value, onChange }: RoundingChoiceProps): JSX.Element {
  return (
    <fieldset className="rounding-choice">
      <legend className="rounding-choice-legend">Betrag pro Person</legend>
      <div className="rounding-choice-options">
        {ROUNDING_OPTIONS.map(({ mode, label }) => (
          <label key={mode} className="radio-option">
            <input
              className="radio-option-input"
              type="radio"
              name="rounding"
              // Keeps browsers from restoring the choice on a reload; remembering is up to the app.
              autoComplete="off"
              value={mode}
              checked={mode === value}
              onChange={() => onChange(mode)}
            />
            <span className="radio-option-text">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface ResetFooterProps {
  wasReset: boolean
  onReset: () => void
}

function ResetFooter({ wasReset, onReset }: ResetFooterProps): JSX.Element {
  return (
    <div className="reset-footer">
      <p className="reset-footer-note" id="reset-note">
        Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl werden in diesem Browser gemerkt.
        „Zurücksetzen“ löscht sie.
      </p>
      <button
        className="reset-button"
        type="button"
        aria-describedby="reset-note"
        onClick={onReset}
      >
        Zurücksetzen
      </button>
      {/* Stays mounted like the one of the result, so that the change is announced. */}
      <p className="reset-footer-status" role="status">
        {wasReset && 'Eingaben zurückgesetzt.'}
      </p>
    </div>
  )
}

function ResultPanel({ result, hasError }: { result: TipResult; hasError: boolean }): JSX.Element {
  return (
    <section className="result-panel" aria-labelledby="result-heading">
      <h2 id="result-heading">Ergebnis</h2>
      {/* The live region stays mounted, only its content changes: that is what gets announced. */}
      <div role="status">
        {result.valid ? (
          <ResultList {...result} />
        ) : hasError ? (
          <p>Kein Ergebnis: Bitte die markierten Eingaben prüfen.</p>
        ) : (
          <p className="result-hint">Betrag eingeben, dann erscheint hier das Ergebnis.</p>
        )}
      </div>
    </section>
  )
}

interface ResultListProps {
  tipCents: number
  totalCents: number
  perPersonCents: number
}

function ResultList({ tipCents, totalCents, perPersonCents }: ResultListProps): JSX.Element {
  const perPerson = formatEuro(perPersonCents)

  return (
    <dl>
      <div className="result-main">
        <dt>Pro Person</dt>
        <dd data-long={perPerson.length >= LONG_AMOUNT || undefined}>{perPerson}</dd>
      </div>
      <div className="result-row">
        <dt>Trinkgeld</dt>
        <dd>{formatEuro(tipCents)}</dd>
      </div>
      <div className="result-row">
        <dt>Gesamt</dt>
        <dd>{formatEuro(totalCents)}</dd>
      </div>
    </dl>
  )
}
