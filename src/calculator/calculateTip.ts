/** Allowed ranges, both ends included: amount in cents, tip in hundredths of a percent. */
export const LIMITS = {
  amountCents: { min: 1, max: 100_000_000 },
  tipHundredths: { min: 0, max: 10_000 },
  people: { min: 1, max: 100 },
} as const

export interface TipInput {
  amountCents: number
  /** Hundredths of a percent: 12.5 % is 1250. */
  tipHundredths: number
  people: number
}

export type TipResult =
  | { valid: true; tipCents: number; totalCents: number; perPersonCents: number }
  | { valid: false }

/** 100 % in hundredths of a percent. */
const WHOLE = 10_000

/** Integer division, half a unit rounds up. Exact, because no intermediate value is a fraction. */
function divideRounded(dividend: number, divisor: number): number {
  const shifted = 2 * dividend + divisor
  return (shifted - (shifted % (2 * divisor))) / (2 * divisor)
}

function isInRange(value: number, { min, max }: { min: number; max: number }): boolean {
  return Number.isInteger(value) && value >= min && value <= max
}

/**
 * Tip, total and share per person in whole cents, half a cent rounds up. The tip is rounded
 * first; the share is the rounded total divided by the number of people.
 */
export function calculateTip({ amountCents, tipHundredths, people }: TipInput): TipResult {
  if (
    !isInRange(amountCents, LIMITS.amountCents) ||
    !isInRange(tipHundredths, LIMITS.tipHundredths) ||
    !isInRange(people, LIMITS.people)
  ) {
    return { valid: false }
  }

  const tipCents = divideRounded(amountCents * tipHundredths, WHOLE)
  const totalCents = amountCents + tipCents
  return { valid: true, tipCents, totalCents, perPersonCents: divideRounded(totalCents, people) }
}
