import type { JSX } from 'react'
import { RouteLink } from '../components/RouteLink.tsx'
import './LegalPage.css'

/** Stands in for a mandatory value the operator has not supplied. */
function PendingMarker(): JSX.Element {
  return <span className="legal-pending">vom Betreiber noch zu liefern</span>
}

/**
 * Legal form, VAT ID, commercial register, supervisory authority, chamber and editorial
 * orientation are left out on purpose: they belong here only once the operator names them.
 */
export function ImprintPage(): JSX.Element | null {
  return (
    <div className="legal-page">
      <header className="legal-header">
        <RouteLink className="legal-home-link" route="calculator">
          Trinkgeld-Rechner
        </RouteLink>
      </header>

      <h1>Impressum</h1>

      <section className="legal-section" aria-labelledby="imprint-operator">
        <h2 id="imprint-operator">Angaben zum Betreiber</h2>
        <dl className="legal-details">
          <div>
            <dt>Name oder Firma</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
          <div>
            <dt>Anschrift</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
          <div>
            <dt>E-Mail</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
          <div>
            <dt>Unternehmensgegenstand</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
        </dl>
      </section>

      <section className="legal-section" aria-labelledby="imprint-disclosure">
        <h2 id="imprint-disclosure">Offenlegung nach § 25 MedienG</h2>
        <dl className="legal-details">
          <div>
            <dt>Medieninhaber</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
          <div>
            <dt>Anschrift</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
          <div>
            <dt>Unternehmensgegenstand</dt>
            <dd>
              <PendingMarker />
            </dd>
          </div>
        </dl>
      </section>

      <p className="legal-back">
        <RouteLink className="legal-back-link" route="calculator">
          Zum Rechner
        </RouteLink>
      </p>
    </div>
  )
}
