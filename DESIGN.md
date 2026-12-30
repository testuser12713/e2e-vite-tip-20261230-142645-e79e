# Design — Project Identity

> This document is project-long-lived. Tokens are not changed without
> the Architect's approval. Developers MUST use these tokens
> instead of improvising their own colors/spacings.

## Style Direction

Calm digital receipt: a cool, light ground, a white input card and a deep green result panel in which the amount per person is the largest number on the page; matter-of-fact, friendly, without decoration. New is a restrained card footer with a storage note and the secondary button 'Zurücksetzen'.

## Colors

- `--color-bg`: **#F3F5F4**
- `--color-surface`: **#FFFFFF**
- `--color-fg`: **#17211D**
- `--color-muted`: **#55625C**
- `--color-accent`: **#0F5C45**
- `--color-accent_hover`: **#0B4836**
- `--color-accent_active`: **#083628**
- `--color-on_accent`: **#FFFFFF**
- `--color-accent_soft`: **#E3EEE9**
- `--color-result_bg`: **#0F3D30**
- `--color-result_fg`: **#FFFFFF**
- `--color-result_muted`: **#BFD6CB**
- `--color-result_line`: **#2F5C4D**
- `--color-border`: **#D5DCD8**
- `--color-border_input`: **#75837C**
- `--color-error`: **#B3261E**
- `--color-error_soft`: **#FCEEEC**
- `--color-pending_bg`: **#FFF3D1**
- `--color-pending_fg`: **#6B4700**
- `--color-focus`: **#0F5C45**

## Typography

- `heading_font`: "Familjen Grotesk", "Helvetica Neue", Arial, system-ui, sans-serif
- `font_family`: "Public Sans", system-ui, "Segoe UI", Roboto, Arial, sans-serif
- `heading_weight`: 700
- `body_weight`: 400
- `label_weight`: 600
- `size_small`: 14px
- `size_body`: 16px
- `size_input`: 18px
- `size_h2`: 20px
- `size_h1`: 32px (below 768px: 28px)
- `size_result`: 48px (below 768px: 40px, below 360px: 36px)
- `line_height_body`: 1.5
- `line_height_heading`: 1.2
- `numeric`: font-variant-numeric: tabular-nums for all amounts
- Public Sans files: `design/fonts/public-sans/` — `font.css` holds its @font-face rules, `OFL.txt` its licence
- Familjen Grotesk files: `design/fonts/familjen-grotesk/` — `font.css` holds its @font-face rules, `OFL.txt` its licence

## Spacing Scale

- `--space-0`: 4px
- `--space-1`: 8px
- `--space-2`: 12px
- `--space-3`: 16px
- `--space-4`: 24px
- `--space-5`: 32px
- `--space-6`: 48px

## Border-Radii

- `--radius-sm`: 4px
- `--radius-md`: 8px
- `--radius-lg`: 16px
- `--radius-pill`: 999px

## Components

### Button

Only the Secondary variant is used: as a link 'Zum Rechner' (target '/') on the legal pages and NEW as a real button element (type=button) 'Zurücksetzen' in the ResetFooter; both look the same. There is no calculate button, the calculator computes live. Dimensions: min-height 44px, padding 12px 24px, radius md, type font_family 16px/600, width by content, cursor pointer. Secondary: bg surface, text accent, border 1px border_input; hover bg accent_soft; active bg accent_soft, border and text accent_active; focus-visible outline 3px focus, offset 2px; disabled opacity 0.6, cursor not-allowed. Primary (defined for later): bg accent, text on_accent; hover accent_hover; active accent_active; focus and disabled as Secondary.

### ResetFooter

