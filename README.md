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

Für die direkten Adressen `/impressum` und `/datenschutz` braucht der Webserver eine Regel, weil es in `dist` keine Dateien unter diesen Pfaden gibt: Jeden Pfad, zu dem er keine Datei findet, muss er mit dem Inhalt von `dist/index.html` beantworten. Fehlt die Regel, funktionieren zwar die Links innerhalb der App, beim direkten Öffnen und beim Neuladen einer solchen Adresse meldet der Webserver aber einen Fehler. Die Adresse muss dabei unverändert bleiben, denn an ihr erkennt die App, welche Seite sie zeigen soll. Einzurichten ist also ein internes Umschreiben (Rewrite) und keine Weiterleitung auf eine andere Adresse.

Zum Ansehen des Builds auf dem eigenen Rechner genügt `npx vite preview`. Ein Doppelklick auf `dist/index.html` zeigt eine leere Seite, da Browser JavaScript-Module nicht über `file://` laden.

In `dist/index.html` steht eine Content-Security-Policy, die Skripte und Styles nur vom eigenen Ursprung zulässt. Inline-Skripte, `<style>`-Blöcke und `style`-Attribute im HTML blockiert der Browser daher. Dem Entwicklungsserver fehlt diese Richtlinie, weil sein Hot Reload ein Inline-Skript braucht; ob eine Änderung mit ihr zurechtkommt, zeigt deshalb erst der Build.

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
| Anzahl Personen | 1 | ganze Zahl von 1 bis 100 |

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
