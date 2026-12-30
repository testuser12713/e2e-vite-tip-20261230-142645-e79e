import { useLayoutEffect, useRef, useState, type JSX } from 'react'
import { calculateTip, type RoundingMode, type TipResult } from '../calculator/calculateTip.ts'
import { parseInputs, type RawInputs } from '../calculator/parseInputs.ts'
import {
  clearRememberedInputs,
  loadRememberedInputs,
  saveRememberedInputs,
} from '../calculator/rememberedInputs.ts'
import { ROUNDING_OPTIONS } from '../calculator/roundingOptions.ts'
import { NumberField, type FieldName, type FieldSpec } from '../components/NumberField.tsx'
import { ResetFooter } from '../components/ResetFooter.tsx'
import { ResultPanel } from '../components/ResultPanel.tsx'
import { RoundingChoice } from '../components/RoundingChoice.tsx'
import './CalculatorPage.css'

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
