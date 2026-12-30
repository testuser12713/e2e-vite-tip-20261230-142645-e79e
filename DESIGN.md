# Design — Project Identity

> This document is project-long-lived. Tokens are not changed without
> the Architect's approval. Developers MUST use these tokens
> instead of improvising their own colors/spacings.

## Style Direction

Calm digital receipt: a cool, light background, a white input card and a deep green result area in which the amount per person is the largest number on the page; matter-of-fact, friendly, without decoration. New at the end of the result area is the restrained outline button 'Ergebnis kopieren' with brief feedback; everything else stays unchanged.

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

Dimensions for all variants: min-height 44px, padding 12px 24px, radius md, font_family 16px/600, width by content, cursor pointer. Secondary (unchanged): as the link 'Zum Rechner' (target '/') on the legal pages and as a real button (type=button) 'Zurücksetzen' in the ResetFooter; bg surface, text accent, border 1px border_input; hover bg accent_soft; active bg accent_soft, border and text accent_active; focus-visible outline 3px focus, offset 2px; disabled opacity 0.6, cursor not-allowed. NEW OnResult, only on result_bg, for 'Ergebnis kopieren': bg transparent, text result_fg, border 1px result_muted; hover bg result_line; active bg accent_active; focus-visible outline 3px result_fg, offset 2px, because focus would not be visible on the dark background; disabled as Secondary, currently not used. Primary (defined for later): bg accent, text on_accent; hover accent_hover; active accent_active; focus and disabled as Secondary. There is no calculate button; the calculator computes live.

### CopyResult

NEW. Last element in the ResultPanel, below the 'Gesamt' row: 16px spacing above, no additional divider. Flex row, left-aligned, vertically centered, gap 12px, flex-wrap: first Button OnResult 'Ergebnis kopieren' (type=button, no icon), next to it the CopyStatus message; if there is not enough room, the message moves below the button, the button itself never moves. Visible and in the DOM only with a valid result, otherwise neither button nor spacing. A click puts exactly three lines of plain text on the clipboard: 'Pro Person: 27,50 €', 'Trinkgeld: 5,00 €', 'Gesamt: 55,00 €', amounts as displayed. The button's label and width stay the same after the click, focus stays on the button, it is never disabled. No toast.

### CopyStatus

NEW. Its own role=status region next to the button, outside the result's live region; it is in the DOM, empty, before a message appears. Text 14px/600 in result_fg, preceded at a distance of 8px by a 16px icon as inline SVG (aria-hidden, currentColor). Success: check mark and 'Kopiert', disappears after 2 seconds; clicking again restarts the duration. Error: exclamation mark in a circle and 'Kopieren nicht möglich', stays until the next click or until the result changes, so that there is enough time to read it. No red on the dark green background; icon and text carry the meaning. If the result changes, any message disappears immediately. There is never more than one message at a time; it appears and disappears without animation.

### ResetFooter

Unchanged, now its own component. Last element of the input card, below the RoundingChoice: 24px spacing above, 1px border line at the top, padding-top 24px. Content always stacked and left-aligned, 12px gap: first the hint (p, 14px/1.5, muted), below it the Secondary Button 'Zurücksetzen'. Hint text: 'Trinkgeld-Prozent, Personenzahl und Aufrunden-Auswahl werden in diesem Browser gemerkt. „Zurücksetzen“ löscht sie.' The hint is permanently visible, even before the first input, never as a tooltip or collapsible; the button references it via aria-describedby. The button is never disabled, not even with default values or blocked storage. A click takes effect immediately and without confirmation: amount empty, tip 10, people 1, 'Genau', all FieldError gone, result area in its initial state without the copy area; the fields count as untouched again. Focus stays on the button, the page does not scroll. A visually hidden role=status region in the ResetFooter announces 'Eingaben zurückgesetzt.' and is cleared on the next input; no visible success message, no toast. With blocked or full storage, no error message and no different presentation.

### Card

bg surface, border 1px border, radius lg, padding 32px (below 768px: 24px, below 360px: 16px), no shadow.

### NumberField

