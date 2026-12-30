/** Allowed ranges, both ends included: amount in cents, tip in hundredths of a percent. */
export const LIMITS = {
  amountCents: { min: 1, max: 100_000_000 },
  tipHundredths: { min: 0, max: 10_000 },
  people: { min: 1, max: 100 },
} as const

/** How the share per person is rounded: to the cent, or up to the next 10 cents or whole euro. */
export type RoundingMode = 'exact' | 'tenCents' | 'wholeEuro'

export interface TipInput {
  amountCents: number
  /** Hundredths of a percent: 12.5 % is 1250. */
  tipHundredths: number
  people: number
  rounding: RoundingMode
}

export type TipResult =
  | { valid: true; tipCents: number; totalCents: number; perPersonCents: number }
  | { valid: false }

/** 100 % in hundredths of a percent. */
const WHOLE = 10_000

/** The share is rounded up to a multiple of this many cents. */
const STEP_CENTS: Record<Exclude<RoundingMode, 'exact'>, number> = {
  tenCents: 10,
  wholeEuro: 100,
}

/** Integer division, half a unit rounds up. Exact, because no intermediate value is a fraction. */
function divideRounded(dividend: number, divisor: number): number {
  const shifted = 2 * dividend + divisor
  return (shifted - (shifted % (2 * divisor))) / (2 * divisor)
}

/** Integer division, any remainder rounds up. Exact for the same reason as `divideRounded`. */
function divideUp(dividend: number, divisor: number): number {
  const remainder = dividend % divisor
  return (dividend - remainder) / divisor + (remainder > 0 ? 1 : 0)
}

function isInRange(value: number, { min, max }: { min: number; max: number }): boolean {
  return Number.isInteger(value) && value >= min && value <= max
}

/**
 * Tip, total and share per person in whole cents, half a cent rounds up. The tip is rounded
 * first; the share is the rounded total divided by the number of people.
 *
 * The other rounding modes round that share up before it is rounded to the cent. The total is
 * then what all people pay together, and the tip is what remains of it after the amount.
 */
export function calculateTip({
  amountCents,
  tipHundredths,
  people,
  rounding,
}: TipInput): TipResult {
  if (
    !isInRange(amountCents, LIMITS.amountCents) ||
    !isInRange(tipHundredths, LIMITS.tipHundredths) ||
    !isInRange(people, LIMITS.people)
  ) {
    return { valid: false }
  }

  const tipCents = divideRounded(amountCents * tipHundredths, WHOLE)
  const totalCents = amountCents + tipCents
  if (rounding === 'exact') {
    return { valid: true, tipCents, totalCents, perPersonCents: divideRounded(totalCents, people) }
  }

  // Dividing by people and step at once never sees the share rounded to the cent: 30.01 for
  // three people is 10.0033... each and rounds up to 10.10, although its cents read 10.00.
  const stepCents = STEP_CENTS[rounding]
  const perPersonCents = divideUp(totalCents, people * stepCents) * stepCents
  const paidCents = perPersonCents * people
  return { valid: true, tipCents: paidCents - amountCents, totalCents: paidCents, perPersonCents }
}
