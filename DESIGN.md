---
name: BillPro
description: Maroon edition. Big numbers, flat colour, quiet motion.
colors:
  maroon: "#7A1030"
  maroon-tint: "#F8E9ED"
  ink: "#17181B"
  canvas: "#F3F4F6"
  surface: "#FFFFFF"
  border: "#E3E4E8"
  field-border: "#858A94"
  secondary: "#666B74"
  on-maroon-secondary: "#EFCFD8"
  chart-quiet: "#B5788A"
  amber: "#E1991B"
  amber-tint: "#FFF0CC"
  amber-ink: "#8F5200"
  water: "#2464CF"
  water-tint: "#E3EFFF"
  mint: "#5CE3AD"
  peach: "#FFBD97"
  evergreen: "#097651"
  error: "#B3261E"
typography:
  amount:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  amount-md:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.04em"
  number:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "Geist Variable, Noto Serif Sinhala Variable, Noto Serif Tamil Variable, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Geist Variable, Noto Serif Sinhala Variable, Noto Serif Tamil Variable, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Geist Variable, Noto Serif Sinhala Variable, Noto Serif Tamil Variable, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Geist Variable, Noto Serif Sinhala Variable, Noto Serif Tamil Variable, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  control: "12px"
  card: "22px"
  sheet: "24px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.maroon}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: "56px"
  header:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    height: "64px"
  utility-electricity:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.card}"
    padding: "18px"
  utility-water:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.card}"
    padding: "18px"
  bottom-bar:
    backgroundColor: "{colors.maroon}"
    textColor: "{colors.on-maroon-secondary}"
    rounded: "{rounded.sheet}"
    height: "72px"
  bottom-bar-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.control}"
    width: "56px"
    height: "32px"
  reading-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.amount-md}"
    rounded: "{rounded.control}"
    height: "64px"
---

# Design System: BillPro

Updated 2 January 2027 from the built app. The values at the top of this file are the source for `src/tokens.css`, and a test fails when the colours differ.

The [brand guide](brand-kits/BRAND.md) covers the name, mark, voice and number formats.

## Overview

**Creative North Star: "The Meter Face"**

You can read a meter from a metre away because it shows one number. BillPro works the same way: each screen has one large number in Geist Mono, and everything around it stays plain.

The bold look comes from size, weight and deep colour. Colours are flat. Cards have soft shadows, so they look like objects. The card on Home has one drawing of its own. Nothing else is decorated.

**Key characteristics**

- One dominant number per screen
- A white header on every page
- One maroon card on Home, then white cards on a light grey page
- Motion explains where things went, then stops

**What changed from the first brand kit**

| First kit | Now | Why |
|---|---|---|
| Inter | Geist, Geist Mono, Noto Serif Sinhala | Owner's choice |
| 32–33 px total | 56 px total | Bold direction |
| White utility cards with sparklines | White buttons on the maroon card, and the amounts below the chart | Bold direction |
| Hamburger drawer with blur | Drawer without blur, on every page, dragged by finger | Owner asked for it. Blur is slow in a WebView. |
| Total card with six bars | Picture card, then a white card with a usage line chart | Owner asked for the look of a modern account app |
| Amber text `#B66A00` | `#8F5200` | The old pair was 3.7:1, below the 4.5:1 minimum |
| Input outline `#E3E4E8` | `#858A94` | The old outline was 1.3:1, hard to see in sunlight |
| Plain white tab bar | Floating maroon bar with a sliding marker and animated icons | Owner asked for a richer bar |
| Graphite, amber and blue | Flat maroon, with blue kept for water in charts and badges | Owner asked for a maroon theme without shading |
| Flat cards | Flat colour with soft shadows | Owner asked for a richer look, without shading |
| 49 px buttons | 56 px | One-handed use at the meter |

## Colors

Near-black and near-white carry the app. Colour names a utility or a direction of change.

### Primary

