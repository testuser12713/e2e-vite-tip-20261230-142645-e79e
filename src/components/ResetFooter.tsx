import type { JSX } from 'react'

interface ResetFooterProps {
  wasReset: boolean
  onReset: () => void
}

export function ResetFooter({ wasReset, onReset }: ResetFooterProps): JSX.Element {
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