Appearance unchanged, now its own component; the only new thing is the upper limit in the people field. From top to bottom: label (16px/600, fg, linked via for/id), hint (14px, muted), input, error message; 8px between each. Input: type=text, height 52px, full width, padding 0 16px, 18px with tabular-nums, left-aligned, bg surface, border 1px border_input, radius md, autocomplete=off. Unit ('€' or '%') on the right inside the field in muted, aria-hidden, with 48px padding on the right so that text never covers it; people field without a unit. inputmode=decimal for amount and tip, numeric for people. States: hover border fg; focus border accent plus outline 3px focus with offset 2px; error border 2px error, bg error_soft, aria-invalid=true, on focus the red border stays and the outline is added. aria-describedby references the hint and, if present, the error message. No placeholder text as a substitute for the label. Restored values look like any other value, without marking; decimal values appear with a comma, e.g. 12,5.

### RoundingChoice

Unchanged, now its own component. Single choice in the input card as a fieldset with the legend 'Betrag pro Person' (16px/600, fg, like a NumberField label) and native input type=radio with a shared name. fieldset without border, margin and padding 0, min-width 0; 8px between legend and first option. Three RadioOption always stacked, 8px gap, full width, in this order: 'Genau' (default value), 'Auf 10 Cent aufrunden', 'Auf ganze Euro aufrunden'. On opening, the remembered option is selected, otherwise 'Genau'. No hint text, no error state, never disabled, not even with empty or invalid inputs. Native keyboard operation: Tab leads to the active option, arrow keys switch and take effect immediately. A change updates the ResultPanel immediately and leaves the inputs unchanged.

### RadioOption

Unchanged. The whole row is the label and clickable: min-height 44px, padding 8px 16px, flex, vertically centered, 12px between dot and text, radius md, bg surface, border 1px border_input, text 16px/400 in fg, wrapping allowed, cursor pointer. Dot: native radio 20px, margin 0, flex-shrink 0, accent-color accent. States: hover border fg; active bg accent_soft; selected bg accent_soft, border 1px accent and additionally inset box-shadow 1px accent (looks 2px thick without shifting anything), text stays 400 so that nothing rewraps; focus outline 3px focus, offset 2px around the whole row via :has(input:focus-visible), the radio's own outline is removed only where :has is supported. The filled dot shows the selection even without color; forced-colors keeps the native presentation.

### FieldError

Directly below the input, 14px/600 in error, preceded by a 16px exclamation mark in a circle as inline SVG (aria-hidden). Wrapping allowed, pushes the following fields down and never overlaps. Appears only once something has been entered in this field; never because of stored values on opening, and 'Zurücksetzen' removes all of them. Texts: amount 'Bitte einen Betrag über 0 bis 1.000.000 € eingeben, ohne Tausenderpunkte und mit höchstens zwei Nachkommastellen, z. B. 19,99.'; tip 'Bitte einen Wert von 0 bis 100 % eingeben, mit höchstens zwei Nachkommastellen, z. B. 12,5.'; people NEW 'Bitte eine ganze Zahl von 1 bis 500 eingeben.'

### ResultPanel

Now its own component; the only new thing is CopyResult as the last element. bg result_bg, text result_fg, radius lg, padding as Card. Heading h2 'Ergebnis' (20px/700). Below it 'Pro Person' (16px, result_muted) and the amount in heading_font 700 in size_result, on one line. Then a divider 1px dashed result_line as on a receipt, then two ResultRow: 'Trinkgeld' and 'Gesamt'. Marked up as dl/dt/dd. After that, only with a valid result, CopyResult. All three amounts follow the RoundingChoice and change together, without a counting animation; labels and structure are the same in all three rounding modes. Initial state, also after opening with remembered values and after 'Zurücksetzen': instead of all amounts only 'Betrag eingeben, dann erscheint hier das Ergebnis.' (16px, result_muted). Invalid: only 'Kein Ergebnis: Bitte die markierten Eingaben prüfen.' (16px, result_fg). In both states no amounts, no zero values and no copy button in the DOM. Minimum height 260px in all states as before; with the copy area the panel grows downward, the amounts keep their place. The existing role=status region announces the result or the message, also after a change of rounding; CopyResult lies outside it so that copying does not read the result aloud again.

