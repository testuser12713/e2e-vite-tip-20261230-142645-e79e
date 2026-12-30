const EURO = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

/** Formats whole cents as "1.234,50 €", with a non-breaking space before the euro sign. */
export function formatEuro(cents: number): string {
  return EURO.format(cents / 100)
}
