# BillPro · Graphite design system

> Describes the first Expo prototype, kept for reference only. The app now follows [the design system](../DESIGN.md) and [the brand guide](BRAND.md).

Version 1.0 · Mobile product design and engineering handoff

## Product decisions

BillPro helps a household estimate a utility bill, understand individual charges, and compare an estimate with the actual bill. A calculation starts from either utility card. Account numbers are optional. The app never collects a payment.

Graphite is the single visual system across the dashboard, forms, reports and drawer. The utility sparklines carry forward the strongest idea from Mint. The dashboard separates three quantities by label, unit and location.

| Surface | Quantity | Behavior |
| --- | --- | --- |
| Charcoal summary | Estimated cost in Sri Lankan rupees | Up to six recorded months. Tap to open the latest period. |
| Electricity | Consumption in kWh | Amber sparkline over the latest six electricity records. Tap to calculate. |
| Water | Consumption in m³ | Blue sparkline over the latest six water records. Tap to calculate. |
| Cost breakdown | Estimated cost per meter | Tap a row for charges, trend and actual bill comparison. |

### Chart contract

Each sparkline has its own vertical scale. Do not compare heights across different meters. Samples are ordered by bill month. Missing observations are skipped. A single observation produces a level line and an empty meter shows an empty state. The latest utility card label identifies the month of that meter's last entry.

The summary compares the two latest recorded periods only when both contain both utilities and the previous total is positive. A partial period gets a visible Partial label in place of the percentage. The summary line still includes partial totals. Consult History for values behind the charts. The cost delta measures the change in estimated spending, not the accuracy of the calculation.

## Screen map

| Destination | Entry and primary action |
| --- | --- |
| Home | Select a property, start a calculation or inspect spending. |
| Drawer | Use the hamburger on a primary tab. Switch properties, navigate or close with the backdrop, close button or Android Back. |
| Calculator | Choose utility and month. Enter readings or units. Electricity also accepts a day count. |
| Estimate | Review usage, variable charge and fixed or service charge. Confirm before replacing an existing month. |
| Monthly summary | Tap the total card or Details. Add a missing utility or open a saved bill. |
| Bill details | Inspect a saved estimate, compare with an earlier reading and enter the actual amount. |
| Actual bill | Show actual minus estimate while typing. Save to the original meter and month. |
| History | Filter by utility. Newest period first. Open a record or export the property's report. |
| Reminders | Configure a monthly day and local time for both meters at the current property. |
| Settings | Manage meters, preferences, data, Pro and information pages. |
| Switch home | Change the entire active property context. Return to Home after switching. |
| Properties | Choose the property to edit or create a new one. |
| Add property / Edit property | Set a display name, type and two optional account numbers. Save and switch. |
| Export PDF | Preview all history or the latest month, then open system printing. |
| BillPro Pro | Explain one-time access, multiple properties and reports. Features are available for testing. |
| Language | Preview English, Sinhala and Tamil labels. Full localization is pending. |
| Privacy & storage | Explain local storage and provide a shortcut to edit account numbers. |
| Rates & sources | Identify the example tariff state and link to PUCSL and NWSDB. |
| About BillPro | Show independence, estimate and no-payment notices. |

## Layout and component specification

Use React Native logical units. The web preview caps the content column at 500. The native root respects safe areas. Pages scroll vertically with 18 horizontal padding, a 16 gap between sections and 30 bottom padding. The main header is 62 tall. The bottom navigation is reserved for the four primary tabs. Child routes replace the hamburger with a back arrow.

| Component | Specification |
| --- | --- |
| Summary | Graphite surface, 18 radius, 18 padding, 32 semibold total, 58 high chart |
| Utility cards | Equal-width columns, 12 gap, 13 padding, 16 radius, 43 high charts |
| Group | White surface, 1 border, 16 radius, inset separators, no elevation |
| Row | 51 minimum height, 14 horizontal padding, 19 icon, trailing chevron or check |
| Primary action | 49 height, 11 radius, 15 semibold, white text on graphite |
| Text input | 48 height, 10 radius, 16 medium text, visible 13 label |
| Segment control | 4 inset, 12 outer radius, white active surface and 13 semibold label |
| Drawer | Left aligned, 81% width up to 340, 22 outer corner radius, blur intensity 45 plus 32% dark overlay |

Use the shared exports in Home.js for typography, grouped rows, cards, buttons, tabs, icons and navigation. Keep all chart math in the data flow. See BRAND.md for visual tokens and writing conventions.

## Interaction and data rules

- Resolve all records from the active property before filtering. A record is unique by property, utility and bill month.
- Keep account identifiers as strings to preserve leading zeros. Allow users to leave them blank or clear them. Mask identifiers in settings and omit them from reports.
- Reject negative consumption, blank readings and invalid numeric strings. Allow zero. Display the charge split before saving. Corrections keep an existing actual amount.
- Keep saved data separate from unsaved form state. Switching utilities reinitializes the calculator. Switching properties returns to Home.
- An empty home must support a first reading without setup. A missing utility must have a direct entry point.
- Keep Pro out of the calculation flow. Do not ask for login or payment details.

## Accessibility and release review

Give icon-only controls meaningful names. Preserve utility names and units alongside color. Avoid putting required values solely into charts. Test screen-reader order, drawer focus containment, large text, narrow devices and both native keyboards before release. Expand compact touch areas to at least 44 logical units during accessibility review. Validate Sinhala and Tamil text with native speakers and script-appropriate fonts.

This specification describes the working prototype. Production gates and platform limitations are in README.md.
