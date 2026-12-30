import type { RoundingMode } from './calculateTip.ts'

export const ROUNDING_OPTIONS: { mode: RoundingMode; label: string }[] = [
  { mode: 'exact', label: 'Genau' },
  { mode: 'tenCents', label: 'Auf 10 Cent aufrunden' },
  { mode: 'wholeEuro', label: 'Auf ganze Euro aufrunden' },
]
