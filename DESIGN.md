# Design — Project Identity

> This document is project-long-lived. Tokens are not changed without
> the Architect's approval. Developers MUST use these tokens
> instead of improvising their own colors/spacings.

## Style Direction

Calm digital receipt: a cool light background, a white input card and a deep green result panel in which the amount per person is the largest number on the page; matter-of-fact, friendly, without decoration. The new rounding choice fits into the input card as a calm list of options.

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

The calculator has no button because it calculates live. Only the secondary variant is used, as the link 'Zum Rechner' (target '/') on the legal pages. Dimensions: min-height 44px, padding 12px 24px, radius md, 16px/600. Secondary: bg surface, text accent, border 1px border_input; hover bg accent_soft; active bg accent_soft, border and text accent_active; focus outline 3px focus, offset 2px; disabled opacity 0.6, cursor not-allowed. Primary (defined for later): bg accent, text on_accent; hover accent_hover; active accent_active; focus and disabled as for secondary.

### Card

bg surface, border 1px border, radius lg, padding 32px (below 768px: 24px, below 360px: 16px), no shadow.

### NumberField

From top to bottom: label (16px/600, fg, linked via for/id), hint (14px, muted), input, error message; 8px gap between each. Input: type=text, height 52px, full width, padding 0 16px, 18px with tabular-nums, left-aligned, bg surface, border 1px border_input, radius md, autocomplete=off. Unit ('€' or '%') on the right inside the field in muted, aria-hidden, with 48px padding on the right so that text never covers it; people field without a unit. inputmode=decimal for amount and tip, numeric for people. States: hover border fg; focus border accent plus outline 3px focus with offset 2px; error border 2px error, bg error_soft, aria-invalid=true, on focus the red border stays and the outline is added. aria-describedby points to the hint and, if present, the error message. No placeholder text as a substitute for the label.

### RoundingChoice

NEW. Single choice in the input card as a fieldset with the legend 'Betrag pro Person' (16px/600, fg, like a NumberField label) and native input type=radio with a shared name. fieldset without border, margin and padding 0, min-width 0; 8px between the legend and the first option. Three RadioOption always stacked vertically, 8px gap, full width, in this order: 'Genau' (preselected), 'Auf 10 Cent aufrunden', 'Auf ganze Euro aufrunden'. No hint text, no error state, never disabled, not even with empty or invalid inputs. Native keyboard behavior: Tab leads to the active option, arrow keys switch and take effect immediately. A change updates the ResultPanel immediately and leaves the inputs unchanged.

### RadioOption

NEW. The entire row is the label and clickable: min-height 44px, padding 8px 16px, flex, vertically centered, 12px between dot and text, radius md, bg surface, border 1px border_input, text 16px/400 in fg, wrapping allowed, cursor pointer. Dot: native radio 20px, margin 0, flex-shrink 0, accent-color accent. States: hover border fg; active bg accent_soft; selected bg accent_soft, border 1px accent and additionally inset box-shadow 1px accent (looks 2px thick without shifting), text stays 400 so that nothing rewraps; focus outline 3px focus, offset 2px around the entire row via :has(input:focus-visible), the radio's own outline is dropped only where :has is supported. The filled dot shows the selection even without color; forced-colors keeps the native rendering.

### FieldError

Directly below the input, 14px/600 in error, preceded by a 16px exclamation mark in a circle as inline SVG (aria-hidden). Wrapping allowed, pushes the following fields down and never overlaps. Appears only once the user has typed in this field. Texts: amount 'Bitte einen Betrag über 0 bis 1.000.000 € eingeben, ohne Tausenderpunkte und mit höchstens zwei Nachkommastellen, z. B. 19,99.'; tip 'Bitte einen Wert von 0 bis 100 % eingeben, mit höchstens zwei Nachkommastellen, z. B. 12,5.'; people 'Bitte eine ganze Zahl von 1 bis 100 eingeben.'

### ResultPanel

bg result_bg, text result_fg, radius lg, padding as for Card. Heading h2 'Ergebnis' (20px/700). Below it 'Pro Person' (16px, result_muted) and the amount in heading_font 700 at size_result, on a single line. Then a divider 1px dashed result_line as on a receipt, then two ResultRow: 'Trinkgeld' and 'Gesamt'. Marked up as dl/dt/dd. All three amounts follow the RoundingChoice and change together, without a counting animation; labels and structure are the same for all three rounding modes. Initial state: instead of all amounts only 'Betrag eingeben, dann erscheint hier das Ergebnis.' (16px, result_muted). Invalid: only 'Kein Ergebnis: Bitte die markierten Eingaben prüfen.' (16px, result_fg). In both states no amounts and no zero values in the DOM. Minimum height 260px in all states so that nothing jumps. A role=status region announces the result or message, also after a change of rounding.

### ResultRow

Row with the label on the left (16px, result_muted) and the amount on the right (18px/600, result_fg, tabular-nums, white-space nowrap); padding 12px 0, 1px result_line between the rows; when space is tight the amount moves below the label, right-aligned.

### Header

On all pages, without background and without navigation: product name 'Trinkgeld-Rechner' in heading_font 700. On the calculator page it is the h1 (size_h1) and not a link; on the legal pages a link to '/' (20px, fg, underlined on hover, click height 44px).

### Footer

On all pages at the bottom edge of the viewport or after the content; line 1px border on top, padding 24px 0. Links 'Impressum' (target '/impressum') and 'Datenschutz' (target '/datenschutz'), 14px, accent, underlined, click height 44px, gap 24px; hover accent_hover, active accent_active, current page with aria-current=page in fg; focus as for Button. No name and no copyright as long as no operator details are available.

