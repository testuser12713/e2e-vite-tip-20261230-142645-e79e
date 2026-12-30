import { LIMITS } from './calculateTip.ts'

export interface RawInputs {
  amount: string
  tip: string
  people: string
}

export type ParsedField = { valid: true; value: number } | { valid: false; message: string }

/** Amount in cents, tip in hundredths of a percent, people as a count. */
export type ParsedInputs = Record<keyof RawInputs, ParsedField>

const MESSAGES: Record<keyof RawInputs, string> = {
  amount:
    'Bitte einen Betrag über 0 bis 1.000.000 € eingeben, ohne Tausenderpunkte und mit höchstens zwei Nachkommastellen, z. B. 19,99.',
  tip: 'Bitte einen Wert von 0 bis 100 % eingeben, mit höchstens zwei Nachkommastellen, z. B. 12,5.',
  people: `Bitte eine ganze Zahl von ${LIMITS.people.min} bis ${LIMITS.people.max} eingeben.`,
}

/**
 * Comma or point, then up to two digits. A trailing separator counts as complete, so that no
 * error flashes between "19" and "19,9" while someone is typing.
 */
const DECIMAL = /^(\d+)(?:[.,](\d{0,2}))?$/
const INTEGER = /^\d+$/

/** Reads "19,9" as 1990 by its digits alone, so no decimal fraction ever becomes a float. */
function toHundredths(raw: string): number | null {
  const match = DECIMAL.exec(raw.trim())
  if (!match) return null
  const [, whole = '', fraction = ''] = match
  return Number(whole + fraction.padEnd(2, '0'))
}

function toInteger(raw: string): number | null {
  const text = raw.trim()
  return INTEGER.test(text) ? Number(text) : null
}

function check(
  value: number | null,
  { min, max }: { min: number; max: number },
  message: string,
): ParsedField {
  if (value === null || value < min || value > max) return { valid: false, message }
  return { valid: true, value }
}

export function parseInputs({ amount, tip, people }: RawInputs): ParsedInputs {
  return {
    amount: check(toHundredths(amount), LIMITS.amountCents, MESSAGES.amount),
    tip: check(toHundredths(tip), LIMITS.tipHundredths, MESSAGES.tip),
    people: check(toInteger(people), LIMITS.people, MESSAGES.people),
  }
}
