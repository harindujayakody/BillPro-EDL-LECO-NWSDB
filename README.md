<div align="center">

<img src="src/icon.png" width="96" alt="">

# BillPro

Know your electricity and water bill before it arrives.

[![Check](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/actions/workflows/check.yml)

![React 19](https://img.shields.io/badge/React_19-7A1030?logo=react)
![TypeScript 7](https://img.shields.io/badge/TypeScript_7-7A1030?logo=typescript)
![Vite 8](https://img.shields.io/badge/Vite_8-7A1030?logo=vite)
![Vitest 5](https://img.shields.io/badge/Vitest_5-7A1030?logo=vitest)
![Capacitor 9](https://img.shields.io/badge/Capacitor_9-7A1030?logo=capacitor)
![Android 8+](https://img.shields.io/badge/Android_8+-7A1030?logo=android)
![Firebase](https://img.shields.io/badge/Firebase-7A1030?logo=firebase)

<img src="docs/screenshots/home.png" width="23%" alt="Home: the month's total, what is left to pay, buttons to add a reading, and a chart of the monthly usage">
<img src="docs/screenshots/calculator.png" width="23%" alt="Electricity calculator with two meter readings and the estimate">
<img src="docs/screenshots/bill.png" width="23%" alt="A saved bill, warning that 8 units are left before the cost jumps">
<img src="docs/screenshots/home-sinhala.png" width="23%" alt="Home in Sinhala">

<sub>The bills shown are made up.</sub>

</div>

BillPro is an Android app for homes in Sri Lanka. Enter two meter readings and it estimates the bill, shows how the charge is worked out, and tells you how many units are left before the price jumps. It works offline and needs no sign-in.

It is in development and not on Google Play yet.

## What works now

- Electricity and water estimates from meter readings or units, for the number of days on the bill
- A charge breakdown with the rates, the date they took effect and their source
- A warning before the next electricity price jump
- A chart of six months of usage, monthly history, and your actual bill next to the estimate
- Accounts for electricity, water or both, each with its own bills and an optional account number and name
- A record of what you paid and what is left to pay. BillPro does not take payments.
- A monthly reminder to read the meter
- Sharing a bill as a picture, and saving the history as a PDF
- English, Sinhala and Tamil

Rates come from the [PUCSL electricity decisions](https://www.pucsl.gov.lk/end-user-tariff-decisions/) and the [NWSDB water tariff](https://www.waterboard.lk/current-water-tariff_/). [PRODUCT.md](PRODUCT.md#tariff-status) lists the exact documents and what is still unconfirmed.

## Before release

- Compare the estimates with real electricity and water bills
- Have native speakers review the Sinhala and Tamil
- Add the one-time Pro purchase. More than one account and PDF export are open to everyone until then.

The full list is in the [roadmap](ROADMAP.md).

## Run it in a browser

You need Node 24 or newer.

```sh
npm ci
npm run dev
```

Reminders, push messages, sharing and PDF export need Android.

| Command | What it does |
|---|---|
| `npm run check` | Checks the types |
| `npm test` | Runs the tests |
| `npm run build` | Builds the app for production |
| `npm run web` | Builds the public website |

## Run it on Android

You need Android Studio 2026.1.4 or newer, with `ANDROID_HOME` pointing to its SDK.

```sh
npm run android
npx cap run android
```

Every pull request also builds a debug APK. Download it from the pull request's "Check" run.

## Firebase (optional)

The app builds and runs without Firebase. To send usage and crash reports to the `billprolk` project, save its Android config as `android/app/google-services.json`.

> [!CAUTION]
> Never commit `google-services.json` or a service account key. This repository is public. Git already ignores the first one.

[`src/reports.ts`](src/reports.ts) lists every event. Readings, units, amounts, months, account numbers and names are never sent.

### Send a push message

News, such as a rate change, goes to people who turned on **News and rate changes** in Settings. Each language has its own topic: `news_en`, `news_si` and `news_ta`.

1. In the Firebase console, open **Messaging** and create a **Firebase Notification message**.
2. Write the title and text in one language. Choose **Topic** as the target, then that language's topic.
3. To open a screen on tap, add the custom data key `link` with one of the addresses below, such as `https://billprolk.web.app/about`.
4. Repeat for the other two languages.

## Website and links

[billprolk.web.app](https://billprolk.web.app) holds the public Privacy, Terms and About pages. They are built from the same text as the app, so publish again whenever that text changes:

```sh
firebase deploy --only hosting
```

These addresses open the matching screen in the app: `/`, `/calc/electricity`, `/calc/water`, `/history`, `/settings`, `/about`, `/privacy` and `/terms`.

Android checks [`assetlinks.json`](web/static/.well-known/assetlinks.json) on the website before it opens them in the app. That file holds the test build's fingerprint. Add the Play signing fingerprint before release.

## Documentation

| File | What is in it |
|---|---|
| [PRODUCT.md](PRODUCT.md) | Who BillPro is for, what it does, and the tariff sources |
| [DESIGN.md](DESIGN.md) | Colours, type, components and motion |
| [ROADMAP.md](ROADMAP.md) | What is done, what is left, and how we work |
| [Brand guide](brand-kits/BRAND.md) | Name, mark, voice and number formats |
| [Play listing](billpro-listing.md) | Store text in three languages |

## Report a problem

[Open an issue](https://github.com/harindujayakody/BillPro-EDL-LECO-NWSDB/issues) with what happened, what you expected, the steps and your phone model. Issues are public, so leave out real bills, account numbers and addresses.

## Independence

BillPro is an independent app. It is not affiliated with, endorsed by or representing the Government of Sri Lanka, PUCSL, EDL, CEB, LECO or NWSDB. Results are estimates and may differ from your official bill. You cannot pay bills in this app.
