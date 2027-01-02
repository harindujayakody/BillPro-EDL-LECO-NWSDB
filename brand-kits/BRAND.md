# BillPro brand guide

Maroon edition. The [design system](../DESIGN.md) has the colours, type, components and motion used in the app.

## Name

| Use | Text |
|---|---|
| Product | BillPro |
| Google Play title | BillPro: Electricity & Water |
| Paid tier | BillPro Pro |
| Main line | Know your electricity and water bill before it arrives. |
| Short description | Estimate household electricity and water costs from your meter readings. |

Write BillPro as one word with a capital B and P.

## Mark

The mark is a white receipt with an amber bolt and a blue water drop, on a flat maroon tile (`#7A1030`).

- In the app, it sits at 36 px beside the name, set in Geist. The file is [`src/icon.png`](../src/icon.png).
- Leave at least 8 px of clear space around the mark and name together.
- Keep the bolt amber and the drop blue. Do not redraw, tilt or add effects to them.
- Do not add a second logo, a mascot or a photo behind it.
- Never use the logo, seal or emblem of EDL, CEB, LECO, NWSDB, PUCSL or the state.

## Colour

| Colour | Hex | Means |
|---|---|---|
| Maroon | `#7A1030` | BillPro itself: opening screen, total card, main buttons, bottom bar, and electricity in charts |
| Amber | `#E1991B` | Warnings near a limit |
| Blue | `#2464CF` | Water in charts and badges |
| Green | `#097651` | A paid bill |
| Mint | `#5CE3AD` | A decrease, on maroon |
| Peach | `#FFBD97` | An increase, on maroon |

Put white text on maroon. Colours are flat, with no shading or glow. Always add a word, icon or sign, so colour never carries the meaning alone.

## Type

| Font | Use |
|---|---|
| Geist | English |
| Geist Mono | Numbers |
| Noto Serif Sinhala | Sinhala |
| Noto Serif Tamil | Tamil |

## Voice

Write short, direct sentences. Say what a button does: "Save reading", "Save payment", "Add account".

- Call a calculated amount an "estimate", never "your bill".
- "Left to pay" is the user's own record. Never suggest a debt to BillPro, a payment through it, or a guaranteed saving.
- Say "account" for an electricity or water account. Never for a sign-in, because there is none.
- State a high bill as a fact, without blame.
- In Sinhala and Tamil, translate the meaning, not the words. Check that the text fits on a small phone.

## Numbers

| What | Write |
|---|---|
| Money | `Rs. 4,850` or `Rs. 950.50` |
| Electricity | `120 kWh` |
| Water | `15 m³` |
| Bill month | Month and year, such as January 2027 |

Keep `Rs.`, `kWh` and `m³` the same in every language.

## Disclosure

Use this in About and in the store listing:

> BillPro is an independent app. It is not affiliated with, endorsed by or representing the Government of Sri Lanka, PUCSL, EDL, CEB, LECO or NWSDB. Results are estimates and may differ from your official bill. You cannot pay bills in this app.

Link to the official tariff publishers as sources.

## Files

| File | What it is |
|---|---|
| [`src/icon.png`](../src/icon.png) | The mark used in the app |
| [`src/splash.webp`](../src/splash.webp) | The mark on the opening screen |
| [`BillPro-Graphite.html`](BillPro-Graphite.html) | The first interactive prototype. Its rates and history are samples. |
