# BillPro

Android app that estimates Sri Lankan household electricity and water bills from meter readings. In development, not released yet.

- [PRODUCT.md](PRODUCT.md): what it does and for whom
- [DESIGN.md](DESIGN.md): how it looks and moves
- [ROADMAP.md](ROADMAP.md): milestones and how we work

## Run it

Needs Node 24 or newer.

```
npm ci
npm run dev
```

Checks: `npm run check`, `npm test`, `npm run build`.

## Android

Needs Android Studio 2026.1.4 or newer, with `ANDROID_HOME` pointing to its SDK.

```
npm run android
npx cap run android
```

Every pull request also builds a debug APK, attached to its "Check" run.

BillPro is an independent app. It is not affiliated with, endorsed by or representing the Government of Sri Lanka, PUCSL, EDL, CEB, LECO or NWSDB.

## Firebase

Usage and crash reports go to the Firebase project `billprolk`. The app builds and runs without it. To include it, save the Android config as `android/app/google-services.json`. Git ignores that file: never commit it.

`src/reports.ts` lists every event. Readings, units, amounts and months are never sent.

## Website and links

https://billprolk.web.app holds the public Privacy, Terms and About pages, built from the app's own texts. Build it with `npm run web`. Publish it with `firebase deploy --only hosting` after any change to those texts.

Links to its pages open the matching screen in the app: `/`, `/calc/electricity`, `/calc/water`, `/history`, `/settings`, `/about`, `/privacy` and `/terms`. Android asks the website for permission in `web/static/.well-known/assetlinks.json`. It lists the test build's fingerprint. Add the Play signing fingerprint before release.

## Push messages

News, such as a rate change, goes to people who turned on **News and rate changes** in Settings. Each language is a topic: `news_en`, `news_si` and `news_ta`.

1. In the Firebase console, open **Messaging** and create a **Firebase Notification message**.
2. Write the title and text in one language. Choose **Topic** as the target, then that language's topic.
3. To open a screen on tap, add the custom data key `link` with an address from the list above, such as `https://billprolk.web.app/about`.
4. Repeat for the other two languages.

Never add a service account key to this repo or the app.
