import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ROUTES } from '../routes.ts'
import { ImprintPage } from './ImprintPage.tsx'
import { PrivacyPage } from './PrivacyPage.tsx'

const PENDING = 'vom Betreiber noch zu liefern'
const STORAGE = 'Cookies und Speicher im Browser'

/** The value next to a label within the section of the given heading. */
function valueOf(section: string, label: string): HTMLElement {
  const region = screen.getByRole('region', { name: section })
  const value = within(region).getByText(label, { selector: 'dt' }).nextElementSibling
  if (!(value instanceof HTMLElement)) throw new Error(`"${label}" has no value`)
  return value
}

function expectPending(section: string, label: string) {
  expect(within(valueOf(section, label)).getByText(PENDING)).toHaveClass('legal-pending')
}

describe.each([
  ['Impressum', ImprintPage],
  ['Datenschutzerklärung', PrivacyPage],
])('%s', (title, Page) => {
  it('has one h1 and leaves the main region to the frame', () => {
    render(<Page />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeVisible()
    expect(screen.queryByRole('main')).not.toBeInTheDocument()
  })

  it.each(['Trinkgeld-Rechner', 'Zum Rechner'])('leads back to the calculator by "%s"', (name) => {
    render(<Page />)

    expect(screen.getByRole('link', { name })).toHaveAttribute('href', ROUTES.calculator.path)
  })
})

describe('ImprintPage', () => {
  it.each([
    ['Angaben zum Betreiber', 'Name oder Firma'],
    ['Angaben zum Betreiber', 'Anschrift'],
    ['Angaben zum Betreiber', 'Telefon'],
    ['Angaben zum Betreiber', 'E-Mail'],
    ['Angaben zum Betreiber', 'Unternehmensgegenstand'],
    ['Offenlegung nach § 25 MedienG', 'Medieninhaber'],
    ['Offenlegung nach § 25 MedienG', 'Anschrift'],
    ['Offenlegung nach § 25 MedienG', 'Unternehmensgegenstand'],
  ])('marks the missing value in "%s": %s', (section, label) => {
    render(<ImprintPage />)

    expectPending(section, label)
  })

  it('leaves out the entries that apply only to some operators', () => {
    const { container } = render(<ImprintPage />)

    expect(container).not.toHaveTextContent(
      /Rechtsform|Firmensitz|UID|Firmenbuch|Aufsichtsbehörde|Kammer|Richtung/,
    )
  })
})

describe('PrivacyPage', () => {
  it.each([
    ['Verantwortlicher', 'Name oder Firma'],
    ['Verantwortlicher', 'Anschrift'],
    ['Verantwortlicher', 'E-Mail'],
    ['Verantwortlicher', 'Telefon'],
    ['Hosting und Server-Logs', 'Speicherdauer'],
    ['Empfänger und Drittländer', 'Hosting-Anbieter'],
    ['Empfänger und Drittländer', 'Übermittlung in Drittländer'],
  ])('marks the missing value in "%s": %s', (section, label) => {
    render(<PrivacyPage />)

    expectPending(section, label)
  })

  it('states data, purpose and legal basis of the server logs', () => {
    render(<PrivacyPage />)

    expect(valueOf('Hosting und Server-Logs', 'Verarbeitete Daten')).toHaveTextContent('IP-Adresse')
    expect(valueOf('Hosting und Server-Logs', 'Zweck')).toHaveTextContent('Auslieferung')
    expect(valueOf('Hosting und Server-Logs', 'Rechtsgrundlage')).toHaveTextContent(
      'Art. 6 Abs. 1 lit. f DSGVO',
    )
  })

  it.each([
    ['summary', () => document.querySelector('.legal-summary')],
    ['storage section', () => screen.getByRole('region', { name: STORAGE })],
  ])('describes the browser storage in the %s', (_place, find) => {
    render(<PrivacyPage />)

    const text = find()
    for (const statement of [
      'Trinkgeld-Prozent',
      'Personenzahl',
      'Aufrunden-Auswahl',
      /beim nächsten Besuch wieder eingesetzt/,
      /\bbis\b/,
      '„Zurücksetzen“ auf der Rechner-Seite',
      'durch Löschen der Browserdaten',
      /Betrag wird nicht gespeichert/,
      /Alle Werte bleiben im Browser, (außer|solange)/,
      'Zwischenablage',
      /an den Betreiber (werden auch beim Kopieren keine Werte )?übertragen/,
    ]) {
      expect(text).toHaveTextContent(statement)
    }
  })

  it('states place, duration and legal basis of the browser storage', () => {
    render(<PrivacyPage />)

    expect(valueOf(STORAGE, 'Speicherort')).toHaveTextContent('localStorage')
    expect(valueOf(STORAGE, 'Speicherdauer')).toHaveTextContent(
      /Bis zum Zurücksetzen oder bis zum Löschen der Browserdaten/,
    )
    expect(valueOf(STORAGE, 'Rechtsgrundlage')).toHaveTextContent(
      /§ 165 Abs\. 3 TKG 2021.*Einwilligung ist nicht erforderlich/,
    )
  })

  it('explains what copying the result does', () => {
    render(<PrivacyPage />)

    const storage = screen.getByRole('region', { name: STORAGE })
    expect(storage).toHaveTextContent(
      /„Ergebnis kopieren“.*Anteil pro Person, das Trinkgeld und den Gesamtbetrag.*Zwischenablage des Geräts/,
    )
    expect(storage).toHaveTextContent('liest die Zwischenablage nicht aus')
    expect(storage).toHaveTextContent('beim Kopieren keine Werte übertragen')
  })

  it('still rules out cookies and third-party services', () => {
    render(<PrivacyPage />)

    const storage = screen.getByRole('region', { name: STORAGE })
    expect(storage).toHaveTextContent('keine Cookies')
    expect(storage).toHaveTextContent('Dienste Dritter sind nicht eingebunden')
    expect(storage).toHaveTextContent('Schriften und Skripte kommen vom selben Server')
  })

  it('no longer says that nothing is stored on the device', () => {
    const { container } = render(<PrivacyPage />)

    expect(container).not.toHaveTextContent(/weder gespeichert|nichts auf dem Gerät/)
  })

  it('names the rights and the authority that takes complaints', () => {
    render(<PrivacyPage />)

    const rights = screen.getByRole('region', { name: 'Rechte und Beschwerde' })
    for (const right of [
      'Auskunft',
      'Berichtigung',
      'Löschung',
      'Einschränkung',
      'Datenübertragbarkeit',
      'Widerspruch',
    ]) {
      expect(rights).toHaveTextContent(right)
    }
    expect(valueOf('Rechte und Beschwerde', 'Aufsichtsbehörde')).toHaveTextContent(
      'Österreichische Datenschutzbehörde',
    )
  })
})
