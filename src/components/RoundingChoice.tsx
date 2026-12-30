import type { JSX } from 'react'
import type { RoundingMode } from '../calculator/calculateTip.ts'
import { ROUNDING_OPTIONS } from '../calculator/roundingOptions.ts'

interface RoundingChoiceProps {
  value: RoundingMode
  onChange: (mode: RoundingMode) => void
}

export function RoundingChoice({ value, onChange }: RoundingChoiceProps): JSX.Element {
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
