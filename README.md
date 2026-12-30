# Trinkgeld-Rechner

Der Trinkgeld-Rechner ist eine kleine Web-App für alle, die im Lokal eine Rechnung teilen: Aus Betrag, Trinkgeld in Prozent und Anzahl der Personen berechnet er das Trinkgeld, den Gesamtbetrag und den Anteil pro Person. Gerechnet wird im Browser bei jeder Eingabe neu, die Werte werden nicht übertragen.

## Technik

- TypeScript im Modus `strict`
- React
- Vite für Entwicklungsserver und Build
- Vitest mit React Testing Library und jsdom
- CSS ohne UI-Framework, Schriften Public Sans und Familjen Grotesk als lokale Dateien

## Installation

Nötig ist Node.js in Version 22 (ab 22.22.2), 24 (ab 24.15) oder ab 26.

```sh
npm ci
```

Umgebungsvariablen gibt es keine.

## Entwicklung

```sh
npm run dev
```

Vite nennt danach die lokale Adresse, normalerweise `http://localhost:5173`. Änderungen am Code erscheinen dort sofort. Mit `Strg+C` endet der Server.

## Produktions-Build

```sh
npm run build
```

Der Befehl prüft zuerst die Typen und schreibt dann die fertigen Dateien nach `dist`. Diesen Ordner kann jeder Webserver für statische Dateien ausliefern, und zwar im Wurzelverzeichnis der Domain, weil die Pfade mit `/` beginnen.

Jede Seite entsteht dabei als eigenes HTML-Dokument, in dem Titel und Inhalt schon stehen. Sie lässt sich deshalb direkt öffnen und neu laden und ist auch ohne JavaScript lesbar; nur zum Rechnen und Merken braucht es JavaScript.

| Datei in `dist` | Inhalt |
| --- | --- |
| `index.html` | Rechner mit den Startwerten |
| `impressum/index.html` | Impressum |
| `datenschutz/index.html` | Datenschutzerklärung |
| `404.html` | Rechner, für unbekannte Adressen |

Eine Regel zum Umschreiben von Adressen ist nicht nötig. Der Webserver muss aber für einen Ordner dessen `index.html` ausliefern und jede Adresse, zu der er nichts findet, mit dem Inhalt von `404.html` und dem Status 404 beantworten. Viele Hoster für statische Seiten machen das von selbst, bei nginx gehört dafür `error_page 404 /404.html;` in die Konfiguration. Fehlt diese Einstellung, zeigt der Webserver bei unbekannten Adressen seine eigene Fehlerseite.

`npx vite preview` zeigt den Build auf dem eigenen Rechner, beantwortet allerdings unbekannte Adressen mit `index.html` statt mit `404.html`. Ein Doppelklick auf `dist/index.html` genügt nicht: Über `file://` findet der Browser weder Styles noch Skripte, und der Rechner reagiert nicht auf Eingaben.

Hat der Browser Angaben gemerkt, blendet `await-app.js` den vorbereiteten Rechner aus, bis sie in den Feldern stehen, sonst wären kurz die Startwerte zu sehen. Das Skript steht mit Absicht ohne `defer` im `<head>`, weil es vor der ersten Darstellung laufen muss.

In jedem HTML-Dokument steht eine Content-Security-Policy, die Skripte und Styles nur vom eigenen Ursprung zulässt. Inline-Skripte, `<style>`-Blöcke und `style`-Attribute im HTML blockiert der Browser daher. Dem Entwicklungsserver fehlt diese Richtlinie, weil sein Hot Reload ein Inline-Skript braucht; ob eine Änderung mit ihr zurechtkommt, zeigt deshalb erst der Build.

Die Lizenzhinweise der mitgelieferten Pakete liegen in `dist/licenses.md`, die der Schriften als `OFL.txt` im jeweiligen Ordner unter `dist/fonts/`.

## Tests

```sh
npm test
```

Alle Tests laufen einmal durch, danach endet der Befehl.

## Bedienung

Einen Knopf zum Berechnen gibt es nicht: Sobald alle drei Felder gültig sind, steht das Ergebnis da und ändert sich mit jeder Eingabe.

