# Product

<!-- impeccable:product-schema 1 -->

Updated 2 January 2027. Items marked **(assumed)** come from the brand kit or earlier research, and the owner has not confirmed them.

For progress, see the [roadmap](ROADMAP.md).

## Platform

android

## Stack

Capacitor 9 and React 19 (owner's choice), with TypeScript and Vite. Capacitor 9 needs Node 24 or newer and Android Studio 2026.1.4 or newer.

An earlier Expo prototype, `brand-kits/BillPro-Graphite.html`, is kept for reference. None of its code is used.

## Users

- **Primary:** someone in a Sri Lankan household who wants to know the electricity or water bill before it arrives. They are often at the meter with a phone in one hand.
- **Secondary (assumed):** landlords and people who look after more than one home, meter or account. They are the likeliest buyers of Pro.

## Product Purpose

Turn a meter reading into a clear cost estimate, show how the charge is made up, and keep a monthly history of usage and payments.

Success means people come back every month to enter the next reading, and their estimates match the real bill.

## Positioning

**BillPro tells you how many units you have left before your bill jumps.**

Electricity does not get more expensive gradually. Crossing certain limits reprices earlier units and raises the fixed charge. For a 30-day bill, PUCSL's published formula gives:

| Units | Estimate | With one more unit | Extra cost |
|---|---|---|---|
| 60 | Rs. 630 | Rs. 1,260 | Rs. 630 |
| 90 | Rs. 1,840 | Rs. 2,468 | Rs. 628 |
| 120 | Rs. 3,280 | Rs. 3,824 | Rs. 544 |
| 180 | Rs. 6,420 | Rs. 8,450 | Rs. 2,030 |

A reading in the middle of the month can warn someone in time to act. This feature is called **Block watch**.

## Operating Context

- A reading is taken at the meter, often outdoors, in bright sun, with a poor signal.
- Bills do not always cover 30 days. PUCSL scales the block limits to the number of days, so the same units can cost more or less.
- PUCSL reviews electricity tariffs roughly every quarter. A rate change must reach users quickly.

## Capabilities and Constraints

### Version 1.0, free

1. Electricity estimate from readings or units, with the number of billing days
2. Water estimate from readings or units
3. Charge breakdown: each block, plus the fixed or service charge
4. Block watch for electricity
5. Saved readings, a chart of six months of usage, monthly history, and actual bill against estimate
6. Monthly reminder to read the meter
7. English, Sinhala and Tamil, chosen on first launch and changeable in Settings
8. Works offline, with no sign-up
9. Push notifications for news such as tariff changes
10. Share a bill as a picture card, by WhatsApp or any other app
11. About, Privacy and Terms pages, and links that open the app
12. Payment record: the amount paid for each bill, and what is left for the month and for the whole account
13. Optional account numbers and the name on the bill

### Version 1.0, Pro (one-time purchase)

Both are built and open to everyone until the purchase exists.

- More than one account, for electricity, water or both
- PDF export of history and estimates

Both calculators stay free.

### Not in version 1.0

- Bill payment, utility login or fetching official bills
- Sign-in, cloud sync or our own server
- Business, industrial, hotel or time-of-use tariffs
- Ads
- iOS

### Data rules

- An account takes electricity, water or both. An electricity account never gets a water reading, or the other way round.
- One record per account, utility and bill month. Saving over an existing month asks first.
- Correcting a reading keeps the actual bill and payment already entered.
- What is left to pay is the actual bill, or the estimate when there is none, less the amount paid. It is never below zero, and paying too much for one bill does not lower another.
- Reject blanks, negative use and non-numeric input. Zero use is valid.
- Every saved estimate keeps the tariff version that produced it, so old records do not change when rates do.
- Readings, bills, payments, account names, account numbers and the name on the bill stay on the phone. A shared bill picture never has the account number or a name. The PDF has the account's own name when there is more than one, and no account number. Firebase receives only usage events, crash reports and the token needed for push notifications. Analytics is on by default, with a switch in Settings to turn it off.

### Terminology

- "Estimate", never "your bill" for a calculated amount
- "Account" means one utility account or home in the app. There is no sign-in.
- "Left to pay" is always the user's own record
- Currency: `Rs. 4,850` or `Rs. 950.50`
- Units: `120 kWh` and `15 m³`

### Tariff status

| Utility | Status | Source |
|---|---|---|
| Electricity | Domestic rates effective 11 May 2026. PUCSL's 10 November 2026 decision kept them until the next revision. | [PUCSL decisions](https://www.pucsl.gov.lk/end-user-tariff-decisions/), [PUCSL calculator](https://www.pucsl.gov.lk/calculator/) |
| Water | Domestic rates effective 21 August 2024: Gazette Extraordinary 2398/19, table 02. The only later amendment found, 2461/41 of 7 November 2025, changes Port City alone. Home bills carry VAT, 18%. **Not confirmed:** how bills for other than 30 days are adjusted. | [NWSDB tariff page](https://www.waterboard.lk/current-water-tariff_/), [gazettes](https://documents.gov.lk/) |

### Undecided

- Price of Pro. Earlier revenue estimates assumed Rs. 499.
- Whether taxes appear on domestic bills beyond PUCSL's formula. Check against real bills.
- Whether LECO bills match PUCSL's formula exactly. Check against real LECO bills.
- How NWSDB adjusts blocks and the service charge for other than 30 days. Its [bill calculator](https://ebis.waterboard.lk/DirectPay/#/BillCalculator) would show it, but was not working on 1 January 2027.

## Brand Commitments

- Name: **BillPro**. Store title: **BillPro: Electricity & Water**. The owner keeps this name knowing other Play apps use it.
- Identity: the Maroon edition, with the receipt, bolt and water drop mark. See the [brand guide](brand-kits/BRAND.md).
- Fonts (owner's choice): Geist for English, Geist Mono for numbers, Noto Serif Sinhala for Sinhala.
- Direction (owner's choice): modern and bold, with restrained motion.
- Voice: short and direct. Never imply a debt to BillPro, a payment through it, or a guaranteed saving.
- Never use the logos, seals or emblems of EDL, CEB, LECO, NWSDB, PUCSL or the state.

Required disclosure, in About and in the store listing:

> BillPro is an independent app. It is not affiliated with, endorsed by or representing the Government of Sri Lanka, PUCSL, EDL, CEB, LECO or NWSDB. Results are estimates and may differ from your official bill. You cannot pay bills in this app.

## Evidence on Hand

- Interactive prototype: `brand-kits/BillPro-Graphite.html`. Its rates and history are samples.
- Store listing: `billpro-listing.md`
- There are no users, reviews, ratings or accuracy results yet. Do not invent any.

## Product Principles

1. **Right before beautiful.** People stop trusting BillPro if an estimate misses the real bill.
2. **First estimate before any setup.** Only the language choice comes first: no sign-in, account name or permission prompt.
3. **Warn while it still helps.** Tell people before they cross a limit, not after.
4. **Show the working.** Every total opens into the rates, the effective date and the source.
5. **Collect only what is needed.** Data the app never had cannot leak.

## Accessibility & Inclusion

- Target WCAG 2.2 AA (assumed).
- Sinhala and Tamil are full languages in the app, including errors and reminders. Native speakers review both before release.
- Usable one-handed, in sunlight and at 200% text size.
- Colour never carries meaning alone.