NEW. Last element of the input card, below the RoundingChoice: 24px spacing above, 1px border line on top, padding-top 24px. Content always stacked and left-aligned, 12px gap: first the note (p, 14px/1.5, muted), below it the Secondary Button 'Zurücksetzen'. Note text: 'Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl werden in diesem Browser gemerkt. „Zurücksetzen“ löscht sie.' The note is permanently visible, even before the first input, never as a tooltip or collapsible; the button refers to it via aria-describedby. The button is never disabled, not even with start values or blocked storage. A click takes effect immediately and without confirmation: amount empty, tip 10, people 1, 'Genau', every FieldError gone, result panel in its initial state; the fields count as untouched again. Focus stays on the button, the page does not scroll. A visually hidden role=status region in the ResetFooter announces 'Eingaben zurückgesetzt.' and is cleared on the next input; no visible success message, no toast. With blocked or full storage, no error message and no different presentation.

### Card

bg surface, border 1px border, radius lg, padding 32px (below 768px: 24px, below 360px: 16px), no shadow.

### NumberField

From top to bottom: label (16px/600, fg, linked via for/id), hint (14px, muted), input, error message; 8px between each. Input: type=text, height 52px, full width, padding 0 16px, 18px with tabular-nums, left-aligned, bg surface, border 1px border_input, radius md, autocomplete=off. Unit ('€' or '%') on the right inside the field in muted, aria-hidden, with 48px padding on the right for it so that text never covers it; people field without a unit. inputmode=decimal for amount and tip, numeric for people. States: hover border fg; focus border accent plus outline 3px focus with offset 2px; error border 2px error, bg error_soft, aria-invalid=true, on focus the red border stays and the outline is added. aria-describedby points to the hint and, if present, the error message. No placeholder text as a substitute for the label. Restored values look like any other value, without marking; decimal values appear with a comma, e.g. 12,5.

### RoundingChoice

Single choice in the input card as a fieldset with legend 'Betrag pro Person' (16px/600, fg, like a NumberField label) and native input type=radio with a shared name. fieldset without border, margin and padding 0, min-width 0; 8px between legend and first option. Three RadioOption always stacked, 8px gap, full width, in this order: 'Genau' (start value), 'Auf 10 Cent aufrunden', 'Auf ganze Euro aufrunden'. On opening, the remembered option is selected, otherwise 'Genau'. No hint text, no error state, never disabled, not even with empty or invalid inputs. Native keyboard operation: Tab leads to the active option, arrow keys switch and take effect immediately. A change updates the ResultPanel immediately and leaves the inputs unchanged.

### RadioOption

The whole row is the label and clickable: min-height 44px, padding 8px 16px, flex, vertically centered, 12px between dot and text, radius md, bg surface, border 1px border_input, text 16px/400 in fg, wrapping allowed, cursor pointer. Dot: native radio 20px, margin 0, flex-shrink 0, accent-color accent. States: hover border fg; active bg accent_soft; selected bg accent_soft, border 1px accent and additionally inset box-shadow 1px accent (looks 2px thick without shifting anything), text stays 400 so that nothing rewraps; focus outline 3px focus, offset 2px around the whole row via :has(input:focus-visible), the radio's own outline is removed only where :has is supported. The filled dot shows the selection even without color; forced-colors keeps the native presentation.

### FieldError

Directly below the input, 14px/600 in error, preceded by a 16px exclamation mark in a circle as inline SVG (aria-hidden). Wrapping allowed, pushes the following fields down and never overlaps. Appears only once something has been typed in this field; never because of stored values on opening, and 'Zurücksetzen' removes them all. Texts: amount 'Bitte einen Betrag über 0 bis 1.000.000 € eingeben, ohne Tausenderpunkte und mit höchstens zwei Nachkommastellen, z. B. 19,99.'; tip 'Bitte einen Wert von 0 bis 100 % eingeben, mit höchstens zwei Nachkommastellen, z. B. 12,5.'; people 'Bitte eine ganze Zahl von 1 bis 100 eingeben.'

### ResultPanel