| Feld | Startwert | Erlaubt |
| --- | --- | --- |
| Betrag in Euro | leer | über 0 bis 1.000.000, höchstens zwei Nachkommastellen, ohne Tausenderpunkte |
| Trinkgeld in Prozent | 10 | 0 bis 100, höchstens zwei Nachkommastellen |
| Anzahl Personen | 1 | ganze Zahl von 1 bis 500 |

Als Dezimaltrennzeichen gelten Komma und Punkt, `19,99` und `19.99` ergeben also dasselbe. Ist ein Feld nach dem Tippen leer oder ungültig, erscheint darunter eine Fehlermeldung mit dem erlaubten Bereich, und bis zur Korrektur zeigt die Seite kein Ergebnis.

Unter den Feldern steht die Auswahl „Betrag pro Person“. Sie legt fest, wie der Anteil gerundet wird, und lässt sich jederzeit umstellen, ohne dass sich die Eingaben ändern. Beim ersten Öffnen der Seite ist „Genau“ gewählt.

Bei „Genau“ wird kaufmännisch auf ganze Cent gerundet. Zuerst wird das Trinkgeld gerundet und zum Betrag addiert, dann wird dieser Gesamtbetrag geteilt und der Anteil pro Person gerundet. Bei 19,99 € mit 15 % für 2 Personen sind das 3,00 € Trinkgeld, 22,99 € gesamt und 11,50 € pro Person. Die gerundeten Anteile können zusammen um einige Cent vom Gesamtbetrag abweichen: 110,00 € auf 3 Personen ergeben je 36,67 €, zusammen 110,01 €.

„Auf 10 Cent aufrunden“ und „Auf ganze Euro aufrunden“ heben den noch ungerundeten Anteil auf den nächsten vollen Betrag an; geht er schon auf, bleibt er gleich. Als Gesamtbetrag gilt dann, was alle Personen zusammen zahlen, und was davon über den eingegebenen Betrag hinausgeht, ist das Trinkgeld. Es kann also höher ausfallen als der eingegebene Prozentsatz. Für 100,00 € mit 10 % und 3 Personen ergibt das:

| Auswahl | Pro Person | Trinkgeld | Gesamt |
| --- | --- | --- | --- |
| Genau | 36,67 € | 10,00 € | 110,00 € |
| Auf 10 Cent aufrunden | 36,70 € | 10,10 € | 110,10 € |
| Auf ganze Euro aufrunden | 37,00 € | 11,00 € | 111,00 € |

Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl merkt sich der Browser nach jeder gültigen Änderung im localStorage unter `trinkgeld-rechner`, damit sie beim nächsten Öffnen wieder dastehen. Der Betrag wird nicht gespeichert, das Feld ist nach dem Neuladen also leer. Blockiert der Browser den Speicher, rechnet die Seite trotzdem und beginnt jedes Mal mit den Startwerten.

Der Knopf „Zurücksetzen“ unter der Auswahl löscht die gemerkten Angaben sofort und ohne Rückfrage. Er leert den Betrag, setzt Trinkgeld auf 10, Personen auf 1 und die Auswahl auf „Genau“ und entfernt alle Fehlermeldungen.

Impressum und Datenschutzerklärung sind in der Fußzeile jeder Seite verlinkt.

| Seite | Adresse |
| --- | --- |
| Rechner | `/` |
| Impressum | `/impressum` |
| Datenschutzerklärung | `/datenschutz` |

Impressum und Datenschutzerklärung öffnen sich auch mit einem Schrägstrich am Ende. Bei einer unbekannten Adresse zeigt die App den Rechner unter `/`.

## Funktionen

- Trinkgeld, Gesamtbetrag und Betrag pro Person, bei jeder Eingabe neu berechnet
- Beträge im deutschen Format, zum Beispiel 1.234,50 €
- Fehlermeldung direkt am betroffenen Feld
- Bedienung per Tastatur, vom Smartphone bis zum großen Bildschirm
- Impressum und Datenschutzerklärung
- keine Cookies, keine Verbindung zu anderen Servern
