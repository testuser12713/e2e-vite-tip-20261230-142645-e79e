import type { JSX } from 'react'
import { RouteLink } from '../components/RouteLink.tsx'
import './LegalPage.css'

/** Stands in for a mandatory value the operator has not supplied. */
function PendingMarker(): JSX.Element {
  return <span className="legal-pending">vom Betreiber noch zu liefern</span>
}

function ControllerSection(): JSX.Element {
  return (
    <section className="legal-section" aria-labelledby="privacy-controller">
      <h2 id="privacy-controller">Verantwortlicher</h2>
      <p>Für die Verarbeitung personenbezogener Daten auf dieser Website ist verantwortlich:</p>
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
          <dt>E-Mail</dt>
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
      </dl>
    </section>
  )
}

function HostingSection(): JSX.Element {
  return (
    <section className="legal-section" aria-labelledby="privacy-hosting">
      <h2 id="privacy-hosting">Hosting und Server-Logs</h2>
      <p>
        Beim Öffnen der Website lädt der Browser ihre Dateien von einem Webserver, der diese
        Zugriffe in Server-Logs protokolliert.
      </p>
      <dl className="legal-details">
        <div>
          <dt>Verarbeitete Daten</dt>
          <dd>
            IP-Adresse, Datum und Uhrzeit des Zugriffs, abgerufene Datei, Statuscode und
            übertragene Datenmenge sowie die vom Browser mitgesendeten Angaben zu Browser,
            Betriebssystem und zuvor besuchter Seite
          </dd>
        </div>
        <div>
          <dt>Zweck</dt>
          <dd>
            Auslieferung der Website, Erkennen und Beheben von Störungen, Abwehr von Angriffen
          </dd>
        </div>
        <div>
          <dt>Rechtsgrundlage</dt>
          <dd>
            Art. 6 Abs. 1 lit. f DSGVO; das berechtigte Interesse des Betreibers liegt darin, die
            Website sicher und zuverlässig auszuliefern
          </dd>
        </div>
        <div>
          <dt>Speicherdauer</dt>
          <dd>
            <PendingMarker />
          </dd>
        </div>
      </dl>
    </section>
  )
}

function RecipientsSection(): JSX.Element {
  return (
    <section className="legal-section" aria-labelledby="privacy-recipients">
      <h2 id="privacy-recipients">Empfänger und Drittländer</h2>
      <p>Die Daten aus den Server-Logs erhält der Anbieter, bei dem die Website gehostet wird.</p>
      <dl className="legal-details">
        <div>
          <dt>Hosting-Anbieter</dt>
          <dd>
            <PendingMarker />
          </dd>
        </div>
        <div>
          <dt>Übermittlung in Drittländer</dt>
          <dd>
            <PendingMarker />
          </dd>
        </div>
      </dl>
    </section>
  )
}

function StorageSection(): JSX.Element {
  return (
    <section className="legal-section" aria-labelledby="privacy-storage">
      <h2 id="privacy-storage">Cookies und Speicher im Browser</h2>
      <dl className="legal-details">
        <div>
          <dt>Gespeicherte Angaben</dt>
          <dd>Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl</dd>
        </div>
        <div>
          <dt>Speicherort</dt>
          <dd>localStorage des Browsers auf dem verwendeten Gerät</dd>
        </div>
        <div>
          <dt>Zweck</dt>
          <dd>Die drei Angaben werden beim nächsten Besuch wieder eingesetzt.</dd>
        </div>
        <div>
          <dt>Speicherdauer</dt>
          <dd>Bis zum Zurücksetzen oder bis zum Löschen der Browserdaten</dd>
        </div>
        <div>
          <dt>Löschen</dt>
          <dd>
            Mit dem Knopf „Zurücksetzen“ auf der Rechner-Seite oder durch Löschen
            der Browserdaten
          </dd>
        </div>
        <div>
          <dt>Rechtsgrundlage</dt>
          <dd>
            § 165 Abs. 3 TKG 2021: Eine Einwilligung ist nicht erforderlich, weil die Speicherung nur
            der Funktion dient, die die Person selbst nutzt.
          </dd>
        </div>
      </dl>
      <p>
        Der eingegebene Betrag wird nicht gespeichert. Alle Werte bleiben im Browser, außer jemand
        löst auf der Rechner-Seite „Ergebnis kopieren“ aus: Dann legt der Rechner den Anteil pro
        Person, das Trinkgeld und den Gesamtbetrag als Text in die Zwischenablage des Geräts. Er
        liest die Zwischenablage nicht aus, und an den Betreiber werden auch beim Kopieren keine
        Werte übertragen. Der Rechner setzt keine Cookies. Dienste Dritter sind
        nicht eingebunden; Schriften und Skripte kommen vom selben Server wie die Website.
      </p>
    </section>
  )
}

