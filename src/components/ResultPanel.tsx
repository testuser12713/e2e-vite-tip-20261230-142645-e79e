import type { JSX } from 'react'
import type { TipResult } from '../calculator/calculateTip.ts'
import { formatEuro } from '../calculator/formatEuro.ts'
import { CopyResult } from './CopyResult.tsx'

/** From this length on (100.000,00 €) an amount may need a smaller size to stay on one line. */
const LONG_AMOUNT = 12

interface ResultPanelProps {
  result: TipResult
  hasError: boolean
}

export function ResultPanel({ result, hasError }: ResultPanelProps): JSX.Element {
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
      {/* Outside the status, so that copying does not read the result aloud again. */}
      <CopyResult result={result} />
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
