import { useEffect, useLayoutEffect, useRef, useState, type JSX } from 'react'
import type { TipResult } from '../calculator/calculateTip.ts'
import { formatEuro } from '../calculator/formatEuro.ts'
import './CopyResult.css'

const COPIED_MS = 2000

interface CopyResultProps {
  result: TipResult
}

/** A new object per click, so that copying again restarts the time it is shown. */
interface Feedback {
  copied: boolean
}

/** The three amounts as displayed, one per line, or null without a result. */
function textOf(result: TipResult): string | null {
  if (!result.valid) return null
  return [
    `Pro Person: ${formatEuro(result.perPersonCents)}`,
    `Trinkgeld: ${formatEuro(result.tipCents)}`,
    `Gesamt: ${formatEuro(result.totalCents)}`,
  ].join('\n')
}

export function CopyResult({ result }: CopyResultProps): JSX.Element {
  const text = textOf(result)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [feedbackText, setFeedbackText] = useState(text)
  const latestAttempt = useRef(0)

  // Resetting while rendering means the message is never painted next to a changed result.
  if (text !== feedbackText) {
    setFeedbackText(text)
    setFeedback(null)
  }

  // A write still pending when the result changes or the component unmounts is outdated.
  useLayoutEffect(
    () => () => {
      latestAttempt.current += 1
    },
    [text],
  )

  useEffect(() => {
    if (!feedback?.copied) return
    const timer = setTimeout(() => setFeedback(null), COPIED_MS)
    return () => clearTimeout(timer)
  }, [feedback])

  async function handleCopy(value: string) {
    latestAttempt.current += 1
    const attempt = latestAttempt.current
    setFeedback(null)

    let copied = true
    try {
      // Without a clipboard, as on a page served over plain HTTP, this throws as well.
      await navigator.clipboard.writeText(value)
    } catch {
      copied = false
    }
    if (attempt === latestAttempt.current) setFeedback({ copied })
  }

  return (
    <div className="copy-result" data-empty={text === null || undefined}>
      {text !== null && (
        <button className="copy-button" type="button" onClick={() => void handleCopy(text)}>
          Ergebnis kopieren
        </button>
      )}
      {/* A status of its own beside the result's. Stays mounted, so that a message is announced. */}
      <p className="copy-status" role="status" aria-live="polite">
        {feedback && (
          <>
            {feedback.copied ? <CheckIcon /> : <ErrorIcon />}
            <span>{feedback.copied ? 'Kopiert' : 'Kopieren nicht möglich'}</span>
          </>
        )}
      </p>
    </div>
  )
}

function CheckIcon(): JSX.Element {
  return (
    <svg
      className="copy-status-icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <path
        d="M3 8.5l3.5 3.5L13 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ErrorIcon(): JSX.Element {
  return (
    <svg
      className="copy-status-icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.25v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11.5" r="1" fill="currentColor" />
    </svg>
  )
}