bg result_bg, text result_fg, radius lg, padding as Card. Heading h2 'Ergebnis' (20px/700). Below it 'Pro Person' (16px, result_muted) and the amount in heading_font 700 in size_result, on one line. Then a divider 1px dashed result_line as on a receipt, then two ResultRow: 'Trinkgeld' and 'Gesamt'. Marked up as dl/dt/dd. All three amounts follow the RoundingChoice and change together, without a counting animation; labels and structure are the same in all three rounding modes. Initial state, also after opening with remembered values and after 'Zurücksetzen': instead of all amounts only 'Betrag eingeben, dann erscheint hier das Ergebnis.' (16px, result_muted). Invalid: only 'Kein Ergebnis: Bitte die markierten Eingaben prüfen.' (16px, result_fg). In both states no amounts and no zero values in the DOM. Minimum height 260px in all states so that nothing jumps. A role=status region announces the result or message, also after a change of rounding.

### ResultRow

Row with label on the left (16px, result_muted) and amount on the right (18px/600, result_fg, tabular-nums, white-space nowrap); padding 12px 0, 1px result_line between the rows; when space is tight, the amount moves below the label, right-aligned.

### Header

On all pages, without background and without navigation: product name 'Trinkgeld-Rechner' in heading_font 700. On the calculator page it is the h1 (size_h1) and not a link; on the legal pages a link to '/' (20px, fg, underlined on hover, click height 44px).

### Footer

On all pages at the bottom edge of the viewport or after the content; 1px border line on top, padding 24px 0. Links 'Impressum' (target '/impressum') and 'Datenschutz' (target '/datenschutz'), 14px, accent, underlined, click height 44px, gap 24px; hover accent_hover, active accent_active, current page with aria-current=page in fg; focus as Button. No name and no copyright as long as no operator data is available.

### LegalSection

h2 (20px/700) with 32px spacing before it, text 16px/1.5 in fg, links accent underlined. Details as dl: term 14px/600 muted, value 16px fg; from 768px two columns 200px + 1fr, stacked below that; row gap 12px. Long addresses and URLs wrap.

### PendingMarker

Marks missing mandatory details with the wording 'vom Betreiber noch zu liefern': inline, bg pending_bg, text pending_fg, 14px/600, padding 4px 8px, radius sm, wrapping allowed. Not a control.

## Layout Principles

- Calculator container max. 960px (--width-calculator), legal pages max. 720px (--width-legal), each centered; page margin 16px below 768px, otherwise 32px. The layout's main area provides the page margin and the spacing above and below the content; pages set no outer spacing of their own.
- One breakpoint at 768px: below it everything in a single column, above it inputs and result side by side. No horizontal scrolling from 320px width; grid columns with minmax(0, 1fr).
- Spacing: 24px between the fields and before the RoundingChoice, 8px between its options, 24px above and below the divider of the ResetFooter, 24px between card and result panel, 32px between page header and content, 48px before the footer.
- Amounts look the same everywhere, in the German format with a period as thousands separator, exactly two decimal places, a non-breaking space and the euro sign: 1.234,50 €. This also applies to amounts rounded to whole euros: 37,00 €. Percentages with a space: 10 %. Dates on legal pages: 30. Dezember 2026.
- The tab order follows the reading direction: amount, tip, people, rounding choice (one tab stop), 'Zurücksetzen', footer links. Focus is always visible.
- Never show errors and selection by color alone: errors with icon and text, selection with a filled dot. Text contrast at least 4.5:1, borders of fields, options and buttons at least 3:1.
- Fonts as local files, icons as inline SVG; no third-party hosts. No inline scripts.
- Only color transitions up to 120ms, none with prefers-reduced-motion. Light color scheme only. Page changes without a transition animation.
- On a page change via an internal link, the new page starts at the top.
- Remembered values are already in the fields on the first render: no flash of the start values, no message about the restoring.
- No consent banner: only the tip percentage, number of people and rounding choice are remembered, only after a change and only in the browser; the amount is never stored, third-party services are not integrated. The note in the ResetFooter and the privacy policy inform about this.
- Interface texts are German and phrased neutrally, without 'Du' or 'Sie'. The remembered details have the same names everywhere: 'Trinkgeld-Prozent', 'Personenzahl', 'Aufrunden-Auswahl'.

## Screens

### Home (/)