### LegalSection

h2 (20px/700) with 32px spacing before it, text 16px/1.5 in fg, links accent underlined. Details as dl: term 14px/600 muted, value 16px fg; from 768px two columns 200px + 1fr, stacked below that; row gap 12px. Long addresses and URLs wrap.

### PendingMarker

Marks missing mandatory details with the wording 'vom Betreiber noch zu liefern': inline, bg pending_bg, text pending_fg, 14px/600, padding 4px 8px, radius sm, wrapping allowed. Not an interactive control.

## Layout Principles

- Calculator container max. 960px (--width-calculator), legal pages max. 720px (--width-legal), each centered; page margin 16px below 768px, otherwise 32px. The layout's main area provides the page margin and the spacing above and below the content; pages set no outer spacing of their own.
- One breakpoint at 768px: below it everything is single-column, above it inputs and result sit side by side. No horizontal scrolling from 320px width; grid columns with minmax(0, 1fr).
- Spacing: 24px between fields and before the RoundingChoice, 8px between its options, 24px between card and result panel, 32px between page header and content, 48px before the footer.
- Amounts are the same everywhere, in German format with a period as the thousands separator, exactly two decimal places, a non-breaking space and the euro sign: 1.234,50 €. This also applies to amounts rounded to whole euros: 37,00 €. Percentages with a space: 10 %. Dates on legal pages: 30. Dezember 2026.
- Tab order follows the reading direction: amount, tip, people, rounding choice (one tab stop), footer links. Focus is always visible.
- Never show errors and selection by color alone: errors with icon and text, selection with a filled dot. Text contrast at least 4.5:1, field and option borders at least 3:1.
- Fonts as local files, icons as inline SVG; no third-party hosts. No inline scripts.
- Only color transitions up to 120ms, none with prefers-reduced-motion. Light color scheme only. Page changes without a transition animation.
- When changing pages via an internal link, the new page starts at the top.
- No consent banner, because the app stores nothing and embeds no third-party services; the rounding choice is not stored either.
- Interface texts are German and worded neutrally, without 'Du' or 'Sie'.

## Screens

### Home (/)

Layout: From 768px two columns: input card 1fr and result panel 1fr, aligned at the top, 24px gap; below that single-column with header, inputs including the rounding choice, result, footer.

- Result panel: ResultPanel with 'Pro Person' as the largest number, tip and total below it; updates on every input and every change of rounding
- Input card: Card with h2 'Eingaben', three NumberField and then the RoundingChoice; the primary action is typing the amount, there is no calculate button
- Field 'Betrag in Euro': empty at the start, unit €, hint 'Mit Komma oder Punkt, z. B. 19,99'
- Field 'Trinkgeld in Prozent': initial value 10, unit %, hint '0 bis 100'
- Field 'Anzahl Personen': initial value 1, hint 'Ganze Zahl von 1 bis 100'
- Choice 'Betrag pro Person': RoundingChoice as the last element of the card with 'Genau' (preselected), 'Auf 10 Cent aufrunden' and 'Auf ganze Euro aufrunden'
- Page header: h1 'Trinkgeld-Rechner' and one line in muted 'Trinkgeld, Gesamtbetrag und Anteil pro Person auf einen Blick.'
- Footer: links Impressum and Datenschutz

States: Loading: not applicable, everything runs locally. Initial state: neutral message in the result panel, 'Genau' selected, no errors, no amounts. Error: FieldError at the affected field, the result panel shows only the message to check the inputs; the rounding choice stays operable and keeps its selection, after the correction the result appears immediately in the selected rounding. Unknown addresses show this page without an error message.

### Legal Notice (/impressum)

Layout: One column, max. 720px; details from 768px with term and value side by side, stacked below that.

- Operator details: h1 'Impressum', LegalSection with name or company, address, phone, email and business purpose, currently each with PendingMarker
- Disclosure under § 25 MedienG: LegalSection with media owner, address and business purpose, missing values with PendingMarker
- Further details such as legal form, VAT ID number, commercial register, supervisory authority, chamber and basic editorial line: show only if values are available, otherwise omit without a marker
- Way back: secondary button 'Zum Rechner' after the content
- Header with link to the calculator and Footer

States: Loading and error: not applicable, static content. Missing mandatory details: PendingMarker in place of the value.

### Privacy Policy (/datenschutz)

Layout: One column, max. 720px; details from 768px with term and value side by side, stacked below that.

- Summary: h1 'Datenschutzerklärung' and a paragraph on an accent_soft surface (radius md, padding 16px): inputs stay in the browser, are not stored and not transmitted
- Controller: LegalSection with name, address, email and phone, currently with PendingMarker
- Hosting and server logs: LegalSection with processed data, purpose, legal basis Art. 6(1)(f) GDPR and retention period; unknown retention period with PendingMarker
- Recipients and third countries: LegalSection with hosting provider and transfers to third countries, missing details with PendingMarker
- Cookies and storage: LegalSection with the statement that the app stores nothing on the device and embeds no third-party services
- Rights and complaint: LegalSection with access, rectification, erasure, restriction, data portability and objection as well as the right to lodge a complaint with the Austrian data protection authority
- Way back: secondary button 'Zum Rechner', plus Header and Footer

States: Loading and error: not applicable, static content. Missing mandatory details: PendingMarker in place of the value.
