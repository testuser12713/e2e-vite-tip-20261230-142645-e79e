import type { JSX } from 'react'
import type { RawInputs } from '../calculator/parseInputs.ts'

export type FieldName = keyof RawInputs

export interface FieldSpec {
  name: FieldName
  label: string
  hint: string
  unit?: string
  inputMode: 'decimal' | 'numeric'
}

interface NumberFieldProps extends FieldSpec {
  value: string
  error: string | undefined
  onChange: (value: string) => void
}

export function NumberField({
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