### ResultRow

Row with the label on the left (16px, result_muted) and the amount on the right (18px/600, result_fg, tabular-nums, white-space nowrap); padding 12px 0, 1px result_line between the rows; when space is tight, the amount moves below the label, right-aligned.

### Header

On all pages, without background and without navigation: product name 'Trinkgeld-Rechner' in heading_font 700. On the calculator page it is the h1 (size_h1) and not a link; on the legal pages a link to '/' (20px, fg, underlined on hover, click height 44px).

### Footer

On all pages at the bottom edge of the window or after the content; 1px border line at the top, padding 24px 0. Links 'Impressum' (target '/impressum') and 'Datenschutz' (target '/datenschutz'), 14px, accent, underlined, click height 44px, gap 24px; hover accent_hover, active accent_active, current page with aria-current=page in fg; focus as Button Secondary. No name and no copyright as long as no operator details are available.

### LegalSection

h2 (20px/700) with 32px spacing before it, text 16px/1.5 in fg, links accent underlined. Details as dl: term 14px/600 muted, value 16px fg; from 768px two columns 200px + 1fr, below that stacked; row gap 12px. Long addresses and URLs wrap.

### PendingMarker

Marks missing mandatory details with the wording 'vom Betreiber noch zu liefern': inline, bg pending_bg, text pending_fg, 14px/600, padding 4px 8px, radius sm, wrapping allowed. Not a control.

## Layout Principles

- Calculator container max. 960px (--width-calculator), legal pages max. 720px (--width-legal), each centered; page margin 16px below 768px, otherwise 32px. The layout's main area provides the page margin and the spacing above and below the content; pages set no outer spacing of their own.
- One breakpoint at 768px: below it everything in a single column, above it inputs and result side by side. No horizontal scrolling from 320px width; grid columns with minmax(0, 1fr).
- Spacing: 24px between the fields and before the RoundingChoice, 8px between its options, 24px above and below the ResetFooter's divider, 16px between the 'Gesamt' row and the copy area, 24px between card and result area, 32px between page header and content, 48px before the footer.
- Amounts look the same everywhere, including in the copied text, in German format with a period as thousands separator, exactly two decimal places, a non-breaking space and the euro sign: 1.234,50 €. This also applies to amounts rounded to whole euros: 37,00 €. Percentages with a space: 10 %. Dates on legal pages: 30. Dezember 2026.
- The tab order follows the reading direction: amount, tip, people, rounding choice (one tab stop), 'Zurücksetzen', 'Ergebnis kopieren' (only with a valid result), footer links. Focus is always visible, on the dark result area in result_fg.
- Never show errors, selection and copy message by color alone: errors and copy message with icon and text, selection with a filled dot. Text contrast at least 4.5:1, borders of fields, options and buttons at least 3:1.
- Fonts as local files, icons as inline SVG; no third-party hosts. No inline scripts.
- Only color transitions up to 120ms, none with prefers-reduced-motion. Light color scheme only. Page changes without transition animation.
- On a page change via an internal link, the new page starts at the top.
- Remembered values are already in the fields at the first visible paint: no flash of the default values, no message about restoring.
- No consent banner: only tip percentage, number of people and rounding choice are remembered, only after a change and only in the browser; the amount is never stored, third-party services are not integrated. The hint in the ResetFooter and the privacy policy provide information about this.
- The clipboard is only written, never read, and only after 'Ergebnis kopieren' is triggered.
- Interface texts are German and phrased neutrally, without 'Du' or 'Sie'. The remembered details have the same names everywhere: 'Trinkgeld-Prozent', 'Personenzahl', 'Aufrunden-Auswahl'. The results have the same names in the display and in the copied text: 'Pro Person', 'Trinkgeld', 'Gesamt'.

## Screens

### Home (/)

Layout: From 768px two columns: input card 1fr and result area 1fr, aligned to the top, 24px gap; below that a single column with page header, input card including rounding choice and ResetFooter, result including copy area, footer.