function RightsSection(): JSX.Element {
  return (
    <section className="legal-section" aria-labelledby="privacy-rights">
      <h2 id="privacy-rights">Rechte und Beschwerde</h2>
      <p>
        Betroffene Personen haben gegenüber dem Verantwortlichen nach der DSGVO, soweit deren
        Voraussetzungen erfüllt sind, das Recht auf:
      </p>
      <ul>
        <li>Auskunft über die eigenen Daten (Art. 15)</li>
        <li>Berichtigung unrichtiger Daten (Art. 16)</li>
        <li>Löschung (Art. 17)</li>
        <li>Einschränkung der Verarbeitung (Art. 18)</li>
        <li>Datenübertragbarkeit (Art. 20)</li>
        <li>
          Widerspruch gegen eine Verarbeitung, die auf einem berechtigten Interesse beruht, aus
          Gründen der eigenen besonderen Situation (Art. 21)
        </li>
      </ul>
      <p>
        Wer der Ansicht ist, dass die Verarbeitung gegen das Datenschutzrecht verstößt, kann sich
        bei der österreichischen Aufsichtsbehörde beschweren:
      </p>
      <dl className="legal-details">
        <div>
          <dt>Aufsichtsbehörde</dt>
          <dd>Österreichische Datenschutzbehörde</dd>
        </div>
        <div>
          <dt>Anschrift</dt>
          <dd>Barichgasse 40–42, 1030 Wien</dd>
        </div>
        <div>
          <dt>E-Mail</dt>
          <dd>
            <a href="mailto:dsb@dsb.gv.at">dsb@dsb.gv.at</a>
          </dd>
        </div>
        <div>
          <dt>Website</dt>
          <dd>
            <a href="https://www.dsb.gv.at">www.dsb.gv.at</a>
          </dd>
        </div>
      </dl>
    </section>
  )
}

export function PrivacyPage(): JSX.Element | null {
  return (
    <div className="legal-page">
      <header className="legal-header">
        <RouteLink className="legal-home-link" route="calculator">
          Trinkgeld-Rechner
        </RouteLink>
      </header>

      <h1>Datenschutzerklärung</h1>
      <p className="legal-summary">
        Damit Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl beim nächsten Besuch wieder
        eingesetzt sind, merkt sich der Rechner diese drei Angaben im Browser, bis sie mit
        „Zurücksetzen“ auf der Rechner-Seite oder durch Löschen der Browserdaten entfernt werden.
        Der Betrag wird nicht gespeichert. Alle Werte bleiben im Browser, solange niemand das
        Ergebnis in die Zwischenablage kopiert, und werden nicht an den Betreiber übertragen.
      </p>

      <ControllerSection />
      <HostingSection />
      <RecipientsSection />
      <StorageSection />
      <RightsSection />

      <p className="legal-back">
        <RouteLink className="legal-back-link" route="calculator">
          Zum Rechner
        </RouteLink>
      </p>
    </div>
  )
}
