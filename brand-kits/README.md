# BillPro Graphite

> Describes the first Expo prototype, kept for reference only. The app now follows [the design system](../DESIGN.md) and [the brand guide](BRAND.md).

Mobile UI prototype for Sri Lankan household electricity and water estimates. The same React Native components render in the native project and web preview. The archive contains source, a lockfile, an interactive preview, brand and design guides, and model tests. It does not contain a signed application.

## Open the demo

Open BillPro-Graphite.html in a browser with JavaScript enabled. The browser demo runs locally, starts with sample data and resets after reload. Use test account numbers. Some embedded document viewers limit printing or script execution.

1. Review My home, which includes six months of sample estimates. Select the home name at the top to try the empty Unit 02.
2. Open the hamburger menu and choose Manage properties. Create a house, apartment or unit. Enter optional account numbers and choose Save and switch.
3. Tap Water and enter 500 and 525. Review 25 m³, save the reading, open it in History and record the actual bill.
4. Return to Home. A single utility produces a partial period. Add electricity for that month to complete the total.
5. Use Settings to manage reminders and exports. Select the earlier home to verify its records are separate.

## Run the source project

Use Node 22.12 or newer and npm. From the BillPro directory run the following commands.

    npm ci
    npm start

Use npm run web for development in a browser. Use an SDK 54 compatible development environment for Expo. Local native builds require the Android SDK or macOS with Xcode.

    npx expo run:android
    npx expo run:ios

To run the model checks and export JavaScript bundles for all targets, use the following commands.

    node model.test.mjs
    npx expo export --platform all

## Code map

| File | Responsibility |
| --- | --- |
| App.js | Route stack, screen state, drawer, editors, settings and flows |
| Home.js | Shared React Native UI, navigation, SVG sparklines and Graphite dashboard |
| model.js | Sample data, estimates, monthly groups, currency and escaped report HTML |
| device.js | Storage adapters, notification scheduling and printing |
| model.test.mjs | Fixture math, period rollover, record replacement and report exclusions |
| DESIGN.md | Screen map, visual specification, states and interaction rules |
| BRAND.md | Identity, color, typography, language and disclosure |
| app.json | Expo configuration and native plugins |

The project uses Expo 54, React Native 0.81, React Native Paper, Lucide, React Native SVG and bundled Inter. Graphite components are native primitives styled for this product. The HTML preview is a bundled React Native Web export.

## Storage and device behavior

| Capability | Native project | Browser demo |
| --- | --- | --- |
| Properties and history | AsyncStorage on the device | Memory until reload |
| Account numbers | Expo SecureStore keyed by property ID | Memory until reload |
| Reminders | Expo Notifications monthly trigger, days 1–28 | UI and session state only |
| Reports | Expo Print system dialog | Separate print window, pop-ups required |
| External sources | Opens the device browser | Opens an external website |

The active property controls both meter histories. Each property has one electricity account and one water account. Use another unit for additional meters. A record is keyed by utility and year-month within a property. No server login is needed. Reports include the property name and amounts but omit account numbers. The two native stores write separately. A failure shows an in-memory warning. Review backup, deletion and recovery behavior before real customer data is introduced.

## Release checklist

- Replace estimate() and the sample fixtures with approved domestic schedules and effective dates. Validate billing periods, slabs, taxes, rounding and boundary cases against published examples. The current linear examples are for interface testing only.
- Keep the official links in Rates & sources current. Use [PUCSL electricity decisions](https://www.pucsl.gov.lk/end-user-tariff-decisions/) and [NWSDB water tariffs](https://www.waterboard.lk/current-water-tariff_/).
- Remove seeded properties for release. Add migration and deletion tests. Review secure data handling on reinstall and after device backups.
- Connect one-time Pro purchase and restoration. Both calculators should remain free. The prototype unlocks Pro without a transaction.
- Translate all routes and validation messages. Language currently previews sample labels only.
- Verify notifications, permission refusal, foreground delivery, timezone changes, device restart, secure persistence, Android blur and system printing on physical iOS and Android devices.
- Test accessibility and typography on compact and enlarged displays. Confirm that no private account identifier appears in notifications, reports or diagnostics.

## Verification scope

The native and web bundles exported successfully. Browser checks exercised the drawer, property editor, switching, water readings, actual amounts, history, reminder screen and report preview. Layout checks included 390 × 844 and 350 × 770 viewports. The model checks cover the sample calculation and report contents. Physical phones, store billing and official tariff accuracy have not been verified.