- Result area: ResultPanel with 'Pro Person' as the largest number, below it Trinkgeld and Gesamt; updates on every input, every change of rounding and on reset
- Copy area (NEW): CopyResult at the end of the result area with Button OnResult 'Ergebnis kopieren' and CopyStatus next to it; only with a valid result
- Input card: Card with h2 'Eingaben', three NumberField, RoundingChoice and ResetFooter; the primary action is typing in the amount, there is no calculate button
- Field 'Betrag in Euro': always empty on opening, unit €, hint 'Mit Komma oder Punkt, z. B. 19,99'
- Field 'Trinkgeld in Prozent': remembered value, otherwise 10, unit %, hint '0 bis 100'
- Field 'Anzahl Personen': remembered value, otherwise 1, hint NEW 'Ganze Zahl von 1 bis 500'
- Choice 'Betrag pro Person': RoundingChoice with 'Genau', 'Auf 10 Cent aufrunden' and 'Auf ganze Euro aufrunden'; remembered choice, otherwise 'Genau'
- Card footer: ResetFooter as the last element of the card with a permanently visible storage hint and Secondary Button 'Zurücksetzen'
- Page header: h1 'Trinkgeld-Rechner' and one line in muted 'Trinkgeld, Gesamtbetrag und Anteil pro Person auf einen Blick.'
- Footer: links Impressum and Datenschutz

States: Loading: not applicable, everything runs locally. First visit: default values 10, 1, 'Genau', neutral message in the result area, no errors, no amounts, no copy button. Return visit: remembered values set, amount empty, otherwise as first visit; unusable stored values silently appear as the default value. Valid result: three amounts and copy button without a message. Copied: 'Kopiert' for 2 seconds. Copying failed or clipboard not available: 'Kopieren nicht möglich'. After 'Zurücksetzen': as first visit, focus stays on the button. Error: FieldError at the affected field, the result area shows only the message to check the inputs, without a copy button; rounding choice and 'Zurücksetzen' remain operable. Blocked or full storage: no message, same presentation. Unknown addresses show this page without an error message.

### Legal Notice (/impressum)

Layout: One column, max. 720px; details from 768px with term and value side by side, below that stacked. Unchanged.

- Operator details: h1 'Impressum', LegalSection with name or company, address, phone, email and business purpose, currently each with PendingMarker
- Disclosure under § 25 MedienG: LegalSection with media owner, address and business purpose, missing values with PendingMarker
- Further details such as legal form, VAT ID number, commercial register, supervisory authority, chamber and basic editorial direction: show only if values are available, otherwise omit without marking
- Way back: Secondary Button 'Zum Rechner' after the content
- Header with link to the calculator and Footer

States: Loading and error: not applicable, static content. Missing mandatory details: PendingMarker in place of the value.

### Privacy Policy (/datenschutz)

Layout: One column, max. 720px; details from 768px with term and value side by side, below that stacked. Unchanged.

- Summary: h1 'Datenschutzerklärung' and a paragraph on accent_soft (radius md, padding 16px): tip percentage, number of people and rounding choice are remembered in the browser so that they are there again the next time it is opened, until reset or deletion of the browser data; the amount is not stored; all values stay in the browser and are not transmitted to the operator
- Controller: LegalSection with name, address, email and phone, currently with PendingMarker
- Hosting and server logs: LegalSection with processed data, purpose, legal basis Art. 6(1)(f) GDPR and retention period; unknown retention period with PendingMarker
- Recipients and third countries: LegalSection with hosting provider and transfers to third countries, missing details with PendingMarker
- Cookies and browser storage: LegalSection with dl on stored details (the three values, in localStorage), purpose, retention period, way to delete ('Zurücksetzen' on the calculator page or deletion of the browser data) and basis (§ 165 Abs. 3 TKG 2021, therefore without consent); after that a paragraph stating that the amount is not stored, the values stay in the browser and are not transmitted to the operator, and no cookies or third-party services are used
- Rights and complaint: LegalSection with access, rectification, erasure, restriction, data portability and objection as well as the right to lodge a complaint with the Austrian data protection authority
- Way back: Secondary Button 'Zum Rechner', plus Header and Footer

States: Loading and error: not applicable, static content. Missing mandatory details: PendingMarker in place of the value.