- **Maroon** (#7A1030): the one brand colour. Splash, total card, calculator header, primary buttons, bottom bar, links, focus outlines, and electricity in charts and badges. White text on it is 10.8:1.

### Secondary

- **Amber** (#E1991B): warnings near a limit, the dot on the bell, and the "Estimate" tag on a shared card. Never with white text.
- **Blue** (#2464CF): water in charts and badges only, so the two utilities are easy to tell apart.

### Tertiary

- **Mint** (#5CE3AD): a decrease, on maroon only.
- **Peach** (#FFBD97): an increase, on maroon only.
- **Evergreen** (#097651): "Paid" in History, on white only.
- **Error** (#B3261E): invalid input, messages that something failed, and delete buttons. A high bill is not an error.

### Neutral

- **Canvas** (#F3F4F6), **Surface** (#FFFFFF), **Ink** (#17181B), **Secondary** (#666B74)
- **Border** (#E3E4E8): dividers and card outlines. **Field border** (#858A94): inputs.
- **Maroon tint** (#F8E9ED) and **Water tint**: small utility badges, and the chosen utility below the chart. **Amber tint / ink**: the warning near a limit.

### Named Rules

**The One Maroon Rule.** Everything that belongs to BillPro is the same flat maroon. Blue appears only where water must stand apart from electricity, and always with its name or icon.

**The Word Too Rule.** Every colour signal also has a word, icon or sign: "▲ Rs. 320 more", not just peach.

## Typography

**Interface:** Geist. **Numbers:** Geist Mono. **Sinhala:** Noto Serif Sinhala. **Tamil:** Noto Serif Tamil, which matches the Sinhala. Neither Geist nor the Sinhala font contains Tamil.

All four are open source (OFL 1.1) and bundled, so the app never loads a font from the internet.

### Hierarchy

- **Amount** (Geist Mono 700, 56 px): the screen's main number
- **Amount medium** (Geist Mono 700, 24 px): medium amounts, and 16 px below the chart. Reading inputs use 28 px.
- **Number** (Geist Mono 600, 16 px): rows, tables, dates
- **Title** (Geist 700, 20 px): in the header. On a small screen it stops growing at 8% of the width, because the header stays in view.
- **Heading** (Geist 700, 18 px): sections
- **Body** (Geist 500, 16 px): text and buttons
- **Label** (Geist 600, 14 px): field labels, hints, tabs. Nothing goes smaller than 12 px.

### Named Rules

**The Mono Number Rule.** Every digit the user reads as data is Geist Mono: money, units, days, months, readings. Digits inside a sentence stay in the sentence's font.

**The Small Rs. Rule.** In large amounts, "Rs." is Geist 600 at 20 px on the same baseline, and smaller in medium amounts. The digits stand out.

**The Tight Comma Rule.** In large amounts the comma is pulled in, because in Geist Mono it is as wide as a digit and splits the number in two.

**The Sinhala Room Rule.** Sinhala and Tamil use line height 1.6 and zero letter spacing. Titles drop to weight 700 and may wrap to two lines. Never cut text off with "…".

**The Unit Stays Latin Rule.** Keep `kWh` and `m³` in Geist Mono in every language. Noto Serif Sinhala has no `³`.

If an amount does not fit, step it down from 56 to 44 to 36 px. Never wrap or shorten money.

## Layout

- Design width 390 px. Must work from 320 px. Content is capped at 500 px and centred.
- 18 px side padding, 12 px between cards, 28 px between sections.
- Draw edge to edge, and pad for the status bar, gesture bar and keyboard.
- The main action sits at the bottom, within thumb reach, above the bottom bar, or above the keyboard when it is open.
- Four tabs in a floating bottom bar: **Home, History, Reminders, Settings**. With more than one account, the account selector is on the total card of Home, in the header of History, and at the top of a calculator, where it lists only accounts that fit. Every page has a menu button for the sidebar: on the left of a main page, and on the right of an inner page, where Back is on the left.
- Scrolling content ends 24 px above the bar, so the bar never covers the last row.

### Screens

| Screen | Main number | Main action |
|---|---|---|
| Home | The chosen month's total | White buttons to add a reading |
| Calculator | The estimate, updating as you type | Save reading |
| Bill details | That bill's estimate | Enter the actual bill and the amount paid |
| History | What is left to pay for the account | Open a bill, or save all as a PDF |
| Reminders | Day of the month | The switch that turns it on |
| Settings | None | Language, news and reports switches, then a list with Accounts, About, Privacy and Terms |
| Accounts | None | Add an account. Tap one to change its details or delete it. |
| About, Privacy, Terms | None | None |

**First run:** One screen asks for the language: English, සිංහල or தமிழ், each in its own script, with the phone's language preselected if it is one of the three. Home then opens with the total reading "Rs. 0" and "Add your first reading". There are no welcome slides. The language can be changed in Settings.

## Elevation & Depth

White cards on a light grey page, with soft shadows in three strengths:

- **Lift** (`--lift`): white cards, rows, primary buttons
- **Float** (`--float`): the total card, the bottom bar and notices
- **Over the page:** the bottom sheet `0 -8px 32px rgba(21, 23, 25, 0.16)` and the sidebar `8px 0 32px rgba(21, 23, 25, 0.16)`, over a 40% dark backdrop

**The Flat Colour Rule.** Cards, buttons and bars are one solid colour. No shading, glow or coloured light. The only fades are the fill under the chart line, the edge of the drawing on the total card, and the page behind the bottom bar.

The page fades out behind the bottom bar, so rows do not show around it.

## Shapes

- 22 px cards, 12 px buttons and inputs, 24 px on the bottom bar and the top of sheets
- No pills, except the switch control
- Lucide icons, 2 px stroke, 24 px, always with a text label. Only the menu, Back and close buttons may stand alone, and each has a name for screen readers.
- Icons are always outlined, including the selected tab. Filling a Lucide icon spoils its shape.

## Components

### Header

White on every page, 64 px tall, up behind the status bar. It stays at the top while the page scrolls. It holds the menu or Back button, the title, and on the right the menu button of an inner page or the account selector of History. Home has the logo with a greeting for the time of day, and a bell that opens Reminders with an amber dot when a reading is due.

### Total card

Flat maroon. Behind the text is BillPro's own line drawing of a pylon, wires and water, in white at 16%. It fades out to the left so the text stays clear. It must never look like a utility's logo or artwork.

From the top: the account with "Add account" on the right, the name on the bill and account numbers when they were added, the month with "Bill details" on the right, the amount at 56 px, the change from the month before in words (mint with ▼ for a decrease, peach with ▲ for an increase), and what is left to pay, or "Paid". If one utility is missing for the month, it says "Electricity only" or "Water only". The change is left out when the two months do not have the same utilities. At the bottom are white buttons, Electricity and Water, that add a reading. An account with one utility has only its own button. Each grows into the maroon header of its calculator. Tapping anywhere else opens the bill, or History when the month has both utilities.

With one account, its name opens Accounts. With more, it is the account selector. Its icon is a house for both utilities, a bolt for electricity or a drop for water. There is no payment button, because the app cannot take payments. Reminders uses the same card for the day, and History for what is left to pay, without the drawing.

### Monthly usage

A white card. Under the title is the chosen month with a tinted label that gives its usage. The line chart shows the units of one utility for the six months up to the newest bill. The line is maroon for electricity and blue for water, 3 px, smooth but never past a point, with a weak fill, a white ring at each month, and thin grid lines both ways. The scale on the left uses round numbers around the values. It does not start at zero, so its numbers must always show. A month with no bill has no ring, and the line continues to the next one. With one bill there is only a dot, and a short text asks for another month.

Tapping a month or sliding along the chart chooses it. Its ring fills, and the label, the total card and the two amounts below the chart all show that month. Those two amounts are buttons that choose electricity or water for the chart. An account with one utility does not have them. After 300 ms the line draws from the left in 1.2 s, slow at both ends, and each ring appears as the line reaches it. It draws again, after 100 ms, when the utility changes. Screen readers hear each month and its units.

### Bottom bar

A solid maroon bar floating above the page: 72 px tall, 12 px from the sides and from the gesture area, 24 px corners.

| Tab | Lucide icon | When selected |
|---|---|---|
| Home | `house` | The house lifts 2 px and settles |
| History | `history` | The clock hands make one sweep |
| Reminders | `bell` | The bell swings once, 12° each way |
| Settings | `sliders-horizontal` | The sliders move 3 px and return |

- **Selected:** a white 56 × 32 px block behind the icon, a maroon outlined icon, and a white label in weight 700.
- **Not selected:** outlined icon and label in `#EFCFD8`.
- **Labels** always show, at 12 px or larger. At large text sizes they wrap and the bar grows. Ask translators for the shortest natural word.
- **Touch area:** the full quarter of the bar, 72 px tall.
- **Badge:** an 8 px mint dot with a 2 px maroon ring on Reminders when this month's reading is due. The screen reader says "reading due".
- **On every page,** including inner ones, where the tab the user came from stays selected. Hidden only while the keyboard is open and on the first-launch language choice.
- Tapping the selected tab scrolls to the top.

### Switch

For on and off in Settings. 52 × 32 px, maroon with a white knob to the right when on, white with a grey border and knob when off. The whole row is the button, with a name and one line that says what it does. At large text the switch drops below the words.

When it cannot be turned on, one line in the error colour below says why and what to do.

### Notice

For a push message that arrives while the app is open. A maroon card at the top, 22 px corners, with the title, text, a close button, and Open when the message has a link. It stays until closed.

### Block watch

A horizontal bar on the electricity calculator and bill details, split at the real block limits for the billing days entered. A marker shows the current units. The sentence above it says what matters:

> **8 units left** before your bill jumps by about Rs. 630

Within the last 10% before a limit, the strip turns amber tint with amber ink and adds a warning icon. After the limit it states the fact without blame: "You passed 60 units. Lower rates no longer apply."

The figures come from the tariff engine, never from fixed text.

### Reading input

64 px tall, Geist Mono 28 px, numeric keypad. The previous reading is filled in. Errors appear below the field as soon as it loses focus: "Current reading is lower than the previous one (12,460)."

### Buttons

- **Primary:** maroon, white text, 56 px, full width. One per screen.
- **Secondary:** white with a field border.
- **Delete:** the secondary button with error-colour text, then a solid error button to confirm.
- **Pressed:** scales to 0.98. Form buttons are never disabled: pressing one too early shows what is missing. Share buttons wait until the picture is ready.
- **Focus:** 3 px maroon outline with a 2 px gap. On maroon, the outline is white.

### Payment

On bill details, below the actual bill. A maroon tint strip says what is left to pay, or "Paid" with a check. Below it are the amount paid, Save payment, and "Mark as paid in full" while something is left. The note says it is the user's own record and that BillPro does not take payments. In History, a row says "Paid" in Evergreen or how much is left.

### Selectors

Every selector (language, account, month, dates, reminder day) is a themed field that opens the bottom sheet. Never use the default Android or browser popup. Options are at least 48 px tall. The selected one has a check mark and weight 700. On Home and History the account selector is a small field with an icon in place of its label, which screen readers still say. Each account in the list says which utilities it has. Long Sinhala and Tamil options wrap.

### Sidebar

On every page. Its top is the same size as the header, with the logo in the same place as on Home, so the two line up as it slides in. Below are Home, History, Reminders and Settings, then Accounts, About, Privacy and Terms. The page on screen is marked. From an inner page, a link takes that page's place, so Back leads to the tab.

Opens by the menu button or a drag that starts just inside the left edge, because Android uses the edge itself for Back. It follows the finger, can be reversed mid-way, and settles open or closed by distance and speed: a flick decides, otherwise the nearer side. The drag starts within 72 px of the left side, except on the chart, which has its own. Closes by drag, backdrop, button or Android Back.

### Share card

A maroon picture of one bill: month, utility, units, breakdown and total. The actual bill is a second total, if it was entered. It always says "Estimate", shows the tariff date, and says it is not an official bill or a request for payment. It never carries a name, address, account number or payment. 1080 px wide, as tall as its content, and a long amount steps down in size.

Bill details opens it as a preview in a bottom sheet, with WhatsApp first and "More apps" for Android's share menu. Without WhatsApp, both open the share menu.

### PDF

The history as a table on A4: month, utility, units, days, estimate, actual bill and amount paid. It has the account's own name when there is more than one, never its number, and says the amounts are estimates. The headings repeat on each page, and a row never splits across pages. Android's own print screen makes the file, so Sinhala and Tamil letters keep their shape.

### Bottom sheet

For selectors, the share preview, adding or editing an account, and confirming a replacement or deletion. Closes by button, backdrop, swipe or Android Back.

## Motion

Motion shows where something came from or went. It is never decoration, and nobody waits for it.

### Tokens

| Token | Value | Use |
|---|---|---|
| `--t-press` | 100 ms | Press, toggles |
| `--t-fast` | 160 ms | Tabs, fades |
| `--t-move` | 240 ms | Screens, sheets |
| `--t-icon` | 320 ms | Bottom bar icons, once per selection |
| `--t-open` | 420 ms | App opening only |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | Everything entering |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Everything leaving |

No bounce, parallax, particles or looping. Only the bottom bar icons may turn, and only once.

### App opening: the splash becomes the total card

1. **System splash.** `#7A1030` background with the receipt mark from the brand kit in the centre. No text, tagline or spinner.
2. **Handover, 0 ms.** The app's first frame is the same maroon screen with the mark in the same place and size, so the switch is invisible.
3. **Close to card, 0–420 ms.** The maroon screen contracts into the total card on Home. The mark fades in the first 120 ms.
4. **Number in, 240–480 ms.** The amount fades in and rises 8 px. It does not count up. The chart line draws from 600 ms, after the opening.
5. **Buttons in, 280–480 ms.** Electricity, then Water 40 ms later, fade in and rise 8 px. The rest of Home is already in place.
6. **Bar in, 280–480 ms.** The bottom bar rises 16 px and fades in.

The whole sequence ends within 480 ms of the app being ready.

Rules:

- No minimum splash time. The splash leaves as soon as fonts and saved data are loaded.
- Home accepts taps from the handover. A tap jumps to the finished state.
- It plays on a cold start only, not when returning to the app.
- Opening from a reminder goes straight to the calculator with a 160 ms fade.
- If loading fails, the splash still leaves and Home shows the error. It must never get stuck.

Android notes:

- On Android 12 and newer the system always shows its own splash. Style it with the brand kit's background and splash icon, and do not add a second one. The mark must fit the centre circle, two thirds of the icon's width. The kit's file already does.
- `MainActivity` keeps the system splash until the matching web frame has painted, for 4 seconds at most. No splash plugin is needed.
- Android 12 may skip the splash icon from some launchers. The maroon background still makes the handover clean.

### Between screens

| Change | Motion |
|---|---|
| Open a screen | New screen fades in and moves 24 px from the right, 240 ms |
| Go back | The reverse, 160 ms |
| Switch tab | The new page fades in, 160 ms. In the bar, the white block slides to the new tab in 240 ms while the icon plays its motion once. |
| Open an inner screen | The header and bottom bar stay still |
| Choose a month | Its ring fills, 160 ms. The amounts change at once. |
| Open the sidebar | Follows the finger. By button, slides in 240 ms and out 160 ms. |
| Open a sheet | Rises from the bottom 240 ms, leaves in 160 ms |
| Add a reading | The button's colour expands into the calculator header, 240 ms |
| Estimate changes while typing | Instant. Digits never roll. |
| Block watch marker | Slides to its new position, 160 ms |
| Amount first seen | Home's total arrives with the opening. On bill details the amount fades in and rises 8 px, 240 ms, once per bill until the app restarts. |
| Reading saved | The button shows a check for 600 ms, then returns to Home |

### Reduced motion

When the phone asks for less motion, every movement becomes a 120 ms fade, including the app opening. Bar icons change state without moving.

### Building it

Use CSS and the browser's View Transitions. No animation library. Where View Transitions are missing, screens change instantly. Animate `transform` and `opacity`, plus `clip-path` for the opening and the chart line. Use the standard Lucide icons in the bar and move them or their parts with CSS, with no Lottie files.

## Do's and Don'ts

### Do

- **Do** give each screen one main number.
- **Do** put white text on maroon and maroon text on white.
- **Do** write "estimate" next to every calculated amount, and show the tariff date within one tap.
- **Do** keep touch targets at 48 px or larger.
- **Do** test every screen in Sinhala at 320 px wide and 200% text size.

### Don't

- **Don't** use glass, glow, blur or shading. The Flat Colour Rule lists the only three fades.
- **Don't** put white text on amber. It is 2.4:1.
- **Don't** use red for a high bill.
- **Don't** hold the splash to show the brand.
- **Don't** count numbers up or roll digits. People read them as live values.
- **Don't** add a fifth tab or a raised centre button. The buttons on the total card already start a reading.
- **Don't** use any utility or government logo, seal or artwork, or a button that looks like it pays a bill.