Layout: From 768px two columns: input card 1fr and result panel 1fr, aligned to the top, 24px gap; below that a single column with page header, input card including rounding choice and ResetFooter, result, footer.

- Result panel: ResultPanel with 'Pro Person' as the largest number, below it Trinkgeld and Gesamt; updates on every input, every change of rounding and on reset
- Input card: Card with h2 'Eingaben', three NumberField, RoundingChoice and ResetFooter; the primary action is typing in the amount, there is no calculate button
- Field 'Betrag in Euro': always empty on opening, unit €, hint 'Mit Komma oder Punkt, z. B. 19,99'
- Field 'Trinkgeld in Prozent': remembered value, otherwise 10, unit %, hint '0 bis 100'
- Field 'Anzahl Personen': remembered value, otherwise 1, hint 'Ganze Zahl von 1 bis 100'
- Choice 'Betrag pro Person': RoundingChoice with 'Genau', 'Auf 10 Cent aufrunden' and 'Auf ganze Euro aufrunden'; remembered choice, otherwise 'Genau'
- Card footer: ResetFooter as the last element of the card with a permanently visible storage note and the Secondary Button 'Zurücksetzen'
- Page header: h1 'Trinkgeld-Rechner' and one line in muted 'Trinkgeld, Gesamtbetrag und Anteil pro Person auf einen Blick.'
- Footer: links Impressum and Datenschutz

States: Loading: not applicable, everything runs locally. First visit: start values 10, 1, 'Genau', neutral message in the result panel, no errors, no amounts. Return visit: remembered values set, amount empty, otherwise as first visit; unusable stored values silently appear as the start value. After 'Zurücksetzen': as first visit, focus stays on the button. Error: FieldError at the affected field, the result panel shows only the message to check the inputs; rounding choice and 'Zurücksetzen' remain operable. Blocked or full storage: no message, same presentation. Unknown addresses show this page without an error message.

### Legal Notice (/impressum)

Layout: One column, max. 720px; details from 768px with term and value side by side, stacked below that.

- Operator details: h1 'Impressum', LegalSection with name or company, address, phone, email and business purpose, currently each with PendingMarker
- Disclosure under § 25 MedienG: LegalSection with media owner, address and business purpose, missing values with PendingMarker
- Further details such as legal form, VAT ID number, commercial register, supervisory authority, chamber and basic editorial line: show only when values are available, otherwise omit without marking
- Way back: Secondary Button 'Zum Rechner' after the content
- Header with link to the calculator and Footer

States: Loading and error: not applicable, static content. Missing mandatory details: PendingMarker in place of the value.

### Privacy Policy (/datenschutz)

Layout: One column, max. 720px; details from 768px with term and value side by side, stacked below that. Structure unchanged, only the texts about storage are new.

- Summary: h1 'Datenschutzerklärung' and a paragraph on accent_soft (radius md, padding 16px): tip percentage, number of people and rounding choice are remembered in the browser so that they are there again on the next opening, until reset or deletion of the browser data; the amount is not stored; all values stay in the browser and are not transmitted to the operator
- Controller: LegalSection with name, address, email and phone, currently with PendingMarker
- Hosting and server logs: LegalSection with processed data, purpose, legal basis Art. 6(1)(f) GDPR and retention period; unknown retention period with PendingMarker
- Recipients and third countries: LegalSection with hosting provider and transfers to third countries, missing details with PendingMarker
- Cookies and browser storage: LegalSection with dl of stored details (the three values, in localStorage), purpose, retention period, way to delete ('Zurücksetzen' on the calculator page or deleting the browser data) and basis (§ 165 Abs. 3 TKG 2021, therefore without consent); then a paragraph stating that the amount is not stored, the values stay in the browser and are not transmitted to the operator, and no cookies or third-party services are used
- Rights and complaint: LegalSection with access, rectification, erasure, restriction, data portability and objection as well as the right to lodge a complaint with the Austrian data protection authority
- Way back: Secondary Button 'Zum Rechner', plus Header and Footer

States: Loading and error: not applicable, static content. Missing mandatory details: PendingMarker in place of the value.
