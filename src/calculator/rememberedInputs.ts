import type { RoundingMode } from './calculateTip.ts'
import { parseInputs } from './parseInputs.ts'

/** What the browser remembers between visits, as typed. Deliberately without the amount. */
export interface RememberedInputs {
  tip: string
  people: string
  rounding: RoundingMode
}

const STORAGE_KEY = 'trinkgeld-rechner'

/** A record instead of a list, so that the compiler demands an entry for every mode. */
const ROUNDING_MODES: Record<RoundingMode, true> = { exact: true, tenCents: true, wholeEuro: true }

function isRoundingMode(value: unknown): value is RoundingMode {
  return typeof value === 'string' && Object.hasOwn(ROUNDING_MODES, value)
}

function isValidText(name: 'tip' | 'people', value: unknown): value is string {
  if (typeof value !== 'string') return false
  return parseInputs({ amount: '', tip: value, people: value })[name].valid
}

/** Only the known fields with a valid value; everything else is left out. */
function pickUsable(
  fields: Partial<Record<keyof RememberedInputs, unknown>>,
): Partial<RememberedInputs> {
  const { tip, people, rounding } = fields
  return {
    ...(isValidText('tip', tip) && { tip }),
    ...(isValidText('people', people) && { people }),
    ...(isRoundingMode(rounding) && { rounding }),
  }
}

/** `{}` when nothing is stored, the entry is unreadable or storage is blocked. */
export function loadRememberedInputs(): Partial<RememberedInputs> {
  try {
    // Where storage is blocked, reading the property `localStorage` itself can already throw.
    const entry: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return typeof entry === 'object' && entry !== null ? pickUsable(entry) : {}
  } catch {
    return {}
  }
}

/** Merges the valid ones of the given fields over what is remembered. */
export function saveRememberedInputs(values: Partial<RememberedInputs>): void {
  const merged = { ...loadRememberedInputs(), ...pickUsable(values) }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
  } catch {
    // Storage is blocked or full: the calculator works without remembering.
  }
}

/** Removes the whole entry. */
export function clearRememberedInputs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage is blocked: there is nothing the calculator could load again either.
  }
}
